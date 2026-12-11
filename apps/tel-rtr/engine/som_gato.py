#!/usr/bin/env python3
"""
Trilha sonora e efeitos do episódio "O gato com manteiga" — tudo SINTETIZADO por código
(numpy/scipy), sem amostras, bancos de sons ou serviços externos. Lê a folha de efeitos e os climas
da trilha em out/gato/timeline.json (gerada pelo build a partir do roteiro, mesmos tempos da animação)
e escreve:

  out/gato/efeitos_sonoros.wav     efeitos (48 kHz, estéreo, 24 bits)
  out/gato/trilha_sonora.wav       trilha original (48 kHz, estéreo, 24 bits)
  out/gato/mix_trilha_efeitos.wav  as duas juntas, com espaço para a voz (pico -3 dBFS)

Uso: python3 engine/som_gato.py [out/gato/timeline.json]

Os miados são sintéticos (fonte com formantes que deslizam "mi-au"), o chiado é ruído filtrado; as
utilidades de síntese são as mesmas do episódio dos espelhos (engine/som_espelhos.py).
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
APP = Path(__file__).resolve().parent.parent
TL = Path(sys.argv[1]) if len(sys.argv) > 1 else APP / "out" / "gato" / "timeline.json"
OUT = TL.parent

tl = json.loads(TL.read_text())
DUR = tl["video"]["duration"]
END = tl["end"]
N = int(round(DUR * SR))


# ------------------------------------------------------------------------------------------------
# utilidades (as mesmas de engine/som_espelhos.py)
# ------------------------------------------------------------------------------------------------
def rng_for(*key) -> np.random.Generator:
    h = abs(hash(json.dumps(key, sort_keys=True, default=str))) % (2**32)
    return np.random.default_rng(h)


def tt(d: float) -> np.ndarray:
    return np.arange(int(d * SR)) / SR


def env_ad(n: int, a: float, d: float) -> np.ndarray:
    """Ataque linear `a` s, decaimento exponencial (constante `d` s)."""
    t = np.arange(n) / SR
    e = np.exp(-np.maximum(t - a, 0) / max(d, 1e-4))
    if a > 0:
        e *= np.clip(t / a, 0, 1)
    return e


def fade(x: np.ndarray, fi: float = 0.01, fo: float = 0.05) -> np.ndarray:
    n = len(x)
    i, o = min(n, int(fi * SR)), min(n, int(fo * SR))
    w = np.ones(n)
    if i:
        w[:i] = np.linspace(0, 1, i)
    if o:
        w[n - o:] *= np.linspace(1, 0, o)
    return x * w if x.ndim == 1 else x * w[:, None]


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo / (SR / 2), min(hi / (SR / 2), 0.99)], "band", output="sos")
    return signal.sosfilt(sos, x)


def lp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f / (SR / 2), "low", output="sos"), x)


def hp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f / (SR / 2), "high", output="sos"), x)


def noise(n, r):
    return r.standard_normal(n)


def brown(n, r):
    b = np.cumsum(r.standard_normal(n))
    b = hp(b, 20)
    return b / (np.max(np.abs(b)) + 1e-9)


def norm(x, peak=1.0):
    m = np.max(np.abs(x)) + 1e-12
    return x / m * peak


def reverb_ir(seconds: float, r, bright=6000.0) -> np.ndarray:
    n = int(seconds * SR)
    t = np.arange(n) / SR
    ir = r.standard_normal((n, 2)) * np.exp(-6.9 * t / seconds)[:, None]
    ir = signal.sosfilt(signal.butter(1, bright / (SR / 2), "low", output="sos"), ir, axis=0)
    ir[0] = 0
    return ir / np.sqrt(np.sum(ir**2, axis=0))


def reverb(x: np.ndarray, seconds=1.6, wet=0.25, seed=1, bright=6000.0) -> np.ndarray:
    """Reverb por convolução com cauda de ruído (estéreo)."""
    st = np.stack([x, x], 1) if x.ndim == 1 else x
    ir = reverb_ir(seconds, np.random.default_rng(seed), bright)
    w = np.stack([signal.fftconvolve(st[:, c], ir[:, c])[: len(st)] for c in range(2)], 1)
    return st * (1 - wet) + w * wet * 0.6


def pan(x: np.ndarray, p: float) -> np.ndarray:
    """p em [-1, 1]: estéreo de potência constante."""
    a = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1)


def s_step(r, soft=False):
    """Um passo: baque grave curto + raspado do solado."""
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    f0 = r.uniform(70, 110)
    thump = np.sin(2 * np.pi * f0 * t * (1 - 0.4 * t)) * env_ad(n, 0.002, 0.03)
    scuff = bp(noise(n, r), r.uniform(900, 1500), r.uniform(3000, 5000)) * env_ad(n, 0.001, 0.018)
    x = thump * 0.9 + scuff * (0.25 if soft else 0.6)
    return x * (0.5 if soft else 1.0)


def s_steps(c, r, run=False, soft=False):
    d = c.get("dur", 1.0)
    rate = c.get("rate", 2.0)
    out = np.zeros(int((d + 0.3) * SR))
    k, t = 0, 0.0
    while t < d:
        st = s_step(r, soft) * r.uniform(0.75, 1.0) * (1.25 if run else 1.0)
        i = int(t * SR)
        out[i:i + len(st)] += st[: len(out) - i]
        t += (1 / rate) * r.uniform(0.9, 1.1)
        k += 1
    return pan(out, -0.1 if k % 2 else 0.1)


def s_shimmer(c, r):
    """Brilho mágico: nuvem de sinos agudos com trêmolo + varredura de ar."""
    d = c.get("dur", 1.5)
    n = int(d * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    scale = [0, 3, 7, 10, 12, 15, 19, 22, 24]
    for _ in range(26):
        t0 = r.uniform(0, d * 0.75)
        m = int(min(d - t0, r.uniform(0.25, 0.8)) * SR)
        if m < 200:
            continue
        tm = np.arange(m) / SR
        f = 1320 * 2 ** (r.choice(scale) / 12)
        tone = np.sin(2 * np.pi * f * tm) * env_ad(m, 0.01, r.uniform(0.1, 0.3)) * (1 + 0.3 * np.sin(2 * np.pi * 9 * tm))
        i = int(t0 * SR)
        out[i:i + m] += pan(tone, r.uniform(-0.8, 0.8)) * r.uniform(0.03, 0.08)
    air = bp(noise(n, r), 3000, 9000) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2 * 0.12
    out += pan(air, 0)
    return reverb(out, 2.0, 0.45, seed=int(r.integers(1e6)))


def s_sting(r, dark=False):
    """Susto / acento: golpe de cordas dissonante (pizz.) + sopro."""
    d = 0.9
    n = int(d * SR)
    t = np.arange(n) / SR
    base = 220 if not dark else 110
    x = np.zeros(n)
    for semi in ([0, 1, 6] if dark else [0, 6, 11]):
        f = base * 2 ** (semi / 12)
        saw = signal.sawtooth(2 * np.pi * f * t * (1 + 0.002 * r.standard_normal()))
        x += lp(saw, 2500) * env_ad(n, 0.004, 0.25)
    x += bp(noise(n, r), 800, 4000) * env_ad(n, 0.002, 0.05) * 0.5
    return reverb(pan(x * 0.35, 0), 1.4, 0.3, seed=int(r.integers(1e6)))


def s_thud(r, big=1.0):
    d = 0.7
    n = int(d * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (90 * np.exp(-t * 8) + 45) * t) * env_ad(n, 0.002, 0.12)
    x += lp(noise(n, r), 900) * env_ad(n, 0.001, 0.04) * 0.8
    return reverb(pan(x * big, 0), 0.8, 0.18, seed=int(r.integers(1e6)))


def s_impact(r, big=1.0):
    """Impacto grave (sub) + tambor + cauda longa."""
    d = 2.2
    n = int(d * SR)
    t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (60 * np.exp(-t * 4) + 32) * t) * env_ad(n, 0.002, 0.5)
    hit = lp(noise(n, r), 1500) * env_ad(n, 0.001, 0.06) * 0.7
    x = (sub + hit) * big
    return reverb(pan(x, 0), 2.6, 0.35, seed=int(r.integers(1e6)), bright=2500)


def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


def pad(notes, d, r, bright=1800, detune=0.004):
    n = int(d * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for m in notes:
        for k in (-1, 0, 1):
            f = midi(m) * (1 + detune * k)
            x += signal.sawtooth(2 * np.pi * f * t + r.uniform(0, 6))
    x = lp(x, bright) / (3 * len(notes))
    return x


def bell_note(m, d, r, dec=0.6):
    n = int(d * SR)
    t = np.arange(n) / SR
    f = midi(m)
    x = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 10))
    return x * env_ad(n, 0.003, dec)


def pluck_bass(m, d, r):
    n = int(d * SR)
    t = np.arange(n) / SR
    x = lp(signal.sawtooth(2 * np.pi * midi(m) * t), 700) * env_ad(n, 0.004, 0.12)
    return x


def drum(r, kind="taiko"):
    d = 0.6
    n = int(d * SR)
    t = np.arange(n) / SR
    if kind == "taiko":
        x = np.sin(2 * np.pi * (110 * np.exp(-t * 18) + 55) * t) * env_ad(n, 0.002, 0.18)
        x += lp(noise(n, r), 1200) * env_ad(n, 0.001, 0.03) * 0.5
    else:  # aro / tique
        x = hp(noise(n, r), 3000) * env_ad(n, 0.0005, 0.02) * 0.5
    return x


def place(buf, x, at, gain=1.0, p=0.0):
    i = int(at * SR)
    if i >= len(buf):
        return
    st = pan(x, p) if x.ndim == 1 else x
    m = min(len(st), len(buf) - i)
    buf[i:i + m] += st[:m] * gain

# ------------------------------------------------------------------------------------------------
# efeitos do episódio
# ------------------------------------------------------------------------------------------------
def s_meow(c, r):
    """Miado sintético: fonte com vibrato + formantes que deslizam de 'i' para 'a' e 'u' (mi-au)."""
    mood = c.get("mood", "feliz")
    cfg = {  # duração, f0 início/pico/fim, aspereza
        "feliz": (0.55, 620, 820, 560, 0.15), "bravo": (0.7, 420, 520, 300, 0.6), "susto": (0.4, 800, 1100, 700, 0.3),
        "curioso": (0.45, 560, 760, 820, 0.1), "rouco": (0.75, 380, 460, 300, 0.7), "longe": (0.6, 700, 900, 600, 0.1),
        "convencido": (0.8, 500, 640, 420, 0.2),
    }[mood]
    d, f0a, f0b, f0c, rough = cfg
    n = int(d * SR)
    t = np.arange(n) / SR
    u = t / d
    f0 = np.where(u < 0.35, f0a + (f0b - f0a) * (u / 0.35), f0b + (f0c - f0b) * ((u - 0.35) / 0.65)) * r.uniform(0.92, 1.08)
    f0 = f0 * (1 + 0.02 * np.sin(2 * np.pi * 6 * t))
    src = signal.sawtooth(2 * np.pi * np.cumsum(f0) / SR) + rough * noise(n, r) * 0.6
    # formantes: i (300/2300) → a (850/1400) → u (400/900)
    F1 = np.interp(u, [0, 0.3, 0.75, 1], [350, 900, 800, 450])
    F2 = np.interp(u, [0, 0.3, 0.75, 1], [2300, 1500, 1300, 900])
    out = np.zeros(n)
    blk = 480
    for i in range(0, n, blk):
        seg = src[max(0, i - 2000):i + blk]
        f1, f2 = F1[i], F2[i]
        y = bp(seg, f1 * 0.7, f1 * 1.3) + 0.6 * bp(seg, f2 * 0.8, f2 * 1.2)
        out[i:i + blk] = y[-min(blk, n - i):]
    out *= np.sin(np.pi * np.clip(u, 0, 1)) ** 0.6
    x = out / (np.max(np.abs(out)) + 1e-9) * 0.6
    if mood == "longe":
        return reverb(pan(lp(x, 2500) * 0.5, 0.3), 2.5, 0.6, seed=int(r.integers(1e6)))
    return reverb(pan(x, r.uniform(-0.3, 0.3)), 0.6, 0.12, seed=int(r.integers(1e6)))


def s_hiss(c, r):
    """Chiado de gato bravo: ruído agudo com ataque rápido e cauda áspera."""
    d = 0.75
    n = int(d * SR)
    t = np.arange(n) / SR
    x = bp(noise(n, r), 2500, 9000) * env_ad(n, 0.02, 0.35) * (1 + 0.4 * np.sin(2 * np.pi * 30 * t))
    x += bp(noise(n, r), 600, 1800) * env_ad(n, 0.01, 0.08) * 0.6
    return pan(x * 0.5, r.uniform(-0.4, 0.4))


def s_whoosh(c, r, slow=False):
    d = c.get("dur", 0.5 if not slow else 1.2)
    n = int(d * SR)
    t = np.arange(n) / SR
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    lo = 300 + 1500 * (t / d)
    x = np.zeros(n)
    blk = 2400
    nz = noise(n + blk, r)
    for i in range(0, n, blk):
        x[i:i + blk] = bp(nz[i:i + 2 * blk], lo[i], lo[i] * 3)[blk:blk + min(blk, n - i)] if i + 2 * blk <= len(nz) else 0
    return pan(x * env * (0.5 if not slow else 0.35), 0)


def s_land(c, r):
    """Pouso macio (patas): baque abafado + tapinha."""
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (140 * np.exp(-t * 20) + 70) * t) * env_ad(n, 0.001, 0.05)
    x += lp(noise(n, r), 2000) * env_ad(n, 0.001, 0.015) * 0.6
    return pan(x * 0.8, 0)


def s_ding(r, f=1568):
    n = int(1.4 * SR)
    t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t * 4) + 0.25 * np.sin(2 * np.pi * f * 3 * t) * np.exp(-t * 7)) * env_ad(n, 0.002, 0.5)
    return reverb(pan(x * 0.35, 0.2), 1.2, 0.3, seed=int(r.integers(1e6)))


def s_splat(r):
    """Pão caindo: baque mole + estalo molhado da manteiga."""
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (180 * np.exp(-t * 25) + 80) * t) * env_ad(n, 0.001, 0.05)
    wet = bp(noise(n, r), 300, 2500) * env_ad(n, 0.002, 0.06)
    blips = sum(np.sin(2 * np.pi * r.uniform(500, 1200) * (1 - 2 * t) * t) * env_ad(n, 0.0, 0.02) * np.roll(np.ones(n), 0) * 0.2 for _ in range(3))
    return pan((x + wet * 0.8 + blips) * 0.8, -0.1)


def s_tape(r):
    """Fita adesiva puxada: estalos rápidos em ruído (rasgado)."""
    d = 0.5
    n = int(d * SR)
    t = np.arange(n) / SR
    crack = (r.random(n) < 0.02 + 0.06 * t / d).astype(float) * r.uniform(0.3, 1, n)
    x = bp(crack + 0.15 * noise(n, r), 1500, 7000) * np.sin(np.pi * t / d) ** 0.5
    return pan(x * 0.7, 0.2)


def s_boing(r):
    n = int(0.8 * SR)
    t = np.arange(n) / SR
    f = 180 * (1 + 0.5 * np.exp(-t * 3) * np.sin(2 * np.pi * 9 * t)) * (1 + 0.6 * np.exp(-t * 4))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.003, 0.3)
    return pan(x * 0.5, 0)


def s_spin(c, r, rate0=3.0, rate1=12.0, high=False):
    """Giro: whooshes periódicos cada vez mais rápidos."""
    d = c.get("dur", 2.0)
    n = int(d * SR)
    t = np.arange(n) / SR
    rate = rate0 + (rate1 - rate0) * np.clip(t / max(d * 0.5, 0.1), 0, 1)
    ph = np.cumsum(rate) / SR
    am = (0.5 + 0.5 * np.cos(2 * np.pi * ph)) ** 3
    x = bp(noise(n, r), 600 if not high else 1500, 4000 if not high else 8000) * am * 0.45
    return fade(np.stack([x * (0.7 + 0.3 * np.sin(2 * np.pi * ph)), x * (0.7 - 0.3 * np.sin(2 * np.pi * ph))], 1), 0.1, 0.3)


def s_motor(c, r, f0=95, many=1, whine=False):
    """Dínamo: zumbido elétrico (harmônicos de f0) + cliques da engrenagem."""
    d = c.get("dur", 3.0)
    n = int(d * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(many):
        f = f0 * (1 + 0.03 * k) * (1 + (0.8 * t / d if whine else 0))
        ph = np.cumsum(f) / SR
        out += sum(np.sin(2 * np.pi * h * ph) / h for h in (1, 2, 3, 5)) * (1 + 0.15 * np.sin(2 * np.pi * (5 + k) * t))
    out /= many
    clicks = np.zeros(n)
    step = int(SR / (14 if not whine else 30))
    for i in range(0, n, step):
        m = min(200, n - i)
        clicks[i:i + m] += np.hanning(400)[:m] * r.uniform(0.3, 0.6)
    x = lp(out, 2200) * 0.25 + hp(clicks, 2000) * 0.2
    if whine:
        x += np.sin(2 * np.pi * np.cumsum(800 + 2400 * t / d) / SR) * 0.06 * (t / d)
    return fade(pan(x, -0.1), 0.2, 0.3)


def s_click(r, big=False):
    n = int(0.15 * SR)
    x = hp(noise(n, r), 2000) * env_ad(n, 0.0005, 0.008) + np.sin(2 * np.pi * 1800 * np.arange(n) / SR) * env_ad(n, 0, 0.01) * 0.3
    if big:
        x = x + lp(noise(n, r), 800) * env_ad(n, 0.001, 0.02) * 0.5
    return pan(x * 0.7, 0.2)


def s_light_on(r):
    """Lâmpada acendendo: clique + zumbido elétrico + brilho (sino)."""
    n = int(1.2 * SR)
    t = np.arange(n) / SR
    buzz = (signal.sawtooth(2 * np.pi * 120 * t) * 0.15) * env_ad(n, 0.01, 0.25)
    out = pan(lp(buzz, 3000), 0.2)
    d = s_ding(r, 2093)[:n]
    out[: len(d)] += d
    cl = s_click(r, True)
    out[: len(cl)] += cl
    return out


def s_paper(r):
    d = 0.6
    n = int(d * SR)
    x = bp(noise(n, r), 2000, 9000) * (r.random(n) < 0.3) * env_ad(n, 0.01, 0.25)
    return pan(x * 0.6, 0.3)


def s_tada(r):
    """Festa: acorde maior em metais sintéticos + chocalho."""
    n = int(1.3 * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for m in (60, 64, 67, 72):
        x += lp(signal.sawtooth(2 * np.pi * midi(m) * t * (1 + 0.003 * r.standard_normal())), 2500) * env_ad(n, 0.02, 0.6)
    x = x / 4 * 0.35 + hp(noise(n, r), 5000) * env_ad(n, 0.005, 0.15) * 0.15
    return reverb(pan(x, 0), 1.4, 0.25, seed=int(r.integers(1e6)))


def s_fail(r):
    """Fracasso: 'uá-uá-uáaa' descendente (metal surdo com wah)."""
    out = np.zeros(int(1.9 * SR))
    for k, (m, d) in enumerate([(58, 0.32), (57, 0.32), (56, 0.32), (55, 0.9)]):
        n = int(d * SR)
        t = np.arange(n) / SR
        f = midi(m) * (1 + (0.02 * np.sin(2 * np.pi * 6 * t) if k == 3 else 0))
        saw = signal.sawtooth(2 * np.pi * f * t)
        wah = np.zeros(n)
        cut = 400 + 1400 * np.sin(np.pi * np.clip(t / d, 0, 1))
        for i in range(0, n, 480):
            seg = saw[max(0, i - 960):i + 480]
            wah[i:i + 480] = lp(seg, cut[i])[-min(480, n - i):]
        i0 = int(sum(x[1] for x in [(58, 0.32), (57, 0.32), (56, 0.32)][:k]) * SR)
        out[i0:i0 + n] += wah * env_ad(n, 0.02, d) * 0.4
    return reverb(pan(out, 0), 1.0, 0.2, seed=int(r.integers(1e6)))


def s_hiss_steam(c, r):
    d = c.get("dur", 1.0)
    n = int(d * SR)
    return fade(pan(bp(noise(n, r), 3000, 10000) * 0.12, 0.3), 0.2, 0.4)


def s_ambient(c, r, kind):
    d = c.get("dur", 3.0)
    n = int(d * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    if kind in ("quintal", "rua"):
        out += pan(lp(brown(n, r), 400) * 0.12, 0)
        for _ in range(int(d * (1.2 if kind == "quintal" else 0.8))):  # passarinhos
            t0 = r.uniform(0, max(0.1, d - 0.4))
            m = int(r.uniform(0.08, 0.2) * SR)
            tm = np.arange(m) / SR
            f = r.uniform(2600, 4200) * (1 + 0.3 * np.sin(2 * np.pi * r.uniform(15, 30) * tm))
            ch = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(m) * 0.08
            i = int(t0 * SR)
            out[i:i + m] += pan(ch, r.uniform(-0.8, 0.8))[: n - i]
        if kind == "rua":
            out += pan(lp(noise(n, r), 600) * 0.05, 0.2)
    elif kind in ("cozinha", "silencioCasa"):
        out += pan(lp(brown(n, r), 250) * 0.08 + np.sin(2 * np.pi * 60 * t) * 0.015, 0)
        if kind == "silencioCasa":
            out *= 0.6
    elif kind == "noite":
        for k in range(3):  # grilos
            f = 4200 + 300 * k
            am = (np.sin(2 * np.pi * (2.2 + 0.3 * k) * t) > 0.3) * (0.5 + 0.5 * np.sin(2 * np.pi * 30 * t))
            out += pan(np.sin(2 * np.pi * f * t) * am * 0.03, -0.6 + 0.6 * k)
        out += pan(lp(brown(n, r), 200) * 0.06, 0)
    elif kind == "espaco":
        cl = sum(np.sin(2 * np.pi * midi(m) * t + r.uniform(0, 6)) for m in (48, 55, 62, 67)) / 4
        out += pan(lp(cl, 1500) * 0.25 * (0.5 + 0.5 * np.sin(np.pi * t / d)), 0)
    return fade(out, 0.3, 0.4)


def s_power(c, r, up=True):
    """Cidade acendendo (varredura que sobe + estalos de disjuntor) ou apagão (varredura que cai + baque)."""
    d = c.get("dur", 1.2)
    n = int(d * SR)
    t = np.arange(n) / SR
    f = (60 + 400 * (t / d) ** 1.5) if up else (500 * np.exp(-t * 3) + 40)
    x = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * (np.sin(np.pi * t / d) if up else env_ad(n, 0.005, 0.5))
    x = lp(x, 1800) * 0.3
    for _ in range(6 if up else 1):
        i = int(r.uniform(0, d * 0.8) * SR)
        cl = s_click(r, True)[:, 0]
        x[i:i + len(cl)] += cl[: n - i]
    if not up:
        x[: int(0.7 * SR)] += s_thud(r, 1.2)[: int(0.7 * SR), 0][: n]
    return reverb(pan(x, 0), 1.5, 0.3, seed=int(r.integers(1e6)))


def s_squeak(c, r):
    d = c.get("dur", 1.0)
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 900 + 300 * np.sin(2 * np.pi * 2.5 * t)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 5 * t)) ** 4 * 0.12 + bp(noise(n, r), 1500, 4000) * 0.04
    return fade(pan(x, -0.2), 0.1, 0.2)


def s_knife(r):
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    x = bp(noise(n, r), 2500, 7000) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t)) * np.sin(np.pi * t / 0.5) * 0.25
    return pan(x, -0.3)


def s_meter(c, r):
    """Relógio de luz rodando ao contrário: tique-tique rápido + zumbido descendente."""
    d = c.get("dur", 1.5)
    n = int(d * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    step = int(SR / 18)
    for i in range(0, n, step):
        m = min(300, n - i)
        x[i:i + m] += np.sin(2 * np.pi * 3000 * np.arange(m) / SR) * np.hanning(600)[:m] * 0.25
    x += np.sin(2 * np.pi * np.cumsum(900 - 400 * t / d) / SR) * 0.04
    return fade(pan(x, 0), 0.05, 0.2)


def s_rocket(c, r):
    d = c.get("dur", 1.4)
    n = int(d * SR)
    t = np.arange(n) / SR
    roar = (lp(noise(n, r), 500) * (1 - t / d) + lp(noise(n, r), 3000) * (t / d)) * env_ad(n, 0.05, d) * 0.6
    whistle = np.sin(2 * np.pi * np.cumsum(600 + 2500 * (t / d) ** 2) / SR) * 0.08 * (t / d)
    return reverb(pan(roar + whistle, 0), 1.8, 0.3, seed=int(r.integers(1e6)))


FX = {
    "quintal": lambda c, r: s_ambient(c, r, "quintal"), "rua": lambda c, r: s_ambient(c, r, "rua"), "cozinha": lambda c, r: s_ambient(c, r, "cozinha"),
    "silencioCasa": lambda c, r: s_ambient(c, r, "silencioCasa"), "noite": lambda c, r: s_ambient(c, r, "noite"), "espaco": lambda c, r: s_ambient(c, r, "espaco"),
    "whoosh": lambda c, r: s_whoosh(c, r), "whooshLento": lambda c, r: s_whoosh(c, r, slow=True), "pousoGato": lambda c, r: s_land(c, r),
    "miado": s_meow, "chiado": lambda c, r: s_hiss(c, r), "ding": lambda c, r: s_ding(r), "esbarrao": lambda c, r: s_thud(r, 0.6),
    "splat": lambda c, r: s_splat(r), "passos": lambda c, r: s_steps(c, r), "brilho": s_shimmer, "fita": lambda c, r: s_tape(r),
    "boing": lambda c, r: s_boing(r), "giro": lambda c, r: s_spin(c, r), "dinamo": lambda c, r: s_motor(c, r),
    "dinamoMuitos": lambda c, r: s_motor(c, r, 90, 6), "dinamoRapido": lambda c, r: s_motor(c, r, 140, 1, whine=True),
    "plug": lambda c, r: s_click(r, True), "acende": lambda c, r: s_light_on(r), "papel": lambda c, r: s_paper(r), "festa": lambda c, r: s_tada(r),
    "fracasso": lambda c, r: s_fail(r), "vapor": s_hiss_steam, "cidadeAcende": lambda c, r: s_power(c, r, True), "apagao": lambda c, r: s_power(c, r, False),
    "rangido": s_squeak, "faca": lambda c, r: s_knife(r), "suspense": lambda c, r: s_sting(r, dark=True), "relogio": s_meter, "foguete": s_rocket,
}


def render_sfx() -> np.ndarray:
    out = np.zeros((N + SR * 4, 2))
    missing = set()
    for c in tl["sfx"]:
        if c["type"] == "silencio":
            continue
        fn = FX.get(c["type"])
        if fn is None:
            missing.add(c["type"])
            continue
        r = rng_for(c["type"], c["at"], c.get("mood"))
        x = fn(c, r)
        if x.ndim == 1:
            x = pan(x, 0)
        i = int(c["at"] * SR)
        m = min(len(x), len(out) - i)
        out[i:i + m] += x[:m] * c.get("gain", 1.0)
    if missing:
        raise SystemExit(f"efeitos sem síntese: {sorted(missing)}")
    return out


# ------------------------------------------------------------------------------------------------
# trilha: brincalhona (dó maior), original — 4 climas
# ------------------------------------------------------------------------------------------------
def marimba(m, r, d=0.5):
    n = int(d * SR)
    t = np.arange(n) / SR
    f = midi(m)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 20)) * env_ad(n, 0.002, 0.14)


def render_music() -> np.ndarray:
    r = np.random.default_rng(11)
    buf = np.zeros((N + SR * 4, 2))
    sec = tl["music"]
    styles = [
        # bpm, acordes (raiz + tríade), escala da melodia, brilho
        (118, [[48, 52, 55], [53, 57, 60], [55, 59, 62], [48, 52, 55]], [72, 74, 76, 79, 81], 0.8),
        (132, [[48, 52, 55], [57, 60, 64], [53, 57, 60], [55, 59, 62]], [72, 76, 79, 81, 84], 1.0),
        (124, [[57, 60, 64], [56, 60, 63], [55, 58, 62], [52, 56, 59]], [69, 70, 72, 75, 76], 0.7),
        (112, [[53, 57, 60], [55, 59, 62], [48, 52, 55, 60], [48, 52, 55, 60]], [72, 76, 79, 84], 1.0),
    ]
    for s, (bpm, chords, scale, bright) in zip(sec, styles):
        beat = 60 / bpm
        t = s["from"]
        k = 0
        while t < s["to"] - 0.05:
            ch = chords[k % 4]
            bar = min(beat * 4, s["to"] - t)
            place(buf, fade(pad(ch, bar + 0.05, r, 1600 * bright), 0.05, 0.1) * 0.07, t)
            for j in range(8):  # baixo pizzicato saltitante
                tb = t + j * beat / 2
                if tb < s["to"]:
                    place(buf, pluck_bass(ch[0] - 12 + [0, 7, 12, 7][j % 4], beat / 2, r), tb, 0.12)
            for j in range(8):  # melodia de marimba (motivo com variação)
                tb = t + j * beat / 2
                if tb < s["to"] and r.random() < 0.75:
                    m = scale[(j * 2 + k * 3 + int(r.integers(0, 2))) % len(scale)]
                    place(buf, marimba(m, r), tb, 0.12, p=0.3 * np.sin(j + k))
            for j in range(4):  # bateria leve: bumbo nos tempos 1 e 3, aro no 2 e 4
                tb = t + j * beat
                if tb < s["to"]:
                    place(buf, drum(r, "taiko" if j % 2 == 0 else "tick"), tb, 0.18 if j % 2 == 0 else 0.12)
            t += beat * 4
            k += 1
    # final: acorde aberto de dó maior
    place(buf, fade(pad([48, 55, 60, 64, 67], 1.6, r, 2200), 0.02, 0.8) * 0.12, sec[-1]["to"] - 1.6)
    return buf


def finish(x: np.ndarray, peak_db: float) -> np.ndarray:
    x = x[:N].copy()
    fo = int(0.25 * SR)
    x[-fo:] *= np.linspace(1, 0, fo)[:, None]
    m = np.max(np.abs(x)) + 1e-12
    return x / m * 10 ** (peak_db / 20)


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x**2)) + 1e-12)


sfx = render_sfx()
mus = render_music()
sfx_f = finish(sfx, -3.0)
mus_f = finish(mus, -3.0)
mix = sfx_f * 0.85 + mus_f * 0.34
mix = mix / (np.max(np.abs(mix)) + 1e-12) * 10 ** (-3 / 20)
sf.write(OUT / "efeitos_sonoros.wav", sfx_f, SR, subtype="PCM_24")
sf.write(OUT / "trilha_sonora.wav", mus_f, SR, subtype="PCM_24")
sf.write(OUT / "mix_trilha_efeitos.wav", mix, SR, subtype="PCM_24")
print(json.dumps({
    "duration": DUR, "sampleRate": SR, "events": len(tl["sfx"]),
    "rms_dB": {"efeitos": round(rms_db(sfx_f), 1), "trilha": round(rms_db(mus_f), 1), "mix": round(rms_db(mix), 1)},
}))
