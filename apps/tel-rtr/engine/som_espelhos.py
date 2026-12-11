#!/usr/bin/env python3
"""
Trilha sonora e efeitos do episódio "Os espelhos mostram o amanhã" — tudo SINTETIZADO por código
(numpy/scipy), sem amostras, bancos de sons ou serviços externos. Lê a folha de efeitos e os climas da
trilha em out/espelhos/timeline.json (gerada pelo build a partir do roteiro, mesmos tempos da animação)
e escreve:

  out/espelhos/efeitos_sonoros.wav   efeitos (48 kHz, estéreo, 24 bits)
  out/espelhos/trilha_sonora.wav     trilha original (48 kHz, estéreo, 24 bits)
  out/espelhos/mix_trilha_efeitos.wav  as duas juntas, com espaço para a voz (pico -3 dBFS)

Uso: python3 engine/som_espelhos.py [out/espelhos/timeline.json]

Nada aqui é voz inteligível: os gritos são vogais sintéticas ("aah") e o murmúrio é ruído com formantes.
Cada evento usa uma semente própria (tempo + tipo): dois passos, duas rachaduras ou dois gritos nunca são
o mesmo som repetido.
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
APP = Path(__file__).resolve().parent.parent
TL = Path(sys.argv[1]) if len(sys.argv) > 1 else APP / "out" / "espelhos" / "timeline.json"
OUT = TL.parent

tl = json.loads(TL.read_text())
DUR = tl["video"]["duration"]
BLACK = tl["blackAt"]
N = int(round(DUR * SR))


# ------------------------------------------------------------------------------------------------
# utilidades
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


# ------------------------------------------------------------------------------------------------
# efeitos (cada um devolve mono ou estéreo, já com envelope)
# ------------------------------------------------------------------------------------------------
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


def s_crack(r, big=1.0):
    """Rachadura de vidro: estalo seco + série de estalos menores + pings agudos do vidro tenso."""
    d = 1.2
    n = int(d * SR)
    out = np.zeros(n)
    snap = hp(noise(int(0.05 * SR), r), 2500) * env_ad(int(0.05 * SR), 0.0005, 0.008)
    out[: len(snap)] += snap * 1.2
    t0 = 0.0
    for _ in range(int(r.integers(9, 16))):
        t0 += r.exponential(0.035)
        if t0 > 0.6:
            break
        m = int(0.02 * SR)
        c = hp(noise(m, r), r.uniform(2000, 5000)) * env_ad(m, 0.0003, r.uniform(0.002, 0.006))
        i = int(t0 * SR)
        out[i:i + m] += c * r.uniform(0.3, 0.9)
    tt_ = np.arange(n) / SR
    for _ in range(5):
        f = r.uniform(2800, 7500)
        out += np.sin(2 * np.pi * f * tt_ + r.uniform(0, 6)) * env_ad(n, 0.001, r.uniform(0.08, 0.3)) * r.uniform(0.05, 0.14)
    low = np.sin(2 * np.pi * 55 * tt_) * env_ad(n, 0.002, 0.09) * 0.5
    x = (out + low) * big
    return reverb(pan(x, r.uniform(-0.4, 0.4)), 1.1, 0.25, seed=int(r.integers(1e6)))


def s_shatter(r, big=1.0, dur=2.6):
    """Estouro: impacto grave + explosão de vidro + centenas de cacos tilintando e caindo."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    boom = np.sin(2 * np.pi * (48 * np.exp(-t * 3) + 28) * t) * env_ad(n, 0.003, 0.35)
    out += pan(boom * 1.1, 0)
    burst = hp(noise(n, r), 1800) * env_ad(n, 0.001, 0.12)
    out += pan(burst * 0.9, 0) * np.array([1.0, 0.95])
    for k in range(int(220 * big)):
        t0 = r.exponential(0.35) + (0 if k < 40 else r.uniform(0.02, 0.4))
        if t0 > dur - 0.25:
            continue
        m = int(r.uniform(0.03, 0.25) * SR)
        tm = np.arange(m) / SR
        f = r.uniform(2500, 11000)
        ping = (np.sin(2 * np.pi * f * tm) + 0.5 * np.sin(2 * np.pi * f * 1.51 * tm)) * env_ad(m, 0.0004, r.uniform(0.01, 0.07))
        ping += hp(noise(m, r), 4000) * env_ad(m, 0.0003, 0.004) * 0.6
        i = int(t0 * SR)
        amp = r.uniform(0.04, 0.22) * np.exp(-t0 * 1.2)
        out[i:i + m] += pan(ping, r.uniform(-0.9, 0.9))[: n - i] * amp
    return reverb(out * big, 2.2, 0.3, seed=int(r.integers(1e6)))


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


