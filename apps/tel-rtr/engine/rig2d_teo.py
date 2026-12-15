"""Arte no estilo do Universo do Téo (cast.ts), versão adulta, para o rig 2D em Python:
cabeça redonda 3/4, olhos grandes brancos com pupila pequena, cabelo de mechas, membros em tubo (sem junta quebrando),
uma tinta escura, cor chapada com sombra suave, bochecha rosada. Mesmo esqueleto/poses de rig2d.py.
"""
import math

import rig2d as R

INK = "#2b2330"
LW = 1.7

PERSONAGENS = {
    "caio": {"pele": ("#e2a77c", "#c48760"), "camisa": ("#e0463a", "#b8342b"), "calca": ("#33476e", "#263655"),
             "tenis": ("#f3f1ec", "#cfccc4"), "cabelo": "#1d1a22", "pelo": "espetado"},
    "duda": {"pele": ("#9c6a4a", "#7e5238"), "camisa": ("#3f9a5c", "#2e7746"), "calca": ("#c7b48c", "#a69168"),
             "tenis": ("#2c2c33", "#1c1c21"), "cabelo": "#1a120e", "pelo": "black", "oculos": True},
    "beto": {"pele": ("#f0b994", "#d29772"), "camisa": ("#8b929c", "#69707a"), "calca": ("#2a2d35", "#1b1d23"),
             "tenis": ("#f3f1ec", "#cfccc4"), "cabelo": "#5a3a24", "pelo": "bone", "bone": "#2f6fc0", "barba": True},
    "lu": {"pele": ("#f2c6a6", "#d7a580"), "camisa": ("#8a52cf", "#6b3ba8"), "calca": ("#4f6f9e", "#3c577e"),
           "tenis": ("#f6f4ef", "#d3d0c8"), "cabelo": "#6b3a1e", "pelo": "rabo"},
}
C = PERSONAGENS["caio"]
R.EST["cab_k"] = 1.45  # cabeça maior que no rig v1 (o centro sobe junto)


def usar(nome):
    global C
    C = PERSONAGENS[nome]


def cor(k, longe=False, i=0):
    c = C[k][i]
    return R.escurece(c, 0.82) if longe else c


def pts(ps):
    return " ".join(f"{x:.1f},{y:.1f}" for x, y in ps)


def tubo(ps, w, c):
    """Membro em tubo: contorno + miolo + sombra (direita) e brilho (esquerda) por dentro: volume sem quebrar junta."""
    P = pts(ps)
    q = lambda dx, dy: pts([(x + dx, y + dy) for x, y in ps])  # noqa: E731
    return (f'<polyline points="{P}" fill="none" stroke="{INK}" stroke-width="{w + 2 * LW:.1f}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<polyline points="{P}" fill="none" stroke="{c}" stroke-width="{w:.1f}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<polyline points="{q(w * 0.22, w * 0.05)}" fill="none" stroke="{R.escurece(c, 0.78)}" stroke-width="{w * 0.5:.1f}" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>'
            f'<polyline points="{q(-w * 0.24, -w * 0.06)}" fill="none" stroke="{R.clareia(c, 0.28)}" stroke-width="{w * 0.22:.1f}" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>')


def meio(a, b, u):
    return (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)


def tenis(tor, ang, longe):
    t = cor("tenis", longe)
    x, y = tor
    return (f'<g transform="translate({x:.1f} {y:.1f}) rotate({ang:.1f})">'
            f'<path d="M4,-4.5 C3,-7 -4,-7 -6,-3.5 C-13,-3 -19,-1 -19.5,3 C-19.6,5.6 -17,6.6 -14,6.6 L4.5,6.6 C6.6,6.6 7,4 6.4,1 Z" '
            f'fill="{t}" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/>'
            f'<path d="M-19.3,4 L6.6,4" stroke="{INK}" stroke-width="1"/></g>')


