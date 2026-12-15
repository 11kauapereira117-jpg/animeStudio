"""Teste de 10 s dos três módulos: empurrar (A) → macaco e pistões (B) → fluido e pressão (C) → carro sobe (A+B).

  python3 teste10.py --at 0.5,2,3.5,5,6.5,7.5,8.5,9.8   |   --render   |   --final
Narração: trechos das falas já gravadas (public/macaco N02, N07, N13), recortados pelas palavras.
"""
import json, math, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nucleo import Camera, caixa, cilindro, ease, ease_out, lerp, lin, luz_area, luz_por_do_sol, mat, mola, nova_cena, ramp, renderizar, tremor
from modulo_a_cenas import POSES, Pessoa, rua_urbana
from modulo_b_objetos import Carro, CorteHidraulico, MacacoGarrafa
from modulo_c_explica import AMARELO, BRANCO, VERMELHO, Fluxo, Medidor, Numero, Seta
import edicao

AQUI = os.path.dirname(os.path.abspath(__file__)); TEL = os.path.dirname(AQUI)
OUT = os.path.join(TEL, "out", "motor_v1_teste10"); FPS = 24

# ------------------------------------------------------------ narração recortada por palavras
V = {v["code"]: v for v in json.load(open(os.path.join(TEL, "story", "macaco.vozes.json")))}
TRECHOS = [("N02", 0, 4, 0.12), ("N02", 12, 13, 1.95), ("N07", 0, 4, 3.35), ("N07", 10, 16, 5.85), ("N13", 2, 10, 8.3)]
PALAVRAS, CLIPES = [], []
for code, w0, w1, at in TRECHOS:
    ws, tm = V[code]["text"].split(), V[code]["words"]
    a, b = max(0, tm[w0][0] - 0.06), tm[w1][1] + 0.1
    CLIPES.append((code, a, b, at))
    for w, (x, y) in list(zip(ws, tm))[w0:w1 + 1]:
        PALAVRAS.append({"w": w, "a": at + x - a, "b": at + y - a, "fala": code})
DUR = 10.3
DESTAQUES = {"força", "mexe", "óleo", "espreme", "pressão", "igualzinha", "sobe"}

# ------------------------------------------------------------ mundo (mesma base do teste anterior)
nova_cena(amostras=int(os.environ.get("AMOSTRAS", 14)))
luz_por_do_sol(forca=4.6, azimute=-90, altura=14)
rua_urbana()
CX, CY = 0.0, -2.55
carro = Carro("carro", "#c8472f"); carro.coloca(CX, CY)
Carro("carro2", "#3f6f8f").coloca(-11.5, CY); Carro("carro3", "#d9c9a3").coloca(14, 2.6, 180)
RODA_T = (-Carro.EIXO, -1)
JX, JY = CX - 0.95, CY - Carro.W / 2 + 0.12                       # ponto de apoio (reforço da soleira)
macaco = MacacoGarrafa("macaco", 0.7)
CONTATO = 0.165 - (0.215 + 0.0445) * 0.7
ze = Pessoa("ze", pele="#b97c55", camisa="#e2b13c", calca="#34404f", cabelo="#1f1712")
apoio_txt = Numero("apoioTxt", "PONTO DE APOIO", AMARELO, 0.07, loc=(JX + 0.05, JY - 0.32, 0.47))
seta_apoio = Seta("setaApoio", AMARELO, 0.012, loc=(JX, JY - 0.12, 0.42), rot=(math.pi, 0, 0))
sobe_txt = Numero("sobeTxt", "+6 cm", AMARELO, 0.12, loc=(JX + 0.3, JY - 0.12, 0.45))
seta_sobe = Seta("setaSobe", AMARELO, 0.018, loc=(JX + 0.12, JY - 0.12, 0.18))
SX = 200.0
caixa("estPiso", (30, 30, 0.1), (SX, 4, -0.05), mat("estPiso", "#3a2f28", 0.7))
caixa("estFundo", (30, 0.2, 14), (SX, 3.2, 7), mat("estFundo", "#5a4637", 0.9))
caixa("estBancada", (5, 1.6, 0.08), (SX, 0.2, -0.02), mat("bancada", "#6e5644", 0.6))
luz_area("key", (SX - 3, -3, 4), (SX, 0, 0.8), 900, "#ffd2a0", 4)
luz_area("rim", (SX + 3, 2.5, 3), (SX, 0, 1), 500, "#ff9c55", 2)
corte = CorteHidraulico("corte"); corte.raiz.location = (SX, 0, 0)
med1 = Medidor("med1", 0.17, corte.raiz, (corte.x_fino, -0.42, 0.42))
med2 = Medidor("med2", 0.17, corte.raiz, (corte.x_largo, -0.6, 0.42))
for x, y in ((corte.x_fino, -0.25), (corte.x_largo, -0.35)):
    cilindro(f"tuboMed{x}", 0.025, abs(y), (x, y / 2, 0.2), mat("aco", "#b9bfc4", 0.2, 1.0), corte.raiz, rot=(math.pi / 2, 0, 0))
