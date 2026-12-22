"""Sons originais sintetizados (numpy) + mix do teste "confia". uso: python sons_confia.py public/confia"""
import sys, numpy as np, soundfile as sf
P = sys.argv[1]; v, SR = sf.read(f"{P}/voz.wav"); N = SR * 10; r = np.random.default_rng(7); t = np.arange(N) / SR
def put(m, s, at): i = int(at * SR); n = min(len(s), N - i); m[i:i + n] += s[:n]
def nota(f, d, a, k): u = np.arange(int(d * SR)) / SR; return a * (np.sin(2 * np.pi * f * u) + .3 * np.sin(4 * np.pi * f * u)) * np.exp(-u * k) * np.minimum(1, u * 200)
# cama: acorde menor bem baixo, que fica mais grave depois da queda
q = 138 / 24; env = np.minimum(1, t / .6) * np.minimum(1, (10 - t) / .8); mud = 1 / (1 + np.exp(-(t - q) * 8))
ac = lambda fs: sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate(fs)) / 4
fx = .05 * env * (ac([146.83, 220, 261.63, 349.23]) * (1 - mud) + ac([116.54, 174.61, 233.08, 293.66]) * mud) * (.85 + .15 * np.sin(t * 2))
u = np.arange(int(.1 * SR)) / SR; put(fx, .4 * np.sin(2 * np.pi * (380 * u + 3200 * u * u)) * np.exp(-u * 34), q)  # pop
for i, f in enumerate([880, 740, 587, 440]): put(fx, nota(f, .4, .11, 9), q + .04 + i * .075)  # descida 60 -> 40
for i in range(16): put(fx, nota(2600 + r.random() * 3200, .12, .03, 40), q + .02 + r.random() * .5)  # faíscas
for i, f in enumerate([349.23, 293.66, 233.08]): put(fx, nota(f, 1.6, .06, 2.4), 6.9 + i * .55)  # choro: três notas
m = v[:N] + fx; sf.write(f"{P}/mix.wav", m / max(1, np.abs(m).max() / .95), SR); print("pico", np.abs(m).max())
