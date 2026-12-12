"""Lê roteiros/cidade7dias_ep1_falas.txt e os mp3 de public/cidade7 e escreve story/cidade7.vozes.json
(código, voz, texto, duração). Fala sem mp3 ainda: duração estimada (2,3 palavras/s), real=false.
   python3 engine/vozes_cidade7.py"""
import json, os, subprocess
APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = []
for ln in open(os.path.join(APP, "roteiros/cidade7dias_ep1_falas.txt"), encoding="utf-8"):
    if not ln.strip(): continue
    code, voz, _dir, txt = [x.strip() for x in ln.split("|", 3)]
    mp3 = os.path.join(APP, "public/cidade7", code + ".mp3")
    if os.path.exists(mp3):
        d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]))
        real = True
    else:
        d, real = round(len(txt.split()) / 2.3 + 0.6, 2), False
    out.append({"code": code, "voz": voz.split()[0], "text": txt, "dur": round(d, 3), "real": real})
json.dump(out, open(os.path.join(APP, "story/cidade7.vozes.json"), "w"), ensure_ascii=False, indent=0)
print(len(out), "falas;", sum(o["real"] for o in out), "com áudio;", round(sum(o["dur"] for o in out), 1), "s de voz")
