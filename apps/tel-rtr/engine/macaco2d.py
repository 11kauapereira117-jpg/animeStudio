"""Episódio do macaco hidráulico em 2D (estilo Universo do Téo, adulto) sobre a rua realista + explicação em 2D,
câmera sempre mexendo (empurra, soco no corte, tremidinha), no ritmo HOWCOME. Narração/sons: out/macaco/final_pt.mp4.
Uso (em apps/tel-rtr): python3 engine/macaco2d.py [--quadro T] [--de A --ate B]
  -> out/macaco2d/png/f%04d.png ; depois: python3 engine/montar_macaco3d.py --png out/macaco2d/png --textos story/macaco2d.textos.json --saida out/macaco2d_final.mp4
"""
import math
import os
import subprocess
import sys
from multiprocessing import Pool

sys.argv_original = list(sys.argv)
sys.argv = sys.argv[:1]  # o módulo do teste lê argv: aqui não
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rig2d as R  # noqa: E402
import rig2d_teo as A  # noqa: E402
import rig2d_teste as T  # noqa: E402

sys.argv = sys.argv_original
A.usar("caio")
T.DES = A
T.FUNDO = os.path.abspath("out/macaco2d/fundo.png")  # o rsvg só lê imagens da pasta do svg
T.CARRO = os.path.abspath("out/macaco2d/carro.png")
OUT = "out/macaco2d"
RX, RY = 540, 960
FPS, N = 30, 2755
PNEU = os.path.abspath(f"{OUT}/pneu.png")
INK = A.INK
OLEO, OLEO2 = "#f2a516", "#c97c06"

clamp, lin, ease, lerp, chaves = T.clamp, T.lin, T.ease, T.lerp, T.chaves


def ef(t, a, b):
    return ease(lin(t, a, b))


# ---------------------------------------------------------------- câmera
def camera(t, st, cx, cy, z, cx2=None, cy2=None, z2=None, dur=1.0, tremor=1.0):
    """Leva (cx,cy) ao centro útil da tela com zoom z -> (cx2,cy2,z2) ao longo da cena; soco de entrada; tremidinha."""
    u = ease(clamp(st / dur))
    x = lerp(cx, cx2 if cx2 is not None else cx, u)
    y = lerp(cy, cy2 if cy2 is not None else cy, u)
    zz = lerp(z, z2 if z2 is not None else z, u)
    zz *= 1 + 0.06 * (1 - ease(clamp(st / 0.3)))  # soco no corte
    x += tremor * (1.3 * math.sin(t * 1.7) + 0.6 * math.sin(t * 4.3))
    y += tremor * (1.0 * math.cos(t * 1.3) + 0.5 * math.sin(t * 3.7))
    return f'translate(270 470) scale({zz:.4f}) translate({-x:.2f} {-y:.2f})'


def svg(cam, corpo, fundo="#f1e6d2", extra=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{RX}" height="{RY}">{R.DEFS}'
            f'<rect width="{RX}" height="{RY}" fill="{fundo}"/><g transform="{cam}">{corpo}</g>{extra}'
            f'<rect width="{RX}" height="{RY}" fill="url(#vinheta)"/></svg>')


VINHETA = ('<radialGradient id="vinheta" cx="50%" cy="48%" r="70%"><stop offset="60%" stop-color="#000" stop-opacity="0"/>'
           '<stop offset="100%" stop-color="#000" stop-opacity="0.35"/></radialGradient>'
           f'<linearGradient id="oleo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{OLEO2}"/><stop offset="0.35" stop-color="#ffc64a"/>'
           f'<stop offset="1" stop-color="{OLEO2}"/></linearGradient>'
           '<linearGradient id="vidro" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#bfe3f2" stop-opacity="0.55"/>'
           '<stop offset="0.3" stop-color="#ffffff" stop-opacity="0.5"/><stop offset="1" stop-color="#9ccfe6" stop-opacity="0.55"/></linearGradient>'
           '<linearGradient id="metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d838c"/><stop offset="0.4" stop-color="#e4e7ea"/>'
           '<stop offset="1" stop-color="#6c727b"/></linearGradient>')
R.DEFS = R.DEFS.replace("</defs>", VINHETA + "</defs>")


def fundo_plano(cor="#f1e6d2"):
    """Fundo da explicação: papel claro com grade suave (como quadro de desenho)."""
    s = f'<rect x="-2000" y="-2000" width="5000" height="5000" fill="{cor}"/>'
    s += "".join(f'<path d="M{x},-2000 V3000" stroke="#000" stroke-opacity="0.04" stroke-width="1.5"/>' for x in range(-1500, 2500, 60))
    s += "".join(f'<path d="M-2000,{y} H3000" stroke="#000" stroke-opacity="0.04" stroke-width="1.5"/>' for y in range(-1500, 2500, 60))
    return s


# ---------------------------------------------------------------- bonecos
def boneco(p, ox, oy, k):
    """Boneco (arte Téo) com o rig no espaço do teste: chão do rig (G) vai para (ox, oy), escala k."""
    corpo, J = A.desenha(p)
    m = f"matrix({k} 0 0 {k} {ox:.2f} {oy - k * T.G:.2f})"
    return f'<g transform="{m}">{A.sombra(p, J, T.G)}{corpo}</g>'


def p_rig(X, Y, ox, oy, k):
    return ((X - ox) / k, (Y - oy) / k + T.G)


def em_pe(x, maos=None, bracos=((-8, -10), (8, -10)), tronco=4.0, cabeca=0.0, rosto="neutro", abre=14, agacha=0.0, pe_ang=0):
    G = T.G
    alt = G - (R.COXA + R.CANELA + R.TORNOZELO) + 3 + agacha
    p = {"quadril": (x, alt), "tronco": tronco, "cabeca": cabeca, "rosto": rosto,
         "pe_p": (x - abre * 0.4, G, pe_ang), "pe_l": (x + abre * 0.6, G, pe_ang), "braco_p": bracos[0], "braco_l": bracos[1]}
    if maos:
        p["mao_p"], p["mao_l"] = maos
        p["_agarra"] = True
    return p


