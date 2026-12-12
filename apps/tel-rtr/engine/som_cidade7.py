#!/usr/bin/env python3
"""
Som de "Sobrevivendo 7 dias numa cidade abandonada — ep. 1": vozes (Lovable) com tratamento, trilha e
efeitos sintetizados por código (sem amostras). Os tempos vêm de out/cidade7/timeline.json.

Vozes: public/cidade7/<código>.mp3, com efeito por fala (eco de rua, telefone, rádio, atrás da porta).
Fala sem mp3 ainda fica em silêncio (a linha do tempo já reserva o tempo estimado).
Os sons antigos vêm de som_espelhos.py e som_gato.py (só as definições de função).

Uso: python3 engine/som_cidade7.py out/cidade7/timeline.json
Escreve vozes.wav e mix_trilha_efeitos.wav ao lado da linha do tempo.
"""
import ast
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
HERE = Path(__file__).resolve().parent
APP = HERE.parent
TL = Path(sys.argv[1])
OUT = TL.parent
tl = json.loads(TL.read_text())
DUR = tl["video"]["duration"]
N = int(round(DUR * SR))
BLACK = DUR + 10


def load_defs(path: Path, only=None):
    tree = ast.parse(path.read_text())
    keep = [n for n in tree.body if isinstance(n, ast.FunctionDef) and (only is None or n.name in only)]
    exec(compile(ast.Module(body=keep, type_ignores=[]), str(path), "exec"), globals())


load_defs(HERE / "som_espelhos.py")
load_defs(HERE / "som_gato.py", {"s_ambient", "s_click", "s_whoosh"})


def sec(c, default=2.0):
    return int(c.get("dur", default) * SR)


def st(x):
    return x if x.ndim == 2 else pan(x, 0)


# ------------------------------------------------------------------------------------------------ efeitos novos
def s_vento(c, r, frio=False):
    n = sec(c, 4)
    t = np.arange(n) / SR
    g = 0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t + r.uniform(0, 6)) * np.sin(2 * np.pi * 0.07 * t)
    x = bp(noise(n, r), 250 if frio else 180, 1400 if frio else 900) * g * (1.3 if frio else 1)
    return fade(np.stack([x, np.roll(x, 900)], 1) * 0.5, 0.8, 0.8)


def s_pisca(c, r):
    n = sec(c, 4)
    out = np.zeros(n)
    i = 0
    while i < n - 3000:
        m = 1800
        out[i:i + m] += hp(noise(m, r), 3000) * env_ad(m, 0.0005, 0.01) * 0.5
        i += int(SR / 1.6 / 2)
    return pan(out, 0.3)


def s_chiado(c, r, radio=False):
    n = sec(c, 2)
    x = hp(noise(n, r), 2500 if radio else 1500) * 0.35
    if radio:
        t = np.arange(n) / SR
        x = x * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * t)) + bp(noise(n, r), 600, 1200) * 0.08
        crack = (r.random(n) > 0.9993) * r.uniform(-1, 1, n)
        x += lp(crack, 4000) * 2
    return fade(pan(x, 0), 0.05, 0.2)


def s_interferencia(c, r):
    n = sec(c, 2)
    t = np.arange(n) / SR
    f = 600 + 900 * np.sin(2 * np.pi * 3.1 * t) + 400 * np.sin(2 * np.pi * 7.3 * t)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 * (r.random(n) > 0.25) + hp(noise(n, r), 2000) * 0.2
    return fade(pan(x, 0), 0.02, 0.2)


def s_rangido(c, r):
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    f = 180 + 90 * np.sin(2 * np.pi * 0.7 * t) + 40 * t
    pulses = (np.sin(2 * np.pi * np.cumsum(f) / SR) > 0.6).astype(float)
    x = bp(pulses * noise(n, r) * 0.5 + pulses * 0.3, 300, 2400)
    return reverb(pan(x * np.hanning(n) ** 0.3 * 0.8, -0.2), 1.0, 0.3)


