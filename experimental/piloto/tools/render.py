#!/usr/bin/env python3
"""render.py saida.raw [--ss 2] [--passo 1] [--planos A,B] : planos em paralelo, juntos na ordem."""
import argparse,os,subprocess,sys,json
from concurrent.futures import ThreadPoolExecutor
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
G=os.environ.get("GODOT") or R+"/../skeletal2d/.tools/Godot_v4.4.1-stable_linux.x86_64"
a=argparse.ArgumentParser(); a.add_argument("out"); a.add_argument("--ss",default="2"); a.add_argument("--passo",default="1"); a.add_argument("--planos",default="A,B,C,D,E,F,G,H,I,J,K,L,M"); a=a.parse_args()
if not os.path.exists(".godot/global_script_class_cache.cfg"): subprocess.run([G,"--headless","--path",".","--import"],capture_output=True)
def um(p):
    o=f"{a.out}.{p}"; r=subprocess.run(["xvfb-run","-a",G,"--path",".","--audio-driver","Dummy","--",f"--out={os.path.abspath(o)}",f"--planos={p}",f"--ss={a.ss}",f"--passo={a.passo}"],capture_output=True,text=True,env=dict(os.environ,LP_NUM_THREADS="1"),timeout=900)
    e=[l for l in (r.stdout+r.stderr).split("\n") if "ERROR" in l or "   at:" in l and "vsync" not in l.lower()]
    e=[l for l in e if "gl_manager" not in l]
    if e: print(p,len(e),"\n".join(list(dict.fromkeys(e))[:6]),flush=True)
    return o
with ThreadPoolExecutor(4) as x: L=list(x.map(um,a.planos.split(",")))
q={}
with open(a.out,"wb") as f:
    for o in L:
        with open(o,"rb") as g:
            while b:=g.read(1<<24): f.write(b)
        q.update(json.load(open(o+".json"))); os.remove(o); os.remove(o+".json")
json.dump(q,open(a.out+".json","w")); print(os.path.getsize(a.out)/(1080*1920*3),"quadros"); print("\n".join(f"{k} {v}" for k,v in q.items()))
