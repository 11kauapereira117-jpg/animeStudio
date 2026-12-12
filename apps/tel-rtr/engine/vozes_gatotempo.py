"""Lê roteiros/gatotempo_falas.txt e os áudios de public/gatotempo (<código>.mp3 ou .wav) e escreve
story/gatotempo.vozes.json (código, voz, texto, duração). Fala sem áudio ainda: duração ESTIMADA
(2,2 palavras/s + 0,5 s), real=false — o vídeo é montado com ela e refeito quando o áudio chegar.
   python3 engine/vozes_gatotempo.py"""
import json, os, subprocess
APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = []
for ln in open(os.path.join(APP, "roteiros/gatotempo_falas.txt"), encoding="utf-8"):
    if not ln.strip(): continue
    code, voz, _dir, txt = [x.strip() for x in ln.split("|", 3)]
    aud = next((p for p in (os.path.join(APP, "public/gatotempo", code + e) for e in (".mp3", ".wav")) if os.path.exists(p)), None)
    if aud:
        d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", aud]))
        real = True
    else:
        d, real = round(len(txt.split()) / 2.2 + 0.5, 2), False
    out.append({"code": code, "voz": voz.replace("DONA ", ""), "text": txt, "dur": round(d, 3), "real": real})
json.dump(out, open(os.path.join(APP, "story/gatotempo.vozes.json"), "w"), ensure_ascii=False, indent=0)
print(len(out), "falas;", sum(o["real"] for o in out), "com áudio;", round(sum(o["dur"] for o in out), 1), "s de voz")
