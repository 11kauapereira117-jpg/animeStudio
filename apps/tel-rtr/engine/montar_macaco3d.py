"""Edição final do episódio 3D do macaco, no ritmo HOWCOME: faixa de título fixa no topo, legenda amarela de até
3 palavras com 'pop', números/rótulos grandes na tela e o áudio pronto (narração + efeitos + música) do mix antigo.

Uso (na pasta apps/tel-rtr):
  python3 engine/montar_macaco3d.py                       # usa out/macaco3d_ep/png (ou render/macaco3d_limpo.mp4)
  python3 engine/montar_macaco3d.py --ate 12              # prévia só dos primeiros 12 s
Saída: out/macaco3d_final.mp4 (1080×1920, 30 fps, H.264 + AAC)
"""
import json
import os
import re
import subprocess
import sys

args = sys.argv[1:]
AQUI = os.path.dirname(os.path.abspath(__file__))
FONTES = os.path.join(AQUI, "fonts")
TL = json.load(open("out/macaco/timeline.json" if os.path.exists("out/macaco/timeline.json") else "story/macaco.timeline.json"))
VZ = {v["code"]: v for v in json.load(open("story/macaco.vozes.json"))}
TXT = json.load(open(args[args.index("--textos") + 1] if "--textos" in args else "out/macaco3d_ep/textos.json"))
PNG = args[args.index("--png") + 1] if "--png" in args else "out/macaco3d_ep/png"
ATE = float(args[args.index("--ate") + 1]) if "--ate" in args else None
SAIDA = args[args.index("--saida") + 1] if "--saida" in args else "out/macaco3d_final.mp4"
TITULO = "COMO LEVANTAR\\N1 TONELADA SOZINHO?"
W, H = 1080, 1920


def ts(t):
    t = max(0.0, t)
    h = int(t // 3600)
    m = int(t % 3600 // 60)
    s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def chunks(code):
    """Agrupa as palavras faladas em blocos de até 3, quebrando em pontuação."""
    v = VZ[code]
    st = next(x["start"] for x in TL["voices"] if x["code"] == code)
    palavras = v["text"].split()
    ws = v["words"]
    out, cur = [], []
    for i, p in enumerate(palavras):
        a, b = ws[min(i, len(ws) - 1)]
        cur.append((p, st + a, st + b))
        fim = re.search(r"[.,!?…:]$", p) or p.endswith("...")
        if len(cur) == 3 or fim:
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return out


def limpa(p):
    return p.replace("...", "").rstrip(",.:") if not p.endswith("?") else p


ESTILOS = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Titulo,Anton,112,&H00000000,&H00000000,&H0000E5FF,&H0000E5FF,0,0,0,0,100,100,1,0,3,18,0,8,40,40,110,1
Style: Legenda,Poppins Black,130,&H0000F2FF,&H0000F2FF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,9,4,5,60,60,0,1
Style: Grande,Anton,210,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,2,0,1,12,6,5,40,40,0,1
Style: Rotulo,Poppins ExtraBold,92,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,7,3,5,20,20,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

POP = r"{\fscx70\fscy70\t(0,90,\fscx112\fscy112)\t(90,170,\fscx100\fscy100)}"
COR = {"grande": "", "buzina": r"{\c&H002020FF&}", "verde": r"{\c&H0050E040&}", "laranja": r"{\c&H00208CFF&}", "rotulo": ""}


def ass():
    ev = []
    fim = TL["video"]["duration"]
    # faixa de título: entra com pulo no gancho e fica o vídeo todo (como na referência)
    ev.append(f"Dialogue: 5,{ts(0)},{ts(fim)},Titulo,,0,0,0,,{{\\fad(0,250)}}{POP}{TITULO}")
    # legendas: até 3 palavras, amarelas com contorno preto, pulinho a cada bloco
    blocos = [bl for code in VZ for bl in chunks(code)]
    for i, bl in enumerate(blocos):
        a, b = bl[0][1], bl[-1][2] + 0.25
        if i + 1 < len(blocos):
            prox = blocos[i + 1][0][1]
            b = prox if prox - b < 0.3 else b  # cola no próximo se o vão é curto; nunca sobrepõe
            b = min(b, prox)
        texto = " ".join(limpa(p) for p, _, _ in bl).upper()
        if texto:
            ev.append(f"Dialogue: 3,{ts(a)},{ts(b)},Legenda,,0,0,0,,{{\\pos(540,1395)}}{POP}{texto}")
    # números e rótulos da explicação
    for t in TXT:
        est, txt = t["estilo"], t["texto"].replace("\n", "\\N")
        if est in ("grande", "buzina", "verde", "laranja") and t["pos"] is None:
            ev.append(f"Dialogue: 4,{ts(t['t0'])},{ts(t['t1'])},Grande,,0,0,0,,{{\\pos(540,560)}}{POP}{COR[est]}{txt}")
        else:
            x, y = t["pos"] if t["pos"] else (0.5, 0.42)
            x, y = min(max(x, 0.15), 0.85) * W, min(max(y, 0.2), 0.62) * H
            sty = "Grande" if est in ("buzina",) else "Rotulo"
            ev.append(f"Dialogue: 4,{ts(t['t0'])},{ts(t['t1'])},{sty},,0,0,0,,{{\\pos({x:.0f},{y:.0f})}}{POP}{COR.get(est, '')}{txt}")
    os.makedirs("out/macaco3d_ep", exist_ok=True)
    caminho = "out/macaco3d_ep/legendas.ass"
    open(caminho, "w").write(ESTILOS + "\n".join(ev) + "\n")
    return caminho


def preenche(pasta, n):
    """Render 'em dois': o quadro que faltou repete o anterior (estilo desenho animado)."""
    ult = None
    feitos = [int(x[1:5]) for x in os.listdir(pasta) if x.startswith("f") and x.endswith(".png")]
    n = min(n, max(feitos) if feitos else 0)  # nunca cria quadros além do último renderizado
    for f in range(1, n + 1):
        c = f"{pasta}/f{f:04d}.png"
        if os.path.exists(c):
            ult = c
        elif ult:
            os.link(ult, c)


def main():
    leg = ass()
    if "--pad5" in args:  # quadros do build_caixa: f00000.png, começa no 0
        video = ["-framerate", "30", "-start_number", "0", "-i", f"{PNG}/f%05d.png"]
    elif os.path.isdir(PNG):
        preenche(PNG, TL["video"]["frames"])
    if "--pad5" in args:
        pass
    elif os.path.isdir(PNG) and os.listdir(PNG):
        video = ["-framerate", "30", "-start_number", "1", "-i", f"{PNG}/f%04d.png"]
    else:
        video = ["-i", "render/macaco3d_limpo.mp4"]
    audio = ["-i", "out/macaco/final_pt.mp4"]
    vf = (f"scale={W}:{H}:flags=lanczos,"
          f"eq=saturation=1.12:contrast=1.04,"  # cor mais viva, como nos Shorts
          f"subtitles={leg}:fontsdir={FONTES}")
    cmd = ["ffmpeg", "-v", "error", "-y", *video, *audio, "-map", "0:v", "-map", "1:a",
           "-vf", vf, "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p",
           "-r", "30", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest"]
    if ATE:
        cmd += ["-t", str(ATE)]
    cmd.append(SAIDA)
    subprocess.run(cmd, check=True)
    print("ok", SAIDA)


if __name__ == "__main__":
    main()