def mao(m, longe):
    return f'<circle cx="{m[0]:.1f}" cy="{m[1]:.1f}" r="3.8" fill="{cor("pele", longe)}" stroke="{INK}" stroke-width="{LW}"/>'


def tronco(J, p):
    q = J["quadril"]
    c, c2 = cor("camisa"), cor("camisa", i=1)
    g = f'<g transform="translate({q[0]:.1f} {q[1]:.1f}) rotate({-p["tronco"]:.1f}) scale(1.28 1)">'
    g += f'<path d="M-8.5,-3 L8.5,-3 L9,6 L-9,6 Z" fill="{cor("calca")}" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/>'
    corpo = "M-9.5,4 C-10.5,-10 -11,-32 -9,-46 C-7,-53 7,-53 9,-46 C10.6,-32 10.4,-10 9.5,4 C3,5.6 -3,5.6 -9.5,4 Z"
    g += f'<path d="{corpo}" fill="{c}"/>'
    g += f'<path d="M2.5,-52 C7,-51 9.8,-48 10,-40 C10.6,-28 10.4,-10 9.5,4 C7,4.8 5,5.1 3,5.2 C4.5,-12 4.5,-36 2.5,-52 Z" fill="{c2}"/>'
    g += f'<path d="{corpo}" fill="none" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/>'
    g += f'<path d="M-4.5,-50.5 Q0,-46.5 4.5,-50.5" fill="none" stroke="{INK}" stroke-width="1.2"/>'  # gola
    return g + "</g>"


