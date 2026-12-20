"""DRAFT clock for EP05 while the real narration is not recorded: estimated cue times (2.6 words/s,
pauses 0.35 s, longer before punchlines), a silent narracao.mp3, narracao.srt and palavras.json.
Replaced by the real files (Lovable narration + wordalign) before any preview is judged."""
import json, os, re, subprocess
here = os.path.dirname(os.path.abspath(__file__))
lines = [l.strip() for l in open(os.path.join(here, "falas.txt"), encoding="utf-8") if l.strip()]
t, srt, words = 0.1, [], []
ts = lambda x: "%02d:%02d:%02d,%03d" % (x // 3600, x % 3600 // 60, int(x % 60), round((x % 1) * 1000) % 1000)
for i, l in enumerate(lines, 1):
    text = re.sub(r"^—\s*", "", l)
    ws = text.split()
    d = max(0.9, len(ws) / 2.6 + (0.4 if text.isupper() else 0))
    for j, w in enumerate(ws):
        words.append({"word": w, "start": round(t + d * j / len(ws), 3), "end": round(t + d * (j + 1) / len(ws), 3)})
    srt.append("%d\n%s --> %s\n%s\n" % (i, ts(t), ts(t + d), text))
    t += d + (0.7 if i in (11, 17, 32, 33, 37, 50) else 0.35)
open(os.path.join(here, "narracao.srt"), "w").write("\n".join(srt))
json.dump(words, open(os.path.join(here, "palavras.json"), "w"), ensure_ascii=False, indent=0)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "%.2f" % (t + 0.5), "-q:a", "9", os.path.join(here, "narracao.mp3")], check=True)
print("draft clock: %.1f s" % t)
