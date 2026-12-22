"""Trilha original sintetizada (numpy), contínua, + mix. uso: python sons_espirro2.py public/espirro2 [segundos]"""
import json, sys, numpy as np, soundfile as sf
P = sys.argv[1]; v, SR = sf.read(f"{P}/voz.wav"); D = float(sys.argv[2]) if len(sys.argv) > 2 else len(v) / SR
N = int(D * SR); v = np.pad(v, (0, max(0, N - len(v))))[:N]; T = json.load(open(f"{P}/timing.json"))["lines"]; m = np.zeros(N); r = np.random.default_rng(3)
u = lambda d: np.arange(int(d * SR)) / SR; hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def put(s, at, a=1):
    i = max(0, int(at * SR)); s = s[:max(0, N - i)]; m[i:i + len(s)] += a * s
def pluck(n, d=.45): x = u(d); return sum(np.sin(2 * np.pi * hz(n) * k * x) / k ** 1.6 * np.exp(-x * (7 + 3 * k)) for k in range(1, 6)) * np.minimum(1, x * 400)
def orgao(n, d): x = u(d); return sum(np.sin(2 * np.pi * hz(n) * k * x) * g for k, g in [(1, 1), (2, .5), (3, .2), (4, .15)]) * np.minimum(1, x * 25) * np.minimum(1, (d - x) * 12)
def baixo(n): x = u(.32); return np.sin(2 * np.pi * hz(n) * x) * np.exp(-x * 7) * np.minimum(1, x * 200)
def shaker(): x = u(.05); return r.normal(size=len(x)) * np.exp(-x * 90)
B, casa = 60 / 126, T[2]["s"] - .1; AC = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [59, 62, 67])]
b = 0
while b * B < D:
    at = b * B; g, ac = AC[(b // 4) % 4]
    put(baixo(g if b % 2 == 0 else g + 7), at, .34); put(shaker(), at + B / 2, .05)
    for n in ac: put(pluck(n + 12), at + B / 2, .085)
    put(pluck(ac[[0, 2, 1, 2][b % 4]] + 24), at, .07)
    if at >= casa and b % 4 == 0: [put(orgao(n, B * 4), at, .035) for n in ac]
    b += 1
env = np.convolve(np.abs(v), np.ones(int(.12 * SR)) / int(.12 * SR), "same"); m *= 1 - .45 * np.clip(env / .08, 0, 1)
out = v * 1.05 + m * .8
fim = int(.12 * SR); out[-fim:] *= np.linspace(1, 0, fim); print("pico", round(np.abs(out).max(), 2), "| trilha mínima (rms por 0,5 s)", round(min(np.sqrt(np.mean(m[i:i + SR // 2] ** 2)) for i in range(0, N - SR // 2, SR // 2)), 4))
out = np.tanh(out * 1.05) / 1.05; sf.write(f"{P}/mix.wav", out / max(1, np.abs(out).max() / .95), SR)
