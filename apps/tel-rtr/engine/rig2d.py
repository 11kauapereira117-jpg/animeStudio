"""Rig 2D articulado (SVG) do personagem original do canal: adulto, corpo fino, cabeça pequena, camiseta, calça e tênis.
Ombro/cotovelo/punho e quadril/joelho/tornozelo com IK de 2 ossos: pés plantados não deslizam e as mãos seguem alvos.

Pose (dict):
  quadril (x, y) px | tronco graus (0 = em pé, + = inclina para a frente) | cabeca graus
  pe_p / pe_l: (x, y, ang) tornozelo perto/longe da câmera | mao_p / mao_l: (x, y) ou None (usa braco_*)
  braco_p / braco_l: (ombro_graus, cotovelo_graus) quando a mão está solta | rosto: neutro|forca|susto|sem_graca
Frente = -x (olha para a esquerda). Escala: 100 px = 1 m (no fundo 540×960).
"""
import math

PRETO = "#1b1a1f"
TRACO = 2.6
# (luz, sombra) — perto da câmera; o lado de longe usa a versão escurecida
COR = {
    "pele": ("#d99a70", "#b97a52"),
    "camiseta": ("#2f8f5b", "#236e45"),  # verde (camiseta lisa, sem marca)
    "calca": ("#2c3550", "#1f263b"),
    "tenis": ("#f2f2f0", "#c9c9c6"),
    "sola": ("#5b5b60", "#454549"),
    "cabelo": ("#3a2416", "#2a190f"),
}
# medidas (px, 1 m = 100 px): adulto de ~1,75 m, cabeça pequena (~1/8)
TRONCO, PESCOCO, CABECA = 52.0, 7.0, 23.0
COXA, CANELA, TORNOZELO = 45.0, 43.0, 6.0
BRACO, ANTEBRACO = 30.0, 27.0
OMBRO_DX = 2.0
# estilo (muda com usar(nome)): borda externa, luz de volume, cabeça, manga, olhos, cabelo/boné
EST = {"borda": None, "luz": False, "cab_k": 1.0, "manga": "curta", "olho": "ponto", "cabelo": "curto", "faixa": 0.36}
ESTILOS = {
    "contorno": {"traco": 3.0, "preto": "#121014", "borda": ("#121014", 1.4), "luz": True, "cab_k": 1.22, "manga": "longa",
                 "olho": "grande", "cor": {"pele": ("#eab48a", "#c98f63"), "camiseta": ("#f6c531", "#d29a10"), "punho": ("#1f8a4c", "#166638"),
                                           "calca": ("#20232b", "#14161b"), "cabelo": ("#2b1a10", "#1c110a")}},
    "adesivo": {"traco": 2.4, "preto": "#1b1a1f", "borda": ("#ffffff", 3.2), "luz": True, "cab_k": 1.12, "manga": "longa",
                "cor": {"pele": ("#d99a70", "#b97a52"), "camiseta": ("#d9473c", "#a8322a"), "punho": ("#a8322a", "#83251f"),
                        "calca": ("#3f6394", "#2d4a72"), "tenis": ("#2a2a2e", "#1c1c1f"), "sola": ("#f2f2f0", "#cfcfcb"),
                        "cabelo": ("#1e1410", "#120c09")}},
    "realista": {"traco": 1.5, "preto": "#3a2a22", "luz": True, "faixa": 0.46, "cabelo": "bone",
                 "cor": {"pele": ("#c98b62", "#9f6644"), "camiseta": ("#8d939b", "#646a72"), "calca": ("#34465f", "#222f40"),
                         "cabelo": ("#b8322a", "#8a2219"), "tenis": ("#e9e6df", "#b7b3aa"), "sola": ("#7b6a58", "#5c4f41")}},
    "cabecao": {"traco": 2.8, "preto": "#2e2240", "borda": ("#2e2240", 1.2), "luz": True, "cab_k": 1.6, "olho": "grande",
                "cor": {"pele": ("#f0c09a", "#d39a72"), "camiseta": ("#ff8a2a", "#e0661a"), "calca": ("#5a6e33", "#435326"),
                        "cabelo": ("#a4471c", "#7c3312"), "tenis": ("#f4f1ea", "#c9c5bb")}},
}
COR["punho"] = COR["camiseta"]


