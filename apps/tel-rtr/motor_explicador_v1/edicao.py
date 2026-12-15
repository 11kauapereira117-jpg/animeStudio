"""Edição automática: narração → linha do tempo de palavras → legendas (ASS) → vídeo final.

Legenda: até 3 palavras por grupo, branca com contorno preto, palavras-chave em amarelo.
O vídeo é montado com ffmpeg: PNGs (720p) → escala 1080×1920 → legenda queimada → áudio.
"""
import json, os, re, subprocess

def carregar_narracao(vozes_json, ordem, tempo=1.0, folga=0.15, inicio=0.2):
    """Lê o vozes.json (palavras com tempo) e encadeia as falas em `ordem`. `tempo` > 1 acelera (atempo)."""
    V = {v["code"]: v for v in json.load(open(vozes_json))}
    falas, palavras, t = [], [], inicio
    for code in ordem:
        v = V[code]; dur = v["dur"] / tempo
        ws = v["text"].split()
        for w, (a, b) in zip(ws, v["words"]):
            palavras.append({"w": w, "a": t + a / tempo, "b": t + b / tempo, "fala": code})
        falas.append({"code": code, "a": t, "dur": dur})
        t += dur + folga
    return falas, palavras, t

def grupos(palavras, maximo=3):
    """Quebra em grupos de até `maximo` palavras; pontuação fecha o grupo."""
    out, cur = [], []
    for p in palavras:
        cur.append(p)
        if len(cur) >= maximo or re.search(r"[.,!?…]$", p["w"]) or p["w"].endswith("..."):
            out.append(cur); cur = []
    if cur: out.append(cur)
    return out

def _ts(s):
    h = int(s // 3600); m = int(s % 3600 // 60); sec = s % 60
    return f"{h}:{m:02d}:{sec:05.2f}"

def legenda_ass(palavras, destaques, caminho, fonte="Anton", tam=92, margem_baixo=470):
    gs = grupos(palavras)
    linhas = []
    for i, g in enumerate(gs):
        a = g[0]["a"]; b = gs[i + 1][0]["a"] if i + 1 < len(gs) else g[-1]["b"] + 0.4
        b = min(b, g[-1]["b"] + 0.6)
        txt = []
        for p in g:
            w = p["w"].upper().rstrip(".,!?…")
            chave = re.sub(r"[^\wÀ-ú]", "", p["w"].lower()) in destaques
            txt.append(r"{\c&H00D7FF&}" + w + r"{\c&HFFFFFF&}" if chave else w)
        # pop: entra 115% e assenta em 100%
        linhas.append(f"Dialogue: 0,{_ts(a)},{_ts(b)},L,,0,0,0,,{{\\fscx115\\fscy115\\t(0,90,\\fscx100\\fscy100)}}" + " ".join(txt))
    cab = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: L,{fonte},{tam},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,2,0,1,7,3,2,60,60,{margem_baixo},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    open(caminho, "w").write(cab + "\n".join(linhas) + "\n")

def audio_narracao(falas, pasta_mp3, caminho, dur, tempo=1.0, trilha=None):
    """Mistura as falas nos tempos certos (atempo aplicado), com trilha opcional baixa por baixo."""
    ins, fil = [], []
    for i, f in enumerate(falas):
        ins += ["-i", os.path.join(pasta_mp3, f"{f['code']}.mp3")]
        ms = int(f["a"] * 1000)
        fil.append(f"[{i}]atempo={tempo},adelay={ms}|{ms}[v{i}]")
    n = len(falas)
    mix = "".join(f"[v{i}]" for i in range(n))
    extra = ""
    if trilha:
        ins += ["-i", trilha]; fil.append(f"[{n}]volume=0.16,atrim=0:{dur}[tr]"); mix += "[tr]"; n += 1
    fil.append(f"{mix}amix=inputs={n}:normalize=0,apad,atrim=0:{dur},loudnorm=I=-15:TP=-1.5[out]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(fil), "-map", "[out]", "-ar", "48000", caminho], check=True)

def montar(pasta_png, ass, audio, saida, fps=30):
    fontes = "/root/.fonts"
    vf = f"scale=1080:1920:flags=lanczos,unsharp=5:5:0.4,ass={ass}:fontsdir={fontes}"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(fps), "-i", os.path.join(pasta_png, "f%05d.png"), "-i", audio,
                    "-vf", vf, "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                    "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", saida], check=True)
