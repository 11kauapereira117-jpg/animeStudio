"""Visual 'desenho 3D': cor chapada + contorno preto grosso + cabeça quadrada com rosto desenhado.
Vai por cima do manequim UAL (mesmo rig das animações), então anima sem quebrar."""
import bmesh
import bpy
from mathutils import Matrix, Vector


def flat(nome, cor, sombra=0.35):
    """Cor quase chapada: mistura emissão (cor pura) com um pouco de difuso (volume leve)."""
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    N.remove(N["Principled BSDF"])
    em = N.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*cor, 1)
    df = N.new("ShaderNodeBsdfDiffuse")
    df.inputs["Color"].default_value = (*cor, 1)
    mx = N.new("ShaderNodeMixShader")
    mx.inputs["Fac"].default_value = sombra
    L.new(em.outputs[0], mx.inputs[1])
    L.new(df.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], N["Material Output"].inputs["Surface"])
    return m


def camisa_time(cor=(0.98, 0.72, 0.0), detalhe=(0.0, 0.32, 0.08), sombra=0.35):
    """Camisa de time genérica (sem escudo/marca): corpo de uma cor, gola e punhos de outra, faixa no peito."""
    m = flat("camisa_time", cor, sombra)
    N, L = m.node_tree.nodes, m.node_tree.links
    tc = N.new("ShaderNodeTexCoord")
    sp = N.new("ShaderNodeSeparateXYZ")
    L.new(tc.outputs["Generated"], sp.inputs[0])
    ab = N.new("ShaderNodeMath")
    ab.operation = "SUBTRACT"
    L.new(sp.outputs["X"], ab.inputs[0])
    ab.inputs[1].default_value = 0.5
    ab2 = N.new("ShaderNodeMath")
    ab2.operation = "ABSOLUTE"
    L.new(ab.outputs[0], ab2.inputs[0])
    punho = N.new("ShaderNodeMath")
    punho.operation = "GREATER_THAN"
    L.new(ab2.outputs[0], punho.inputs[0])
    punho.inputs[1].default_value = 0.445
    gola = N.new("ShaderNodeMath")
    gola.operation = "GREATER_THAN"
    L.new(sp.outputs["Z"], gola.inputs[0])
    gola.inputs[1].default_value = 0.93
    fx = N.new("ShaderNodeMapRange")  # faixa horizontal no peito, só no tronco
    fx.inputs["From Min"].default_value, fx.inputs["From Max"].default_value = 0.70, 0.705
    fx2 = N.new("ShaderNodeMapRange")
    fx2.inputs["From Min"].default_value, fx2.inputs["From Max"].default_value = 0.76, 0.755
    L.new(sp.outputs["Z"], fx.inputs["Value"])
    L.new(sp.outputs["Z"], fx2.inputs["Value"])
    faixa = N.new("ShaderNodeMath")
    faixa.operation = "MULTIPLY"
    L.new(fx.outputs[0], faixa.inputs[0])
    L.new(fx2.outputs[0], faixa.inputs[1])
    tr = N.new("ShaderNodeMath")
    tr.operation = "LESS_THAN"
    L.new(ab2.outputs[0], tr.inputs[0])
    tr.inputs[1].default_value = 0.17
    fxt = N.new("ShaderNodeMath")
    fxt.operation = "MULTIPLY"
    L.new(faixa.outputs[0], fxt.inputs[0])
    L.new(tr.outputs[0], fxt.inputs[1])
    tot = N.new("ShaderNodeMath")
    tot.operation = "MAXIMUM"
    L.new(punho.outputs[0], tot.inputs[0])
    L.new(gola.outputs[0], tot.inputs[1])
    tot2 = N.new("ShaderNodeMath")
    tot2.operation = "MAXIMUM"
    L.new(tot.outputs[0], tot2.inputs[0])
    L.new(fxt.outputs[0], tot2.inputs[1])
    mx = N.new("ShaderNodeMix")
    mx.data_type = "RGBA"
    L.new(tot2.outputs[0], mx.inputs["Factor"])
    mx.inputs["A"].default_value = (*cor, 1)
    mx.inputs["B"].default_value = (*detalhe, 1)
    for n in N:
        if n.type in ("EMISSION", "BSDF_DIFFUSE"):
            L.new(mx.outputs["Result"], n.inputs["Color"])
    return m


def _afinar(arm):
    """Tira o corpo de fisiculturista: braços e coxas mais finos (só a grossura, não o comprimento)."""
    for osso, f in (("upperarm_l", 0.8), ("upperarm_r", 0.8), ("thigh_l", 0.88), ("thigh_r", 0.88),
                    ("spine_03", 0.9)):
        c = arm.pose.bones[osso].constraints.new("LIMIT_SCALE")
        for e in "xz":
            setattr(c, f"use_min_{e}", True)
            setattr(c, f"use_max_{e}", True)
            setattr(c, f"min_{e}", f)
            setattr(c, f"max_{e}", f)
        c.owner_space = "LOCAL"


