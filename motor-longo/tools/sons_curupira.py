"""Trilha, ambiente e efeitos ORIGINAIS do vídeo do Curupira, sintetizados com numpy, e a mixagem com a voz sempre por cima.
uso: python tools/sons_curupira.py public/curupira   (precisa de voz.wav, frases.json e planos.json)"""
import sys, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
P = sys.argv[1]; SR = 48000; r = np.random.default_rng(22)
v, sv = sf.read(f"{P}/voz.wav", dtype="float32"); v = resample_poly(v, SR, sv).astype("f4")
T = json.load(open(f"{P}/planos.json")); PL = T["planos"]; CAP = [c["s"] for c in T["caps"]] + [T["fim"]]; N = int(T["fim"] * SR) + SR
SH = {p["id"]: p for p in PL}
v = np.pad(v, (0, max(0, N - len(v))))[:N]
def filt(x, f, kind="low", o=2): return sosfilt(butter(o, f, kind, fs=SR, output="sos"), x, axis=0).astype("f4")
def tt(d): return np.arange(int(d * SR)) / SR
def noise(d): return r.normal(size=int(d * SR)).astype("f4")
def put(m, s, at, g=1.0, pan=0.0):
    i = int(at * SR)
    if i < 0 or i >= N: return
    n = min(len(s), N - i); m[i:i + n, 0] += s[:n] * g * np.sqrt(0.5 * (1 - pan)) * 1.414; m[i:i + n, 1] += s[:n] * g * np.sqrt(0.5 * (1 + pan)) * 1.414
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
# ---------- instrumentos ----------
_c = {}
def pluck(m, d=2.2):  # calimba de madeira
    if m not in _c:
        u = tt(d); f = hz(m); _c[m] = ((np.sin(2 * np.pi * f * u) + .28 * np.sin(2 * np.pi * f * 2.99 * u) * np.exp(-u * 9) + .12 * np.sin(2 * np.pi * f * 5.4 * u) * np.exp(-u * 22)) * np.exp(-u * 2.6) * np.minimum(1, u / .003)).astype("f4")
    return _c[m]
def flauta(m, d):
    u = tt(d); f = hz(m); vib = 1 + .005 * np.sin(2 * np.pi * 4.7 * u) * np.minimum(1, u / .6); ph = 2 * np.pi * np.cumsum(f * vib) / SR; e = np.minimum(1, u / .16) * np.minimum(1, (d - u) / .3)
    return ((np.sin(ph) + .22 * np.sin(2 * ph) + .06 * np.sin(3 * ph) + .05 * filt(noise(d), [f * .9, f * 2.2], "band")[:len(u)]) * e).astype("f4")
def pad(ms, d):
    u = tt(d); o = np.zeros((len(u), 2), "f4"); e = np.minimum(1, u / 2.2) * np.minimum(1, (d - u) / 2.2)
    for k, m in enumerate(ms):
        f = hz(m)
        for c in (0, 1):
            for det in (-.0025, .0025): o[:, c] += (np.sin(2 * np.pi * f * (1 + det * (1 + .4 * c)) * u + k + c) + .3 * np.sin(4 * np.pi * f * u + k * 2 + c) + .1 * np.sin(6 * np.pi * f * u + c)) * (.75 + .25 * np.sin(u * (.5 + .13 * k) + c * 1.6))
    return o * e[:, None] / len(ms) / 2
def tambor(f=70, d=.8): u = tt(d); return (np.sin(2 * np.pi * (f * u + 9 * (1 - np.exp(-u * 22)))) * np.exp(-u * 6.5) + .16 * filt(noise(d), 900)[:len(u)] * np.exp(-u * 45)).astype("f4")
def chocalho(d=.12): u = tt(d); return (filt(noise(d), 5200, "high") * np.exp(-u * 38) * np.minimum(1, u / .012)).astype("f4")
# ---------- efeitos ----------
def pop(): u = tt(.1); return np.sin(2 * np.pi * (380 * u + 3600 * u * u)) * np.exp(-u * 38)
def baque(f=62, d=1.1): u = tt(d); return np.sin(2 * np.pi * (f * u + 7 * (1 - np.exp(-u * 14)))) * np.exp(-u * 4.2) + .35 * filt(noise(d), 260) * np.exp(-u * 7)
def vento(d=.7, a=300, b=2200):
    u = tt(d); x = noise(d); w = np.sin(np.pi * u / d) ** 2; lo, hi = filt(x, a), filt(x, b); k = u / d; return (lo * (1 - k) * 2 + (hi - lo) * k) * w
