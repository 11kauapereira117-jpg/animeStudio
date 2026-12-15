"""Teste de 5 s do rig 2D sobre o fundo realista: anda até o carro, agacha, empurra, perde o equilíbrio.
Uso (em apps/tel-rtr): python3 engine/rig2d_teste.py  ->  out/rig2d/teste.mp4 (+ checagens no terminal)"""
import json
import math
import os
import shutil
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rig2d as R  # noqa: E402

OUT = "out/rig2d"
ESTILO = sys.argv[sys.argv.index("--estilo") + 1] if "--estilo" in sys.argv else None
if ESTILO:
    R.usar(ESTILO)
ARTE = sys.argv[sys.argv.index("--arte") + 1] if "--arte" in sys.argv else None
DES = R
if ARTE:  # arte v2 (rig2d_arte.py), personagem ARTE
    import rig2d_arte as A  # noqa: E402
    if ARTE in __import__("rig2d_teo").PERSONAGENS:  # estilo Universo do Téo (adulto)
        import rig2d_teo as A  # noqa: E402,F811
    A.usar(ARTE)
    DES = A
SUF = f"_{ESTILO}" if ESTILO else (f"_{ARTE}" if ARTE else "")
FPS, DUR = 30, 5.0
INFO = json.load(open(f"{OUT}/fundo.json"))
FUNDO = os.path.abspath(f"{OUT}/fundo.png")
CARRO = os.path.abspath(f"{OUT}/carro.png")
RX, RY = INFO["res"]
# --- espaço do rig ("tela plana" 1 m = PXM px, chão em G) -> plano no chão real da foto (grade de rig2d_grade.py) ---
import rig2d_grade as GR  # noqa: E402

PXM = 108.0  # boneco ~1,72 m de altura (o rig tem ~1,85 m em 100 px/m)
G = 555.0
PB = INFO["parachoque_m"]
S_B = PB[0] * GR.DIR[0] + PB[1] * GR.DIR[1]  # para-choque: metros para a direita
D_B = PB[0] * GR.D[0] + PB[1] * GR.D[1]  # e de profundidade
X0 = 362.0 - PXM * S_B  # o para-choque fica em x=362 no rig (as coreografias são relativas a ele)


def tela(x, y):
    return GR.px(GR.chao((x - X0) / PXM, D_B, (G - y) / PXM))


def _afim():
    (ax, ay), (bx, by), (cx, cy) = tela(300, G), tela(400, G), tela(300, G - 100)
    a, b = (bx - ax) / 100, (by - ay) / 100
    c, d = (cx - ax) / -100, (cy - ay) / -100
    return a, b, c, d, ax - a * 300 - c * G, ay - b * 300 - d * G


AF = _afim()  # matriz SVG (a b c d e f): rig -> imagem
_det = AF[0] * AF[3] - AF[1] * AF[2]


def rig(px_, py_):
    """imagem -> rig (inverso da afim)"""
    a, b, c, d, e, f = AF
    x, y = px_ - e, py_ - f
    return ((d * x - c * y) / _det, (-b * x + a * y) / _det)


PARA = (362.0, G - PXM * PB[2])
PIVO_IMG = INFO["roda_d_chao"]
PIVO = rig(*PIVO_IMG)


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def lin(t, a, b):
    return clamp((t - a) / (b - a))


def ease(u):
    return u * u * (3 - 2 * u)


def lerp(a, b, u):
    return a + (b - a) * u


def chaves(t, ks):
    """Interpola uma lista [(t, valor)] com ease entre as chaves."""
    if t <= ks[0][0]:
        return ks[0][1]
    for (t0, v0), (t1, v1) in zip(ks, ks[1:]):
        if t <= t1:
            u = ease(lin(t, t0, t1))
            return tuple(lerp(a, b, u) for a, b in zip(v0, v1)) if isinstance(v0, tuple) else lerp(v0, v1, u)
    return ks[-1][1]


def pe(t, plantas):
    """Pé por plantas [(t_sai, t_chega, x_de, x_para)]: parado no chão (não desliza) ou em arco no ar."""
    x, ang, y = plantas[0][2], 0.0, G
    for t0, t1, xa, xb in plantas:
        if t < t0:
            return (xa, G, 0.0)
        if t <= t1:
            u = lin(t, t0, t1)
            e = ease(u)
            return (lerp(xa, xb, e), G - 11 * math.sin(math.pi * u), -14 * math.sin(math.pi * u))
        x = xb
    return (x, y, ang)


