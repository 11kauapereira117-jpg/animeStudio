"""Arte v2 do rig 2D: peças orgânicas (coxa/panturrilha com curva, tronco com peito e costas, mãos com polegar,
tênis com cadarço, cabeça de perfil com queixo/nariz/orelha), roupa com dobras e sombreamento discreto.
Usa o mesmo esqueleto de rig2d.py (mesmas poses/animações). 4 personagens originais em PERSONAGENS.
"""
import math

import rig2d as R

L = "#1d1820"  # linha
W = 2.2  # espessura

PERSONAGENS = {
    # camisa de time manga longa (sem escudo/marca), calça preta, tênis branco
    "tiago": {"pele": ("#e9b48c", "#c78c62"), "camisa": ("#f5c22e", "#d39b12"), "detalhe": ("#1f8a4c", "#166638"),
              "calca": ("#26282f", "#17181d"), "tenis": ("#f4f2ec", "#c8c5bc"), "sola": ("#2a2a2e", "#1b1b1e"),
              "cabelo": ("#2b1a10", "#1a0f08"), "manga": "longa", "pelo": "curto", "gola": True},
    # moletom vermelho com capuz, jeans, tênis preto, cabelo cacheado
    "rafa": {"pele": ("#a8724f", "#84553a"), "camisa": ("#d4433a", "#a6302a"), "detalhe": ("#efe7dc", "#cfc5b6"),
             "calca": ("#3e6395", "#2c4a73"), "tenis": ("#2b2b30", "#1c1c20"), "sola": ("#f1efe9", "#cfccc4"),
             "cabelo": ("#1b120d", "#0f0907"), "manga": "longa", "pelo": "cacheado", "capuz": True},
    # camiseta cinza, boné, bermuda cargo bege, botina, barba por fazer
    "beto": {"pele": ("#d29870", "#ad7451"), "camisa": ("#8e959e", "#686f78"), "detalhe": ("#b83a2e", "#8c2a20"),
             "calca": ("#b9a47c", "#937f5a"), "tenis": ("#7a4e2c", "#5a371d"), "sola": ("#3b2a1d", "#2a1d13"),
             "cabelo": ("#3a2618", "#24170e"), "manga": "curta", "pelo": "bone", "barba": True, "bermuda": True},
    # moça de rabo de cavalo, blusa roxa, jeans claro, tênis branco
    "lu": {"pele": ("#f0c4a2", "#d39f7b"), "camisa": ("#7b4bc4", "#5c3499"), "detalhe": ("#f0e2ff", "#cdb8ea"),
           "calca": ("#6d8fbf", "#536f99"), "tenis": ("#f6f4ef", "#cbc8bf"), "sola": ("#e15a6a", "#b5404f"),
           "cabelo": ("#4a2a17", "#311b0e"), "manga": "curta", "pelo": "rabo", "cilios": True},
}
C = PERSONAGENS["tiago"]


def usar(nome):
    global C
    C = PERSONAGENS[nome]


def cor(k, longe=False, i=0):
    c = C[k][i]
    return R.escurece(c, 0.8) if longe else c


def f2(ps):
    return " ".join(f"{x:.1f},{y:.1f}" for x, y in ps)