def s_tom(c, r, f1=425, f2=None, on=1.0, off=0.0):
    """Tom de telefone (Brasil: 425 Hz). on/off em segundos para chamando/ocupado."""
    n = sec(c, 2)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f1 * t) + (np.sin(2 * np.pi * f2 * t) if f2 else 0)
    if off > 0:
        x *= ((t % (on + off)) < on)
    x = bp(x, 300, 3400) * 0.25
    return fade(pan(x, 0.1), 0.01, 0.05)


def s_discagem(c, r):
    tons = [(697, 1209), (941, 1336), (941, 1336)]  # 1, 9, 0 (DTMF)
    out = np.zeros(int(1.6 * SR))
    for k, (a, b) in enumerate(tons):
        m = int(0.18 * SR)
        tt_ = np.arange(m) / SR
        i = int((0.1 + k * 0.5) * SR)
        out[i:i + m] += (np.sin(2 * np.pi * a * tt_) + np.sin(2 * np.pi * b * tt_)) * 0.18 * env_ad(m, 0.005, 0.03)
    return pan(out, 0.1)


def s_caiu(c, r):
    n = int(0.25 * SR)
    x = hp(noise(n, r), 800) * env_ad(n, 0.001, 0.05) * 0.6
    return pan(np.concatenate([x, np.zeros(int(0.1 * SR)), s_tom({"dur": 0.4}, r)[:, 0] * 2]), 0)


def s_latido(c, r):
    """Latido ao longe: dois 'au' com formantes, bem filtrados e com reverb de rua."""
    out = np.zeros(int(1.0 * SR))
    for k in range(2):
        m = int(0.16 * SR)
        f0 = 520 - 140 * np.linspace(0, 1, m)
        src = signal.sawtooth(2 * np.pi * np.cumsum(f0) / SR) + 0.4 * noise(m, r)
        v = bp(src, 500, 1600) + 0.6 * bp(src, 1800, 2600)
        out[int(k * 0.32 * SR):int(k * 0.32 * SR) + m] += v * env_ad(m, 0.01, 0.06) * 0.6
    return reverb(pan(lp(out, 2200), 0.5), 2.2, 0.55)


def s_vibra(c, r):
    n = sec(c, 1.5)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 165 * t) * (1 + np.sign(np.sin(2 * np.pi * 9 * t))) * 0.5 * ((t % 0.8) < 0.5)
    return fade(pan(lp(x, 600) * 0.5, 0), 0.01, 0.05)


def s_cigarras(c, r):
    n = sec(c, 4)
    t = np.arange(n) / SR
    x = bp(noise(n, r), 4200, 6500) * (0.5 + 0.5 * np.sin(2 * np.pi * 38 * t) ** 2) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.3 * t))
    return fade(pan(x * 0.25, -0.3), 0.5, 0.05)


def s_zumbido(c, r):
    n = sec(c, 4)
    t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * 60 * k * t) / k for k in (1, 2, 3, 5)) * 0.06 + lp(brown(n, r), 200) * 0.08
    return fade(pan(x, 0), 0.4, 0.4)


def s_tique(c, r):
    n = sec(c, 2)
    out = np.zeros(n)
    k, i = 0, 0
    while i < n - 3000:
        m = 2400
        f = 3200 if k % 2 else 2500
        out[i:i + m] += (hp(noise(m, r), 2000) * 0.5 + np.sin(2 * np.pi * f * np.arange(m) / SR) * 0.4) * env_ad(m, 0.0003, 0.008)
        i += SR
        k += 1
    return pan(out * 0.6, 0.25)


def s_sino(c, r):
    out = np.zeros(int(6.5 * SR))
    for k in range(3):
        b = bell_note(57, 3.0, r, 1.4) * 0.35
        out[int(k * 1.1 * SR):int(k * 1.1 * SR) + len(b)] += b
    return reverb(pan(out, 0), 2.5, 0.4)


