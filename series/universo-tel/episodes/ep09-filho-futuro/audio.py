# Assemble narracao.mp3 + narracao.srt from falas/NN.mp3 (real takes) or silent estimates (len/15 c/s).
import os, subprocess, json
from lines import L, TAIL, ORDER, GAP0
def dur(f): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f]).decode())
parts, srt, t, real = [], [], 0.0, 0
def ts(x): h=int(x//3600); m=int(x%3600//60); s=x%60; return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s%1)*1000))%1000:03d}"
os.makedirs("tmp_a", exist_ok=True)
TSF="timestamps2.json" if os.path.exists("timestamps2.json") else "timestamps.json"
TS=json.load(open(TSF))["lines"] if os.path.exists(TSF) else None
WORDS=[]
for k,i in enumerate(ORDER,1):
    sp,txt,gap=L[i-1]; gap=GAP0 if k==1 else gap
    f=f"falas2/{i:02d}.mp3" if os.path.exists(f"falas2/{i:02d}.mp3") else f"falas/{i:02d}.mp3"
    if os.path.exists(f):
        w=f"tmp_a/r{i:02d}.wav"; subprocess.run(["ffmpeg","-loglevel","error","-y","-i",f,"-ar","44100","-ac","1",w],check=True); f=w; d=dur(f); real+=1
    else:
        d=max(0.6,len(txt)/15); f=f"tmp_a/s{i:02d}.wav"; subprocess.run(["ffmpeg","-loglevel","error","-y","-f","lavfi","-i","anullsrc=r=44100:cl=mono","-t",f"{d:.3f}",f])
    g=f"tmp_a/g{i:02d}.wav"; subprocess.run(["ffmpeg","-loglevel","error","-y","-f","lavfi","-i","anullsrc=r=44100:cl=mono","-t",f"{gap:.3f}",g])
    parts+= [g,f]; t+=gap
    if TS and i<=len(TS):
        for x in TS[i-1]["words"]: WORDS.append({"word":x["word"],"start":round(t+x["start"],3),"end":round(t+x["end"],3)})
    srt.append(f"{k}\n{ts(t)} --> {ts(t+d)}\n{txt}\n"); t+=d
g="tmp_a/tail.wav"; subprocess.run(["ffmpeg","-loglevel","error","-y","-f","lavfi","-i","anullsrc=r=44100:cl=mono","-t",str(TAIL),g]); parts.append(g)
open("tmp_a/list.txt","w").write("".join(f"file '{os.path.abspath(p)}'\n" for p in parts))
subprocess.run(["ffmpeg","-loglevel","error","-y","-f","concat","-safe","0","-i","tmp_a/list.txt","-af","aresample=44100,aformat=channel_layouts=mono","-c:a","libmp3lame","-q:a","3","narracao.mp3"],check=True)
open("narracao.srt","w").write("\n".join(srt)); 
if WORDS and real==len(L): json.dump(WORDS,open("palavras.json","w"),ensure_ascii=False,indent=0)
elif os.path.exists("palavras.json"): os.remove("palavras.json")
print(f"{real}/{len(L)} real takes, total {t+TAIL:.1f}s")