def s_drizzle(c, r):
    d = c.get("dur", 1.0)
    n = int(d * SR)
    x = bp(noise(n, r), 2500, 8000) * 0.18
    drops = np.zeros(n)
    for _ in range(int(d * 40)):
        i = int(r.uniform(0, d) * SR)
        m = int(0.006 * SR)
        drops[i:i + m] += np.hanning(m)[: n - i] * r.uniform(0.2, 0.6)
    return fade(pan(x + hp(drops, 1500), 0.2), 0.2, 0.3)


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


def s_slip(r):
    """Escorregão: chiado do sapato (varredura) + vento do corpo."""
    d = 0.45
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 900 + 1800 * (t / d) ** 0.7
    sq = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.01, 0.12) * 0.45
    wh = bp(noise(n, r), 400, 2500) * np.sin(np.pi * t / d) * 0.35
    return pan(sq + wh, -0.2)


def s_thud(r, big=1.0):
    d = 0.7
    n = int(d * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (90 * np.exp(-t * 8) + 45) * t) * env_ad(n, 0.002, 0.12)
    x += lp(noise(n, r), 900) * env_ad(n, 0.001, 0.04) * 0.8
    return reverb(pan(x * big, 0), 0.8, 0.18, seed=int(r.integers(1e6)))


def s_bonk(r):
    """Pancada no poste: metal oco (parciais inarmônicos) + baque."""
    d = 1.2
    n = int(d * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for k, ratio in enumerate([1, 2.76, 5.4, 8.9]):
        x += np.sin(2 * np.pi * 310 * ratio * t) * env_ad(n, 0.001, 0.35 / (k + 1)) / (k + 1)
    th = s_thud(r, 0.8)[:, 0]
    x = x * 0.5
    x[: len(th)] += th
    return reverb(pan(x, 0.1), 1.0, 0.2, seed=int(r.integers(1e6)))


def s_hop(r):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    return pan(bp(noise(n, r), 600, 3000) * np.sin(np.pi * t / 0.3) * 0.3, 0)


def s_coins(c, r):
    """Moedas caindo e tilintando (parciais metálicos), em vários instantes aleatórios."""
    d = c.get("dur", 2.0)
    n = int((d + 0.6) * SR)
    out = np.zeros((n, 2))
    for _ in range(int(d * 14)):
        t0 = r.uniform(0, d)
        m = int(0.4 * SR)
        tm = np.arange(m) / SR
        f = r.uniform(2400, 4200)
        x = sum(np.sin(2 * np.pi * f * q * tm + r.uniform(0, 6)) / (j + 1) for j, q in enumerate([1, 1.47, 2.09, 2.56]))
        x = x * env_ad(m, 0.0005, r.uniform(0.05, 0.16))
        i = int(t0 * SR)
        out[i:i + m] += pan(x, r.uniform(-0.6, 0.6)) * r.uniform(0.04, 0.1)
    return reverb(out, 0.9, 0.2, seed=int(r.integers(1e6)))


def vowel(n, r, f0, formants, jitter=0.03, vib=5.5):
    """Vogal sintética (fonte dente-de-serra + formantes): soa como 'aah', sem palavras."""
    t = np.arange(n) / SR
    fj = f0 * (1 + jitter * lp(r.standard_normal(n), 8) * 8 + 0.02 * np.sin(2 * np.pi * vib * t))
    src = signal.sawtooth(2 * np.pi * np.cumsum(fj) / SR)
    src += 0.25 * noise(n, r)
    out = np.zeros(n)
    for f, bw, g in formants:
        out += bp(src, max(60, f - bw / 2), f + bw / 2) * g
    return out


VOICES = [  # (f0 inicial, formantes) — vozes diferentes para cada pessoa
    (330, [(800, 160, 1), (1250, 200, 0.6), (2800, 300, 0.3)]),
    (520, [(950, 180, 1), (1400, 220, 0.6), (3000, 300, 0.3)]),
    (260, [(700, 160, 1), (1150, 200, 0.6), (2600, 300, 0.25)]),
    (440, [(880, 170, 1), (1350, 200, 0.6), (2900, 300, 0.3)]),
    (210, [(650, 150, 1), (1080, 190, 0.6), (2500, 280, 0.25)]),
    (470, [(900, 180, 1), (1450, 220, 0.6), (3100, 320, 0.3)]),
]


def s_scream(c, r):
    d = c.get("dur", 0.6)
    n = int(d * SR)
    f0, fm = VOICES[int(c.get("voice", 0)) % len(VOICES)]
    t = np.arange(n) / SR
    glide = 1 + 0.35 * np.sin(np.pi * np.clip(t / d, 0, 1)) - 0.15 * (t / d)
    x = vowel(n, r, f0 * r.uniform(0.95, 1.08), fm, jitter=0.05)
    x = x * glide * env_ad(n, 0.04, d * 0.6)
    x = fade(x, 0.03, 0.15)
    return reverb(pan(norm(x, 0.5), r.uniform(-0.6, 0.6)), 1.2, 0.3, seed=int(r.integers(1e6)))


def s_murmur(c, r, panic=False):
    """Murmúrio de gente (vogais com formantes que mudam em ritmo de sílabas), ininteligível."""
    d = c.get("dur", 3.0)
    n = int(d * SR)
    out = np.zeros((n, 2))
    for k in range(7 if not panic else 10):
        f0 = r.uniform(110, 260) * (1.4 if panic else 1)
        src = vowel(n, r, f0, [(r.uniform(500, 900), 300, 1), (r.uniform(1100, 1900), 400, 0.5)], jitter=0.08)
        syl = 0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(r.uniform(3, 6) + 0 * np.arange(n)) / SR + r.uniform(0, 6))
        amp = syl ** 2 * (0.6 + 0.4 * lp(r.standard_normal(n), 1.5) * 30)
        out += pan(lp(src * np.clip(amp, 0, 1.5), 2200) * 0.06, r.uniform(-0.8, 0.8))
    return fade(reverb(out, 1.5, 0.4, seed=int(r.integers(1e6))), 0.4, 0.6)


