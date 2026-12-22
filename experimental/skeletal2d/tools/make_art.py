#!/usr/bin/env python3
"""Gera os SVGs do personagem PROVISORIO. Cada membro e' uma ilustracao unica
(nao ha peca "coxa" + peca "canela"): quem dobra e' a malha.

Cada parte gera dois arquivos:
  <parte>_ink.svg  silhueta de tinta, desenhada por baixo de todas as partes do grupo
  <parte>.svg      cor, sombra e linhas internas, que somem ao chegar na raiz do membro
Assim a uniao tronco+braco+perna tem um contorno so', sem emenda em qualquer pose.
"""
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "art")
INK = "#2b2233"; W = 5
SKIN, SKIN_S = "#f7c9a3", "#e5a583"
HOOD, HOOD_S, HOOD_L = "#f0a03c", "#d67f2c", "#f8bd68"
PANT, PANT_S = "#3f5686", "#2f416b"
HAIR, HAIR_S, HAIR_L = "#5a3a4a", "#432a39", "#7b5163"

def save(name, box, body, defs=""):
    x, y, w, h = box
    with open(os.path.join(OUT, name + ".svg"), "w") as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
                f'viewBox="{x} {y} {w} {h}"><defs>{defs}</defs>{body}</svg>\n')

def ink(name, box, *paths):
    save(name + "_ink", box, "".join(
        f'<path d="{d}" fill="{INK}" stroke="{INK}" stroke-width="{W}" stroke-linejoin="round"/>' for d in paths))

def line(d, w=W, c=INK, extra=""):
    return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'

def fill(d, c, extra=""):
    return f'<path d="{d}" fill="{c}" {extra}/>'

def taper(d, y0, y1):
    """Traco de pincel: espessura 0 em y0 ate' W em y1. O membro nasce do corpo sem contorno fechado."""
    tok = d.replace(",", " ").split(); pts = []; i = 0; cur = None
    while i < len(tok):
        n = {"M": 2, "L": 2, "C": 6}[tok[i]]; v = list(map(float, tok[i+1:i+1+n])); i += n + 1
        if n == 2 and cur:
            pts += [(cur[0] + (v[0]-cur[0])*k/12, cur[1] + (v[1]-cur[1])*k/12) for k in range(1, 13)]
        elif n == 2: pts.append(tuple(v))
        else:
            for k in range(1, 41):
                t = k/40; m = 1-t
                pts.append(tuple(m**3*cur[j] + 3*m*m*t*v[j] + 3*m*t*t*v[2+j] + t**3*v[4+j] for j in (0, 1)))
        cur = v[-2:]
    out = ""
    for a, b in zip(pts, pts[1:]):
        w = W * max(0, min(1, ((a[1]+b[1])/2 - y0) / (y1 - y0))) ** 0.7
        if w > 0.2: out += line(f"M {a[0]:.2f} {a[1]:.2f} L {b[0]:.2f} {b[1]:.2f}", round(w, 2))
    return out

def clip(id, d):
    return f'<clipPath id="{id}"><path d="{d}"/></clipPath>'

# ---- PERNA (origem = quadril; joelho y=150; tornozelo y=300; sola y=345)
box = (-60, -56, 160, 416)
front = "C 45 40 40 90 34 148 C 32 190 29 230 27 278"
back = "C -34 236 -38 205 -32 150 C -36 100 -46 50 -44 0"
leg = f"M 44 0 {front} L -25 278 {back} C -44 -24 -24 -44 0 -44 C 24 -44 44 -24 44 0 Z"
sock = "M -15 274 L 16 274 L 18 308 L -17 308 Z"
shoe = "M -19 299 C -31 303 -36 324 -33 344 L 68 344 C 80 344 81 327 68 319 C 50 311 36 308 23 296 C 10 303 -6 303 -19 299 Z"
ink("leg", box, leg, sock, shoe)
save("leg", box,
     fill(sock, "#f4f0ea") + line("M -15 276 L -17 302") + line("M 16 276 L 18 302")
     + fill(shoe, "#e4574f") + f'<g clip-path="url(#s)">{fill("M -40 332 H 90 V 350 H -40 Z", "#fbf7f0")}'
     + fill("M -40 296 C -20 312 -16 322 -14 334 L -40 334 Z", "#c33f42")
     + fill("M 52 306 C 48 318 50 326 54 332 L 90 332 L 90 306 Z", "#fbf7f0") + "</g>"
     + line("M -33 332 L 76 332", 2.5) + line("M 25 304 L 16 312", 3, "#fff") + line("M 35 309 L 27 317", 3, "#fff")
     + line(shoe)
     + fill(leg, PANT) + f'<g clip-path="url(#l)">'
     + fill("M -60 -50 L -30 -50 C -24 40 -22 100 -14 150 C -20 200 -14 240 -8 290 L -60 290 Z", PANT_S)
     + fill("M -60 262 H 60 V 290 H -60 Z", PANT_S) + "</g>"
     + line("M -28 261 C -10 265 12 265 29 261", 3)
     + taper(f"M 44 0 {front} L -25 278 {back}", 22, 95),
     clip("l", leg) + clip("s", shoe))

