"""Teste obrigatório (~14 s): o macaco hidráulico, com os três módulos e a narração comandando os cortes.

  python3 teste_macaco.py --at 1,3,6     # quadros soltos para conferir
  python3 teste_macaco.py --render       # todos os quadros (retoma se interrompido)
  python3 teste_macaco.py --final        # áudio + legendas + mp4
Narração reaproveitada (sem custo): public/macaco/N02, N07, N13 (voz já gerada antes).
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nucleo import (Camera, caixa, cilindro, clamp, ease, ease_out, lerp, lin, luz_area, luz_por_do_sol, mat, mola,
                    nova_cena, ramp, renderizar, tremor)
from modulo_a_cenas import POSES, Pessoa, rua_urbana
from modulo_b_objetos import Carro, CorteHidraulico, MacacoGarrafa
from modulo_c_explica import AMARELO, BRANCO, VERMELHO, Fluxo, Medidor, Numero, Seta
import edicao

AQUI = os.path.dirname(os.path.abspath(__file__))
TEL = os.path.dirname(AQUI)
OUT = os.path.join(TEL, "out", "motor_v1_teste")
FPS, TEMPO = 30, 1.12

# ------------------------------------------------------------ narração → tempos
FALAS, PALAVRAS, DUR = edicao.carregar_narracao(os.path.join(TEL, "story", "macaco.vozes.json"), ["N02", "N07", "N13"], TEMPO)
DUR += 0.45
def W(code, i):
    ws = [p for p in PALAVRAS if p["fala"] == code]
    return ws[min(i, len(ws) - 1)]["a"]
F = {f["code"]: f["a"] for f in FALAS}
DESTAQUES = {"força", "tonelada", "mexe", "óleo", "espreme", "fininho", "pressão", "igualzinha", "sobe", "bombeia"}

# ------------------------------------------------------------ montagem do mundo
nova_cena(amostras=int(os.environ.get("AMOSTRAS", 24)))
luz_por_do_sol(forca=4.2, azimute=-62, altura=11)
rua_urbana()
CX, CY = 0.0, -2.55
carro = Carro("carro", "#c8472f"); carro.coloca(CX, CY)
carro2 = Carro("carro2", "#3f6f8f"); carro2.coloca(-11.5, CY)
carro3 = Carro("carro3", "#d9c9a3"); carro3.coloca(14, 2.6, 180)
RODA_T = (-Carro.EIXO, -1)                                   # roda traseira do lado da calçada: a furada
macaco = MacacoGarrafa("macaco", 0.7); macaco.coloca(CX - 0.95, CY - Carro.W / 2 + 0.12, -90)
CONTATO = 0.165 - (0.215 + 0.0445) * 0.7                     # êmbolo encosta no apoio com o carro no chão
ze = Pessoa("ze", pele="#b97c55", camisa="#e2b13c", calca="#34404f", cabelo="#1f1712")
pedestre = Pessoa("ped", pele="#8a5a3c", camisa="#4f7d5c", calca="#2b2b30", cabelo="#111111")
pedestre.coloca(-7, -5.6, 90)
peso = Numero("peso", "1.000 kg", AMARELO, 0.5, loc=(CX - 1.0, CY - 0.4, 2.05))
seta_peso = Seta("setaPeso", VERMELHO, 0.05, loc=(CX - 1.0, CY - 0.4, 1.85), rot=(math.pi, 0, 0))
sobe_txt = Numero("sobeTxt", "+5 cm", AMARELO, 0.16, loc=(CX - 0.4, CY - 1.2, 0.5))
seta_sobe = Seta("setaSobe", AMARELO, 0.018, loc=(CX - 0.75, CY - 1.0, 0.25))

# estúdio do corte (longe da rua, mesma paleta quente)
SX = 200.0
caixa("estPiso", (30, 30, 0.1), (SX, 4, -0.05), mat("estPiso", "#3a2f28", 0.7))
caixa("estFundo", (30, 0.2, 14), (SX, 3.2, 7), mat("estFundo", "#5a4637", 0.9))
for i in range(5):
    caixa(f"prat{i}", (2.2, 0.4, 0.06), (SX - 3.5 + (i % 2) * 7, 3.0, 1.2 + 0.7 * i), mat("prat", "#6e5644", 0.8))
    caixa(f"lata{i}", (0.25, 0.25, 0.35), (SX - 3.9 + (i % 2) * 7, 2.9, 1.4 + 0.7 * i), mat("lata", "#a33b2b", 0.5, 0.3))
luz_area("key", (SX - 3, -3, 4), (SX, 0, 0.8), 900, "#ffd2a0", 4)
luz_area("rim", (SX + 3, 2.5, 3), (SX, 0, 1), 500, "#ff9c55", 2)
corte = CorteHidraulico("corte"); corte.raiz.location = (SX, 0, 0)
med1 = Medidor("med1", 0.17, corte.raiz, (corte.x_fino, -0.42, 0.42))
med2 = Medidor("med2", 0.17, corte.raiz, (corte.x_largo, -0.6, 0.42))
for x, y in ((corte.x_fino, -0.25), (corte.x_largo, -0.35)):
    cilindro(f"tuboMed{x}", 0.025, abs(y), (x, y / 2, 0.2), mat("aco", "#b9bfc4", 0.2, 1.0), corte.raiz, rot=(math.pi / 2, 0, 0))
lbl_fino = Numero("lblFino", "FINO", BRANCO, 0.24, corte.raiz, (corte.x_fino, -0.3, 1.75))
lbl_largo = Numero("lblLargo", "LARGO", BRANCO, 0.24, corte.raiz, (corte.x_largo + 0.78, -0.3, 0.75))
x20 = Numero("x20", "20× FORÇA", AMARELO, 0.3, corte.raiz, (corte.x_largo - 0.25, -0.9, 2.55))
seta_aperta = Seta("setaAperta", AMARELO, 0.045, corte.raiz, (corte.x_fino, 0, 2.15), rot=(math.pi, 0, 0))
seta_largo = Seta("setaLargo", AMARELO, 0.07, corte.raiz, (corte.x_largo + 0.62, -0.3, 1.25))
fluxo = Fluxo("fluxo", (corte.x_fino + 0.1, -0.08, 0.1), (corte.x_largo - 0.35, -0.08, 0.1), n=5, pai=corte.raiz)
cam = Camera()

# ------------------------------------------------------------ planos (cortes motivados pelas palavras)
T1, T2, T3 = W("N02", 3) - 0.05, W("N02", 12) - 0.05, F["N07"] - 0.05
T4, T5, T6 = W("N07", 5) - 0.05, W("N07", 11) - 0.05, F["N13"] - 0.05
T7 = W("N13", 2) - 0.05
PLANOS = [(0, T1, "rua: carro parado, pneu murcho, Zé observa"), (T1, T2, "close: Zé tenta levantar na força"),
          (T2, T3, "close baixo: o carro nem mexe — 1.000 kg"), (T3, T4, "corte: dois pistões, fino e largo"),
          (T4, T5, "aperta o fino: o óleo passa"), (T5, T6, "mesma pressão: o largo empurra 20×"),
          (T6, T7, "rua: Zé bombeia o macaco"), (T7, DUR, "close: o carro sobe alguns centímetros")]

def mao(t, amp=0.02, seed=0.0):
    """Câmera na mão: pequeno balanço."""
    return (tremor(t, amp, 1.3, seed), tremor(t, amp * 0.7, 1.1, seed + 2), tremor(t, amp * 0.5, 0.9, seed + 4))

def esconde_tudo_c():
    for o in (peso, sobe_txt, lbl_fino, lbl_largo, x20): o.estado(-1, 0)
    for s in (seta_peso, seta_sobe, seta_aperta, seta_largo): s.estado(0)
    fluxo.estado(0, 0); med1.estado(0, 0); med2.estado(0, 0)

def bomba(t, t0):
    """Ciclo de bombear: 0→1→0 a cada 0,7 s."""
    return 0.5 - 0.5 * math.cos(2 * math.pi * max(0.0, t - t0) / 0.7)

def atualizar(t):
    esconde_tudo_c()
    carro.levanta(0); carro.murcha(*RODA_T, 1.0)
    macaco.coloca(CX - 0.95, CY - Carro.W / 2 + 0.12, -90); macaco.estado(CONTATO - 0.12, 0)
    macaco.raiz.location.z = -5   # fora de cena até ser usado
    ze.pose(POSES["parado"]); pedestre.pose(POSES["parado"])
    # pedestre atravessa o fundo (vida na cena)
    fase = t * 1.6
    pedestre.coloca(-7 + 1.1 * t, -5.6, 90)
    pedestre.pose({"pernaE_frente": 24 * math.sin(fase * math.pi), "pernaD_frente": -24 * math.sin(fase * math.pi),
                   "joelhoE": 20 * max(0, -math.sin(fase * math.pi)), "joelhoD": 20 * max(0, math.sin(fase * math.pi)),
                   "bracoE_frente": -18 * math.sin(fase * math.pi), "bracoD_frente": 18 * math.sin(fase * math.pi), "cotoveloE": 15, "cotoveloD": 15})
    corte.estado(0)

    if t < T1:   # 1) plano geral: Zé olha o pneu
        k = lin(t, 0, T1)
        ze.coloca(CX - 1.75, CY - 1.55, 155)
        ze.pose(Pessoa.mistura(POSES["olhando_baixo"], POSES["mao_queixo"], ramp(t, 0.5, T1)))
        m = mao(t, 0.03)
        cam.mira((lerp(4.6, 3.6, ease(k)) + m[0], -6.1 + m[1], 1.5 + m[2]), (CX - 1.4, CY - 0.4, 1.6), 22, 5.0, rolagem=-3, foco=(CX - 1.75, CY - 1.55, 1.2))
    elif t < T2:  # 2) esforço: puxa o para-choque traseiro
        k = ramp(t, T1, T1 + 0.35)
        ze.coloca(CX - Carro.L / 2 - 0.55, CY - 0.35, 90)
        p = Pessoa.mistura(POSES["parado"], POSES["esforco"], k)
        p["tronco_frente"] += tremor(t, 2.5, 23); p["cabeca_baixa"] += tremor(t, 2, 19, 1)
        ze.pose(p)
        carro.corpo.rotation_euler.x = math.radians(tremor(t, 0.08, 30) * k)    # treme, mas não sobe
        m = mao(t, 0.015, 3)
        sh = tremor(t, 0.012 * k, 26)
        cam.mira((CX - 1.6 + m[0] + sh, CY - 3.7 + m[1], 0.85 + m[2]), (CX - 2.45, CY - 0.3, 0.75), 30, 3.2, rolagem=4)
    elif t < T3:  # 3) nem mexe: plano baixo da roda + 1.000 kg
        ze.coloca(CX - Carro.L / 2 - 0.55, CY - 0.35, 90)
        p = POSES["esforco"].copy(); p["tronco_frente"] += tremor(t, 3, 23); ze.pose(p)
        peso.estado(t, T2 + 0.05)
        seta_peso.estado(ease_out(lin(t, T2 + 0.15, T2 + 0.5)), 0.85, 0.15 * math.sin(t * 9))
        m = mao(t, 0.01, 5)
        cam.mira((CX - 0.2 + m[0], CY - 3.6 + m[1], 0.42 + m[2]), (CX - 1.05, CY - 0.7, 0.85), 22, 3.5, rolagem=-6, foco=(CX - 1.3, CY - 0.9, 0.3))
    elif t < T6:  # 4–6) corte do mecanismo
        aperta = ramp(t, T4 + 0.1, T6 - 0.2)
        sobe = corte.estado(0.55 * aperta)
        lbl_fino.estado(t, T3 + 0.25); lbl_largo.estado(t, T3 + 0.5)
        if t < T4:
            k = lin(t, T3, T4); m = mao(t, 0.01)
            cam.mira((SX - 0.25 + lerp(0.3, 0, ease(k)) + m[0], -5.4 + m[1], 1.4 + m[2]), (SX - 0.2, 0, 1.25), 32, 5.6)
        elif t < T5:
            lbl_fino.estado(-1, 0); lbl_largo.estado(-1, 0)
            seta_aperta.estado(ease_out(lin(t, T4, T4 + 0.3)), 0.55, 0.12 * math.sin(t * 10))
            seta_aperta.raiz.location.z = 2.15 - 0.55 * aperta + 0.4
            fluxo.estado(ramp(t, T4 + 0.2, T4 + 0.5), (t - T4) * 1.4)
            med1.estado(mola(t, T4 + 0.3), 0.62 * ramp(t, T4 + 0.3, T5))
            k = lin(t, T4, T5); m = mao(t, 0.01, 2)
            cam.mira((SX + lerp(-0.75, -0.45, k) + m[0], -2.7 + m[1], 0.95 + m[2]), (SX - 0.55, 0, 0.75), 30, 4.0, rolagem=3)
        else:
            fluxo.estado(1 - ramp(t, T6 - 0.3, T6), (t - T4) * 1.4)
            med1.estado(1, 0.62); med2.estado(mola(t, T5), 0.62 * ramp(t, T5 + 0.1, T5 + 0.7))
            seta_largo.estado(ease_out(lin(t, T5 + 0.3, T5 + 0.7)), 0.7, 0.1 * math.sin(t * 9))
            x20.estado(t, T5 + 0.55)
            k = lin(t, T5, T6); m = mao(t, 0.01, 4)
            cam.mira((SX + lerp(0.35, 0.1, k) + m[0], -3.6 + m[1], 1.0 + m[2]), (SX + 0.3, 0, 1.15), 26, 5.6, rolagem=-2)
    else:         # 7–8) na rua: bombeia e o carro sobe
        lev = 5.0 * ramp(t, T7 + 0.15, DUR - 0.5)                    # cm no ponto do macaco
        carro.levanta(lev * Carro.W / (Carro.W - 0.12))
        b = bomba(t, T6 + 0.15)
        macaco.raiz.location.z = 0
        macaco.estado(CONTATO + lev / 100, 38 * b)
        # Zé agachado, segurando a ponta da alavanca, bombeando
        ze.coloca(CX - 0.95, CY - Carro.W / 2 - 0.88, 180)
        p = POSES["agachado"].copy()
        p.update({"bracoE_frente": 62 - 34 * b, "bracoD_frente": 62 - 34 * b, "cotoveloE": 25, "cotoveloD": 25,
                  "tronco_frente": 30 + 8 * b, "cabeca_baixa": 14, "bracoE_abre": 4, "bracoD_abre": 4})
        ze.pose(p)
        if t < T7:
            m = mao(t, 0.015, 6)
            cam.mira((CX + 1.6 + m[0], CY - 3.0 + m[1], 0.7 + m[2]), (CX - 1.05, CY - 1.15, 0.5), 28, 3.2, rolagem=-4)
        else:
            sobe_txt.estado(t, T7 + 0.7)
            seta_sobe.estado(ease_out(lin(t, T7 + 0.5, T7 + 0.9)), 0.28, 0.12 * math.sin(t * 9))
            k = lin(t, T7, DUR); m = mao(t, 0.006, 7)
            cam.mira((CX + 0.5 + m[0], CY - 1.55 + m[1], 0.15 + m[2]), (CX - 0.95, CY - 0.8, 0.24), 35, 3.5, rolagem=2,
                     foco=(CX - 0.95, CY - 0.75, 0.2))


if __name__ == "__main__":
    a = sys.argv[1:]
    for (x, y, nome) in PLANOS: print(f"{x:6.2f}–{y:6.2f}  {nome}")
    print(f"duração {DUR:.2f}s")
    if "--at" in a:
        ts = [float(x) for x in a[a.index("--at") + 1].split(",")]
        renderizar(atualizar, DUR, os.path.join(OUT, "at"), FPS, so=ts)
    if "--render" in a:
        renderizar(atualizar, DUR, os.path.join(OUT, "png"), FPS)
    if "--final" in a:
        ass = os.path.join(OUT, "legenda.ass"); wav = os.path.join(OUT, "voz.wav")
        edicao.legenda_ass(PALAVRAS, DESTAQUES, ass)
        edicao.audio_narracao(FALAS, os.path.join(TEL, "public", "macaco"), wav, DUR, TEMPO)
        edicao.montar(os.path.join(OUT, "png"), ass, wav, os.path.join(OUT, "teste_macaco.mp4"), FPS)
        print("pronto:", os.path.join(OUT, "teste_macaco.mp4"))
