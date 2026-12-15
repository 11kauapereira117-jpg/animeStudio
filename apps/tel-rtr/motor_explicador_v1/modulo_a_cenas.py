"""Módulo A — cenas narrativas: cenário urbano em camadas e personagem adulto simples com articulações.

Convenções: Z para cima, rua ao longo do eixo X. Personagem olha para -Y quando heading=0.
Ângulos de pose em graus, com nomes humanos (frente, abre, flexiona) — o sinal do eixo fica escondido aqui.
"""
import math, random
from nucleo import caixa, cilindro, esfera, mat, pivo, hex_lin, lerp
import bpy

R = math.radians


# ================================================================ cenário
def _piso_portugues(nome, tam, loc):
    """Calçada com padrão xadrez ondulado (textura procedural), sem imagem externa."""
    m = bpy.data.materials.new(nome); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes.get("Principled BSDF")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    br = nt.nodes.new("ShaderNodeTexBrick"); br.inputs["Scale"].default_value = 3.2; br.inputs["Mortar Size"].default_value = 0.025
    br.inputs["Color1"].default_value = (*hex_lin("#d8c9ad"), 1); br.inputs["Color2"].default_value = (*hex_lin("#c3b293"), 1)
    br.inputs["Mortar"].default_value = (*hex_lin("#6d6253"), 1)
    ck = nt.nodes.new("ShaderNodeTexChecker"); ck.inputs["Scale"].default_value = 0.8
    ck.inputs["Color1"].default_value = (1, 1, 1, 1); ck.inputs["Color2"].default_value = (0.28, 0.25, 0.22, 1)
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs["Factor"].default_value = 0.85
    for n in (br, ck): nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
    nt.links.new(br.outputs["Color"], mx.inputs[6]); nt.links.new(ck.outputs["Color"], mx.inputs[7])
    nt.links.new(mx.outputs[2], b.inputs["Base Color"])
    bm = nt.nodes.new("ShaderNodeBump"); bm.inputs["Strength"].default_value = 0.35
    nt.links.new(br.outputs["Fac"], bm.inputs["Height"]); nt.links.new(bm.outputs["Normal"], b.inputs["Normal"])
    b.inputs["Roughness"].default_value = 0.8
    return caixa(nome, tam, loc, m)