# ---- QUADRIL (origem = osso hips)
box = (-80, -70, 160, 130)
pel = "M -52 -50 L 50 -50 C 56 -20 54 10 40 30 C 20 44 -26 46 -44 28 C -58 8 -58 -20 -52 -50 Z"
ink("pelvis", box, pel)
save("pelvis", box, fill(pel, PANT) + f'<g clip-path="url(#p)">{fill("M -80 -60 L -32 -60 L -28 60 L -80 60 Z", PANT_S)}</g>', clip("p", pel))

# ---- TRONCO (origem = osso hips; ombro y=-200)
box = (-100, -260, 200, 300)
tor = ("M -34 -228 C -54 -220 -66 -208 -68 -186 C -70 -150 -65 -110 -63 -70 C -61 -35 -62 -10 -58 20 "
       "C -30 28 32 28 60 20 C 64 -10 65 -35 66 -70 C 67 -110 70 -150 64 -186 C 62 -208 52 -220 34 -228 Z")
hood = "M -50 -222 C -58 -244 -24 -252 2 -250 C 30 -250 54 -242 48 -222 C 38 -204 26 -196 14 -194 C -14 -196 -38 -204 -50 -222 Z"
ink("torso", box, tor, hood)
save("torso", box,
     fill(tor, HOOD) + '<g clip-path="url(#t)">'
     + fill("M -100 -240 L -44 -230 C -34 -150 -40 -90 -34 -40 C -36 -10 -34 10 -30 40 L -100 40 Z", HOOD_S)
     + fill("M -100 0 C -30 8 30 8 100 0 L 100 40 L -100 40 Z", HOOD_S) + "</g>"
     + line("M -62 1 C -30 9 32 9 65 1", 3) + line("M -58 20 C -30 28 32 28 60 20")
     + "".join(line(f"M {x} 9 L {x} 19", 2.5) for x in range(-40, 50, 16))
     + line("M -14 -8 C -12 -40 -4 -58 4 -66 L 48 -66 C 54 -54 58 -36 58 -10", 3)
     + fill(hood, HOOD_S) + fill("M -34 -226 C -10 -204 28 -206 40 -226 C 30 -244 -24 -246 -34 -226 Z", "#a85a22")
     + line("M -50 -222 C -38 -204 -14 -196 14 -194 C 26 -196 38 -204 48 -222", 4)
     ,
     clip("t", tor))

# ---- BRACO (origem = ombro; cotovelo y=110; punho y=210)
box = (-50, -50, 100, 340)
af = "C 31 40 28 80 25 110 C 24 145 23 170 21 206"
ab = "C -23 170 -26 145 -26 110 C -30 80 -33 40 -32 0"
arm = f"M 32 0 {af} L -20 206 {ab} C -32 -18 -18 -32 0 -32 C 18 -32 32 -18 32 0 Z"
hand = ("M -13 200 C -18 214 -21 226 -19 242 C -20 256 -18 268 -12 269 C -8 269 -7 266 -6 264 C -5 274 -2 278 3 277 "
        "C 7 276 8 272 8 268 C 11 272 15 271 17 266 C 19 258 19 250 18 240 C 23 246 29 246 31 240 C 31 226 22 212 14 200 Z")