def membro(p0, p1, w0, w1, frente, tras, c, c2, dobra_fim=False):
    """Peça orgânica entre duas juntas: lados em curva (frente/trás = quanto 'incha' cada lado), pontas arredondadas,
    sombra do lado de baixo/trás e contorno por cima."""
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]
    ln = math.hypot(dx, dy) or 1e-3
    t = (dx / ln, dy / ln)
    n = (-t[1], t[0])
    sgn = 1 if (n[0] * 0.6 + n[1] * 0.8) > 0 else -1  # lado da sombra (sol vem de trás/de cima)

    def P(u, v):  # u ao longo do osso (0..1), v para o lado n (px)
        return (p0[0] + t[0] * ln * u + n[0] * v, p0[1] + t[1] * ln * u + n[1] * v)

    a0, a1 = w0 / 2, w1 / 2
    m1, m2 = a0 + (a1 - a0) / 3, a0 + (a1 - a0) * 2 / 3
    lado = lambda s, b: (P(1 / 3, s * (m1 + b)), P(2 / 3, s * (m2 + b * 0.55)))  # noqa: E731
    f1, f2_ = lado(1, frente)
    b1, b2 = lado(-1, tras)
    A, B, Bt, At = P(0, a0), P(1, a1), P(1, -a1), P(0, -a0)
    e1 = (p1[0] + t[0] * a1 * 1.25, p1[1] + t[1] * a1 * 1.25)
    e0 = (p0[0] - t[0] * a0 * 1.25, p0[1] - t[1] * a0 * 1.25)
    d = (f"M{A[0]:.1f},{A[1]:.1f} C{f1[0]:.1f},{f1[1]:.1f} {f2_[0]:.1f},{f2_[1]:.1f} {B[0]:.1f},{B[1]:.1f} "
         f"Q{e1[0]:.1f},{e1[1]:.1f} {Bt[0]:.1f},{Bt[1]:.1f} C{b2[0]:.1f},{b2[1]:.1f} {b1[0]:.1f},{b1[1]:.1f} {At[0]:.1f},{At[1]:.1f} "
         f"Q{e0[0]:.1f},{e0[1]:.1f} {A[0]:.1f},{A[1]:.1f} Z")
    s = f'<path d="{d}" fill="{c}"/>'
    # sombra: faixa do lado sgn
    if sgn > 0:
        sa, sb, s1, s2 = A, B, f1, f2_
        ia, ib = P(0, a0 * 0.1), P(1, a1 * 0.1)
    else:
        sa, sb, s1, s2 = At, Bt, b1, b2
        ia, ib = P(0, -a0 * 0.1), P(1, -a1 * 0.1)
    s += (f'<path d="M{ia[0]:.1f},{ia[1]:.1f} L{ib[0]:.1f},{ib[1]:.1f} L{sb[0]:.1f},{sb[1]:.1f} '
          f'C{s2[0]:.1f},{s2[1]:.1f} {s1[0]:.1f},{s1[1]:.1f} {sa[0]:.1f},{sa[1]:.1f} Z" fill="{c2}" opacity="0.9"/>')
    # brilho fino do outro lado
    hl = [P(0.2, -sgn * a0 * 0.55), P(0.75, -sgn * a1 * 0.6)]
    s += f'<path d="M{f2(hl)}" stroke="{R.clareia(c, 0.3)}" stroke-width="{max(1.2, w1 * 0.16):.1f}" stroke-linecap="round" opacity="0.7"/>'
    s += f'<path d="{d}" fill="none" stroke="{L}" stroke-width="{W}" stroke-linejoin="round"/>'
    if dobra_fim:  # dobrinhas de tecido perto da junta de baixo
        q1, q2 = P(0.86, -sgn * a1 * 0.7), P(0.93, -sgn * a1 * 0.1)
        s += f'<path d="M{q1[0]:.1f},{q1[1]:.1f} Q{P(0.95, -sgn * a1 * 0.5)[0]:.1f},{P(0.95, -sgn * a1 * 0.5)[1]:.1f} {q2[0]:.1f},{q2[1]:.1f}" stroke="{L}" stroke-width="1.1" fill="none" opacity="0.7"/>'
    return s


def grupo(x, y, ang, k=1.0):
    return f'<g transform="translate({x:.2f} {y:.2f}) rotate({ang:.2f}) scale({k})">'