def predio(x, y, larg, prof, alt, cor, seed=0, frente=-1):
    """Prédio com janelas em grade (modificador Array), varandas e marquise. frente=-1 → fachada para -Y."""
    rnd = random.Random(seed)
    base = caixa(f"pred{seed}", (larg, prof, alt), (x, y, alt / 2), mat(f"fach{cor}", cor, 0.85), bevel=0.04)
    fy = y + frente * (prof / 2 + 0.03)
    # faixa térrea (loja) com toldo
    # vitrine com interior: fundo iluminado, prateleiras com produtos, caixilho e porta
    caixa(f"lojaFundo{seed}", (larg - 0.6, 0.1, 2.4), (x, fy - frente * 0.5, 1.4), mat("lojaLuz", "#ffd39a", 0.6, emis=1.0))
    caixa(f"lojaCx{seed}", (larg - 0.4, 0.62, 0.1), (x, fy - frente * 0.25, 0.25), mat("lojaPiso", "#6b5442", 0.7))
    for j in range(3):
        caixa(f"prat{seed}_{j}", (larg - 1.4, 0.3, 0.04), (x, fy - frente * 0.35, 0.8 + 0.55 * j), mat("pratLoja", "#7a5a40", 0.6))
        for q in range(int(larg - 1.6)):
            caixa(f"prod{seed}_{j}_{q}", (0.25, 0.2, 0.3), (x - larg / 2 + 1.0 + q + rnd.uniform(-0.1, 0.1), fy - frente * 0.35, 0.97 + 0.55 * j),
                  mat(f"prod{(seed + q + j) % 5}", ["#d0482f", "#3c7ea6", "#e7c14c", "#5a9a5e", "#efe7da"][(seed + q + j) % 5], 0.5))
    caixa(f"vidroLoja{seed}", (larg - 0.4, 0.03, 2.5), (x, fy + frente * 0.01, 1.45), mat("vidroVitrine", "#9fb3c2", 0.02, 0.0, alfa=0.18))
    for xx in (x - larg / 2 + 0.2, x, x + larg / 2 - 0.2):
        caixa(f"caix{seed}{xx}", (0.08, 0.1, 2.6), (xx, fy + frente * 0.02, 1.4), mat("caixilho", "#2a2623", 0.4, 0.5))
    caixa(f"letreiro{seed}", (larg * 0.6, 0.12, 0.45), (x, fy + frente * 0.08, 3.4), mat(f"letr{seed % 4}", ["#f2e3c2", "#283a4a", "#7c2f25", "#e7b43c"][seed % 4], 0.5), bevel=0.03)
    toldo = mat(f"toldo{seed % 3}", ["#b8432f", "#2f6f6a", "#c8902d"][seed % 3], 0.7)
    caixa(f"toldo{seed}", (larg - 0.2, 1.0, 0.12), (x, fy + frente * 0.5, 3.0), toldo, rot=(R(-12) * frente, 0, 0))
    # janelas: moldura clara + vidro recuado + peitoril, repetidos com Array em X e Z (barato e detalhado)
    nx = max(2, int((larg - 1.2) / 1.6)); nz = max(2, int((alt - 4.5) / 3.0))
    passo_x = (larg - 1.2) / nx
    x0 = x - larg / 2 + 0.6 + passo_x / 2
    def arr(o, dx, dz):
        a1 = o.modifiers.new("ax", "ARRAY"); a1.use_relative_offset = False; a1.use_constant_offset = True
        a1.constant_offset_displace = (passo_x, 0, 0); a1.count = nx
        a2 = o.modifiers.new("az", "ARRAY"); a2.use_relative_offset = False; a2.use_constant_offset = True
        a2.constant_offset_displace = (0, 0, 3.0); a2.count = nz
    arr(caixa(f"mold{seed}", (1.1, 0.1, 1.7), (x0, fy, 4.6), mat("moldura", "#efe4d0", 0.7), bevel=0.03), passo_x, 3)
    arr(caixa(f"jan{seed}", (0.86, 0.1, 1.46), (x0, fy + frente * 0.04, 4.6), mat("vidro", "#26303c", 0.08, 0.3)), passo_x, 3)
    arr(caixa(f"div{seed}", (0.05, 0.1, 1.46), (x0, fy + frente * 0.06, 4.6), mat("moldura", "#efe4d0", 0.7)), passo_x, 3)
    arr(caixa(f"peit{seed}", (1.25, 0.22, 0.09), (x0, fy + frente * 0.1, 3.72), mat("concreto", "#b9ab97", 0.9), bevel=0.02), passo_x, 3)
    for j in range(max(1, nx * nz // 4)):   # algumas janelas acesas, com cortina
        jx, jz = rnd.randint(0, nx - 1), rnd.randint(0, nz - 1)
        caixa(f"luzJ{seed}_{j}", (0.8, 0.1, 1.4), (x0 + jx * passo_x, fy + frente * 0.05, 4.6 + 3.0 * jz), mat("janelaLuz", "#ffb764", 0.5, emis=1.8))
        caixa(f"cort{seed}_{j}", (0.3, 0.1, 1.4), (x0 + jx * passo_x - 0.25, fy + frente * 0.06, 4.6 + 3.0 * jz), mat(f"cortina{j % 3}", ["#c9785a", "#e6d7b8", "#7d9a8c"][j % 3], 0.9))
    # parapeitos/varandas
    for j in range(nz):
        if rnd.random() < 0.5:
            caixa(f"var{seed}_{j}", (larg * 0.5, 0.6, 0.08), (x + rnd.uniform(-0.2, 0.2) * larg, fy + frente * 0.3, 3.9 + 3.0 * j), mat("concreto", "#b9ab97", 0.9))
            caixa(f"gr{seed}_{j}", (larg * 0.5, 0.04, 0.7), (x + 0, fy + frente * 0.6, 4.3 + 3.0 * j), mat("grade", "#3a3633", 0.5, 0.6))
    caixa(f"cornija{seed}", (larg + 0.2, prof + 0.2, 0.25), (x, y, alt), mat("concreto", "#b9ab97", 0.9))
    # aparelhos de ar na fachada (detalhe urbano)
    for j in range(rnd.randint(0, 3)):
        caixa(f"ar{seed}_{j}", (0.8, 0.45, 0.55), (x + rnd.uniform(-larg / 3, larg / 3), fy + frente * 0.3, 5.6 + 3.0 * rnd.randint(0, nz - 1)), mat("arCond", "#d9d6cf", 0.5))
    return base

def poste(x, y, alt=7.5):
    m = mat("posteM", "#3f4144", 0.5, 0.5)
    cilindro(f"poste{x}", 0.08, alt, (x, y, alt / 2), m, lados=10)
    caixa(f"braco{x}", (0.06, 1.4, 0.06), (x, y - 0.7, alt - 0.2), m)
    caixa(f"lum{x}", (0.25, 0.45, 0.12), (x, y - 1.35, alt - 0.3), mat("lumi", "#ffe2a8", 0.4, emis=3.0))

def arvore(x, y, s=1.0):
    cilindro(f"tronco{x}", 0.12 * s, 2.4 * s, (x, y, 1.2 * s), mat("tronco", "#5a3f2a", 0.9), lados=8)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1.3 * s, location=(x, y, 3.2 * s))
    o = bpy.context.active_object; o.name = f"copa{x}"; o.data.materials.append(mat("copa", "#5f8a3a", 0.85))
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.9 * s, location=(x + 0.6 * s, y - 0.3, 3.9 * s))
    bpy.context.active_object.data.materials.append(mat("copa2", "#7aa046", 0.85))