def s_batidas(c, r):
    out = np.zeros((int(1.8 * SR), 2))
    for k in range(3):
        th = st(s_thud(r, 1.0))
        i = int(k * 0.42 * SR)
        m = min(len(th), len(out) - i)
        out[i:i + m] += th[:m] * 1.2
    return reverb(out, 1.0, 0.25)


def s_macaneta(c, r):
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    x = bp(noise(n, r), 1200, 5000) * (0.3 + 0.7 * (np.sin(2 * np.pi * 14 * t) > 0.3)) * np.clip(t / 0.2, 0, 1) * 0.35
    cl = s_click(r, True) if "s_click" in globals() else np.zeros(1)
    out = st(x)
    cl = st(cl)
    out[:len(cl)] += cl[:len(out)]
    return out


def s_pega(c, r):
    n = int(0.3 * SR)
    return pan(bp(noise(n, r), 600, 4000) * env_ad(n, 0.005, 0.08) * 0.5, 0.2)


def s_arrasta(c, r):
    n = int(1.4 * SR)
    t = np.arange(n) / SR
    x = lp(brown(n, r), 400) * (0.5 + 0.5 * np.sin(2 * np.pi * 6 * t) ** 2) * np.hanning(n) * 0.8
    return pan(x, 0.4)


def s_chave(c, r):
    out = np.zeros(int(0.8 * SR))
    for k in range(4):
        m = int(0.04 * SR)
        i = int((0.05 + k * 0.12) * SR)
        out[i:i + m] += hp(noise(m, r), 3000) * env_ad(m, 0.001, 0.01) * 0.6
    m = int(0.1 * SR)
    out[int(0.6 * SR):int(0.6 * SR) + m] += lp(noise(m, r), 2500) * env_ad(m, 0.001, 0.03) * 0.9
    return pan(out, 0.3)


def s_silencio_amb(c, r):
    n = sec(c, 4)
    t = np.arange(n) / SR
    x = lp(brown(n, r), 160) * 0.1 + np.sin(2 * np.pi * 6100 * t) * 0.004
    return fade(pan(x, 0), 0.5, 0.5)


def s_passos(c, r, run=False, soft=False, eco=False, lento=False):
    if lento:
        d = c.get("dur", 3)
        out = np.zeros((int((d + 0.5) * SR), 2))
        t = 0.0
        while t < d - 0.3:
            s = st(s_step(r, soft=False)) * 0.9
            i = int(t * SR)
            m = min(len(s), len(out) - i)
            out[i:i + m] += s[:m]
            t += 0.85
        return reverb(lp(out[:, 0], 1800), 1.2, 0.35)
    x = s_steps(c, r, run=run, soft=soft)
    return reverb(st(x)[:, 0], 1.8, 0.45) if eco else x


SFX = {
    "vento": lambda c, r: s_vento(c, r), "ventoFrio": lambda c, r: s_vento(c, r, True),
    "passosCorrida": lambda c, r: s_passos(c, r, run=True), "passos": lambda c, r: s_passos(c, r),
    "passosEco": lambda c, r: s_passos(c, r, eco=True), "passosLentos": lambda c, r: s_passos(c, r, lento=True),
    "pisca": s_pisca, "impacto": lambda c, r: s_impact(r, 1.2), "whoosh": lambda c, r: s_whoosh({"dur": 0.8}, r),
    "casaNoite": lambda c, r: s_ambient(c, r, "noite"), "noiteCasa": lambda c, r: s_ambient(c, r, "noite"),
    "passaro": lambda c, r: s_birds(c, r), "silencioAmb": s_silencio_amb, "escolaAmb": s_silencio_amb,
    "chiadoTV": lambda c, r: s_chiado(c, r), "chiadoRadio": lambda c, r: s_chiado(c, r, True), "interferencia": s_interferencia,
    "rangido": s_rangido, "chamando": lambda c, r: s_tom(c, r, 425, None, 1.0, 4.0), "ocupado": lambda c, r: s_tom(c, r, 425, None, 0.25, 0.25),
    "tomLinha": lambda c, r: s_tom(c, r), "discagem": s_discagem, "caiu": s_caiu, "latido": s_latido, "pega": s_pega,
    "respiracao": lambda c, r: s_breath(c, r), "vibra": s_vibra, "cigarras": s_cigarras, "zumbido": s_zumbido,
    "tique": s_tique, "clique": lambda c, r: s_click(r, True), "chave": s_chave, "arrasta": s_arrasta,
    "sinoMeiaNoite": s_sino, "batidas": s_batidas, "macaneta": s_macaneta,
}


