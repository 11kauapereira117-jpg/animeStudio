"""
Stage 3.5 sound effects (numpy only, seeded, nothing to license): the wedding / lunch / montage
sounds of EP01. Imported by tools/sfxlib.py into its LIBRARY.
Shaped noise and resonators rather than bare oscillators, so they read as physical sounds.
"""
import numpy as np

SR = 44100
rng = np.random.default_rng(35)


def t_(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.004, d=0.2):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / max(d, 1e-4))
    return e


def noise(d):
    return rng.standard_normal(int(d * SR))


def bp(x, f, q=8.0):
    """Two-pole resonator (band-pass) at f Hz."""
    r = np.exp(-np.pi * f / q / SR)
    c = 2 * r * np.cos(2 * np.pi * f / SR)
    y = np.zeros_like(x)
    y1 = y2 = 0.0
    g = 1 - r
    for i, v in enumerate(x):
        y0 = g * v + c * y1 - r * r * y2
        y[i] = y0
        y2, y1 = y1, y0
    return y


def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.zeros_like(x)
    p = 0.0
    for i, v in enumerate(x):
        p = (1 - a) * v + a * p
        y[i] = p
    return y


def modal(freqs, decays, amps, d):
    t = t_(d)
    return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / dc) for f, dc, a in zip(freqs, decays, amps))


def inhale():
    # a nasal breath in: breathy noise rising in pitch and level, 0.55 s
    d = 0.55
    n = noise(d)
    t = t_(d)
    y = bp(n, 900, 2) * 0.6 + bp(n, 2400, 3) * 0.4
    return y * (t / d) ** 1.5 * np.minimum(1, (d - t) * 25)


def sneeze_f():
    # "ah-TCHIM": a short voiced 'ah' (formants) then a hard noisy burst
    a = t_(0.22)
    f0 = 330 + 60 * a / 0.22
    ph = 2 * np.pi * np.cumsum(f0) / SR
    src = np.sign(np.sin(ph)) * 0.5 + 0.2 * rng.standard_normal(len(a))
    ah = (bp(src, 800, 6) + 0.7 * bp(src, 1300, 6)) * np.sin(np.pi * a / 0.22) ** 0.6
    b = noise(0.32)
    tch = (bp(b, 3200, 2.5) + 0.5 * bp(b, 6000, 2)) * env(len(b), 0.004, 0.07)
    im = (bp(b, 1800, 4)) * env(len(b), 0.02, 0.12) * 0.6
    return np.concatenate([ah * 0.6, np.zeros(int(0.03 * SR)), tch + im])


def teleport():
    # a rising swirl + sparkling shimmer + a soft pop: the sneeze teleport
    d = 0.7
    t = t_(d)
    f = 300 + 2600 * (t / d) ** 2
    sw = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * 0.5
    sh = sum(np.sin(2 * np.pi * (3000 + 700 * k) * t) * np.exp(-((t - 0.3 - 0.05 * k) ** 2) / 0.0008) for k in range(6)) * 0.25
    whoo = bp(noise(d), 1500, 1.5) * np.sin(np.pi * t / d) * 0.6
    pop = np.zeros_like(t)
    k = int(0.55 * SR)
    p = modal([180, 420], [0.03, 0.015], [1, 0.5], d - 0.55)
    pop[k:k + len(p)] = p * 0.9
    return sw + sh + whoo + pop


def soft_thud():
    # something light landing on a carpet (the bouquet)
    n = noise(0.25)
    return lp(n, 500) * env(len(n), 0.003, 0.05) * 3 + bp(noise(0.25), 2500, 2) * env(int(0.25 * SR), 0.002, 0.03) * 0.4


def ring_spin():
    # a ring hitting wood, then spinning down: clinks accelerating and fading (the coin spin)
    d = 2.0
    out = np.zeros(int(d * SR))
    times = [0.0]
    gap = 0.16
    while times[-1] < d - 0.15:
        times.append(times[-1] + gap)
        gap *= 0.86
        if gap < 0.012:
            break
    for i, tt in enumerate(times):
        a = 1.0 if i == 0 else 0.5 * (1 - i / len(times)) + 0.12
        c = modal([2850, 4130, 6200], [0.09, 0.06, 0.04], [1, 0.6, 0.3], 0.25) * a
        k = int(tt * SR)
        out[k:k + len(c)] += c[: len(out) - k]
    # the final wobble rattle
    k = int(times[-1] * SR)
    w = bp(noise(0.25), 3500, 6) * env(int(0.25 * SR), 0.01, 0.08) * 0.3
    out[k:k + len(w)] += w[: len(out) - k]
    return out


