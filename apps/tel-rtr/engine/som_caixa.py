#!/usr/bin/env python3
"""Som de "Como o caixa eletrônico sabe que a nota é falsa": efeitos e trilha sintetizados (numpy), vozes de
public/caixa/<código>.(wav|mp3). Escreve out/caixa/{vozes.wav, mix_trilha_efeitos.wav}.
   python3 engine/som_caixa.py"""
import json, os, subprocess
import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROJ = os.environ.get("PROJ", "caixa")
OUT = os.path.join(APP, f"out/{PROJ}")
tl = json.load(open(os.path.join(OUT, "timeline.json")))
DUR = tl["video"]["duration"]; N = int(DUR * SR) + SR
rng = np.random.default_rng(7)

def T(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=0.1):
    e = np.ones(n); na = max(1, int(a * SR)); nr = max(1, min(n, int(r * SR)))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def lp(x, f): return signal.sosfilt(signal.butter(2, f, "low", fs=SR, output="sos"), x)
def hp(x, f): return signal.sosfilt(signal.butter(2, f, "high", fs=SR, output="sos"), x)
def bp(x, a, b): return signal.sosfilt(signal.butter(2, [a, b], "band", fs=SR, output="sos"), x)
def noise(d): return rng.standard_normal(int(d * SR))
def fade(x, a=0.3, r=0.4):
    return x * env(len(x), min(a, len(x) / SR / 3), min(r, len(x) / SR / 3))

def s_amb(d):  # sala: zumbido de lâmpada fluorescente + ar-condicionado
    t = T(d); x = 0.05 * np.sin(2 * np.pi * 120 * t) + 0.02 * np.sin(2 * np.pi * 240 * t) + 0.25 * lp(noise(d), 300) * 0.3
    return fade(x, 0.4, 0.4)
def s_quarto(d):
    t = T(d); x = 0.12 * lp(noise(d), 500) + 0.015 * np.sin(2 * np.pi * 60 * t)
    return fade(x, 0.3, 0.3)
def s_dentro(d):  # dentro da máquina: grave mecânico + ventoinha
    t = T(d); x = 0.12 * np.sin(2 * np.pi * 55 * t) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.5 * t)) + 0.1 * bp(noise(d), 300, 900) + 0.03 * np.sin(2 * np.pi * 180 * t)
    return fade(x, 0.2, 0.3)
def s_motor(d):  # roletes puxando a nota
    t = T(d); f = 90 + 30 * np.minimum(1, t / 0.1)
    x = 0.25 * signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) + 0.2 * bp(noise(d), 1500, 4000) * (0.6 + 0.4 * np.sin(2 * np.pi * 37 * t))
    return lp(x, 3000) * env(len(t), 0.03, 0.08) * 0.6
def s_erro(d=0.7):  # buzina de recusa: dois tons graves
    out = np.zeros(int(0.75 * SR))
    for k, (a, f) in enumerate([(0, 220), (0.32, 185)]):
        t = T(0.28); x = 0.5 * signal.square(2 * np.pi * f * t) * env(len(t), 0.005, 0.05)
        i = int(a * SR); out[i:i + len(x)] += lp(x, 1800)
    return out
def s_sub(d=1.2):
    t = T(1.2); f = 70 * np.exp(-t * 2) + 30
    return 0.9 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3)
def s_whoosh(d=0.5):
    t = T(0.5); x = bp(noise(0.5), 400, 4000) * np.sin(np.pi * t / 0.5) ** 2
    return 0.5 * x
def s_tique(d=0.1):
    t = T(0.08); return 0.35 * np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 60)
def s_bip(f, d=0.12):
    t = T(d); return 0.3 * np.sin(2 * np.pi * f * t) * env(len(t), 0.004, 0.04)
def s_bipBom(d=0): return np.concatenate([s_bip(880), s_bip(1320)])
def s_bipRuim(d=0): return np.concatenate([s_bip(330, 0.18), s_bip(262, 0.25)])
def s_impressora(d):  # cabeça indo e vindo + papel
    t = T(d); ph = (t * 2.2) % 1
    x = 0.3 * bp(noise(d), 800, 3000) * (0.5 + 0.5 * np.sin(2 * np.pi * ph)) + 0.12 * signal.sawtooth(2 * np.pi * 140 * t) * (ph < 0.5)
    return lp(x, 4000) * env(len(t), 0.05, 0.2) * 0.7
def s_uv(d):  # zumbido da lâmpada UV
    t = T(d); x = 0.08 * np.sin(2 * np.pi * 100 * t) + 0.05 * np.sin(2 * np.pi * 300 * t) + 0.04 * bp(noise(d), 4000, 8000)
    return fade(x, 0.15, 0.3)
def s_brilho(d=1.0):
    t = T(1.0); x = sum(np.sin(2 * np.pi * f * t) for f in (1046, 1318, 1568, 2093)) * 0.08 * np.exp(-t * 3) * np.minimum(1, t / 0.05)
    return x
