#!/usr/bin/env python3
"""
Tempos de frase e palavra a partir de trechos de fala já conhecidos.

  python3 engine/align_segs.py narracao.wav texto.txt segs.json "2,4,2,..." saida.json

- texto.txt: uma frase do roteiro por linha (é a divisão que o roteiro usa: L[i]).
- segs.json: lista [{start, end, text?}] dos trechos de fala, em ordem (silencedetect; o texto, se
  houver, vem de uma transcrição local e serve só para conferência).
- "2,4,2,...": quantos trechos cada frase ocupa (soma = número de trechos).

Dentro de uma frase com vários trechos, as palavras são divididas entre os trechos escolhendo os
pontos de corte que deixam a velocidade (letras por segundo) mais parecida entre eles, com bônus para
cortes depois de pontuação e para cortes que batem com o número de palavras
que a transcrição local achou em cada trecho. Dentro de cada trecho, o tempo de cada palavra é proporcional às letras.
"""
import itertools
import json
import re
import sys
from pathlib import Path

audio, text_path, segs_path, groups, out_path = sys.argv[1:6]
lines = [l.strip() for l in Path(text_path).read_text().splitlines() if l.strip()]
segs = json.loads(Path(segs_path).read_text())
counts = [int(x) for x in groups.split(",")]
assert len(counts) == len(lines), f"{len(counts)} grupos para {len(lines)} frases"
assert sum(counts) == len(segs), f"os grupos somam {sum(counts)}, mas há {len(segs)} trechos"


def letters(w):
    return len(re.sub(r"[^\wÀ-ÿ]", "", w)) + 1


def words_in(ws, a, b):
    tot = sum(letters(w) for w in ws)
    t, res = a, []
    for w in ws:
        d = (b - a) * letters(w) / tot
        res.append({"w": w, "start": round(t, 3), "end": round(t + d * 0.94, 3)})
        t += d
    return res


out, k = [], 0
for text, n in zip(lines, counts):
    sg = segs[k:k + n]
    k += n
    ws = text.split()
    best, best_cost = None, None
    for cuts in itertools.combinations(range(1, len(ws)), n - 1):
        parts = [ws[i:j] for i, j in zip((0,) + cuts, cuts + (len(ws),))]
        rates = [sum(letters(w) for w in p) / max(0.05, s["end"] - s["start"]) for p, s in zip(parts, sg)]
        mean = sum(rates) / len(rates)
        cost = sum((r - mean) ** 2 for r in rates)
        cost -= sum(4.0 for c in cuts if re.search(r"[,.;:!?…]$|\.\.\.$", ws[c - 1]))
        # a transcrição local diz quantas palavras há em cada trecho: é o sinal mais forte
        cost += sum(60.0 * abs(len(p) - len(s["text"].split())) for p, s in zip(parts, sg) if s.get("text"))
        if best_cost is None or cost < best_cost:
            best, best_cost = parts, cost
    words = []
    for p, s in zip(best, sg):
        words += words_in(p, s["start"], s["end"])
    out.append({"text": text, "start": words[0]["start"], "end": sg[-1]["end"], "words": words,
                "segs": [[s["start"], s["end"], " ".join(p), s.get("text", "")] for p, s in zip(best, sg)]})

dur = float(__import__("subprocess").run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", audio],
                                         capture_output=True, text=True, check=True).stdout)
Path(out_path).write_text(json.dumps({"duration": round(dur, 3), "source": Path(audio).name,
                                      "method": "silencedetect (-35 dB, 0,3 s) + transcrição local (Whisper small) para conferir + cortes por velocidade; palavras proporcionais às letras",
                                      "lines": out}, ensure_ascii=False, indent=1))
for i, l in enumerate(out):
    for s in l["segs"]:
        print(f"{i:2d} {s[0]:6.2f}-{s[1]:6.2f} | {s[2]:<45.45} | {s[3][:45]}")
