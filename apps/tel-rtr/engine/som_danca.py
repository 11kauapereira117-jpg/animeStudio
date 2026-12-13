#!/usr/bin/env python3
"""
Som de "Nessa cidade, todo mundo dança" (Short vertical): narração (Lovable) + trilha e efeitos
sintetizados por código (sem amostras). Tempos de out/danca/timeline.json.

Vozes: public/danca/<código>.mp3. Escreve vozes.wav, narrador.wav, voice_timeline.json e mix_trilha_efeitos.wav.
Uso: python3 engine/som_danca.py out/danca/timeline.json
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


def load_defs(path: Path, only=None):
    tree = ast.parse(path.read_text())
    keep = [n for n in tree.body if isinstance(n, ast.FunctionDef) and (only is None or n.name in only)]
    exec(compile(ast.Module(body=keep, type_ignores=[]), str(path), "exec"), globals())


load_defs(HERE / "som_espelhos.py")
load_defs(HERE / "som_gato.py", {"s_ambient", "s_click", "s_whoosh", "s_meow", "s_ding", "s_motor", "marimba", "s_land"})
load_defs(HERE / "som_cidade7.py", {"sec", "st", "s_tique", "s_sino", "s_batidas", "s_silencio_amb"})


load_defs(HERE / "som_gato.py", {"s_boing", "s_spin", "s_tada", "s_fail", "s_paper", "s_knife", "s_power"})
load_defs(HERE / "som_cidade7.py", {"s_rangido", "s_zumbido", "s_passos", "s_vento"})
load_defs(HERE / "som_gatotempo.py", {"s_risada", "s_reverso", "s_pisca"})


def dsec(c, default=2.0):
    return float(c.get("dur", default))


def tone(f, d, a=0.002, dec=0.1, wave=np.sin):
    n = int(d * SR)
    t = np.arange(n) / SR
    return wave(2 * np.pi * f * t) * env_ad(n, a, dec)


def mono(x):
    return x.mean(1) if x.ndim == 2 else x


def mix_at(n, parts):
    out = np.zeros(n)
    for at, x in parts:
        x = mono(x)
        i = int(at * SR)
        m = min(len(x), n - i)
        if m > 0:
            out[i:i + m] += x[:m]
    return out


def s_latas(c, r):
    """Pacotes e latinhas caindo: vários baques curtos + tilintar."""
    out = np.zeros(int(1.6 * SR))
    for k in range(7):
        at = k * 0.13 + r.uniform(0, 0.05)
        x = bp(noise(int(0.25 * SR), r), 900, 5000) * env_ad(int(0.25 * SR), 0.001, 0.05)
        if k % 2:
            x = x + tone(r.uniform(1800, 2600), 0.25, dec=0.12)[: len(x)] * 0.3
        out = out + mix_at(len(out), [(at, x * r.uniform(0.5, 1))])
    return pan(out * 0.8, 0.1)


def s_pacote(c, r):
    """Salgadinho: pacote plástico amassando (crec-crec)."""
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    x = bp(noise(n, r), 1500, 8000) * (r.random(n) < 0.18) * env_ad(n, 0.005, 0.2)
    return pan(x * 0.9 + lp(noise(n, r), 300) * env_ad(n, 0.001, 0.05) * 0.4, r.uniform(-0.2, 0.2))


def s_parafusadeira(c, r):
    d = dsec(c, 1.6)
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 260 + 140 * np.clip(t / 0.15, 0, 1) - 30 * (t > d * 0.7)
    x = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * 0.3 + signal.square(2 * np.pi * np.cumsum(f * 2) / SR) * 0.1
    x = bp(x, 200, 4000) * (0.8 + 0.2 * np.sin(2 * np.pi * 31 * t)) * fade(np.ones(n), 0.03, 0.1)
    return pan(x, 0.25)


def s_esforco(c, r):
    """Grunhido de esforço: 'nnnhhh' grave com tremor."""
    n = int(dsec(c, 1.2) * SR)
    v = vowel(n, r, 120, [(500, 120, 1), (1100, 200, 0.4)], jitter=0.06, vib=9) * fade(np.ones(n), 0.1, 0.3)
    return pan(norm(v, 0.5), -0.1)


def s_chacoalho(c, r):
    """Máquina sendo chacoalhada: rangidos de metal + pacotes balançando."""
    d = dsec(c, 1.4)
    n = int(d * SR)
    t = np.arange(n) / SR
    sh = (0.5 + 0.5 * np.sin(2 * np.pi * 6 * t)) ** 3
    x = bp(noise(n, r), 300, 2500) * sh * 0.5 + lp(noise(n, r), 180) * sh * 0.8
    pk = s_pacote(c, r)[:, 0]
    x = x + mix_at(n, [(k * 0.17, pk * 0.4) for k in range(int(d / 0.17))])
    return pan(x * 0.8, 0)


def s_risadinha(c, r):
    return s_risada({"dur": 0.9}, r) * 0.8


def s_raiox(c, r):
    """Transição para o raio-X: varredura elétrica que sobe + zumbido."""
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    f = 200 * 2 ** (t * 4)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 + bp(noise(n, r), 2000, 9000) * 0.15
    x = x * (0.6 + 0.4 * signal.square(2 * np.pi * 30 * t)) * env_ad(n, 0.05, 0.3)
    return reverb(np.stack([x, np.roll(x, 300)], 1), 0.7, 0.2)


def s_bolinha(c, r):
    """Bolinha de metal rolando num tubo."""
    n = int(dsec(c, 0.8) * SR)
    t = np.arange(n) / SR
    x = bp(noise(n, r), 1500, 6000) * (0.5 + 0.5 * np.sin(2 * np.pi * 40 * t)) * 0.3 * fade(np.ones(n), 0.05, 0.1)
    return pan(x, 0.2)


def s_faisca(c, r):
    n = int(0.5 * SR)
    x = hp(noise(n, r), 3000) * (r.random(n) < 0.08) * env_ad(n, 0.001, 0.2) * 1.2
    return pan(x, 0.3)


def s_bip(c, r):
    return pan(tone(1760, 0.12, dec=0.08, wave=lambda p: signal.square(p) * 0.4) * 0.5, 0)


def s_sirene(c, r):
    d = dsec(c, 1.6)
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 750 + 350 * signal.sawtooth(2 * np.pi * 2.2 * t, 0.5)
    x = signal.square(2 * np.pi * np.cumsum(f) / SR) * 0.25
    return reverb(pan(bp(x, 300, 5000) * fade(np.ones(n), 0.02, 0.2), 0), 0.8, 0.25)


def s_portinha(c, r):
    """Portinha de acrílico batendo (plec)."""
    n = int(0.3 * SR)
    x = bp(noise(n, r), 1200, 6000) * env_ad(n, 0.0005, 0.04) + tone(900, 0.3, dec=0.06)[:n] * 0.3
    return pan(x, 0)


def s_remexe(c, r):
    out = np.zeros(int(1.2 * SR))
    for k in range(6):
        out = out + mix_at(len(out), [(k * 0.18 + r.uniform(0, 0.05), bp(noise(int(0.1 * SR), r), 600, 4000) * env_ad(int(0.1 * SR), 0.005, 0.05) * 0.5)])
    return pan(out, -0.1)


def s_clack(c, r):
    th = lp(noise(int(0.2 * SR), r), 1500) * env_ad(int(0.2 * SR), 0.0005, 0.03)
    return pan(th * 1.2 + mix_at(len(th), [(0, s_click(r, big=True) * 0.5)]), 0)


def s_toim(c, r):
    """Mola: 'tóim' (boing metálico) ."""
    b = s_boing(r)
    return st(b) * 1.1


def s_piu(c, r):
    """Passarinhos de tontura: piu-piu agudo."""
    out = np.zeros(int(1.4 * SR))
    for k in range(4):
        n = int(0.12 * SR)
        t = np.arange(n) / SR
        x = np.sin(2 * np.pi * np.cumsum(3000 + 1500 * t / t[-1]) / SR) * env_ad(n, 0.005, 0.06) * 0.3
        out = out + mix_at(len(out), [(k * 0.3, x)])
    return reverb(pan(out, 0.2), 0.5, 0.15)


def s_moedaTubo(c, r):
    """Moeda caindo pelo tubo: tilintares descendo + pancada final."""
    out = np.zeros(int(1.0 * SR))
    for k in range(5):
        out = out + mix_at(len(out), [(k * 0.09 * (1 - k * 0.1), tone(2400 - k * 180, 0.2, dec=0.07) * (0.35 - k * 0.04))])
    return reverb(pan(out, 0.1), 0.5, 0.2)


def s_puxaFio(c, r):
    """Barbante puxado rápido: 'fiuu' fino e friccionado."""
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    x = bp(noise(n, r), 2500, 8000)
    return pan(x * np.sin(np.pi * t / t[-1]) * 0.6, -0.2)


def s_catraca(c, r):
    out = np.zeros(int(0.8 * SR))
    for k in range(6):
        out = out + mix_at(len(out), [(k * 0.08, s_click(r, big=k == 5) * (0.6 if k < 5 else 1.2))])
    return pan(out, 0)


def s_trava(c, r):
    n = int(0.4 * SR)
    x = lp(noise(n, r), 2500) * env_ad(n, 0.0005, 0.05) + tone(420, 0.4, dec=0.12)[:n] * 0.4
    return reverb(pan(x, 0), 0.4, 0.2)


def s_erro(c, r):
    """Buzz de erro: dois tons graves quadrados."""
    a = tone(180, 0.22, dec=0.2, wave=lambda p: signal.square(p) * 0.3)
    return pan(np.concatenate([a, np.zeros(int(0.05 * SR)), a]), 0)


def s_corte(c, r):
    """Lâmina: 'zás' de metal cortando."""
    k = mono(s_knife(r))
    return st(k * 1.6 + mix_at(len(k), [(0.15, tone(3200, 0.35, dec=0.2) * 0.2)]))


def s_metal(c, r):
    """Arruela batendo: 'tlinc' metálico."""
    return pan(sum(tone(f, 0.6, dec=0.25) * g for f, g in ((1870, 0.3), (4300, 0.15), (6200, 0.08))), 0.1)


def s_regua(c, r):
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    return pan(np.sin(2 * np.pi * np.cumsum(600 + 900 * t / t[-1]) / SR) * env_ad(n, 0.02, 0.15) * 0.2, 0)


def s_rola(c, r):
    n = int(dsec(c, 0.9) * SR)
    t = np.arange(n) / SR
    x = bp(noise(n, r), 800, 4000) * (0.6 + 0.4 * np.sin(2 * np.pi * 18 * t)) * fade(np.ones(n), 0.05, 0.2) * 0.4
    return pan(x, 0.2)


def s_tlim(c, r):
    return pan(sum(tone(f, 0.9, dec=0.4) * g for f, g in ((2093, 0.3), (2637, 0.2))), 0.15)


def s_nota(c, r):
    return st(s_paper(r)) * 1.2


def s_roletes(c, r):
    """Roletes puxando a nota: zumbido mecânico curto."""
    return st(s_motor({"dur": dsec(c, 0.9)}, r, f0=140, whine=True)) * 0.6


def s_scanner(c, r):
    n = int(dsec(c, 1.0) * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (1200 + 300 * np.sin(2 * np.pi * 3 * t)) * t) * 0.15 + bp(noise(n, r), 3000, 8000) * 0.05
    return pan(x * fade(np.ones(n), 0.05, 0.1), 0)


def s_plaft(c, r):
    """Nota batendo na cara: tapa de papel."""
    n = int(0.3 * SR)
    x = bp(noise(n, r), 600, 7000) * env_ad(n, 0.0005, 0.05) * 1.3
    return reverb(pan(x, 0), 0.3, 0.15)


def s_suspiro(c, r):
    n = int(1.2 * SR)
    x = bp(noise(n, r), 400, 2500) * np.sin(np.pi * np.arange(n) / n) ** 2 * 0.5
    return pan(x, -0.1)


def s_motorMola(c, r):
    """Mola girando (zzzz) — motor da espiral."""
    return st(s_motor({"dur": dsec(c, 1.4)}, r, f0=80)) * 0.7


def s_plastico(c, r):
    return st(s_pacote(c, r)) * 0.7


def s_feixe(c, r):
    """Feixe de luz: 'piiu' elétrico limpo."""
    n = int(0.8 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(1500 + 1500 * np.exp(-t * 6)) / SR) * env_ad(n, 0.01, 0.4) * 0.25
    return reverb(pan(x, 0), 0.8, 0.3)


def s_crocante(c, r):
    """Mordida crocante."""
    out = np.zeros(int(0.7 * SR))
    for k in range(5):
        m = int(0.05 * SR)
        out = out + mix_at(len(out), [(k * 0.06 + r.uniform(0, 0.02), bp(noise(m, r), 1500, 9000) * env_ad(m, 0.001, 0.02))])
    return pan(out * 1.2, 0)


def s_corrida(c, r):
    return st(s_steps({"dur": dsec(c, 2.5)}, r, run=True)) * 1.0


def amb(kind):
    return lambda c, r: s_ambient(c, r, kind)


# memes grátis da biblioteca vidIQ (vidiq_sound_effect_search, NUNCA o _generate que cobra): vine=boom-vine-01 reveal=boom-dramatic-reveal-01
# bruh=reaction-bruh-meme-01 scratch=fun-record-scratch-02 boing1/2=fun-boing-01/02 apito=fun-slide-whistle-01 trombone=fun-sad-trombone-01
# risos=reaction-crowd-laughter-01 buzina=fun-airhorn-01 errou=fun-wrong-buzzer-01 chaching=fun-cha-ching-01 tada=fun-tada-fanfare-01
# swish=whoosh-air-swish-compact-01 thwip=whoosh-elastic-projectile-thwip-01
MEME_DIR = APP / "public" / "maquina" / "sfx"  # os mesmos memes da Máquina


def meme(nome):
    """Efeito pronto da biblioteca do vidIQ (grátis), baixado em public/danca/sfx/<nome>.wav (fora do git)."""
    def f(c, r):
        p = MEME_DIR / f"{nome}.wav"
        if not p.exists():
            print("  (falta o arquivo", p.name, ")")
            return np.zeros((100, 2))
        x, sr = sf.read(str(p), always_2d=True)
        if sr != SR:
            x = signal.resample_poly(x, SR, sr, axis=0)
        return x
    return f


def s_vrum(c, r):
    """Motor de desenho animado acelerando: 'vrrrUUUM' que sobe e passa (doppler)."""
    d = dsec(c, 1.3)
    n = int(d * SR)
    t = np.arange(n) / SR
    f0 = 55 + 170 * (1 - np.exp(-t * 3.2))
    f0 = f0 * (1 + 0.12 * np.tanh((t - d * 0.6) * -6))
    ph = 2 * np.pi * np.cumsum(f0) / SR
    x = signal.sawtooth(ph) * 0.5 + signal.square(ph * 2) * 0.2 + np.sin(ph * 0.5) * 0.4
    x = x * (0.75 + 0.25 * np.sin(2 * np.pi * 28 * t))
    x = lp(x, 2200) + bp(noise(n, r), 300, 3000) * 0.15
    env = np.clip(t / 0.08, 0, 1) * np.exp(-np.clip(t - d * 0.6, 0, None) * 3.5)
    x = x * env
    pn = np.clip((t - d * 0.5) * 2, -1, 1)
    return np.stack([x * (0.6 - 0.4 * pn), x * (0.6 + 0.4 * pn)], 1)


SFX = {
    "vrum": s_vrum,
    **{f"m_{k}": meme(k) for k in ("vine", "reveal", "bruh", "scratch", "boing1", "boing2", "apito", "trombone", "risos", "buzina", "errou", "chaching", "tada", "swish", "thwip")},
    "whoosh": lambda c, r: s_whoosh(c, r), "noiteRua": amb("noite"), "ruaDia": amb("rua"),
    "pacote": s_pacote, "latas": s_latas, "corrida": s_corrida, "impacto": lambda c, r: s_impact(r, 1.1),
    "parafusadeira": s_parafusadeira, "ding": lambda c, r: s_ding(r, 1568), "esforco": s_esforco,
    "rangido": lambda c, r: s_rangido(c, r), "chacoalho": s_chacoalho, "risadinha": s_risadinha,
    "raiox": s_raiox, "bolinha": s_bolinha, "faisca": s_faisca, "bip": s_bip, "sirene": s_sirene,
    "portinha": s_portinha, "remexe": s_remexe, "clack": s_clack, "toim": s_toim, "piu": s_piu,
    "moedaTubo": s_moedaTubo, "puxaFio": s_puxaFio, "catraca": s_catraca, "trava": s_trava, "erro": s_erro,
    "corte": s_corte, "metal": s_metal, "regua": s_regua, "zumbido": lambda c, r: s_zumbido(c, r) * 0.6,
    "rola": s_rola, "tlim": s_tlim, "nota": s_nota, "roletes": s_roletes, "scanner": s_scanner,
    "plaft": s_plaft, "suspiro": s_suspiro, "motorMola": s_motorMola, "plastico": s_plastico,
    "fracasso": lambda c, r: st(s_fail(r)), "feixe": s_feixe, "vitoria": lambda c, r: st(s_tada(r)), "crocante": s_crocante,
}


AMB = {"noiteRua", "ruaDia"}


def s_bocejo(c, r):
    """Bocejo de monstro: um 'aaauuummm' grave que desce, com chiado de ar."""
    d = dsec(c, 1.0)
    n = int(d * SR)
    t = np.arange(n) / SR
    f0 = 110 - 50 * (t / d)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    voz = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)) * np.sin(np.pi * t / d) ** 0.6
    ar = r.normal(0, 1, n)
    b, a = signal.butter(2, [300 / (SR / 2), 1800 / (SR / 2)], "band")
    ar = signal.lfilter(b, a, ar) * np.sin(np.pi * t / d) * 0.35
    return voz * 0.7 + ar


def s_lambida(c, r):
    """Lambida molhada: 'slrrp' (ruído filtrado que sobe)."""
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    x = r.normal(0, 1, n)
    out = np.zeros(n)
    for k in range(6):
        i0 = int(k * 0.06 * SR)
        seg = x[i0:i0 + int(0.07 * SR)]
        b, a = signal.butter(2, [(500 + k * 260) / (SR / 2), (1400 + k * 400) / (SR / 2)], "band")
        out[i0:i0 + len(seg)] += signal.lfilter(b, a, seg) * np.hanning(len(seg))
    return out * np.exp(-t * 2)


def s_grilos(c, r):
    """Grilos à noite (ambiente)."""
    d = dsec(c, 2.0)
    n = int(d * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(3):
        f = 4200 + 400 * k
        gate = (np.sin(2 * np.pi * (6 + k) * t + k) > 0.6) * (np.sin(2 * np.pi * 0.7 * t + k * 2) > -0.2)
        out += np.sin(2 * np.pi * f * t) * gate * 0.25
    return out


def s_pisada(c, r):
    """Pisada de gigante: baque grave + tremor."""
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * (48 - 20 * t) * t) * np.exp(-t * 5) + r.normal(0, 1, n) * np.exp(-t * 9) * 0.2


SFX.update({"bocejo": s_bocejo, "lambida": s_lambida, "grilos": s_grilos, "pisada": s_pisada, "vento": lambda c, r: s_vento(c, r)})
AMB |= {"grilos", "vento"}


def render_sfx():
    buf = np.zeros((N + SR * 6, 2))
    mute = []
    for k, c in enumerate(tl["sfx"]):
        if c["type"] == "silencio":
            mute.append((c["at"], c["at"] + c.get("dur", 0.5)))
            continue
        if c["type"] == "abafa":
            continue
        fn = SFX.get(c["type"])
        if fn is None:
            print("  (sem som para", c["type"], ")")
            continue
        if c.get("gain", 0.5) <= 0:
            continue
        x = st(fn(c, rng_for("mq", k, c["type"])))
        if c["type"] not in AMB:
            x = x / (np.max(np.abs(x)) + 1e-9) * 0.8
        place(buf, st(x), c["at"], c.get("gain", 0.5))
    return buf, mute


def merge_music(segs):
    out = []
    for s in segs:
        if out and out[-1]["mood"] == s["mood"] and abs(out[-1]["to"] - s["from"]) < 0.05:
            out[-1] = {**out[-1], "to": s["to"]}
        else:
            out.append(dict(s))
    return out


def render_music():
    r = np.random.default_rng(31)
    buf = np.zeros((N + SR * 8, 2))
    for s in merge_music(tl["music"]):
        a, b, mood = s["from"], s["to"], s["mood"]
        d = b - a + 0.6
        if mood == "furtivo":
            # pizzicato de ladrão: baixo andando em menor, staccato, chimbal fechado
            beat = 60 / 112
            walk = [45, 48, 50, 51, 52, 51, 50, 48]
            t, k = a, 0
            while t < b - 0.05:
                place(buf, pluck_bass(walk[k % 8], beat * 0.45, r), t, 0.16)
                if k % 2 == 1:
                    place(buf, marimba(69 + [0, 3, 5, 6][(k // 2) % 4], r, 0.18), t, 0.07, p=0.3)
                place(buf, drum(r, "tick"), t + beat / 2, 0.06)
                t += beat
                k += 1
        elif mood == "batida":
            place(buf, drum(r, "taiko"), a, 0.35)
            place(buf, fade(pad([40, 47, 52], d, r, 900), 0.02, 0.5) * 0.12, a)
        elif mood in ("invento", "final"):
            beat = 60 / (124 if mood == "final" else 118)
            chords = [[48, 52, 55], [53, 57, 60], [55, 59, 62], [48, 52, 55]]
            scale = [72, 74, 76, 79, 81]
            t, k = a, 0
            while t < b - 0.05:
                ch = chords[k % 4]
                place(buf, fade(pad(ch, min(beat * 4, b - t) + 0.05, r, 1600), 0.05, 0.1) * 0.05, t)
                for j in range(8):
                    tb = t + j * beat / 2
                    if tb < b:
                        place(buf, pluck_bass(ch[0] - 12 + [0, 7, 12, 7][j % 4], beat / 2, r), tb, 0.1)
                        if r.random() < 0.6:
                            place(buf, marimba(scale[(j * 2 + k * 3 + int(r.integers(0, 2))) % 5], r), tb, 0.09, p=0.3 * np.sin(j + k))
                for j in range(4):
                    tb = t + j * beat
                    if tb < b:
                        place(buf, drum(r, "taiko" if j % 2 == 0 else "tick"), tb, 0.13 if j % 2 == 0 else 0.08)
                t += beat * 4
                k += 1
        elif mood == "danca":
            # batida de festa a 120 bpm: bumbo nos 4 tempos, palma no 2 e 4, baixo sincopado, marimba alegre
            beat = 0.5
            prog = [[45, 52, 57], [41, 48, 53], [48, 55, 60], [43, 50, 55]]
            mel = [76, 79, 81, 79, 76, 74, 72, 74]
            t, k = a, 0
            while t < b - 0.05:
                ch = prog[(k // 4) % 4]
                place(buf, drum(r, "taiko"), t, 0.2)
                if k % 2 == 1:
                    place(buf, drum(r, "tick"), t, 0.16)
                    place(buf, drum(r, "tick"), t + 0.02, 0.1, p=0.4)
                place(buf, drum(r, "tick"), t + beat / 2, 0.07, p=-0.3)
                place(buf, pluck_bass(ch[0] - 12, beat * 0.4, r), t, 0.13)
                place(buf, pluck_bass(ch[0] - 12 + [7, 12, 7, 10][k % 4], beat * 0.3, r), t + beat * 0.75, 0.09)
                if k % 4 == 0:
                    place(buf, fade(pad(ch, min(beat * 4, b - t) + 0.05, r, 1800), 0.03, 0.1) * 0.04, t)
                place(buf, marimba(mel[k % 8], r, 0.2), t + (beat / 2 if k % 2 else 0), 0.08, p=0.3 * np.sin(k))
                t += beat
                k += 1
        elif mood == "brega":
            # batida de brega funk (nossa, sintetizada): bumbo "tum, tá-tum tum, tá", palmas no 2 e 4,
            # chimbal em semicolcheia e um acorde curto de sintetizador; 120 bpm = o ciclo de 2 s do passinho
            beat = 0.5
            t, k = a, 0
            while t < b - 0.05:
                for off in (0.0, 0.75, 1.5, 2.25):
                    if t + off * beat < b:
                        place(buf, drum(r, "taiko"), t + off * beat, 0.32)
                for off in (1, 3):
                    if t + off * beat < b:
                        place(buf, drum(r, "tick"), t + off * beat, 0.22)
                        place(buf, drum(r, "tick"), t + off * beat + 0.015, 0.16, p=0.5)
                        place(buf, drum(r, "tick"), t + off * beat + 0.03, 0.12, p=-0.5)
                for j in range(16):
                    if t + j * beat / 4 < b:
                        place(buf, drum(r, "tick"), t + j * beat / 4, 0.035 if j % 2 else 0.06, p=0.25)
                ch = [[57, 60, 64], [53, 57, 60]][k % 2]
                for off in (0.5, 2.0, 2.5):
                    if t + off * beat < b:
                        place(buf, fade(pad(ch, 0.16, r, 2600), 0.005, 0.08) * 0.14, t + off * beat)
                place(buf, pluck_bass(ch[0] - 24, beat * 0.6, r), t, 0.2)
                t += beat * 4
                k += 1
        elif mood == "alarme":
            for k in range(int((b - a) / 0.2) + 1):
                place(buf, st(tone(midi(76 if k % 2 else 72), 0.15, dec=0.1, wave=lambda p: signal.square(p) * 0.2)), a + k * 0.2, 0.25)
        elif mood == "triste":
            place(buf, fade(pad([50, 53, 57], d, r, 1100), 0.3, 0.8) * 0.09, a)
            for k, m in enumerate([69, 67, 65, 64, 62, 60]):
                if a + 0.3 + k * 0.7 < b:
                    place(buf, bell_note(m, 1.4, r, 0.8) * 0.05, a + 0.3 + k * 0.7, 1.0, -0.2)
    return buf


def load_audio(path: Path) -> np.ndarray:
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


ARQ = {"NARRADOR": "narrador"}


def render_voices():
    pistas = {k: np.zeros(N + SR * 6) for k in ARQ.values()}
    falta, linhas = [], []
    for v in tl["voices"]:
        alvo = ARQ.get(v["voz"], "narrador")
        texto = next((l["text"] for l in tl.get("words", []) if abs(l["start"] - v["start"]) < 1e-3), "")
        linhas.append({"code": v["code"], "personagem": alvo, "inicio": round(v["start"], 3), "fim": round(v["start"] + v["dur"], 3), "texto": texto, "audio_real": v["real"]})
        p = next((q for q in (APP / "public" / "danca" / f"{v['code']}{e}" for e in (".mp3", ".wav")) if q.exists()), None)
        if p is None:
            falta.append(v["code"])
            continue
        x = load_audio(p)
        if v["fx"] == "grito":
            x = np.tanh(x * 1.6) / 1.3
        i = int(v["start"] * SR)
        m = min(len(x), len(pistas[alvo]) - i)
        pistas[alvo][i:i + m] += x[:m]
    if falta:
        print("  vozes ainda sem áudio:", ", ".join(falta))
    return {k: p[:N] for k, p in pistas.items()}, linhas, falta


def main():
    print("vozes…")
    pistas, linhas, falta = render_voices()
    todas = sum(pistas.values())
    pk = np.max(np.abs(todas)) + 1e-9
    g = 10 ** (-1 / 20) / pk if pk > 1e-6 else 1.0
    for nome, p in pistas.items():
        sf.write(OUT / f"{nome}.wav", pan(p * g, 0).astype(np.float32), SR)
    sf.write(OUT / "vozes.wav", pan(todas * g, 0).astype(np.float32), SR)
    (OUT / "voice_timeline.json").write_text(json.dumps({"duracao": DUR, "faltando_audio": falta, "falas": linhas}, ensure_ascii=False, indent=1))
    print("efeitos…")
    fx, mute = render_sfx()
    print("trilha…")
    mu = render_music()
    # trechos de música abafada (passa-baixa, com transição de 60 ms)
    for c in tl["sfx"]:
        if c["type"] != "abafa":
            continue
        i, j = int(c["at"] * SR), int((c["at"] + c.get("dur", 1)) * SR)
        bb, aa = signal.butter(2, 500 / (SR / 2))
        seg = signal.lfilter(bb, aa, mu[i:j], axis=0) * 0.8
        k = min(int(0.06 * SR), (j - i) // 3)
        env = np.ones(j - i); env[:k] = np.linspace(0, 1, k); env[-k:] = np.linspace(1, 0, k)
        mu[i:j] = mu[i:j] * (1 - env[:, None]) + seg * env[:, None]
    mix = fx[:N] + mu[:N]
    for a, b in mute:
        i, j = int(a * SR), int(b * SR)
        k = int(0.03 * SR)
        mix[i:i + k] *= np.linspace(1, 0, k)[:, None][: len(mix[i:i + k])]
        mix[i + k:j] = 0
    mix = mix / (np.max(np.abs(mix)) + 1e-9) * 10 ** (-3 / 20)
    sf.write(OUT / "mix_trilha_efeitos.wav", mix.astype(np.float32), SR)
    print("ok:", OUT, f"({DUR:.1f} s)")


main()