def render_sfx():
    buf = np.zeros((N + SR * 6, 2))
    mute = []
    for k, c in enumerate(tl["sfx"]):
        if c["type"] == "silencio":
            mute.append((c["at"], c["at"] + c.get("dur", 0.5)))
            continue
        fn = SFX.get(c["type"])
        if fn is None:
            print("  (sem som para", c["type"], ")")
            continue
        x = fn(c, rng_for("c7", k, c["type"]))
        place(buf, st(x), c["at"], c.get("gain", 0.5))
    return buf, mute


# ------------------------------------------------------------------------------------------------ trilha
def render_music():
    r = np.random.default_rng(77)
    buf = np.zeros((N + SR * 8, 2))
    for s in tl["music"]:
        a, b, mood = s["from"], s["to"], s["mood"]
        d = b - a + 1.0
        n = int(d * SR)
        tm = np.arange(n) / SR
        if mood == "urgente":
            place(buf, fade(pad([38, 45, 50], d, r, 600), 0.2, 1.0) * 0.14, a)
            t = a
            while t < b:
                place(buf, drum(r), t, 0.22)
                place(buf, pluck_bass(38, 0.25, r), t + 0.25, 0.12)
                t += 0.5
        elif mood == "flashback":
            place(buf, fade(pad([60, 64, 67, 72], d, r, 1400), 1.0, 1.2) * 0.07, a)
            for k, m in enumerate([72, 76, 79, 76, 74, 72, 71, 72] * 6):
                if a + 0.5 + k * 0.62 < b:
                    place(buf, bell_note(m, 1.2, r, 0.5) * 0.06, a + 0.5 + k * 0.62, 1.0, 0.2)
        elif mood in ("vazio", "anoitecer"):
            notes = [50, 57, 62] if mood == "vazio" else [48, 55, 58, 62]
            place(buf, fade(pad(notes, d, r, 900, 0.006), 2.0, 2.0) * (0.09 if mood == "vazio" else 0.11), a)
            t = a + 1.5
            while t < b - 1:
                place(buf, bell_note(74 if mood == "vazio" else 70, 3.0, r, 1.6) * 0.035, t, 1.0, r.uniform(-0.5, 0.5))
                t += r.uniform(3.5, 6.0)
        elif mood in ("tensao", "misterio", "noite"):
            base = {"tensao": (37, 44), "misterio": (38, 45, 51), "noite": (33, 40, 44)}[mood]
            dr = lp(sum(np.sin(2 * np.pi * midi(m) * tm + r.uniform(0, 6)) for m in base) / len(base), 400)
            place(buf, fade(dr * (0.7 + 0.3 * np.sin(2 * np.pi * 0.11 * tm)), 1.5, 1.5) * 0.16, a)
            if mood != "tensao":
                place(buf, fade(hp(noise(n, r), 5000) * 0.02, 2, 2), a)
            t = a + 2
            while mood == "noite" and t < b - 1:
                place(buf, st(s_heart({"dur": 1.2}, r)) * 0.25, t)
                t += 4.0
        elif mood in ("esperanca", "foco"):
            place(buf, fade(pad([57, 61, 64, 69] if mood == "esperanca" else [50, 57, 60, 65], d, r, 1600), 0.8, 1.0) * 0.07, a)
            t = a
            while t < b:
                for j, m in enumerate([45, 52, 57, 52] if mood == "esperanca" else [38, 45, 50, 45]):
                    place(buf, pluck_bass(m, 0.4, r), t + j * 0.4, 0.08)
                t += 1.6
        elif mood == "emocao":
            place(buf, fade(pad([53, 57, 60, 64], d, r, 1200), 2.0, 2.0) * 0.08, a)
            for k, m in enumerate([69, 67, 65, 64, 65, 64, 62, 60] * 4):
                if a + 1 + k * 1.1 < b:
                    place(buf, bell_note(m, 2.0, r, 1.0) * 0.05, a + 1 + k * 1.1, 1.0, -0.2)
        elif mood == "radio":
            dr = lp(sum(np.sin(2 * np.pi * midi(m) * tm) for m in (31, 38)) / 2, 300)
            place(buf, fade(dr, 2, 1) * 0.12, a)
        elif mood == "climax":
            cl = lp(sum(np.sin(2 * np.pi * midi(m) * tm + r.uniform(0, 6)) for m in (36, 37, 43, 48, 49)) / 5, 900)
            place(buf, cl * (0.3 + 0.7 * (tm / tm[-1]) ** 2) * 0.28, a)
            place(buf, bp(noise(n, r), 900, 6000) * (tm / tm[-1]) ** 3 * 0.12, a)
        elif mood == "fim":
            place(buf, fade(pad([36, 43, 48, 51], d, r, 700), 0.1, 2.5) * 0.18, a)
    return buf


