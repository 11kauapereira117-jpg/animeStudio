#!/usr/bin/env python3
"""
Trilha sonora e efeitos do episódio "A cidade que dorme à meia-noite", sintetizados por código e sem
amostras. A mesma síntese serve às duas versões (pt e de): os tempos vêm de out/meianoite/<lang>/timeline.json.

Os sons que já existiam vêm de som_espelhos.py (sino, passos, coração, impacto, sobrenatural…) e de
som_gato.py (miado, grilos da noite, clique de luz). Só as DEFINIÇÕES de funções são carregadas pela
árvore do código; os scripts antigos não são executados. Os sons novos estão aqui: ronco, tique-taque,
pingo, garrafa, plim, passos de sonâmbulo, bolhas de sonho, pote, silêncio tenso e virada de cabeças.
A trilha tem quatro climas:
  1. caixinha de música (valsa);
  2. a mesma melodia em menor, com mistério;
  3. ritual: zumbido grave e coro;
  4. revelação, até o corte seco.

Uso: python3 engine/som_meianoite.py out/meianoite/<lang>/timeline.json
Escreve efeitos_sonoros.wav, trilha_sonora.wav e mix_trilha_efeitos.wav ao lado da linha do tempo.
"""
import ast
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
HERE = Path(__file__).resolve().parent
TL = Path(sys.argv[1])
OUT = TL.parent
tl = json.loads(TL.read_text())
DUR = tl["video"]["duration"]
BLACK = next(c["at"] for c in tl["sfx"] if c["type"] == "silencio")
N = int(round(DUR * SR))


def load_defs(path: Path, only=None):
    """Executa só as definições de função (e as tabelas VOICES e FX) de outro script de som."""
    tree = ast.parse(path.read_text())
    keep = [n for n in tree.body if (isinstance(n, ast.FunctionDef) and (only is None or n.name in only))
            or (only is None and isinstance(n, ast.Assign) and any(getattr(t, "id", "") in ("VOICES", "FX") for t in n.targets))]
    exec(compile(ast.Module(body=keep, type_ignores=[]), str(path), "exec"), globals())


load_defs(HERE / "som_espelhos.py")
load_defs(HERE / "som_gato.py", {"s_meow", "s_ambient", "s_ding", "s_click", "s_whoosh"})


# ------------------------------------------------------------------------------------------------
# sons novos
# ------------------------------------------------------------------------------------------------
def s_tick(c, r):
    d = c.get("dur", 2.0)
    n = int((d + 0.2) * SR)
    out = np.zeros(n)
    k, t = 0, 0.0
    while t < d:
        m = int(0.05 * SR)
        f = 3200 if k % 2 else 2500
        x = (hp(noise(m, r), 2000) * 0.5 + np.sin(2 * np.pi * f * np.arange(m) / SR) * 0.4) * env_ad(m, 0.0003, 0.008)
        i = int(t * SR)
        out[i:i + m] += x[: n - i]
        t += 0.5
        k += 1
    return pan(out * 0.6, 0.25)


def s_snore(c, r):
    """Roncos de várias pessoas: inspiração ronca (ruído grave pulsado) e expiração assoprada."""
    d = c.get("dur", 3.0)
    n = int(d * SR)
    out = np.zeros((n, 2))
    for v in range(3):
        per = r.uniform(2.2, 3.0)
        t0 = r.uniform(0, per)
        f0 = r.uniform(28, 45)
        while t0 < d:
            m = int(per * SR)
            tm = np.arange(m) / SR
            inh = (tm < per * 0.45)
            env = np.where(inh, np.abs(np.sin(np.pi * np.clip(tm / (per * 0.45), 0, 1))) ** 1.5, 0.5 * np.sin(np.pi * np.clip((tm - per * 0.5) / (per * 0.4), 0, 1)) ** 2)
            buzz = (signal.sawtooth(2 * np.pi * f0 * tm) * 0.5 + 0.5) * inh
            x = lp(bp(noise(m, r), 80, 900) * (0.4 + buzz), 1200) * env * 0.35 + bp(noise(m, r), 500, 2500) * (~inh) * env * 0.12
            i = int(t0 * SR)
            out[i:i + m] += pan(x, -0.5 + 0.5 * v)[: n - i] * r.uniform(0.6, 1.0)
            t0 += per * r.uniform(0.95, 1.1)
    return fade(out, 0.3, 0.4)


