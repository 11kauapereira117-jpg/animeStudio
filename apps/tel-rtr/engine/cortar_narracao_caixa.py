#!/usr/bin/env python3
"""Corta UMA narração inteira (feita pelo dono) nas 15 falas do caixa: acha os silêncios, escolhe os 14 cortes
que melhor juntam tamanho da pausa e proximidade do ponto esperado (pela contagem de letras de cada fala) e
escreve public/caixa/N01.wav…N15.wav (apaga as vozes provisórias). Depois rode engine/vozes_caixa.py.
   python3 engine/cortar_narracao_caixa.py <narracao.mp3|wav>"""
import os, re, subprocess, sys
APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROJ = os.environ.get("PROJ", "caixa")
src = sys.argv[1]
falas = [l.split("|", 3) for l in open(os.path.join(APP, f"roteiros/{PROJ}_falas.txt"), encoding="utf-8") if l.strip()]
codes = [f[0].strip() for f in falas]; texts = [f[3].strip() for f in falas]
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src]))
log = subprocess.run(["ffmpeg", "-v", "info", "-i", src, "-af", "silencedetect=n=-38dB:d=0.18", "-f", "null", "-"], capture_output=True, text=True).stderr
sil = list(zip([float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)], [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]))
v0 = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
v1 = sil[-1][0] if sil and sil[-1][1] > dur - 0.05 else dur
inner = [p for p in sil if p[0] > v0 + 0.1 and p[1] < v1 - 0.1]
need = len(codes) - 1
if len(inner) < need: sys.exit(f"só achei {len(inner)} pausas, preciso de {need}: deixe ~meio segundo entre os parágrafos")
peso = [len(re.sub(r"\W", "", t)) for t in texts]; tot = sum(peso); acc = 0; exp = []
for p in peso[:-1]: acc += p; exp.append(v0 + (v1 - v0) * acc / tot)
# programação dinâmica: escolhe need pausas em ordem, maximizando (tamanho*3 - distância do esperado)
import functools
@functools.lru_cache(None)
def best(i, j):  # i: próxima fala a cortar, j: primeira pausa disponível
    if i == need: return (0.0, ())
    if len(inner) - j < need - i: return (-1e9, ())
    a = best(i, j + 1)
    s, rest = best(i + 1, j + 1)
    p = inner[j]; b = (s + 3 * (p[1] - p[0]) - abs((p[0] + p[1]) / 2 - exp[i]), (j,) + rest)
    return max(a, b, key=lambda x: x[0])
cuts = [inner[j] for j in best(0, 0)[1]]
bounds = [max(0.0, v0 - 0.08)] + [c for p in cuts for c in (p[0] + 0.08, p[1] - 0.08)] + [min(dur, v1 + 0.15)]
d = os.path.join(APP, f"public/{PROJ}"); os.makedirs(d, exist_ok=True)
for f in os.listdir(d):
    if re.match(r"N\d+\.(wav|mp3)$", f): os.remove(os.path.join(d, f))
for k, c in enumerate(codes):
    a, b = bounds[2 * k], bounds[2 * k + 1]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-ac", "1", "-ar", "48000", os.path.join(d, c + ".wav")], check=True)
    print(c, f"{a:6.2f}–{b:6.2f}", texts[k][:50])