def usar(nome):
    global PRETO, TRACO
    e = ESTILOS[nome]
    PRETO, TRACO = e.get("preto", PRETO), e.get("traco", TRACO)
    for k in ("borda", "luz", "cab_k", "manga", "olho", "cabelo", "faixa"):
        if k in e:
            EST[k] = e[k]
    COR.update(e.get("cor", {}))
    if "punho" not in e.get("cor", {}):
        COR["punho"] = COR["camiseta"]


def clareia(c, k=0.35):
    r, g, b = int(c[1:3], 16), int(c[3:5], 16), int(c[5:7], 16)
    return "#%02x%02x%02x" % tuple(int(v + (255 - v) * k) for v in (r, g, b))


def escurece(c, k=0.82):
    r, g, b = int(c[1:3], 16), int(c[3:5], 16), int(c[5:7], 16)
    return "#%02x%02x%02x" % (int(r * k), int(g * k), int(b * k))


def cor(nome, longe=False, i=0):
    c = COR[nome][i]
    return escurece(c) if longe else c


def rot(v, a):
    r = math.radians(a)
    return (v[0] * math.cos(r) - v[1] * math.sin(r), v[0] * math.sin(r) + v[1] * math.cos(r))


def add(a, b):
    return (a[0] + b[0], a[1] + b[1])


def dist(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])


def ik(raiz, alvo, a, b, dobra):
    """IK analítico de 2 ossos. dobra=+1/-1 escolhe para que lado a junta dobra. Devolve (junta, ponta, erro_px)."""
    dx, dy = alvo[0] - raiz[0], alvo[1] - raiz[1]
    d = math.hypot(dx, dy)
    dd = max(abs(a - b) + 1e-3, min(a + b - 1e-3, d))
    cos_a = (a * a + dd * dd - b * b) / (2 * a * dd)
    ang = math.atan2(dy, dx) + dobra * math.acos(max(-1, min(1, cos_a)))
    j = (raiz[0] + a * math.cos(ang), raiz[1] + a * math.sin(ang))
    u = math.atan2(alvo[1] - j[1], alvo[0] - j[0]) if d > a + b - 1e-3 else math.atan2(alvo[1] - j[1], alvo[0] - j[0])
    p = (j[0] + b * math.cos(u), j[1] + b * math.sin(u))
    return j, p, max(0.0, d - (a + b))


def fk(raiz, ang_ombro, ang_cot, a, b):
    """Ângulos em graus a partir de 'para baixo'; + gira para a frente (-x)."""
    j = add(raiz, rot((0, a), ang_ombro))
    p = add(j, rot((0, b), ang_ombro + ang_cot))
    return j, p


