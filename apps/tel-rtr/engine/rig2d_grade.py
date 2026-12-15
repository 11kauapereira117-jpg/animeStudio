"""Grade de calibração: chão em quadrados de 1 m (projetados pela câmera), caixa do carro e boneco de 1,75 m de referência.
Uso: python3 engine/rig2d_grade.py -> out/rig2d/grade.png"""
import json
import os
import subprocess

OUT = "out/rig2d"
I = json.load(open(f"{OUT}/fundo.json"))
RX, RY = I["res"]
MI, F = I["cam"]["mi"], I["cam"]["f"]
DIR, D = I["base"]["DIR"], I["base"]["D"]


def px(p):
    x, y, z = p
    c = [MI[r][0] * x + MI[r][1] * y + MI[r][2] * z + MI[r][3] for r in range(3)]
    return (RX / 2 + F * c[0] / -c[2], RY / 2 - F * c[1] / -c[2])


def chao(s, d, z=0.0):
    return (DIR[0] * s + D[0] * d, DIR[1] * s + D[1] * d, z)


def linha(a, b, cor, w=1.2):
    (x1, y1), (x2, y2) = px(a), px(b)
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{cor}" stroke-width="{w}"/>'


if __name__ == "__main__":
    g = []
    S, DD = range(-4, 8), range(-5, 7)
    for s in S:
        g.append(linha(chao(s, DD[0]), chao(s, DD[-1]), "#00ff88" if s else "#ffff00", 1.6 if s else 2.5))
    for d in DD:
        g.append(linha(chao(S[0], d), chao(S[-1], d), "#00ff88" if d else "#ffff00", 1.6 if d else 2.5))
    for s in S:
        for d in DD:
            x, y = px(chao(s, d))
            if 0 < x < RX and 0 < y < RY:
                g.append(f'<text x="{x + 2:.0f}" y="{y - 2:.0f}" font-size="9" fill="#fff" stroke="#000" stroke-width="0.4">{s},{d}</text>')
    c = I["carro_caixa"]  # 8 cantos: x(-,+) y(-,+) z(0,1.45)
    for a, b in [(0, 1), (2, 3), (4, 5), (6, 7), (0, 2), (1, 3), (4, 6), (5, 7), (0, 4), (1, 5), (2, 6), (3, 7)]:
        g.append(f'<line x1="{c[a][0]}" y1="{c[a][1]}" x2="{c[b][0]}" y2="{c[b][1]}" stroke="#ff3355" stroke-width="2"/>')
    for s in (2.5, 3.5):  # bonecos-régua de 1,75 m em pé no chão
        g.append(linha(chao(s, 0), chao(s, 0, 1.75), "#33ccff", 4))
    fundo, carro = os.path.abspath(f"{OUT}/fundo.png"), os.path.abspath(f"{OUT}/carro.png")
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{RX}" height="{RY}"><image href="{fundo}" width="{RX}" height="{RY}"/>'
           f'<image href="{carro}" width="{RX}" height="{RY}"/>{"".join(g)}</svg>')
    open(f"{OUT}/grade.svg", "w").write(svg)
    subprocess.run(["rsvg-convert", f"{OUT}/grade.svg", "-o", f"{OUT}/grade.png"], check=True)
    print("ok", f"{OUT}/grade.png")
