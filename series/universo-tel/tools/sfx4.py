"""
EP03 sound effects (numpy only, seeded, nothing to license): "every lie brings your mom".
The mothers' teleport has ONE signature (mom_tele) with a big and a soft variation.
Imported by tools/sfxlib.py into its LIBRARY.
"""
import numpy as np
from sfx2 import SR, t_, env, noise, bp, lp, modal

rng = np.random.default_rng(303)


def _tele(d, k_pitch, k_gain, puff):
    t = t_(d)
    # a magic "ploft": a fast sparkle glissando down, a cartoon bloop and a puff of air
    f = 2400 * np.exp(-t * 9 / d) * k_pitch + 500
    gl = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5) * 0.35
    sh = sum(np.sin(2 * np.pi * (2600 + 520 * k) * k_pitch * t) * np.exp(-((t - 0.04 * k) ** 2) / 0.0006) for k in range(7)) * 0.2
    bf = 520 * np.exp(-t * 14) * k_pitch + 140
    bloop = np.sin(2 * np.pi * np.cumsum(bf) / SR) * env(len(t), 0.004, 0.12) * 0.8
    air = lp(noise(d), 1400) * env(len(t), 0.01, 0.22) * puff
    return (gl + sh + bloop + air) * k_gain


def mom_tele():
    return _tele(0.65, 1.0, 1.0, 0.9)


def mom_tele_big():
    x = _tele(0.9, 0.8, 1.15, 1.4)
    boom = np.sin(2 * np.pi * 70 * t_(0.9)) * env(int(0.9 * SR), 0.003, 0.25) * 0.8
    return x + boom


def mom_tele_soft():
    return _tele(0.6, 1.2, 0.6, 0.4)


def kids_laugh():
    # a classroom laughing: many short "ha" pulses (vowel formants), random pitch and timing
    d = 1.8; x = np.zeros(int(d * SR))
    for v in range(7):
        f0 = 260 + rng.random() * 180; start = rng.random() * 0.25
        for i in range(int(4 + rng.random() * 5)):
            at = start + i * (0.16 + rng.random() * 0.05)
            if at > d - 0.2: break
            n = int(0.13 * SR); tt = np.arange(n) / SR
            src = np.sign(np.sin(2 * np.pi * f0 * (1 + 0.05 * np.sin(tt * 30)) * tt)) * 0.5 + noise(0.13)[:n] * 0.2
            h = (bp(src, 850, 4) + bp(src, 1300, 5) * 0.7) * env(n, 0.01, 0.06)
            a = int(at * SR); x[a:a + n] += h[: len(x) - a] * (0.5 + rng.random() * 0.4)
    return x * np.minimum(1, (d - t_(d)) / 0.4)


def rain_amb():
    d = 3.0; t = t_(d)
    x = lp(noise(d), 5000) * 0.35 + bp(noise(d), 2500, 1.0) * 0.25
    for _ in range(120):
        a = int(rng.random() * (d - 0.02) * SR); m = modal([1800 + rng.random() * 2500], [0.01], [0.3], 0.02)
        x[a:a + len(m)] += m[: len(x) - a] * 0.6
    return x


def game_blips():
    # a chiptune game loop under the headphones
    d = 1.6; x = np.zeros(int(d * SR))
    notes = [523, 659, 784, 1047, 784, 659, 880, 1175]
    for i, f in enumerate(notes * 2):
        n = int(0.1 * SR); tt = np.arange(n) / SR
        b = np.sign(np.sin(2 * np.pi * f * tt)) * 0.3 * env(n, 0.002, 0.05)
        a = int(i * 0.1 * SR); x[a:a + n] += b[: len(x) - a]
    return x


def cup_set():
    # porcelain cup put down on its saucer: a dry little clack
    d = 0.35
    return modal([2300, 3900, 5200], [0.03, 0.02, 0.015], [0.8, 0.5, 0.3], d) + bp(noise(d), 3000, 3) * env(int(d * SR), 0.001, 0.01) * 0.5


def pencil_drop():
    d = 0.6; x = np.zeros(int(d * SR))
    for at, g in [(0.0, 1.0), (0.12, 0.6), (0.2, 0.35), (0.26, 0.2)]:
        m = modal([1900, 3100], [0.015, 0.01], [0.6, 0.3], 0.06)
        a = int(at * SR); x[a:a + len(m)] += m * g
    return x


def rimshot():
    # ba-dum-tss: the joke closes
    d = 1.3; x = np.zeros(int(d * SR))
    for at, f in [(0.0, 180), (0.18, 120)]:
        n = int(0.25 * SR); tt = np.arange(n) / SR
        drum = np.sin(2 * np.pi * f * tt * (1 - tt)) * env(n, 0.002, 0.07) + bp(noise(0.25)[:n], 1800, 2) * env(n, 0.001, 0.02) * 0.6
        a = int(at * SR); x[a:a + n] += drum
    c = int(0.4 * SR); cy = bp(noise(d - 0.4), 8000, 0.8) * env(int((d - 0.4) * SR), 0.002, 0.3) * 0.7
    x[c:c + len(cy)] += cy
    return x


def reveal_sting():
    # dun-dun-DUUN (low brass-like saws)
    d = 1.6; x = np.zeros(int(d * SR))
    for at, f, L in [(0.0, 110, 0.22), (0.3, 104, 0.22), (0.62, 82, 0.95)]:
        n = int(L * SR); tt = np.arange(n) / SR
        saw = sum(np.sin(2 * np.pi * f * h * tt) / h for h in range(1, 9)) * env(n, 0.01, L * 0.6)
        a = int(at * SR); x[a:a + n] += lp(saw, 1600) * 0.6
    return x


def idea_ding():
    d = 0.9
    return modal([1568, 2093, 3136], [0.5, 0.4, 0.3], [0.6, 0.45, 0.25], d) + np.sin(2 * np.pi * np.cumsum(600 + 1800 * t_(d) / d) / SR) * env(int(d * SR), 0.01, 0.1) * 0.15


LIBRARY = {
    "mom_tele": mom_tele, "mom_tele_big": mom_tele_big, "mom_tele_soft": mom_tele_soft, "kids_laugh": kids_laugh,
    "rain_amb": rain_amb, "game_blips": game_blips, "cup_set": cup_set, "pencil_drop": pencil_drop,
    "rimshot": rimshot, "reveal_sting": reveal_sting, "idea_ding": idea_ding,
}