def shutter():
    # a camera: mirror slap + shutter click + film-advance whirr
    a = bp(noise(0.05), 2200, 3) * env(int(0.05 * SR), 0.001, 0.008)
    b = bp(noise(0.05), 3800, 4) * env(int(0.05 * SR), 0.001, 0.006)
    t = t_(0.22)
    w = np.sign(np.sin(2 * np.pi * 95 * t)) * bp(noise(0.22), 1200, 2) * 0.15 * np.sin(np.pi * t / 0.22)
    return np.concatenate([a, np.zeros(int(0.035 * SR)), b, np.zeros(int(0.03 * SR)), w])


def gasp_crowd():
    # many short breathy 'hah!' gasps, slightly spread in time and pitch
    d = 0.9
    out = np.zeros(int(d * SR))
    for k in range(9):
        g = t_(0.28)
        f = rng.uniform(500, 1100)
        v = (bp(noise(0.28), f, 3) + 0.6 * bp(noise(0.28), f * 2.2, 4)) * env(len(g), 0.015, 0.09)
        i = int(rng.uniform(0, 0.12) * SR)
        out[i:i + len(v)] += v * rng.uniform(0.5, 1)
    return out


def body_fall():
    # a body hitting a wooden floor: low thump + floorboard knock + cloth
    t = t_(0.5)
    th = np.sin(2 * np.pi * (70 + 40 * np.exp(-t / 0.03)) * t) * np.exp(-t / 0.12)
    kn = modal([210, 330], [0.06, 0.05], [0.5, 0.3], 0.5)
    cl = bp(noise(0.5), 1800, 1.5) * env(int(0.5 * SR), 0.004, 0.06) * 0.3
    return th + kn + cl


def clink():
    # cutlery on a plate
    return modal([3100, 4780, 7300], [0.12, 0.08, 0.05], [1, 0.7, 0.4], 0.35) + bp(noise(0.35), 5000, 3) * env(int(0.35 * SR), 0.001, 0.01) * 0.4


def spit():
    # a spray 'pfff' with a wet attack
    d = 0.35
    t = t_(d)
    n = noise(d)
    return (bp(n, 1800, 1.4) * 0.8 + bp(n, 4200, 2) * 0.5) * env(len(n), 0.006, 0.09) + np.sin(2 * np.pi * 140 * t) * np.exp(-t / 0.02) * 0.5


def box_thud():
    # a cardboard box set down hard
    t = t_(0.4)
    return np.sin(2 * np.pi * 120 * t) * np.exp(-t / 0.06) + bp(noise(0.4), 700, 2) * env(len(t), 0.002, 0.05) * 0.8 + bp(noise(0.4), 2500, 3) * env(len(t), 0.001, 0.015) * 0.3


def plug():
    # a charger pulled out: plastic click + cable swish
    a = bp(noise(0.04), 3000, 6) * env(int(0.04 * SR), 0.001, 0.005)
    t = t_(0.2)
    s = bp(noise(0.2), 2500, 1.5) * np.sin(np.pi * t / 0.2) * 0.35
    return np.concatenate([a, s])


def flip():
    # a calendar page flipped: paper flutter
    d = 0.22
    t = t_(d)
    n = bp(noise(d), 3200, 1.3) * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * t) ** 2)
    return n * np.sin(np.pi * t / d) ** 0.7


def meow():
    # a cat's 'mrraow': a voiced source through moving formants
    d = 0.6
    t = t_(d)
    f0 = 520 + 220 * np.sin(np.pi * t / d) - 120 * t
    src = np.sign(np.sin(2 * np.pi * np.cumsum(f0) / SR)) + 0.15 * rng.standard_normal(len(t))
    y = np.zeros_like(t)
    seg = int(0.06 * SR)
    for k in range(0, len(t), seg):
        u = k / len(t)
        f1 = 700 + 900 * np.sin(np.pi * u)
        y[k:k + seg] = bp(src[k:k + seg], f1, 5)[: len(y[k:k + seg])]
    return lp(y, 4000) * np.sin(np.pi * t / d) ** 0.5


def cheer():
    # a party horn blown + a quick 'yeah' crowd swell
    d = 0.8
    t = t_(d)
    f = 440 * (1 + 0.04 * np.sin(2 * np.pi * 7 * t))
    horn = (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5)
    horn = bp(horn, 900, 2) * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) * 6)
    crowd = bp(noise(d), 1100, 1.2) * np.sin(np.pi * t / d) * 0.5
    return horn + crowd


def gulp():
    # food in the mouth: a wet gulp
    t = t_(0.18)
    f = 300 - 150 * t / 0.18
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.18) * 0.8


LIBRARY = {
    "inhale": inhale, "sneeze_f": sneeze_f, "teleport": teleport, "soft_thud": soft_thud,
    "ring_spin": ring_spin, "shutter": shutter, "gasp_crowd": gasp_crowd, "body_fall": body_fall,
    "clink": clink, "spit": spit, "box_thud": box_thud, "plug": plug, "flip": flip, "meow": meow,
    "cheer": cheer, "gulp": gulp,
}
