#!/usr/bin/env python3
"""
Som de "O Gato Que Conseguia Voltar o Tempo" (Short vertical): vozes (Lovable) + trilha e efeitos
sintetizados por código (sem amostras). Tempos de out/gatotempo/timeline.json.

Vozes: public/gatotempo/<código>.mp3 (ou .wav). Fala sem áudio fica em silêncio (o tempo está reservado).
Escreve, ao lado da linha do tempo:
  vozes.wav (todas), narrador.wav, teo.wav, dona_lia.wav (uma faixa por personagem, mesma duração do vídeo),
  voice_timeline.json (código, personagem, início, fim, texto) e mix_trilha_efeitos.wav.

Uso: python3 engine/som_gatotempo.py out/gatotempo/timeline.json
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


def s_rebobina(c, r):
    """Fita voltando: chiado agudo que acelera + tons que descem e sobem rápido (wiiu-wiiu)."""
    n = sec(c, 1.2)
    t = np.arange(n) / SR
    f = 900 + 700 * np.sin(2 * np.pi * 7 * t) * (1 - t / t[-1] * 0.5)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35
    hiss = bp(noise(n, r), 2500, 9000) * (0.4 + 0.6 * (np.sin(2 * np.pi * 14 * t) > 0)) * 0.25
    x = fade((tone + hiss) * np.clip(t / 0.08, 0, 1), 0.02, 0.25)
    return reverb(np.stack([x, np.roll(x, 400)], 1) * 0.7, 0.8, 0.2)


def s_estrela(c, r):
    """Estrelinha apagando: dois sininhos descendo e um 'fiu' abafado."""
    out = np.zeros(int(1.2 * SR))
    for k, m in enumerate((88, 81)):
        b = bell_note(m, 0.8, r, 0.35) * (0.4 if k == 0 else 0.3)
        i = int(k * 0.09 * SR)
        out[i:i + len(b)] += b[: len(out) - i]
    return reverb(pan(lp(out, 7000), 0.1), 1.2, 0.3)


def s_buzina(c, r):
    n = sec(c, 1.2)
    t = np.arange(n) / SR
    x = sum(signal.square(2 * np.pi * f * t) * 0.3 for f in (311, 392))
    x = bp(x, 250, 2600) * fade(np.ones(n), 0.02, 0.1)
    return reverb(pan(x * 0.6, 0.35), 0.9, 0.2)


def s_freio(c, r):
    n = sec(c, 2)
    t = np.arange(n) / SR
    f = 2700 + 300 * np.sin(2 * np.pi * 9 * t) + 150 * lp(r.standard_normal(n), 30) * 40
    sq = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t))
    x = (sq * 0.35 + bp(noise(n, r), 2000, 6000) * 0.2) * fade(np.ones(n), 0.08, 0.3)
    return reverb(pan(x * 0.6, 0.3), 1.0, 0.2)


def s_onibus_passa(c, r):
    n = sec(c, 2.2)
    t = np.arange(n) / SR
    mid = t[-1] * 0.45
    near = np.exp(-((t - mid) / 0.5) ** 2)
    f0 = 70 * (1 + 0.08 * np.tanh((mid - t) * 4))
    eng = lp(signal.sawtooth(2 * np.pi * np.cumsum(f0) / SR) + 0.5 * noise(n, r), 900)
    wh = bp(noise(n, r), 300, 3000)
    x = (eng * 0.5 + wh * 0.6) * (0.15 + near)
    pn = np.clip((mid - t) * 1.5, -1, 1)
    return np.stack([x * (0.5 - 0.5 * pn) * 1.2, x * (0.5 + 0.5 * pn) * 1.2], 1)


def s_ronrono(c, r):
    n = sec(c, 3)
    t = np.arange(n) / SR
    x = lp(noise(n, r), 220) * (0.5 + 0.5 * np.sin(2 * np.pi * 25 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.5 * t))
    return fade(pan(x * 2.0, -0.1), 0.4, 0.6)


def s_risada(c, r):
    """Risada de criança: 'ha' curtos com formante de 'a', caindo de altura."""
    d = c.get("dur", 1.6)
    out = np.zeros(int(d * SR) + SR)
    t0, k = 0.0, 0
    while t0 < d - 0.15:
        m = int(0.13 * SR)
        f0 = 380 - k * 9 + r.uniform(-15, 15)
        v = vowel(m, r, f0, [(850, 200, 1), (1500, 300, 0.5)], jitter=0.04) * env_ad(m, 0.01, 0.09)
        i = int(t0 * SR)
        out[i:i + m] += v
        t0 += 0.17 + r.uniform(-0.02, 0.03)
        k += 1
    return reverb(pan(norm(out, 0.5), 0.2), 0.7, 0.18)


def s_torcida(c, r):
    x = s_murmur(c, r, panic=True)
    return x * 1.6


def s_chute(c, r):
    th = st(s_thud(r, 0.5))
    return th * 0.9


def s_rede(c, r):
    n = int(0.6 * SR)
    x = bp(noise(n, r), 800, 5000) * env_ad(n, 0.01, 0.25)
    return pan(x * 0.4, 0.3)


def s_reverso(x):
    return x[::-1].copy()


def s_coleira(c, r):
    """A coleira caindo no asfalto: tilintar da plaquinha e o 'tum' baixinho."""
    out = np.zeros(int(1.4 * SR))
    for k, (m, g) in enumerate(((93, 0.3), (96, 0.22), (93, 0.15))):
        b = bell_note(m, 0.6, r, 0.2) * g
        i = int((0.05 + k * 0.16) * SR)
        out[i:i + len(b)] += b[: len(out) - i]
    th = st(s_thud(r, 0.3))
    o = pan(out, -0.1)
    o[: len(th)] += th[: len(o)] * 0.5
    return o


def s_pisca(c, r):
    n = sec(c, 2)
    out = np.zeros(n)
    i = 0
    while i < n - 2000:
        m = 1800
        out[i:i + m] += np.sin(2 * np.pi * 2600 * np.arange(m) / SR) * env_ad(m, 0.001, 0.02) * 0.25
        i += int(SR / 4)
    return pan(out, 0)


def amb(kind):
    return lambda c, r: s_ambient(c, r, kind)


SFX = {
    "miado": lambda c, r: s_meow({"mood": "feliz"}, r), "miadoEco": lambda c, r: reverb(s_meow({"mood": "longe"}, r), 2.5, 0.5),
    "rebobina": s_rebobina, "estrelaApaga": s_estrela, "buzina": s_buzina, "freio": s_freio,
    "motorOnibus": lambda c, r: s_motor(c, r, f0=55), "onibusPassa": s_onibus_passa,
    "vidroQuebra": lambda c, r: s_shatter(r, 0.8, 1.6), "vidroVolta": lambda c, r: s_reverso(st(s_shatter(r, 0.7, max(0.8, c.get("dur", 1.5))))),
    "plim": lambda c, r: s_ding(r, 1568), "somePlim": lambda c, r: s_shimmer({"dur": 2.0}, r), "plof": lambda c, r: s_thud(r, 0.4),
    "whooshVolta": lambda c, r: s_reverso(st(s_whoosh({"dur": 0.7}, r))), "chute": s_chute, "rede": s_rede, "torcida": s_torcida,
    "risada": s_risada, "pulo": lambda c, r: s_hop(r), "pisca": s_pisca, "coleiraCai": s_coleira, "ronrono": s_ronrono,
    "tique": s_tique, "tiqueVolta": lambda c, r: s_reverso(st(s_tique(c, r))), "sinoMeiaNoite": s_sino, "batidas": s_batidas,
    "impacto": lambda c, r: s_impact(r, 1.1), "casaDia": amb("cozinha"), "casaTarde": amb("silencioCasa"), "noiteCasa": amb("noite"),
    "parque": amb("quintal"), "ruaDia": amb("rua"), "ruaTarde": lambda c, r: s_city(c, r),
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
        if c.get("gain", 0.5) <= 0:
            continue
        x = fn(c, rng_for("gt", k, c["type"]))
        place(buf, st(x), c["at"], c.get("gain", 0.5))
    return buf, mute


def render_music():
    r = np.random.default_rng(23)
    buf = np.zeros((N + SR * 8, 2))
    for s in tl["music"]:
        a, b, mood = s["from"], s["to"], s["mood"]
        d = b - a + 1.0
        n = int(d * SR)
        tm = np.arange(n) / SR
        if mood == "urgente":
            place(buf, fade(pad([38, 45, 50], d, r, 700), 0.15, 0.8) * 0.13, a)
            t = a
            while t < b:
                place(buf, drum(r), t, 0.22)
                place(buf, pluck_bass(38, 0.25, r), t + 0.25, 0.12)
                t += 0.42
        elif mood == "rebobina":
            sw = lp(sum(np.sin(2 * np.pi * midi(m) * tm * (1 - 0.3 * tm / tm[-1])) for m in (62, 69, 74)) / 3, 2500)
            place(buf, fade(sw, 0.1, 0.4) * 0.1, a)
        elif mood in ("leve", "travessa"):
            beat = 60 / (124 if mood == "travessa" else 108)
            chords = [[48, 52, 55], [53, 57, 60], [55, 59, 62], [48, 52, 55]] if mood == "travessa" else [[53, 57, 60], [50, 53, 57], [55, 58, 62], [48, 52, 55]]
            scale = [72, 74, 76, 79, 81] if mood == "travessa" else [69, 72, 74, 77]
            t, k = a, 0
            while t < b - 0.05:
                ch = chords[k % 4]
                place(buf, fade(pad(ch, min(beat * 4, b - t) + 0.05, r, 1600), 0.05, 0.1) * 0.06, t)
                for j in range(8):
                    tb = t + j * beat / 2
                    if tb < b:
                        place(buf, pluck_bass(ch[0] - 12 + [0, 7, 12, 7][j % 4], beat / 2, r), tb, 0.11)
                        if r.random() < (0.75 if mood == "travessa" else 0.5):
                            place(buf, marimba(scale[(j * 2 + k * 3 + int(r.integers(0, 2))) % len(scale)], r), tb, 0.11, p=0.3 * np.sin(j + k))
                for j in range(4):
                    tb = t + j * beat
                    if tb < b and mood == "travessa":
                        place(buf, drum(r, "taiko" if j % 2 == 0 else "tick"), tb, 0.16 if j % 2 == 0 else 0.1)
                t += beat * 4
                k += 1
        elif mood == "magia":
            place(buf, fade(pad([62, 66, 69, 74], d, r, 2400), 0.3, 1.0) * 0.07, a)
            for k, m in enumerate([74, 78, 81, 86, 81, 78] * 8):
                if a + k * 0.16 < b:
                    place(buf, bell_note(m, 0.9, r, 0.4) * 0.045, a + k * 0.16, 1.0, 0.4 * np.sin(k))
        elif mood in ("triste", "emocao", "tarde"):
            notes = {"triste": [50, 53, 57, 60], "emocao": [53, 57, 60, 64], "tarde": [55, 59, 62, 66]}[mood]
            place(buf, fade(pad(notes, d, r, 1200), 1.0, 1.5) * 0.08, a)
            mel = {"triste": [69, 67, 65, 62, 64, 62, 60, 57], "emocao": [69, 67, 65, 64, 65, 64, 62, 60], "tarde": [74, 71, 69, 67, 69, 71]}[mood]
            for k, m in enumerate(mel * 4):
                if a + 0.6 + k * 1.0 < b:
                    place(buf, bell_note(m, 2.0, r, 1.0) * 0.05, a + 0.6 + k * 1.0, 1.0, -0.2)
        elif mood == "misterio":
            dr = lp(sum(np.sin(2 * np.pi * midi(m) * tm + r.uniform(0, 6)) for m in (38, 45, 51)) / 3, 400)
            place(buf, fade(dr * (0.7 + 0.3 * np.sin(2 * np.pi * 0.11 * tm)), 1.2, 1.2) * 0.16, a)
            place(buf, fade(hp(noise(n, r), 5000) * 0.015, 2, 2), a)
            for k in range(int((b - a) / 2.2)):
                place(buf, bell_note(81 - (k % 3), 3.0, r, 1.6) * 0.03, a + 1 + k * 2.2, 1.0, 0.3)
        elif mood == "climax":
            cl = lp(sum(np.sin(2 * np.pi * midi(m) * tm + r.uniform(0, 6)) for m in (36, 37, 43, 48, 49)) / 5, 900)
            place(buf, cl * (0.3 + 0.7 * (tm / tm[-1]) ** 2) * 0.26, a)
            place(buf, bp(noise(n, r), 900, 6000) * (tm / tm[-1]) ** 3 * 0.1, a)
    return buf


def load_audio(path: Path) -> np.ndarray:
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


ARQ = {"NARRADOR": "narrador", "TEO": "teo", "LIA": "dona_lia"}


def render_voices():
    pistas = {k: np.zeros(N + SR * 6) for k in ARQ.values()}
    falta, linhas = [], []
    for v in tl["voices"]:
        alvo = ARQ.get(v["voz"], "narrador")
        texto = next((l["text"] for l in tl.get("words", []) if abs(l["start"] - v["start"]) < 1e-3), "")
        linhas.append({"code": v["code"], "personagem": alvo, "inicio": round(v["start"], 3), "fim": round(v["start"] + v["dur"], 3), "texto": texto, "audio_real": v["real"]})
        p = next((q for q in (APP / "public" / "gatotempo" / f"{v['code']}{e}" for e in (".mp3", ".wav")) if q.exists()), None)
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