# ---------------------------------------------------------------- objetos 2D
def carro2d(xr, yg, k=1.0, ang=0.0, cor="#d9443a", dx=0.0, sobe=0.0, olhando=-1):
    """Carro 2D (hatch) de lado, frente para a esquerda; xr = para-choque traseiro, yg = chão. ang levanta a traseira
    (gira na roda da frente)."""
    c2 = R.escurece(cor, 0.8)
    L_ = 330
    fx = xr - L_ + 62  # roda da frente
    g = f'<g transform="translate({dx:.1f} {-sobe:.1f}) rotate({-ang:.2f} {fx * 1:.1f} {yg - 26:.1f})">'
    g = f'<g transform="translate({xr:.1f} {yg:.1f}) scale({k}) translate({-xr:.1f} {-yg:.1f})">' + g
    x0 = xr - L_
    corpo = (f"M{x0 + 6},{yg - 50} C{x0},{yg - 62} {x0 + 2},{yg - 86} {x0 + 30},{yg - 92} L{x0 + 110},{yg - 100} "
             f"C{x0 + 140},{yg - 150} {x0 + 170},{yg - 156} {x0 + 230},{yg - 154} C{xr - 40},{yg - 152} {xr - 14},{yg - 120} {xr - 4},{yg - 96} "
             f"C{xr + 2},{yg - 80} {xr + 2},{yg - 60} {xr - 4},{yg - 50} Z")
    g += f'<path d="{corpo}" fill="{cor}" stroke="{INK}" stroke-width="2.4" stroke-linejoin="round"/>'
    g += f'<path d="M{x0 + 8},{yg - 70} L{xr - 2},{yg - 74} L{xr - 3},{yg - 52} L{x0 + 7},{yg - 51} Z" fill="{c2}"/>'
    g += (f'<path d="M{x0 + 122},{yg - 100} C{x0 + 146},{yg - 140} {x0 + 168},{yg - 144} {x0 + 198},{yg - 144} L{x0 + 198},{yg - 100} Z" fill="#bfe1f0" stroke="{INK}" stroke-width="2"/>'
          f'<path d="M{x0 + 210},{yg - 144} C{xr - 50},{yg - 144} {xr - 30},{yg - 124} {xr - 22},{yg - 100} L{x0 + 210},{yg - 100} Z" fill="#bfe1f0" stroke="{INK}" stroke-width="2"/>'
          f'<rect x="{xr - 14}" y="{yg - 92}" width="10" height="16" rx="3" fill="#ffcf5a" stroke="{INK}" stroke-width="1.6"/>'
          f'<rect x="{x0 + 2}" y="{yg - 84}" width="12" height="12" rx="3" fill="#fff6c8" stroke="{INK}" stroke-width="1.6"/>')
    for wx in (x0 + 62, xr - 66):
        g += (f'<circle cx="{wx}" cy="{yg - 26}" r="26" fill="#26232b" stroke="{INK}" stroke-width="2.4"/>'
              f'<circle cx="{wx}" cy="{yg - 26}" r="13" fill="#c9ced6" stroke="{INK}" stroke-width="1.8"/>')
    return g + "</g></g>"


def pneu2d(x, y, r=34, murcho=0.0, ang=0.0):
    """Pneu solto (estepe). murcho 0..1 achata embaixo."""
    sy = 1 - 0.38 * murcho
    g = f'<g transform="translate({x:.1f} {y:.1f}) rotate({ang:.1f}) scale({1 + 0.18 * murcho:.3f} {sy:.3f})">'
    g += f'<circle r="{r}" fill="#26232b" stroke="{INK}" stroke-width="2.4"/>'
    g += "".join(f'<path d="M{r * math.cos(math.radians(a)) * 0.86:.1f},{r * math.sin(math.radians(a)) * 0.86:.1f} L{r * math.cos(math.radians(a)):.1f},{r * math.sin(math.radians(a)):.1f}" stroke="#4a4652" stroke-width="3"/>' for a in range(0, 360, 20))
    g += f'<circle r="{r * 0.55:.1f}" fill="#c9ced6" stroke="{INK}" stroke-width="2"/><circle r="{r * 0.16:.1f}" fill="#7d838c" stroke="{INK}" stroke-width="1.4"/>'
    return g + "</g>"


def seta(x1, y1, x2, y2, cor="#e5322d", w=5):
    a = math.atan2(y2 - y1, x2 - x1)
    h = w * 2.6
    p1 = (x2 - h * math.cos(a - 0.5), y2 - h * math.sin(a - 0.5))
    p2 = (x2 - h * math.cos(a + 0.5), y2 - h * math.sin(a + 0.5))
    return (f'<path d="M{x1:.1f},{y1:.1f} L{x2 - h * 0.6 * math.cos(a):.1f},{y2 - h * 0.6 * math.sin(a):.1f}" stroke="{INK}" stroke-width="{w + 3}" stroke-linecap="round"/>'
            f'<path d="M{x1:.1f},{y1:.1f} L{x2 - h * 0.6 * math.cos(a):.1f},{y2 - h * 0.6 * math.sin(a):.1f}" stroke="{cor}" stroke-width="{w}" stroke-linecap="round"/>'
            f'<path d="M{x2:.1f},{y2:.1f} L{p1[0]:.1f},{p1[1]:.1f} L{p2[0]:.1f},{p2[1]:.1f} Z" fill="{cor}" stroke="{INK}" stroke-width="1.8" stroke-linejoin="round"/>')


