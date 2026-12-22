"""Narração do roteiro (Kokoro local, grátis): uma frase por vez, para cada plano se prender à frase certa.
uso: python narra.py <pasta kokoro> <roteiro.txt> <pasta de saida>  -> voz.wav + frases.json"""
import json, re, sys, numpy as np, soundfile as sf
from multiprocessing import Pool
M, TXT, OUT = sys.argv[1:4]; SR = 24000
VEL = [.94, .96, .96, .97, .95, .96, .93, .88, .94, .95]
t = open(TXT, encoding="utf8").read(); t = t[t.index("Prólogo (0:00 a 1:00)"):t.index("4. Imagens, câmera e efeitos")]
caps, frases = [], []
for l in (x.strip() for x in t.split("\n")):
    if not l: continue
    if re.search(r"\(\d+:\d+ a \d+:\d+\)$", l): caps.append(re.sub(r"\s*\(.*", "", l)); continue
    ps = [p.strip() for p in re.findall(r"[^.!?]+[.!?]+", l)]
    # cola frases de 1 ou 2 palavras na vizinha, para a entonação não quebrar
    js = []
    for p in ps:
        if js and (len(p.split()) <= 2 or len(js[-1].split()) <= 2): js[-1] += " " + p
        else: js.append(p)
    for i, p in enumerate(js): frases.append(dict(c=len(caps) - 1, t=p, fim=i == len(js) - 1))
def fala(fr):
    global K
    if "K" not in globals():
        import onnxruntime as o; from kokoro_onnx import Kokoro
        so = o.SessionOptions(); so.intra_op_num_threads = 1
        K = Kokoro.from_session(o.InferenceSession(f"{M}/kokoro-v1.0.onnx", so, providers=["CPUExecutionProvider"]), f"{M}/voices-v1.0.bin")
    a, _ = K.create(fr["t"], voice="pm_alex", speed=VEL[fr["c"]] * .91, lang="pt-br")
    nz = np.where(np.abs(a) > .008)[0]; a = a[max(0, nz[0] - 300):nz[-1] + 1400].copy(); n = 240
    a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n)
    return a / np.sqrt((a[np.abs(a) > .02] ** 2).mean()) * .13
if __name__ == "__main__":
    with Pool(4) as p: au = p.map(fala, frases, chunksize=2)
    T, parts = 1.6, [np.zeros(int(1.6 * SR), np.float32)]
    for i, (fr, a) in enumerate(zip(frases, au)):
        prox = frases[i + 1] if i + 1 < len(frases) else None
        g = 4.0 if not prox else 2.7 if prox["c"] != fr["c"] else (.98 if fr["fim"] else .46) + (.35 if fr["c"] == 7 else 0)
        fr["s"] = round(T, 3); fr["e"] = round(T + len(a) / SR, 3); T += len(a) / SR + g
        parts += [a.astype(np.float32), np.zeros(int(g * SR), np.float32)]
    v = np.concatenate(parts); v = np.tanh(v * 1.25) / np.tanh(1.25) * .9
    sf.write(f"{OUT}/voz.wav", v, SR); json.dump(dict(caps=caps, dur=round(len(v) / SR, 3), frases=[{k: f[k] for k in "ctse"} for f in frases]), open(f"{OUT}/frases.json", "w"), ensure_ascii=False, indent=0)
    print(len(frases), "frases", round(len(v) / SR / 60, 2), "min")