def s_city(c, r):
    d = c.get("dur", 10)
    n = int(d * SR)
    t = np.arange(n) / SR
    base = lp(brown(n, r), 400) * 0.35
    cars = np.zeros(n)
    for _ in range(int(d / 3)):
        t0, w = r.uniform(0, d), r.uniform(2, 4)
        cars += np.exp(-((t - t0) / w) ** 2 * 3) * bp(noise(n, r), 150, 900) * 0.12
    return fade(np.stack([base + cars, base * 0.9 + cars], 1), 0.8, 1.0)


def s_birds(c, r):
    d = c.get("dur", 10)
    n = int(d * SR)
    out = np.zeros((n, 2))
    t0 = 0.3
    while t0 < d - 0.5:
        p = r.uniform(-0.9, 0.9)
        for j in range(int(r.integers(2, 6))):
            m = int(r.uniform(0.05, 0.12) * SR)
            tm = np.arange(m) / SR
            f = r.uniform(2800, 4600) + r.uniform(-1500, 1500) * tm / tm[-1]
            ch = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tm / tm[-1]) ** 2
            i = int((t0 + j * 0.13) * SR)
            if i + m < n:
                out[i:i + m] += pan(ch, p) * r.uniform(0.03, 0.07)
        t0 += r.uniform(0.6, 1.8)
    return reverb(out, 1.0, 0.3, seed=int(r.integers(1e6)))


def s_room(c, r):
    d = c.get("dur", 10)
    n = int(d * SR)
    x = lp(brown(n, r), 250) * 0.18 + lp(noise(n, r), 3000) * 0.004
    return fade(pan(x, 0), 0.5, 0.8)


