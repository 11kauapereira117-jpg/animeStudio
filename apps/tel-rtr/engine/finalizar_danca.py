#!/usr/bin/env python3
"""
Finalização de "Nessa cidade, todo mundo dança" num comando só (roteiros/motor_melhorias.md, passo 1).

  python3 engine/finalizar_danca.py            # build → som → legendas → render sem perda → acabamento
  python3 engine/finalizar_danca.py --so-mux   # só refaz o acabamento a partir do render que já existe

O Remotion renderiza em H.264 CRF 1 / yuv444p (praticamente sem perda); o ffmpeg codifica UMA vez só:
  - unsharp leve: devolve a borda do traço do SVG sem criar halo;
  - grão só na luminância (não "chia" cor nos céus e na névoa), animado;
  - vinheta suave e +6 % de saturação;
  - legendas .ass;
  - H.264 CRF 17, preset slow, tune animation, aq-mode 3 (guarda degradês lisos, que o TikTok depois recomprime).
"""
import subprocess
import sys
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
OUT = APP / "out" / "danca"
LIMPO = OUT / "limpo.mp4"
FINAL = OUT / "final_pt.mp4"

VF = ",".join([
    "unsharp=5:5:0.55:5:5:0.0",
    "noise=c0s=6:c0f=t+u:c1s=0:c2s=0",
    "vignette=angle=PI/5:mode=forward",
    "eq=saturation=1.06",
    "ass=legendas.ass",
    "format=yuv420p",
])


def run(cmd, **kw):
    print("→", " ".join(str(c) for c in cmd[:6]), "…")
    subprocess.run(cmd, check=True, **kw)


def main():
    so_mux = "--so-mux" in sys.argv
    if not so_mux:
        run(["npx", "tsx", "engine/build_danca.ts"], cwd=APP)
        run(["python3", "engine/som_danca.py", "out/danca/timeline.json"], cwd=APP)
        run(["python3", "engine/legendas_danca.py", "out/danca/timeline.json"], cwd=APP)
        run(["npx", "remotion", "render", "TelDanca", str(LIMPO), "--muted", "--codec=h264", "--crf=1", "--pixel-format=yuv444p",
             "--timeout=240000", "--concurrency=4", "--log=error"], cwd=APP,
            env={**__import__("os").environ, "REMOTION_BROWSER": "/opt/pw-browsers/chromium_headless_shell"})
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", LIMPO.name, "-i", "mix_trilha_efeitos.wav", "-i", "vozes.wav", "-vf", VF,
         # narração por cima da trilha: a música abaixa sozinha quando alguém fala (sidechain)
         "-filter_complex", "[2:a]asplit=2[v1][v2];[1:a][v1]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[m];"
         "[m]volume=0.75[mm];[v2]volume=1.5[vv];[mm][vv]amix=inputs=2:normalize=0,alimiter=limit=0.94[a]",
         "-map", "0:v", "-map", "[a]",
         "-c:v", "libx264", "-crf", "17", "-preset", "slow", "-tune", "animation", "-x264-params", "aq-mode=3:deblock=-1,-1",
         "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", FINAL.name], cwd=OUT)
    dur = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(FINAL)]).decode().strip()
    print(f"ok: {FINAL} ({float(dur):.2f} s, {FINAL.stat().st_size / 1e6:.1f} MB)")


main()