def capsula(p0, p1, l0, l1, c, c2=None, lado=1):
    """Peça entre duas juntas (largura l0→l1), contorno preto e uma faixa de sombra discreta de um lado."""
    ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
    nx, ny = -math.sin(ang), math.cos(ang)
    pts = [(p0[0] + nx * l0 / 2, p0[1] + ny * l0 / 2), (p1[0] + nx * l1 / 2, p1[1] + ny * l1 / 2),
           (p1[0] - nx * l1 / 2, p1[1] - ny * l1 / 2), (p0[0] - nx * l0 / 2, p0[1] - ny * l0 / 2)]
    d = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    s = (f'<circle cx="{p0[0]:.1f}" cy="{p0[1]:.1f}" r="{l0 / 2:.1f}" fill="{c}" stroke="{PRETO}" stroke-width="{TRACO}"/>'
         f'<circle cx="{p1[0]:.1f}" cy="{p1[1]:.1f}" r="{l1 / 2:.1f}" fill="{c}" stroke="{PRETO}" stroke-width="{TRACO}"/>'
         f'<polygon points="{d}" fill="{c}" stroke="{PRETO}" stroke-width="{TRACO}" stroke-linejoin="round"/>')
    if c2:  # sombra: terço do lado escolhido, sem contorno
        k = EST["faixa"] * lado
        q = [pts[0] if lado > 0 else pts[3], pts[1] if lado > 0 else pts[2]]
        q += [(p1[0] + nx * l1 / 2 * (1 - 2 * abs(k)) * (1 if lado > 0 else -1), p1[1] + ny * l1 / 2 * (1 - 2 * abs(k)) * (1 if lado > 0 else -1)),
              (p0[0] + nx * l0 / 2 * (1 - 2 * abs(k)) * (1 if lado > 0 else -1), p0[1] + ny * l0 / 2 * (1 - 2 * abs(k)) * (1 if lado > 0 else -1))]
        s += f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in q)}" fill="{c2}"/>'
        if EST["luz"]:  # luz de volume do outro lado (dá corpo sem ficar "realista")
            h = [pts[3], pts[2], (p1[0] - nx * l1 * 0.22, p1[1] - ny * l1 * 0.22), (p0[0] - nx * l0 * 0.22, p0[1] - ny * l0 * 0.22)]
            s += f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in h)}" fill="{clareia(c)}" opacity="0.55"/>'
        # junta "limpa" por cima da emenda (sem linha atravessando)
        s += f'<circle cx="{p0[0]:.1f}" cy="{p0[1]:.1f}" r="{l0 / 2 - TRACO / 2:.1f}" fill="{c}"/>'
    return s


def tenis(tornozelo, ang, longe):
    """Tênis branco de sola cinza, bico para a frente (-x)."""
    x, y = tornozelo
    def P(px, py):
        return add((x, y), rot((px, py), ang))
    corpo = [P(4, -4), P(-3, -6), P(-14, -3), P(-22, 1), P(-24, 5), P(6, 5), P(7, 0)]
    sola = [P(-24, 5), P(6, 5), P(6, 8), P(-23, 8)]
    f = lambda ps: " ".join(f"{a:.1f},{b:.1f}" for a, b in ps)  # noqa: E731
    return (f'<polygon points="{f(sola)}" fill="{cor("sola", longe)}" stroke="{PRETO}" stroke-width="{TRACO}" stroke-linejoin="round"/>'
            f'<polygon points="{f(corpo)}" fill="{cor("tenis", longe)}" stroke="{PRETO}" stroke-width="{TRACO}" stroke-linejoin="round"/>'
            f'<polyline points="{f([P(-6, -4.5), P(-11, -2.5)])}" stroke="{PRETO}" stroke-width="1.4" fill="none"/>')