def s_super(c, r):
    """Som sobrenatural: varredura reversa + cluster grave que sobe e um 'sussurro' de vento."""
    d = c.get("dur", 2.0)
    n = int(d * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for semi in [0, 1, 7, 13]:
        f = 110 * 2 ** (semi / 12) * (1 + 0.04 * t / d)
        x += np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.2
    rev = bp(noise(n, r), 1500, 7000) * (t / d) ** 3 * 0.5
    x = (x + rev) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7
    return reverb(pan(x, 0), 2.5, 0.45, seed=int(r.integers(1e6)))


def s_impact(r, big=1.0):
    """Impacto grave (sub) + tambor + cauda longa."""
    d = 2.2
    n = int(d * SR)
    t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (60 * np.exp(-t * 4) + 32) * t) * env_ad(n, 0.002, 0.5)
    hit = lp(noise(n, r), 1500) * env_ad(n, 0.001, 0.06) * 0.7
    x = (sub + hit) * big
    return reverb(pan(x, 0), 2.6, 0.35, seed=int(r.integers(1e6)), bright=2500)


def s_heart(c, r):
    d = c.get("dur", 2.0)
    bpm = c.get("bpm", 80)
    n = int((d + 0.4) * SR)
    out = np.zeros(n)
    t0 = 0.0
    while t0 < d:
        for k, (off, g) in enumerate([(0, 1.0), (0.17 * 80 / bpm + 0.05, 0.7)]):
            m = int(0.22 * SR)
            tm = np.arange(m) / SR
            beat = np.sin(2 * np.pi * (55 + 25 * np.exp(-tm * 30)) * tm) * env_ad(m, 0.004, 0.06) * g
            i = int((t0 + off) * SR)
            out[i:i + m] += beat[: n - i]
        t0 += 60 / bpm * r.uniform(0.98, 1.02)
    return pan(lp(out, 300), 0)


def s_door_open(r):
    """Porta abrindo: trinco + rangido (atrito modulado)."""
    d = 1.1
    n = int(d * SR)
    t = np.arange(n) / SR
    latch = hp(noise(int(0.03 * SR), r), 1500) * env_ad(int(0.03 * SR), 0.0005, 0.006)
    f = 280 + 160 * np.sin(np.pi * t / d) + 40 * lp(r.standard_normal(n), 6) * 10
    stick = (np.sin(2 * np.pi * np.cumsum(f) / SR) > 0.6).astype(float) - 0.2
    creak = bp(stick, 300, 2500) * np.sin(np.pi * np.clip((t - 0.08) / (d - 0.1), 0, 1)) * 0.35
    x = creak
    x[: len(latch)] += latch
    return reverb(pan(x, -0.4), 0.7, 0.2, seed=int(r.integers(1e6)))


def s_door_close(r):
    d = 0.8
    n = int(d * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (85 * np.exp(-t * 6) + 50) * t) * env_ad(n, 0.002, 0.09) * 1.0
    x += lp(noise(n, r), 1800) * env_ad(n, 0.001, 0.03) * 0.8
    lat = int(0.12 * SR)
    x[lat:lat + int(0.02 * SR)] += hp(noise(int(0.02 * SR), r), 2000) * 0.4
    return reverb(pan(x, -0.4), 0.9, 0.25, seed=int(r.integers(1e6)))


def s_cloth(r):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    return pan(bp(noise(n, r), 1000, 5000) * np.sin(np.pi * t / 0.35) ** 2 * 0.25, 0)


def s_resolve(r):
    """Decisão: nota grave sustentada que sobe meio tom (tensão)."""
    d = 1.6
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 98 * (1 + 0.06 * np.clip((t - 0.6) / 0.8, 0, 1))
    x = lp(signal.sawtooth(2 * np.pi * np.cumsum(f) / SR), 900) * env_ad(n, 0.15, 0.8) * 0.4
    return reverb(pan(x, 0), 1.8, 0.35, seed=int(r.integers(1e6)))


def s_wind(c, r):
    d = c.get("dur", 10)
    n = int(d * SR)
    out = np.zeros((n, 2))
    for ch in range(2):
        b = noise(n, r)
        mod = 0.5 + 0.5 * lp(r.standard_normal(n), 0.3) * 60
        out[:, ch] = (bp(b, 250, 900) * 0.6 + bp(b, 900, 2400) * 0.25) * np.clip(mod, 0.1, 1.6) * 0.18
    return fade(out, 1.0, 0.5)


