"""Word-level timing for the captions: free local Whisper (faster-whisper, MIT) on the narration,
matched to the exact script words of narracao.srt (the subtitle text is the truth, Whisper only
gives the clock). Unmatched script words are interpolated between their matched neighbours and
clipped to their own subtitle.

  python tools/wordalign.py episodes/<id> [model=small]   →  episodes/<id>/palavras.json
  (needs: pip install faster-whisper; the model downloads once from huggingface.co)
"""
import difflib, json, re, subprocess, sys, unicodedata
import numpy as np
from faster_whisper import WhisperModel

d = sys.argv[1]; model = sys.argv[2] if len(sys.argv) > 2 else "small"

def norm(w):
    w = unicodedata.normalize("NFD", w.lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in w if unicodedata.category(c) != "Mn"))

def ts(t):
    h, m, s = t.replace(",", ".").split(":"); return int(h) * 3600 + int(m) * 60 + float(s)

cues = []
for block in re.split(r"\n\s*\n", open(f"{d}/narracao.srt", encoding="utf-8").read().strip()):
    lines = block.strip().splitlines()
    a, b = [ts(x.strip()) for x in lines[1].split("-->")]
    cues.append((a, b, " ".join(lines[2:])))
script = [(w, ci) for ci, (_, _, t) in enumerate(cues) for w in t.split()]

m = WhisperModel(model, device="cpu", compute_type="int8")
pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"{d}/narracao.mp3", "-f", "s16le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
# one pass per subtitle window: Whisper never drops a line, and the clock is local
heard = []
for a, b, t in cues:
    i0, i1 = max(0, int((a - 0.15) * 16000)), int((b + 0.15) * 16000)
    segs, _ = m.transcribe(audio[i0:i1], language="pt", word_timestamps=True, beam_size=5,
                           condition_on_previous_text=False, initial_prompt=t)
    heard += [(w.word.strip(), w.start + i0 / 16000, w.end + i0 / 16000) for s in segs for w in s.words]

A = [norm(w) for w, _ in script]; B = [norm(w) for w, _, _ in heard]
times = [None] * len(script)
for blk in difflib.SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks():
    for k in range(blk.size):
        i, j = blk.a + k, blk.b + k
        a, b, _ = cues[script[i][1]]
        if a - 0.4 <= heard[j][1] <= b + 0.4: times[i] = [heard[j][1], heard[j][2]]

# fill the gaps inside each subtitle, by letters, between the known neighbours
matched = sum(t is not None for t in times)
for ci, (ca, cb, _) in enumerate(cues):
    idx = [i for i, (_, c) in enumerate(script) if c == ci]
    k = 0
    while k < len(idx):
        if times[idx[k]] is not None: k += 1; continue
        e = k
        while e < len(idx) and times[idx[e]] is None: e += 1
        lo = times[idx[k - 1]][1] if k > 0 else ca
        hi = times[idx[e]][0] if e < len(idx) else cb
        run = idx[k:e]; wts = [len(norm(script[i][0])) + 1 for i in run]; tot = sum(wts); acc = 0
        for i, wt in zip(run, wts):
            s0 = lo + (hi - lo) * acc / tot; acc += wt
            times[i] = [s0, lo + (hi - lo) * acc / tot]
        k = e
    for i in idx:  # inside its subtitle, in order
        times[i][0] = min(max(times[i][0], ca), cb); times[i][1] = min(max(times[i][1], times[i][0] + 0.05), cb + 0.3)

out = [{"word": w, "start": round(t[0], 3), "end": round(t[1], 3)} for (w, _), t in zip(script, times)]
json.dump(out, open(f"{d}/palavras.json", "w"), ensure_ascii=False, indent=0)
print(f"{len(script)} script words, {matched} timed by Whisper ({100 * matched // len(script)}%), {len(heard)} heard → {d}/palavras.json")
