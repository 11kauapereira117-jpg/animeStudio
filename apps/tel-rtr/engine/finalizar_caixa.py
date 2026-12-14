#!/usr/bin/env python3
"""Vídeo final do caixa: out/caixa/png/f%05d.png + vozes.wav + mix_trilha_efeitos.wav → out/caixa/final_pt.mp4
(1080×1920, 30 fps, H.264 CRF 16, grão de filme leve + vinheta, voz por cima da trilha com sidechain, -14 LUFS).
   python3 engine/finalizar_caixa.py"""
import os, subprocess
APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROJ = os.environ.get("PROJ", "caixa")
D = os.path.join(APP, f"out/{PROJ}")
VF = "noise=alls=3:allf=t,vignette=angle=0.55,format=yuv420p"
AF = ("[2:a]asplit=2[v1][v2];[1:a][v1]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=350[m];"
      "[m]volume=0.8[mm];[v2]volume=1.6[vv];[mm][vv]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", os.path.join(D, "png/f%05d.png"),
                "-i", os.path.join(D, "mix_trilha_efeitos.wav"), "-i", os.path.join(D, "vozes.wav"),
                "-filter_complex", f"[0:v]{VF}[v];{AF}", "-map", "[v]", "-map", "[a]", "-shortest",
                "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", "14M", "-bufsize", "28M", "-profile:v", "high", "-r", "30", "-g", "60",
                "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", os.path.join(D, "final_pt.mp4")], check=True)
print("pronto:", os.path.join(D, "final_pt.mp4"))
