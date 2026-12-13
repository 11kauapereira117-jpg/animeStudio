#!/usr/bin/env python3
"""Corta o "Nessa cidade, todo mundo dança" em episódios curtos para o TikTok.

Cada episódio = gancho (o momento mais forte do episódio, sem voz, logo no 1º quadro)
+ um trecho do vídeo final (com narração e legendas) + cartela "PARTE N" no fim.
Texto grande de gancho no alto da tela desde o primeiro quadro.

Precisa de out/danca/limpo.mp4, final_pt.mp4 e mix_trilha_efeitos.wav
(gerados por engine/finalizar_danca.py).

Uso: python3 engine/episodio_danca.py 1
"""
import subprocess
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "out" / "danca"

# gancho: [início, fim] no vídeo limpo; trecho: [início, fim] no final; textos
EPISODIOS = {
    1: {
        "gancho": (9.37, 10.55),
        "trecho": (0.0, 15.4),
        "titulo": ["SE PARAR DE DANÇAR…", "ELE TE COME"],
        "fim": "PARTE 2 →",
    },
    # seu Zé e a praça comida → a vó e a quinta dança → a vó morre → "quem tá dançando? Ninguém."
    2: {
        "gancho": (65.0, 66.3),
        "trecho": (30.476, 62.636),
        "titulo": ["A VÓ SABIA COMO PARAR ELE…", "MAS MORREU"],
        "fim": "PARTE 3 →",
    },
}

ACAB = "unsharp=5:5:0.55:5:5:0.0,noise=c0s=6:c0f=t+u:c1s=0:c2s=0,vignette=angle=PI/5:mode=forward,eq=saturation=1.06"


def ts(s: float) -> str:
    h, r = divmod(s, 3600)
    m, r = divmod(r, 60)
    return f"{int(h)}:{int(m):02d}:{r:05.2f}"


def ass(ep: dict, dur: float, g: float) -> str:
    t1, t2 = ep["titulo"]
    fim = ep["fim"]
    # tamanho que cabe em 980 px (Inter Black: ~0,66 em por letra maiúscula)
    cabe = lambda txt, mx: min(mx, int(980 / (0.66 * max(1, len(txt)))))
    st = (f"Style: T1,Inter Black,{cabe(t1, 92)},&H00FFFFFF,&H00FFFFFF,&H00140A0A,&H90000000,0,0,0,0,100,100,1,0,1,9,4,8,50,50,170,1\n"
          f"Style: T2,Inter Black,{cabe(t2, 150)},&H002ED8FF,&H00FFFFFF,&H00100808,&H90000000,0,0,0,0,100,100,1,0,1,12,5,8,50,50,290,1\n"
          f"Style: F,Inter Black,{cabe(fim, 150)},&H002ED8FF,&H00FFFFFF,&H00100808,&H90000000,0,0,0,0,100,100,1,0,1,12,5,8,50,50,330,1\n")
    fim_t = dur - 1.6
    ev = [
        # título: entra num estalo (escala 130% -> 100%) e fica até o bicho aparecer inteiro
        f"Dialogue: 2,{ts(0)},{ts(g + 2.4)},T1,,0,0,0,,{{\\fscx112\\fscy112\\t(0,120,\\fscx100\\fscy100)}}{t1}",
        f"Dialogue: 2,{ts(0.25)},{ts(g + 2.4)},T2,,0,0,0,,{{\\fscx150\\fscy150\\t(0,140,\\fscx100\\fscy100)}}{t2}",
        f"Dialogue: 3,{ts(fim_t)},{ts(dur)},F,,0,0,0,,{{\\fscx160\\fscy160\\t(0,160,\\fscx100\\fscy100)}}{fim}",
    ]
    return ("[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n"
            "[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n"
            + st + "\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n" + "\n".join(ev) + "\n")


def main():
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    ep = EPISODIOS[n]
    g0, g1 = ep["gancho"]
    a, b = ep["trecho"]
    g = g1 - g0
    dur = g + (b - a)
    (OUT / f"ep{n}.ass").write_text(ass(ep, dur, g))
    fc = (
        # gancho: vídeo limpo com o mesmo acabamento, leve zoom pra dentro; som só trilha/efeitos, com pancada
        f"[0:v]trim={g0}:{g1},setpts=PTS-STARTPTS,scale=1188:2112,crop=1080:1920:'(iw-1080)/2':'(ih-1920)/2',{ACAB},format=yuv420p,fps=30[gv];"
        f"[1:a]atrim={g0}:{g1},asetpts=PTS-STARTPTS,volume=1.4,afade=t=out:st={g - 0.08:.2f}:d=0.08[ga];"
        f"[2:v]trim={a}:{b},setpts=PTS-STARTPTS,fps=30,format=yuv420p[cv];"
        f"[2:a]atrim={a}:{b},asetpts=PTS-STARTPTS[ca];"
        f"[gv][ga][cv][ca]concat=n=2:v=1:a=1[v0][a0];"
        f"[v0]ass=ep{n}.ass,format=yuv420p[v];[a0]alimiter=limit=0.94[a]"
    )
    out = f"tiktok_ep{n}.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "limpo.mp4", "-i", "mix_trilha_efeitos.wav", "-i", "final_pt.mp4",
                    "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
                    "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-tune", "animation",
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], cwd=OUT, check=True)
    print(f"ok: {OUT / out} ({dur:.2f} s)")


main()
