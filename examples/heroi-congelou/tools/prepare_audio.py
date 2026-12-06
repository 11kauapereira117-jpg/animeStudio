"""
Cuts the five voice tracks into the 25 lines of the script and times every word.

  python3 tools/prepare_audio.py

Reads audio/source/*.mp3, writes audio/lines/<id>.wav (48 kHz mono, trimmed, 40 ms of air at each
end) and audio/lines.json:

  { id, speaker, source, take, text, duration, words: [[word, start, end], ...] }

How the lines were found (no speech recognizer: the model hosts are not reachable here):
- NARRADOR.mp3 is one 76 s take of the 14 narrator lines in script order. Every line boundary is
  one of its pauses; the 14 spans below were matched by hand against the pauses and the text
  length (15-17 characters per second for every line).
- The other files are one line each. They were matched by their internal pauses (the "..." of the
  script), the voice's pitch (child, woman, man) and the emotion in the file name.
  ARTUR_1_alt.mp3 is a second take of "Beto... sou eu. Artur!" (same pauses); ARTUR_1.mp3 is used.

Word timings: the line's voiced stretches (between pauses of 0.15 s or more) are matched to its
clauses (split at , . : ? ! and ...), in order; inside a stretch, words share the time by their
number of syllables. Good to a few hundredths for karaoke captions and mouth shapes.
"""
import json, os, re, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(HERE, "audio", "source")
OUT = os.path.join(HERE, "audio", "lines")
SR = 48000

NARRATOR = [
    ("N1", 0.00, 6.21, "Esse homem salvou trezentas pessoas... e dois dias depois congelou uma cidade inteira."),
    ("N2", 6.94, 11.42, "Quarenta e oito horas antes, Artur era um herói capaz de parar o tempo."),
    ("N3", 12.00, 18.16, "Um trem perdeu os freios sobre uma ponte destruída. Artur levantou a mão, e tudo congelou."),
    ("N4", 18.68, 23.87, "Ele correu até a cabine e acionou o freio. Trezentas pessoas foram salvas."),
    ("N5", 24.40, 28.47, "Mas seu melhor amigo, Beto, olhou para ele como se fosse um estranho."),
    ("N6", 29.07, 35.06, "Artur descobriu o preço: cada vez que parava o tempo, alguém que o amava esquecia dele."),
    ("N7", 35.61, 40.40, "Mesmo assim, ele salvou pessoas de um incêndio... e impediu outro acidente."),
    ("N8", 40.87, 44.94, "Até chegar em casa e perceber que sua mãe também não o reconhecia."),
    ("N9", 45.47, 49.44, "A única pessoa que ainda lembrava dele era Davi, seu irmãozinho."),
    ("N10", 49.91, 54.67, "Mas a cidade só queria mais milagres. Ninguém via o preço que ele pagava."),
    ("N11", 55.18, 61.07, "Desesperado, Artur congelou a cidade inteira. Dessa vez, não foi para salvar ninguém."),
    ("N12", 61.58, 66.57, "Carros pararam no ar. A chuva ficou imóvel. Ninguém conseguia escapar."),
    ("N13", 67.03, 69.99, "Quando desfez o poder, correu para encontrar Davi."),
    ("N14", 70.47, 76.40, "O mundo tinha perdido um herói. E estava prestes a conhecer o pior vilão de todos."),
]
SINGLES = [
    ("A1", "ARTUR", "ARTUR_1.mp3", "Beto... sou eu. Artur!"),
    ("A2", "ARTUR", "ARTUR_2.mp3", "Mãe... sou eu."),
    ("A3", "ARTUR", "ARTUR_3.mp3", "Eu prometo, Davi."),
    ("A4", "ARTUR", "ARTUR_4.mp3", "Se esse mundo só quer meus poderes... então vai ficar parado!"),
    ("A5", "ARTUR", "ARTUR_5.mp3", "Davi? Você lembra de mim?"),
    ("A6", "ARTUR", "ARTUR_6.mp3", "Então vão lembrar do meu nome... de outro jeito."),
    ("B1", "BETO", "BETO_1.mp3", "Desculpa... eu conheço você?"),
    ("M1", "MAE", "MAE_1.mp3", "Moço... por que tá me chamando?"),
    ("M2", "MAE", "MAE_2.mp3", "Eu não tenho filho."),
    ("D1", "DAVI", "DAVI_1.mp3", "Não usa mais esse poder... por favor."),
    ("D2", "DAVI", "DAVI_2.mp3", "Quem é você?"),
]


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def envelope(x, hop=480):
    n = len(x) // hop
    return np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1)), hop