def cabeca(c, ang, rosto):
    """Cabeça pequena de perfil (olha para -x): oval, cabelo curto, orelha, nariz, olho e boca conforme o rosto."""
    x, y = c
    k = EST["cab_k"]
    g = f'<g transform="rotate({-ang:.1f} {x:.1f} {y:.1f}) translate({x:.1f} {y:.1f}) scale({k}) translate({-x:.1f} {-y:.1f})">'
    g += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="9.5" ry="12" fill="{cor("pele")}" stroke="{PRETO}" stroke-width="{TRACO}"/>'
    g += f'<path d="M{x - 10.5:.1f},{y + 1:.1f} l-3.2,1.2 l3,2.2 z" fill="{cor("pele")}" stroke="{PRETO}" stroke-width="{TRACO * 0.8:.1f}" stroke-linejoin="round"/>'  # nariz
    g += (f'<path d="M{x - 9.8:.1f},{y - 4:.1f} C{x - 9:.1f},{y - 14:.1f} {x + 8:.1f},{y - 16:.1f} {x + 10.2:.1f},{y - 3:.1f} '
          f'L{x + 9:.1f},{y + 4:.1f} C{x + 5:.1f},{y - 2:.1f} {x + 2:.1f},{y - 7:.1f} {x - 9.8:.1f},{y - 4:.1f} z" '
          f'fill="{cor("cabelo")}" stroke="{PRETO}" stroke-width="{TRACO}" stroke-linejoin="round"/>')
    if EST["cabelo"] == "bone":  # boné: copa + aba para a frente
        g += (f'<path d="M{x - 10:.1f},{y - 3:.1f} C{x - 9:.1f},{y - 15:.1f} {x + 8:.1f},{y - 17:.1f} {x + 10.4:.1f},{y - 3:.1f} z" '
              f'fill="{cor("cabelo")}" stroke="{PRETO}" stroke-width="{TRACO}" stroke-linejoin="round"/>'
              f'<path d="M{x - 9:.1f},{y - 4:.1f} l-9,1.6 l0.6,2.2 l9.6,-0.6 z" fill="{cor("cabelo", i=1)}" stroke="{PRETO}" stroke-width="{TRACO}" stroke-linejoin="round"/>')
    g += f'<ellipse cx="{x + 3.5:.1f}" cy="{y + 1:.1f}" rx="2.2" ry="3" fill="{cor("pele", i=1)}" stroke="{PRETO}" stroke-width="1.6"/>'  # orelha
    ex, ey = x - 5.5, y - 0.5
    if rosto == "forca":
        g += f'<path d="M{ex - 2.5:.1f},{ey - 1:.1f} l2.5,1.5 l2.5,-1.5" stroke="{PRETO}" stroke-width="1.8" fill="none"/>'
        g += f'<path d="M{ex - 3:.1f},{ey - 4.5:.1f} l5,1.6" stroke="{PRETO}" stroke-width="1.8"/>'
        g += f'<rect x="{x - 9.5:.1f}" y="{y + 5:.1f}" width="6" height="3.2" rx="0.8" fill="#fff" stroke="{PRETO}" stroke-width="1.4"/>'
        g += f'<path d="M{x - 9.5:.1f},{y + 6.6:.1f} h6" stroke="{PRETO}" stroke-width="0.9"/>'
    elif rosto == "susto":
        g += f'<circle cx="{ex:.1f}" cy="{ey - 0.5:.1f}" r="2.6" fill="#fff" stroke="{PRETO}" stroke-width="1.4"/>'
        g += f'<circle cx="{ex - 0.8:.1f}" cy="{ey - 0.5:.1f}" r="1.1" fill="{PRETO}"/>'
        g += f'<path d="M{ex - 3:.1f},{ey - 6:.1f} q3,-2 5.5,0" stroke="{PRETO}" stroke-width="1.6" fill="none"/>'
        g += f'<ellipse cx="{x - 7:.1f}" cy="{y + 6.5:.1f}" rx="1.8" ry="2.4" fill="#5a1a14" stroke="{PRETO}" stroke-width="1.3"/>'
    elif rosto == "sem_graca":
        g += f'<path d="M{ex - 2.5:.1f},{ey:.1f} q2.5,-2.5 5,0" stroke="{PRETO}" stroke-width="1.8" fill="none"/>'
        g += f'<path d="M{x - 9:.1f},{y + 6:.1f} q3,2.6 6,0" stroke="{PRETO}" stroke-width="1.6" fill="none"/>'
        g += f'<ellipse cx="{x - 4:.1f}" cy="{y + 3.5:.1f}" rx="2.4" ry="1.3" fill="#e56b5b" opacity="0.55"/>'
    elif EST["olho"] == "grande":
        g += f'<ellipse cx="{ex:.1f}" cy="{ey:.1f}" rx="2.4" ry="3.1" fill="#fff" stroke="{PRETO}" stroke-width="1.2"/>'
        g += f'<ellipse cx="{ex - 0.9:.1f}" cy="{ey + 0.3:.1f}" rx="1.3" ry="1.8" fill="{PRETO}"/><circle cx="{ex - 1.3:.1f}" cy="{ey - 0.4:.1f}" r="0.45" fill="#fff"/>'
        g += f'<path d="M{ex - 2.5:.1f},{ey - 4.8:.1f} q2.5,-1.2 5,0" stroke="{PRETO}" stroke-width="1.6" fill="none"/>'
        g += f'<path d="M{x - 9:.1f},{y + 6.5:.1f} q2.5,1.4 5,0" stroke="{PRETO}" stroke-width="1.5" fill="none"/>'
    else:
        g += f'<ellipse cx="{ex:.1f}" cy="{ey:.1f}" rx="1.3" ry="1.8" fill="{PRETO}"/>'
        g += f'<path d="M{ex - 2.5:.1f},{ey - 4:.1f} q2.5,-1.2 5,0" stroke="{PRETO}" stroke-width="1.6" fill="none"/>'
        g += f'<path d="M{x - 9:.1f},{y + 6.5:.1f} q2.5,1 5,0" stroke="{PRETO}" stroke-width="1.5" fill="none"/>'
    return g + "</g>"


