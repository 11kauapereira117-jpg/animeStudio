"""
Sound of the episode, made entirely here (numpy only): every effect is synthesized, the score is
synthesized, and the voices are the actors' recordings placed at their times (never sped up).

  python3 tools/sound.py out/timeline.json out/master.wav [from to]

timeline.json (written by build.ts): lines (id, start), cues (sfx, at, gain, dur, fade), music
(section, start). The mix: voices on top; the music ducks under every line (sidechain on the voice
timeline); effects keep their own levels. A soft limiter keeps the peaks under -1 dBFS.
"""
import json, os, subprocess, sys
import numpy as np

SR = 48000
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rng = np.random.default_rng(7)


# ------------------------------------------------------------------------------------------------
# DSP helpers
# ------------------------------------------------------------------------------------------------
def t_(d):
    return np.arange(int(d * SR)) / SR


def noise(d):
    return rng.standard_normal(int(d * SR))


def lp(x, fc):
    """One-pole low-pass (fc may be an array: a sweep)."""
    fc = np.broadcast_to(np.asarray(fc, float), x.shape)
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    s = 0.0
    for i in range(len(x)):  # fine for the short buffers here; long ones use lp_fast
        s = (1 - a[i]) * x[i] + a[i] * s
        y[i] = s
    return y