lbl_fino = Numero("lblFino", "FINO", BRANCO, 0.24, corte.raiz, (corte.x_fino, -0.3, 1.75))
lbl_largo = Numero("lblLargo", "LARGO", BRANCO, 0.24, corte.raiz, (corte.x_largo + 0.78, -0.3, 0.75))
x20 = Numero("x20", "20× FORÇA", AMARELO, 0.26, corte.raiz, (corte.x_largo, -0.9, 2.5))
seta_aperta = Seta("setaAperta", AMARELO, 0.045, corte.raiz, (corte.x_fino, -0.05, 2.3), rot=(math.pi, 0, 0))
seta_largo = Seta("setaLargo", AMARELO, 0.07, corte.raiz, (corte.x_largo + 0.62, -0.3, 1.25))
fluxo = Fluxo("fluxo", (corte.x_fino + 0.1, -0.08, 0.1), (corte.x_largo - 0.35, -0.08, 0.1), n=5, pai=corte.raiz)
cam = Camera()

PLANOS = [(0, 1.75, "A: Zé empurra a traseira (3 arrancos, pés fixos)"), (1.75, 3.0, "A: close mãos/rosto — nem mexe"),
          (3.0, 4.45, "B: macaco entra sob o ponto de apoio"), (4.45, 6.0, "B: corte — pistão fino e largo"),
          (6.0, 7.0, "C: aperta o fino, óleo corre, manômetro"), (7.0, 8.05, "C: mesma pressão, largo empurra 20×"),
          (8.05, 9.0, "A+B: Zé bombeia, carro começa a subir"), (9.0, DUR, "B: close — roda sai do chão, +6 cm")]

def mao(t, amp=0.02, seed=0.0):
    return (tremor(t, amp, 1.3, seed), tremor(t, amp * 0.7, 1.1, seed + 2), tremor(t, amp * 0.5, 0.9, seed + 4))

def arranco(t):
    """Três arrancos de força (0…1) + o último, mais longo, e o desânimo."""
    s = sum(max(0.0, math.sin(math.pi * lin(t, a, a + 0.55))) for a in (0.35, 0.95, 1.55))
    s += max(0.0, math.sin(math.pi * lin(t, 2.0, 2.75)))
    return min(1.0, s)

def pose_empurra(t):
    k = ramp(t, 0.0, 0.35); s = arranco(t); solta = ramp(t, 2.72, 3.0)
    p = {"agacha": 0.1 + 0.07 * s * k, "quadril_frente": (0.02 + 0.13 * s) * k, "tronco_frente": (24 + 14 * s) * k - 14 * solta,
         "cabeca_baixa": (-14 - 8 * s) * k, "sobrancelha": -1 * k, "boca": (0.25 + 0.45 * s) * k, "olhos": 1 - 0.6 * k * s,
         "peD_ponta": 25 * k, "tronco_gira": tremor(t, 2 * s, 17), "bracoE_abre": 8, "bracoD_abre": 8}
    Pessoa.ik_perna(p, "E", 0.28, 0.08); Pessoa.ik_perna(p, "D", -0.5, 0.1)
    for lado in ("E", "D"):
        Pessoa.ik_braco(p, lado, lerp(0.35, 0.62, k) - 0.25 * solta, lerp(0.75, 0.8, k))
    return p

def bomba(t, t0=8.05, per=0.62):
    return 0.5 - 0.5 * math.cos(2 * math.pi * max(0.0, t - t0) / per)