def esqueleto(p):
    """Calcula todas as juntas da pose. Devolve dict de pontos + erros de IK (px)."""
    q = p["quadril"]
    ombro = add(q, rot((OMBRO_DX, -TRONCO), -p["tronco"]))  # + inclina para a frente (-x)
    pesc = add(ombro, rot((0, -PESCOCO), -(p["tronco"] * 0.6 + p.get("cabeca", 0) * 0.4)))
    cab = add(pesc, rot((1.5, -CABECA * 0.5 * EST["cab_k"]), -(p["tronco"] * 0.5 + p.get("cabeca", 0))))
    J = {"quadril": q, "ombro": ombro, "pescoco": pesc, "cabeca": cab, "erro": 0.0}
    for lado in ("p", "l"):
        ox = {"p": (-1.5, 0), "l": (1.5, 0)}[lado]
        ql = add(q, ox)
        pe = p["pe_" + lado]
        tor = (pe[0], pe[1] - TORNOZELO)
        joelho, tor2, err = ik(ql, tor, COXA, CANELA, 1)  # joelho aponta para a frente (-x)
        J["joelho_" + lado], J["tornozelo_" + lado], J["pe_ang_" + lado] = joelho, tor2, pe[2]
        J["erro"] = max(J["erro"], err)
        ol = add(ombro, ox)
        m = p.get("mao_" + lado)
        if m:
            cot, pulso, err = ik(ol, m, BRACO, ANTEBRACO, -1)  # cotovelo para trás/baixo
            J["erro"] = max(J["erro"], err)
        else:
            a1, a2 = p["braco_" + lado]
            cot, pulso = fk(ol, a1 + p["tronco"] * 0.2, a2, BRACO, ANTEBRACO)
        J["cotovelo_" + lado], J["pulso_" + lado], J["ombro_" + lado], J["quadril_" + lado] = cot, pulso, ol, ql
    return J


