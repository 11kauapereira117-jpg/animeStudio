"""Boneco 2D chapado (contorno preto grosso, formas retas, cor lisa + uma sombra) com esqueleto simples.

svg(pose, x, y, escala) -> <g> SVG. Pose = dict de ângulos em graus (0 = segmento apontando para baixo),
positivo gira para a frente (direção para onde ele olha, +x quando lado=1).
Chaves: tronco, pescoco, cabeca, ombroF, cotoveloF, ombroT, cotoveloT, quadrilF, joelhoF, quadrilT, joelhoT,
        boca ('sorri'|'aberta'|'forca'|'triste'|'reta'), olhos ('abertos'|'fechados'|'arregalados'), lado (1|-1), agacha (px).
"""
import math

PRETO = "#151318"
TRACO = 9
COR = {
    "pele": ("#e0a47a", "#c4855c"),
    "moletom": ("#f07a1c", "#cf5f0c"),
    "calca": ("#25325a", "#1a2444"),
    "tenis": ("#2a2a2e", "#18181b"),
    "cabelo": ("#5a3418", "#3f2210"),
}


def _rot(p, a):
    r = math.radians(a)
    return (p[0] * math.cos(r) - p[1] * math.sin(r), p[0] * math.sin(r) + p[1] * math.cos(r))


def _seg(x, y, ang, comp, l0, l1, cor, sombra=True):
    """Segmento reto que afina de l0 a l1, começando em (x,y) e apontando 'ang' (0 = para baixo)."""
    a = math.radians(ang)
    dx, dy = -math.sin(a), math.cos(a)
    nx, ny = dy, -dx
    pts = [(x + nx * l0 / 2, y + ny * l0 / 2), (x + dx * comp + nx * l1 / 2, y + dy * comp + ny * l1 / 2),
           (x + dx * comp - nx * l1 / 2, y + dy * comp - ny * l1 / 2), (x - nx * l0 / 2, y - ny * l0 / 2)]
    d = " ".join(f"{px:.1f},{py:.1f}" for px, py in pts)
    s = f'<polygon points="{d}" fill="{COR[cor][0]}" stroke="{PRETO}" stroke-width="{TRACO}" stroke-linejoin="round"/>'
    if sombra:  # faixa de sombra num dos lados
        q = [pts[0], pts[1], ((pts[1][0] * 2 + pts[2][0]) / 3, (pts[1][1] * 2 + pts[2][1]) / 3), ((pts[0][0] * 2 + pts[3][0]) / 3, (pts[0][1] * 2 + pts[3][1]) / 3)]
        s = s[:-2] + "/>" + f'<polygon points="{" ".join(f"{px:.1f},{py:.1f}" for px, py in q)}" fill="{COR[cor][1]}" opacity="0.9"/>'
        s += f'<polygon points="{d}" fill="none" stroke="{PRETO}" stroke-width="{TRACO}" stroke-linejoin="round"/>'
    junta = f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{l0 / 2 - 1:.1f}" fill="{COR[cor][0]}" stroke="{PRETO}" stroke-width="{TRACO}"/>'
    return junta + s, (x + dx * comp, y + dy * comp)


def _mao(x, y, ang, fechada=False):
    a = ang
    p = [(-13, 0), (13, 0), (15, 30), (-13, 32)]
    pp = [_rot(q, a) for q in p]
    d = " ".join(f"{x + px:.1f},{y + py:.1f}" for px, py in pp)
    pol = f'<polygon points="{d}" fill="{COR["pele"][0]}" stroke="{PRETO}" stroke-width="{TRACO - 2}" stroke-linejoin="round"/>'
    t0, t1 = _rot((14, 6), a), _rot((26, 18), a)
    pol += f'<line x1="{x + t0[0]:.1f}" y1="{y + t0[1]:.1f}" x2="{x + t1[0]:.1f}" y2="{y + t1[1]:.1f}" stroke="{PRETO}" stroke-width="{TRACO - 1}" stroke-linecap="round"/>'
    pol += f'<line x1="{x + t0[0]:.1f}" y1="{y + t0[1]:.1f}" x2="{x + t1[0]:.1f}" y2="{y + t1[1]:.1f}" stroke="{COR["pele"][0]}" stroke-width="{TRACO - 6}" stroke-linecap="round"/>'
    return pol