def cabeca(c, ang, rosto):
    pe, ps = cor("pele"), cor("pele", i=1)
    cb = C["cabelo"]
    g = f'<g transform="translate({c[0]:.1f} {c[1]:.1f}) rotate({-ang:.1f}) scale(1.08)">'
    pelo = C["pelo"]
    if pelo == "rabo":
        g += f'<path d="M9,-8 C18,-9 20,2 16,9 C14,12 11,12 11,9 C13,4 12,-2 8,-3 Z" fill="{cb}" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/>'
    # orelha atrás + crânio redondo com queixo um pouco para a frente (rosto de adulto)
    cranio = "M-12.5,-3 C-12.5,-12 -5,-16 1,-16 C8.5,-16 13,-10 13,-2 C13,6 8,12 0,13 C-5,13.6 -10,11.6 -12,7.6 C-13.4,5 -13.4,1 -12.5,-3 Z"
    g += f'<path d="{cranio}" fill="{pe}"/>'
    g += f'<path d="M6,-13 C11,-10 13.4,-4 12.6,2 C11.8,8 7.4,12 1,13 C6.5,9 9,2 6,-13 Z" fill="{ps}" opacity="0.8"/>'
    if C.get("barba"):
        g += f'<path d="M-12,7.6 C-10,11.6 -5,13.6 0,13 C5,12.4 8,10 9.6,6.6 C5,9 -4,9.6 -12,6 Z" fill="{cb}" opacity="0.55"/>'
    g += f'<path d="{cranio}" fill="none" stroke="{INK}" stroke-width="{LW}"/>'
    g += f'<path d="M5.6,-2.6 C10,-4.4 11,4 6.4,4.2" fill="{pe}" stroke="{INK}" stroke-width="{LW}"/>'  # orelha
    # nariz (3/4 para a esquerda)
    g += f'<path d="M-12.4,0.4 C-15.6,2.4 -15,5 -12,4.8" fill="{pe}" stroke="{INK}" stroke-width="1.3" stroke-linecap="round"/>'
    # cabelo
    if pelo == "espetado":
        g += (f'<path d="M-12.8,-4 L-16,-8 L-11.6,-9 L-13,-15 L-7,-12.6 L-6,-20 L-1,-14.6 L2,-21.4 L4.6,-14.6 L10,-18.6 L9.8,-12 '
              f'L15.4,-11.6 L12.4,-6.6 L14.6,-1.6 L10.6,-2 C9,-8 4,-10 -2,-9.6 C-6,-9.4 -10,-7.4 -12.8,-4 Z" fill="{cb}" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/>')
    elif pelo == "black":  # cabelo crespo volumoso
        g += (f'<path d="M-13,-3 C-17,-8 -14,-16 -8,-18 C-5,-23 4,-23 7,-19 C13,-19 17,-13 15,-6 C17,-2 15,2 12,2 '
              f'C11,-5 6,-9 -1,-9.4 C-6,-9.4 -10,-7 -13,-3 Z" fill="{cb}" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/>')
    elif pelo == "bone":
        g += f'<path d="M7,-8 C11,-7 13,-3 12.6,1 L10,1 C9.6,-3 8,-5 6,-6 Z" fill="{cb}"/>'
        g += (f'<path d="M-13,-5 C-13,-14 -5,-18.6 1.5,-18.4 C8.6,-18 13.6,-12 13.4,-4.6 C5,-7.6 -5,-7.8 -13,-5 Z" fill="{C["bone"]}" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/>'
              f'<path d="M-12,-6 C-16,-6.6 -21.5,-5.8 -23,-4 C-19.4,-2.2 -15,-2.8 -11.4,-3.4 Z" fill="{R.escurece(C["bone"], 0.8)}" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/>')
    elif pelo == "rabo":
        g += (f'<path d="M-13.2,-3 C-14,-12 -6,-18.4 1.6,-18 C9,-17.6 14,-11 13,-2.6 L10.6,1 C10,-5 6.6,-8.6 1,-9.4 '
              f'C-2,-6.6 -7,-5.4 -13.2,-3 Z" fill="{cb}" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/>')
    # olhos: perto (maior) e longe (atrás do nariz)
    ol, ox, oy = (-5.6, -1.4), -11.0, -1.2
    def olho(cx, cy, rx, ry, pup=True, px_=-1.2, pr=1.25):
        s = f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#fff" stroke="{INK}" stroke-width="1.3"/>'
        if pup:
            s += f'<circle cx="{cx + px_}" cy="{cy + 0.3}" r="{pr}" fill="{INK}"/>'
        return s
    sob = lambda d: f'<path d="{d}" stroke="{INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/>'  # noqa: E731
    gota = '<path d="M-14,-14 C-15.6,-11.4 -15.8,-9.8 -14,-9.4 C-12.4,-9.8 -12.6,-11.4 -14,-14 Z" fill="#a8dcf7" stroke="#3a7ca6" stroke-width="0.8"/>'
    if rosto == "forca":
        g += sob(f"M{ol[0] - 3},{ol[1] - 1} L{ol[0]},{ol[1] + 1} L{ol[0] + 3},{ol[1] - 1.2}") + sob(f"M{ox - 1.6},{oy - 1} L{ox + 0.4},{oy + 0.8}")
        g += sob(f"M{ol[0] - 3.4},{ol[1] - 6} L{ol[0] + 3},{ol[1] - 3.6}")
        g += f'<path d="M-11.4,5.6 L-5.6,5.4 L-5.8,8.6 L-11,8.8 Z" fill="#fff" stroke="{INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M-11.2,7.1 h5.5" stroke="{INK}" stroke-width="0.7"/>' + gota
        g += '<ellipse cx="-3" cy="3.6" rx="2.6" ry="1.5" fill="#e8665a" opacity="0.5"/>'
    elif rosto == "susto":
        g += olho(ol[0], ol[1], 3.8, 4.4, True, -0.6, 0.9) + olho(ox, oy, 2.3, 3.8, True, -0.4, 0.8)
        g += sob(f"M{ol[0] - 3.4},{ol[1] - 7} Q{ol[0]},{ol[1] - 9.6} {ol[0] + 3.4},{ol[1] - 7.4}")
        g += f'<ellipse cx="-8.6" cy="7.6" rx="2" ry="2.6" fill="#6a2018" stroke="{INK}" stroke-width="1.1"/>' + gota
    elif rosto == "sem_graca":
        g += sob(f"M{ol[0] - 3},{ol[1] + 0.6} Q{ol[0]},{ol[1] - 2.6} {ol[0] + 3},{ol[1] + 0.6}") + sob(f"M{ox - 1.6},{oy + 0.6} Q{ox},{oy - 1.6} {ox + 1},{oy}")
        g += sob(f"M{ol[0] - 3.4},{ol[1] - 5.6} Q{ol[0]},{ol[1] - 7.4} {ol[0] + 3.4},{ol[1] - 5.4}")
        g += sob("M-11.4,6.4 Q-8.6,8.6 -5.6,6.2")
        g += '<ellipse cx="-3" cy="3.8" rx="2.8" ry="1.5" fill="#e8665a" opacity="0.6"/>' + gota
    else:
        g += olho(ol[0], ol[1], 3.4, 4.0) + olho(ox, oy, 2.1, 3.5, True, -0.6, 1.0)
        g += sob(f"M{ol[0] - 3},{ol[1] - 6} Q{ol[0]},{ol[1] - 7.4} {ol[0] + 3},{ol[1] - 6}")
        g += sob("M-11,6.6 Q-8.6,7.8 -6.4,6.4")
        g += '<ellipse cx="-3" cy="3.8" rx="2.6" ry="1.4" fill="#e8665a" opacity="0.4"/>'
    if C.get("oculos"):
        g += (f'<circle cx="{ol[0]}" cy="{ol[1]}" r="4.8" fill="none" stroke="{INK}" stroke-width="1.4"/>'
              f'<path d="M{ol[0] - 4.8},{ol[1]} L{ox + 1.6},{oy} M{ol[0] + 4.8},{ol[1] - 0.6} L6,-2" stroke="{INK}" stroke-width="1.4" fill="none"/>')
    return g + "</g>"