def mao(pulso, cot, longe, punho_fechado):
    """Mão com polegar, no sentido do antebraço."""
    a = math.degrees(math.atan2(pulso[1] - cot[1], pulso[0] - cot[0])) - 90
    pe, ps = cor("pele", longe), cor("pele", longe, 1)
    g = grupo(pulso[0], pulso[1], a)
    if punho_fechado:
        g += f'<path d="M-4.2,0 C-5.2,4 -4.5,8.4 0,8.6 C4.4,8.8 5,4 4.2,0 Z" fill="{pe}" stroke="{L}" stroke-width="{W}" stroke-linejoin="round"/>'
        g += f'<path d="M-3.4,4 h6.4 M-3.2,6.3 h6" stroke="{L}" stroke-width="0.9"/>'
    else:
        g += f'<path d="M-4,0 C-5,4 -4.6,10 -1,10.6 C2.6,11 4.6,7 4,0 Z" fill="{pe}" stroke="{L}" stroke-width="{W}" stroke-linejoin="round"/>'
        g += f'<path d="M1.5,7 L2.2,10.2" stroke="{L}" stroke-width="0.9"/>'
    g += f'<path d="M-3.6,1.5 C-7.4,2.5 -8,5.6 -5.4,6.2 C-4,6.5 -3.4,4.6 -2.6,3.4 Z" fill="{ps}" stroke="{L}" stroke-width="{W * 0.85:.1f}" stroke-linejoin="round"/>'
    return g + "</g>"


def tenis(tor, ang, longe):
    t, s = cor("tenis", longe), cor("sola", longe)
    g = grupo(tor[0], tor[1], ang)
    bota = C.get("bermuda")  # o Beto usa botina
    topo = "M6,-9 C3,-12 -5,-11 -6.5,-6" if bota else "M5.5,-6 C3,-9 -4,-9 -6,-5"
    g += (f'<path d="M-27,4.8 L8,4.8 L8.2,8.6 C-8,9.6 -21,9.6 -27.2,8.2 Z" fill="{s}" stroke="{L}" stroke-width="{W}" stroke-linejoin="round"/>'
          f'<path d="{topo} L-16,-2 C-24,-0.5 -27.5,2.2 -27,5.2 L7.6,5.2 C8.6,1 7.6,-3 {"6,-9" if bota else "5.5,-6"} Z" fill="{t}" stroke="{L}" stroke-width="{W}" stroke-linejoin="round"/>'
          f'<path d="M-27,5 C-26,1.2 -22,-0.6 -18.5,-1.3 C-20.5,1 -21,3 -20.6,5 Z" fill="{R.escurece(t, 0.88)}"/>'  # biqueira
          f'<path d="M-8,-4.2 l-2.4,2.6 M-11.2,-3.4 l-2.4,2.6 M-14.4,-2.6 l-2.2,2.4" stroke="{L}" stroke-width="1.1"/>'  # cadarço
          f'<path d="M-27,6.6 L8,6.6" stroke="{R.clareia(s, 0.25)}" stroke-width="0.9"/>')
    return g + "</g>"


