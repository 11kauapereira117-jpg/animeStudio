"""
The series' music beds, synthesised (numpy only, seeded, nothing to license — commercial use is
fine). One bed per mood; the episode script places them with `music: [{file, from, to}]` and the
audio bus ducks them under the voice.

    python3 tools/musiclib.py        → assets/music/<name>.wav (44.1 kHz mono)

Beds: casamento (organ, romantic), desafina (the same organ losing pitch: the comic break),
drama (low brass stab + timpani roll), almoco (light plucked everyday groove),
comica (pizzicato + bassoon + woodblock: the comic montage), festa (bright celebration sting).
"""
import os
import wave

import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "music")
rng = np.random.default_rng(7)


def hz(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def t_(d):
    return np.arange(int(d * SR)) / SR


def adsr(n, a=0.01, d=0.1, s=0.7, r=0.1):
    e = np.full(n, float(s))
    A, D, R = int(a * SR), int(d * SR), int(r * SR)
    e[:A] = np.linspace(0, 1, max(A, 1))[:len(e[:A])]
    e[A:A + D] = np.linspace(1, s, max(D, 1))[:len(e[A:A + D])]
    if R and n > R:
        e[-R:] *= np.linspace(1, 0, R)
    return e


def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    p = 0.0
    for i, v in enumerate(x):
        p = (1 - a) * v + a * p
        y[i] = p
    return y


def organ(n, d, bend=0.0):
    t = t_(d)
    f = hz(n) * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t)) * 2 ** (bend * t / d / 12)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(a * np.sin(k * ph) for k, a in [(1, 1), (2, 0.5), (3, 0.25), (4, 0.18), (6, 0.08)])
    return x * adsr(len(t), 0.06, 0.1, 0.85, 0.15)


def pluck(n, d, bright=0.5):
    # Karplus–Strong string
    f = hz(n)
    N = int(SR / f)
    buf = rng.uniform(-1, 1, N)
    out = np.empty(int(d * SR))
    for i in range(len(out)):
        out[i] = buf[i % N]
        buf[i % N] = 0.5 * (buf[i % N] + buf[(i + 1) % N]) * (0.994 + 0.005 * bright)
    return out * adsr(len(out), 0.002, 0.05, 1, 0.05)


def reed(n, d):
    # a bassoon-like staccato: square through a low-pass
    t = t_(d)
    x = np.sign(np.sin(2 * np.pi * hz(n) * t))
    return lp(x, 900) * adsr(len(t), 0.01, 0.05, 0.6, 0.04)


def brass(n, d):
    t = t_(d)
    f = hz(n)
    saw = 2 * ((f * t) % 1) - 1
    cut = 400 + 2500 * np.exp(-t / 0.15)
    y = np.empty_like(saw)
    p = 0.0
    for i, v in enumerate(saw):
        a = np.exp(-2 * np.pi * cut[i] / SR)
        p = (1 - a) * v + a * p
        y[i] = p
    return y * adsr(len(t), 0.02, 0.2, 0.5, 0.3)


def block(d=0.08):
    t = t_(d)
    return np.sin(2 * np.pi * 1700 * t) * np.exp(-t / 0.015) + 0.4 * np.sin(2 * np.pi * 2600 * t) * np.exp(-t / 0.01)


def timp(d, roll=False):
    t = t_(d)
    hit = lambda: np.sin(2 * np.pi * (95 + 30 * np.exp(-t / 0.05)) * t) * np.exp(-t / 0.5)
    if not roll:
        return hit()
    out = np.zeros(len(t))
    for k in range(0, len(t), int(0.045 * SR)):
        h = hit()[: len(t) - k] * (0.3 + 0.7 * k / len(t))
        out[k:] += h * 0.4
    return out


def place(buf, x, at):
    i = int(at * SR)
    m = min(len(x), len(buf) - i)
    if m > 0:
        buf[i:i + m] += x[:m]


def casamento(d=8.0, bend=0.0):
    out = np.zeros(int(d * SR))
    beat = 60 / 76
    prog = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]]  # I IV V I
    mel = [76, 77, 79, 79, 77, 76, 74, 72]
    for i, ch in enumerate(prog * 2):
        at = i * beat * 2
        if at >= d:
            break
        for n in ch:
            place(out, organ(n - 12, beat * 2, bend) * 0.22, at)
    for i, n in enumerate(mel * 2):
        at = i * beat
        if at >= d:
            break
        place(out, organ(n, beat * 0.95, bend) * 0.18, at)
    return out