def s_lights_off(c, r):
    """Clique dos interruptores apagando em cascata."""
    out = np.zeros((int(1.4 * SR), 2))
    for k in range(6):
        x = s_click(r) * r.uniform(0.4, 0.8)
        i = int((k * 0.17 + r.uniform(0, 0.05)) * SR)
        out[i:i + len(x)] += x[: len(out) - i] * (1 if k % 2 else 0.8)
    return out


def s_drip(c, r):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (900 + 900 * np.exp(-t * 40)) * t) * env_ad(n, 0.001, 0.04)
    return reverb(pan(x * 0.4, 0.2), 0.5, 0.15, seed=int(r.integers(1e6)))


def s_bottle(c, r):
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t) * env_ad(n, 0.001, dec) * g for f, g, dec in [(1180, 1, 0.25), (2650, 0.5, 0.15), (4300, 0.3, 0.08)])
    x += hp(noise(n, r), 3000) * env_ad(n, 0.0005, 0.005) * 0.5
    return pan(x * 0.35, -0.2)


def s_plim(c, r):
    return reverb(pan(bell_note(88, 1.0, r, 0.4) * 0.3 + bell_note(95, 1.0, r, 0.3) * 0.15, 0), 1.5, 0.35, seed=int(r.integers(1e6)))


def s_cat_glint(c, r):
    n = int(1.2 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 2637 * t) * env_ad(n, 0.02, 0.3) * 0.2 + np.sin(2 * np.pi * 3951 * t) * env_ad(n, 0.05, 0.25) * 0.12
    return reverb(pan(x, 0.4), 1.8, 0.5, seed=int(r.integers(1e6)))


def s_sleepwalk(c, r):
    """Passos arrastados, lentos e fora de ritmo de muita gente (sonâmbulos)."""
    d = c.get("dur", 2.0)
    many = c.get("many", 0)
    n = int((d + 0.4) * SR)
    out = np.zeros((n, 2))
    for v in range(4 + 4 * many):
        t0 = r.uniform(0, 0.8)
        while t0 < d:
            m = int(r.uniform(0.25, 0.45) * SR)
            tm = np.arange(m) / SR
            sh = bp(noise(m, r), 300, 2200) * np.sin(np.pi * tm / tm[-1]) ** 2 * 0.25
            sh[: int(0.12 * SR)] += s_step(r, soft=True)[: int(0.12 * SR)] * 0.6
            i = int(t0 * SR)
            out[i:i + m] += pan(sh, r.uniform(-0.8, 0.8))[: n - i] * r.uniform(0.3, 0.7)
            t0 += r.uniform(0.75, 1.0)
    return fade(out, 0.2, 0.3)


def s_rise(c, r):
    d = c.get("dur", 2.0)
    n = int(d * SR)
    t = np.arange(n) / SR
    u = t / d
    x = bp(noise(n, r), 600, 5000) * u ** 2.5 * 0.2
    x += np.sin(2 * np.pi * np.cumsum(220 * (1 + u ** 2)) / SR) * u ** 2 * 0.1
    return reverb(pan(x, 0), 1.5, 0.3, seed=int(r.integers(1e6)))