def circulo_marca(x, y, r, u, cor="#e5322d"):
    """Círculo vermelho que se desenha (destaque estilo HOWCOME)."""
    c = 2 * math.pi * r
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{cor}" stroke-width="6" stroke-linecap="round" '
            f'stroke-dasharray="{c * u:.1f} {c:.1f}" transform="rotate(-90 {x} {y})"/>')


def puff(x, y, t, n=5, cor="#ffffff"):
    s = ""
    for i in range(n):
        u = (t * 1.6 + i / n) % 1
        a = math.radians(-160 + i * 28)
        r0, r1 = 6 + 30 * u, 14 + 30 * u
        s += (f'<path d="M{x + r0 * math.cos(a):.1f},{y + r0 * math.sin(a):.1f} L{x + r1 * math.cos(a):.1f},{y + r1 * math.sin(a):.1f}" '
              f'stroke="{cor}" stroke-width="3" stroke-linecap="round" opacity="{1 - u:.2f}"/>')
    return s


def tijolo(x, y):
    return (f'<rect x="{x - 26}" y="{y - 60}" width="52" height="60" rx="3" fill="#c0563a" stroke="{INK}" stroke-width="2.4"/>'
            f'<path d="M{x - 26},{y - 40} H{x + 26} M{x - 26},{y - 20} H{x + 26} M{x},{y - 60} V{y - 40} M{x - 12},{y - 40} V{y - 20} M{x + 12},{y - 20} V{y}" stroke="#8a3a24" stroke-width="1.6"/>')


def cano(a, b, w=12, cor="#9aa3ad"):
    return (f'<path d="M{a[0]:.1f},{a[1]:.1f} L{b[0]:.1f},{b[1]:.1f}" stroke="{INK}" stroke-width="{w + 5}" stroke-linecap="round"/>'
            f'<path d="M{a[0]:.1f},{a[1]:.1f} L{b[0]:.1f},{b[1]:.1f}" stroke="{cor}" stroke-width="{w}" stroke-linecap="round"/>'
            f'<path d="M{a[0]:.1f},{a[1] - w * 0.2:.1f} L{b[0]:.1f},{b[1] - w * 0.2:.1f}" stroke="#e7ebef" stroke-width="{w * 0.25:.1f}" stroke-linecap="round" opacity="0.8"/>')


def chao_linha(y, x0=-2000, x1=3000):
    return (f'<rect x="{x0}" y="{y}" width="{x1 - x0}" height="900" fill="#d8c8a8"/>'
            f'<path d="M{x0},{y} H{x1}" stroke="{INK}" stroke-width="3"/>')


# ---------------------------------------------------------------- hidráulica
WX, WW = 170, 180  # cilindro largo: centro e largura interna
TX, TW = 420, 40  # cilindro fino
TOPO, BASE = 300, 600


def hidro(yw, yt, brilho=0.0, setas=0.0, cano_u=1.0, haste_t=True, aparece=(1, 1, 1)):
    """Dois cilindros de vidro ligados por baixo, cheios de óleo; pistões em yw (largo) e yt (fino)."""
    s = ""
    oc = OLEO if brilho <= 0 else f"rgb(255,{int(165 + 60 * brilho)},{int(22 + 90 * brilho)})"
    aw, at, ac = aparece
    # tubo de baixo
    if ac > 0:
        x1 = WX + (TX - WX) * cano_u
        s += f'<g opacity="{ac:.2f}"><rect x="{WX - 20}" y="{BASE - 6}" width="{x1 - WX + 40:.1f}" height="44" rx="10" fill="{oc}" stroke="{INK}" stroke-width="3"/></g>'
    for (cx, w, yp, a) in ((WX, WW, yw, aw), (TX, TW, yt, at)):
        if a <= 0:
            continue
        sc = 0.6 + 0.4 * a
        s += f'<g opacity="{min(1, a * 1.5):.2f}" transform="translate({cx} {BASE}) scale({sc:.3f}) translate({-cx} {-BASE})">'
        s += f'<rect x="{cx - w / 2}" y="{yp:.1f}" width="{w}" height="{BASE + 30 - yp:.1f}" fill="{oc}"/>'
        s += f'<rect x="{cx - w / 2}" y="{yp:.1f}" width="{w * 0.25:.1f}" height="{BASE + 30 - yp:.1f}" fill="#ffd77a" opacity="0.5"/>'
        s += f'<rect x="{cx - w / 2 - 8}" y="{TOPO}" width="{w + 16}" height="{BASE + 38 - TOPO}" rx="8" fill="url(#vidro)" stroke="{INK}" stroke-width="3"/>'
        # pistão + haste
        if cx == WX or haste_t:
            s += f'<rect x="{cx - w * 0.12:.1f}" y="{yp - 160:.1f}" width="{w * 0.24:.1f}" height="160" fill="url(#metal)" stroke="{INK}" stroke-width="2.4"/>'
        s += f'<rect x="{cx - w / 2 - 2}" y="{yp - 22:.1f}" width="{w + 4}" height="22" rx="4" fill="url(#metal)" stroke="{INK}" stroke-width="2.6"/>'
        s += "</g>"
    if setas > 0:  # pressão igual em todo lugar: setinhas iguais para fora
        pts = [(WX - WW / 2 + 4, y, 180) for y in range(int(yw + 40), BASE, 70)] + [(WX + WW / 2 - 4, y, 0) for y in range(int(yw + 40), BASE, 70)]
        pts += [(x, BASE + 34, 90) for x in range(WX - 60, TX + 1, 60)] + [(x, yw + 8, -90) for x in range(WX - 60, WX + 61, 60)]
        pts += [(TX - TW / 2 + 2, y, 180) for y in range(int(yt + 50), BASE, 80)] + [(TX + TW / 2 - 2, y, 0) for y in range(int(yt + 50), BASE, 80)]
        L_ = 20 * setas
        for x, y, a in pts:
            r = math.radians(a)
            s += seta(x, y, x + L_ * math.cos(r), y + L_ * math.sin(r), "#ffffff", 3)
    return s


