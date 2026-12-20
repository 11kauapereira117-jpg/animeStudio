"""
The series' sound-effect library: the Stage 3 synthesised sounds (research/sfx10s.py — numpy only,
no samples, no external service, nothing to license) written as named WAV files that episode
scripts reference by name ("sfx": "pop").

    python3 tools/sfxlib.py          → assets/sfx/<name>.wav (44.1 kHz, 16-bit mono, peak −3 dB)

Deterministic (seeded). Re-run after adding a sound; the episode audio bus reads the files.
"""
import os
import sys
import wave

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "research"))
import sfx10s as s  # noqa: E402
sys.path.insert(0, os.path.dirname(__file__))
import sfx2  # noqa: E402
import sfx3  # noqa: E402
import sfx4  # noqa: E402
import sfx5  # noqa: E402
import sfx6  # noqa: E402

OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "sfx")

LIBRARY = {
    "step": lambda: s.step(1.0),
    "step_light": lambda: s.step(1.25),
    "step_heavy": lambda: s.step(0.85, heavy=True),
    "buzz": lambda: s.buzz(),
    "ding": s.ding,
    "whoosh_up": lambda: s.whoosh(0.2, True, 500, 6000, 0.5),
    "whoosh_down": lambda: s.whoosh(0.32, False, 250, 3800, 0.3),
    "whoosh_short": lambda: s.whoosh(0.16, True, 800, 5000, 0.6),
    "swish": s.swish,
    "plip": s.plip,
    "scuff": s.scuff,
    "flap": lambda: s.flap(),
    "whirr": lambda: s.whirr(0.8),
    "pop": s.pop,
    "rustle": lambda: s.rustle(),
    "wahwah": s.wahwah,
}


def write(name, x):
    x = np.asarray(x, float)
    x = x * (0.708 / max(1e-6, np.abs(x).max()))
    n = int(0.005 * s.SR)
    x[-n:] *= np.linspace(1, 0, n)
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(s.SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def main():
    os.makedirs(OUT, exist_ok=True)
    LIBRARY.update(sfx2.LIBRARY)
    LIBRARY.update(sfx3.LIBRARY)
    LIBRARY.update(sfx4.LIBRARY)
    LIBRARY.update(sfx5.LIBRARY)
    LIBRARY.update(sfx6.LIBRARY)
    only = sys.argv[1:]  # `python3 tools/sfxlib.py name …` writes only those sounds
    for name, fn in LIBRARY.items():
        if only and name not in only:
            continue
        write(name, fn())
        print(name)
    if only:
        return
    # the outdoor bed, 10 s, loopable by the audio bus (crossfaded ends)
    s.DUR = 10.0
    amb = s.ambience()
    n = int(0.5 * s.SR)
    amb[:n] = amb[:n] * np.linspace(0, 1, n) + amb[-n:] * np.linspace(1, 0, n)
    write("amb_praca", amb[:-n])
    print("amb_praca")


if __name__ == "__main__":
    main()