def s_leaves(c, r):
    d = c.get("dur", 10)
    n = int(d * SR)
    out = np.zeros((n, 2))
    for _ in range(int(d * 6)):
        m = int(r.uniform(0.08, 0.3) * SR)
        x = bp(noise(m, r), 2500, 8000) * np.hanning(m) * r.uniform(0.02, 0.06)
        i = int(r.uniform(0, d) * SR)
        out[i:i + m] += pan(x, r.uniform(-0.9, 0.9))[: n - i]
    return fade(out, 0.5, 0.5)


def s_bell(r):
    """Sino antigo do relógio: parciais de sino (inarmônicos) com batimento, cauda longa."""
    d = 5.5
    n = int(d * SR)
    t = np.arange(n) / SR
    f0 = 196
    x = np.zeros(n)
    for ratio, g, dec in [(0.5, 0.5, 3.5), (1.0, 1.0, 2.6), (1.183, 0.6, 2.0), (1.506, 0.5, 1.6), (2.0, 0.45, 1.3), (2.514, 0.3, 1.0), (2.662, 0.25, 0.9), (3.011, 0.2, 0.7)]:
        x += np.sin(2 * np.pi * f0 * ratio * t * (1 + 0.0008 * np.sin(2 * np.pi * 1.3 * t))) * env_ad(n, 0.002, dec) * g
    x[: int(0.01 * SR)] += hp(noise(int(0.01 * SR), r), 2000) * 0.3  # golpe do badalo
    return reverb(pan(x * 0.35, 0.3), 3.5, 0.45, seed=int(r.integers(1e6)), bright=4000)


def s_breath(c, r):
    d = c.get("dur", 2.0)
    fast = c.get("fast", False)
    n = int(d * SR)
    t = np.arange(n) / SR
    rate = 2.4 if fast else 1.5
    phase = (t * rate) % 1
    env = np.where(phase < 0.45, np.sin(np.pi * phase / 0.45), 0.7 * np.sin(np.pi * np.clip((phase - 0.5) / 0.45, 0, 1)))
    x = bp(noise(n, r), 600, 3500) * env ** 2 * 0.3
    return fade(pan(x, 0), 0.05, 0.2)


def s_vibration(c, r):
    """Vibração do espelho: zumbido grave com batimentos rápidos que crescem + chiado de vidro."""
    d = c.get("dur", 2.0)
    n = int(d * SR)
    t = np.arange(n) / SR
    am = 0.55 + 0.45 * np.sin(2 * np.pi * (7 + 6 * t / d) * t)
    hum = (np.sin(2 * np.pi * 72 * t) + 0.5 * np.sin(2 * np.pi * 144.7 * t) + 0.3 * np.sin(2 * np.pi * 217 * t)) * am
    ring = np.sin(2 * np.pi * 3520 * t) * 0.05 * am * (t / d)
    x = (hum * 0.35 + ring) * np.clip(t / (0.3 * d), 0, 1)
    return fade(reverb(pan(x, 0), 1.5, 0.3, seed=int(r.integers(1e6))), 0.05, 0.3)


def s_lowmagic(c, r):
    d = c.get("dur", 5)
    n = int(d * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for semi, g in [(0, 1), (7, 0.5), (12, 0.35), (13, 0.25)]:
        f = 55 * 2 ** (semi / 12)
        x += np.sin(2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * 0.2 * t)) * g
    x *= 0.7 + 0.3 * np.sin(2 * np.pi * 0.35 * t)
    return fade(reverb(pan(lp(x, 600) * 0.25, 0), 3.0, 0.35, seed=int(r.integers(1e6))), 0.8, 0.8)


def s_drone(c, r):
    return s_lowmagic(c, r) * 0.8


def s_street_panic(c, r):
    d = c.get("dur", 8)
    return s_city(c, r) * 0.8