def tronco(J, p, longe=False):
    """Tronco no referencial do quadril (y para cima = -y), inclinado pelo ângulo do tronco."""
    q = J["quadril"]
    c, c2 = cor("camisa"), cor("camisa", i=1)
    g = grupo(q[0], q[1], -p["tronco"])
    # cintura da calça
    g += f'<path d="M-10,-4 C-11,2 -10,7 -8,9 L9,9 C11,6 11,1 10,-4 Z" fill="{cor("calca")}" stroke="{L}" stroke-width="{W}" stroke-linejoin="round"/>'
    corpo = ("M-11,5 C-12.5,-4 -12,-14 -12.4,-22 C-13.6,-32 -13,-42 -9.5,-49.5 C-6,-55 6,-56 9.5,-50 "
             "C12,-44 11.4,-36 10.4,-28 C9.6,-18 11,-6 11.5,5 C4,7.5 -4,7.5 -11,5 Z")
    g += f'<path d="{corpo}" fill="{c}"/>'
    g += f'<path d="M2,-52 C8,-52 12,-46 10.6,-30 C9.8,-18 11,-6 11.5,5 C8,6.3 5,6.8 2.5,7 C4,-8 3.5,-30 2,-52 Z" fill="{c2}" opacity="0.9"/>'
    g += f'<path d="M-9.5,-40 C-10.5,-30 -10,-20 -9.6,-10" stroke="{R.clareia(c, 0.3)}" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/>'
    if C.get("gola"):  # listra no peito + gola (camisa de time sem marca)
        g += f'<path d="M-12.3,-30 C-4,-28.5 4,-28.5 10.9,-30 L10.8,-26 C4,-24.6 -4,-24.6 -12.4,-26 Z" fill="{cor("detalhe")}"/>'
    if C.get("capuz"):  # bolso canguru + cordão
        g += f'<path d="M-11.6,-6 L-3,-6 L-1,2 L-11.4,2.5" fill="{c2}" stroke="{L}" stroke-width="1.2"/>'
        g += f'<path d="M-6,-50 L-7,-38 M-3,-50 L-3.6,-37" stroke="{cor("detalhe")}" stroke-width="1.4" stroke-linecap="round"/>'
    g += f'<path d="M-6,-12 q3,2 6,0.5 M-2,-20 q3,1.5 5,0" stroke="{L}" stroke-width="1" fill="none" opacity="0.55"/>'  # dobras
    g += f'<path d="{corpo}" fill="none" stroke="{L}" stroke-width="{W}" stroke-linejoin="round"/>'
    return g + "</g>"