def desenha(p):
    J = R.esqueleto(p)
    s = []

    def perna(l):
        longe = l == "l"
        s.append(tenis(J["tornozelo_" + l], J["pe_ang_" + l], longe))
        s.append(tubo([J["quadril_" + l], J["joelho_" + l], J["tornozelo_" + l]], 11.0, cor("calca", longe)))

    def braco(l):
        longe = l == "l"
        o, c, m = J["ombro_" + l], J["cotovelo_" + l], J["pulso_" + l]
        s.append(tubo([o, c, m], 6.6, cor("pele", longe)))
        s.append(mao(m, longe))
        s.append(tubo([meio(o, c, 0.08), meio(o, c, 0.55)], 12.0, cor("camisa", longe, 1 if longe else 0)))

    braco("l")
    perna("l")
    perna("p")
    s.append(tubo([J["ombro"], J["pescoco"]], 5, cor("pele")))
    s.append(tronco(J, p))
    s.append(cabeca(J["cabeca"], p["tronco"] * 0.5 + p.get("cabeca", 0), p.get("rosto", "neutro")))
    braco("p")
    return "".join(s), J


def sombra(p, J, chao_y):
    s = ""
    for l in ("p", "l"):
        t = J["tornozelo_" + l]
        alt = max(0.0, chao_y - (t[1] + R.TORNOZELO))
        r = max(5.0, 14 - alt * 0.3)
        s += f'<ellipse cx="{t[0] - 6:.1f}" cy="{chao_y + 2:.1f}" rx="{r:.1f}" ry="{r * 0.26:.1f}" fill="#000" opacity="{max(0.12, 0.6 - alt * 0.02):.2f}" filter="url(#borrao)"/>'
    corpo = desenha(p)[0]
    s += ('<filter id="preto" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/>'
          '<feGaussianBlur stdDeviation="1.6"/></filter>'
          f'<g opacity="0.3"><g transform="translate(0 {chao_y:.1f}) matrix(1 0 -0.35 -0.38 0 0) translate(0 {-chao_y:.1f})">'
          f'<g filter="url(#preto)">{corpo}</g></g></g>')
    return s
