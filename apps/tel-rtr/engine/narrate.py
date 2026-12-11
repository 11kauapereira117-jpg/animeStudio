#!/usr/bin/env python3
"""Narração pt-BR local e gratuita (espeak-ng + MBROLA br3) com tempos por palavra exatos.

Como funciona:
  1. espeak-ng gera, para cada fala, o arquivo de fonemas MBROLA (.pho) com a duração de cada fonema.
  2. Esse mesmo .pho é sintetizado pelo mbrola: o áudio e os tempos vêm da mesma fonte, então a
     legenda não pode sair de sincronia por estimativa.
  3. Cada palavra é sintetizada sozinha só para obter a sua sequência de fonemas; um alinhamento
     (Needleman-Wunsch) entre as palavras e a fala inteira diz a que palavra pertence cada fonema.

Uso: python3 narrate.py roteiro.json pasta_saida
  roteiro.json = {"voice": "br3", "speed": 165, "gap": 0.25, "lead": 0.3, "lines": ["...", ...]}
Saída: narration.wav (48 kHz mono) e timings.json.
"""
import json
import subprocess
import sys
import wave
from pathlib import Path

RATE = 22050  # taxa nativa da voz MBROLA br3 (conferida no cabeçalho do wav)


def pho(text: str, voice: str, speed: int) -> list[tuple[str, int, str]]:
    out = subprocess.run(
        ["espeak-ng", "-v", f"mb-{voice}", "-s", str(speed), "-q", "--pho", text],
        capture_output=True, text=True, check=True,
    ).stdout
    rows = []
    for line in out.splitlines():
        parts = line.split("\t") if "\t" in line else line.split()
        if len(parts) < 2 or not parts[1].strip().isdigit():
            continue
        rows.append((parts[0].strip(), int(parts[1].strip()), line))
    return rows


def words_of(text: str) -> list[str]:
    return [w for w in text.replace("—", " ").split() if any(c.isalnum() for c in w)]


def align(word_syms: list[tuple[str, int]], line_syms: list[str]) -> list[int | None]:
    """Rótulo de palavra para cada fonema da fala (None nas pausas)."""
    a = [s for s, _ in word_syms]
    n, m = len(a), len(line_syms)
    INF = 10**9
    cost = [[INF] * (m + 1) for _ in range(n + 1)]
    back = [[0] * (m + 1) for _ in range(n + 1)]
    cost[0][0] = 0
    for i in range(n + 1):
        for j in range(m + 1):
            if i and j:
                c = cost[i - 1][j - 1] + (0 if a[i - 1] == line_syms[j - 1] else 1)
                if c < cost[i][j]:
                    cost[i][j], back[i][j] = c, 0
            if i and cost[i - 1][j] + 1 < cost[i][j]:
                cost[i][j], back[i][j] = cost[i - 1][j] + 1, 1
            if j and cost[i][j - 1] + 1 < cost[i][j]:
                cost[i][j], back[i][j] = cost[i][j - 1] + 1, 2
    labels: list[int | None] = [None] * m
    i, j = n, m
    while i or j:
        b = back[i][j]
        if i and j and b == 0:
            labels[j - 1] = word_syms[i - 1][1]
            i, j = i - 1, j - 1
        elif i and b == 1:
            i -= 1
        else:
            j -= 1
    # Fonemas não casados herdam a palavra anterior (ou a seguinte, no início).
    last = None
    for k, s in enumerate(line_syms):
        if s == "_":
            labels[k] = None
            continue
        if labels[k] is None:
            labels[k] = last
        last = labels[k]
    nxt = None
    for k in range(m - 1, -1, -1):
        if line_syms[k] == "_":
            continue
        if labels[k] is None:
            labels[k] = nxt
        nxt = labels[k]
    # Monotônico: uma palavra nunca volta depois da seguinte começar.
    hi = -1
    for k in range(m):
        if labels[k] is not None:
            hi = max(hi, labels[k])
            labels[k] = hi
    return labels


def synth(pho_rows, voice: str, out: Path) -> None:
    out.with_suffix(".pho").write_text("\n".join(r[2] for r in pho_rows) + "\n")
    subprocess.run(["mbrola", "-e", f"/usr/share/mbrola/{voice}/{voice}", str(out.with_suffix(".pho")), str(out)],
                   check=True, capture_output=True)


def read_pcm(path: Path) -> bytes:
    with wave.open(str(path)) as w:
        assert w.getframerate() == RATE and w.getnchannels() == 1 and w.getsampwidth() == 2, path
        return w.readframes(w.getnframes())


def main() -> None:
    script = json.loads(Path(sys.argv[1]).read_text())
    out_dir = Path(sys.argv[2])
    tmp = out_dir / "tmp"
    tmp.mkdir(parents=True, exist_ok=True)
    voice, speed = script.get("voice", "br3"), int(script.get("speed", 165))
    gap, lead = float(script.get("gap", 0.25)), float(script.get("lead", 0.3))

    pcm = bytearray(b"\x00\x00" * int(lead * RATE))
    lines_out = []
    for li, text in enumerate(script["lines"]):
        rows = pho(text, voice, speed)
        # Tira as pausas finais longas (a lacuna entre falas é nossa).
        while rows and rows[-1][0] == "_":
            rows.pop()
        words = words_of(text)
        wsyms: list[tuple[str, int]] = []
        for wi, w in enumerate(words):
            wsyms += [(s, wi) for s, _, _ in pho(w, voice, speed) if s != "_"]
        labels = align(wsyms, [s for s, _, _ in rows])
        wav = tmp / f"line{li:02d}.wav"
        synth(rows, voice, wav)
        data = read_pcm(wav)
        start = len(pcm) / 2 / RATE
        t = start
        spans: dict[int, list[float]] = {}
        for (s, d, _), lab in zip(rows, labels):
            if lab is not None:
                sp = spans.setdefault(lab, [t, t])
                sp[1] = t + d / 1000
            t += d / 1000
        audio_len = len(data) / 2 / RATE
        pcm += data
        pcm += b"\x00\x00" * int(gap * RATE)
        word_list = []
        for wi, w in enumerate(words):
            if wi in spans:
                word_list.append({"w": w, "start": round(spans[wi][0], 3), "end": round(spans[wi][1], 3)})
        # Uma palavra sem fonema próprio (raro) fica com o fim da anterior.
        missing = [w for wi, w in enumerate(words) if wi not in spans]
        lines_out.append({"text": text, "start": round(start, 3), "end": round(start + audio_len, 3),
                          "phonemeEnd": round(t, 3), "words": word_list, "unaligned": missing})
    pcm += b"\x00\x00" * int(0.4 * RATE)
    raw = out_dir / "narration16k.wav"
    with wave.open(str(raw), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(bytes(pcm))
    # 48 kHz, voz levemente encorpada e normalizada (ffmpeg, local).
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af",
                    "highpass=f=70,lowpass=f=7600,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5:LRA=7",
                    "-ar", "48000", "-ac", "1", str(out_dir / "narration.wav")], check=True)
    total = len(pcm) / 2 / RATE
    (out_dir / "timings.json").write_text(json.dumps({"voice": voice, "speed": speed, "duration": round(total, 3), "lines": lines_out},
                                                    ensure_ascii=False, indent=2))
    print(f"narração: {total:.2f}s, {len(lines_out)} falas")


if __name__ == "__main__":
    main()