def _mat_contorno():
    m = bpy.data.materials.get("contorno")
    if m:
        return m
    m = bpy.data.materials.new("contorno")
    m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    N.remove(N["Principled BSDF"])
    geo = N.new("ShaderNodeNewGeometry")
    em = N.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (0.005, 0.004, 0.004, 1)
    tr = N.new("ShaderNodeBsdfTransparent")
    mx = N.new("ShaderNodeMixShader")
    L.new(geo.outputs["Backfacing"], mx.inputs["Fac"])
    L.new(em.outputs[0], mx.inputs[1])
    L.new(tr.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], N["Material Output"].inputs["Surface"])
    return m


def contorno(o, esp=0.012):
    """Casca invertida (inverted hull): vira linha preta grossa em volta da silhueta."""
    o.data.materials.append(_mat_contorno())
    s = o.modifiers.new("contorno", "SOLIDIFY")
    s.thickness, s.offset, s.use_flip_normals, s.use_rim = esp, 1.0, True, False
    s.material_offset = len(o.data.materials) - 1


def _prende_cabeca(arm, objs):
    """Objetos criados em coordenadas de repouso do rig -> presos ao osso Head."""
    hb = arm.data.bones["Head"]
    bpy.context.view_layer.update()
    A = arm.matrix_world.copy()
    for o in objs:
        mw = A @ o.matrix_world
        o.parent, o.parent_type, o.parent_bone = arm, "BONE", "Head"
        o.matrix_parent_inverse = (arm.matrix_world @ hb.matrix_local @ Matrix.Translation((0, hb.length, 0))).inverted()
        o.matrix_basis = mw


def _caixa(nome, centro, tam, mat, bevel=0.02):
    bpy.ops.mesh.primitive_cube_add(location=centro)
    o = bpy.context.object
    o.name = nome
    o.scale = tuple(t / 2 for t in tam)
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(mat)
    if bevel:
        b = o.modifiers.new("bevel", "BEVEL")
        b.width, b.segments = bevel, 4
    return o


def _disco(nome, centro, rx, rz, mat, rot_x=1.5708):
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=1, depth=0.004, location=centro, rotation=(rot_x, 0, 0))
    o = bpy.context.object
    o.name = nome
    o.scale = (rx, rz, 1)
    o.data.materials.append(mat)
    return o


CIMA = ("spine_01", "spine_02", "spine_03", "neck_01", "clavicle_l", "clavicle_r", "upperarm_l", "upperarm_r",
        "lowerarm_l", "lowerarm_r", "pelvis")
BAIXO = ("pelvis", "thigh_l", "thigh_r", "calf_l", "calf_r")
PES = ("foot_l", "foot_r", "ball_l", "ball_r")


def vestir_toon(corpo, pecas):
    """Roupa pelo osso que manda em cada vértice (manga inteira, sem buraco); infla e segue o rig."""
    nomes = {g.index: g.name for g in corpo.vertex_groups}
    Mw = corpo.matrix_world.copy()
    zs = [(Mw @ v.co).z for v in corpo.data.vertices]
    z0, z1 = min(zs), max(zs)
    out = []
    for nome, ossos, inflar, mat in pecas:
        o = corpo.copy()
        o.data = corpo.data.copy()
        o.name = nome
        for m in list(o.modifiers):
            if m.type != "ARMATURE":
                o.modifiers.remove(m)
        corpo.users_collection[0].objects.link(o)
        bm = bmesh.new()
        bm.from_mesh(o.data)
        dl = bm.verts.layers.deform.active
        fora = []
        for v in bm.verts:
            pesos = v[dl]
            dono = nomes.get(max(pesos.keys(), key=lambda i: pesos[i])) if pesos else None
            if dono not in ossos:
                fora.append(v)
            elif dono == "pelvis" and "spine_01" in ossos and ((Mw @ v.co).z - z0) / (z1 - z0) < 0.55:
                fora.append(v)  # camisa: barra reta no quadril, não desce entre as pernas
        bmesh.ops.delete(bm, geom=fora, context="VERTS")
        bm.to_mesh(o.data)
        bm.free()
        o.data.materials.clear()
        o.data.materials.append(mat)
        d = o.modifiers.new("inflar", "DISPLACE")
        d.direction, d.strength, d.mid_level = "NORMAL", inflar, 0.0
        o.modifiers.move(len(o.modifiers) - 1, 0)
        for pl in o.data.polygons:
            pl.use_smooth = True
        out.append(o)
    return out


def _meio_disco(nome, centro, rx, rz, mat):
    """Sorriso: metade de baixo de uma elipse, de frente (-Y)."""
    me = bpy.data.meshes.new(nome)
    import math
    pts = [(rx * math.cos(a), 0, -rz * math.sin(a)) for a in [i * math.pi / 20 for i in range(21)]]
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in pts]
    bm.faces.new(vs)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(nome, me)
    bpy.context.scene.collection.objects.link(o)
    o.location = centro
    me.materials.append(mat)
    return o


