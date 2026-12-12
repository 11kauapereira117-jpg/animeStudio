#!/usr/bin/env python3
"""
Entregáveis de "A Máquina à Prova de Ladrão" a partir de out/maquina/{video_limpo.mp4, vozes.wav,
mix_trilha_efeitos.wav, legendas.ass, timeline.json}:

  final_pt.mp4              vídeo final com legendas (H.264 High, CRF 18, 30 fps, yuv420p, AAC 256k, -14 LUFS)
  final_pt_sem_legenda.mp4  igual, sem legenda queimada
  final_ME_dublagem.mp4     sem legenda e SEM voz (só trilha + efeitos) — base para dublagem
  corte1_gancho.mp4, corte2_poder.mp4, corte3_final.mp4   três cortes promocionais (com legenda)
  qc.json                   resolução, fps, bitrate, intervalo de quadros-chave, quadros pretos, loudness

Uso: python3 engine/finalizar_maquina.py out/maquina [--so-qc]
"""
import json
import re
import subprocess
import sys
from pathlib import Path

D = Path(sys.argv[1])
tl = json.loads((D / "timeline.json").read_text())
V, VO, BED, ASS = D / "video_limpo.mp4", D / "vozes.wav", D / "mix_trilha_efeitos.wav", D / "legendas.ass"
DUR = tl["video"]["duration"]
ENC = ["-c:v", "libx264", "-preset", "slow", "-tune", "animation", "-profile:v", "high", "-level", "4.2", "-crf", "18", "-r", "30", "-g", "60",
       "-keyint_min", "30", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart"]
DUCK = ("[1:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[v1][v2];"
        "[2:a]aresample=48000[bed];[bed][v1]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[duck];"
        "[duck][v2]amix=inputs=2:normalize=0:duration=first")
ME = "[2:a]aresample=48000,anull"


def lufs(graph: str) -> float:
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(V), "-i", str(VO), "-i", str(BED), "-filter_complex", graph + ",ebur128", "-f", "null", "-"], capture_output=True, text=True)
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)[-1])


def render(out: Path, audio: str, subs: bool, a: float = 0.0, b: float = DUR, fade: bool = False):
    g = -14.0 - lufs(audio) + 0.55
    af = audio + f",volume={g:.2f}dB,alimiter=limit=0.79:attack=2:release=50:level=false"
    vf = f"[0:v]ass={str(ASS).replace(':', chr(92) + ':')}" if subs else "[0:v]null"
    if fade:
        d = b - a
        af += f",afade=t=in:st={a:.3f}:d=0.15,afade=t=out:st={b - 0.5:.3f}:d=0.5"
        vf += f",fade=t=out:st={b - 0.4:.3f}:d=0.4"
    fc = f"{af},atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS[a];{vf},trim={a:.3f}:{b:.3f},setpts=PTS-STARTPTS[v]"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(V), "-i", str(VO), "-i", str(BED), "-filter_complex", fc,
                    "-map", "[v]", "-map", "[a]", *ENC, str(out)], check=True)
    print("  ", out.name)


def qc(p: Path) -> dict:
    pr = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(p)]))
    v = next(s for s in pr["streams"] if s["codec_type"] == "video")
    kf = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v", "-skip_frame", "nokey", "-show_entries", "frame=pts_time", "-of", "csv=p=0", str(p)], text=True).split()
    kf = [float(x.strip(",")) for x in kf if x.strip(",")]
    gaps = [round(b - a, 2) for a, b in zip(kf, kf[1:])]
    bd = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(p), "-vf", "blackdetect=d=0.05:pix_th=0.06", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
    blacks = re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", bd)
    ld = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(p), "-af", "ebur128=peak=true", "-vn", "-f", "null", "-"], capture_output=True, text=True).stderr
    return {"arquivo": p.name, "resolucao": f"{v['width']}x{v['height']}", "fps": v["r_frame_rate"], "pix_fmt": v["pix_fmt"], "perfil": v.get("profile"),
            "duracao_s": round(float(pr["format"]["duration"]), 2), "bitrate_mbps": round(int(pr["format"]["bit_rate"]) / 1e6, 2),
            "quadros_chave": len(kf), "maior_intervalo_chave_s": max(gaps) if gaps else None,
            "trechos_pretos": [(float(a), float(b)) for a, b in blacks],
            "LUFS": float(re.findall(r"I:\s+(-?[\d.]+) LUFS", ld)[-1]), "pico_dBFS": float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", ld)[-1])}


sc = {s["id"]: s for s in tl["scenes"]}
cortes = {
    "corte1_gancho": (0.0, sc["m04b"]["end"]),            # roubo inteiro, parafusos, sacode, sensor e alarme
    "corte2_mecanismos": (sc["m05"]["start"], sc["m08r"]["end"]),  # braço, portinha dupla, barbante, catraca e lâmina
    "corte3_final": (sc["m13"]["start"], DUR),            # paga de verdade, fica presa, feixe de luz, parabéns
}
if "--so-qc" not in sys.argv:
    print("renderizando…")
    render(D / "final_pt.mp4", DUCK, True)
    render(D / "final_pt_sem_legenda.mp4", DUCK, False)
    render(D / "final_ME_dublagem.mp4", ME, False)
    for nome, (a, b) in cortes.items():
        render(D / f"{nome}.mp4", DUCK, True, a, b, fade=True)
rel = [qc(D / f) for f in ["final_pt.mp4", "final_pt_sem_legenda.mp4", "final_ME_dublagem.mp4", *[n + ".mp4" for n in cortes]]]
(D / "qc.json").write_text(json.dumps({"arquivos": rel}, ensure_ascii=False, indent=1))
for r in rel:
    print(json.dumps(r, ensure_ascii=False))
