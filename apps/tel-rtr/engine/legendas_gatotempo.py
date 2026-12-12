#!/usr/bin/env python3
"""
Legendas de "O Gato Que Conseguia Voltar o Tempo": `python3 engine/legendas_gatotempo.py out/gatotempo/timeline.json`.

Escreve ao lado da linha do tempo:
  legendas.ass — para queimar no vídeo: AMARELO forte com contorno escuro grosso, 2 a 3 palavras por vez,
                 em maiúsculas; a palavra falada dá um pulinho (115% → 100%). As palavras-chave
                 (ÔNIBUS, DEZ SEGUNDOS, ÚLTIMO MIADO…, lista "destaques" da linha do tempo) saem em branco,
                 maiores, com contorno vermelho. Posição: faixa de baixo do meio (y ≈ 1360 de 1920), longe
                 dos rostos (que os planos deixam no terço de cima) e acima dos botões/descrição do app.
  legendas.srt — o mesmo texto em blocos de 2–3 palavras (para subir na plataforma / editar).
Fonte: Inter Black (SIL Open Font License).
"""
import json
import re
import sys
from pathlib import Path

TL = Path(sys.argv[1])
OUT = TL.parent
tl = json.loads(TL.read_text())

MAX_WORDS = 3
MAX_CHARS = 16
GAP_BREAK = 0.28
HOLD = 0.3
YELLOW, WHITE, DARK, RED = "&H0000E8FF", "&H00FFFFFF", "&H00140A0A", "&H002020E0"
DEST = {d.upper() for d in tl.get("destaques", [])}


def ts(t: float) -> str:
    t = max(0.0, t)
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


def srt_ts(t: float) -> str:
    t = max(0.0, t)
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def clean(w: str) -> str:
    w = w.strip()
    w = re.sub(r"[,;:]+$", "", w)
    w = re.sub(r"(?<!\.)\.$", "", w)
    return w.upper()


def key(w: str) -> str:
    return re.sub(r"[^\wÀ-ÿ-]", "", w.upper())


words = []
for li, line in enumerate(tl["words"]):
    for k, w in enumerate(line["words"]):
        words.append({"w": clean(w["w"]), "raw": w["w"], "start": w["start"], "end": w["end"], "line": li, "last": k == len(line["words"]) - 1})

groups, cur = [], []
for i, w in enumerate(words):
    cur.append(w)
    nxt = words[i + 1] if i + 1 < len(words) else None
    text_len = len(" ".join(x["w"] for x in cur))
    brk = (
        w["last"] or nxt is None or len(cur) >= MAX_WORDS
        or re.search(r"[,.;:!?…]$", w["raw"]) is not None
        or (nxt and nxt["start"] - w["end"] > GAP_BREAK)
        or (nxt and text_len + 1 + len(nxt["w"]) > MAX_CHARS)
    )
    if brk:
        groups.append(cur)
        cur = []
# nunca um grupo de 1 palavra solto entre dois grandes, se der para juntar com o anterior da mesma frase
merged = []
for g in groups:
    if merged and len(g) == 1 and len(merged[-1]) < MAX_WORDS and merged[-1][-1]["line"] == g[0]["line"] and not re.search(r"[.!?…]$", merged[-1][-1]["raw"]) \
            and len(" ".join(x["w"] for x in merged[-1] + g)) <= MAX_CHARS + 2:
        merged[-1] = merged[-1] + g
    else:
        merged.append(g)
groups = merged


def styled(x, now):
    dest = key(x["w"]) in DEST
    sz = 125 if dest else 100
    pre = f"{{\\c{WHITE}\\3c{RED}}}" if dest else ""
    post = f"{{\\c{YELLOW}\\3c{DARK}}}" if dest else ""
    if now:
        return f"{pre}{{\\fscx{int(sz * 1.15)}\\fscy{int(sz * 1.15)}\\t(0,90,\\fscx{sz}\\fscy{sz})}}{x['w']}{{\\fscx100\\fscy100}}{post}"
    return f"{pre}{{\\fscx{sz}\\fscy{sz}}}{x['w']}{{\\fscx100\\fscy100}}{post}" if dest else x["w"]


events, srt = [], []
for gi, g in enumerate(groups):
    g_end = g[-1]["end"] + HOLD
    if gi + 1 < len(groups):
        g_end = min(g_end, groups[gi + 1][0]["start"])
    for k, w in enumerate(g):
        a = w["start"]
        b = g[k + 1]["start"] if k + 1 < len(g) else g_end
        pop = "{\\fad(50,0)}" if k == 0 else ""
        events.append(f"Dialogue: 0,{ts(a)},{ts(b)},Gato,,0,0,0,,{pop}" + " ".join(styled(x, j == k) for j, x in enumerate(g)))
    srt.append(f"{gi + 1}\n{srt_ts(g[0]['start'])} --> {srt_ts(g_end)}\n{' '.join(x['w'] for x in g)}\n")

header = f"""[Script Info]
Title: {tl.get("title", "Tel RTR")} — legendas
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Gato,Inter Black,94,{YELLOW},{YELLOW},{DARK},&H90000000,0,0,0,0,100,100,1,0,1,8,4,2,70,70,520,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
(OUT / "legendas.ass").write_text(header + "\n".join(events) + "\n", encoding="utf-8")
(OUT / "legendas.srt").write_text("\n".join(srt), encoding="utf-8")
print(f"{OUT / 'legendas.ass'} e legendas.srt: {len(groups)} blocos, {len(words)} palavras")