def s_dream(c, r):
    """Bolha de sonho subindo: nota de vidro que desliza para cima + borbulho."""
    n = int(1.4 * SR)
    t = np.arange(n) / SR
    f = midi(int(r.choice([79, 81, 84, 86, 88]))) * (1 + 0.25 * (t / t[-1]))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.04, 0.5) * 0.18
    bub = np.sin(2 * np.pi * np.cumsum(500 + 1200 * (t * 4 % 1)) / SR) * env_ad(n, 0.001, 0.08) * 0.08
    return reverb(pan(x + bub, r.uniform(-0.6, 0.6)), 2.0, 0.45, seed=int(r.integers(1e6)))


def s_jar(c, r):
    n = int(0.8 * SR)
    t = np.arange(n) / SR
    f = r.uniform(1700, 2300)
    x = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.3 * t)) * env_ad(n, 0.001, 0.18) * 0.25
    return reverb(pan(x, 0.45), 1.0, 0.3, seed=int(r.integers(1e6)))


def s_tense(c, r):
    """Silêncio tenso: tom de sala grave + apito agudo bem baixinho."""
    d = c.get("dur", 3.0)
    n = int(d * SR)
    t = np.arange(n) / SR
    x = lp(brown(n, r), 180) * 0.12 + np.sin(2 * np.pi * 5200 * t) * 0.008 * np.clip(t / d * 2, 0, 1)
    return fade(pan(x, 0), 0.05, 0.3)


def s_turn(c, r):
    w = s_whoosh({"dur": 0.6}, r) if "s_whoosh" in globals() else pan(bp(noise(int(0.6 * SR), r), 400, 3000) * np.hanning(int(0.6 * SR)) * 0.3, 0)
    cl = s_cloth(r)
    out = np.zeros((max(len(w), len(cl)), 2))
    out[: len(w)] += w if w.ndim == 2 else pan(w, 0)
    out[: len(cl)] += cl * 1.2
    return out


FX.update({
    "noite": lambda c, r: s_ambient(c, r, "noite"), "miado": s_meow, "tique": s_tick, "ronco": s_snore, "apagaLuz": s_lights_off,
    "pingo": s_drip, "garrafa": s_bottle, "plim": s_plim, "brilhoGato": s_cat_glint, "passosSonambulos": s_sleepwalk,
    "suspenseSobe": s_rise, "sonho": s_dream, "pote": s_jar, "silencioTenso": s_tense, "virada": s_turn,
})


# ------------------------------------------------------------------------------------------------
# trilha
# ------------------------------------------------------------------------------------------------
LULLABY = [(76, 1), (79, 1), (84, 1), (83, 2), (79, 1), (81, 1), (79, 1), (76, 1), (74, 2), (72, 1),
           (74, 1), (76, 1), (79, 1), (77, 2), (74, 1), (76, 1), (74, 1), (71, 1), (72, 3)]


def music_box(buf, t0, t1, r, minor=False, gain=0.07, bpm=96):
    beat = 60 / bpm
    t, k = t0, 0
    while t < t1 - 0.3:
        m, b = LULLABY[k % len(LULLABY)]
        if minor and m % 12 in (4, 11, 9):  # mi, si e lá baixam meio tom: dó menor
            m -= 1
        place(buf, bell_note(m, 1.6, r, 0.7), t, gain * (0.85 + 0.15 * r.random()), p=0.25 * np.sin(k))
        if k % 3 == 0:
            place(buf, bell_note(m - 24 + (0 if not minor else 0), 1.6, r, 0.9), t, gain * 0.5, p=-0.2)
        t += b * beat
        k += 1