# ---------- o carro: quase não sai do lugar; balança um pouquinho e volta (o tranco que derruba) ----------
def carro(t):
    dx = chaves(t, [(2.2, 0.0), (3.3, -3.5), (3.9, -4.0), (4.08, 1.8), (4.4, -0.6), (4.7, 0.0)])
    rot = chaves(t, [(2.2, 0.0), (3.3, 0.35), (3.9, 0.4), (4.08, -0.25), (4.4, 0.05), (4.7, 0.0)])
    return dx, rot


def no_carro(pt, t):
    """Ponto preso à lataria (segue o carro quando ele mexe)."""
    dx, rot = carro(t)
    q = GR.px  # noqa
    pi = tela(*pt)
    p = R.add(R.rot((pi[0] - PIVO_IMG[0], pi[1] - PIVO_IMG[1]), -rot), PIVO_IMG)
    return rig(p[0] + dx, p[1])


# ---------- a coreografia ----------
PE_P = [(0.00, 0.30, 500, 452), (0.56, 0.86, 452, 398), (4.12, 4.40, 398, 432)]
PE_L = [(0.26, 0.56, 525, 470), (0.86, 1.12, 470, 418), (2.02, 2.32, 418, 452), (4.30, 4.55, 452, 470)]


def pose(t):
    p = {}
    p["pe_p"], p["pe_l"] = pe(t, PE_P), pe(t, PE_L)
    passo = math.sin(2 * math.pi * t / 0.56)
    em_pe = G - (R.COXA + R.CANELA + R.TORNOZELO) + 3
    qx = chaves(t, [(0.0, 515), (1.05, 425), (1.9, 428), (2.3, 432), (3.9, 425), (4.12, 428), (4.45, 455), (5.0, 450)])
    qy = chaves(t, [(0.0, em_pe), (1.05, em_pe), (1.75, G - 52), (2.3, G - 60), (3.9, G - 58), (4.12, G - 60),
                    (4.4, em_pe + 6), (4.6, em_pe + 1), (5.0, em_pe + 2)])
    if t < 1.05:  # sobe e desce do andar (desajeitado: quique um pouco maior)
        qy += 2.2 * abs(passo)
    tremor = 0.9 * math.sin(t * 61) * (lin(t, 2.5, 2.7) - lin(t, 3.85, 3.95))  # força: o corpo treme
    p["quadril"] = (qx + tremor, qy)
    p["tronco"] = chaves(t, [(0.0, 6), (1.05, 6), (1.75, 48), (2.3, 58), (3.9, 60), (4.12, 52), (4.32, -16), (4.6, 6), (5.0, 3)])
    p["tronco"] += 1.2 * passo * (t < 1.05)
    p["cabeca"] = chaves(t, [(0.0, 0), (1.05, -8), (1.75, -30), (2.3, -36), (4.12, -30), (4.32, 22), (4.6, -4), (5.0, -6)])
    # mãos: balançam ao andar; agarram o para-choque e seguem o carro; soltam no tranco e "rodam" os braços
    agarra = lin(t, 1.3, 1.65) * (1 - lin(t, 4.08, 4.16))
    alvo_p = no_carro((PARA[0] + 2, PARA[1] + 1), t)
    alvo_l = no_carro((PARA[0] - 4, PARA[1] - 2), t)
    if t < 4.1:
        bp = (18 * passo, -10 - 8 * abs(passo))
        bl = (-18 * passo, -10 - 8 * abs(passo))
        if t > 1.05:
            bp, bl = (35, -30), (40, -25)
    else:  # moinho de vento: braços girando para recuperar o equilíbrio
        u = lin(t, 4.1, 4.75)
        giro = 520 * ease(u)
        bp = (lerp(35, 15, u) + 70 * math.sin(math.radians(giro)), -25 * (1 - u))
        bl = (lerp(40, -10, u) + 70 * math.sin(math.radians(giro + 140)), -30 * (1 - u))
    p["braco_p"], p["braco_l"] = bp, bl
    if agarra >= 0.999:
        p["mao_p"], p["mao_l"] = alvo_p, alvo_l
    elif agarra > 0:
        Jfk = R.esqueleto({**p, "mao_p": None, "mao_l": None})
        p["mao_p"] = (lerp(Jfk["pulso_p"][0], alvo_p[0], ease(agarra)), lerp(Jfk["pulso_p"][1], alvo_p[1], ease(agarra)))
        p["mao_l"] = (lerp(Jfk["pulso_l"][0], alvo_l[0], ease(agarra)), lerp(Jfk["pulso_l"][1], alvo_l[1], ease(agarra)))
    p["rosto"] = ("neutro" if t < 2.2 else "forca" if t < 4.1 else "susto" if t < 4.6 else "sem_graca")
    return p, agarra >= 0.999, (alvo_p, alvo_l)