def rua_urbana(seed=7, livre=(-7, 7)):
    """Rua com asfalto, faixas, meio-fio, calçada desenhada, prédios dos dois lados, postes, fios e árvores."""
    rnd = random.Random(seed)
    ma = bpy.data.materials.new("asfaltoN"); ma.use_nodes = True; nt = ma.node_tree; b = nt.nodes.get("Principled BSDF")
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 3.0; nz.inputs["Detail"].default_value = 8
    cr = nt.nodes.new("ShaderNodeValToRGB"); cr.color_ramp.elements[0].color = (*hex_lin("#2e2d2f"), 1); cr.color_ramp.elements[1].color = (*hex_lin("#4a4744"), 1)
    tc = nt.nodes.new("ShaderNodeTexCoord"); nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    nt.links.new(nz.outputs["Fac"], cr.inputs["Fac"]); nt.links.new(cr.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.85
    caixa("asfalto", (160, 9, 0.1), (0, 0, -0.05), ma)
    tampa = cilindro("bueiro", 0.35, 0.02, (-4.0, -3.2, 0.005), mat("ferroBueiro", "#3d3a36", 0.5, 0.7), lados=24)
    for i in range(-30, 31):
        caixa(f"faixa{i}", (2.2, 0.15, 0.01), (i * 4.5, 0.0, 0.005), mat("faixaM", "#e8d9a6", 0.6))
    for lado in (-1, 1):
        y0 = lado * 4.5
        caixa(f"guia{lado}", (160, 0.25, 0.18), (0, y0 + lado * 0.12, 0.09), mat("guiaM", "#a9a39a", 0.8))
        _piso_portugues(f"calc{lado}", (160, 4.0, 0.16), (0, y0 + lado * 2.25, 0.08))
        x = -60.0
        k = 0
        while x < 60:
            larg = rnd.uniform(7, 11); alt = rnd.uniform(10, 26)
            cor = rnd.choice(["#d8b98c", "#c99c74", "#e0c9a4", "#b78a6a", "#cfb08a", "#a7a08d"])
            predio(x + larg / 2, lado * (6.5 + 4), larg - 0.15, 8, alt, cor, seed=seed * 100 + k + (0 if lado < 0 else 50), frente=-lado)
            x += larg; k += 1
        livre_ok = lambda x: lado > 0 or not (livre[0] < x < livre[1])   # nada na frente da câmera do lado -Y
        for px in range(-48, 49, 16):
            if livre_ok(px + (0 if lado < 0 else 8)): poste(px + (0 if lado < 0 else 8), lado * 5.0)
        for ax in range(-42, 43, 21):
            if livre_ok(ax + (4 if lado < 0 else -6)): arvore(ax + (4 if lado < 0 else -6), lado * 5.6, rnd.uniform(0.8, 1.1))
    mv, mm = mat("verdeRua", "#2f5a46", 0.5, 0.3), mat("madeira", "#8a5a36", 0.7)
    cilindro("lixeira", 0.22, 0.75, (3.2, -5.1, 0.53), mv, lados=20, bevel=0.02)
    cilindro("lixTampa", 0.24, 0.05, (3.2, -5.1, 0.92), mat("aco", "#b9bfc4", 0.2, 1.0), lados=20)
    for i in range(4): caixa(f"bancoT{i}", (1.8, 0.1, 0.05), (-4.5, -5.2 - 0.12 * i, 0.55 + (0.12 * i if i > 1 else 0)), mm, bevel=0.01)
    for dx in (-0.75, 0.75): caixa(f"bancoP{dx}", (0.06, 0.45, 0.55), (-4.5 + dx, -5.35, 0.43), mat("grade", "#3a3633", 0.5, 0.6))
    cilindro("hidrante", 0.11, 0.55, (-2.6, -4.85, 0.43), mat("hidr", "#c0322a", 0.4, 0.2), lados=16, bevel=0.02)
    esfera("hidranteTopo", 0.11, (-2.6, -4.85, 0.7), mat("hidr", "#c0322a", 0.4, 0.2))
    # fios entre os postes (catenária simples)
    fio = mat("fio", "#1d1d1f", 0.6)
    for lado in (-1, 1):
        for px in range(-48, 33, 16):
            x0 = px + (0 if lado < 0 else 8)
            if lado < 0: continue
            for h, dy in ((7.0, 0), (6.6, 0.25)):
                pts = [(x0 + 16 * u, lado * 5.0 + dy, h - 0.6 * math.sin(math.pi * u)) for u in (i / 8 for i in range(9))]
                cu = bpy.data.curves.new(f"fio{lado}{px}{h}", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.012
                sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1)
                for p, c in zip(sp.points, pts): p.co = (*c, 1)
                o = bpy.data.objects.new(cu.name, cu); bpy.context.scene.collection.objects.link(o); o.data.materials.append(fio)


# ================================================================ personagem
class Pessoa:
    """Adulto simples e proporcional: tronco, cabeça, braços e pernas grossos com cotovelo e joelho.

    pose(dict) aceita (graus): tronco_frente, tronco_gira, tronco_lado, cabeca_baixa, cabeca_gira, cabeca_inclina,
    braco{E,D}_frente, braco{E,D}_abre, cotovelo{E,D}, perna{E,D}_frente, joelho{E,D}, agacha (m),
    sobrancelha (-1 bravo/esforço … +1 surpreso), boca (0 fechada … 1 aberta), olhos (1 abertos … 0 fechados).
    """
    def __init__(self, nome, pele="#c98e64", camisa="#2f6e8e", calca="#3b3f4a", cabelo="#2a1d16", sapato="#2b2420", jaqueta=None):
        self.nome = nome
        mp, mc, mk = mat(f"pele{pele}", pele, 0.55), mat(f"cam{camisa}", camisa, 0.75), mat(f"calca{calca}", calca, 0.8)
        mh, ms = mat(f"cab{cabelo}", cabelo, 0.7), mat(f"sap{sapato}", sapato, 0.5)
        olho, branco = mat("olho", "#1a1412", 0.3), mat("branco", "#f4efe8", 0.4)
        self.raiz = pivo(f"{nome}_raiz")
        self.quadril = pivo(f"{nome}_quadril", self.raiz, (0, 0, 0.98))
        caixa(f"{nome}_bacia", (0.36, 0.22, 0.2), (0, 0, -0.02), mk, self.quadril, bevel=0.05)
        self.tronco = pivo(f"{nome}_tronco", self.quadril, (0, 0, 0.06))
        caixa(f"{nome}_peito", (0.42, 0.24, 0.56), (0, 0, 0.28), mc, self.tronco, bevel=0.08, seg=3)
        caixa(f"{nome}_gola", (0.18, 0.2, 0.05), (0, 0, 0.56), mc, self.tronco, bevel=0.02)
        if jaqueta:
            mj = mat(f"jaq{jaqueta}", jaqueta, 0.8)
            caixa(f"{nome}_jaqE", (0.13, 0.26, 0.5), (0.155, 0, 0.27), mj, self.tronco, bevel=0.05)
            caixa(f"{nome}_jaqD", (0.13, 0.26, 0.5), (-0.155, 0, 0.27), mj, self.tronco, bevel=0.05)
        # cabeça
        self.pescoco = pivo(f"{nome}_pescoco", self.tronco, (0, 0, 0.56))
        cilindro(f"{nome}_pesc", 0.06, 0.12, (0, 0, 0.04), mp, self.pescoco, lados=12)
        self.cabeca = pivo(f"{nome}_cabeca", self.pescoco, (0, 0, 0.08))
        caixa(f"{nome}_cranio", (0.27, 0.28, 0.32), (0, 0, 0.16), mp, self.cabeca, bevel=0.09, seg=3)
        caixa(f"{nome}_cabelo", (0.29, 0.25, 0.12), (0, 0.035, 0.31), mh, self.cabeca, bevel=0.05, seg=2)
        caixa(f"{nome}_nuca", (0.29, 0.08, 0.22), (0, 0.13, 0.2), mh, self.cabeca, bevel=0.03)
        caixa(f"{nome}_nariz", (0.05, 0.05, 0.07), (0, -0.15, 0.15), mp, self.cabeca, bevel=0.02)
        for s, lado in ((1, "E"), (-1, "D")):
            caixa(f"{nome}_orelha{lado}", (0.03, 0.06, 0.08), (s * 0.14, 0.01, 0.15), mp, self.cabeca, bevel=0.01)
        self.olhos, self.sobr = [], []
        for s in (1, -1):
            o = esfera(f"{nome}_olho{s}", 0.022, (s * 0.06, -0.141, 0.19), olho, self.cabeca, escala=(1, 0.5, 1.25)); self.olhos.append(o)
            p = pivo(f"{nome}_sobrP{s}", self.cabeca, (s * 0.06, -0.142, 0.245))
            caixa(f"{nome}_sobr{s}", (0.07, 0.02, 0.018), (0, 0, 0), mh, p, bevel=0.006); self.sobr.append((p, s))
        self.boca = caixa(f"{nome}_boca", (0.07, 0.02, 0.016), (0, -0.142, 0.08), mat("boca", "#5b2a22", 0.6), self.cabeca, bevel=0.006)
        # braços: ombro → braço → cotovelo → antebraço → mão
        self.ombro, self.cotovelo = {}, {}
        for s, lado in ((1, "E"), (-1, "D")):
            om = pivo(f"{nome}_ombro{lado}", self.tronco, (s * 0.27, 0, 0.5))
            caixa(f"{nome}_manga{lado}", (0.135, 0.15, 0.2), (0, 0, -0.08), mc, om, bevel=0.05)
            caixa(f"{nome}_braco{lado}", (0.11, 0.12, 0.3), (0, 0, -0.15), mp, om, bevel=0.045)
            cv = pivo(f"{nome}_cotov{lado}", om, (0, 0, -0.3))
            caixa(f"{nome}_antebr{lado}", (0.1, 0.11, 0.27), (0, 0, -0.135), mp, cv, bevel=0.045)
            caixa(f"{nome}_mao{lado}", (0.09, 0.11, 0.12), (0, -0.005, -0.32), mp, cv, bevel=0.04)
            self.ombro[lado], self.cotovelo[lado] = om, cv
        # pernas: quadril → coxa → joelho → canela → pé
        self.perna, self.joelho = {}, {}
        for s, lado in ((1, "E"), (-1, "D")):
            pq = pivo(f"{nome}_perna{lado}", self.quadril, (s * 0.1, 0, -0.06))
            caixa(f"{nome}_coxa{lado}", (0.16, 0.18, 0.46), (0, 0, -0.22), mk, pq, bevel=0.05)
            jo = pivo(f"{nome}_joelho{lado}", pq, (0, 0, -0.45))
            caixa(f"{nome}_canela{lado}", (0.145, 0.16, 0.44), (0, 0, -0.21), mk, jo, bevel=0.05)
            tz = pivo(f"{nome}_tornoz{lado}", jo, (0, 0, -0.42))
            caixa(f"{nome}_pe{lado}", (0.14, 0.27, 0.1), (0, -0.05, -0.02), ms, tz, bevel=0.04)
            caixa(f"{nome}_sola{lado}", (0.15, 0.28, 0.03), (0, -0.05, -0.07), mat("sola", "#e8e2d6", 0.6), tz, bevel=0.01)
            self.perna[lado], self.joelho[lado] = pq, jo
            self.tornoz = getattr(self, "tornoz", {}); self.tornoz[lado] = tz

    def coloca(self, x, y, heading=0.0, z=0.0):
        self.raiz.location = (x, y, z); self.raiz.rotation_euler = (0, 0, math.radians(heading))

    def pose(self, p):
        g = lambda k, d=0.0: p.get(k, d)
        self.quadril.location.z = 0.98 - g("agacha")
        self.quadril.location.y = -g("quadril_frente")
        self.tronco.rotation_euler = (R(g("tronco_frente")), R(g("tronco_lado")), R(g("tronco_gira")))
        self.cabeca.rotation_euler = (R(g("cabeca_baixa")), R(g("cabeca_inclina")), R(g("cabeca_gira")))
        for s, lado in ((1, "E"), (-1, "D")):
            self.ombro[lado].rotation_euler = (R(-g(f"braco{lado}_frente")), R(-s * g(f"braco{lado}_abre", 6)), R(s * g(f"braco{lado}_gira")))
            self.cotovelo[lado].rotation_euler = (R(-g(f"cotovelo{lado}", 8)), 0, 0)
            self.perna[lado].rotation_euler = (R(-g(f"perna{lado}_frente")), R(-s * g(f"perna{lado}_abre", 2)), 0)
            self.joelho[lado].rotation_euler = (R(g(f"joelho{lado}")), 0, 0)
            # tornozelo compensa coxa+canela: pé apoiado no chão (pe_ponta levanta o calcanhar)
            self.tornoz[lado].rotation_euler = (R(g(f"perna{lado}_frente") - g(f"joelho{lado}") - g(f"pe{lado}_ponta")), 0, 0)
        sb = g("sobrancelha")
        for pv, s in self.sobr:
            pv.location.z = 0.245 + 0.018 * sb
            pv.rotation_euler = (0, R(-s * 18 * min(0.0, sb) * -1 if sb < 0 else 0), 0)
        self.boca.scale = (1 - 0.2 * g("boca"), 1, 1 + 3.5 * g("boca"))
        for o in self.olhos: o.scale = (1, 0.5, 1.25 * max(0.08, g("olhos", 1.0)))

    @staticmethod
    def ik_perna(p, lado, pe_frente, pe_z=0.08, quadril_frente=None, agacha=None):
        """Coloca o tornozelo num ponto fixo (frente, altura) relativo à raiz: pés não deslizam.
        Escreve perna{lado}_frente e joelho{lado} no dicionário de pose `p`."""
        L1, L2 = 0.45, 0.42
        qf = p.get("quadril_frente", 0.0) if quadril_frente is None else quadril_frente
        hz = 0.98 - (p.get("agacha", 0.0) if agacha is None else agacha) - 0.06
        dx, dz = pe_frente - qf, pe_z - hz
        D = min(math.hypot(dx, dz), L1 + L2 - 1e-3)
        a = math.atan2(dx, -dz) + math.acos(max(-1, min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D))))
        jo = math.pi - math.acos(max(-1, min(1, (L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2))))
        p[f"perna{lado}_frente"], p[f"joelho{lado}"] = math.degrees(a), math.degrees(jo)
        return p

    @staticmethod
    def ik_braco(p, lado, mao_frente, mao_z):
        """Mão num ponto (frente, altura) relativo à raiz, levando em conta a inclinação do tronco: cotovelo dobra de verdade."""
        L1, L2 = 0.3, 0.33
        tf = math.radians(p.get("tronco_frente", 0.0))
        qf, hz = p.get("quadril_frente", 0.0), 0.98 - p.get("agacha", 0.0) + 0.06
        sf, sz = qf + 0.5 * math.sin(tf), hz + 0.5 * math.cos(tf)
        vx, vz = mao_frente - sf, mao_z - sz
        lf, lz = vx * math.cos(tf) - vz * math.sin(tf), vx * math.sin(tf) + vz * math.cos(tf)
        D = min(math.hypot(lf, lz), L1 + L2 - 1e-3)
        a = math.atan2(lf, -lz) - math.acos(max(-1, min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D))))
        co = math.pi - math.acos(max(-1, min(1, (L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2))))
        p[f"braco{lado}_frente"], p[f"cotovelo{lado}"] = math.degrees(a), math.degrees(co)
        return p

    @staticmethod
    def mistura(a, b, k):
        ks = set(a) | set(b)
        return {x: lerp(a.get(x, 0.0), b.get(x, 0.0), k) for x in ks}


