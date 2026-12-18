"""
Sound effects of the 10-second preview, synthesised locally (numpy only: no samples, no external
service, no licence to track) and mixed on the frames of out/test10s/events.json (output frames,
after the hit stop). No voice, no music.

    python3 research/sfx10s.py        → out/test10s/mix.wav (44.1 kHz, 16-bit stereo, 10 s)

Every sound is a small function of its own (seeded noise, so the mix is deterministic):
  step, buzz, ding, whoosh (rising / falling, band-swept noise), swish, plip, scuff, flap, thud,
  whirr (the spinning phone), pop (the catch), rustle (the jacket tugs), wahwah (the comic sting),
  ambience (outdoor bed with a few far birds).
"""
import json
import os
import wave

import numpy as np

SR = 44100
ROOT = os.path.join(os.path.dirname(__file__), "..", "out", "test10s")
DUR = 10.0
rng = np.random.default_rng(7)


def t_(d):
    return np.arange(int(SR * d)) / SR


def env(n, a=0.004, r=None, d=None):
    """Attack then exponential decay (d: time constant, s)."""
    x = np.arange(n) / SR
    e = np.minimum(1, x / max(a, 1e-4))
    if d:
        e *= np.exp(-x / d)
    if r:
        e *= np.clip((n / SR - x) / r, 0, 1)
    return e


def onepole(x, fc):
    """One-pole low-pass, fc may be an array (a sweep)."""
    fc = np.broadcast_to(np.asarray(fc, float), x.shape)
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    s = 0.0
    for i in range(len(x)):
        s = (1 - a[i]) * x[i] + a[i] * s
        y[i] = s
    return y


def band(x, lo, hi):
    return onepole(x, hi) - onepole(onepole(x, hi), lo)


def noise(d):
    return rng.standard_normal(int(SR * d))


# ---------------------------------------------------------------- sounds
def step(k=1.0, heavy=False):
    d = 0.11 if not heavy else 0.2
    n = noise(d)
    s = band(n, 300 * k, 2600 * k) * env(len(n), 0.002, d=0.025 if not heavy else 0.05) * 0.9
    x = t_(d)
    s += np.sin(2 * np.pi * (90 if not heavy else 70) * k * x) * env(len(x), 0.002, d=0.03 if not heavy else 0.06) * (0.8 if not heavy else 1.4)
    return s


def buzz(d=0.16):
    x = t_(d)
    sq = np.sign(np.sin(2 * np.pi * 172 * x)) * 0.5 + np.sin(2 * np.pi * 344 * x) * 0.3
    return onepole(sq, 1800) * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * x)) * env(len(x), 0.005, r=0.02)


def ding():
    out = np.zeros(int(SR * 0.9))
    for at, f0 in ((0.0, 1318.5), (0.09, 1975.5)):
        x = t_(0.8)
        tone = sum(a * np.sin(2 * np.pi * f0 * m * x) for m, a in ((1, 1), (2.01, 0.35), (3.02, 0.12)))
        tone *= env(len(x), 0.002, d=0.22)
        i = int(at * SR)
        out[i:i + len(x)] += tone[: len(out) - i] * 0.5
    return out


def whoosh(d=0.3, up=True, lo=300, hi=4500, peak=0.55):
    n = noise(d)
    u = np.linspace(0, 1, len(n))
    sweep = lo + (hi - lo) * (u if up else 1 - u) ** 1.5
    s = onepole(n, sweep) - onepole(onepole(n, sweep), 150)
    e = np.sin(np.pi * np.clip(u / peak, 0, 1) * 0.5) * np.clip((1 - u) / (1 - peak), 0, 1) ** 1.6
    return s * e * 1.6


def swish(d=0.14):
    return whoosh(d, True, 600, 5000, 0.45) * 0.55


def plip():
    x = t_(0.09)
    f = 1500 * np.exp(-x * 14)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.002, d=0.03) * 0.5


def scuff():
    n = noise(0.22)
    return band(n, 200, 1800) * env(len(n), 0.004, d=0.07) * 1.2


def flap(d=0.08):
    n = noise(d)
    return band(n, 500, 3500) * env(len(n), 0.002, d=0.025) * 0.7


def whirr(d):
    """The phone spinning: a buzz of air pulsing with the turns, slowing towards the catch."""
    x = t_(d)
    rate = 11 - 4 * x / d
    ph = np.cumsum(rate) / SR
    puls = 0.5 + 0.5 * np.cos(2 * np.pi * ph) ** 2
    n = noise(d)
    s = band(n, 900, 5200) * puls * env(len(n), 0.03, r=0.08) * 0.45
    return s


def pop():
    x = t_(0.25)
    f = 230 * np.exp(-x * 9) + 110
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.001, d=0.06) * 1.4
    n = noise(0.25)
    click = band(n, 1500, 7000) * env(len(n), 0.0005, d=0.008) * 0.9
    return body + click


def rustle(d=0.12):
    n = noise(d)
    return band(n, 1200, 6000) * env(len(n), 0.01, d=0.04) * 0.6


