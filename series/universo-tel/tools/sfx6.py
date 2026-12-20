"""
EP05 sound effects (numpy only, seeded, nothing to license): "O Último Caçador de Vampiros".
Thunder, a door bell, a bike chain freewheel, a water throw, a door creak, a force-field hum, a
bat swarm, a game inventory "equip". Imported by tools/sfxlib.py into its LIBRARY.
"""
import numpy as np
from sfx2 import SR, t_, env, noise, bp, lp, modal

rng = np.random.default_rng(505)


def thunder():
    # a sharp crack, then a long rolling low rumble with random swells
    d = 3.0; t = t_(d)
    crack = bp(noise(d), 2500, 0.6) * np.exp(-t / 0.05) * 1.2
    roll = lp(noise(d), 160) * (0.6 + 0.4 * np.sin(2 * np.pi * (1.3 + 0.5 * np.sin(t * 2.1)) * t)) * env(len(t), 0.05, 2.2) * 2.5
    return crack + roll


def doorbell():
    # "ding-dong": two struck bells, a major third down
    d = 1.6; x = np.zeros(int(d * SR))
    for at, f in ((0.0, 880), (0.45, 698)):
        b = modal([f, f * 2.0, f * 3.01], [1.0, 0.35, 0.15], [1.0, 0.5, 0.25], d - at)
        a = int(at * SR); x[a:] += b[: len(x) - a] * 0.6
    return x


def bike_chain():
    # a freewheel ratchet: fast clicks with a pedalling rhythm and a light whoosh
    d = 2.0; x = lp(noise(d), 1200) * 0.08
    rate = 26
    for i in range(int(d * rate)):
        a = int((i / rate) * SR); n = int(0.006 * SR)
        x[a:a + n] += bp(noise(0.006), 4200, 2)[:n] * (0.5 + 0.3 * np.sin(i * 0.9))
    return x


def water_throw():
    # a splash: a noisy burst with bubbly ripples
    d = 0.9; t = t_(d)
    x = bp(noise(d), 1500, 0.5) * env(len(t), 0.005, 0.25)
    for _ in range(14):
        a = int(rng.random() * 0.6 * SR); n = int(0.04 * SR); tt = np.arange(n) / SR
        f = 600 + rng.random() * 900
        x[a:a + n] += np.sin(2 * np.pi * (f + 4000 * tt) * tt) * np.exp(-tt / 0.012) * 0.35
    return x


def door_creak():
    d = 1.2; t = t_(d)
    f = 180 + 120 * np.sin(2 * np.pi * 0.7 * t) + 40 * t
    saw = ((np.cumsum(f) / SR) % 1.0) * 2 - 1
    return bp(saw * (0.6 + 0.4 * (rng.random(len(t)) > 0.6)), 900, 1.5) * env(len(t), 0.1, 0.4) * 0.8


def barrier():
    # a force field: a buzzing hum that zaps on and fades
    d = 0.8; t = t_(d)
    hum = np.sign(np.sin(2 * np.pi * 120 * t)) * 0.3 + np.sin(2 * np.pi * 240 * t) * 0.4
    zap = bp(noise(d), 3000, 1) * np.exp(-t / 0.04)
    return lp(hum, 1800) * env(len(t), 0.01, 0.4) + zap * 0.8


def bats():
    # a swarm: many small flaps and high squeaks
    d = 2.4; x = np.zeros(int(d * SR))
    for _ in range(70):
        a = int(rng.random() * (d - 0.1) * SR); n = int(0.05 * SR)
        x[a:a + n] += lp(noise(0.05), 900)[:n] * env(n, 0.005, 0.03) * (0.3 + rng.random() * 0.3)
    for _ in range(12):
        a = int(rng.random() * (d - 0.2) * SR); n = int(0.08 * SR); tt = np.arange(n) / SR
        x[a:a + n] += np.sin(2 * np.pi * (5200 + 1500 * np.sin(tt * 90)) * tt) * env(n, 0.005, 0.04) * 0.12
    return x * np.minimum(1, t_(d) / 0.3) * np.minimum(1, (d - t_(d)) / 0.5)


def equip():
    # a game "item get": a quick rising arpeggio of square blips
    d = 0.5; x = np.zeros(int(d * SR))
    for i, f in enumerate((660, 880, 1320)):
        a = int(i * 0.07 * SR); n = int(0.12 * SR); tt = np.arange(n) / SR
        x[a:a + n] += np.sign(np.sin(2 * np.pi * f * tt)) * env(n, 0.002, 0.08) * 0.25
    return x


LIBRARY = {"thunder": thunder, "doorbell": doorbell, "bike_chain": bike_chain, "water_throw": water_throw, "door_creak": door_creak,
           "barrier": barrier, "bats": bats, "equip": equip}
