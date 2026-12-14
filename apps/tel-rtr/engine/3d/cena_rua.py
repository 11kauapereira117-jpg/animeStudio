"""Biblioteca 3D reutilizável (Blender/bpy, grátis): materiais, rua de bairro dos dois lados e hatch compacto
(estilo dos hatches franceses dos anos 2000, sem marca) com cada roda no próprio eixo.

Hierarquia do carro:  raiz (anda) -> piv (eixo dianteiro no chão; gira em Y para a traseira subir/descer)
                      rodas dianteiras: filhas da raiz; rodas traseiras: filhas do piv; cada roda é um Empty no cubo
                      (gira em Y pela distância / raio). Carroceria: filha do piv. Nada atravessa nem flutua.
"""
import math

import bpy  # noqa: I001 (bpy antes de bmesh)
import bmesh

R_PNEU = 0.305  # raio externo do pneu (m)


def _sc():
    return bpy.context.scene


_M = {}


def mat(nome, cor, rough=0.5, metal=0.0, coat=0.0, emis=None, noise=None, bump=0.0):
    if nome in _M:
        return _M[nome]
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if coat:
        b.inputs["Coat Weight"].default_value = coat
    if emis:
        b.inputs["Emission Color"].default_value = (*emis[0], 1)
        b.inputs["Emission Strength"].default_value = emis[1]
    if noise:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        nz = nt.nodes.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = noise
        nz.inputs["Detail"].default_value = 8
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].color = (*[c * 0.8 for c in cor], 1)
        ramp.color_ramp.elements[1].color = (*[min(1, c * 1.12) for c in cor], 1)
        nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
        nt.links.new(nz.outputs["Fac"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
        if bump:
            bp = nt.nodes.new("ShaderNodeBump")
            bp.inputs["Strength"].default_value = bump
            nt.links.new(nz.outputs["Fac"], bp.inputs["Height"])
            nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    _M[nome] = m
    return m


def mat_tijolo(nome, c1, c2, argamassa, larg, alt, rough=0.85, bump=0.3):
    """Ladrilho/tijolo procedural (calçada, telhado, azulejo, muro)."""
    if nome in _M:
        return _M[nome]
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    br = nt.nodes.new("ShaderNodeTexBrick")
    br.inputs["Color1"].default_value = (*c1, 1)
    br.inputs["Color2"].default_value = (*c2, 1)
    br.inputs["Mortar"].default_value = (*argamassa, 1)
    br.inputs["Scale"].default_value = 1.0
    br.inputs["Mortar Size"].default_value = 0.012
    br.inputs["Brick Width"].default_value = larg
    br.inputs["Row Height"].default_value = alt
    nt.links.new(tc.outputs["Object"], br.inputs["Vector"])
    nt.links.new(br.outputs["Color"], b.inputs["Base Color"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = bump
    nt.links.new(br.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    b.inputs["Roughness"].default_value = rough
    _M[nome] = m
    return m


def mat_asfalto():
    if "asfalto" in _M:
        return _M["asfalto"]
    m = bpy.data.materials.new("asfalto")
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    b = N["Principled BSDF"]
    tc = N.new("ShaderNodeTexCoord")
    nz = N.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 0.6
    nz.inputs["Detail"].default_value = 10
    ramp = N.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.035, 0.035, 0.038, 1)
    ramp.color_ramp.elements[1].color = (0.11, 0.105, 0.1, 1)
    L.new(tc.outputs["Object"], nz.inputs["Vector"])
    L.new(nz.outputs["Fac"], ramp.inputs["Fac"])
    vo = N.new("ShaderNodeTexVoronoi")  # pedrisco
    vo.inputs["Scale"].default_value = 90
    L.new(tc.outputs["Object"], vo.inputs["Vector"])
    r2 = N.new("ShaderNodeValToRGB")
    r2.color_ramp.elements[0].position = 0.0
    r2.color_ramp.elements[0].color = (1, 1, 1, 1)
    r2.color_ramp.elements[1].position = 0.12
    r2.color_ramp.elements[1].color = (0, 0, 0, 1)
    L.new(vo.outputs["Distance"], r2.inputs["Fac"])
    mx = N.new("ShaderNodeMix")
    mx.data_type = "RGBA"
    mx.blend_type = "ADD"
    mx.inputs["Factor"].default_value = 0.08
    L.new(ramp.outputs["Color"], mx.inputs["A"])
    L.new(r2.outputs["Color"], mx.inputs["B"])
    L.new(mx.outputs["Result"], b.inputs["Base Color"])
    nz2 = N.new("ShaderNodeTexNoise")
    nz2.inputs["Scale"].default_value = 40
    L.new(tc.outputs["Object"], nz2.inputs["Vector"])
    bp = N.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.35
    L.new(nz2.outputs["Fac"], bp.inputs["Height"])
    L.new(bp.outputs["Normal"], b.inputs["Normal"])
    b.inputs["Roughness"].default_value = 0.88
    _M["asfalto"] = m
    return m


def M():
    """Paleta compartilhada."""
    return {
        "vidro": mat("vidro", (0.012, 0.016, 0.02), 0.03, 0.0, coat=1.0),
        "preto": mat("preto", (0.02, 0.02, 0.02), 0.55),
        "plastico": mat("plastico", (0.035, 0.035, 0.037), 0.7, noise=30),
        "pneu": mat("pneu", (0.014, 0.014, 0.014), 0.88),
        "calota": mat("calota", (0.62, 0.63, 0.65), 0.25, 1.0),
        "disco": mat("disco", (0.3, 0.29, 0.28), 0.5, 1.0),
        "farol": mat("farol", (0.85, 0.86, 0.88), 0.04, 0.6, coat=1.0),
        "lanterna": mat("lanterna", (0.55, 0.02, 0.01), 0.08, emis=((1, 0.05, 0.02), 0.25)),
        "pisca": mat("pisca", (0.9, 0.45, 0.05), 0.1),
        "cromo": mat("cromo", (0.8, 0.8, 0.82), 0.12, 1.0),
        "asfalto": mat_asfalto(),
        "faixa": mat("faixa", (0.85, 0.84, 0.78), 0.65, noise=9),
        "calcada": mat_tijolo("calcada", (0.55, 0.53, 0.5), (0.6, 0.58, 0.54), (0.33, 0.32, 0.3), 0.4, 0.4),
        "guia": mat("guia", (0.62, 0.61, 0.58), 0.8, noise=7, bump=0.2),
        "janela": mat("janela", (0.06, 0.09, 0.12), 0.06, coat=1.0),
        "moldura": mat("moldura", (0.9, 0.89, 0.86), 0.5),
        "telhado": mat_tijolo("telhado", (0.42, 0.15, 0.08), (0.36, 0.12, 0.06), (0.2, 0.08, 0.05), 0.22, 0.18, 0.7, 0.5),
        "porta": mat("porta", (0.32, 0.18, 0.1), 0.6, noise=25),
        "portao": mat("portao", (0.36, 0.38, 0.4), 0.45, 0.6),
        "tronco": mat("tronco", (0.2, 0.13, 0.08), 0.9, noise=15, bump=0.4),
        "folha": mat("folha", (0.08, 0.26, 0.06), 0.7, noise=6),
        "poste": mat("poste", (0.52, 0.52, 0.5), 0.75, noise=5),
        "placa": mat("placa", (0.95, 0.38, 0.05), 0.4),
        "branco": mat("branco", (0.92, 0.92, 0.9), 0.4),
        "terra": mat("terra", (0.25, 0.15, 0.08), 0.95, noise=14, bump=0.6),
        "lixeira": mat("lixeira", (0.1, 0.3, 0.12), 0.5),
        "vaso": mat("vaso", (0.5, 0.22, 0.12), 0.7),
        "medidor": mat("medidor", (0.7, 0.7, 0.68), 0.5),
        "mancha": mat("mancha", (0.012, 0.012, 0.014), 0.25),
        "muro": mat_tijolo("muro", (0.75, 0.72, 0.66), (0.7, 0.67, 0.62), (0.6, 0.58, 0.54), 0.6, 0.3, 0.9, 0.15),
    }


def caixa(nome, loc, dim, m, bevel=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.object
    o.name = nome
    o.scale = (dim[0] / 2, dim[1] / 2, dim[2] / 2)
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(m)
    if bevel:
        bv = o.modifiers.new("bv", "BEVEL")
        bv.width, bv.segments = bevel, 3
    return o


def cilindro(nome, loc, r, h, m, rot=(0, 0, 0), verts=32, suave=True):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.object
    o.name = nome
    o.data.materials.append(m)
    if suave:
        bpy.ops.object.shade_auto_smooth()
    return o


def vazio(nome, loc=(0, 0, 0)):
    e = bpy.data.objects.new(nome, None)
    _sc().collection.objects.link(e)
    e.location = loc
    return e


def prender(filho, pai):
    """Parenta mantendo a posição no mundo."""
    bpy.context.view_layer.update()
    mw = filho.matrix_world.copy()
    filho.parent = pai
    filho.matrix_world = mw


def perfil(nome, pts, larg, m, y0=0.0, topo_larg=None, bevel=0.05):
    """Extruda um perfil lateral (x,z) na largura y; afina em cima (topo_larg)."""
    me = bpy.data.meshes.new(nome)
    bm = bmesh.new()
    vs = [bm.verts.new((x, -larg / 2 + y0, z)) for x, z in pts]
    f = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in ext["geom"] if isinstance(e, bmesh.types.BMVert)]:
        v.co.y += larg
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if topo_larg:
        zs = [p[1] for p in pts]
        z0, z1 = min(zs), max(zs)
        for v in bm.verts:
            k = (v.co.z - z0) / (z1 - z0)
            v.co.y = y0 + (v.co.y - y0) * (1 + (topo_larg / larg - 1) * k)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(nome, me)
    _sc().collection.objects.link(o)
    o.data.materials.append(m)
    if bevel:
        bv = o.modifiers.new("bv", "BEVEL")
        bv.width, bv.segments, bv.limit_method = bevel, 4, "ANGLE"
    for p in o.data.polygons:
        p.use_smooth = True
    return o


# ---------- roda ----------
def roda(nome, pai, loc, lado, mm, raio_calota=0.17):
    """Empty no cubo da roda (gira em Y) com pneu e calota de 6 raios; devolve (eixo, pneu)."""
    eixo = vazio(nome, loc)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.205, minor_radius=0.1, location=loc, rotation=(math.pi / 2, 0, 0), major_segments=56, minor_segments=20)
    pn = bpy.context.object
    pn.name = nome + "_pneu"
    pn.scale = (1.0, 1.0, 1.45)
    pn.data.materials.append(mm["pneu"])
    bpy.ops.object.shade_smooth()
    x, y, z = loc
    cal = cilindro(nome + "_calota", (x, y + lado * 0.035, z), raio_calota, 0.07, mm["calota"], rot=(math.pi / 2, 0, 0), verts=40)
    bv = cal.modifiers.new("bv", "BEVEL")
    bv.width, bv.segments = 0.015, 2
    pecas = [pn, cal]
    for i in range(6):  # vãos da calota
        a = i * math.pi / 3
        pecas.append(caixa(nome + "_vao", (x + 0.105 * math.cos(a), y + lado * 0.072, z + 0.105 * math.sin(a)), (0.075, 0.01, 0.035), mm["preto"], rot=(0, -a, 0)))
    pecas.append(cilindro(nome + "_centro", (x, y + lado * 0.074, z), 0.035, 0.012, mm["cromo"], rot=(math.pi / 2, 0, 0)))
    for p in pecas:
        prender(p, eixo)
    prender(eixo, pai)
    return eixo, pn


# ---------- carro ----------
def carro(nome, cor, loc=(0, 0, 0), rot_z=0.0):
    """Hatch compacto de 3,84 m (sem marca). Frente em -X. Devolve dict com raiz, piv, rodas e pneus."""
    mm = M()
    pint = mat("pintura_" + nome, cor, 0.28, 0.25, coat=1.0)
    antes = set(bpy.data.objects)
    raiz = vazio(nome)
    piv = vazio(nome + "_piv", (-1.23, 0, 0))
    prender(piv, raiz)
    W = 1.66
    corpo = perfil(nome + "_corpo", [(-1.78, 0.22), (-1.90, 0.30), (-1.93, 0.48), (-1.87, 0.64), (-1.62, 0.75), (-0.70, 0.91),
                                     (1.66, 0.98), (1.86, 0.92), (1.91, 0.56), (1.89, 0.30), (1.76, 0.22)], W, pint, bevel=0.07)
    for x in (-1.23, 1.24):  # caixas de roda
        bpy.ops.mesh.primitive_cylinder_add(radius=0.37, depth=W + 0.4, location=(x, 0, 0.30), rotation=(math.pi / 2, 0, 0), vertices=48)
        cut = bpy.context.object
        cut.hide_render = True
        cut.display_type = "WIRE"
        bo = corpo.modifiers.new("arco", "BOOLEAN")
        bo.object, bo.operation = cut, "DIFFERENCE"
        prender(cut, piv)
    corpo.modifiers.move(0, len(corpo.modifiers) - 1)
    perfil(nome + "_estufa", [(-0.72, 0.89), (0.02, 1.40), (1.20, 1.42), (1.74, 0.99)], 1.56, mm["vidro"], topo_larg=1.22, bevel=0.05)
    perfil(nome + "_colA", [(-0.73, 0.90), (-0.65, 0.90), (0.03, 1.425), (-0.04, 1.425)], 1.575, pint, topo_larg=1.24, bevel=0.015)
    perfil(nome + "_colB", [(0.52, 0.92), (0.62, 0.92), (0.62, 1.42), (0.52, 1.42)], 1.575, mm["preto"], topo_larg=1.25, bevel=0.01)
    perfil(nome + "_colC", [(1.12, 0.95), (1.16, 1.425), (1.26, 1.425), (1.75, 1.0)], 1.575, pint, topo_larg=1.25, bevel=0.03)
    perfil(nome + "_teto", [(-0.02, 1.40), (0.02, 1.435), (1.24, 1.44), (1.28, 1.41)], 1.26, pint, bevel=0.03)
    perfil(nome + "_vigia", [(1.26, 1.38), (1.73, 1.01), (1.755, 1.02), (1.285, 1.40)], 1.08, mm["vidro"], bevel=0.01)
    caixa(nome + "_pcD", (-1.92, 0, 0.36), (0.1, 1.64, 0.2), pint, 0.045)
    caixa(nome + "_boca", (-1.975, 0, 0.36), (0.03, 0.86, 0.12), mm["plastico"], 0.03)
    caixa(nome + "_gradeSup", (-1.89, 0, 0.60), (0.03, 0.42, 0.05), mm["plastico"], 0.015)
    caixa(nome + "_placaD", (-1.98, 0, 0.27), (0.015, 0.36, 0.1), mm["branco"], 0.004)
    caixa(nome + "_pcT", (1.90, 0, 0.36), (0.1, 1.64, 0.2), pint, 0.045)
    caixa(nome + "_frisoT", (1.955, 0, 0.30), (0.02, 1.4, 0.05), mm["plastico"], 0.008)
    caixa(nome + "_placaT", (1.925, 0, 0.62), (0.02, 0.4, 0.13), mm["branco"], 0.005)
    caixa(nome + "_puxador", (1.93, 0, 0.74), (0.02, 0.36, 0.035), mm["cromo"], 0.006)
    for s in (-1, 1):
        # faróis grandes puxados para trás em cima do para-lama
        caixa(nome + "_farol", (-1.73, s * 0.56, 0.71), (0.42, 0.34, 0.1), mm["farol"], 0.035, rot=(0, math.radians(14), s * math.radians(-14)))
        caixa(nome + "_pisca", (-1.9, s * 0.74, 0.62), (0.05, 0.12, 0.05), mm["pisca"], 0.015)
        caixa(nome + "_lanterna", (1.86, s * 0.66, 0.80), (0.1, 0.3, 0.24), mm["lanterna"], 0.03, rot=(0, math.radians(-10), 0))
        caixa(nome + "_retrov", (-0.6, s * 0.9, 0.99), (0.16, 0.16, 0.11), pint, 0.035)
        caixa(nome + "_retrovV", (-0.535, s * 0.9, 0.99), (0.01, 0.12, 0.08), mm["vidro"], 0.01)
        caixa(nome + "_macaneta", (0.42, s * 0.835, 0.82), (0.15, 0.02, 0.03), mm["plastico"], 0.008)
        caixa(nome + "_friso", (0.0, s * 0.838, 0.50), (1.6, 0.02, 0.06), mm["plastico"], 0.008)
        caixa(nome + "_soleira", (0.0, s * 0.80, 0.235), (1.6, 0.06, 0.05), mm["plastico"], 0.01)
        for px, h in ((-0.66, 0.6), (0.6, 0.6)):  # vincos da porta
            caixa(nome + "_vinco", (px, s * 0.834, 0.61), (0.008, 0.01, h), mm["preto"])
        caixa(nome + "_vincoS", (-0.03, s * 0.834, 0.91), (1.26, 0.01, 0.008), mm["preto"])
    corpo_objs = set(bpy.data.objects) - antes - {raiz, piv}
    for o in corpo_objs:
        if o.parent is None:
            prender(o, piv)
    rodas, pneus = {}, {}
    for chave, x, pai in (("D", -1.23, raiz), ("T", 1.24, piv)):
        for s, ld in ((-1, "E"), (1, "C")):  # E = lado da rua (y<0), C = lado da calçada
            eixo, pn = roda(f"{nome}_roda{chave}{ld}", pai, (x, s * 0.72, 0.30), s, mm)
            if chave == "T":
                disco = cilindro(f"{nome}_disco{ld}", (x, s * 0.6, 0.30), 0.13, 0.03, mm["disco"], rot=(math.pi / 2, 0, 0))
                prender(disco, piv)
            rodas[chave + ld], pneus[chave + ld] = eixo, pn
    raiz.location = loc
    raiz.rotation_euler.z = rot_z
    return {"raiz": raiz, "piv": piv, "rodas": rodas, "pneus": pneus, "pint": pint}


# ---------- cenário: rua de bairro dos dois lados ----------
def _casas(lado, frente, x0, x1, cores, seed):
    """Fileira de casas com a fachada no plano y=frente, virada para a rua (lado=+1: casas em y>frente)."""
    mm = M()
    d = -lado  # direção da fachada para a rua
    x, i = x0, seed
    while x < x1:
        w = [6.5, 5.5, 7.5, 6.0][i % 4]
        h = [3.2, 5.8, 3.4, 6.0, 3.0][i % 5]
        parede = mat(f"parede{i % len(cores)}", cores[i % len(cores)], 0.85, noise=3, bump=0.15)
        cx = x + w / 2
        caixa("casa", (cx, frente + lado * 3.0, h / 2), (w - 0.15, 6.0, h), parede)
        caixa("rodape", (cx, frente + d * 0.02, 0.25), (w - 0.15, 0.04, 0.5), mm["muro"])
        caixa("beiral", (cx, frente + d * 0.25, h + 0.08), (w + 0.1, 0.5, 0.16), mm["moldura"])
        caixa("calha", (cx, frente + d * 0.5, h + 0.02), (w + 0.1, 0.08, 0.08), mm["poste"])
        if i % 2 == 0:
            bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=1, depth=1, location=(cx, frente + lado * 3.0, h + 0.8))
            t = bpy.context.object
            t.rotation_euler.z = math.pi / 4
            t.scale = (w * 0.72, 4.6, 1.6)
            t.data.materials.append(mm["telhado"])
        andares = 2 if h > 5 else 1
        for a in range(andares):
            for j in range(2 if w > 6 else 1):
                jx = x + w * (0.3 + 0.4 * j) if w > 6 else x + w * 0.7
                jz = 1.6 + a * 2.8
                caixa("moldJ", (jx, frente + d * 0.03, jz), (1.4, 0.06, 1.2), mm["moldura"], 0.02)
                caixa("janela", (jx, frente + d * 0.05, jz), (1.2, 0.04, 1.0), mm["janela"])
                caixa("divJ", (jx, frente + d * 0.075, jz), (0.04, 0.03, 1.0), mm["moldura"])
                caixa("peitoril", (jx, frente + d * 0.09, jz - 0.62), (1.5, 0.14, 0.05), mm["moldura"])
                for k in range(5):  # grade
                    caixa("grade", (jx - 0.5 + k * 0.25, frente + d * 0.12, jz), (0.02, 0.02, 1.05), mm["preto"])
        if i % 3 == 1:
            caixa("portao", (x + w * 0.32, frente + d * 0.06, 1.15), (2.6, 0.08, 2.3), mm["portao"])
            for k in range(12):
                caixa("ripa", (x + w * 0.32, frente + d * 0.11, 0.1 + k * 0.19), (2.6, 0.03, 0.025), mm["preto"])
        else:
            caixa("porta", (x + w * 0.3, frente + d * 0.06, 1.05), (0.95, 0.08, 2.1), mm["porta"], 0.02)
            caixa("macanetaP", (x + w * 0.3 + 0.35, frente + d * 0.11, 1.0), (0.1, 0.03, 0.03), mm["cromo"])
            caixa("degrau", (x + w * 0.3, frente + d * 0.25, 0.08), (1.3, 0.5, 0.16), mm["guia"])
        if i % 2 == 1:  # medidor de luz e vaso
            caixa("medidor", (x + w * 0.85, frente + d * 0.08, 1.4), (0.35, 0.12, 0.5), mm["medidor"], 0.02)
            cilindro("vaso", (x + w * 0.62, frente + d * 0.4, 0.2), 0.18, 0.4, mm["vaso"])
            bpy.ops.mesh.primitive_ico_sphere_add(radius=0.32, subdivisions=2, location=(x + w * 0.62, frente + d * 0.4, 0.6))
            bpy.context.object.data.materials.append(mm["folha"])
        x += w
        i += 1


def _arvore(tx, ty):
    mm = M()
    bpy.ops.mesh.primitive_cylinder_add(radius=0.13, depth=3.0, location=(tx, ty, 1.5))
    bpy.context.object.data.materials.append(mm["tronco"])
    for dx, dy, dz, r in ((0, 0, 3.4, 1.3), (0.8, 0.2, 3.0, 0.95), (-0.8, -0.1, 3.1, 1.0), (0.2, -0.3, 4.1, 0.9)):
        bpy.ops.mesh.primitive_ico_sphere_add(radius=r, subdivisions=3, location=(tx + dx, ty + dy, dz))
        f = bpy.context.object
        f.data.materials.append(mm["folha"])
        dsp = f.modifiers.new("d", "DISPLACE")
        tex = bpy.data.textures.get("nuvem") or bpy.data.textures.new("nuvem", "CLOUDS")
        tex.noise_scale = 0.35
        dsp.texture, dsp.strength = tex, 0.35
        bpy.ops.object.shade_smooth()


def cenario(guia=2.5, guia_oposta=-6.2, buraco=None):
    """Rua (asfalto sólido de 1,5 m de espessura para o corte), calçadas, casas, árvores, postes.
    buraco: (x0, x1, y0, y1, z0) recorta o asfalto (corte didático) com paredes de terra; devolve (chao, tampa)."""
    mm = M()
    ya, yb = guia_oposta, guia
    tampa = None
    if not buraco:
        chao = caixa("chao", (0, (ya + yb) / 2, -0.75), (140, yb - ya, 1.5), mm["asfalto"])
    else:  # o asfalto em 4 blocos em volta do buraco (sem booleano) + paredes de terra + tampa
        x0, x1, y0, y1, z0 = buraco

        def bloco(xa, xb, y_a, y_b):
            return caixa("chao", ((xa + xb) / 2, (y_a + y_b) / 2, -0.75), (xb - xa, y_b - y_a, 1.5), mm["asfalto"])
        chao = bloco(-70, x0, ya, yb)
        bloco(x1, 70, ya, yb)
        bloco(x0, x1, y1, yb)
        bloco(x0, x1, ya, y0)
        e = 0.02  # paredes de terra por dentro do buraco
        h = -z0 - 0.01  # topo 1 cm abaixo do asfalto: não briga com a tampa
        caixa("terraF", ((x0 + x1) / 2, y1 - e / 2, z0 + h / 2), (x1 - x0, e, h), mm["terra"])
        caixa("terraE", (x0 + e / 2, (y0 + y1) / 2, z0 + h / 2), (e, y1 - y0, h), mm["terra"])
        caixa("terraD", (x1 - e / 2, (y0 + y1) / 2, z0 + h / 2), (e, y1 - y0, h), mm["terra"])
        caixa("terraC", ((x0 + x1) / 2, (y0 + y1) / 2, z0 + e / 2), (x1 - x0, y1 - y0, e), mm["terra"])
        caixa("crosta", ((x0 + x1) / 2, y1 - e - 0.004, -0.05), (x1 - x0, 0.004, 0.08), mm["plastico"])
        tampa = caixa("tampa", ((x0 + x1) / 2, (y0 + y1) / 2, z0 / 2), (x1 - x0, y1 - y0, -z0), mm["asfalto"])
    ym = (guia + guia_oposta) / 2
    for i in range(-14, 14):
        caixa("faixa", (i * 4.5, ym, 0.002), (2.2, 0.13, 0.006), mm["faixa"])
    for g, s in ((guia, 1), (guia_oposta, -1)):
        caixa("guia", (0, g + s * 0.09, 0.08), (140, 0.18, 0.16), mm["guia"], 0.02)
        caixa("calcada", (0, g + s * 1.65, 0.075), (140, 2.95, 0.15), mm["calcada"])
    cores = [(0.12, 0.42, 0.38), (0.7, 0.25, 0.25), (0.8, 0.6, 0.25), (0.32, 0.5, 0.2), (0.8, 0.72, 0.6), (0.25, 0.4, 0.7)]
    _casas(1, guia + 3.6, -30, 32, cores, 0)
    _casas(-1, guia_oposta - 3.1, -30, 32, cores, 3)
    # borracharia "Explica Aí!": placa e pilha de pneus na calçada
    f = guia + 3.6
    caixa("placa", (2.5, f - 0.06, 3.9), (3.6, 0.12, 0.9), mm["placa"], 0.04)
    for txt, z, tam in (("EXPLICA AÍ!", 3.98, 0.42), ("BORRACHARIA", 3.62, 0.2)):
        bpy.ops.object.text_add(location=(2.5, f - 0.13, z), rotation=(math.pi / 2, 0, 0))
        t = bpy.context.object
        t.data.body, t.data.size = txt, tam
        t.data.align_x, t.data.align_y = "CENTER", "CENTER"
        t.data.extrude = 0.015
        t.data.materials.append(mm["branco"])
    for k in range(5):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.22, minor_radius=0.1, location=(4.6, f - 0.5, 0.26 + k * 0.2), major_segments=32, minor_segments=12)
        bpy.context.object.data.materials.append(mm["pneu"])
    for k in range(3):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.22, minor_radius=0.1, location=(5.2, f - 0.45, 0.26 + k * 0.2), major_segments=32, minor_segments=12)
        bpy.context.object.data.materials.append(mm["pneu"])
    # detalhes de rua
    cilindro("bueiro", (-3.5, ym + 1.4, 0.004), 0.32, 0.01, mm["poste"], verts=24)
    caixa("boca_lobo", (6.5, guia - 0.15, 0.01), (0.9, 0.3, 0.02), mm["preto"])
    for k in range(8):
        caixa("grelha", (6.1 + k * 0.11, guia - 0.15, 0.022), (0.03, 0.3, 0.01), mm["poste"])
    cilindro("mancha", (-2.8, -0.4, 0.003), 0.45, 0.002, mm["mancha"], verts=24).scale.x = 1.6
    cilindro("lixeira", (-4.2, guia + 0.6, 0.55), 0.25, 0.8, mm["lixeira"])
    cilindro("lixeira2", (9.0, guia_oposta - 0.6, 0.55), 0.25, 0.8, mm["lixeira"])
    import random
    rnd = random.Random(7)
    for _ in range(40):  # pedrinhas e folhas secas junto à guia
        gx = rnd.uniform(-12, 12)
        gy = (guia - 0.12 - rnd.uniform(0, 0.4)) if rnd.random() < 0.7 else (guia_oposta + 0.12 + rnd.uniform(0, 0.4))
        bpy.ops.mesh.primitive_ico_sphere_add(radius=rnd.uniform(0.015, 0.04), subdivisions=1, location=(gx, gy, 0.01))
        p = bpy.context.object
        p.scale.z = 0.4
        p.data.materials.append(mm["guia"] if rnd.random() < 0.6 else mm["tronco"])
    for tx, ty in ((-9.0, guia + 2.4), (7.5, guia + 2.4), (21.0, guia + 2.4), (-15, guia_oposta - 1.6), (13, guia_oposta - 1.6)):
        _arvore(tx, ty)
    postes = (-14.0, 14.0)
    py = guia + 0.5
    for px in postes:
        caixa("poste", (px, py, 4.5), (0.22, 0.22, 9.0), mm["poste"])
        caixa("cruzeta", (px, py, 8.5), (0.12, 1.6, 0.12), mm["poste"])
    for dy in (-0.6, 0.0, 0.6):
        cu = bpy.data.curves.new("fio", "CURVE")
        cu.dimensions, cu.bevel_depth = "3D", 0.012
        sp = cu.splines.new("BEZIER")
        sp.bezier_points.add(1)
        for k, px in enumerate(postes):
            p = sp.bezier_points[k]
            p.co = (px, py + dy, 8.6)
            p.handle_left = p.handle_right = (px + (8 if k == 0 else -8), py + dy, 7.3)
        o = bpy.data.objects.new("fio", cu)
        _sc().collection.objects.link(o)
        o.data.materials.append(mm["preto"])
    return chao, tampa