def toon(arm, pele=(0.62, 0.36, 0.22), camisa=None, calca=(0.02, 0.02, 0.025),
         tenis=(0.85, 0.85, 0.85), cabelo=(0.07, 0.035, 0.015), cab_escala=1.4):
    """Chame logo depois de add_boneco(manequim=True), com a âncora ainda na origem."""
    corpo = max((c for c in arm.children if c.type == "MESH"), key=lambda o: len(o.data.vertices))
    # 1) mede e tira a cabeça redonda do manequim (vira cabeça quadrada de desenho)
    g = corpo.vertex_groups.get("Head")
    Ainv = arm.matrix_world.inverted() @ corpo.matrix_world
    cab = [Ainv @ v.co for v in corpo.data.vertices if g and any(e.group == g.index and e.weight > 0.5 for e in v.groups)]
    cx = sum(v.x for v in cab) / len(cab)
    y0, y1 = min(v.y for v in cab), max(v.y for v in cab)
    z0, z1 = min(v.z for v in cab), max(v.z for v in cab)
    bm = bmesh.new()
    bm.from_mesh(corpo.data)
    dl = bm.verts.layers.deform.active
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v[dl].get(g.index, 0) > 0.5], context="VERTS")
    bm.to_mesh(corpo.data)
    bm.free()
    corpo.data.materials.clear()
    corpo.data.materials.append(flat("pele", pele))
    # 2) roupa larga chapada
    roupa = vestir_toon(corpo, [
        ("camisa", CIMA, 0.038, camisa or camisa_time()),
        ("calca", BAIXO, 0.025, flat("calca", calca)),
        ("tenis", PES, 0.03, flat("tenis", tenis)),
    ])
    for o in [corpo] + roupa:
        contorno(o, 0.012)
    _afinar(arm)
    # 3) cabeça quadrada + cabelo em bloco + rosto desenhado
    k = cab_escala
    h = (z1 - z0) * 1.02 * k
    w, d = h * 0.86, h * 0.8
    zc = z0 + h / 2 - 0.02
    yc = (y0 + y1) / 2 + 0.01
    fr = yc - d / 2  # frente do rosto (rig olha para -Y)
    P = flat("pele_cab", pele)
    C = flat("cabelo", cabelo, 0.2)
    B = flat("branco", (0.95, 0.95, 0.95), 0.1)
    K = flat("preto", (0.004, 0.004, 0.004), 0.0)
    objs = [_caixa("cabeca", (cx, yc, zc), (w, d, h), P, 0.05)]
    for s_ in (-1, 1):
        objs.append(_caixa("orelha", (cx + s_ * w * 0.5, yc + d * 0.08, zc), (0.04, 0.045 * k, 0.065 * k), P, 0.012))
    # cabelo: tampa por cima com aba na testa e nuca (uma peça só por bloco, nada solto)
    objs.append(_caixa("cabelo_topo", (cx, yc + 0.006, zc + h * 0.43), (w * 1.06, d * 1.08, h * 0.24), C, 0.035))
    objs.append(_caixa("cabelo_tras", (cx, yc + d * 0.36, zc + h * 0.14), (w * 1.06, d * 0.34, h * 0.6), C, 0.02))
    objs.append(_caixa("franja", (cx - w * 0.08, fr + 0.01, zc + h * 0.31), (w * 0.9, 0.045, h * 0.1), C, 0.012))
    for o in objs:
        contorno(o, 0.008)
    f = fr - 0.003
    for s in (-1, 1):
        ex = cx + s * w * 0.21
        ez = zc + h * 0.07
        objs.append(_disco("olho_borda", (ex, f, ez), 0.022 * k, 0.024 * k, K))
        objs.append(_disco("olho", (ex, f - 0.002, ez), 0.018 * k, 0.019 * k, B))
        objs.append(_disco("pupila", (ex - s * 0.002, f - 0.004, ez - 0.002), 0.011 * k, 0.013 * k, K))
        objs.append(_caixa("palpebra", (ex, f - 0.005, ez + 0.017 * k), (0.046 * k, 0.004, 0.008 * k), K, 0))
        sb = _caixa("sobrancelha", (ex, f - 0.002, ez + 0.04 * k), (0.044 * k, 0.006, 0.011 * k), C, 0)
        sb.rotation_euler.y = s * 0.1
        objs.append(sb)
    objs.append(_meio_disco("boca_borda", (cx, f, zc - h * 0.16), 0.058 * k, 0.04 * k, K))
    objs.append(_meio_disco("dentes", (cx, f - 0.002, zc - h * 0.16 - 0.005), 0.048 * k, 0.03 * k, B))
    nariz = _caixa("nariz", (cx, f - 0.005, zc - h * 0.04), (0.016 * k, 0.012, 0.026 * k), P, 0.004)
    contorno(nariz, 0.004)
    objs.append(nariz)
    _prende_cabeca(arm, objs)
    return objs
