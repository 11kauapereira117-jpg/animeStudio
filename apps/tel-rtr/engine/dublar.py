#!/usr/bin/env python3
"""
Dublagem de um episódio já pronto em outra língua, sem mexer nas cenas.

  python3 engine/dublar.py out/espelhos/timeline.json story/espelhos.de.json narracao_de.wav out/espelhos/de

Cada frase da nova narração é recortada do áudio enviado e colocada no instante em que começa a
frase portuguesa correspondente, para que os cortes de cena e os efeitos continuem batendo.
Escreve, na pasta de saída:
  narracao.wav     a narração reposicionada (48 kHz, mono, duração do vídeo)
  timeline.json    a linha do tempo com a narração trocada (para engine/legendas_espelhos.py)
  relatorio.json   onde cada frase caiu e quanto ela sobra ou falta no espaço da frase original
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

TL, DUB, WAV, OUTDIR = map(Path, sys.argv[1:5])
OUTDIR.mkdir(parents=True, exist_ok=True)
SR = 48000
PRE, POST = 0.06, 0.15        # folga para não cortar começo e final das palavras
MIN_GAP = 0.22                # menor pausa entre o fim de uma frase e o começo da próxima
MAX_INNER = 0.45              # maior pausa dentro de uma mesma frase (trechos sem âncora)

tl = json.loads(TL.read_text())
dub = json.loads(DUB.read_text())
pt = tl["narration"]
assert len(pt) == len(dub["lines"]), f"{len(pt)} frases no original, {len(dub['lines'])} na dublagem"

raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(WAV), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                     capture_output=True, check=True).stdout
src = np.frombuffer(raw, dtype=np.float32)
dur = tl["video"]["duration"]
out = np.zeros(int(dur * SR) + SR, dtype=np.float32)


def words_of(text, a, b):
    ws = text.split()
    weights = [len(re.sub(r"[^\wÀ-ÿ]", "", w)) + 1 for w in ws]
    tot, t, res = sum(weights), a, []
    for w, k in zip(ws, weights):
        d = (b - a) * k / tot
        res.append({"w": w, "start": round(t, 3), "end": round(t + d * 0.94, 3)})
        t += d
    return res


narr, rep, last_end = [], [], 0.0
for i, (p, d) in enumerate(zip(pt, dub["lines"])):
    anchors = d.get("anchors", [0])
    pt_words = p["words"]
    words, place = [], None
    for k, ((a, b), text) in enumerate(zip(d["segs"], d["text"])):
        if k == 0:
            shift = p["start"] - a          # a frase começa junto com a frase portuguesa
        elif k in anchors:
            # âncora interna: começa depois da maior pausa da frase portuguesa (ex.: "Tel... | essa")
            gaps = [(pt_words[j + 1]["start"] - pt_words[j]["end"], j + 1) for j in range(len(pt_words) - 1)]
            shift = pt_words[max(gaps)[1]]["start"] - a
        else:
            # mantém a pausa original até o trecho anterior, mas no máximo MAX_INNER
            prev_b = d["segs"][k - 1][1]
            shift = place - max(0.0, (a - prev_b) - MAX_INNER)
        start = max(a + shift, last_end + MIN_GAP)
        shift = start - a
        place = shift
        i0, i1 = int(max(0, a - PRE) * SR), int((b + POST) * SR)
        piece = src[i0:i1].copy()
        fade = int(0.01 * SR)
        piece[:fade] *= np.linspace(0, 1, fade)
        piece[-fade:] *= np.linspace(1, 0, fade)
        o = int((a - PRE + shift) * SR)
        out[o:o + len(piece)] += piece
        words += words_of(text, a + shift, b + shift)
        last_end = b + shift
    nxt = pt[i + 1]["start"] if i + 1 < len(pt) else tl.get("blackAt", dur)
    narr.append({"text": " ".join(d["text"]), "start": words[0]["start"], "end": round(last_end, 3), "words": words})
    rep.append({"i": i, "pt": p["text"], "de": " ".join(d["text"]), "inicio": words[0]["start"],
                "fim": round(last_end, 3), "atraso": round(words[0]["start"] - p["start"], 3),
                "folga_ate_proxima": round(nxt - last_end, 3)})

out = out[: int(dur * SR)]
sf.write(OUTDIR / "narracao.wav", out, SR, subtype="PCM_24")
tl2 = dict(tl, narration=narr, note=f"Dublagem ({dub['lang']}) sobre a mesma linha do tempo de imagens e efeitos.")
(OUTDIR / "timeline.json").write_text(json.dumps(tl2, ensure_ascii=False, indent=1))
(OUTDIR / "relatorio.json").write_text(json.dumps(rep, ensure_ascii=False, indent=1))
for r in rep:
    flag = "  <-- passa da próxima frase" if r["folga_ate_proxima"] < 0 else ""
    print(f"{r['i']:2d} {r['inicio']:6.2f}-{r['fim']:6.2f} atraso {r['atraso']:+.2f} folga {r['folga_ate_proxima']:+.2f}{flag}  {r['de'][:50]}")