def s_clique(d=0): t = T(0.05); return 0.5 * hp(noise(0.05), 2000) * np.exp(-t * 120)
def s_dados(d):
    out = np.zeros(int(d * SR)); k = 0
    while k * 0.07 < d - 0.06:
        b = s_bip(1800 + 600 * rng.random(), 0.03) * 0.5; i = int(k * 0.07 * SR); out[i:i + len(b)] += b; k += 1
    return out
def s_fita(d=0): t = T(0.45); return 0.4 * bp(noise(0.45), 1500, 6000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 45 * t))) * env(len(t), 0.01, 0.1)
def s_tranco(d=0): t = T(0.25); return 0.6 * np.sin(2 * np.pi * 110 * t) * np.exp(-t * 18) + 0.2 * hp(noise(0.25), 1000) * np.exp(-t * 40)
def s_carga(d=0): t = T(0.45); f = 800 + 3000 * t / 0.45; return 0.12 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.4)
def s_foto(d=0): t = T(0.3); return 0.6 * hp(noise(0.3), 1500) * (np.exp(-t * 60) + 0.6 * np.exp(-np.maximum(0, t - 0.09) * 50) * (t > 0.09))
def s_queda(d=0): t = T(0.5); return 0.4 * bp(noise(0.5), 300, 2500) * np.exp(-t * 8) + 0.4 * np.sin(2 * np.pi * 140 * t) * np.exp(-t * 20)
def s_trava(d=0):  # porta de metal batendo/travando
    t = T(0.8); x = 0.8 * np.sin(2 * np.pi * 90 * t) * np.exp(-t * 10) + 0.4 * hp(noise(0.8), 800) * np.exp(-t * 30)
    x += 0.15 * sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 6) for f in (523, 787, 1210)); return x
def s_chuva(d):
    x = 0.25 * bp(noise(d), 1000, 8000) + 0.15 * lp(noise(d), 600)
    for k in range(int(d * 20)):
        i = int(rng.random() * (len(x) - 2000)); x[i:i + 600] += 0.15 * hp(noise(600 / SR), 3000) * np.exp(-np.arange(600) / 80)
    return fade(x, 0.5, 0.8)
def s_porta(d=0): t = T(0.9); return 0.3 * bp(noise(0.9), 200, 1200) * np.exp(-t * 4) + 0.3 * np.sin(2 * np.pi * 80 * t) * np.exp(-t * 8)

# ---- efeitos do ímã (PROJ=ima)
def s_ambDia(d):  # saguão de dia: rumor de rua leve
    return fade(0.05 * lp(noise(d), 700) + 0.02 * bp(noise(d), 1500, 4000), 0.1, 0.4)
def s_clang(d=0):  # metal pesado batendo: parciais inarmônicas
    t = T(1.6); x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in [(180, .5, 3), (412, .35, 4), (733, .3, 5), (1190, .2, 7), (1876, .15, 9)])
    return 0.8 * x + 0.5 * hp(noise(1.6), 2000) * np.exp(-t * 30)
def s_esforco(d):  # corda rangendo
    t = T(d); return fade(0.15 * bp(noise(d), 300, 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t)), 0.05, 0.1)
def s_zumbido(d):  # campo magnético: zumbido 60 Hz
    t = T(d); return fade(0.1 * (np.sin(2 * np.pi * 60 * t) + 0.5 * np.sin(2 * np.pi * 120 * t) + 0.3 * np.sign(np.sin(2 * np.pi * 60 * t)) * 0.2), 0.2, 0.3)
def s_mola(d=0): t = T(0.5); return 0.4 * np.sin(2 * np.pi * (300 + 200 * np.sin(2 * np.pi * 9 * t)) * t) * np.exp(-t * 7)
def s_metal(d=0): t = T(0.8); return 0.5 * sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 6) for f in (95, 230, 510)) + 0.2 * lp(noise(0.8), 800) * np.exp(-t * 12)
def s_guindaste(d):  # motor hidráulico grave
    t = T(d); return fade(0.2 * lp(noise(d), 250) + 0.08 * np.sin(2 * np.pi * (55 + 5 * np.sin(t)) * t), 0.3, 0.4)
def s_tremor(d):  # máquina chacoalhando
    t = T(d); return fade(0.35 * bp(noise(d), 80, 600) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 6.4 * t))), 0.05, 0.2)
def s_alarme(d):  # sirene alternando
    t = T(d); f = np.where((t * 2.5) % 1 < 0.5, 960, 720); return fade(0.22 * np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + 0.1 * np.sin(2 * np.pi * np.cumsum(f) / SR), 0.02, 0.6)
def s_tinta(d=0): t = T(0.7); return 0.5 * lp(noise(0.7), 1500) * np.exp(-t * 6) + 0.4 * np.sin(2 * np.pi * 70 * t) * np.exp(-t * 10)
def s_loja(d): return fade(0.04 * bp(noise(d), 300, 3000), 0.2, 0.3)
def s_apaga(d=0): t = T(0.6); f = 2000 - 1800 * t / 0.6; return 0.2 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2)