def _cabeca(cx, cy, ang, boca, olhos):
    """Cabeça quadradona, cabelo em bloco com franja de lado, olho, sobrancelha, boca grande."""
    g = [f'<g transform="translate({cx:.1f} {cy:.1f}) rotate({ang:.1f})">']
    g.append(f'<path d="M-62,-10 L-58,-92 Q-50,-118 0,-120 L44,-116 Q66,-104 66,-70 L70,8 Q66,40 30,46 L-28,46 Q-60,40 -62,-10 Z" fill="{COR["pele"][0]}" stroke="{PRETO}" stroke-width="{TRACO}" stroke-linejoin="round"/>')
    g.append(f'<path d="M-62,-10 L-58,-92 Q-50,-118 -10,-120 L-14,44 L-28,46 Q-60,40 -62,-10 Z" fill="{COR["pele"][1]}" opacity="0.7"/>')
    g.append(f'<path d="M-50,-20 Q-66,-26 -62,-4 Q-58,10 -46,4" fill="{COR["pele"][0]}" stroke="{PRETO}" stroke-width="{TRACO - 2}"/>')  # orelha
    g.append(f'<path d="M-66,-30 L-66,-100 Q-60,-138 0,-140 L50,-134 Q76,-122 74,-88 L64,-70 L30,-92 L36,-70 L-2,-96 L-10,-74 L-30,-90 L-40,-36 Z" fill="{COR["cabelo"][0]}" stroke="{PRETO}" stroke-width="{TRACO}" stroke-linejoin="round"/>')
    g.append(f'<path d="M-40,-120 L20,-126 M-48,-104 L30,-110" stroke="{COR["cabelo"][1]}" stroke-width="7" stroke-linecap="round"/>')
    if olhos == "fechados":
        g.append(f'<path d="M14,-44 Q26,-36 38,-44" fill="none" stroke="{PRETO}" stroke-width="7" stroke-linecap="round"/>')
    else:
        r = 9 if olhos == "arregalados" else 6
        g.append(f'<ellipse cx="28" cy="-44" rx="{r}" ry="{r + 3}" fill="{PRETO}"/>')
    sob = {"forca": "M8,-66 L44,-56", "triste": "M10,-58 L42,-66", "arregalados": "M10,-72 L44,-74"}.get(boca if boca in ("forca", "triste") else olhos, "M10,-64 L44,-64")
    g.append(f'<path d="{sob}" stroke="{PRETO}" stroke-width="9" stroke-linecap="round"/>')
    if boca == "sorri":
        g.append(f'<path d="M-6,0 Q30,34 62,4 Q40,8 -6,0 Z" fill="#fff" stroke="{PRETO}" stroke-width="7" stroke-linejoin="round"/>')
    elif boca == "aberta":
        g.append(f'<ellipse cx="34" cy="12" rx="17" ry="20" fill="#5a1414" stroke="{PRETO}" stroke-width="7"/>')
    elif boca == "forca":
        g.append(f'<rect x="2" y="0" width="58" height="22" rx="6" fill="#fff" stroke="{PRETO}" stroke-width="7"/><path d="M2,11 L60,11 M18,0 L18,22 M32,0 L32,22 M46,0 L46,22" stroke="{PRETO}" stroke-width="3"/>')
    elif boca == "triste":
        g.append(f'<path d="M8,18 Q32,0 56,16" fill="none" stroke="{PRETO}" stroke-width="8" stroke-linecap="round"/>')
    else:
        g.append(f'<path d="M10,10 L54,8" stroke="{PRETO}" stroke-width="8" stroke-linecap="round"/>')
    g.append("</g>")
    return "".join(g)


PADRAO = dict(tronco=0, pescoco=0, cabeca=0, ombroF=10, cotoveloF=12, ombroT=-8, cotoveloT=8, quadrilF=6, joelhoF=4,
              quadrilT=-6, joelhoT=4, boca="sorri", olhos="abertos", lado=1, agacha=0, maoF_fechada=False)


