"""Lê roteiros/caixa_falas.txt e os áudios de public/caixa (<código>.mp3 ou .wav) e escreve
story/caixa.vozes.json (código, voz, texto, duração e o tempo de cada palavra).
Alinhamento próprio (sem reconhecimento de fala): acha os trechos com voz (silencedetect), distribui as
palavras pelo tempo de voz em proporção às letras e encaixa o fim de cada frase (. ? ! :) no silêncio
mais próximo. Fala sem áudio: duração ESTIMADA (2,6 palavras/s + 0,4 s), real=false.
   python3 engine/vozes_danca.py"""
import json, os, re, subprocess
APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROJ = os.environ.get("PROJ", "caixa")

def voiced(aud, dur):
    log = subprocess.run(["ffmpeg", "-v", "info", "-i", aud, "-af", "silencedetect=n=-35dB:d=0.1", "-f", "null", "-"], capture_output=True, text=True).stderr
    ss = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
    se = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    sil = list(zip(ss, se + [dur] * (len(ss) - len(se))))
    segs, t = [], 0.0
    for a, b in sil:
        if a > t + 0.02: segs.append([t, a])
        t = b
    if t < dur - 0.02: segs.append([t, dur])
    segs = [s for s in segs if s[1] - s[0] > 0.12] or segs
    return segs, sil

def spread(words, segs, out, i0):
    """Distribui as palavras words (índices a partir de i0) pelos trechos de voz segs, em proporção às letras."""
    total = sum(b - a for a, b in segs) or 1e-6
    wgt = [len(re.sub(r"\W", "", w)) + 1.5 for w in words]
    W = sum(wgt)
    def at(v):
        for a, b in segs:
            if v <= b - a + 1e-9: return a + v
            v -= b - a
        return segs[-1][1]
    acc = 0.0
    for k, g in enumerate(wgt):
        s = at(acc / W * total); acc += g; e = at(acc / W * total)
        out[i0 + k] = [round(s, 3), round(e, 3)]

def align(txt, aud, dur):
    words = txt.split()
    segs, sil = voiced(aud, dur)
    out = [None] * len(words)
    breaks = [i for i, w in enumerate(words[:-1]) if re.search(r"([.?!:…]|\.\.\.)$", w)]
    v0, v1 = segs[0][0], segs[-1][1]
    inner = [p for p in sil if p[0] > v0 + 0.05 and p[1] < v1 - 0.05]
    if breaks and len(inner) >= len(breaks):
        # cada fim de frase vai para o silêncio que melhor junta tamanho e proximidade do ponto esperado
        guess = [None] * len(words)
        spread(words, segs, guess, 0)
        cuts, after = [], -1.0
        for n, bi in enumerate(breaks):
            exp = guess[bi][1]
            cand = [p for p in inner if p[0] > after and len([q for q in inner if q[0] > p[0]]) >= len(breaks) - n - 1]
            best = max(cand, key=lambda p: (p[1] - p[0]) - 0.5 * abs(p[0] - exp))
            cuts.append(best); after = best[0]
        bounds = [0.0] + [c for p in cuts for c in p] + [dur]
        starts = [0] + [b + 1 for b in breaks]
        ends = breaks + [len(words) - 1]
        for j, (i0, i1) in enumerate(zip(starts, ends)):
            lo, hi = bounds[2 * j], bounds[2 * j + 1]
            part = [[max(a, lo), min(b, hi)] for a, b in segs if min(b, hi) - max(a, lo) > 0.01] or [[lo, hi]]
            spread(words[i0:i1 + 1], part, out, i0)
    else:
        spread(words, segs, out, 0)
    return out

out = []
for ln in open(os.path.join(APP, f"roteiros/{PROJ}_falas.txt"), encoding="utf-8"):
    if not ln.strip(): continue
    code, voz, _dir, txt = [x.strip() for x in ln.split("|", 3)]
    aud = next((p for p in (os.path.join(APP, f"public/{PROJ}", code + e) for e in (".mp3", ".wav")) if os.path.exists(p)), None)
    if aud:
        d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", aud]))
        out.append({"code": code, "voz": voz, "text": txt, "dur": round(d, 3), "real": True, "words": align(txt, aud, d)})
    else:
        out.append({"code": code, "voz": voz, "text": txt, "dur": round(len(txt.split()) / 2.6 + 0.4, 2), "real": False})
json.dump(out, open(os.path.join(APP, f"story/{PROJ}.vozes.json"), "w"), ensure_ascii=False, indent=0)
print(len(out), "falas;", sum(o["real"] for o in out), "com áudio;", round(sum(o["dur"] for o in out), 1), "s de voz")