def assobio(seed=0):  # assobio do Curupira: sobe, quebra e cai
    d = 1.7; u = tt(d); f = np.interp(u, [0, .12, .5, .62, .78, 1.15, 1.7], [1180, 1560, 1720, 1240, 1980, 1840, 1050]) * (1 + .006 * np.sin(2 * np.pi * 6.2 * u)) * (1 + .03 * seed)
    e = np.interp(u, [0, .06, .48, .57, .66, 1.2, 1.7], [0, 1, .85, .12, 1, .7, 0]); return (np.sin(2 * np.pi * np.cumsum(f) / SR) + .03 * filt(noise(d), [1200, 2600], "band")) * e
def folhas(d=.9): u = tt(d); return filt(noise(d), 2600, "high") * np.sin(np.pi * u / d) ** 2 * (.5 + .5 * np.abs(filt(noise(d), 14)) / .02).clip(0, 2.2)
def brilho():
    o = np.zeros(int(2.6 * SR), "f4")
    for i, m in enumerate([86, 89, 93, 98]): s = pluck(m, 2.2); k = int(i * .055 * SR); o[k:k + len(s)] += s
    return o
def machado(): u = tt(.5); return filt(noise(.5), [500, 2600], "band") * np.exp(-u * 30) * 2.2 + np.sin(2 * np.pi * 145 * u) * np.exp(-u * 17)
def tiro(): u = tt(1.6); return filt(noise(1.6), 1500) * (np.exp(-u * 13) + .22 * np.exp(-u * 2.6)) * 1.8
def coruja():
    def h(f, d): u = tt(d); return (np.sin(2 * np.pi * (f * u - 14 * u * u)) + .15 * np.sin(4 * np.pi * f * u)) * np.sin(np.pi * u / d) ** .7
    return np.concatenate([h(390, .22), np.zeros(int(.12 * SR)), h(400, .55)])
def risco(d): u = tt(d); g = (np.sin(2 * np.pi * 3.6 * u) * np.sin(2 * np.pi * 1.1 * u + 1)).clip(0, 1); return filt(noise(d), [2500, 7000], "band") * g * np.minimum(1, (d - u) / .2)
def passo(): u = tt(.22); return filt(noise(.22), [250, 1900], "band") * np.exp(-u * 26) * np.minimum(1, u / .006) + .6 * np.sin(2 * np.pi * 75 * u) * np.exp(-u * 30)
def gota(): u = tt(.35); return np.sin(2 * np.pi * (700 * u + 900 * u * u)) * np.exp(-u * 16)
def risada():  # risada curta e distante, feita de pulsos filtrados
    o = np.zeros(int(1.9 * SR), "f4")
    for i, (at, f, d) in enumerate([(0, 330, .13), (.19, 360, .13), (.37, 392, .13), (.55, 370, .13), (.74, 330, .15), (.97, 294, .24)]):
        u = tt(d); s = (2 * ((np.cumsum(np.interp(u, [0, d], [f * 1.12, f * .86])) / SR) % 1) - 1) * np.sin(np.pi * u / d) ** .6; q = 1.0 * filt(s, [650, 1000], "band") + .6 * filt(s, [1150, 1500], "band") + .2 * filt(s, [2500, 2900], "band") + .1 * filt(noise(d), [800, 3000], "band"); o[int(at * SR):int(at * SR) + len(q)] += q
    return o
# ---------- música ----------
mus = np.zeros((N, 2), "f4"); Dm, Bb, F, C, Gm, Am, A = [38, 50, 57, 62, 65], [34, 46, 58, 62, 65], [41, 48, 57, 60, 65], [36, 48, 55, 60, 64], [43, 50, 58, 62, 67], [45, 52, 57, 60, 64], [33, 45, 57, 61, 64]
PENT = [62, 65, 67, 69, 72, 74, 77]; MAI = [65, 67, 69, 72, 74, 77, 79]
#        acordes, escala, batida(s), dens. da calimba, tambor, volume
MOOD = [([Dm, Dm, Bb, Gm], PENT, .62, .30, 0, .9), ([Dm, F, C, Gm], PENT, .5, .55, .25, 1), ([Dm, C, Dm, F], PENT, .36, .72, .55, 1), ([Dm, Gm, Dm, C], PENT, .42, .55, .9, 1), ([Gm, Dm, Bb, A], PENT, .55, .42, .5, .95),
        ([Am, F, Dm, C], [69, 71, 72, 74, 76, 79, 81], .48, .55, 0, .95), ([Dm, Bb, Gm, A], PENT, .72, .26, .3, .9), ([Dm, Dm, Gm, A], PENT, .8, .18, .45, .95), ([F, C, Dm, Bb], MAI, .5, .62, .15, 1.05), ([Dm, F, Gm, C], PENT, .5, .45, .3, 1)]
