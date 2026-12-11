#!/usr/bin/env python3
"""
Alinha um texto conhecido a uma narração gravada (sem reconhecimento de fala, que não está disponível
offline aqui) e escreve o JSON de tempos que o roteiro usa: {duration, source, method, lines: [{text,
start, end, words: [{w, start, end}]}]}.

Método:
  1. ffmpeg silencedetect acha as pausas (padrão -35 dB, 0,18 s) → trechos de fala.
  2. Programação dinâmica distribui as frases (texto separado em . ! ? ...) pelos trechos de fala,
     minimizando o desvio da velocidade de fala (letras por segundo) de cada frase em relação à média.
  3. Dentro de cada frase, o tempo de cada palavra é proporcional ao número de letras; se a frase cobre
     vários trechos de fala, as palavras são distribuídas sobre a fala desses trechos (pulando as pausas).

Uso: python3 engine/align_narration.py narracao.mp3 roteiro.txt saida.json [--noise -35] [--min 0.18]
O roteiro.txt é o texto corrido gravado.
"""
import json
import math
import re
import subprocess
import sys

args = sys.argv[1:]
audio, text_path, out_path = args[:3]
noise = float(args[args.index("--noise") + 1]) if "--noise" in args else -35
mind = float(args[args.index("--min") + 1]) if "--min" in args else 0.18

dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", audio], capture_output=True, text=True, check=True).stdout)
log = subprocess.run(["ffmpeg", "-i", audio, "-af", f"silencedetect=noise={noise}dB:d={mind}", "-f", "null", "-"], capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
sil = list(zip(starts, ends + [dur] * (len(starts) - len(ends))))

segs, prev = [], 0.0
for a, b in sil:
    if a - prev > 0.02:
        segs.append((prev, a))
    prev = b
if dur - prev > 0.05:
    segs.append((prev, dur))

text = open(text_path, encoding="utf-8").read().strip()
text = re.sub(r"\s+", " ", text)
sents = [s.strip() for s in re.findall(r"[^.!?…]+(?:\.\.\.|[.!?…]+|$)\"?", text) if s.strip()]
letters = lambda s: len(re.sub(r"[^\wÀ-ÿ]", "", s))
L = [letters(s) for s in sents]
n, m = len(sents), len(segs)
if m < n:
    print(f"aviso: {m} trechos de fala para {n} frases — frases vizinhas vão compartilhar trechos", file=sys.stderr)
speech = sum(b - a for a, b in segs)
rate = sum(L) / speech

INF = float("inf")
dp = [[INF] * (m + 1) for _ in range(n + 1)]
bk = [[0] * (m + 1) for _ in range(n + 1)]
dp[0][0] = 0
for i in range(1, n + 1):
    for k in range(1, m + 1):
        for j in range(i - 1, k):
            if dp[i - 1][j] == INF:
                continue
            d = sum(b - a for a, b in segs[j:k])
            c = dp[i - 1][j] + (math.log((L[i - 1] / rate + 0.3) / (d + 0.3))) ** 2 * L[i - 1]
            if c < dp[i][k]:
                dp[i][k] = c
                bk[i][k] = j
if dp[n][m] == INF:
    raise SystemExit("não consegui distribuir as frases (menos trechos de fala que frases)")

spans, k = [], m
for i in range(n, 0, -1):
    j = bk[i][k]
    spans.append(segs[j:k])
    k = j
spans.reverse()

lines = []
for s, sp in zip(sents, spans):
    words = s.split()
    wl = [max(1, letters(x)) + 1 for x in words]
    total = sum(wl)
    speech_d = sum(b - a for a, b in sp)

    def at(u):  # u em [0, 1] da fala da frase → tempo real, pulando as pausas internas
        x = u * speech_d
        for a, b in sp:
            if x <= (b - a) + 1e-9:
                return a + x
            x -= b - a
        return sp[-1][1]

    acc, ws = 0, []
    for w_, l_ in zip(words, wl):
        a = at(acc / total)
        acc += l_
        b = at(acc / total)
        ws.append({"w": w_, "start": round(a, 3), "end": round(b, 3)})
    lines.append({"text": s, "start": round(sp[0][0], 3), "end": round(sp[-1][1], 3), "words": ws})

out = {"duration": round(dur, 3), "source": audio.split("/")[-1], "method": "silencedetect + DP por frase + palavras proporcionais às letras", "lines": lines}
json.dump(out, open(out_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for l in lines:
    print(f"{l['start']:6.2f} {l['end']:6.2f}  {l['text']}")
print(f"{n} frases, {m} trechos de fala, {dur:.2f} s")
