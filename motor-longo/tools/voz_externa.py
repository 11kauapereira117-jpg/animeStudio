"""Voz gravada fora (um áudio por capítulo) -> voz.wav + frases.json, com uma entrada por frase do roteiro.
uso: python voz_externa.py <pasta com 00.mp3..09.mp3> <roteiro.txt> <pasta de saida>"""
import difflib, json, re, subprocess, sys, unicodedata, numpy as np, soundfile as sf
from multiprocessing import Pool
IN, TXT, OUT = sys.argv[1:4]; SR = 24000
sys.argv = ["narra", "", TXT, OUT]; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from narra import caps, frases
pal = lambda t: re.findall(r"[a-z0-9]+", unicodedata.normalize("NFD", t.lower()).encode("ascii", "ignore").decode())
def audio(c, sr): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{IN}/{c:02d}.mp3", "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
def corta(c):
    from faster_whisper import WhisperModel
    a = audio(c, SR); fs = [f for f in frases if f["c"] == c]
    seg, _ = WhisperModel("small", compute_type="int8", cpu_threads=1).transcribe(audio(c, 16000), language="pt", word_timestamps=True, beam_size=1, initial_prompt="Curupira, Caipora, Boitatá, Iara, Saci, Anchieta.")
    W = [(p, w.start, w.end) for s in seg for w in s.words for p in pal(w.word)]
    R = [(p, i) for i, f in enumerate(fs) for p in pal(f["t"])]
    m = difflib.SequenceMatcher(None, [r[0] for r in R], [w[0] for w in W], autojunk=False).get_matching_blocks()
    par = [(b.a + k, b.b + k) for b in m for k in range(b.size)]; tr = np.interp(np.arange(len(R)), [p[0] for p in par], [(W[p[1]][1] + W[p[1]][2]) / 2 for p in par])
    n = SR // 100; e = np.sqrt(np.convolve(a ** 2, np.ones(n * 2) / (n * 2), "same")[::n]); lim = max(.004, np.percentile(e, 90) * .06)
    cor, pior = [0], 9.
    for i in range(1, len(fs)):   # maior silêncio entre o meio da última palavra e o meio da primeira
        k = next(j for j, r in enumerate(R) if r[1] == i); x, y = int(tr[k - 1] * 100), max(int(tr[k] * 100), int(tr[k - 1] * 100) + 5)
        q = e[x:y] < lim; best, ini = (0, x + int(np.argmin(e[x:y]))), None
        for j, v in enumerate(list(q) + [False]):
            if v and ini is None: ini = j
            if not v and ini is not None: best = max(best, (j - ini, x + (ini + j) // 2)); ini = None
        cor.append(best[1] * n); pior = min(pior, best[0] / 100)
        if best[0] < 8: print(f"  cap {c}: emenda curta ({best[0]*10} ms) antes de: {fs[i]['t'][:50]}")
    cor.append(len(a)); out = []
    for x, y in zip(cor, cor[1:]):
        p = a[x:y]; nz = np.where(np.abs(p) > .008)[0]; p = p[max(0, nz[0] - 480):nz[-1] + 1900].copy(); k = min(240, len(p) // 4)
        p[:k] *= np.linspace(0, 1, k); p[-k:] *= np.linspace(1, 0, k); out.append(p)
    v = np.concatenate(out); g = .13 / np.sqrt((v[np.abs(v) > .02] ** 2).mean()); print(f"cap {c}: {len(par)}/{len(R)} palavras, menor pausa {pior:.2f}s")
    falta = [R[i][0] for i in range(len(R)) if i not in {p[0] for p in par}]
    if falta: print("   não reconhecidas:", " ".join(falta))
    return [p * g for p in out]
if __name__ == "__main__":
    with Pool(3) as p: au = [x for l in p.map(corta, range(len(caps)), chunksize=1) for x in l]
    T, parts = 1.6, [np.zeros(int(1.6 * SR), np.float32)]
    for i, (fr, a) in enumerate(zip(frases, au)):
        prox = frases[i + 1] if i + 1 < len(frases) else None
        g = 4.0 if not prox else 2.7 if prox["c"] != fr["c"] else (.98 if fr["fim"] else .46) + (.35 if fr["c"] == 7 else 0)
        fr["s"] = round(T, 3); fr["e"] = round(T + len(a) / SR, 3); T += len(a) / SR + g; parts += [a.astype(np.float32), np.zeros(int(g * SR), np.float32)]
    v = np.concatenate(parts); v = np.tanh(v * 1.25) / np.tanh(1.25) * .9
    sf.write(f"{OUT}/voz.wav", v, SR); json.dump(dict(caps=caps, dur=round(len(v) / SR, 3), frases=[{k: f[k] for k in "ctse"} for f in frases]), open(f"{OUT}/frases.json", "w"), ensure_ascii=False, indent=0)
    print(len(frases), "frases", round(len(v) / SR / 60, 2), "min")