def desenha(p):
    """SVG do personagem na pose p (ordem: lado de longe, corpo, lado de perto, cabeça)."""
    J = esqueleto(p)
    s = []

    def perna(l):
        longe = l == "l"
        s.append(capsula(J["quadril_" + l], J["joelho_" + l], 13, 11, cor("calca", longe), cor("calca", longe, 1), 1))
        s.append(capsula(J["joelho_" + l], J["tornozelo_" + l], 11, 9.5, cor("calca", longe), cor("calca", longe, 1), 1))
        s.append(tenis(J["tornozelo_" + l], J["pe_ang_" + l], longe))

    def braco(l):
        longe = l == "l"
        o, c, m = J["ombro_" + l], J["cotovelo_" + l], J["pulso_" + l]
        if EST["manga"] == "longa":
            pu = (c[0] + (m[0] - c[0]) * 0.8, c[1] + (m[1] - c[1]) * 0.8)
            s.append(capsula(c, pu, 9.5, 8.5, cor("camiseta", longe), cor("camiseta", longe, 1), 1))
            s.append(capsula(pu, (c[0] + (m[0] - c[0]) * 0.9, c[1] + (m[1] - c[1]) * 0.9), 9, 8.5, cor("punho", longe), None))
            s.append(capsula(o, c, 12, 10, cor("camiseta", longe), cor("camiseta", longe, 1), 1))
        else:
            s.append(capsula(c, m, 7.5, 6.5, cor("pele", longe), cor("pele", longe, 1), 1))
            meio = ((o[0] + c[0] * 1.2) / 2.2, (o[1] + c[1] * 1.2) / 2.2)
            s.append(capsula(o, c, 8.5, 7.5, cor("pele", longe), cor("pele", longe, 1), 1))
            s.append(capsula(o, meio, 12, 11, cor("camiseta", longe), cor("camiseta", longe, 1), 1))  # manga curta
        s.append(f'<circle cx="{m[0]:.1f}" cy="{m[1]:.1f}" r="4.6" fill="{cor("pele", longe)}" stroke="{PRETO}" stroke-width="{TRACO}"/>')

    braco("l")
    perna("l")
    # tronco: camiseta solta (mais larga no peito), barra sobre o quadril
    q, o = J["quadril"], J["ombro"]
    s.append(capsula(q, add(q, rot((0, 4), -p["tronco"])), 17, 16, cor("calca"), None))  # cintura da calça
    s.append(capsula(add(q, rot((0, 3), -p["tronco"])), o, 20, 22, cor("camiseta"), cor("camiseta", i=1), 1))
    perna("p")
    s.append(capsula(o, J["pescoco"], 6.5, 6.5, cor("pele"), cor("pele", i=1), 1))
    if COR["punho"] != COR["camiseta"]:  # gola da camisa de time
        s.append(f'<circle cx="{o[0]:.1f}" cy="{o[1]:.1f}" r="5" fill="{cor("punho")}" stroke="{PRETO}" stroke-width="{TRACO * 0.8:.1f}"/>')
    s.append(cabeca(J["cabeca"], p["tronco"] * 0.5 + p.get("cabeca", 0), p.get("rosto", "neutro")))
    braco("p")
    return "".join(s), J


def sombra(p, J, chao_y, alpha=0.32, comp=0.38):
    """Sombra integrada: contato embaixo de cada pé + silhueta achatada para baixo (sol atrás, como no fundo)."""
    s = ""
    for l in ("p", "l"):
        t = J["tornozelo_" + l]
        alt = max(0.0, chao_y - (t[1] + TORNOZELO))
        r = max(4.0, 14 - alt * 0.3)
        s += f'<ellipse cx="{t[0] - 8:.1f}" cy="{chao_y + 1.5:.1f}" rx="{r:.1f}" ry="{r * 0.28:.1f}" fill="#000" opacity="{max(0.1, 0.55 - alt * 0.02):.2f}" filter="url(#borrao)"/>'
    corpo = desenha(p)[0]
    s += (f'<g opacity="{alpha}" filter="url(#borrao2)"><g transform="translate(0 {chao_y:.1f}) matrix(1 0 -0.35 {-comp} 0 0) translate(0 {-chao_y:.1f})">'
          f'<g style="fill:#000;stroke:#000">{corpo.replace("fill=", "data-f=").replace("stroke=", "data-s=")}</g></g></g>')
    return s


def defs():
    b = EST["borda"]
    f = ""
    if b:  # borda externa em volta do boneco inteiro (destaca do fundo)
        f = (f'<filter id="borda" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="{b[1]}" result="d"/>'
             f'<feFlood flood-color="{b[0]}"/><feComposite in2="d" operator="in" result="c"/><feMerge><feMergeNode in="c"/><feMergeNode in="SourceGraphic"/></feMerge></filter>')
    return DEFS.replace("</defs>", f + "</defs>")


DEFS = ('<defs><filter id="borrao" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>'
        '<filter id="borrao2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter></defs>')