# ------------------------------------------------------------------------------------------------ vozes
def load_mp3(path: Path) -> np.ndarray:
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def voice_fx(x: np.ndarray, kind: str, r) -> np.ndarray:
    if kind == "eco":
        return reverb(x, 2.8, 0.45, bright=4000)[:, 0] if reverb(x, 2.8, 0.45).ndim == 2 else reverb(x, 2.8, 0.45)
    if kind == "telefone":
        y = bp(x, 320, 3300, 4)
        return np.tanh(y * 3) / 3 * 1.6
    if kind == "radio":
        y = bp(x, 450, 3000, 4)
        y = np.tanh(y * 2.2) / 2.2 * 1.4
        return y + hp(noise(len(y), r), 2500) * 0.012
    if kind == "porta":
        y = lp(x, 900, 4)
        rv = reverb(y, 0.8, 0.35)
        return (rv[:, 0] if rv.ndim == 2 else rv) * 1.2
    return x


def render_voices():
    buf = np.zeros(N + SR * 6)
    r = np.random.default_rng(5)
    falta = []
    for v in tl["voices"]:
        p = APP / "public" / "cidade7" / f"{v['code']}.mp3"
        if not p.exists():
            falta.append(v["code"])
            continue
        x = load_mp3(p)
        x = voice_fx(x, v["fx"], r)
        i = int(v["start"] * SR)
        m = min(len(x), len(buf) - i)
        buf[i:i + m] += x[:m]
    if falta:
        print("  vozes ainda sem áudio:", ", ".join(falta))
    return buf[:N]


def main():
    print("vozes…")
    vo = render_voices()
    print("efeitos…")
    fx, mute = render_sfx()
    print("trilha…")
    mu = render_music()
    mix = fx[:N] + mu[:N]
    for a, b in mute:  # silêncio repentino: corta trilha e efeitos
        i, j = int(a * SR), int(b * SR)
        k = int(0.03 * SR)
        mix[i:i + k] *= np.linspace(1, 0, k)[:, None][: len(mix[i:i + k])]
        mix[i + k:j] = 0
    mix = mix / (np.max(np.abs(mix)) + 1e-9) * 10 ** (-3 / 20)
    vo = vo / (np.max(np.abs(vo)) + 1e-9) * 10 ** (-1 / 20)
    sf.write(OUT / "vozes.wav", pan(vo, 0).astype(np.float32), SR)
    sf.write(OUT / "mix_trilha_efeitos.wav", mix.astype(np.float32), SR)
    print("ok:", OUT / "vozes.wav", OUT / "mix_trilha_efeitos.wav", f"({DUR:.1f} s)")


main()