def levante(t, t0=8.15, n=3, per=0.62, total=6.0):
    """Sobe em degraus: cada descida da alavanca empurra o êmbolo um pouco."""
    c = max(0.0, (t - t0) / per)
    return total * min(1.0, (math.floor(c) + ease(c % 1.0)) / n)

def esconde_c():
    for o in (apoio_txt, sobe_txt, lbl_fino, lbl_largo, x20): o.estado(-1, 0)
    for s in (seta_apoio, seta_sobe, seta_aperta, seta_largo): s.estado(0)
    fluxo.estado(0, 0); med1.estado(0, 0); med2.estado(0, 0)

def atualizar(t):
    esconde_c(); corte.estado(0)
    carro.levanta(0); carro.murcha(*RODA_T, 1.0)
    macaco.coloca(JX, JY, -90); macaco.estado(CONTATO, 0); macaco.raiz.location.z = -5
    ze.coloca(CX - Carro.L / 2 - 0.66, CY - 0.35, 90); ze.pose(POSES["parado"])
    if t < 3.0:                                                           # A — empurrar
        ze.pose(pose_empurra(t))
        carro.corpo.rotation_euler.x = math.radians(0.12 * arranco(t) * math.sin(t * 40))
        if t < 1.75:
            m = mao(t, 0.015); k = lin(t, 0, 1.75)
            cam.mira((CX - 2.0 + m[0], CY - lerp(3.6, 3.2, ease(k)) + m[1], 0.95 + m[2]), (CX - 2.15, CY - 0.3, 0.8), 28, 3.2, rolagem=2, foco=(CX - 2.4, CY - 0.35, 0.9))
        else:
            m = mao(t, 0.01, 3); sh = tremor(t, 0.008 * arranco(t), 30)
            cam.mira((CX - 1.85 + m[0] + sh, CY - 2.25 + m[1], 1.05 + m[2]), (CX - 2.3, CY - 0.3, 0.95), 35, 2.6, rolagem=-3)
    elif t < 4.45:                                                        # B — macaco entra no apoio
        u = ease_out(lin(t, 3.0, 3.6))
        macaco.raiz.location = (JX, JY - 0.45 * (1 - u), 0)
        macaco.estado(CONTATO - 0.03 * (1 - ramp(t, 3.7, 4.2)), 0)
        seta_apoio.estado(ease_out(lin(t, 3.6, 3.85)), 0.16, 0.12 * math.sin(t * 10)); apoio_txt.estado(t, 3.65)
        ze.coloca(JX - 0.1, JY - 0.98 - 9, 180); p = POSES["agachado"].copy()   # fora do quadro
        Pessoa.ik_perna(p, "E", 0.15, 0.08); Pessoa.ik_perna(p, "D", -0.12, 0.08)
        for lado in ("E", "D"): Pessoa.ik_braco(p, lado, lerp(0.42, 0.62, u), 0.22)
        ze.pose(p)
        m = mao(t, 0.006, 5)
        cam.mira((JX + 1.35 + m[0], JY - 1.15 + m[1], 0.32 + m[2]), (JX - 0.05, JY - 0.1, 0.2), 38, 3.0, rolagem=2, foco=(JX, JY, 0.18))
    elif t < 8.05:                                                        # B/C — corte, fluido, pressão
        aperta = ramp(t, 6.0, 7.6)
        sobe = corte.estado(0.55 * aperta)
        if t < 6.0:
            lbl_fino.estado(t, 4.75); lbl_largo.estado(t, 5.05)
            k = lin(t, 4.45, 6.0); m = mao(t, 0.01)
            cam.mira((SX - 0.2 + lerp(0.25, 0, ease(k)) + m[0], lerp(-5.0, -4.4, ease(k)) + m[1], 1.35 + m[2]), (SX - 0.2, 0, 1.25), 32, 5.6)
        elif t < 7.0:
            seta_aperta.estado(ease_out(lin(t, 6.0, 6.25)), 0.5, 0.12 * math.sin(t * 10))
            seta_aperta.raiz.location.z = 2.3 - 0.55 * aperta
            fluxo.estado(ramp(t, 6.15, 6.4), (t - 6.0) * 1.5)
            med1.estado(mola(t, 6.2), 0.62 * ramp(t, 6.25, 6.9))
            k = lin(t, 6.0, 7.0); m = mao(t, 0.01, 2)
            cam.mira((SX + lerp(-0.85, -0.6, k) + m[0], -2.5 + m[1], 0.95 + m[2]), (SX - 0.6, 0, 0.8), 30, 4.0, rolagem=3)
        else:
            fluxo.estado(1.0, (t - 6.0) * 1.5)
            med1.estado(1, 0.62); med2.estado(mola(t, 7.0), 0.62 * ramp(t, 7.05, 7.5))
            seta_largo.estado(ease_out(lin(t, 7.2, 7.5)), 0.7, 0.1 * math.sin(t * 9)); x20.estado(t, 7.35)
            k = lin(t, 7.0, 8.05); m = mao(t, 0.01, 4)
            cam.mira((SX + lerp(0.45, 0.3, k) + m[0], -3.5 + m[1], 1.05 + m[2]), (SX + 0.35, 0, 1.2), 26, 5.6, rolagem=-2)
    else:                                                                  # A+B — bombeia e o carro sobe
        lev = levante(t); b = bomba(t)
        carro.levanta(lev * Carro.W / (Carro.W - 0.12))
        macaco.raiz.location.z = 0; macaco.estado(CONTATO + lev / 100, 5 + 33 * b)
        ang = math.radians(5 + 33 * b)
        tip_y, tip_z = JY - 0.063 - 0.42 * math.cos(ang), 0.112 + 0.42 * math.sin(ang)
        ze.coloca(JX, JY - 0.98, 180)
        p = {"agacha": 0.47 - 0.04 * b, "tronco_frente": 34 + 10 * (1 - b), "cabeca_baixa": 18, "sobrancelha": -0.6, "boca": 0.2 * (1 - b), "bracoE_abre": 4, "bracoD_abre": 4}
        Pessoa.ik_perna(p, "E", 0.18, 0.08); Pessoa.ik_perna(p, "D", -0.1, 0.08); p["peD_ponta"] = 20
        for lado in ("E", "D"): Pessoa.ik_braco(p, lado, tip_y - (JY - 0.98), tip_z + 0.02)
        ze.pose(p)
        if t < 9.0:
            m = mao(t, 0.012, 6)
            cam.mira((JX + 1.9 + m[0], JY - 2.2 + m[1], 0.75 + m[2]), (JX - 0.05, JY - 0.45, 0.45), 30, 3.5, rolagem=-4)
        else:
            sobe_txt.estado(t, 9.15); seta_sobe.estado(ease_out(lin(t, 9.05, 9.35)), 0.26, 0.12 * math.sin(t * 9))
            m = mao(t, 0.005, 7)
            cam.mira((JX + 0.9 + m[0], JY - 0.45 + m[1], 0.12 + m[2]), (JX - 0.35, JY + 0.05, 0.22), 26, 3.2, rolagem=2, foco=(JX - 0.3, JY, 0.2))