def svg(pose=None, x=0.0, y=0.0, escala=1.0):
    """(x, y) = ponto entre os pés no chão. Altura ~ 620 px na escala 1."""
    P = dict(PADRAO, **(pose or {}))
    s = P["lado"]
    A = lambda k: P[k]  # noqa: E731
    COXA, CANELA, TRONCO, BRACO, ANTE = 135, 130, 190, 120, 110
    def pe_rel(qk, jk):  # posição do pé em relação ao quadril
        a1, a2 = math.radians(-A(qk)), math.radians(-A(qk) + A(jk))
        return (-COXA * math.sin(a1) - CANELA * math.sin(a2), COXA * math.cos(a1) + CANELA * math.cos(a2))
    # o pé mais baixo sempre encosta no chão (y=0): nunca afunda nem flutua
    quadril = (0.0, -max(pe_rel("quadrilF", "joelhoF")[1], pe_rel("quadrilT", "joelhoT")[1]))
    partes_tras, partes_frente = [], []

    def perna(qk, jk, dest):
        p, j = _seg(*quadril, -A(qk), COXA, 52, 44, "calca")
        p2, pe = _seg(*j, -A(qk) + A(jk), CANELA, 44, 38, "calca")
        tenis = f'<path d="M{pe[0] - 22:.1f},{pe[1] - 14:.1f} L{pe[0] + 52:.1f},{pe[1] - 8:.1f} Q{pe[0] + 62:.1f},{pe[1] + 12:.1f} {pe[0] + 40:.1f},{pe[1] + 14:.1f} L{pe[0] - 24:.1f},{pe[1] + 14:.1f} Z" fill="{COR["tenis"][0]}" stroke="{PRETO}" stroke-width="{TRACO}" stroke-linejoin="round"/>'
        tenis += f'<path d="M{pe[0] - 24:.1f},{pe[1] + 8:.1f} L{pe[0] + 54:.1f},{pe[1] + 8:.1f}" stroke="#ddd" stroke-width="5"/>'
        dest.append(p + p2 + tenis)

    perna("quadrilT", "joelhoT", partes_tras)
    ombro_rel = _rot((0, -TRONCO + 18), A("tronco"))
    ombro = (quadril[0] + ombro_rel[0], quadril[1] + ombro_rel[1])

    def braco(ok, ck, dest, fechada):
        a1 = A("tronco") - A(ok)
        a2 = a1 - A(ck)
        p, cot = _seg(*ombro, a1, BRACO, 46, 40, "moletom")
        p2, pul = _seg(*cot, a2, ANTE, 40, 34, "moletom")
        punho = f'<circle cx="{pul[0]:.1f}" cy="{pul[1]:.1f}" r="15" fill="{COR["moletom"][1]}" stroke="{PRETO}" stroke-width="{TRACO - 2}"/>'
        dest.append(p + p2 + punho + _mao(pul[0], pul[1], a2, fechada))

    braco("ombroT", "cotoveloT", partes_tras, False)
    # tronco: moletom trapezoidal com bolso e capuz
    t = A("tronco")
    c = [_rot(q, t) for q in ((-50, 10), (54, 10), (64, -TRONCO + 10), (-60, -TRONCO + 4))]
    corpo = " ".join(f"{quadril[0] + px:.1f},{quadril[1] + py:.1f}" for px, py in c)
    tronco = f'<polygon points="{corpo}" fill="{COR["moletom"][0]}" stroke="{PRETO}" stroke-width="{TRACO}" stroke-linejoin="round"/>'
    sb = [_rot(q, t) for q in ((-50, 10), (-14, 10), (-20, -TRONCO + 6), (-60, -TRONCO + 4))]
    tronco += f'<polygon points="{" ".join(f"{quadril[0] + px:.1f},{quadril[1] + py:.1f}" for px, py in sb)}" fill="{COR["moletom"][1]}"/>'
    bol = [_rot(q, t) for q in ((-20, -18), (40, -18), (34, -70), (-14, -70))]
    tronco += f'<polygon points="{" ".join(f"{quadril[0] + px:.1f},{quadril[1] + py:.1f}" for px, py in bol)}" fill="none" stroke="{PRETO}" stroke-width="5" stroke-linejoin="round"/>'
    tronco += f'<polygon points="{corpo}" fill="none" stroke="{PRETO}" stroke-width="{TRACO}" stroke-linejoin="round"/>'
    cab = (ombro[0] + _rot((0, -30), t + A("pescoco"))[0], ombro[1] + _rot((0, -30), t + A("pescoco"))[1])
    pesc, _ = _seg(*ombro, t + A("pescoco") + 180, 34, 34, 34, "pele", sombra=False)
    cabeca = _cabeca(cab[0], cab[1] - 40, t + A("pescoco") + A("cabeca"), P["boca"], P["olhos"])
    gola = f'<path d="M{ombro[0] - 40:.1f},{ombro[1] + 4:.1f} Q{ombro[0]:.1f},{ombro[1] + 26:.1f} {ombro[0] + 44:.1f},{ombro[1] + 4:.1f}" fill="none" stroke="{PRETO}" stroke-width="7"/>'
    perna("quadrilF", "joelhoF", partes_frente)
    frente_braco = []
    braco("ombroF", "cotoveloF", frente_braco, P["maoF_fechada"])
    corpo_svg = "".join(partes_tras) + pesc + tronco + gola + cabeca + "".join(partes_frente) + "".join(frente_braco)
    return f'<g transform="translate({x:.1f} {y:.1f}) scale({escala * s:.3f} {escala:.3f})">{corpo_svg}</g>'


POSES = {
    "parado": {},
    "forca": dict(tronco=40, pescoco=-38, cabeca=-8, ombroF=42, cotoveloF=8, ombroT=30, cotoveloT=10, quadrilF=78, joelhoF=105,
                  quadrilT=20, joelhoT=95, boca="forca", olhos="fechados", maoF_fechada=True),
    "susto": dict(tronco=-10, pescoco=-8, cabeca=-10, ombroF=165, cotoveloF=25, ombroT=150, cotoveloT=30, quadrilF=12, joelhoF=4,
                  quadrilT=-14, joelhoT=6, boca="aberta", olhos="arregalados"),
    "triste": dict(tronco=10, pescoco=22, cabeca=10, ombroF=2, cotoveloF=4, ombroT=-4, cotoveloT=4, boca="triste", olhos="abertos"),
    "aponta": dict(tronco=-4, ombroF=95, cotoveloF=5, ombroT=-12, cotoveloT=30, boca="aberta", olhos="abertos"),
}

if __name__ == "__main__":
    import sys
    out = sys.argv[1] if len(sys.argv) > 1 else "boneco2d.svg"
    W, H = 1700, 760
    gs = "".join(svg(POSES[n], 170 + i * 340, 720, 0.95) for i, n in enumerate(POSES))
    open(out, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}"><rect width="100%" height="100%" fill="#e8e8e8"/>{gs}</svg>')
