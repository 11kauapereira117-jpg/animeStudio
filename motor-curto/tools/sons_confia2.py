"""Sons originais sintetizados (numpy) + mix do "confia2". uso: python sons_confia2.py public/confia public/confia2"""
import os, sys, numpy as np, soundfile as sf
V, P = sys.argv[1:3]; os.makedirs(P, exist_ok=True); v, SR = sf.read(f"{V}/voz.wav"); N = SR * 10; r = np.random.default_rng(11); t = np.arange(N) / SR; F = 24
CORTES, POPS, Q = [20, 60, 96, 126, 168, 204], [4, 29, 68, 102, 128, 174, 210], 138 / F
def banda(x, a, b): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * (f > a) * (f < b), len(x))
def put(m, s, at): i = max(0, int(at * SR)); n = min(len(s), N - i); m[i:i + n] += s[:n]
u = lambda d: np.arange(int(d * SR)) / SR
def tum(a, f0=62): x = u(.22); return a * np.sin(2 * np.pi * (f0 * x - 60 * x * x)) * np.exp(-x * 19) * np.minimum(1, x * 300) + a * .3 * np.sin(2 * np.pi * 130 * x) * np.exp(-x * 34)
def whoosh(a, d=.34): x = np.linspace(0, 1, int(d * SR)); n = r.normal(size=len(x)); g = banda(n, 300, 1400) * (1 - x) + banda(n, 1200, 5200) * x; return a * g / np.abs(g).max() * np.sin(np.pi * x) ** 2
def pop(a): x = u(.09); return a * np.sin(2 * np.pi * (420 * x + 3800 * x * x)) * np.exp(-x * 40)
fx = np.zeros(N)
chuva = banda(r.normal(size=N), 900, 7000); fx += .022 * chuva / chuva.std() * (.8 + .2 * np.sin(t * 1.7)) * np.minimum(1, t / .3) * np.minimum(1, (10 - t) / .5)
# coração: calmo, acelera até a queda, falha e volta lento
b = .1
while b < 9.7:
    if not Q - .1 < b < Q + .7: g = .5 if b < Q else .42; put(fx, tum(g), b); put(fx, tum(g * .7, 54), b + .17)
    b += (.8 - .28 * min(1, b / Q)) if b < Q else 1.0
for c in CORTES: put(fx, whoosh(.3), c / F - .19)
for p in POPS: put(fx, pop(.16), p / F); [put(fx, .025 * np.sin(2 * np.pi * (2600 + r.random() * 3000) * u(.12)) * np.exp(-u(.12) * 40), p / F + r.random() * .3) for _ in range(6)]
put(fx, tum(.45, 80), 27 / F)  # soco de zoom
# CRACK: estalos secos em cascata + vidro + grave
for d, a in [(0, .85), (.035, .5), (.06, .65), (.11, .35), (.17, .4), (.26, .2)]: x = u(.07); n = banda(r.normal(size=len(x)), 1500, 9000); put(fx, a * n / np.abs(n).max() * np.exp(-x * 75), Q + d)
for _ in range(14): x = u(.25); put(fx, .045 * np.sin(2 * np.pi * (2200 + r.random() * 4200) * x) * np.exp(-x * 24), Q + .03 + r.random() * .4)
put(fx, tum(.8, 90), Q)
x = u(3 / F); put(fx, .13 * np.sign(np.sin(2 * np.pi * 95 * x)) * (np.floor(x * 48) % 2), Q)  # glitch
x = u(1.5); n = banda(r.normal(size=len(x)), 30, 170); put(fx, .3 * n / np.abs(n).max() * np.exp(-x * 2.2) * np.minimum(1, x * 9), 216 / F)  # trovão distante
baixa = np.ones(N); i, j = int(.85 * SR), int(2.5 * SR); baixa[i:j] = .6; m = v[:N] * 1.1 + fx * baixa
m = np.tanh(m * 1.05) / 1.05; sf.write(f"{P}/mix.wav", m / max(1, np.abs(m).max() / .95), SR); print("pico", round(np.abs(m).max(), 2))