def audio(caminho):
    ins, fil = [], []
    for i, (code, a, b, at) in enumerate(CLIPES):
        ins += ["-i", os.path.join(TEL, "public", "macaco", f"{code}.mp3")]
        ms = int(at * 1000)
        fil.append(f"[{i}]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={b - a - 0.06:.3f}:d=0.06,adelay={ms}|{ms}[v{i}]")
    n = len(CLIPES)
    fil.append("".join(f"[v{i}]" for i in range(n)) + f"amix=inputs={n}:normalize=0,apad,atrim=0:{DUR},loudnorm=I=-15:TP=-1.5[o]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(fil), "-map", "[o]", "-ar", "48000", caminho], check=True)

if __name__ == "__main__":
    a = sys.argv[1:]
    for x, y, nome in PLANOS: print(f"{x:5.2f}–{y:5.2f}  {nome}")
    if "--at" in a: renderizar(atualizar, DUR, os.path.join(OUT, "at"), FPS, so=[float(x) for x in a[a.index("--at") + 1].split(",")])
    if "--render" in a: renderizar(atualizar, DUR, os.path.join(OUT, "png"), FPS)
    if "--final" in a:
        ass, wav = os.path.join(OUT, "legenda.ass"), os.path.join(OUT, "voz.wav")
        edicao.legenda_ass(PALAVRAS, DESTAQUES, ass); audio(wav)
        edicao.montar(os.path.join(OUT, "png"), ass, wav, os.path.join(OUT, "teste10.mp4"), FPS)
        print("pronto:", os.path.join(OUT, "teste10.mp4"))
