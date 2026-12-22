#!/usr/bin/env python3
"""Pipeline completo: arte -> validacao -> render/debug/matte -> analise -> MP4.
Sai com codigo 1 se qualquer verificacao falhar. --selftest injeta defeitos e exige que sejam pegos."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here); os.chdir(root); os.makedirs("out", exist_ok=True); sys.path.insert(0, here)
from analyze import analyze, show
from frames import render

def validate(out, sabotage=""):
    p = subprocess.run(["tools/run.sh", "--mode=validate", f"--out={out}"] + ([f"--sabotage={sabotage}"] if sabotage else []), capture_output=True, text=True)
    if "ERROR" in p.stdout + p.stderr or not os.path.exists(out): sys.exit(p.stdout + p.stderr)

def encode(raw, mp4):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1920x1080", "-r", "30", "-i", raw,
        "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-crf", "15", "-preset", "medium", "-pix_fmt", "yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", mp4], check=True)

def main():
    subprocess.run([sys.executable, "tools/make_art.py"], check=True)
    with ThreadPoolExecutor() as ex:   # validador ocupa 1 nucleo, matte 3
        for j in [ex.submit(validate, "out/metrics.json"), ex.submit(render, "matte", "out/matte.raw", list(range(301)), 3)]: j.result()
    render("render", "out/final.raw"); render("debug", "out/debug.raw")
    with ThreadPoolExecutor() as ex:
        list(ex.map(encode, ["out/final.raw", "out/debug.raw"], ["out/teste_final.mp4", "out/teste_debug.mp4"]))
    rows = analyze("out/metrics.json", "out/matte.raw", "out/final.raw", "out/debug.raw")
    json.dump(rows, open("out/checks.json", "w"), ensure_ascii=False, indent=1)
    return show(rows)

def selftest():
    fr = [0, 1, 2, 3, 60, 150, 151, 242, 243]; good = True
    def one(kind):
        m, raw = f"out/st_{kind}.json", f"out/st_{kind}.raw"
        validate(m, kind)
        mode = "render" if kind == "bones" else "matte"
        render(mode, raw, fr, 1, kind)
        rows = analyze(m, raw if mode == "matte" else None, raw if mode == "render" else None, None, fr, 1)
        os.remove(raw); os.remove(m)
        return kind, [r[0] for r in rows if not r[3]]
    expect = {"slide": "Deslize", "detach": "pecas desconectadas", "no_eyes": "olho ausente", "kink": "Triangulos", "bones": "depuracao"}
    with ThreadPoolExecutor(3) as ex:
        for kind, bad in ex.map(one, expect):
            ok = any(expect[kind] in b for b in bad); good &= ok
            print("OK   " if ok else "FALHA", f"defeito '{kind}' ->", bad or "nao detectado")
    return good

sys.exit(0 if (selftest() if "--selftest" in sys.argv else main()) else 1)