FX = {
    "cidade": s_city, "passaros": s_birds, "quarto": s_room, "vento": s_wind, "folhas": s_leaves,
    "passos": lambda c, r: s_steps(c, r), "corrida": lambda c, r: s_steps(c, r, run=True), "passosLeves": lambda c, r: s_steps(c, r, soft=True),
    "brilho": s_shimmer, "chuvinha": s_drizzle, "susto": lambda c, r: s_sting(r), "escorregao": lambda c, r: s_slip(r),
    "baque": lambda c, r: s_thud(r), "moedas": s_coins, "murmurio": lambda c, r: s_murmur(c, r), "multidao": lambda c, r: s_murmur(c, r, panic=True),
    "alerta": lambda c, r: s_sting(r, dark=True), "pulo": lambda c, r: s_hop(r), "pancada": lambda c, r: s_bonk(r),
    "sobrenatural": s_super, "impacto": lambda c, r: s_impact(r), "coracao": s_heart, "portaAbre": lambda c, r: s_door_open(r),
    "portaFecha": lambda c, r: s_door_close(r), "drone": s_drone, "vibracao": s_vibration, "roupa": lambda c, r: s_cloth(r),
    "decisao": lambda c, r: s_resolve(r), "ruaPanico": s_street_panic, "racha": lambda c, r: s_crack(r),
    "grito": s_scream, "sino": lambda c, r: s_bell(r), "respiracao": s_breath, "magiaGrave": s_lowmagic,
    "estouro": lambda c, r: s_shatter(r, 1.0, 3.0), "estouroPequeno": lambda c, r: s_shatter(r, 0.35, 1.8),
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
        r = rng_for(c["type"], c["at"], c.get("voice"))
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
# trilha: 4 climas (lá menor), original
# ------------------------------------------------------------------------------------------------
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


def render_music() -> np.ndarray:
    r = np.random.default_rng(7)
    buf = np.zeros((N + SR * 4, 2))
    sec = tl["music"]
    a0, a1 = sec[0]["from"], sec[0]["to"]
    b0, b1 = sec[1]["from"], sec[1]["to"]
    c0, c1 = sec[2]["from"], sec[2]["to"]
    d0, d1 = sec[3]["from"], sec[3]["to"]

    # 1) curiosidade e mistério — caixinha de música sobre pad suave (Am F C G), 84 bpm
    bpm = 84
    beat = 60 / bpm
    chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55, 60], [55, 59, 62]]
    arps = [[69, 72, 76, 72], [65, 69, 72, 69], [67, 72, 76, 72], [67, 71, 74, 71]]
    t = a0 + 0.2
    k = 0
    while t < a1 - 0.5:
        ch = chords[k % 4]
        dlen = min(beat * 4, a1 - t + 1.0)
        place(buf, fade(pad(ch, dlen, r, 1400), 0.6, 0.8) * 0.16, t)
        for j, nt in enumerate(arps[k % 4] * 2):
            tt_ = t + j * beat / 2
            if tt_ < a1 - 0.2:
                place(buf, bell_note(nt + 12, 1.2, r), tt_, 0.05 * (0.8 + 0.2 * r.random()), p=0.3 * np.sin(j))
        t += beat * 4
        k += 1

    # 2) suspense sobrenatural crescente — pad frígio (Am Bb), ostinato grave em colcheias, trêmolo agudo
    bpm2 = 96
    beat2 = 60 / bpm2
    t = b0
    k = 0
    while t < b1:
        prog = (t - b0) / (b1 - b0)
        ch = [[45, 52, 57, 60], [46, 53, 58, 62]][k % 2]
        dlen = min(beat2 * 4, b1 - t + 0.6)
        place(buf, fade(pad(ch, dlen, r, 900 + 1200 * prog), 0.3, 0.5) * (0.13 + 0.06 * prog), t)
        for j in range(8):
            tt_ = t + j * beat2 / 2
            if tt_ < b1:
                place(buf, pluck_bass([33, 33, 40, 33, 34, 33, 40, 41][j] + (1 if k % 2 else 0), beat2 / 2, r), tt_, 0.14 + 0.08 * prog)
        n = int(dlen * SR)
        tm = np.arange(n) / SR
        trem = np.sin(2 * np.pi * midi(81 + (k % 2)) * tm) * (0.5 + 0.5 * np.sin(2 * np.pi * 12 * tm)) * 0.02 * prog
        place(buf, fade(trem, 0.2, 0.3), t, 1.0, 0.4)
        t += beat2 * 4
        k += 1

    # 3) perigo e perseguição — 138 bpm: ostinato de semicolcheias, tambores, metais graves
    bpm3 = 138
    beat3 = 60 / bpm3
    t = c0
    k = 0
    while t < c1:
        bar = min(beat3 * 4, c1 - t)
        ch = [[45, 52, 57], [46, 53, 58], [43, 50, 55], [44, 51, 56]][k % 4]
        place(buf, fade(pad(ch, bar + 0.1, r, 2200, 0.006), 0.02, 0.1) * 0.12, t)
        for j in range(16):
            tt_ = t + j * beat3 / 4
            if tt_ < c1:
                root = ch[0] - 12
                place(buf, pluck_bass(root + [0, 0, 12, 0, 0, 7, 0, 12][j % 8], beat3 / 4, r), tt_, 0.11)
        for j, (off, g) in enumerate([(0, 1), (1.5, 0.7), (2, 0.9), (3, 0.8), (3.5, 0.6)]):
            tt_ = t + off * beat3
            if tt_ < c1:
                place(buf, drum(r), tt_, 0.3 * g, p=0.15 * (j % 2 * 2 - 1))
        for j in range(8):
            tt_ = t + j * beat3 / 2
            if tt_ < c1:
                place(buf, drum(r, "tick"), tt_, 0.09, p=0.5)
        t += beat3 * 4
        k += 1

    # 4) suspense intenso e revelação — drone de cluster, pulso de tímpano, riser até o estouro
    n = int((d1 - d0 + 0.5) * SR)
    tm = np.arange(n) / SR
    cluster = sum(np.sin(2 * np.pi * midi(m) * tm + r.uniform(0, 6)) for m in [45, 46, 52, 57, 58]) / 5
    cluster = lp(cluster, 1200) * (0.6 + 0.4 * tm / tm[-1])
    place(buf, fade(cluster, 1.0, 0.01) * 0.22, d0)
    boom = next((c["at"] for c in tl["sfx"] if c["type"] == "estouro"), d1 - 1.5)
    t = d0 + 0.5
    while t < boom - 0.3:
        place(buf, drum(r), t, 0.22)
        t += 1.2 if t < boom - 6 else 0.6 if t < boom - 3 else 0.3
    rn = int((boom - d0) * SR)
    rt = np.arange(rn) / SR
    riser = (bp(noise(rn, r), 800, 6000) * (rt / rt[-1]) ** 3 * 0.14
             + np.sin(2 * np.pi * np.cumsum(midi(57) * (1 + 1.0 * (rt / rt[-1]) ** 2)) / SR) * (rt / rt[-1]) ** 2 * 0.06)
    place(buf, riser, d0)
    # depois do estouro: só um acorde grave longo até o corte seco para o preto
    place(buf, fade(pad([33, 40, 45, 46], d1 - boom + 0.2, r, 700), 0.01, 0.3) * 0.2, boom)
    return buf


