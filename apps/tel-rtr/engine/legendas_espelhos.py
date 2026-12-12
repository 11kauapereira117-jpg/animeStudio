#!/usr/bin/env python3
"""
Legendas estilo TikTok (palavra a palavra) para os episódios do Tel ("Os espelhos mostram o amanhã",
"O gato com manteiga"…): `python3 engine/legendas_espelhos.py out/<episódio>/timeline.json`.

Lê os tempos de cada palavra da narração em out/espelhos/timeline.json e escreve
out/espelhos/legendas_tiktok.ass. As legendas mostram de 1 a 3 palavras por vez, em maiúsculas,
brancas, com contorno preto grosso. A palavra falada fica em amarelo e dá um pulinho (115% → 100%).
Ficam no meio-baixo da tela, acima da área da descrição e dos botões do TikTok. A frase do reflexo
("Tel... essa não é a sua verdadeira mãe.") é destacada em vermelho.

Para gravar no vídeo:  ffmpeg -i video.mp4 -vf "ass=legendas_tiktok.ass" ...
Fonte: Inter Black (SIL Open Font License).
"""
import json
import re
import sys
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
TL = Path(sys.argv[1]) if len(sys.argv) > 1 else APP / "out" / "espelhos" / "timeline.json"
OUT = TL.parent / "legendas_tiktok.ass"
tl = json.loads(TL.read_text())

MAX_WORDS = 3
MAX_CHARS = 16      # cabe em uma linha a 1080 px de largura
GAP_BREAK = 0.28    # pausa que fecha um grupo
HOLD = 0.3          # quanto o último grupo fica depois da última palavra
WHITE, YELLOW, RED = "&H00FFFFFF", "&H0000E5FF", "&H004A4AFF"


def ts(t: float) -> str:
    t = max(0.0, t)
    h = int(t // 3600)
    m = int(t % 3600 // 60)
    s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def clean(w: str) -> str:
    w = w.strip()
    w = re.sub(r"[,.;:]+$", "", w) if not w.endswith("...") else w
    return w.upper()


words = []
for li, line in enumerate(tl["narration"]):
    for k, w in enumerate(line["words"]):
        words.append({"w": clean(w["w"]), "raw": w["w"], "start": w["start"], "end": w["end"], "line": li, "last": k == len(line["words"]) - 1})

# grupos de 1–3 palavras: fecham no fim da frase, numa pontuação, numa pausa ou quando passam do tamanho
groups, cur = [], []
for i, w in enumerate(words):
    cur.append(w)
    nxt = words[i + 1] if i + 1 < len(words) else None
    text_len = len(" ".join(x["w"] for x in cur))
    brk = (
        w["last"] or nxt is None or len(cur) >= MAX_WORDS
        or re.search(r"[,.;:!?…]$|\.\.\.$", w["raw"]) is not None
        or (nxt and nxt["start"] - w["end"] > GAP_BREAK)
        or (nxt and text_len + 1 + len(nxt["w"]) > MAX_CHARS)
    )
    if brk:
        groups.append(cur)
        cur = []

# frases em vermelho: "subtitleRed" da linha do tempo (o reflexo nos espelhos: frase 22; o Bolinho falando na meia-noite)
RED_LINES = set(tl.get("subtitleRed", [22] if "espelhos" in str(TL) else []))
events = []
for gi, g in enumerate(groups):
    g_end = g[-1]["end"] + HOLD
    if gi + 1 < len(groups):
        g_end = min(g_end, groups[gi + 1][0]["start"])
    base = RED if g[0]["line"] in RED_LINES else WHITE
    for k, w in enumerate(g):
        a = w["start"]
        b = g[k + 1]["start"] if k + 1 < len(g) else g_end
        parts = []
        for j, x in enumerate(g):
            if j == k:
                parts.append(f"{{\\c{YELLOW}\\fscx115\\fscy115\\t(0,90,\\fscx100\\fscy100)}}{x['w']}{{\\c{base}\\fscx100\\fscy100}}")
            else:
                parts.append(x["w"])
        pop_in = "{\\fad(60,0)}" if k == 0 else ""
        events.append(f"Dialogue: 0,{ts(a)},{ts(b)},TikTok,,0,0,0,,{pop_in}{{\\c{base}}}" + " ".join(parts))

header = f"""[Script Info]
Title: {tl.get("title", "Tel RTR")} — legendas TikTok
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: TikTok,Inter Black,92,{WHITE},{WHITE},&H00000000,&H80000000,0,0,0,0,100,100,1,0,1,7,3,2,60,60,560,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
OUT.write_text(header + "\n".join(events) + "\n", encoding="utf-8")
print(f"{OUT}: {len(groups)} grupos, {len(events)} eventos, {len(words)} palavras")