def quadro(t):
    p, segurando, alvos = pose(t)
    p["_agarra"] = segurando
    corpo, J = DES.desenha(p)
    dx, rot = carro(t)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{RX}" height="{RY}">{R.defs()}'
           f'<image href="{FUNDO}" width="{RX}" height="{RY}"/>'
           f'<g transform="translate({dx:.2f} 0) rotate({-rot:.3f} {PIVO_IMG[0]:.1f} {PIVO_IMG[1]:.1f})"><image href="{CARRO}" width="{RX}" height="{RY}"/></g>'
           f'<g transform="matrix({" ".join(f"{v:.5f}" for v in AF)})">{DES.sombra(p, J, G)}<g{' filter="url(#borda)"' if R.EST["borda"] else ""}>{corpo}</g></g></svg>')
    return svg, p, J, segurando, alvos


def main():
    os.makedirs(f"{OUT}/png{SUF}", exist_ok=True)
    pior_mao, pior_ik, desliz = 0.0, 0.0, 0.0
    ult = {}
    poses = []
    n = int(DUR * FPS)
    for f in range(n):
        t = f / FPS
        svg, p, J, segurando, alvos = quadro(t)
        poses.append({"t": round(t, 3), **{k: v for k, v in p.items()}})
        pior_ik = max(pior_ik, J["erro"])
        if segurando:
            pior_mao = max(pior_mao, R.dist(J["pulso_p"], alvos[0]), R.dist(J["pulso_l"], alvos[1]))
        for l in ("p", "l"):  # pé no chão = não pode andar
            pp = p["pe_" + l]
            if pp[1] == G and l in ult and ult[l][1] == G:
                desliz = max(desliz, abs(pp[0] - ult[l][0]))
            ult[l] = pp
        open(f"{OUT}/f{SUF}.svg", "w").write(svg)
        subprocess.run(["rsvg-convert", f"{OUT}/f{SUF}.svg", "-o", f"{OUT}/png{SUF}/f{f:04d}.png"], check=True)
    json.dump(poses, open(f"{OUT}/animacao_teste.json", "w"))
    print(f"CHECK pé deslizando (px): {desliz:.2f} | mão longe do para-choque (px): {pior_mao:.2f} | IK fora do alcance (px): {pior_ik:.2f}")
    # recorte vertical aproximado na ação (zoom 1,6×) e saída 1080×1920
    cw, ch = 304, 540
    x0, y0 = RX - cw, 190
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", f"{OUT}/png{SUF}/f%04d.png",
                    "-vf", f"crop={cw}:{ch}:{x0}:{y0},scale=1080:1920:flags=lanczos", "-c:v", "libx264", "-crf", "20",
                    "-pix_fmt", "yuv420p", f"{OUT}/teste{SUF}.mp4"], check=True)
    shutil.rmtree(f"{OUT}/png{SUF}")
    print("ok", f"{OUT}/teste{SUF}.mp4")


if __name__ == "__main__":
    if "--quadro" in sys.argv:  # só um quadro para conferir
        t = float(sys.argv[sys.argv.index("--quadro") + 1])
        open(f"{OUT}/f{SUF}.svg", "w").write(quadro(t)[0])
        subprocess.run(["rsvg-convert", f"{OUT}/f{SUF}.svg", "-o", f"{OUT}/q{SUF}.png"], check=True)
    else:
        main()
