"""Sons originais sintetizados (numpy) + mix do E1. uso: python sons_e1.py public/e1"""
import sys, numpy as np, soundfile as sf
P = sys.argv[1]; v, SR = sf.read(f"{P}/voz.wav"); N = SR * 10; r = np.random.default_rng(7); t = np.arange(N) / SR
def lp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / fc) ** 4), len(x))
def put(m, s, at): i = int(at * SR); n = min(len(s), N - i); m[i:i + n] += s[:n]
wind = lp(r.normal(size=N), 420); wind *= (0.6 + 0.4 * np.sin(t * 1.3)) / np.abs(wind).max()
pad = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate([73.42, 110, 146.83, 174.61])) / 4 * (0.8 + 0.2 * np.sin(t * 2))
fx = np.zeros(N)
def thud(d, f0, a): u = np.arange(int(d * SR)) / SR; return a * np.sin(2 * np.pi * (f0 * u - 12 * u * u)) * np.exp(-u * 5 / d) + a * .5 * lp(r.normal(size=len(u)), 300) * np.exp(-u * 6 / d)
def pop(a): u = np.arange(int(.09 * SR)) / SR; return a * np.sin(2 * np.pi * (420 * u + 3800 * u * u)) * np.exp(-u * 40)
def whoosh(d, a): u = np.linspace(0, 1, int(d * SR)); return a * lp(r.normal(size=len(u)), 1500) * np.sin(np.pi * u) ** 2
put(fx, pop(.35), 4 / 24); put(fx, thud(.5, 90, .5), 10 / 24); put(fx, whoosh(1.4, .5), 46 / 24); put(fx, pop(.45), 97 / 24); put(fx, thud(1.4, 62, .9), 128 / 24); put(fx, whoosh(.3, .5), 178 / 24); put(fx, pop(.3), 181 / 24)
env = np.convolve(np.abs(v), np.ones(4800) / 4800, "same"); duck = 1 - .6 * np.clip(env / .08, 0, 1)
bed = (wind * .10 + pad * .07) * duck * np.minimum(1, np.minimum(t / .3, (10 - t) / .4))
m = v * .95 + bed + fx * .45; m = np.tanh(m * 1.1) * .88
sf.write(f"{P}/mix.wav", m, SR); print("pico", abs(m).max(), "voz rms", np.sqrt((v[env > .02] ** 2).mean()), "fundo rms", np.sqrt((bed ** 2).mean()))