def mao_grande(x, y):
    """Mão/dedo do boneco apertando de cima (pele do Caio)."""
    pe, ps = A.C["pele"]
    return (f'<g transform="translate({x:.1f} {y:.1f})">'
            f'<path d="M-18,-90 L-14,-30 L14,-30 L18,-90 Z" fill="{A.C["camisa"][0]}" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-22,-34 C-26,-10 -18,2 0,2 C18,2 26,-10 22,-34 Z" fill="{pe}" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-6,-6 C-6,-2 6,-2 6,-6" stroke="{ps}" stroke-width="2.4" fill="none"/></g>')


def saco_arroz(x, y, k=1.0):
    return (f'<g transform="translate({x:.1f} {y:.1f}) scale({k})">'
            f'<path d="M-30,0 C-34,-30 -28,-60 -22,-66 L22,-66 C28,-60 34,-30 30,0 Z" fill="#f4efe2" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-22,-66 L-16,-74 L16,-74 L22,-66" fill="#e3dccb" stroke="{INK}" stroke-width="2.4"/>'
            f'<rect x="-20" y="-46" width="40" height="22" rx="3" fill="#3b8f5a"/>'
            f'<text x="0" y="-30" font-family="Anton" font-size="15" text-anchor="middle" fill="#fff">ARROZ</text>'
            f'<text x="0" y="-8" font-family="Anton" font-size="13" text-anchor="middle" fill="{INK}">5 kg</text></g>')


# ---------------------------------------------------------------- rua (fundo realista)
def rua(t, p, dx=0.0, rot=0.0, lift=0.0, frente="", tras=""):
    """Rua realista: fundo + carro (pode subir/balançar) + boneco no chão certo + o que vier na frente."""
    car = (f'<g transform="translate({dx:.2f} {-lift:.2f}) rotate({-rot:.3f} {T.PIVO_IMG[0]:.1f} {T.PIVO_IMG[1]:.1f})">'
           f'<image href="{T.CARRO}" width="{RX}" height="{RY}"/></g>')
    bon = ""
    if p is not None:
        corpo, J = A.desenha(p)
        bon = f'<g transform="matrix({" ".join(f"{v:.5f}" for v in T.AF)})">{A.sombra(p, J, T.G)}{corpo}</g>'
    return f'<image href="{T.FUNDO}" width="{RX}" height="{RY}"/>{tras}{car}{bon}{frente}'


def ponto_carro(x, y, rot, lift=0.0):
    """Onde vai parar um ponto da lataria (imagem) quando o carro gira na roda da frente / sobe."""
    px, py = T.PIVO_IMG
    a = math.radians(-rot)
    vx, vy = x - px, y - py
    return (px + vx * math.cos(a) - vy * math.sin(a), py + vx * math.sin(a) + vy * math.cos(a) - lift)


def macaco_rua(rot, alavanca):
    """Macaco amarelo debaixo da traseira (coordenadas da imagem); alavanca 0..1 = cabo em cima/embaixo."""
    bx, by = 334, 556
    topo = ponto_carro(bx, 528, rot)[1]
    s = f'<rect x="{bx - 22}" y="{by - 8}" width="44" height="9" rx="2" fill="#d9a514" stroke="{INK}" stroke-width="2"/>'
    s += f'<rect x="{bx - 11}" y="{by - 36}" width="22" height="30" rx="3" fill="#f4c21c" stroke="{INK}" stroke-width="2"/>'
    s += f'<rect x="{bx - 5}" y="{topo:.1f}" width="10" height="{by - 36 - topo:.1f}" fill="url(#metal)" stroke="{INK}" stroke-width="1.8"/>'
    s += f'<rect x="{bx - 9}" y="{topo - 3:.1f}" width="18" height="5" rx="1" fill="#555" stroke="{INK}" stroke-width="1.4"/>'
    hx, hy = bx + 14, by - 22
    ang = math.radians(-24 + 30 * alavanca)
    ex, ey = hx + 62 * math.cos(ang), hy + 62 * math.sin(ang)
    s += cano((hx, hy), (ex, ey), 4, "#59606a")
    return s, (ex, ey)


# ---------------------------------------------------------------- as cenas
CENAS = []


def cena(a, b):
    def deco(fn):
        CENAS.append((a, b, fn))
        return fn
    return deco


@cena(0.0, 2.334)
def c01(t, st):
    tt = st / 2.334 * 1.05
    p, _, _ = T.pose(min(tt, 1.0))
    p["_agarra"] = False
    if st > 1.4:
        p["rosto"] = "susto"
        p["cabeca"] = -22 * ef(st, 1.4, 1.8)
    ar = puff(262, 540, st) if st < 1.6 else ""
    corpo = rua(t, p, frente=ar)
    return svg(camera(t, st, 360, 470, 1.55, 330, 490, 1.85, 2.3), corpo)


@cena(2.334, 4.688)
def c02(t, st):
    z = 1.0 + 0.22 * ease(clamp(st / 2.3))
    x = 270 + 6 * math.sin(t * 2.1)
    y = 520 + 40 * ease(clamp(st / 2.3))
    corpo = f'<image href="{PNEU}" width="{RX}" height="{RY}"/>'
    corpo += circulo_marca(300, 650, 140, ef(st, 0.5, 1.1)) if st > 0.5 else ""
    corpo += puff(470, 670, st, 6) if st < 1.8 else ""
    return svg(camera(t, st, x, y, z, tremor=1.6), corpo)