ink("arm", box, arm, hand)
save("arm", box,
     fill(hand, SKIN) + f'<g clip-path="url(#h)">{fill("M -30 196 H 40 V 212 C 10 220 -8 222 -12 280 L -30 280 Z", SKIN_S)}</g>'
     + line(hand) + line("M -6 264 L -5 249", 3) + line("M 8 268 L 8 250", 3) + line("M 18 240 C 17 234 15 230 12 227", 3)
     + fill(arm, HOOD) + '<g clip-path="url(#a)">'
     + fill("M -50 30 C -16 30 -12 80 -10 110 C -12 150 -8 180 -6 210 L -50 210 Z", HOOD_S)
     + fill("M -50 188 H 50 V 210 H -50 Z", HOOD_S) + "</g>"
     + line("M -22 187 C -8 191 8 191 22 187", 3)
     + taper(f"M 32 0 {af} L -20 206 {ab}", 14, 80),
     clip("a", arm) + clip("h", hand))

# ---- PESCOCO (origem = osso neck)
box = (-40, -60, 80, 90)
neck = "M -22 -50 L 22 -50 L 22 0 C 10 9 -12 9 -22 0 Z"
save("neck", box, fill(neck, SKIN_S) + line("M -22 -50 L -22 0") + line("M 22 -50 L 22 0"))

# ---- CABECA (origem = osso head, base do cranio)
box = (-130, -230, 260, 270)
face = "M -52 -95 C -54 -50 -40 -20 -8 -2 C 12 9 36 9 50 -3 C 66 -18 77 -44 77 -72 C 78 -130 50 -168 5 -168 C -35 -168 -52 -130 -52 -95 Z"
ear = "M -34 -78 C -50 -88 -64 -74 -58 -56 C -54 -40 -40 -34 -32 -44 Z"
save("head", box,
     fill(face, SKIN) + '<g clip-path="url(#f)">'
     + fill("M -60 -170 H 90 V -104 C 60 -92 20 -88 -14 -96 C -28 -70 -30 -40 -4 6 L -60 6 Z", SKIN_S) + "</g>"
     + line(face) + fill(ear, SKIN) + fill("M -40 -72 C -50 -74 -54 -64 -49 -56 C -46 -50 -42 -50 -40 -54 Z", SKIN_S) + line(ear, 4)
     + line("M 46 -46 C 50 -43 50 -40 44 -39", 3.5, "#a8604f")
     + '<ellipse cx="-2" cy="-34" rx="13" ry="6.5" fill="#f08a7c" opacity="0.5"/><ellipse cx="62" cy="-34" rx="8" ry="6" fill="#f08a7c" opacity="0.5"/>',
     clip("f", face))
hb = ("M 20 -192 C -40 -204 -100 -168 -102 -104 C -104 -70 -96 -40 -106 -8 C -92 -10 -82 -14 -76 -22 C -76 -8 -80 4 -88 14 "
      "C -66 10 -50 0 -42 -14 C -34 -8 -24 -6 -14 -8 L 20 -80 Z")
save("hair_back", box, fill(hb, HAIR_S) + line(hb) + line("M -76 -22 C -72 -40 -74 -56 -72 -70", 3, "#2b2233"))
hf = ("M -60 -62 C -96 -110 -84 -180 -20 -200 C -10 -210 4 -214 16 -210 C 12 -206 12 -204 14 -202 C 60 -200 98 -160 90 -92 C 88 -78 84 -66 78 -58 "
      "C 80 -76 76 -92 68 -106 C 66 -98 62 -92 56 -88 C 54 -102 46 -114 36 -122 C 34 -108 26 -96 14 -90 C 14 -104 8 -116 0 -124 "
      "C -6 -106 -18 -92 -36 -84 C -40 -76 -48 -68 -60 -62 Z")
save("hair_front", box, fill(hf, HAIR) + '<g clip-path="url(#h)">'
     + fill("M -110 -220 L -50 -200 C -76 -150 -66 -110 -40 -60 L -110 -40 Z", HAIR_S)
     + fill("M -22 -168 C 6 -184 46 -180 66 -152 C 44 -164 8 -166 -22 -148 Z", HAIR_L) + "</g>"
     + line(hf) + line("M 0 -124 C 4 -136 4 -146 0 -156", 3) + line("M 36 -122 C 40 -132 40 -140 38 -148", 3), clip("h", hf))
print("arte provisoria gerada em art/")