def desafina(d=3.0):
    # the wedding organ sagging out of tune and slowing: a pitch dive on a held chord
    out = np.zeros(int(d * SR))
    for n in [60, 64, 67, 72]:
        place(out, organ(n, d, bend=-7) * 0.25, 0)
    return out * np.linspace(1, 0.3, len(out))


def drama(d=2.4):
    out = np.zeros(int(d * SR))
    for n in [36, 43, 48]:
        place(out, brass(n, 1.6) * 0.35, 0)
    place(out, timp(1.4, roll=True) * 0.6, 0.6)
    place(out, timp(1.0) * 0.8, 0.0)
    return out


def almoco(d=8.0):
    out = np.zeros(int(d * SR))
    beat = 60 / 104
    chords = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]]
    k = 0
    at = 0.0
    while at < d:
        ch = chords[(k // 8) % 4]
        n = ch[k % 3] + (12 if k % 4 == 3 else 0)
        place(out, pluck(n, 0.6) * 0.3, at)
        if k % 2 == 0:
            place(out, pluck(ch[0] - 12, 0.9, 0.2) * 0.35, at)
        k += 1
        at += beat / 2
    return out


def comica(d=8.0):
    out = np.zeros(int(d * SR))
    beat = 60 / 128
    bass = [43, 50, 43, 50, 45, 52, 47, 50]
    mel = [67, None, 69, 71, None, 67, 74, None, 72, 71, 69, None, 67, 66, 67, None]
    for i in range(int(d / beat)):
        place(out, pluck(bass[i % len(bass)], 0.25, 0.1) * 0.45, i * beat)
        if i % 2 == 1:
            place(out, block() * 0.25, i * beat)
    for i in range(int(d / (beat / 2))):
        n = mel[i % len(mel)]
        if n:
            place(out, reed(n - 12, beat * 0.4) * 0.22, i * beat / 2)
    return out


def festa(d=2.5):
    out = np.zeros(int(d * SR))
    for i, n in enumerate([72, 76, 79, 84]):
        place(out, brass(n, 0.5) * 0.3, i * 0.11)
    for n in [72, 76, 79, 84]:
        place(out, brass(n, 1.6) * 0.25, 0.5)
    place(out, timp(1.0) * 0.6, 0.5)
    return out


def romance(d=8.0):
    # soft, warm: slow arpeggios over I-vi-IV-V with a gentle reed melody
    out = np.zeros(int(d * SR))
    beat = 60 / 84
    chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
    mel = [76, 74, 72, 74, 76, 79, 77, 76]
    for i in range(int(d / (beat / 2))):
        ch = chords[(i // 8) % 4]
        place(out, pluck(ch[i % 3] + (12 if i % 6 == 5 else 0), 0.9, 0.3) * 0.22, i * beat / 2)
        if i % 8 == 0:
            place(out, pluck(ch[0] - 12, 1.6, 0.15) * 0.3, i * beat / 2)
    for i, n in enumerate(mel):
        if i * beat * 2 < d:
            place(out, reed(n - 12, beat * 1.8) * 0.12, i * beat * 2)
    return out


def suspense(d=6.0):
    # low heartbeat pulses + a thin high tremolo that rises
    out = np.zeros(int(d * SR))
    beat = 60 / 96
    for i in range(int(d / beat)):
        place(out, timp(0.35) * 0.5, i * beat)
        place(out, timp(0.3) * 0.3, i * beat + 0.22)
    t = np.arange(len(out)) / SR
    f = hz(79) * (1 + 0.15 * t / d)
    out += 0.05 * np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t)) * np.linspace(0.3, 1, len(out))
    return out


def valsa(d=6.0):
    # an awkward waltz: oom-pah-pah, the melody a little sour
    out = np.zeros(int(d * SR))
    beat = 60 / 150
    bass = [43, 48, 43, 50]
    mel = [71, 72, 74, 72, 71, 69, 67, 68, 69, 71, 72, 71]
    for i in range(int(d / beat)):
        if i % 3 == 0:
            place(out, pluck(bass[(i // 3) % 4] - 12, 0.4, 0.1) * 0.5, i * beat)
        else:
            for n in [55, 59, 62]:
                place(out, pluck(n, 0.18, 0.4) * 0.12, i * beat)
        place(out, reed(mel[i % len(mel)] + (0.4 if i % 5 == 4 else 0), beat * 0.9) * 0.14, i * beat)
    return out


def montagem(d=8.0):
    # the fast city-chaos montage: comic bass at 150 bpm with brass stabs every bar
    out = np.zeros(int(d * SR))
    beat = 60 / 150
    bass = [43, 47, 50, 47, 45, 48, 52, 48]
    for i in range(int(d / beat)):
        place(out, pluck(bass[i % 8], 0.2, 0.15) * 0.45, i * beat)
        place(out, block() * (0.3 if i % 2 else 0.15), i * beat)
        if i % 4 == 0:
            for n in [67, 71, 74]:
                place(out, brass(n, 0.18) * 0.16, i * beat)
    return out


def noite(d=6.0):
    # sad, sparse: a slow minor pluck and a held low note
    out = np.zeros(int(d * SR))
    for n in [45, 52]:
        place(out, organ(n, d) * 0.08, 0)
    for i, n in enumerate([69, 72, 76, 74, 72, 71, 69, 64]):
        if i * 0.75 < d:
            place(out, pluck(n, 1.2, 0.25) * 0.25, i * 0.75)
    return out


def piano(d=8.0):
    # EP02 heart-to-heart: soft felt piano, slow broken chords (I-V-vi-IV) and a sparse melody
    out = np.zeros(int(d * SR))
    beat = 60 / 72
    chords = [[60, 67, 72, 76], [55, 62, 67, 71], [57, 64, 69, 72], [53, 60, 65, 69]]
    mel = [79, None, 76, 74, 76, None, 72, None]
    for bar in range(int(d / (beat * 4)) + 1):
        ch = chords[bar % 4]
        for i, n in enumerate(ch + ch[2:0:-1]):
            at = bar * beat * 4 + i * beat * 4 / 6
            if at < d:
                place(out, pluck(n - 12 if i == 0 else n, 2.4, 0.08) * (0.26 if i == 0 else 0.16), at)
        n = mel[bar % len(mel)]
        if n and bar * beat * 4 + beat < d:
            place(out, pluck(n, 2.8, 0.12) * 0.2, bar * beat * 4 + beat)
    return lp(out, 3200)


def write(name, x):
    x = np.asarray(x, float)
    x = x * (0.6 / max(1e-6, np.abs(x).max()))
    n = int(0.02 * SR)
    x[-n:] *= np.linspace(1, 0, n)
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def epica(d=8.0):
    # the "blockbuster" cue: timpani roll into brass chords (i - VI - III - VII) at 84 bpm, strings drone
    out = np.zeros(int(d * SR))
    beat = 60 / 84
    chords = [[50, 57, 62, 65], [46, 53, 58, 62], [53, 57, 60, 65], [48, 55, 60, 64]]
    place(out, timp(1.2, True) * 0.5, 0)
    for bar in range(int(d / (beat * 4)) + 1):
        at = 1.0 + bar * beat * 4
        if at >= d: break
        for n in chords[bar % 4]:
            place(out, brass(n, beat * 3.6) * 0.14, at)
            place(out, organ(n - 12, beat * 4) * 0.06, at)
        place(out, timp(0.8) * 0.5, at)
        place(out, timp(0.6) * 0.3, at + beat * 2.5)
    return lp(out, 5000)


BEDS = {"casamento": casamento, "desafina": desafina, "drama": drama, "almoco": almoco, "comica": comica, "festa": festa, "romance": romance, "suspense": suspense, "valsa": valsa, "montagem": montagem, "noite": noite, "piano": piano, "epica": epica}

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    import sys
    only = sys.argv[1:]  # `python3 tools/musiclib.py piano` writes only that bed
    for k, fn in BEDS.items():
        if only and k not in only:
            continue
        write(k, fn())
        print(k)