def lp_fast(x, fc, order=2):
    """FFT brick-ish low-pass with a smooth knee (for long buffers, fixed cutoff)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / fc) ** (2 * order))
    return np.fft.irfft(X, len(x))


def hp_fast(x, fc, order=2):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (f / max(fc, 1)) ** (2 * order))
    return np.fft.irfft(X, len(x))


def bp_fast(x, lo, hi):
    return lp_fast(hp_fast(x, lo), hi)


def env(d, a=0.01, r=0.2, shape=1.0):
    n = int(d * SR)
    e = np.ones(n)
    na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na)
    if nr < n:
        e[-nr:] *= np.linspace(1, 0, nr) ** shape
    return e


def decay(d, tau):
    return np.exp(-t_(d) / tau)


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


def reverb(x, size=1.6, mix=0.3):
    """A cheap diffuse tail: noise impulse response with exponential decay, by FFT convolution."""
    ir = noise(size) * np.exp(-t_(size) / (size / 5))
    ir = lp_fast(ir, 5000)
    n = len(x) + len(ir)
    y = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)[: len(x) + len(ir)]
    y = norm(y, np.max(np.abs(x)) + 1e-9)
    out = np.zeros(len(y))
    out[: len(x)] += x * (1 - mix)
    out += y * mix
    return out


def sine(f, d, ph=0):
    if np.isscalar(f):
        return np.sin(2 * np.pi * f * t_(d) + ph)
    return np.sin(2 * np.pi * np.cumsum(f) / SR + ph)


def saw(f, d):
    ph = (np.cumsum(np.broadcast_to(np.asarray(f, float), (int(d * SR),))) / SR) % 1
    return 2 * ph - 1


def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


# ------------------------------------------------------------------------------------------------
# Effects (the 15 asked for, plus small ones). Each returns a mono buffer, peak ~0.9 × level.
# ------------------------------------------------------------------------------------------------
def fx_city(d):  # 1. city: traffic rumble, distant horns, footsteps murmur
    x = lp_fast(noise(d), 300) * 0.8 + bp_fast(noise(d), 400, 2500) * 0.25
    for k in range(int(d / 2.5)):
        at = rng.uniform(0, max(0.1, d - 0.6))
        f = rng.choice([370, 415, 466])
        h = (np.sign(sine(f, 0.4)) * 0.3 + sine(f * 1.5, 0.4) * 0.3) * env(0.4, 0.02, 0.1)
        i = int(at * SR)
        x[i : i + len(h)] += lp_fast(h, 2500)[: len(x) - i] * 0.25
    return norm(x * env(d, 0.4, 0.4), 0.5)


def fx_bus_brake(d=1.6):  # 2. bus braking: air hiss + squeal glide + body rumble
    sq = sine(np.linspace(1900, 1500, int(d * SR)) + 30 * np.sin(2 * np.pi * 9 * t_(d)), d) * env(d, 0.05, 0.4) * 0.35
    hiss = hp_fast(noise(d), 3000) * np.concatenate([np.zeros(int(d * 0.7 * SR)), env(d - int(d * 0.7 * SR) / SR, 0.01, 0.4)])[: int(d * SR)] * 0.5
    rum = lp_fast(noise(d), 120) * env(d, 0.05, 0.5) * 2
    return norm(sq + hiss + rum, 0.8)


def fx_timestop(d=2.2):  # 3. time-stop impact: sub drop + reversed swell cut dead + glassy ring
    swell = (noise(0.6) * np.linspace(0, 1, int(0.6 * SR)) ** 3)
    swell = bp_fast(swell, 800, 6000) * 0.6
    boom = sine(np.geomspace(90, 32, int(1.2 * SR)), 1.2) * decay(1.2, 0.35) * 1.4
    ring = sum(sine(f, d) * decay(d, 0.9) / (i + 1) for i, f in enumerate([1318, 1975, 2637, 3520]))
    x = np.zeros(int((0.6 + d) * SR))
    x[: len(swell)] += swell
    i = len(swell)
    x[i : i + len(boom)] += boom
    x[i : i + len(ring)] += ring * 0.25
    return norm(reverb(x, 2.0, 0.35), 0.95), 0.6  # (buffer, offset of the hit inside it)


def click(f=3200, d=0.03, tau=0.004):
    return bp_fast(noise(d), f * 0.6, f * 1.4) * decay(d, tau)


def fx_tick():
    return norm(click(3000) + 0.4 * click(1500), 0.6)


def fx_clock_stop():  # 4. clock stopping: tick, tock, a slower tick, a stuck spring "boing"
    x = np.zeros(int(1.6 * SR))
    for at, f in [(0, 3000), (0.42, 2300), (0.95, 2900)]:
        c = click(f, 0.05, 0.006)
        x[int(at * SR) : int(at * SR) + len(c)] += c
    sp = sine(520 + 40 * np.sin(2 * np.pi * 7 * t_(0.5)), 0.5) * decay(0.5, 0.12) * 0.3
    x[int(1.0 * SR) : int(1.0 * SR) + len(sp)] += sp
    return norm(reverb(x, 0.8, 0.2), 0.7)


def fx_train(d):  # 5. train approaching: rumble rising, wheel-joint clacks speeding up, horn
    rum = lp_fast(noise(d), 180) * np.linspace(0.4, 1, int(d * SR)) * 2
    x = rum.copy()
    tt, k = 0.0, 0
    while tt < d - 0.1:
        c = lp_fast(click(900, 0.06, 0.01), 2000) * 2
        i = int(tt * SR)
        x[i : i + len(c)] += c[: len(x) - i]
        tt += 0.32 if k % 2 else 0.11
        k += 1
    hn = min(1.2, d * 0.4)
    horn = (saw(311, hn) + saw(370, hn) + saw(466, hn)) * env(hn, 0.05, 0.3)
    horn = lp_fast(horn, 1800) * 0.25
    i = int(min(0.4, d * 0.1) * SR)
    x[i : i + len(horn)] += horn[: len(x) - i]
    return norm(x * env(d, 0.3, 0.1), 0.8)


def fx_wheels(d):  # 6. wheels and metal brakes: screech + grinding
    f = 2400 + 300 * np.sin(2 * np.pi * 3 * t_(d)) + 80 * rng.standard_normal(int(d * SR)).cumsum() / SR
    scr = (sine(f, d) + 0.5 * sine(f * 1.51, d)) * 0.3
    grind = bp_fast(noise(d), 1500, 7000) * 0.5 * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 11 * t_(d))))
    rum = lp_fast(noise(d), 150) * 1.5
    return norm((scr + grind + rum) * env(d, 0.05, 0.15), 0.85)


def fx_brakes(d):  # long braking screech to a stop (pitch falls, gets rough)
    n = int(d * SR)
    f = np.linspace(2600, 1200, n)
    scr = (sine(f, d) + 0.4 * sine(f * 1.33, d)) * np.linspace(1, 0.4, n)
    grind = bp_fast(noise(d), 800, 5000) * np.linspace(0.6, 1, n)
    return norm((scr * 0.35 + grind * 0.5) * env(d, 0.02, 0.4, 2), 0.9)


def fx_memory(d=2.4):  # 7. memory loss (the episode's own sound): a reversed glass chord that
    # bends down and unravels into grainy dust, with a faint heartbeat-like thump in the middle
    tt = t_(d)
    chord = sum(sine(f * (1 - 0.08 * tt / d), d) for f in [880, 1108, 1318, 1760]) * (tt / d) ** 2
    chord = chord[::-1] * 0.25  # rises out of nothing ...
    grains = np.zeros(len(tt))
    for _ in range(140):
        at = rng.uniform(d * 0.45, d * 0.95)
        g = sine(rng.uniform(2000, 6000), 0.03) * np.hanning(int(0.03 * SR))
        i = int(at * SR)
        grains[i : i + len(g)] += g[: len(grains) - i] * 0.15
    thump = sine(np.geomspace(70, 40, int(0.3 * SR)), 0.3) * decay(0.3, 0.08)
    x = chord + grains
    i = int(d * 0.45 * SR)
    x[i : i + len(thump)] += thump * 0.6
    return norm(reverb(x, 2.4, 0.45), 0.7)


def fx_fire(d):  # 8. fire crackle + distant alarm
    roar = lp_fast(noise(d), 400) * 1.2
    cr = np.zeros(int(d * SR))
    for _ in range(int(d * 40)):
        c = click(rng.uniform(1500, 4000), 0.02, rng.uniform(0.002, 0.006)) * rng.uniform(0.2, 1)
        i = int(rng.uniform(0, d - 0.03) * SR)
        cr[i : i + len(c)] += c
    alarm = sine(np.where(np.sin(2 * np.pi * 1.2 * t_(d)) > 0, 960, 720), d) * 0.12
    return norm((roar + cr * 0.7 + lp_fast(alarm, 1500)) * env(d, 0.2, 0.3), 0.8)


def fx_knock():  # 9. three knocks on a wooden door
    x = np.zeros(int(1.2 * SR))
    for at in (0, 0.26, 0.52):
        k = lp_fast(noise(0.12), 900) * decay(0.12, 0.018) * 3 + sine(180, 0.12) * decay(0.12, 0.03)
        x[int(at * SR) : int(at * SR) + len(k)] += k
    return norm(reverb(x, 0.6, 0.18), 0.85)


def fx_room(d):  # 10. quiet house room tone: air, a fridge hum, a far clock
    x = lp_fast(noise(d), 500) * 0.3 + sine(60, d) * 0.03 + sine(120, d) * 0.02
    for k in range(int(d)):
        c = click(2600, 0.03, 0.004) * 0.08
        i = int((k + 0.3) * SR)
        x[i : i + len(c)] += c[: len(x) - i]
    return norm(x * env(d, 0.4, 0.4), 0.25)


def fx_heart(d):  # 11. discreet heartbeats (lub-dub at ~62 bpm)
    x = np.zeros(int(d * SR))
    beat = lambda: sine(np.geomspace(65, 40, int(0.18 * SR)), 0.18) * decay(0.18, 0.05)
    tt = 0.0
    while tt < d - 0.4:
        for off, a in ((0, 1), (0.22, 0.7)):
            b = beat() * a
            i = int((tt + off) * SR)
            x[i : i + len(b)] += b[: len(x) - i]
        tt += 0.97
    return norm(lp_fast(x, 200), 0.7)


def fx_wave(d=3.0):  # 12. violet energy wave: charging whine, burst, a long wash rolling away
    tt = t_(d)
    whine = sine(np.geomspace(200, 1600, int(0.8 * SR)), 0.8) * np.linspace(0, 1, int(0.8 * SR)) ** 2 * 0.3
    burst = lp_fast(noise(d), np.inf if False else 3000) * np.exp(-tt / 0.9)
    sub = sine(np.geomspace(60, 28, len(tt)), d) * np.exp(-tt / 1.2)
    wash = bp_fast(noise(d), 300, 1800) * np.exp(-tt / 1.6) * 0.6
    x = np.zeros(int((0.8 + d) * SR))
    x[: len(whine)] += whine
    i = len(whine)
    x[i : i + len(tt)] += burst * 0.8 + sub * 1.2 + wash
    return norm(reverb(x, 2.5, 0.4), 0.95), 0.8


def fx_frozen(d):  # 13. muffled frozen ambience: a held, filtered city chord, a high whistle of air
    base = lp_fast(noise(d), 160) * 0.6
    hold = sum(sine(f, d) for f in [98, 147, 196]) * 0.08
    air = bp_fast(noise(d), 4000, 7000) * 0.05 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.2 * t_(d)))
    return norm((base + hold + air) * env(d, 0.3, 0.3), 0.45)


def fx_resume(d=1.6):  # 14. time resumes: a reversed boom sucked back, then the world snaps back on
    tt = t_(d)
    rev = (sine(np.geomspace(30, 90, len(tt)), d) * np.exp(-(d - tt) / 0.4))[::1] * 0.8
    swoosh = bp_fast(noise(d), 500, 5000) * (tt / d) ** 3 * 0.6
    x = rev + swoosh
    x[-int(0.05 * SR) :] *= np.linspace(1, 0, int(0.05 * SR))
    return norm(x, 0.8), d


def fx_impact_emotional(d=3.0):  # 15. emotional hit on "Quem é você?": low piano cluster + sub + tail
    x = np.zeros(int(d * SR))
    for m in (33, 40, 45, 46):
        x += piano(mtof(m), d) * 0.5
    x += sine(np.geomspace(55, 35, int(d * SR)), d) * decay(d, 0.6) * 0.8
    return norm(reverb(x, 3.0, 0.5), 0.9)


def fx_whoosh_rev(d=0.5):
    x = bp_fast(noise(d), 600, 4000) * np.linspace(0, 1, int(d * SR)) ** 3
    return norm(x, 0.6)


def fx_power_rise(d=0.9):
    tt = t_(d)
    x = sine(np.geomspace(150, 900, len(tt)), d) * (tt / d) ** 2 * 0.4 + bp_fast(noise(d), 1000, 5000) * (tt / d) ** 3 * 0.4
    return norm(x, 0.6)


def fx_steps(d, rate=4.4):
    x = np.zeros(int(d * SR))
    for k in range(int(d * rate)):
        s = lp_fast(noise(0.07), 700) * decay(0.07, 0.015) * 2
        i = int(k / rate * SR)
        x[i : i + len(s)] += s[: len(x) - i]
    return norm(x, 0.5)


def fx_lever():
    x = np.zeros(int(0.8 * SR))
    clunk = lp_fast(noise(0.2), 600) * decay(0.2, 0.04) * 2 + sine(110, 0.2) * decay(0.2, 0.06)
    scrape = bp_fast(noise(0.25), 1500, 4000) * env(0.25, 0.02, 0.1) * 0.4
    x[: len(scrape)] += scrape
    x[int(0.22 * SR) : int(0.22 * SR) + len(clunk)] += clunk
    return norm(reverb(x, 0.5, 0.15), 0.9)


def fx_thud():
    x = sine(np.geomspace(80, 40, int(0.6 * SR)), 0.6) * decay(0.6, 0.15) + lp_fast(noise(0.6), 300) * decay(0.6, 0.08)
    return norm(x, 0.8)


def fx_crowd(d):  # muffled crowd murmur (many bandpassed babble voices)
    x = np.zeros(int(d * SR))
    for _ in range(12):
        f0 = rng.uniform(120, 260)
        v = saw(f0 * (1 + 0.05 * np.sin(2 * np.pi * rng.uniform(2, 5) * t_(d))), d)
        am = np.clip(lp_fast(noise(d), 4), 0, None) * 6
        x += bp_fast(v, 300, 1200) * am
    return norm(lp_fast(x, 900) * env(d, 0.5, 0.5), 0.45)


def fx_door():
    x = np.zeros(int(1.0 * SR))
    creak = sine(np.linspace(300, 420, int(0.5 * SR)) + 20 * np.sin(2 * np.pi * 30 * t_(0.5)), 0.5) * env(0.5, 0.05, 0.1) * 0.2
    x[: len(creak)] += lp_fast(creak, 2000)
    th = lp_fast(noise(0.3), 400) * decay(0.3, 0.05) * 2
    x[int(0.6 * SR) : int(0.6 * SR) + len(th)] += th
    return norm(reverb(x, 0.6, 0.2), 0.7)


def fx_fabric(d=0.6):  # a hug: soft rustle
    return norm(bp_fast(noise(d), 1500, 6000) * env(d, 0.1, 0.3) * 0.5, 0.3)


def fx_fire_whoosh(d=1.0):
    return norm(lp_fast(noise(d), 900) * env(d, 0.3, 0.5), 0.7)


def fx_crash_avoided(d=1.4):  # tyre screech of the car that stops short
    n = int(d * SR)
    x = (sine(np.linspace(1300, 900, n) + 60 * np.sin(2 * np.pi * 13 * t_(d)), d) * 0.4 + bp_fast(noise(d), 1000, 4000) * 0.5) * env(d, 0.02, 0.3)
    return norm(x, 0.85)


def fx_whistle_wind(d):
    return norm(bp_fast(noise(d), 600, 2500) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.3 * t_(d))) * env(d, 0.5, 0.5), 0.3)


# ------------------------------------------------------------------------------------------------
# Score
# ------------------------------------------------------------------------------------------------
def piano(f, d):
    tt = t_(d)
    x = sum(sine(f * k * (1 + 0.0004 * k * k), d) * np.exp(-tt * (1.2 + 0.9 * k)) / k for k in range(1, 7))
    return x * (1 - np.exp(-tt * 400))


def pad(notes, d, cutoff=1200, det=0.006):
    x = np.zeros(int(d * SR))
    for m in notes:
        f = mtof(m)
        for dd in (-det, 0, det):
            x += saw(f * (1 + dd), d)
    x = lp_fast(x, cutoff)
    return x / (len(notes) * 3)


def drone(m, d):
    f = mtof(m)
    return (sine(f, d) + 0.5 * sine(f * 2.001, d) + 0.25 * lp_fast(saw(f, d), 400)) * 0.5


def arp(notes, d, step, decay_t=0.6, oct_=0):
    x = np.zeros(int(d * SR))
    k = 0
    tt = 0.0
    while tt < d:
        m = notes[k % len(notes)] + oct_
        n = piano(mtof(m), min(decay_t * 3, d - tt + 0.01))
        i = int(tt * SR)
        x[i : i + len(n)] += n[: len(x) - i] * 0.35
        tt += step
        k += 1
    return x


def pulse(d, bpm, m=33, accent=4):
    x = np.zeros(int(d * SR))
    beat = 60 / bpm
    k = 0
    tt = 0.0
    while tt < d:
        b = sine(np.geomspace(mtof(m) * 2, mtof(m), int(0.25 * SR)), 0.25) * decay(0.25, 0.07) * (1 if k % accent == 0 else 0.55)
        i = int(tt * SR)
        x[i : i + len(b)] += b[: len(x) - i]
        tt += beat / 2
        k += 1
    return x


def section(name, d):
    """Music of one section, `d` seconds long (a few seconds of tail are added by the caller)."""
    if d <= 0:
        return np.zeros(1)
    D = d + 2.5
    if name == "suspense":  # cold open: low drone, dissonant high cluster, slow heartbeat pulse
        x = drone(33, D) * 0.6 + pad([69, 70, 76], D, 2500) * 0.35 * np.linspace(0, 1, int(D * SR)) + arp([45, 52, 53], D, 1.4, 1.0) * 0.6
    elif name == "train":  # tension: driving pulse at 140, rising strings
        x = pulse(D, 140, 33) * 0.9 + pad([57, 60, 64], D, np.inf) * 0 + pad([57, 60, 63, 66], D, 2200) * 0.5 * np.linspace(0.3, 1, int(D * SR)) + arp([69, 72, 75, 72], D, 60 / 140 / 2, 0.15) * 0.4
    elif name == "relief":  # relief: open major chord, warm
        x = pad([48, 55, 60, 64, 67], D, 2000) * 0.7 + arp([60, 64, 67, 72], D, 0.35, 0.8) * 0.5
    elif name == "mystery":  # the rule: whole-tone celesta over a low pad
        x = pad([45, 52], D, 700) * 0.6 + arp([81, 83, 85, 87, 89, 87, 85, 83], D, 0.3, 0.5) * 0.35
    elif name == "montage":  # rescues: steady pulse, minor, getting heavier
        x = pulse(D, 110, 38) * 0.7 + pad([50, 53, 57], D, 1500) * 0.55 + arp([62, 65, 69, 65], D, 0.27, 0.3) * 0.35
    elif name == "sad":  # the mother: slow piano in D minor, sparse
        x = arp([62, 69, 65, 69, 60, 67, 64, 67], D, 0.62, 1.2) * 0.9 + pad([38, 45, 50], D, 600) * 0.45
    elif name == "tender":  # Davi: warm major, gentle piano, soft pad
        x = arp([60, 67, 64, 67, 62, 69, 65, 69], D, 0.5, 1.0) * 0.8 + pad([48, 55, 64], D, 900) * 0.5
    elif name == "anger":  # night city → rage: low ostinato, distorted swell
        tt = t_(D)
        x = pulse(D, 96, 33) * 0.8 + np.tanh(pad([33, 40, 45, 46], D, 1500) * 3 * (tt / D)) * 0.35 + drone(21, D) * 0.4
    elif name == "freeze":  # frozen city: low held tension, almost nothing
        x = drone(28, D) * 0.45 + pad([64, 65], D, 1800) * 0.12
    elif name == "run":  # time resumes, run home: urgent, short
        x = pulse(D, 150, 40) * 0.7 + pad([52, 55, 59], D, 2500) * 0.4
    elif name == "dark":  # the villain: deep low brass-like cluster, slowly growing
        tt = t_(D)
        x = (lp_fast(saw(mtof(26), D) + saw(mtof(27) * 1.003, D) + saw(mtof(33), D), 500) * 0.35 + drone(14, D) * 0.6) * (0.3 + 0.7 * tt / D)
    else:  # silence
        return np.zeros(int(D * SR))
    x = reverb(x, 2.2, 0.3)[: int(D * SR)]
    return norm(x, 0.8)


# ------------------------------------------------------------------------------------------------
# Mix
# ------------------------------------------------------------------------------------------------
SFX = {
    "city": lambda d: fx_city(d), "bus_brake": lambda d: fx_bus_brake(), "timestop": lambda d: fx_timestop(),
    "tick": lambda d: fx_tick(), "clock_stop": lambda d: fx_clock_stop(), "train_approach": fx_train, "wheels": fx_wheels,
    "brakes": fx_brakes, "memory": lambda d: fx_memory(), "fire": fx_fire, "knock": lambda d: fx_knock(), "room": fx_room,
    "heart": fx_heart, "wave": lambda d: fx_wave(), "frozen_amb": fx_frozen, "resume": lambda d: fx_resume(),
    "impact_emo": lambda d: fx_impact_emotional(), "whoosh_rev": lambda d: fx_whoosh_rev(), "power_rise": lambda d: fx_power_rise(),
    "steps_run": lambda d: fx_steps(d, 4.4), "steps": lambda d: fx_steps(d, 2.2), "lever": lambda d: fx_lever(), "thud": lambda d: fx_thud(),
    "crowd": fx_crowd, "door": lambda d: fx_door(), "fabric": lambda d: fx_fabric(), "fire_whoosh": lambda d: fx_fire_whoosh(),
    "tyres": lambda d: fx_crash_avoided(), "wind": fx_whistle_wind,
}


def load_line(i):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(HERE, "audio", "lines", f"{i}.wav"), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float64) / 32768


def place(buf, x, at, gain=1.0):
    i = int(round(at * SR))
    if i < 0:
        x, i = x[-i:], 0
    n = min(len(x), len(buf) - i)
    if n > 0:
        buf[i : i + n] += x[:n] * gain


def main():
    tl = json.load(open(sys.argv[1]))
    out = sys.argv[2]
    a = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
    b = float(sys.argv[4]) if len(sys.argv) > 4 else tl["duration"]
    total = tl["duration"]
    N = int(total * SR) + SR
    voice, fx, music = np.zeros(N), np.zeros(N), np.zeros(N)

    # Voices: loudness-matched (same RMS on the voiced part), placed at their times.
    for l in tl["lines"]:
        x = load_line(l["id"])
        vo = x[np.abs(x) > 0.02]
        rms = np.sqrt(np.mean(vo**2)) if len(vo) else 0.1
        place(voice, x * (0.16 / rms), l["start"])

    for c in tl["cues"]:
        d = c.get("dur") or 2.0
        r = SFX[c["sfx"]](d)
        off = 0.0
        if isinstance(r, tuple):
            r, off = r
        if c.get("dur"):
            r = r[: int((c["dur"] + off) * SR)]
            f = int(min(c.get("fade", 0.15), c["dur"] / 2) * SR)
            if f > 0:
                r = r.copy()
                r[-f:] *= np.linspace(1, 0, f)
                r[: min(f, len(r))] *= np.linspace(0, 1, min(f, len(r)))
        place(fx, r, c["at"] - off, c.get("gain", 1.0))

    secs = tl["music"]
    for k, s in enumerate(secs):
        end = secs[k + 1]["start"] if k + 1 < len(secs) else total
        d = end - s["start"]
        x = section(s["section"], d)
        n = len(x)
        e = np.ones(n)
        fi = int(0.4 * SR)
        e[:fi] = np.linspace(0, 1, fi)
        fo_at = int(d * SR)
        fo = int(1.2 * SR)  # cross-fade into the next section
        if fo_at < n:
            e[fo_at:] = 0
            e[max(0, fo_at - fo) : fo_at] *= np.linspace(1, 0, min(fo, fo_at))
        lvl = s.get("level", 0.3)
        place(music, x * e, s["start"], lvl)

    # Duck the music under the voices (sidechain: smoothed voice envelope).
    venv = np.abs(voice)
    k = int(0.03 * SR)
    venv = np.convolve(venv, np.ones(k) / k, mode="same")
    venv = lp_fast(np.minimum(venv / 0.05, 1.0), 3)
    duck = 1 - 0.65 * np.clip(venv, 0, 1)
    mix = voice + fx * 0.55 * (1 - 0.35 * np.clip(venv, 0, 1)) + music * duck
    bed = mix - voice
    for l in tl["lines"]:
        i0, i1 = int(l["start"] * SR), int(l["end"] * SR)
        if i1 <= a * SR or i0 >= b * SR:
            continue
        v = np.sqrt(np.mean(voice[i0:i1] ** 2)) + 1e-9
        m = np.sqrt(np.mean(bed[i0:i1] ** 2)) + 1e-9
        print(f"  {l['id']:4s} voz/fundo {20 * np.log10(v / m):+5.1f} dB")
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    mix = mix / max(1e-9, np.max(np.abs(mix))) * 0.89
    seg = mix[int(a * SR) : int(b * SR)]
    pcm = (np.clip(seg, -1, 1) * 32767).astype(np.int16)
    st = np.stack([pcm, pcm], 1).tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", out], input=st, check=True)
    print(f"mix {a:.2f}-{b:.2f} s → {out}")


if __name__ == "__main__":
    main()