def cabeca(Jc, ang, rosto):
    pe, ps = cor("pele"), cor("pele", i=1)
    cb, cb2 = cor("cabelo"), cor("cabelo", i=1)
    g = grupo(Jc[0], Jc[1] + 1, -ang, 1.04)
    pelo = C["pelo"]
    if pelo == "rabo":  # rabo de cavalo atrás
        g += f'<path d="M7,-10 C15,-12 19,-4 17,6 C16,12 12,15 10,12 C12,6 11,-2 6,-5 Z" fill="{cb}" stroke="{L}" stroke-width="{W}" stroke-linejoin="round"/>'
        g += f'<circle cx="7.6" cy="-7.4" r="2" fill="{cor("sola")}" stroke="{L}" stroke-width="1.2"/>'
    if C.get("capuz"):
        g += f'<path d="M4,-4 C14,-6 16,6 10,13 C6,16 1,14 0,10 Z" fill="{cor("camisa", i=1)}" stroke="{L}" stroke-width="{W}" stroke-linejoin="round"/>'
    cranio = ("M7.5,-12.5 C2,-17.5 -8,-15.5 -10.2,-7.5 L-10.6,-3.2 L-13.4,1.4 L-10.8,3 L-11.2,5.2 L-10.6,6.4 L-11,7.4 "
              "C-10,11 -6,11.6 -2.4,10.2 L3.2,8.6 C9,6.6 11.6,-2.8 7.5,-12.5 Z")
    g += f'<path d="{cranio}" fill="{pe}"/>'
    g += f'<path d="M3,9 C8,6 10.6,0 9.4,-7 C10.8,2 7,8 3,9 Z" fill="{ps}"/>'  # sombra atrás do queixo
    if C.get("barba"):
        g += f'<path d="M-10.6,6.4 C-10,11 -6,11.6 -2.4,10.2 L3.2,8.6 C4,6 3,3 1.5,3 C-2,6 -6,6.4 -10.6,6.4 Z" fill="{cor("cabelo")}" opacity="0.35"/>'
    g += f'<path d="{cranio}" fill="none" stroke="{L}" stroke-width="{W}" stroke-linejoin="round"/>'
    # orelha
    g += f'<path d="M2,-3.4 C6.4,-5 7.2,3.2 2.6,3.2" fill="{pe}" stroke="{L}" stroke-width="{W * 0.85:.1f}"/><path d="M3.2,-1.4 C5,-1.2 5,1.4 3.4,1.4" stroke="{L}" stroke-width="0.9" fill="none"/>'
    # cabelo
    if pelo == "curto":
        g += (f'<path d="M-11,-6.5 L-13,-9.6 L-9.6,-9 C-9,-15 -2,-18.5 4,-17 C10,-15.6 12.4,-8 9.6,-1 L7.6,2.4 C7,-2 5.4,-5 2.6,-6.6 '
              f'L1,-4.4 L0,-7.4 C-3.6,-8.2 -7,-8 -11,-6.5 Z" fill="{cb}" stroke="{L}" stroke-width="{W}" stroke-linejoin="round"/>'
              f'<path d="M-3,-14 C1,-15.6 5,-15 8,-12.4" stroke="{R.clareia(cb, 0.35)}" stroke-width="1.6" fill="none" stroke-linecap="round"/>')
    elif pelo == "cacheado":
        for cx, cy, r in [(-8.6, -9.4, 3.6), (-5, -13.6, 4.2), (0.4, -15.4, 4.4), (5.6, -13.4, 4.2), (9, -8.6, 3.8), (9.6, -3, 3.2), (-1.8, -9.6, 3.4), (4, -8, 3.2)]:
            g += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{cb}" stroke="{L}" stroke-width="{W * 0.85:.1f}"/>'
        g += f'<path d="M-9,-8 C-5,-11 4,-12 9,-6 L8.6,-2 C4,-7 -4,-8 -9,-6 Z" fill="{cb}"/>'
        g += f'<path d="M-4,-15 a3,3 0 0 1 4,-1.6" stroke="{R.clareia(cb, 0.35)}" stroke-width="1.3" fill="none"/>'
    elif pelo == "bone":
        g += f'<path d="M3.6,-3 C5.4,-6 8.6,-6 9.6,-2 L7.6,2.4 Z" fill="{cb}" stroke="{L}" stroke-width="{W * 0.85:.1f}"/>'
        g += (f'<path d="M-11,-6 C-11,-15 -3,-19.4 4,-18 C10.4,-16.6 12.2,-10 11,-5.4 C4,-7.6 -3,-7.8 -11,-6 Z" fill="{cor("detalhe")}" stroke="{L}" stroke-width="{W}" stroke-linejoin="round"/>'
              f'<path d="M-10.4,-6.2 C-14,-6.4 -19,-5.6 -20.6,-4 C-17,-2.6 -13,-3 -9.6,-3.6 Z" fill="{cor("detalhe", i=1)}" stroke="{L}" stroke-width="{W}" stroke-linejoin="round"/>'
              f'<path d="M-2,-17.6 C-3,-13 -3,-10 -2.4,-7.4" stroke="{L}" stroke-width="0.9" fill="none"/>'
              f'<path d="M-6,-14 C-3,-16.6 2,-17 6,-15.6" stroke="{R.clareia(cor("detalhe"), 0.35)}" stroke-width="1.5" fill="none" stroke-linecap="round"/>')
    elif pelo == "rabo":
        g += (f'<path d="M-11.2,-5 C-12.6,-12 -6,-18 1.6,-17.4 C8.4,-16.8 11.8,-10 9.6,-2 L7.4,1 C6.8,-4 4.6,-7.6 1.6,-8.6 '
              f'C-2,-6 -7,-5.4 -11.2,-5 Z" fill="{cb}" stroke="{L}" stroke-width="{W}" stroke-linejoin="round"/>'
              f'<path d="M-4,-14.6 C0,-16.2 5,-15.4 8,-12" stroke="{R.clareia(cb, 0.35)}" stroke-width="1.6" fill="none" stroke-linecap="round"/>')
    # rosto
    ex, ey = -6.4, -1.6
    sobr = lambda d: f'<path d="{d}" stroke="{cb2}" stroke-width="1.9" fill="none" stroke-linecap="round"/>'  # noqa: E731
    gota = '<path d="M-8,-12 C-9.4,-9.6 -9.6,-8.2 -8,-7.8 C-6.6,-8.2 -6.8,-9.6 -8,-12 Z" fill="#9fd6f5" stroke="#3c7fa8" stroke-width="0.8"/>'
    if rosto == "forca":
        g += f'<path d="M{ex - 2.6},{ey - 1} L{ex},{ey + 0.6} L{ex + 2.4},{ey - 1.2}" stroke="{L}" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
        g += sobr(f"M{ex - 3},{ey - 5} L{ex + 2.6},{ey - 3}")
        g += '<path d="M-11,4.4 L-6,4.2 L-6.2,7.4 L-10.8,7.6 Z" fill="#fff" stroke="#1d1820" stroke-width="1.2" stroke-linejoin="round"/><path d="M-11,5.9 h4.8 M-8.6,4.3 v3.2" stroke="#1d1820" stroke-width="0.7"/>'
        g += f'<ellipse cx="-4.2" cy="2.6" rx="2.6" ry="1.4" fill="#e0574a" opacity="0.45"/>' + gota
    elif rosto == "susto":
        g += f'<ellipse cx="{ex}" cy="{ey}" rx="2.6" ry="3.2" fill="#fff" stroke="{L}" stroke-width="1.2"/><circle cx="{ex - 0.6}" cy="{ey}" r="0.95" fill="{L}"/>'
        g += sobr(f"M{ex - 3},{ey - 6} Q{ex},{ey - 8.4} {ex + 3},{ey - 6.2}")
        g += '<ellipse cx="-9" cy="6.4" rx="1.8" ry="2.4" fill="#5a1a14" stroke="#1d1820" stroke-width="1.1"/>' + gota
    elif rosto == "sem_graca":
        g += f'<path d="M{ex - 2.6},{ey + 0.4} Q{ex},{ey - 2.4} {ex + 2.6},{ey + 0.4}" stroke="{L}" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
        g += sobr(f"M{ex - 3},{ey - 4.6} Q{ex},{ey - 6.4} {ex + 3},{ey - 4.4}")
        g += f'<path d="M-10.6,5.6 Q-8,7.4 -5.6,5.2" stroke="{L}" stroke-width="1.4" fill="none" stroke-linecap="round"/>'
        g += '<ellipse cx="-4.4" cy="2.8" rx="2.6" ry="1.3" fill="#e0574a" opacity="0.5"/>' + gota
    else:
        g += f'<path d="M{ex - 2.4},{ey} Q{ex},{ey - 3} {ex + 2.4},{ey} Q{ex},{ey + 2.6} {ex - 2.4},{ey} Z" fill="#fff" stroke="{L}" stroke-width="1.1"/>'
        g += f'<circle cx="{ex - 0.8}" cy="{ey}" r="1.3" fill="{L}"/><circle cx="{ex - 1.2}" cy="{ey - 0.5}" r="0.4" fill="#fff"/>'
        g += sobr(f"M{ex - 3},{ey - 4.6} Q{ex},{ey - 6} {ex + 3},{ey - 4.8}")
        g += f'<path d="M-10.6,5.8 Q-8.6,6.8 -6.6,5.6" stroke="{L}" stroke-width="1.3" fill="none" stroke-linecap="round"/>'
    if C.get("cilios") and rosto != "forca":
        g += f'<path d="M{ex - 2.4},{ey - 0.6} l-1.6,-1.2 M{ex - 1.4},{ey - 1.6} l-1,-1.6" stroke="{L}" stroke-width="0.9"/>'
    return g + "</g>"