def render_music() -> np.ndarray:
    r = np.random.default_rng(11)
    buf = np.zeros((N + SR * 4, 2))
    sec = tl["music"]
    (a0, a1), (b0, b1), (c0, c1), (d0, d1) = [(s["from"], s["to"]) for s in sec]

    # 1) caixinha de música + pad doce (dó maior)
    music_box(buf, a0 + 0.3, a1, r)
    place(buf, fade(pad([48, 55, 60, 64], a1 - a0, r, 900), 1.0, 0.8) * 0.08, a0)
    # 2) a mesma melodia, em menor e mais lenta, sobre pad escuro e baixo em pizzicato
    music_box(buf, b0 + 0.2, b1, r, minor=True, gain=0.06, bpm=84)
    t = b0
    while t < b1:
        place(buf, fade(pad([48, 51, 55], min(4.0, b1 - t + 0.5), r, 700), 0.5, 0.6) * 0.1, t)
        for j, m in enumerate([36, 43, 36, 39]):
            if t + j * 0.71 < b1:
                place(buf, pluck_bass(m, 0.7, r), t + j * 0.71, 0.1)
        t += 2.86
    # 3) ritual: zumbido grave, "coro" (pad de formantes) e tambor lento
    n = int((c1 - c0 + 0.5) * SR)
    tm = np.arange(n) / SR
    drone = lp(sum(np.sin(2 * np.pi * midi(m) * tm + r.uniform(0, 6)) for m in (36, 43, 48)), 500) / 3
    place(buf, fade(drone, 0.8, 0.5) * 0.2, c0)
    choir = np.zeros(n)
    src = pad([60, 63, 67, 70], c1 - c0 + 0.5, r, 3000, 0.006)
    for f1, f2 in [(700, 1200)]:
        choir = bp(src, f1 * 0.7, f1 * 1.3) + 0.5 * bp(src, f2 * 0.8, f2 * 1.2)
    place(buf, fade(choir[:n] * (0.6 + 0.4 * np.sin(2 * np.pi * 0.15 * tm)), 1.5, 0.6) * 0.5, c0)
    t = c0 + 0.5
    while t < c1 - 0.2:
        place(buf, drum(r), t, 0.18)
        t += 1.5
    # 4) revelação: cluster grave crescente e riser até o corte
    n = int((d1 - d0 + 0.3) * SR)
    tm = np.arange(n) / SR
    cl = lp(sum(np.sin(2 * np.pi * midi(m) * tm + r.uniform(0, 6)) for m in (36, 37, 43, 48, 49)) / 5, 900)
    place(buf, cl * (0.4 + 0.6 * tm / tm[-1]) * 0.25, d0)
    rn = int((BLACK - d0) * SR)
    rt = np.arange(rn) / SR
    if rn > 0:
        place(buf, bp(noise(rn, r), 900, 6000) * (rt / rt[-1]) ** 3 * 0.12, d0)
    # a melodia da caixinha volta, sozinha e desafinada, quando o gato fala
    talk = next((x["at"] for x in tl["sfx"] if x["type"] == "sobrenatural" and x["at"] > d0), d0)
    music_box(buf, talk + 0.4, BLACK, np.random.default_rng(3), minor=True, gain=0.05, bpm=70)
    return buf


def finish(x: np.ndarray, peak_db: float) -> np.ndarray:
    x = x[:N].copy()
    x[int(BLACK * SR):] = 0
    return x / (np.max(np.abs(x)) + 1e-12) * 10 ** (peak_db / 20)


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x**2)) + 1e-12)


sfx = finish(render_sfx(), -3.0)
mus = finish(render_music(), -3.0)
mix = sfx * 0.85 + mus * 0.32
mix[int(BLACK * SR):] = 0
mix = mix / (np.max(np.abs(mix)) + 1e-12) * 10 ** (-3 / 20)
sf.write(OUT / "efeitos_sonoros.wav", sfx, SR, subtype="PCM_24")
sf.write(OUT / "trilha_sonora.wav", mus, SR, subtype="PCM_24")
sf.write(OUT / "mix_trilha_efeitos.wav", mix, SR, subtype="PCM_24")
print(json.dumps({"lang": tl.get("lang"), "duration": DUR, "events": len(tl["sfx"]), "silenceFrom": BLACK,
                  "rms_dB": {"efeitos": round(rms_db(sfx), 1), "trilha": round(rms_db(mus), 1), "mix": round(rms_db(mix), 1)}}))
