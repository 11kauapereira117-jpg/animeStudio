#!/usr/bin/env python3
"""
Vídeo final de um episódio: vídeo limpo + narração + trilha/efeitos (com ducking sob a voz) + legendas.
Exporta a ~12 Mbps (H.264 High, 30 fps) para o TikTok não acusar qualidade baixa. O volume vai a -14 LUFS (medido e corrigido com ganho e limitador, pico ≤ -1 dBTP aprox.).

  python3 engine/mixar_final.py <limpo.mp4> <narracao.(wav|mp3)> <mix_trilha_efeitos.wav> <legendas.ass|-> <saida.mp4>
  (legendas "-": sem legenda queimada — vídeo longo do YouTube, que usa as legendas da plataforma)
"""
import json
import re
import subprocess
import sys

video, narr, bed, ass, out = sys.argv[1:6]
TARGET = -14.0
graph = ("[1:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[v1][v2];"
         "[2:a]aresample=48000[bed];[bed][v1]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[duck];"
         "[duck][v2]amix=inputs=2:normalize=0:duration=first")


def measure(extra: str) -> float:
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", video, "-i", narr, "-i", bed, "-filter_complex", graph + extra + ",ebur128", "-f", "null", "-"],
                       capture_output=True, text=True)
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)
    return float(m[-1])


lufs = measure("")
gain = TARGET - lufs + 0.55
final = graph + f",volume={gain:.2f}dB,alimiter=limit=0.84:attack=2:release=50:level=false[a]"
assf = ass.replace(":", r"\:")
subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", video, "-i", narr, "-i", bed, "-filter_complex", final + (f";[0:v]ass={assf}[v]" if ass != "-" else ";[0:v]null[v]"),
                "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-tune", "animation", "-profile:v", "high", "-level", "4.2", "-b:v", "12M", "-maxrate", "16M", "-bufsize", "24M", "-r", "30", "-g", "60", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k",
                "-movflags", "+faststart", "-shortest", out], check=True)
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
print(json.dumps({"saida": out, "antes_LUFS": lufs, "ganho_dB": round(gain, 2),
                  "final_LUFS": float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)[-1]),
                  "pico_dBFS": float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r.stderr)[-1])}))