def desenha(p):
    J = R.esqueleto(p)
    s = []
    grip = bool(p.get("mao_p"))

    def perna(l):
        longe = l == "l"
        c, c2 = cor("calca", longe), cor("calca", longe, 1)
        s.append(tenis(J["tornozelo_" + l], J["pe_ang_" + l], longe))
        if C.get("bermuda"):  # canela de fora + meia
            jo, to = J["joelho_" + l], J["tornozelo_" + l]
            s.append(membro(jo, to, 9, 7.5, 0.4, 2.4, cor("pele", longe), cor("pele", longe, 1)))
            s.append(membro((to[0] + (jo[0] - to[0]) * 0.18, to[1] + (jo[1] - to[1]) * 0.18), to, 8.2, 8.4, 0, 0, "#f1efe8", "#cfcac0"))
            mid = (jo[0] + (to[0] - jo[0]) * 0.22, jo[1] + (to[1] - jo[1]) * 0.22)
            s.append(membro(J["quadril_" + l], mid, 15, 13, 1.6, 1.0, c, c2, True))
        else:
            s.append(membro(J["joelho_" + l], J["tornozelo_" + l], 11, 10, 0.6, 2.0, c, c2))
            s.append(membro(J["quadril_" + l], J["joelho_" + l], 14.5, 11.5, 1.6, 1.0, c, c2, True))

    def braco(l):
        longe = l == "l"
        o, cot, m = J["ombro_" + l], J["cotovelo_" + l], J["pulso_" + l]
        cm, cm2 = cor("camisa", longe), cor("camisa", longe, 1)
        s.append(mao(m, cot, longe, grip and t_agarra(p)))
        if C["manga"] == "longa":
            s.append(membro(cot, m, 9.2, 8.2, 0.4, 0.8, cm, cm2))
            pu = (cot[0] + (m[0] - cot[0]) * 0.82, cot[1] + (m[1] - cot[1]) * 0.82)
            s.append(membro(pu, m, 8.6, 8.4, 0, 0, cor("detalhe", longe), cor("detalhe", longe, 1)))
            s.append(membro(o, cot, 11.5, 9.6, 1.0, 0.6, cm, cm2, True))
        else:
            s.append(membro(cot, m, 7.6, 6.2, 1.0, 0.3, cor("pele", longe), cor("pele", longe, 1)))
            s.append(membro(o, cot, 8.6, 7.6, 0.8, 0.4, cor("pele", longe), cor("pele", longe, 1)))
            meio = (o[0] + (cot[0] - o[0]) * 0.5, o[1] + (cot[1] - o[1]) * 0.5)
            s.append(membro(o, meio, 12.5, 11, 0.8, 0.8, cm, cm2))

    braco("l")
    perna("l")
    perna("p")
    s.append(membro(J["ombro"], J["pescoco"], 7.2, 6.6, 0, 0, cor("pele"), cor("pele", i=1)))
    s.append(tronco(J, p))
    if C.get("gola"):
        o = J["ombro"]
        s.append(f'<path d="M{o[0] - 5:.1f},{o[1] - 1:.1f} q5,3.4 9,0" stroke="{cor("detalhe")}" stroke-width="2.6" fill="none" stroke-linecap="round"/>')
    s.append(cabeca(J["cabeca"], p["tronco"] * 0.5 + p.get("cabeca", 0), p.get("rosto", "neutro")))
    braco("p")
    return "".join(s), J


def t_agarra(p):
    return p.get("_agarra", False)


def sombra(p, J, chao_y):
    s = ""
    for l in ("p", "l"):
        t = J["tornozelo_" + l]
        alt = max(0.0, chao_y - (t[1] + R.TORNOZELO))
        r = max(5.0, 16 - alt * 0.3)
        s += f'<ellipse cx="{t[0] - 9:.1f}" cy="{chao_y + 2:.1f}" rx="{r:.1f}" ry="{r * 0.26:.1f}" fill="#000" opacity="{max(0.12, 0.6 - alt * 0.02):.2f}" filter="url(#borrao)"/>'
    corpo = desenha(p)[0]
    s += (f'<g opacity="0.3" filter="url(#borrao2)"><g transform="translate(0 {chao_y:.1f}) matrix(1 0 -0.35 -0.38 0 0) translate(0 {-chao_y:.1f})">'
          f'<g style="fill:#000;stroke:#000">{corpo.replace("fill=", "data-f=").replace("stroke=", "data-s=")}</g></g></g>')
    return s