def trim(x, thr=0.012, pad=0.04):
    e, hop = envelope(x)
    on = np.where(e >= thr)[0]
    if not len(on):
        return x
    a = max(0, on[0] * hop - int(pad * SR))
    b = min(len(x), (on[-1] + 1) * hop + int(pad * SR))
    return x[a:b]


def voiced(x, thr=0.012, min_gap=0.15):
    e, hop = envelope(x)
    dt = hop / SR
    segs = []
    for i, v in enumerate(e):
        if v < thr:
            continue
        if segs and i * dt - segs[-1][1] <= min_gap:
            segs[-1][1] = (i + 1) * dt
        else:
            segs.append([i * dt, (i + 1) * dt])
    return [s for s in segs if s[1] - s[0] > 0.06]


def syllables(word):
    w = re.sub(r"[^a-záàâãéêíóôõúüç]", "", word.lower())
    return max(1, len(re.findall(r"[aeiouáàâãéêíóôõúü]+", w)))


def clauses(text):
    parts = re.split(r"(?<=[,.:?!…])\s+|(?<=\.\.\.)\s+", text)
    return [p.split() for p in parts if p.strip()]


def time_words(text, segs):
    cl = clauses(text)
    # Match clauses to voiced stretches: merge the shortest neighbouring stretches until the counts
    # match, or split the clause list proportionally when there are more clauses than stretches.
    segs = [list(s) for s in segs]
    while len(segs) > len(cl):
        gaps = [segs[i + 1][0] - segs[i][1] for i in range(len(segs) - 1)]
        i = int(np.argmin(gaps))
        segs[i][1] = segs[i + 1][1]
        del segs[i + 1]
    groups = []
    if len(segs) == len(cl):
        groups = list(zip(cl, segs))
    else:
        # fewer stretches than clauses: share each stretch among consecutive clauses by syllables
        weights = [sum(syllables(w) for w in c) for c in cl]
        total_w = sum(weights)
        total_t = sum(b - a for a, b in segs)
        acc = 0.0
        flat = []
        for c, wgt in zip(cl, weights):
            t0 = acc / total_w * total_t
            acc += wgt
            t1 = acc / total_w * total_t
            flat.append((c, t0, t1))

        def to_abs(t):
            for a, b in segs:
                if t <= b - a + 1e-9:
                    return a + t
                t -= b - a
            return segs[-1][1]

        groups = [(c, [to_abs(t0), to_abs(t1)]) for c, t0, t1 in flat]
    words = []
    for c, (a, b) in groups:
        wts = [syllables(w) + 0.35 for w in c]
        tot = sum(wts)
        t = a
        for w, wt in zip(c, wts):
            d = (b - a) * wt / tot
            words.append([w, round(t, 3), round(t + d, 3)])
            t += d
    return words


def main():
    os.makedirs(OUT, exist_ok=True)
    out = []
    narr = load(os.path.join(SRC, "NARRADOR.mp3"))
    for i, (lid, a, b, text) in enumerate(NARRATOR):
        seg = trim(narr[int(a * SR) : int(b * SR)])
        out.append(dict(id=lid, speaker="NARRADOR", source="NARRADOR.mp3", take=f"trecho {i + 1} ({a:.2f}-{b:.2f} s)", text=text, clip=seg))
    for lid, sp, f, text in SINGLES:
        seg = trim(load(os.path.join(SRC, f)))
        out.append(dict(id=lid, speaker=sp, source=f, take="arquivo inteiro", text=text, clip=seg))
    meta = []
    for line in out:
        x = line.pop("clip")
        path = os.path.join(OUT, f"{line['id']}.wav")
        pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", path], input=pcm, check=True)
        line["duration"] = round(len(x) / SR, 3)
        line["words"] = time_words(line["text"], voiced(x))
        meta.append(line)
        print(f"{line['id']:4s} {line['speaker']:9s} {line['duration']:5.2f}s  {line['text']}")
    json.dump(meta, open(os.path.join(HERE, "audio", "lines.json"), "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