for c, (ch, esc, b, dens, tam, vol) in enumerate(MOOD):
    a, z = CAP[c], CAP[c + 1]; bar = 8 * b; k = 0; at = a; seq = [int(x) for x in r.integers(0, 7, 8)]
    while at < z - 1.5:
        d = min(bar + 2.2, z - at + 1.0); s = pad(ch[k % 4], d); i = int(at * SR); n = min(len(s), N - i); mus[i:i + n] += s[:n] * .5 * vol
        if k % 4 == 3: seq = [int(x) for x in r.integers(0, 7, 8)]
        for q in range(8):
            t = at + q * b
            if t > z - 2: break
            if r.random() < dens * (1.25 if q % 2 == 0 else .75): put(mus, pluck(esc[seq[q]] + (12 if r.random() < .12 else 0)), t + r.normal() * .006, .17 * vol * (1 if q % 4 == 0 else .75), .5 * np.sin(q * 1.7))
            if tam and (q in (0, 3, 6) if c in (2, 3) else q in (0, 1) if c == 7 else q in (0, 5)): put(mus, tambor(66 if q == 0 else 88), t, .42 * tam * (1 if q == 0 else .6), .15 * (q - 3) / 3)
            if tam > .5 and c in (2, 3) and q % 2: put(mus, chocalho(), t, .05, .4)
        if k % 4 == 1 and c in (0, 1, 5, 8, 9): put(mus, flauta(ch[k % 4][-1] + 12, 2 * b + .8), at + b, .045, -.3); put(mus, flauta(ch[k % 4][-2] + 12, 3 * b), at + 4 * b, .04, -.3)
        at += bar; k += 1
