#!/usr/bin/env python3
"""
Reedição do "gato com manteiga" para o TikTok (v2): mesma narração e mesmas legendas, com edição nova.

  1. Gancho (0–2,1 s): o clímax primeiro ("A cidade inteira ficou iluminada!" com os mil gatos
     girando). Por cima, uma pergunta grande e um push-in rápido.
  2. "Whoosh" com clarão de volta para o começo e a cartela "COMO TUDO COMEÇOU".
  3. A história inteira, com zoom-punch nas palavras fortes (acendeu, girando, apagou, fiscal, Terra,
     "Quer uma?"), que dá um ritmo de corte diferente do vídeo original.

Áudio: a trilha do vídeo publicado (narração + música + efeitos), enviada pelo dono, mais o whoosh.

  python3 engine/reeditar_gato.py <video_publicado.mp4>
Usa out/gato/limpo.mp4 (render limpo 1080×1920), out/gato/legendas_tiktok.ass e out/gato/timeline.json.
Escreve out/gato/v2/tel-gato-v2.mp4 em qualidade de envio para o TikTok: 1080×1920, 30 fps, H.264 High
a ~12 Mbps (o TikTok recomprime; o arquivo de origem com bitrate alto é o que evita o aviso de qualidade baixa).
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

APP = Path(__file__).resolve().parent.parent
G = APP / "out" / "gato"
V2 = G / "v2"
V2.mkdir(exist_ok=True)
PUB = sys.argv[1]
HOOK = (30.5, 32.6)          # trecho do clímax usado como gancho
H = HOOK[1] - HOOK[0]        # duração do gancho
SR = 48000
tl = json.loads((G / "timeline.json").read_text())
DUR = tl["video"]["duration"]


def run(*a):
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *a], check=True)


def word_at(line_prefix: str, word: str) -> float:
    for l in tl["narration"]:
        if l["text"].startswith(line_prefix):
            for w in l["words"]:
                if re.sub(r"[^\wÀ-ú]", "", w["w"]).lower() == word:
                    return w["start"]
    raise SystemExit(f"palavra não achada: {word}")


# --- zoom-punch nas palavras fortes (tempo da história) ---------------------------------------------
PUNCH = [word_at("O Tel prendeu", "dínamo"), word_at("e ela acendeu", "acendeu"), word_at("e ele fica", "girando"),
         word_at("Nunca mais", "nunca"), word_at("A cidade", "iluminada"), word_at("e tudo", "apagou"),
         word_at("Caiu com", "caiu"), word_at("Aí apareceu", "fiscal"), word_at("ele girou", "terra"),
         word_at("Agora o Tel", "usina"), word_at("Quer uma", "quer")]
zexpr = "1+" + "+".join(f"0.11*gte(t,{p:.2f})*exp(-(t-{p:.2f})*5)" for p in PUNCH)

# --- vídeo -------------------------------------------------------------------------------------------
hook_v = V2 / "hook.mp4"
body_v = V2 / "body.mp4"
# gancho: push-in de 1.0 para 1.12 e clarão branco no fim (passagem para o começo)
run("-ss", f"{HOOK[0]}", "-t", f"{H}", "-i", str(G / "limpo.mp4"), "-vf",
    f"scale=w='1080*(1+0.12*t/{H})':h='1920*(1+0.12*t/{H})':eval=frame,crop=1080:1920,"
    f"fade=t=out:st={H - 0.12}:d=0.12:color=white,setsar=1,fps=30",
    "-an", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", str(hook_v))
run("-i", str(G / "limpo.mp4"), "-vf",
    f"scale=w='1080*({zexpr})':h='1920*({zexpr})':eval=frame,crop=1080:1920,fade=t=in:st=0:d=0.15:color=white,setsar=1,fps=30",
    "-an", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", str(body_v))

# --- legendas: gancho (trecho do clímax) + história deslocada de H; cartelas por cima ---------------
ass = (G / "legendas_tiktok.ass").read_text(encoding="utf-8")
head, events = ass.split("[Events]")
fmt_line, *lines = [l for l in events.strip().split("\n")]


def ts2s(x):
    h, m, s = x.split(":")
    return int(h) * 3600 + int(m) * 60 + float(s)


def s2ts(t):
    t = max(0.0, t)
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


out_ev = []
for l in lines:
    if not l.startswith("Dialogue:"):
        continue
    p = l.split(",", 9)
    a, b = ts2s(p[1]), ts2s(p[2])
    if a < HOOK[1] and b > HOOK[0]:  # repete no gancho
        q = list(p)
        q[1], q[2] = s2ts(max(a, HOOK[0]) - HOOK[0]), s2ts(min(b, HOOK[1]) - HOOK[0])
        out_ev.append(",".join(q))
    p[1], p[2] = s2ts(a + H), s2ts(b + H)
    out_ev.append(",".join(p))
style_hook = "Style: Gancho,Inter Black,82,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,8,3,8,50,50,250,1"
style_card = "Style: Cartela,Inter Black,60,&H0000E5FF,&H0000E5FF,&H00000000,&H80000000,0,0,0,0,100,100,1,0,1,6,2,8,50,50,250,1"
head = re.sub(r"(Style: TikTok[^\n]*\n)", r"\1" + style_hook + "\n" + style_card + "\n", head)
out_ev.append(f"Dialogue: 1,{s2ts(0)},{s2ts(H)},Gancho,,0,0,0,,{{\\fad(0,80)\\fscx80\\fscy80\\t(0,160,\\fscx100\\fscy100)}}ELE ILUMINOU A CIDADE{{\\N}}COM 1000 {{\\c&H0000E5FF&}}GATOS{{\\c&H00FFFFFF&}}?!")
out_ev.append(f"Dialogue: 1,{s2ts(H + 0.05)},{s2ts(H + 1.6)},Cartela,,0,0,0,,{{\\fad(60,200)}}COMO TUDO COMEÇOU:")
(V2 / "legendas_v2.ass").write_text(head + "[Events]\n" + fmt_line + "\n" + "\n".join(out_ev) + "\n", encoding="utf-8")

# --- áudio: gancho (trecho do clímax) + whoosh + história ---------------------------------------------
pub_wav = V2 / "audio_publicado.wav"
run("-i", PUB, "-vn", "-ac", "2", "-ar", str(SR), str(pub_wav))
a, _ = sf.read(pub_wav)
hook_a = a[int(HOOK[0] * SR):int(HOOK[1] * SR)].copy()
n_f = int(0.12 * SR)
hook_a[-n_f:] *= np.linspace(1, 0, n_f)[:, None]
total = np.zeros((int((H + DUR) * SR) + SR, 2))
total[:len(hook_a)] += hook_a
total[int(H * SR):int(H * SR) + len(a)] += a[: len(total) - int(H * SR)]
# whoosh reverso (sobe até o corte)
r = np.random.default_rng(5)
wn = int(0.55 * SR)
tw = np.arange(wn) / SR
nz = r.standard_normal(wn)
b, aa = signal.butter(2, [600 / (SR / 2), 7000 / (SR / 2)], btype="band")
wh = signal.lfilter(b, aa, nz) * (tw / tw[-1]) ** 2.5 * 0.5
i0 = int(H * SR) - wn
total[i0:i0 + wn] += np.stack([wh, wh * 0.9], 1)
total = total[: int((H + DUR) * SR)]
sf.write(V2 / "audio_v2.wav", total, SR, subtype="PCM_24")

# --- junta, grava legendas e normaliza em -14 LUFS ------------------------------------------------------
(V2 / "lista.txt").write_text(f"file '{hook_v}'\nfile '{body_v}'\n")
run("-f", "concat", "-safe", "0", "-i", str(V2 / "lista.txt"), "-c", "copy", str(V2 / "video_v2.mp4"))
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(V2 / "audio_v2.wav"), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True)
lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", m.stderr)[-1])
gain = -14.0 - lufs + 0.4
assf = str(V2 / "legendas_v2.ass").replace(":", r"\:")
out = V2 / "tel-gato-v2.mp4"
run("-i", str(V2 / "video_v2.mp4"), "-i", str(V2 / "audio_v2.wav"), "-filter_complex",
    f"[0:v]ass={assf}[v];[1:a]volume={gain:.2f}dB,alimiter=limit=0.84:attack=2:release=50:level=false[a]",
    "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-tune", "animation", "-profile:v", "high", "-level", "4.2",
    "-b:v", "12M", "-maxrate", "16M", "-bufsize", "24M", "-r", "30", "-g", "60", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", "-shortest", str(out))
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(out), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
print(json.dumps({"saida": str(out), "gancho_s": H, "punches": [round(p, 2) for p in PUNCH],
                  "LUFS": float(re.findall(r"I:\s+(-?[\d.]+) LUFS", m.stderr)[-1]), "pico_dBFS": float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", m.stderr)[-1])}))