# poses prontas (movimentos econômicos)
POSES = {
    "parado": {"bracoE_frente": 4, "bracoD_frente": 4, "cotoveloE": 10, "cotoveloD": 10},
    "olhando_baixo": {"cabeca_baixa": 22, "tronco_frente": 6, "bracoE_frente": 8, "bracoD_frente": 30, "cotoveloD": 70, "bracoD_abre": 14, "sobrancelha": 0.3},
    "mao_queixo": {"cabeca_baixa": 15, "tronco_frente": 5, "bracoD_frente": 55, "cotoveloD": 120, "bracoD_abre": 10, "bracoE_frente": 30, "cotoveloE": 85, "bracoE_abre": 15, "sobrancelha": -0.3},
    "esforco": {"agacha": 0.28, "tronco_frente": 34, "cabeca_baixa": -22, "bracoE_frente": 62, "bracoD_frente": 62, "cotoveloE": 30, "cotoveloD": 30,
                "pernaE_frente": 60, "pernaD_frente": 40, "joelhoE": 82, "joelhoD": 64, "sobrancelha": -1, "boca": 0.55, "olhos": 0.35},
    "agachado": {"agacha": 0.5, "tronco_frente": 30, "cabeca_baixa": 10, "pernaE_frente": 95, "pernaD_frente": 70, "joelhoE": 130, "joelhoD": 120,
                 "bracoE_frente": 50, "cotoveloE": 40, "bracoD_frente": 55, "cotoveloD": 50},
    "apontar": {"bracoD_frente": 85, "bracoD_abre": 10, "cotoveloD": 4, "cabeca_gira": -10},
    "surpreso": {"tronco_frente": -6, "cabeca_baixa": -6, "bracoE_frente": 40, "cotoveloE": 100, "bracoD_frente": 40, "cotoveloD": 100,
                 "bracoE_abre": 30, "bracoD_abre": 30, "sobrancelha": 1, "boca": 0.5},
}
