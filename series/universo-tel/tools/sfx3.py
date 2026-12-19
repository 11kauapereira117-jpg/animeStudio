"""
EP02 sound effects (numpy only, seeded, nothing to license): the "ex out loud" episode.
Imported by tools/sfxlib.py into its LIBRARY.
"""
import numpy as np
from sfx2 import SR, t_, env, noise, bp, lp, modal

rng = np.random.default_rng(202)


def record_scratch():
    # the music stops: a vinyl scratch (noise through a fast falling resonance)
    d = 0.45; t = t_(d)
    f = 1800 * np.exp(-t * 7) + 120
    ph = np.cumsum(f) / SR
    x = np.sign(np.sin(2 * np.pi * ph)) * 0.25 + noise(d) * 0.35
    x = bp(x, 900, 2.0) * env(len(t), 0.005, 0.18)
    return x


def glass_break():
    d = 0.7
    x = noise(d) * env(int(d * SR), 0.001, 0.06) * 0.8
    for i in range(7):
        at = int((0.02 + i * 0.05 + rng.random() * 0.03) * SR)
        m = modal([2600 + rng.random() * 3000, 4100 + rng.random() * 2000], [0.08, 0.05], [0.5, 0.3], 0.3)
        x[at:at + len(m)] += m[: len(x) - at] * (0.8 - i * 0.08)
    return bp(x, 3500, 1.2) + x * 0.3


def stamp():
    # a rubber stamp on paper: a low thump plus a slap
    d = 0.25
    thump = np.sin(2 * np.pi * 95 * t_(d)) * env(int(d * SR), 0.002, 0.05)
    slap = bp(noise(d), 1400, 3.0) * env(int(d * SR), 0.001, 0.02)
    return thump * 0.9 + slap * 0.8


def cash():
    # a register "ka-ching"
    d = 0.9; x = np.zeros(int(d * SR))
    k = bp(noise(0.06), 2200, 4) * env(int(0.06 * SR), 0.001, 0.02)
    x[: len(k)] += k
    b = modal([2093, 2637, 3136, 4186], [0.5, 0.45, 0.4, 0.3], [0.5, 0.4, 0.35, 0.2], d - 0.1)
    at = int(0.1 * SR); x[at:at + len(b)] += b
    return x


def murmur():
    # a room of people talking (formant-ish band noise, slowly modulated)
    d = 2.2; t = t_(d)
    x = sum(bp(noise(d), f, 6) * (0.6 + 0.4 * np.sin(2 * np.pi * (1.3 + i * 0.7) * t + i)) for i, f in enumerate([380, 620, 900, 1400]))
    return x * np.minimum(1, t / 0.2) * np.minimum(1, (d - t) / 0.3)


def vibrate():
    d = 0.6; t = t_(d)
    gate = (np.sin(2 * np.pi * 6 * t) > -0.2).astype(float)
    return lp(np.sign(np.sin(2 * np.pi * 150 * t)) * 0.6, 900) * gate * np.minimum(1, (d - t) / 0.05)


def fork_drop():
    d = 0.6; x = np.zeros(int(d * SR))
    for at, a in [(0, 1.0), (0.12, 0.55), (0.21, 0.3)]:
        m = modal([3100, 4700, 6200], [0.12, 0.08, 0.05], [0.5, 0.3, 0.2], 0.25) * a
        i = int(at * SR); x[i:i + len(m)] += m[: len(x) - i]
    return x


def heartbeat():
    d = 0.9; x = np.zeros(int(d * SR))
    for at in (0, 0.22):
        b = np.sin(2 * np.pi * 55 * t_(0.18)) * env(int(0.18 * SR), 0.01, 0.05)
        i = int(at * SR); x[i:i + len(b)] += b
    return x


def bubble_pop():
    d = 0.2; t = t_(d)
    f = 400 + 1600 * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.003, 0.06)


def treadmill():
    d = 2.0; t = t_(d)
    hum = np.sin(2 * np.pi * 110 * t) * 0.3 + lp(noise(d), 400) * 0.4
    thump = sum(np.exp(-np.maximum(0, t - k * 0.33) * 30) * (t >= k * 0.33) for k in range(6)) * 0.6
    return (hum + thump * np.sin(2 * np.pi * 70 * t)) * np.minimum(1, t / 0.1)


def church_bell():
    return modal([392, 784, 1180, 1568, 2350], [1.6, 1.1, 0.8, 0.5, 0.3], [0.6, 0.4, 0.3, 0.2, 0.1], 1.8)


LIBRARY = {
    "record_scratch": record_scratch, "glass_break": glass_break, "stamp": stamp, "cash": cash,
    "murmur": murmur, "vibrate": vibrate, "fork_drop": fork_drop, "heartbeat": heartbeat,
    "bubble_pop": bubble_pop, "treadmill": treadmill, "church_bell": church_bell,
}