@cena(4.638, 9.854)
def c03(t, st):
    tt = 1.0 + st * 0.77
    p, _, _ = T.pose(tt)
    dx, rot = T.carro(tt)
    corpo = rua(t, p, dx, rot)
    if st < 2.9:
        cam = camera(t, st, 375, 470, 1.85, 365, 455, 2.0, 2.9)
    else:  # close na cara de esforço / no tombo
        J = R.esqueleto(p)
        hx, hy = T.tela(*J["cabeca"])
        cam = camera(t, st - 2.9, hx + 12, hy + 40, 3.3, dur=2.0, tremor=1.6)
    return svg(cam, corpo)


@cena(9.804, 17.468)
def c04(t, st):
    piv = (230, 580)
    th = lerp(7.7, -10, ef(st, 2.0, 6.5)) + 0.6 * math.sin(st * 22) * (lin(st, 2.0, 2.3) - lin(st, 6.3, 6.6))
    r = math.radians(th)
    fim = (piv[0] + 300 * math.cos(r), piv[1] - 300 * math.sin(r))
    car_end = (piv[0] - 80 * math.cos(r), piv[1] + 80 * math.sin(r))
    lift = max(0.0, 590.7 - car_end[1])
    entra = ef(st, 0.0, 0.8)
    corpo = fundo_plano() + chao_linha(640)
    corpo += carro2d(180, 640, ang=lift * 0.11, cor="#d9443a")
    corpo += tijolo(piv[0], 640) if entra > 0 else ""
    a = (lerp(-400, car_end[0], entra), car_end[1])
    b = (lerp(-100, fim[0], entra), fim[1])
    corpo += cano(a, b, 12)
    k = 0.95
    ox = fim[0] + 58
    mx, my = p_rig(fim[0] + 4, fim[1] - 2, ox, 640, k)
    p = em_pe(T.G and 362, ((mx, my), (mx + 3, my - 2)), tronco=lerp(10, 30, ef(st, 2, 3)), cabeca=-10,
              rosto="forca" if st > 2.2 else "neutro", abre=24, agacha=lerp(0, 18, ef(st, 2, 6.5)))
    p["quadril"] = (362 + 25, p["quadril"][1])
    p["pe_p"], p["pe_l"] = (375, T.G, 0), (402, T.G, 0)
    corpo += boneco(p, ox - 362 * k, 640, k)
    if st > 2.6:  # setas: longe = pouca força
        corpo += seta(fim[0] + 2, fim[1] - 70, fim[0] + 2, fim[1] - 24, "#2db84c", 4)
        corpo += f'<path d="M{piv[0]},{piv[1] + 24} H{fim[0]:.0f}" stroke="#2d7fd1" stroke-width="3" stroke-dasharray="8 6"/>'
    return svg(camera(t, st, 350, 540, 1.0, 360, 540, 1.08, 7.5), corpo)


@cena(17.418, 23.236)
def c05(t, st):
    piv = (230, 580)
    comp = lerp(300, 800, ef(st, 0.3, 2.6))
    r = math.radians(-10)
    fim = (piv[0] + comp * math.cos(r), piv[1] - comp * math.sin(r))
    car_end = (piv[0] - 80 * math.cos(r), piv[1] + 80 * math.sin(r))
    corpo = fundo_plano() + chao_linha(640)
    corpo += carro2d(180, 640, ang=24.6 * 0.11)
    corpo += tijolo(piv[0], 640) + cano(car_end, fim, 12)
    # régua de 10 m
    if st > 1.8:
        u = ef(st, 1.8, 2.6)
        corpo += (f'<path d="M{piv[0]},{700} H{piv[0] + (fim[0] - piv[0]) * u:.0f}" stroke="#2d7fd1" stroke-width="5"/>'
                  f'<path d="M{piv[0]},{685} V715 M{piv[0] + (fim[0] - piv[0]) * u:.0f},685 V715" stroke="#2d7fd1" stroke-width="5"/>')
    k = 0.95
    ox = fim[0] + 58
    mx, my = p_rig(fim[0] + 4, fim[1] - 2, ox, 640, k)
    p = em_pe(387, ((mx, my), (mx + 3, my - 2)), tronco=30, cabeca=-10 + 30 * ef(st, 4.0, 4.4), rosto="susto" if st > 4.1 else "forca", abre=24, agacha=18)
    p["pe_p"], p["pe_l"] = (375, T.G, 0), (402, T.G, 0)
    corpo += boneco(p, ox - 362 * k, 640, k)
    # carro que chega e buzina: a rua está travada
    cx = lerp(2300, fim[0] + 400, ef(st, 3.2, 4.3))
    corpo += carro2d(cx + 330, 640, cor="#3a74c9")
    if st > 4.3:
        corpo += puff(cx - 10, 560, st, 5, "#e5322d")
    return svg(camera(t, st, 340, 560, 1.15, 700, 520, 0.42, 3.0), corpo)