# ------------------------------------------------------------------------------------------------
def finish(x: np.ndarray, peak_db: float) -> np.ndarray:
    x = x[:N].copy()
    x[int(BLACK * SR):] = 0  # corte seco para o silêncio junto com o preto
    m = np.max(np.abs(x)) + 1e-12
    return x / m * 10 ** (peak_db / 20)


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x**2)) + 1e-12)


sfx = render_sfx()
mus = render_music()
sfx_f = finish(sfx, -3.0)
mus_f = finish(mus, -3.0)
# mixagem: trilha baixa (cerca de -12 dB abaixo dos efeitos), espaço livre para a narração
mix = sfx_f * 0.85 + mus_f * 0.32
mix[int(BLACK * SR):] = 0
mix = mix / (np.max(np.abs(mix)) + 1e-12) * 10 ** (-3 / 20)
sf.write(OUT / "efeitos_sonoros.wav", sfx_f, SR, subtype="PCM_24")
sf.write(OUT / "trilha_sonora.wav", mus_f, SR, subtype="PCM_24")
sf.write(OUT / "mix_trilha_efeitos.wav", mix, SR, subtype="PCM_24")
print(json.dumps({
    "duration": DUR, "sampleRate": SR, "events": len(tl["sfx"]),
    "rms_dB": {"efeitos": round(rms_db(sfx_f), 1), "trilha": round(rms_db(mus_f), 1), "mix": round(rms_db(mix), 1)},
    "silenceFrom": BLACK,
}))