def luz(sol=3.2, ceu=0.35):
    w = bpy.data.worlds.new("mundo")
    _sc().world = w
    w.use_nodes = True
    nt = w.node_tree
    sky = nt.nodes.new("ShaderNodeTexSky")
    for attr, val in (("sun_elevation", math.radians(38)), ("sun_rotation", math.radians(150)), ("air_density", 1.2)):
        if hasattr(sky, attr):
            setattr(sky, attr, val)
    nt.links.new(sky.outputs["Color"], nt.nodes["Background"].inputs["Color"])
    nt.nodes["Background"].inputs["Strength"].default_value = ceu
    bpy.ops.object.light_add(type="SUN", rotation=(math.radians(52), 0, math.radians(150)))
    s = bpy.context.object.data
    s.energy, s.angle = sol, math.radians(2.5)
    s.color = (1.0, 0.96, 0.9)


def render_rapido(res_x=720, res_y=1280, samples=16):
    sc = _sc()
    r = sc.render
    r.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.05
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 4
    sc.cycles.diffuse_bounces = 2
    sc.cycles.glossy_bounces = 2
    sc.cycles.transmission_bounces = 2
    sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = False
    r.use_persistent_data = True
    r.resolution_x, r.resolution_y = res_x, res_y
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.exposure = -1.6
    looks = [i.identifier for i in sc.view_settings.bl_rna.properties["look"].enum_items]
    sc.view_settings.look = "AgX - Punchy" if "AgX - Punchy" in looks else "None"
    r.image_settings.file_format = "PNG"