# ---------- ambiente por lugar ----------
t = np.arange(N) / SR; amb = np.zeros((N, 2), "f4")
DIA = {"manha", "certezas", "muda", "sol", "lembre", "nevoarecua", "comenta", "serra", "presentes", "delonge", "lembra"}; MUDO = {"cama", "escola", "giz", "brasil", "carta", "registro", "anchieta", "pena", "demonios", "curiosa", "costa", "antes", "navio", "a1560", "doisfios", "seculos"}
AGUA = {"rio", "iara", "barco", "navio"}; FOGO = {"historias", "vivia", "acampamento", "contadas", "mudam", "lenha", "boitata", "boitataP", "pegafogo", "motivos"}
def mascara(ids, fade=.35):
    m = np.zeros(N, "f4")
    for p in PL:
        if p["id"] in ids: m[int(p["a"] * SR):int(p["b"] * SR)] = 1
    w = int(fade * SR); cs = np.cumsum(np.concatenate([[0], np.pad(m, (w // 2, w - w // 2), "edge")]), dtype="f8"); return ((cs[w:] - cs[:-w]) / w)[:N].astype("f4")
seco = {p["id"] for p in PL if p["cap"] == 6}; noite = {p["id"] for p in PL} - DIA - MUDO - seco
g = np.zeros((N, 2), "f4")
for c, f0 in enumerate((4150, 4520)): tr = (np.sin(2 * np.pi * (15.5 + c) * t) > .1) * (np.sin(2 * np.pi * (.83 + .1 * c) * t + c) > -.25); g[:, c] = np.sin(2 * np.pi * f0 * t) * filt(tr.astype("f4"), 90)
amb += g * .011 * (mascara(noite) + .35 * mascara(seco & {"acampamento", "somem", "caminho", "provada", "contadas", "alguemolhando"}))[:, None]
for c in (0, 1): w = filt(noise(N / SR), 380); amb[:, c] += w[:N] * (.6 + .4 * np.sin(t * .37 + c)) * (.10 + .10 * mascara(seco))
m = mascara(AGUA)
for c in (0, 1): amb[:, c] += filt(noise(N / SR), [400, 1500], "band")[:N] * (.7 + .3 * np.sin(t * 1.9 + c * 2)) * .045 * m
cr = np.zeros(N, "f4"); 
for i in r.integers(0, N - 2000, int(N / SR * 13)): cr[i:i + 700] += noise(700 / SR) * np.exp(-np.arange(700) / 90) * r.random()
amb += (filt(cr, 1100, "high") * .10 * mascara(FOGO))[:, None]
for p in PL:
    if p["id"] in DIA:
        q = p["a"] + .2
        while q < p["b"] - .4:
            f = r.uniform(2600, 4200)
            for j in range(int(r.integers(2, 5))): u = tt(.09); put(amb, np.sin(2 * np.pi * (f * u + r.uniform(-6000, 6000) * u * u)) * np.sin(np.pi * u / .09), q + j * .13, .022, r.uniform(-.8, .8))
            q += r.uniform(.7, 1.6)
# ---------- efeitos por plano: (plano, segundos ou fração "%", som, volume, lado) ----------
fx = np.zeros((N, 2), "f4"); A_ = []
def E(i, at, s, g=.3, pan=0): p = SH[i]; put(fx, s, p["a"] + (float(at[:-1]) / 100 * (p["b"] - p["a"]) if isinstance(at, str) else at), g, pan)
for p in PL:
    if p["id"][:3] == "cap" and p["id"][3:].isdigit(): E(p["id"], .05, vento(.8), .5); E(p["id"], .36, baque(55), .5)
[E("pes", (20 + k * 26 + 10) / 24, passo(), .34, .1 * (-1) ** k) for k in range(5)]; E("pes", .1, baque(48, 1.6), .3); E("defeito", .05, pop(), .2); E("rastro", .85, pop(), .22); E("lua", 1.4, coruja(), .10, -.6); E("noitecai", .3, coruja(), .09, .6); E("antes", .5, risco(2.6), .22); E("titulo", .22, vento(.6), .5); E("titulo", .84, baque(50, 1.8), .8); E("titulo", .9, brilho(), .10)
for i in ("manha", "semlua", "capaz"): [E(i, .3 + k * .595, passo(), .15, -.2 + .1 * k) for k in range(int((SH[i]["b"] - SH[i]["a"] - .4) / .595))]
E("espreita", .3, folhas(), .10, -.3); E("costa", .1, risco(2.2), .22); E("espirito", .3, brilho(), .16); E("menino", 0, brilho(), .10); E("arvore", .5, folhas(1.6), .13); E("rio", .1, gota(), .2); E("pegafogo", 0, vento(.9, 200, 1500), .6); E("pegafogo", .1, baque(58), .35); E("cabelo", .4, vento(1.6, 200, 900), .3)
for i in ("calcanhar", "dedos"): E(i, .42, pop(), .3)
E("contrario", 1.1, pop(), .22); E("assobio", 1.3, assobio(), .15); E("lados", .1, assobio(1), .08, -.9); E("lados", 1.6, assobio(2), .08, .9); E("esquerda", .05, assobio(), .11, -.95); E("direita", .05, assobio(1), .11, .95)
[E("tambor", .54 + k * 26 / 24, tambor(82, .9), .75) for k in range(int((SH["tambor"]["b"] - SH["tambor"]["a"] - .6) / (26 / 24)) + 1)]; [E("avisa", .05 + k * 1.1, tambor(82, .9), .45 - k * .1, -.3) for k in range(3)]; E("avisa", 2.0, coruja(), .12, .3); E("olhado", .5, baque(45, 1.6), .3)
E("confundem", "60%", baque(90, .5), .5); E("boitata", .1, vento(1.6, 200, 1200), .4); E("boitataP", 0, vento(1.2, 200, 1200), .3); [E(i, 0.1, vento(1.5, 300, 2600), .4, .3) for i in ("poeira", "ninguemserio", "pulando")]
[E("pedacos", .5 + k * min(16 / 24, (SH["pedacos"]["b"] - SH["pedacos"]["a"]) / 8), pop(), .26, -.6 + .3 * k) for k in range(5)]; E("respira", .2, vento(2.2, 200, 900), .4)
[E("placa", f, risco(.8), .4) for f in ("24%", "32%", "62%", "71%")]; E("prazer", "55%", tiro(), .5); E("derruba", .15, machado(), .5); E("vaiouvir", "55%", assobio(), .14)
for i in ("volta1", "volta2", "volta3", "mesmotronco", "mesmapedra", "pesada"): E(i, .1, pop(), .3); E(i, .12, baque(70, .6), .25)
E("fumo", .05, passo(), .4); E("cachaca", .05, gota(), .2); [E("cruzes", .7 + k * .83, machado(), .16, [0, -.4, .4][k]) for k in range(3)]; E("abre", .1, vento(2.4, 200, 1100), .4)
E("a1560", .62, baque(48, 1.8), .85); E("a1560", .62, brilho(), .14); E("pena", 0, risco(3.2), .30); E("anchieta", .4, risco(3.6), .18); E("carta", 0, risco(3), .24); E("carta", "80%", baque(60), .5); E("demonios", .1, baque(42, 1.8), .5); E("doislados", 1.05, pop(), .3); E("doislados", "45%", pop(), .3); E("doisfios", .3, vento(1.2), .25)
[E("seculos", k * (SH["seculos"]["b"] - SH["seculos"]["a"]) / 4.4, vento(.22, 800, 4000), .5) for k in range(4)]; E("machado", 8 / 24, machado(), .85); E("paubrasil", 0, baque(52), .5); E("paubrasil", "46%", pop(), .2); E("menor", "20%", machado(), .16, -.5); E("menor", "50%", machado(), .16, .5); E("menor", "78%", machado(), .16)
E("acampamento", "50%", assobio(), .07, -.9); E("somem", "42%", brilho(), .14); E("caminho", "50%", vento(.6), .4); E("alguemolhando", .2, baque(44, 1.8), .4)
E("vazia", .1, passo(), .3); [E(f"sacola{k}", .02, passo(), .5) for k in (1, 2, 3)]; E("ai", "45%", assobio(), .16); E("vira1", .1, assobio(), .12, -.95); E("vira2", .1, assobio(1), .12, .95); E("tras", .05, assobio(2), .10); E("tras", .1, baque(50), .5)
[E("respirar", k * .62, tambor(50, .5), .5) for k in range(5)]; [E("poderia", k * .95, tambor(48, .6), .4) for k in range(4)]; E("tirafumo", "40%", passo(), .35); E("larga", .05, baque(80, .6), .35); E("larga", .07, machado(), .12); E("gesto", .3, brilho(), .09); E("nevoarecua", 0, vento(2, 200, 1600), .5); E("nevoarecua", .3, brilho(), .12)
E("giz", 0, risco(2.6), .4); E("brasil", .1, vento(.8), .2); E("muda", .4, brilho(), .10); E("lembre", .1, pop(), .15); E("some", .1, vento(1.2, 200, 1400), .3); E("pergunta", .2, baque(50, 1.6), .5); E("comenta", .3, pop(), .25); E("gorro", .1, folhas(), .08)
[E("pulando", .27 + k * .68, passo(), .3, -.5 + .15 * k) for k in range(7)]; E("proximo", .15, pop(), .25); E("proximo", 1.0, baque(50, 1.8), .6); put(fx, risada(), T["fim"] - 1.9, .16, .45)
# ---------- reverberação e mixagem ----------
u = tt(2.4); ir = np.stack([filt(r.normal(size=len(u)), 3400) * np.exp(-u * 2.6) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
def rev(x, w): return x + w * np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1).astype("f4")
mus, fx = rev(mus, .5), rev(fx, .35)
w = int(.25 * SR); cs = np.cumsum(np.concatenate([[0], np.pad(np.abs(v), (w // 2, w - w // 2))]), dtype="f8"); env = ((cs[w:] - cs[:-w]) / w)[:N]; duck = np.clip(env / (.35 * np.percentile(env, 80)), 0, 1)
fim = np.minimum(1, (T["fim"] - t).clip(0) / 2.5); fim2 = fim.copy(); ini = np.minimum(1, t / .4)
rms = lambda x, k=None: float(np.sqrt((x[k] ** 2).mean() if k is not None else (x ** 2).mean()))
fala = env > .3 * np.percentile(env, 80); mus *= .036 / rms(mus); V = v * (.13 / rms(v, fala))
bed = mus * ((1 - .52 * duck) * fim * ini)[:, None]; fundo = (amb * .8 * ini[:, None] + fx * .72) * (1 - .3 * duck)[:, None]
mix = V[:, None] + bed + fundo; mix = np.tanh(mix * 1.15) / 1.15; mix *= min(1, .89 / np.abs(mix).max()); fd = int(.5 * SR); e = int(T["fim"] * SR); mix[e - fd:e] *= np.linspace(1, 0, fd)[:, None]; mix = mix[:e]
sf.write(f"{P}/mix.wav", mix, SR, subtype="PCM_16")
q = fala[:e]; b2 = (bed + fundo)[:e]; print("pico %.2f | voz %.3f | fundo sob a voz %.3f (%.1f dB abaixo) | fundo nas pausas %.3f | %.1f s" % (np.abs(mix).max(), rms(V[:e], q), rms(b2, q), 20 * np.log10(rms(V[:e], q) / rms(b2, q)), rms(b2, ~q), e / SR))