# ---- macaco hidráulico
def s_ar(d=1.0):  # pneu esvaziando: chiado que vai morrendo
    t = T(d); return 0.35 * bp(noise(d), 2500, 9000) * np.exp(-t * 2.2 / d) * np.minimum(1, t / 0.03)
def s_buzina(d=0.6):  # buzina de carro: dois tons
    t = T(d); x = np.sign(np.sin(2 * np.pi * 400 * t)) + np.sign(np.sin(2 * np.pi * 500 * t)); return 0.18 * lp(x, 2500) * env(len(t), 0.01, 0.08)
def s_bomba(d=0):  # golpe do cabo da bomba: clique metálico + óleo
    t = T(0.3); return 0.5 * sum(np.sin(2 * np.pi * f * t) for f in (620, 1450)) * np.exp(-t * 30) / 2 + 0.25 * lp(noise(0.3), 600) * np.exp(-t * 14)
def s_pop(d=0):  # algo aparecendo
    t = T(0.18); f = 500 + 900 * t / 0.18; return 0.3 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18)
def s_triste(d=0):  # trombone "uó uó"
    out = []
    for f0, dd in ((233, 0.35), (220, 0.35), (207, 0.35), (196, 0.9)):
        t = T(dd); f = f0 * (1 + 0.012 * np.sin(2 * np.pi * 6 * t)) * (1 - (0.06 * t / dd if dd > 0.5 else 0))
        x = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k for k in (1, 2, 3, 4)); out.append(0.22 * lp(x, 1800) * env(len(t), 0.02, 0.08))
    return np.concatenate(out)

FX = {k[2:]: v for k, v in globals().items() if k.startswith("s_")}
mix = np.zeros(N)
for c in tl["sfx"]:
    fn = FX.get(c["type"])
    if not fn: print("sem efeito:", c["type"]); continue
    x = fn(c.get("dur", 1.0)) * c.get("gain", 0.5)
    i = int(c["at"] * SR); j = min(N, i + len(x)); mix[i:j] += x[: j - i]

# ---- trilha: pulso escuro em lá menor, 92 bpm; intensidade por clima
MOOD = {"tenso": 0.8, "curioso": 0.55, "suspense": 0.9, "final": 1.0}
t = np.arange(N) / SR
inten = np.zeros(N)
for m in tl["music"]:
    a, b = int(m["from"] * SR), int(m["to"] * SR); inten[a:b] = MOOD.get(m["mood"], 0.6)
# entre trechos sem clima definido, mantém o anterior (sem buracos)
last = 0.6
for k in range(0, N, SR // 10):
    seg = inten[k:k + SR // 10]
    if seg.max() == 0: inten[k:k + SR // 10] = last
    else: last = seg.max()
inten = signal.sosfiltfilt(signal.butter(1, 0.5, "low", fs=SR, output="sos"), inten)
beat = 60 / 92
chords = [(110, 130.8, 164.8), (87.3, 110, 130.8), (98, 123.5, 146.8), (82.4, 103.8, 123.5)]  # Am F G E
pad = np.zeros(N)
for k in range(int(DUR / (beat * 8)) + 1):
    a = int(k * beat * 8 * SR); n = int(beat * 8 * SR); ch = chords[k % 4]
    tt = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.003 * tt) for f in ch) / 6
    x *= env(n, 0.8, 1.0); j = min(N, a + n); pad[a:j] += x[: j - a]
pad = lp(pad, 900)
pulse = np.zeros(N)
for k in range(int(DUR / beat) + 1):
    i = int(k * beat * SR); tt = T(0.35); f = 55 * np.exp(-tt * 3) + 38
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9); j = min(N, i + len(x)); pulse[i:j] += x[: j - i]
    if k % 2 == 1:
        h = hp(noise(0.05), 6000) * np.exp(-np.arange(int(0.05 * SR)) / 300) * 0.15; j = min(N, i + len(h)); pulse[i:j] += h[: j - i]
music = (0.22 * pad + 0.35 * pulse * np.clip((inten - 0.5) * 2.2, 0, 1)) * inten
music[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))
end = int((DUR - 1.2) * SR); music[end:] *= np.linspace(1, 0, N - end)
bed = mix + music

# ---- vozes
vo = np.zeros(N)
for v in tl["voices"]:
    base = os.path.join(APP, f"public/{PROJ}", v["code"])
    p = next((base + e for e in (".wav", ".mp3") if os.path.exists(base + e)), None)
    if not p: print("sem voz:", v["code"]); continue
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
    x = np.frombuffer(raw, np.float32).astype(float)
    i = int(v["start"] * SR); j = min(N, i + len(x)); vo[i:j] += x[: j - i]
pk = np.abs(vo).max() or 1; vo = vo / pk * 0.89
N2 = int(DUR * SR)
sf.write(os.path.join(OUT, "vozes.wav"), np.stack([vo[:N2]] * 2, 1), SR)
bed = bed / (np.abs(bed).max() or 1) * 0.8
sf.write(os.path.join(OUT, "mix_trilha_efeitos.wav"), np.stack([bed[:N2], bed[:N2]], 1), SR)
print("som pronto:", round(DUR, 2), "s")
