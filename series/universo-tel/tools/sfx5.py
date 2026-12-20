"""
EP04 sound effects (numpy only, seeded, nothing to license): "O Garoto que Nunca Acerta".
An adult audience laugh (the sitcom laugh track), a face on glass, an elbow squeak, the wish
portal's shimmer, wind in the hair, a pizza avalanche. Imported by tools/sfxlib.py into its LIBRARY.
"""
import numpy as np
from sfx2 import SR, t_, env, noise, bp, lp, modal

rng = np.random.default_rng(404)


def audience_laugh():
    # a cinema audience: many voices "ha-ha" at lower pitch, a swell then a tail, plus chatter noise
    d = 3.2; x = np.zeros(int(d * SR))
    for v in range(22):
        f0 = 120 + rng.random() * 180; start = rng.random() * 0.35
        for i in range(int(5 + rng.random() * 8)):
            at = start + i * (0.17 + rng.random() * 0.06)
            if at > d - 0.3: break
            n = int(0.15 * SR); tt = np.arange(n) / SR
            src = np.sign(np.sin(2 * np.pi * f0 * (1 + 0.06 * np.sin(tt * 28)) * tt)) * 0.5 + noise(0.15)[:n] * 0.25
            h = (bp(src, 700, 3) + bp(src, 1150, 4) * 0.6) * env(n, 0.01, 0.07)
            a = int(at * SR); x[a:a + n] += h[: len(x) - a] * (0.3 + rng.random() * 0.4) * np.exp(-at / 2.2)
    x += bp(noise(d), 900, 0.8) * 0.08 * np.exp(-t_(d) / 1.5)
    return x * np.minimum(1, (d - t_(d)) / 0.6)


def glass_thud():
    d = 0.7; t = t_(d)
    thud = np.sin(2 * np.pi * (110 + 60 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.08)
    ring = modal([2400, 3700, 5200, 6900], [0.25, 0.18, 0.12, 0.08], [0.35, 0.25, 0.15, 0.1], d)
    return thud + ring + lp(noise(d), 3000) * env(len(t), 0.002, 0.03) * 0.4


def squeak():
    d = 0.35; t = t_(d)
    f = 1400 + 900 * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.01, 0.12) * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * t))


def magic():
    d = 1.6; t = t_(d)
    x = sum(np.sin(2 * np.pi * (1200 + 300 * k) * t * (1 + 0.3 * t)) * np.exp(-((t - 0.12 * k) ** 2) / 0.01) for k in range(10)) * 0.15
    pad = sum(np.sin(2 * np.pi * f * t) for f in (220, 277, 330, 440)) * env(len(t), 0.3, 0.8) * 0.12
    return x + pad + bp(noise(d), 4000, 1) * env(len(t), 0.2, 0.6) * 0.15


def wind():
    d = 2.5; t = t_(d)
    return bp(noise(d), 600, 0.7) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.6 * t)) * env(len(t), 0.4, 0.9) * 0.9


def avalanche():
    # hundreds of slices: soft thuds raining down, a rumble under
    d = 2.2; x = lp(noise(d), 300) * env(int(d * SR), 0.05, 1.2) * 0.6
    for _ in range(90):
        a = int(rng.random() * (d - 0.1) * SR); n = int(0.06 * SR); tt = np.arange(n) / SR
        h = np.sin(2 * np.pi * (180 + rng.random() * 160) * tt) * np.exp(-tt / 0.02)
        x[a:a + n] += h[: len(x) - a] * (0.2 + rng.random() * 0.3)
    return x


LIBRARY = {"audience_laugh": audience_laugh, "glass_thud": glass_thud, "squeak": squeak, "magic": magic, "wind": wind, "avalanche": avalanche}