@cena(23.186, 26.7)
def c06(t, st):
    u = ef(st, 0.1, 1.2)
    corpo = fundo_plano("#f6ead6")
    if u < 1:
        corpo += f'<g opacity="{1 - u:.2f}" transform="translate(270 470) scale({1 - 0.8 * u:.3f}) translate(-270 -470)">{cano((40, 470), (500, 470), 16)}</g>'
    r = 90 * ef(st, 0.6, 1.6) * (1 + 0.04 * math.sin(st * 6))
    if r > 0:
        corpo += (f'<path d="M270,{470 - r * 1.7:.1f} C{270 + r * 0.4:.1f},{470 - r * 1.1:.1f} {270 + r:.1f},{470 - r * 0.4:.1f} {270 + r:.1f},{470 + r * 0.2:.1f} '
                  f'A{r:.1f},{r:.1f} 0 0 1 {270 - r:.1f},{470 + r * 0.2:.1f} C{270 - r:.1f},{470 - r * 0.4:.1f} {270 - r * 0.4:.1f},{470 - r * 1.1:.1f} 270,{470 - r * 1.7:.1f} Z" '
                  f'fill="url(#oleo)" stroke="{INK}" stroke-width="4"/>'
                  f'<ellipse cx="{270 - r * 0.4:.1f}" cy="{470 - r * 0.1:.1f}" rx="{r * 0.16:.1f}" ry="{r * 0.32:.1f}" fill="#fff" opacity="0.75"/>')
    return svg(camera(t, st, 270, 470, 1.0, 270, 460, 1.15, 3.4), corpo)


@cena(26.65, 33.594)
def c07(t, st):
    aw, ac, at = ef(st, 0.3, 0.9), ef(st, 1.0, 1.6), ef(st, 2.2, 2.8)
    corpo = fundo_plano() + hidro(330, 330, aparece=(aw, at, ac), cano_u=ac)
    if st > 3.6:
        corpo += seta(TX, 230, TX, 300, "#2db84c", 4) if st > 4.4 else ""
    return svg(camera(t, st, 300, 470, 1.25, 300, 470, 1.05, 6.9), corpo)


@cena(33.544, 39.12)
def c08(t, st):
    d = ef(st, 0.4, 2.4) * 120
    corpo = fundo_plano() + hidro(330 - d * (TW / WW) ** 2, 330 + d, brilho=ef(st, 1.0, 1.6) * (0.6 + 0.4 * math.sin(st * 9)),
                                  setas=ef(st, 2.6, 3.2))
    corpo += mao_grande(TX, 330 + d - 160)
    return svg(camera(t, st, 300, 470, 1.05, 330, 480, 1.18, 5.5), corpo)


@cena(39.07, 44.718)
def c09(t, st):
    corpo = fundo_plano("#efe4ff")
    cx, cy, Rr = 270, 470, 170
    corpo += f'<circle cx="{cx}" cy="{cy}" r="{Rr}" fill="{OLEO}" stroke="{INK}" stroke-width="5"/>'
    pos = [(cx + (x + (y % 2) * 0.5) * 58, cy + y * 50) for y in range(-4, 5) for x in range(-5, 6)]
    pos = sorted([q for q in pos if (q[0] - cx) ** 2 + (q[1] - cy) ** 2 < (Rr - 26) ** 2], key=lambda q: (q[0] - cx) ** 2 + (q[1] - cy) ** 2)[:20]
    pos.sort(key=lambda q: (q[1], q[0]))
    n = int(ef(st, 0.5, 2.6) * 20 + 0.001)
    for i, (x, y) in enumerate(pos[:n]):
        corpo += f'<circle cx="{x}" cy="{y}" r="24" fill="#ffd77a" stroke="{INK}" stroke-width="2.4"/><text x="{x}" y="{y + 7}" font-family="Anton" font-size="20" text-anchor="middle" fill="{INK}">{i + 1}</text>'
    if st > 3.0:
        u = ef(st, 3.0, 3.6)
        corpo += seta(cx, cy - Rr - 10, cx, cy - Rr - 10 - 120 * u, "#2db84c", 14)
    return svg(camera(t, st, 270, 470, 1.0, 270, 440, 1.1, 5.6), corpo)


def bomba(st, cabo, carga=None, carro_k=0.0, regua=False, d_fino=0.0):
    """Macaco 'aberto': hidráulica + cabo-alavanca no fino; cabo 0..1 (desce)."""
    piv = (TX - 34, 150)
    ang = math.radians(lerp(-14, 10, cabo))
    rod = (piv[0] + 34 * math.cos(ang), piv[1] + 34 * math.sin(ang))
    fim = (piv[0] + 340 * math.cos(ang), piv[1] + 340 * math.sin(ang))
    yt = rod[1] + 160
    yw = 330 - d_fino
    s = hidro(yw, yt, haste_t=True)
    s += f'<rect x="{piv[0] - 6}" y="{piv[1]}" width="12" height="{TOPO - piv[1]}" fill="#59606a" stroke="{INK}" stroke-width="2.4"/>'
    s += cano(piv, fim, 10, "#59606a") + f'<circle cx="{piv[0]}" cy="{piv[1]}" r="7" fill="#e5322d" stroke="{INK}" stroke-width="2.4"/>'
    if carro_k:
        s += f'<g transform="translate(0 {yw - 352:.1f})">{carro2d(WX + 92, 350, k=carro_k)}</g>'
    if carga:
        s += saco_arroz(fim[0] - 6, fim[1] - 4, 1.0)
    return s, piv, fim, rod


@cena(44.668, 51.372)
def c10(t, st):
    cabo = 0.5 + 0.5 * math.sin(st * 2.4) if st > 0.8 else 0.0
    corpo = fundo_plano()
    s, piv, fim, rod = bomba(st, cabo)
    corpo += s
    if st > 2.0:  # braços da alavanca: 1 e 10
        corpo += f'<path d="M{piv[0]},{piv[1] - 26} H{rod[0]:.0f}" stroke="#2d7fd1" stroke-width="5"/>'
        corpo += f'<path d="M{piv[0]},{piv[1] - 44} H{fim[0]:.0f}" stroke="#e5322d" stroke-width="5"/>'
    return svg(camera(t, st, 400, 380, 0.82, 420, 380, 0.76, 6.6), corpo)


