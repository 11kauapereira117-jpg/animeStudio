"""SRT from a narration and its script (one subtitle per line of falas.txt): free local Whisper
(faster-whisper) on the whole file, matched to the script words; each line's cue runs from its
first to its last word. Then run tools/wordalign.py for the word clock.

  python tools/srtalign.py episodes/<id> [model=small]   →  episodes/<id>/narracao.srt
"""
import difflib, re, subprocess, sys, unicodedata
import numpy as np
from faster_whisper import WhisperModel

d = sys.argv[1]; model = sys.argv[2] if len(sys.argv) > 2 else "small"
norm = lambda w: re.sub(r"[^a-z0-9]", "", "".join(c for c in unicodedata.normalize("NFD", w.lower()) if unicodedata.category(c) != "Mn"))
lines = [re.sub(r"^—\s*", "", l.strip()) for l in open(f"{d}/falas.txt", encoding="utf-8") if l.strip()]
script = [(w, li) for li, l in enumerate(lines) for w in l.split()]
m = WhisperModel(model, device="cpu", compute_type="int8")
pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"{d}/narracao.mp3", "-f", "s16le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
segs, _ = m.transcribe(np.frombuffer(pcm, np.int16).astype(np.float32) / 32768, language="pt", word_timestamps=True, beam_size=5, initial_prompt=" ".join(lines[:8]))
heard = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
A = [norm(w) for w, _ in script]; B = [norm(w) for w, _, _ in heard]
t = [None] * len(script)
for blk in difflib.SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks():
    for k in range(blk.size): t[blk.a + k] = heard[blk.b + k][1:]
# a line with no matched word takes the gap between its neighbours
ts = lambda x: "%02d:%02d:%02d,%03d" % (x // 3600, x % 3600 // 60, int(x % 60), round((x % 1) * 1000) % 1000)
cue = []
for li in range(len(lines)):
    got = [t[i] for i, (_, l) in enumerate(script) if l == li and t[i]]
    cue.append([got[0][0], got[-1][1]] if got else None)
for li, c in enumerate(cue):
    if c is None:
        a = next(x[1] for x in reversed(cue[:li]) if x) if li else 0.0
        b = next((x[0] for x in cue[li + 1:] if x), a + 1.0)
        cue[li] = [a + 0.05, b - 0.05]
for li in range(1, len(cue)):  # no overlaps
    if cue[li][0] < cue[li - 1][1]: cue[li][0] = cue[li - 1][1] + 0.01
open(f"{d}/narracao.srt", "w").write("\n".join("%d\n%s --> %s\n%s\n" % (i + 1, ts(a), ts(b), lines[i]) for i, (a, b) in enumerate(cue)))
print(f"{sum(x is not None for x in t)}/{len(script)} words matched; {len(lines)} cues; last ends {cue[-1][1]:.2f}s")
