#!/usr/bin/env python3
"""Renderiza quadros em processos paralelos e junta na ordem (pose e' funcao pura do tempo).
frames.py --mode=render --out=out/x.raw [--frames=0,3] [--jobs=4] [--sabotage=...]"""
import argparse, os, subprocess, sys
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
def render(mode, out, frames=None, jobs=4, sabotage=""):
    frames = list(range(300)) if frames is None else frames
    jobs = min(jobs, len(frames)); size = -(-len(frames) // jobs)
    parts = [frames[i:i+size] for i in range(0, len(frames), size)]
    out = os.path.abspath(out); procs = []
    for i, p in enumerate(parts):
        cmd = [os.path.join(root, "tools/run.sh"), f"--mode={mode}", f"--out={out}.{i}", "--frames=" + ",".join(map(str, p))]
        if sabotage: cmd.append(f"--sabotage={sabotage}")
        env = dict(os.environ, LP_NUM_THREADS="1")
        procs.append(subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, env=env))
    logs = [p.communicate()[0] for p in procs]
    with open(out, "wb") as f:
        for i, p in enumerate(parts):
            part = f"{out}.{i}"
            if "ERROR" in logs[i] or not os.path.exists(part) or os.path.getsize(part) != len(p) * 1920 * 1080 * 3:
                sys.exit(f"falha na parte {i}:\n" + logs[i][-3000:])
            with open(part, "rb") as g:
                while b := g.read(1 << 24): f.write(b)
            os.remove(part)
if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("--mode", default="render"); a.add_argument("--out", required=True)
    a.add_argument("--frames"); a.add_argument("--jobs", type=int, default=4); a.add_argument("--sabotage", default="")
    a = a.parse_args(); render(a.mode, a.out, [int(x) for x in a.frames.split(",")] if a.frames else None, a.jobs, a.sabotage)