@cena(51.322, 58.458)
def c11(t, st):
    desce = ef(st, 1.8, 4.6)
    corpo = fundo_plano()
    s, piv, fim, rod = bomba(st, desce, carga=st > 1.2, carro_k=0.62, d_fino=40 * desce)
    corpo += s
    return svg(camera(t, st, 420, 380, 0.76, 360, 380, 0.86, 7.0), corpo)


@cena(58.408, 65.064)
def c12(t, st):
    d = ef(st, 0.6, 3.6)
    corpo = fundo_plano() + hidro(330 - 6 * d, 330 + 200 * d)
    # réguas
    for x, y0, y1, cor in ((TX + 50, 330, 330 + 200 * d, "#e5322d"), (WX - WW / 2 - 40, 330, 330 - 6 * d, "#2db84c")):
        corpo += f'<rect x="{x - 8}" y="{TOPO - 10}" width="16" height="{BASE - TOPO + 20}" fill="#fff6d8" stroke="{INK}" stroke-width="2"/>'
        corpo += "".join(f'<path d="M{x - 8},{y} h{8 if (y - TOPO) % 50 else 14}" stroke="{INK}" stroke-width="1.4"/>' for y in range(TOPO, BASE + 1, 10))
        corpo += f'<path d="M{x},{y0} V{y1:.1f}" stroke="{cor}" stroke-width="6"/>'
    return svg(camera(t, st, 300, 470, 1.0, 300, 470, 1.12, 6.6), corpo)


@cena(65.014, 71.118)
def c13(t, st):
    """Válvula: bolinha abre quando o óleo vai, fecha quando quer voltar."""
    ciclo = (st % 1.5) / 1.5
    indo = ciclo < 0.55
    corpo = fundo_plano("#e8f3ff")
    y = 470
    corpo += f'<rect x="-40" y="{y - 46}" width="640" height="92" fill="{OLEO}" stroke="{INK}" stroke-width="5"/>'
    corpo += f'<path d="M220,{y - 50} L262,{y - 20} L262,{y + 20} L220,{y + 50} Z" fill="#7d838c" stroke="{INK}" stroke-width="4"/>'  # sede
    bx = 300 if indo else 276
    corpo += f'<circle cx="{bx}" cy="{y}" r="28" fill="url(#metal)" stroke="{INK}" stroke-width="4"/><ellipse cx="{bx - 9}" cy="{y - 10}" rx="7" ry="5" fill="#fff" opacity="0.8"/>'
    for i in range(4):
        u = (st * 1.4 + i / 4) % 1
        if indo:
            x0 = 40 + u * 480
            corpo += seta(x0, y + 30 * (i % 2 - 0.5), x0 + 40, y + 30 * (i % 2 - 0.5), "#ffffff", 4)
        else:
            x0 = 520 - u * 180
            if x0 > 330:
                corpo += seta(x0, y + 30 * (i % 2 - 0.5), x0 - 40, y + 30 * (i % 2 - 0.5), "#ffffff", 4)
    if not indo:
        corpo += (f'<path d="M360,{y - 110} l50,50 m0,-50 l-50,50" stroke="#e5322d" stroke-width="12" stroke-linecap="round"/>')
    else:
        corpo += f'<circle cx="385" cy="{y - 85}" r="22" fill="none" stroke="#2db84c" stroke-width="9"/>'
    return svg(camera(t, st, 300, 470, 1.25, 290, 470, 1.4, 6.0), corpo)


def bombeando(t, st, subir_ate, levanta=True):
    """Boneco agachado bombeando o macaco amarelo na rua; o carro sobe em degraus."""
    bomb = 0.5 - 0.5 * math.cos(st * 2 * math.pi / 0.8)
    passos = min(subir_ate, st / 0.8)
    deg = math.floor(passos) + ease(clamp((passos % 1) * 2 - 1))
    rot = 0.55 * deg if levanta else 0.55 * subir_ate
    s, (ex, ey) = macaco_rua(rot, bomb)
    p, _, _ = T.pose(2.6)
    p["_agarra"] = True
    m = T.rig(ex, ey)
    p["mao_p"], p["mao_l"] = (m[0] + 1, m[1]), (m[0] + 4, m[1] - 2)
    p["quadril"] = (p["quadril"][0] + 10, p["quadril"][1] - 4 * bomb)
    p["tronco"] = 40 + 8 * bomb
    p["rosto"] = "forca"
    return rua(t, p, rot=rot, frente=s), rot


@cena(71.068, 76.044)
def c14(t, st):
    corpo, rot = bombeando(t, st, 6)
    return svg(camera(t, st, 360, 480, 1.9, 340, 470, 2.1, 5.0), corpo)


@cena(75.994, 81.219)
def c15(t, st):
    rot = 0.55 * 6
    s, _ = macaco_rua(rot, 0.0)
    levanta = ef(st, 0.2, 0.9)
    p = em_pe(410, bracos=((lerp(35, -150, levanta), lerp(-30, -20, levanta)), (lerp(40, -160, levanta), -20)), tronco=lerp(40, -4, levanta),
              rosto="sem_graca", cabeca=8)
    corpo = rua(t, p, rot=rot, frente=s)
    return svg(camera(t, st, 360, 470, 2.0, 330, 470, 1.6, 5.0), corpo)


def plataforma(t, st, desenho, sobe):
    corpo = fundo_plano("#e6f2e8") + chao_linha(650)
    y = 650 - 220 * sobe
    corpo += f'<rect x="248" y="{y:.1f}" width="44" height="{650 - y:.1f}" fill="url(#metal)" stroke="{INK}" stroke-width="3"/>'
    corpo += f'<rect x="200" y="640" width="140" height="18" fill="{OLEO}" stroke="{INK}" stroke-width="3"/>'
    corpo += f'<rect x="110" y="{y - 12:.1f}" width="320" height="14" rx="4" fill="#59606a" stroke="{INK}" stroke-width="3"/>'
    corpo += f'<g transform="translate(0 {y - 650 - 12:.1f})">{desenho}</g>'
    return svg(camera(t, st, 270, 480, 1.0, 270, 470 - 120 * sobe, 1.05, 1.0), corpo)