def wahwah():
    """Two descending muted-horn notes, the second bent down: the comic sting on the shame."""
    out = []
    for f0, d, bend in ((311.1, 0.15, 0.97), (277.2, 0.24, 0.84)):
        x = t_(d)
        f = f0 * (1 + (bend - 1) * (x / d) ** 1.5) * (1 + 0.012 * np.sin(2 * np.pi * 6 * x))
        ph = np.cumsum(f) / SR
        saw = sum(np.sin(2 * np.pi * k * ph) / k for k in range(1, 9))
        # the mute opening and closing (a wah)
        cut = 500 + 1800 * np.sin(np.pi * np.clip(x / d, 0, 1)) ** 2
        out.append(onepole(saw, cut) * env(len(x), 0.02, r=0.05) * 0.5)
        out.append(np.zeros(int(SR * 0.03)))
    return np.concatenate(out)


def ambience():
    n = rng.standard_normal(int(SR * DUR))
    bed = onepole(n, 600) * 0.04
    for at, f0 in ((1.3, 3200), (1.42, 3600), (4.1, 2900), (6.6, 3400), (6.72, 3800), (8.9, 3100)):
        x = t_(0.09)
        ch = np.sin(2 * np.pi * np.cumsum(f0 + 900 * np.sin(np.pi * x / 0.09)) / SR) * env(len(x), 0.005, d=0.03) * 0.05
        i = int(at * SR)
        bed[i:i + len(ch)] += ch
    return bed


# ---------------------------------------------------------------- mix
def main():
    ev = json.load(open(os.path.join(ROOT, "events.json")))
    B = ev["beats"]
    L = np.zeros(int(SR * DUR))
    R = np.zeros(int(SR * DUR))

    def put(sound, frame, gain=1.0, pan=0.0):
        i = int(round(frame / 30 * SR))
        if i >= len(L):
            return
        s = sound[: len(L) - i] * gain
        L[i:i + len(s)] += s * np.sqrt(0.5 * (1 - pan))
        R[i:i + len(s)] += s * np.sqrt(0.5 * (1 + pan))

    def steps(frames, keep):
        out = []
        for f in sorted(frames):
            if keep(f) and (not out or f - out[-1] > 6):
                out.append(f)
        return out

    amb = ambience()
    L += amb
    R += amb
    for i, f in enumerate(steps(ev["telStep"], lambda f: f < B["trip"])):
        # quieter in the opening close-up (the phone is the subject), louder in the wide shots
        put(step(0.95 + 0.1 * (i % 3) / 2), f, 0.32 if f < 24 else 0.45, -0.1)
    for f in steps(ev["ninaStep"], lambda f: f < 56):
        put(step(1.25), f, 0.3, 0.35)
    # the notification
    put(buzz(), B["notif"] - 2, 0.35)
    put(buzz(0.12), B["notif"] + 3, 0.3)
    put(ding(), B["notif"] + 1, 0.55)
    # camera: reveal (falling whoosh), whip to Nina
    put(whoosh(0.32, False, 250, 3800, 0.3), 24, 0.55)
    put(whoosh(0.2, True, 500, 6000, 0.5), B["whip1"], 0.6, 0.4)
    # waves
    put(swish(), B["ninaWave"] + 7, 0.5, 0.4)
    put(plip(), B["react"] + 7, 0.55)
    put(swish(), B["wave"] + 8, 0.5)
    put(whoosh(0.16, True, 800, 5000, 0.6), B["footShot"], 0.3)
    # the trip
    tr = B["trip"]
    put(scuff(), tr, 0.9)
    put(flap(), tr + 4, 0.6)
    put(flap(0.06), tr + 8, 0.5)
    put(step(0.85, heavy=True), tr + 10, 0.8)
    put(flap(), tr + 14, 0.45)
    put(step(1.0), tr + 36, 0.5)
    # the phone: a flick out of the hand, the spin, the whip of the camera onto it, the catch
    rel, cat = B["release"], B["catch"]
    put(flap(0.05), rel, 0.5)
    put(whirr((cat - rel) / 30), rel, 0.7, 0.2)
    put(whoosh(0.18, True, 600, 6000, 0.5), B["whip2"], 0.5)
    put(pop(), cat, 0.9)
    # recovery: two tugs at the jacket (output frames already include the hit stop)
    put(rustle(), B["tugs"], 0.55)
    put(rustle(0.1), B["tugs"] + 9, 0.5)
    # back to Tel: whip and the comic sting on the shame
    put(whoosh(0.2, True, 500, 6000, 0.5), B["back"], 0.6, -0.4)
    put(wahwah(), B["shame"], 0.45)

    mix = np.stack([L, R], 1)
    # gentle fade-out in the last 3 frames and a soft limiter
    n = int(SR * 0.1)
    mix[-n:] *= np.linspace(1, 0, n)[:, None]
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    mix *= 0.89 / max(1e-6, np.abs(mix).max())
    pcm = (mix * 32767).astype("<i2")
    with wave.open(os.path.join(ROOT, "mix.wav"), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(os.path.join(ROOT, "mix.wav"))


if __name__ == "__main__":
    main()