def caminhao():
    return (f'<rect x="120" y="540" width="200" height="90" rx="6" fill="#3a74c9" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M320,630 V570 H372 L408,600 V630 Z" fill="#f4c21c" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="334" y="578" width="34" height="20" fill="#bfe1f0" stroke="{INK}" stroke-width="2"/>'
            + "".join(f'<circle cx="{x}" cy="630" r="20" fill="#26232b" stroke="{INK}" stroke-width="2.4"/><circle cx="{x}" cy="630" r="8" fill="#c9ced6"/>' for x in (160, 230, 370)))


def aviao():
    return (f'<path d="M100,600 C100,580 130,570 170,570 L400,570 C430,570 445,590 440,605 C430,615 410,620 380,620 L150,620 C120,620 100,615 100,600 Z" fill="#f2f4f7" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M100,600 L80,540 L120,540 L150,575 Z" fill="#e5322d" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M230,600 L300,660 L330,660 L290,600 Z" fill="#c9ced6" stroke="{INK}" stroke-width="3"/>'
            + "".join(f'<circle cx="{x}" cy="585" r="5" fill="#7fb7d8" stroke="{INK}" stroke-width="1.2"/>' for x in range(170, 390, 24))
            + f'<circle cx="170" cy="640" r="10" fill="#26232b"/><circle cx="380" cy="640" r="10" fill="#26232b"/>')


@cena(81.219, 82.1)
def c16a(t, st):
    return plataforma(t, st, caminhao(), ef(st, 0.0, 0.85))


@cena(82.1, 83.051)
def c16b(t, st):
    return plataforma(t, st, aviao(), ef(st, 0.0, 0.9))


@cena(83.051, 85.22)
def c16c(t, st):
    d = f'<g transform="translate(0 0)">{carro2d(435, 650, k=0.95, cor="#3fa66a")}</g>'
    d += "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" opacity="0.8" stroke="#9fd6f5" stroke-width="2"/>' for x, y, r in ((150, 500, 10), (210, 470, 14), (300, 480, 9), (380, 455, 12)))
    return plataforma(t, st, d, ef(st, 0.1, 1.6))


@cena(85.17, 89.083)
def c17(t, st):
    rot = 0.55 * 6
    s, _ = macaco_rua(rot, 0.0)
    m = T.rig(395, 470)
    p = em_pe(440, maos=((m[0] - 10, m[1] + 8), (m[0] + 10, m[1] + 6)), tronco=6, rosto="neutro", cabeca=-4)
    mx, my = T.tela(m[0], m[1] + 8)
    estepe = pneu2d(mx + 6, my + 6, 30)
    fora = pneu2d(lerp(260, 220, ef(st, 0, 1)), 540, 29, murcho=0.8, ang=90)  # a roda furada, deitada no chão
    corpo = rua(t, p, rot=rot, frente=s + fora + estepe)
    return svg(camera(t, st, 360, 470, 1.8, 380, 455, 2.1, 3.9), corpo)


@cena(89.083, 91.9)
def c18(t, st):
    rot = 0.55 * 6
    s, _ = macaco_rua(rot, 0.0)
    m = T.rig(395, 470)
    mur = ef(st, 0.2, 1.0)
    p = em_pe(440, maos=((m[0] - 10, m[1] + 8 + 6 * mur), (m[0] + 10, m[1] + 6 + 6 * mur)), tronco=6,
              rosto="susto" if st < 1.2 else "sem_graca", cabeca=-14)
    mx, my = T.tela(m[0], m[1] + 8)
    estepe = pneu2d(mx + 6, my + 6 + 4 * mur, 30, murcho=mur)
    ar = puff(mx - 22, my + 22, st, 6) if 0.1 < st < 1.4 else ""
    corpo = rua(t, p, rot=rot, frente=s + estepe + ar)
    J = R.esqueleto(p)
    hx, hy = T.tela(*J["cabeca"])
    return svg(camera(t, st, hx, hy + 30, 3.4, hx, hy + 30, 3.0, 2.7, tremor=1.4), corpo)


def quadro(f):
    t = f / FPS
    atual = None
    for a, b, fn in CENAS:
        if a <= t < b or (atual is None and t >= b and fn is CENAS[-1][2]):
            atual = (a, fn)
    if atual is None:
        atual = (CENAS[-1][0], CENAS[-1][2])
    a, fn = atual
    return fn(t, t - a)


def faz(f):
    s = quadro(f)
    sv = f"{OUT}/f{f + 1:04d}.svg"
    open(sv, "w").write(s)
    subprocess.run(["rsvg-convert", sv, "-o", f"{OUT}/png/f{f + 1:04d}.png"], check=True)
    os.remove(sv)


if __name__ == "__main__":
    args = sys.argv[1:]
    os.makedirs(f"{OUT}/png", exist_ok=True)
    if "--quadro" in args:
        for tq in args[args.index("--quadro") + 1].split(","):
            f = int(float(tq) * FPS)
            open(f"{OUT}/q.svg", "w").write(quadro(f))
            subprocess.run(["rsvg-convert", f"{OUT}/q.svg", "-o", f"{OUT}/q_{tq}.png"], check=True)
        sys.exit()
    de = float(args[args.index("--de") + 1]) if "--de" in args else 0
    ate = float(args[args.index("--ate") + 1]) if "--ate" in args else N / FPS
    with Pool(4) as pool:
        pool.map(faz, range(int(de * FPS), min(N, int(ate * FPS))), chunksize=8)
    print("ok", OUT)
