"""Prévia 3D (Blender/bpy, grátis) do vídeo do macaco hidráulico.

Rua de bairro realista, casas, hatch vermelho estilo Gol (sem marca) com o pneu de trás murcho.
Uso:  python macaco3d.py [saida_dir] [--frame N] [--res 720]
"""
import math
import os
import sys

import bpy  # noqa: I001 (bpy antes de bmesh)
import bmesh
from mathutils import Vector

args = sys.argv[1:]
OUT = args[0] if args and not args[0].startswith("--") else "out/macaco3d"
FRAME = int(args[args.index("--frame") + 1]) if "--frame" in args else None
RES = int(args[args.index("--res") + 1]) if "--res" in args else 720
SAMPLES = int(args[args.index("--samples") + 1]) if "--samples" in args else 32
LOOK = args[args.index("--look") + 1] if "--look" in args else "howcome"  # howcome|realista|noite|contorno|lowpoly
GANCHO = "--gancho" in args  # 3 s: você tenta levantar a traseira na mão
FPS, DUR = 24, (3.0 if GANCHO else 5.0)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


# ---------- materiais ----------
def mat(nome, cor, rough=0.5, metal=0.0, coat=0.0, emis=None, transm=0.0, noise=None):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if coat:
        b.inputs["Coat Weight"].default_value = coat
    if transm:
        b.inputs["Transmission Weight"].default_value = transm
    if emis:
        b.inputs["Emission Color"].default_value = (*emis[0], 1)
        b.inputs["Emission Strength"].default_value = emis[1]
    if noise:  # variação suave de cor (reboco, asfalto)
        tc = nt.nodes.new("ShaderNodeTexCoord")
        nz = nt.nodes.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = noise
        nz.inputs["Detail"].default_value = 8
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].color = (*[c * 0.82 for c in cor], 1)
        ramp.color_ramp.elements[1].color = (*[min(1, c * 1.1) for c in cor], 1)
        nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
        nt.links.new(nz.outputs["Fac"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    return m


M = {
    "pintura": mat("pintura", (0.32, 0.006, 0.004), 0.3, 0.2, coat=1.0),
    "vidro": mat("vidro", (0.015, 0.02, 0.025), 0.04, 0.0, coat=1.0),
    "preto": mat("preto", (0.02, 0.02, 0.02), 0.6),
    "pneu": mat("pneu", (0.012, 0.012, 0.012), 0.9),
    "roda": mat("roda", (0.5, 0.51, 0.53), 0.3, 1.0),
    "farol": mat("farol", (0.9, 0.9, 0.9), 0.05, 0.0, emis=((1, 0.97, 0.9), 0.3)),
    "lanterna": mat("lanterna", (0.6, 0.02, 0.01), 0.1, emis=((1, 0.05, 0.02), 0.4)),
    "asfalto": mat("asfalto", (0.09, 0.09, 0.095), 0.85, noise=40),
    "calcada": mat("calcada", (0.62, 0.6, 0.56), 0.8, noise=12),
    "faixa": mat("faixa", (0.85, 0.85, 0.82), 0.6),
    "janela": mat("janela", (0.08, 0.12, 0.16), 0.08, coat=1.0),
    "moldura": mat("moldura", (0.92, 0.92, 0.9), 0.5),
    "telhado": mat("telhado", (0.45, 0.17, 0.1), 0.7, noise=20),
    "porta": mat("porta", (0.35, 0.2, 0.12), 0.6),
    "portao": mat("portao", (0.4, 0.42, 0.44), 0.45, 0.6),
    "tronco": mat("tronco", (0.22, 0.14, 0.08), 0.9),
    "folha": mat("folha", (0.1, 0.32, 0.08), 0.7, noise=6),
    "poste": mat("poste", (0.55, 0.55, 0.53), 0.7, noise=5),
    "placa": mat("placa", (0.95, 0.38, 0.05), 0.4),
    "branco": mat("branco", (0.95, 0.95, 0.95), 0.4),
}
PAREDES = [(0.12, 0.42, 0.38), (0.7, 0.25, 0.25), (0.8, 0.6, 0.25), (0.32, 0.5, 0.2), (0.8, 0.72, 0.6), (0.25, 0.4, 0.7)]


def caixa(nome, loc, dim, m, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.object
    o.name = nome
    o.scale = (dim[0] / 2, dim[1] / 2, dim[2] / 2)
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(m)
    if bevel:
        bv = o.modifiers.new("bv", "BEVEL")
        bv.width, bv.segments = bevel, 3
    return o


def perfil(nome, pts, larg, m, y0=0.0, topo_larg=None, z_corte=None, bevel=0.05):
    """Extruda um perfil lateral (x,z) na largura y; afina em cima (topo_larg) para a estufa."""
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
            esc = 1 + (topo_larg / larg - 1) * k
            v.co.y = y0 + (v.co.y - y0) * esc
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(nome, me)
    sc.collection.objects.link(o)
    o.data.materials.append(m)
    if bevel:
        bv = o.modifiers.new("bv", "BEVEL")
        bv.width, bv.segments, bv.limit_method = bevel, 4, "ANGLE"
    for p in o.data.polygons:
        p.use_smooth = True
    return o


# ---------- o carro (hatch 2 volumes estilo Gol, sem marca) ----------
def carro():
    raiz = bpy.data.objects.new("carro", None)
    sc.collection.objects.link(raiz)
    W = 1.66
    corpo = perfil("corpo", [(-1.95, 0.24), (-1.99, 0.46), (-1.93, 0.70), (-1.15, 0.84), (-0.78, 0.91),
                             (1.80, 0.97), (1.92, 0.93), (1.95, 0.30), (1.82, 0.24)], W, M["pintura"], bevel=0.07)
    # caixas de roda (boolean)
    for x in (-1.23, 1.24):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.375, depth=W + 0.4, location=(x, 0, 0.30), rotation=(math.pi / 2, 0, 0), vertices=48)
        cut = bpy.context.object
        cut.display_type = "WIRE"
        cut.hide_render = True
        bo = corpo.modifiers.new("arco", "BOOLEAN")
        bo.object, bo.operation = cut, "DIFFERENCE"
        cut.parent = raiz
    corpo.modifiers.move(0, len(corpo.modifiers) - 1)  # bevel por último
    estufa = perfil("estufa", [(-0.76, 0.90), (-0.06, 1.40), (1.30, 1.42), (1.80, 0.97)], 1.56, M["vidro"], topo_larg=1.24, bevel=0.06)
    # coluna C larga (marca registrada do Gol) e teto na cor do carro
    perfil("colunaC", [(0.98, 0.93), (1.04, 1.43), (1.31, 1.43), (1.81, 0.98)], 1.575, M["pintura"], topo_larg=1.26, bevel=0.04)
    perfil("teto", [(-0.02, 1.405), (0.02, 1.435), (1.30, 1.44), (1.33, 1.41)], 1.27, M["pintura"], bevel=0.03)
    perfil("colunaA", [(-0.78, 0.91), (-0.70, 0.91), (-0.02, 1.43), (-0.08, 1.43)], 1.575, M["pintura"], topo_larg=1.26, bevel=0.015)
    perfil("colunaB", [(0.40, 0.92), (0.47, 0.92), (0.47, 1.425), (0.40, 1.425)], 1.575, M["preto"], topo_larg=1.27, bevel=0.01)
    # vidro traseiro na tampa
    perfil("vigia", [(1.34, 1.38), (1.81, 0.99), (1.83, 1.0), (1.36, 1.40)], 1.1, M["vidro"], bevel=0.01)
    # para-choques, grade, faróis, lanternas verticais, maçanetas, retrovisores
    caixa("pcDiant", (-1.97, 0, 0.36), (0.10, 1.62, 0.22), M["pintura"], 0.04)
    caixa("grade", (-1.985, 0, 0.58), (0.04, 0.9, 0.12), M["preto"], 0.02)
    caixa("frisoD", (-1.99, 0, 0.30), (0.04, 1.3, 0.05), M["preto"], 0.01)
    for s in (-1, 1):
        caixa("farol", (-1.955, s * 0.62, 0.64), (0.06, 0.36, 0.13), M["farol"], 0.03)
        caixa("lanterna", (1.935, s * 0.74, 0.70), (0.05, 0.16, 0.30), M["lanterna"], 0.02)
        caixa("macaneta", (0.30, s * 0.835, 0.82), (0.16, 0.02, 0.03), M["preto"], 0.008)
        caixa("retrovisor", (-0.62, s * 0.92, 0.98), (0.14, 0.18, 0.10), M["preto"], 0.03)
        caixa("friso", (0.1, s * 0.835, 0.52), (2.6, 0.015, 0.05), M["preto"], 0.005)
    caixa("pcTras", (1.95, 0, 0.36), (0.10, 1.62, 0.22), M["pintura"], 0.04)
    caixa("placaT", (1.97, 0, 0.55), (0.02, 0.40, 0.13), M["branco"], 0.005)
    caixa("frisoT", (1.98, 0, 0.30), (0.04, 1.4, 0.05), M["preto"], 0.01)
    caixa("portaLinha", (0.88, -0.834, 0.62), (0.012, 0.01, 0.55), M["preto"])
    caixa("portaLinha2", (-0.70, -0.834, 0.62), (0.012, 0.01, 0.40), M["preto"])
    # rodas
    for x, murcho in ((-1.23, False), (1.24, True)):
        for s in (-1, 1):
            r = 0.30
            bpy.ops.mesh.primitive_torus_add(major_radius=0.20, minor_radius=0.105, location=(x, s * 0.70, r), rotation=(math.pi / 2, 0, 0), major_segments=64, minor_segments=24)
            pn = bpy.context.object
            pn.data.materials.append(M["pneu"])
            pn.scale = (1.0, 1.0, 1.55)  # banda larga
            bpy.ops.object.shade_smooth()
            bpy.ops.mesh.primitive_cylinder_add(radius=0.165, depth=0.16, location=(x, s * 0.70, r), rotation=(math.pi / 2, 0, 0), vertices=48)
            rd = bpy.context.object
            rd.data.materials.append(M["roda"])
            bv = rd.modifiers.new("bv", "BEVEL")
            bv.width, bv.segments = 0.02, 3
            for i in range(5):  # furinhos da roda
                a = i * 2 * math.pi / 5
                caixa("furo", (x + 0.11 * math.cos(a), s * 0.785, r + 0.11 * math.sin(a)), (0.06, 0.012, 0.06), M["preto"], 0.02)
            if murcho:  # pneu arriado: achata e alarga embaixo
                pn.scale = (1.12, 1.0, 1.55 * 0.58)
                pn.location.z = r * 0.62
                rd.location.z = r * 0.66
    for o in list(sc.collection.objects):
        if o is not raiz and o.parent is None and o.name not in ("chao",):
            o.parent = raiz
    raiz.rotation_euler.y = math.radians(-1.6)  # traseira cai com o pneu murcho
    raiz.location.z = -0.012
    return raiz


# ---------- cenário: rua de bairro ----------
def cenario():
    caixa("chao", (0, 0, -0.05), (120, 60, 0.1), M["asfalto"])
    for i in range(-12, 12):
        caixa("faixa", (i * 4.5, -3.2, 0.002), (2.2, 0.14, 0.01), M["faixa"])
    caixa("guia", (0, 2.6, 0.08), (120, 0.18, 0.16), M["calcada"], 0.02)
    caixa("calcada", (0, 4.4, 0.075), (120, 3.5, 0.15), M["calcada"])
    x = -26.0
    i = 0
    while x < 30:
        w = [6.5, 5.5, 7.5, 6.0][i % 4]
        h = [3.2, 5.8, 3.4, 6.0, 3.0][i % 5]
        cor = PAREDES[i % len(PAREDES)]
        parede = mat(f"parede{i}", cor, 0.85, noise=3)
        caixa("casa", (x + w / 2, 9.2, h / 2), (w - 0.15, 6.0, h), parede)
        caixa("beiral", (x + w / 2, 6.1, h + 0.08), (w + 0.1, 0.5, 0.16), M["moldura"])
        if i % 2 == 0:  # telhado de duas águas
            bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=1, depth=1, location=(x + w / 2, 9.2, h + 0.8))
            t = bpy.context.object
            t.rotation_euler.z = math.pi / 4
            t.scale = (w * 0.72, 4.6, 1.6)
            t.data.materials.append(M["telhado"])
        # janelas
        andares = 2 if h > 5 else 1
        for a in range(andares):
            for j in range(2 if w > 6 else 1):
                jx = x + w * (0.3 + 0.4 * j) if w > 6 else x + w * 0.7
                jz = 1.6 + a * 2.8
                caixa("moldJ", (jx, 6.18, jz), (1.4, 0.06, 1.2), M["moldura"], 0.02)
                caixa("janela", (jx, 6.15, jz), (1.2, 0.08, 1.0), M["janela"])
                caixa("divJ", (jx, 6.12, jz), (0.05, 0.04, 1.0), M["moldura"])
        if i % 3 == 1:
            caixa("portao", (x + w * 0.32, 6.16, 1.15), (2.6, 0.1, 2.3), M["portao"])
            for k in range(12):
                caixa("ripa", (x + w * 0.32, 6.10, 0.1 + k * 0.19), (2.6, 0.04, 0.025), M["preto"])
        else:
            caixa("porta", (x + w * 0.3, 6.16, 1.05), (0.95, 0.1, 2.1), M["porta"], 0.02)
        x += w
        i += 1
    # a borracharia "Explica Aí!"
    caixa("placa", (2.5, 6.05, 3.9), (3.6, 0.14, 0.9), M["placa"], 0.04)
    for txt, z, tam in (("EXPLICA AÍ!", 3.98, 0.42), ("BORRACHARIA", 3.62, 0.2)):
        bpy.ops.object.text_add(location=(2.5, 5.97, z), rotation=(math.pi / 2, 0, 0))
        t = bpy.context.object
        t.data.body = txt
        t.data.size = tam
        t.data.align_x, t.data.align_y = "CENTER", "CENTER"
        t.data.extrude = 0.015
        t.data.materials.append(M["branco"])
    # árvores e postes
    for tx in (-9.0, 7.5, 21.0):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.13, depth=3.0, location=(tx, 4.9, 1.5))
        bpy.context.object.data.materials.append(M["tronco"])
        for dx, dy, dz, r in ((0, 0, 3.4, 1.3), (0.8, 0.2, 3.0, 0.95), (-0.8, -0.1, 3.1, 1.0), (0.2, -0.3, 4.1, 0.9)):
            bpy.ops.mesh.primitive_ico_sphere_add(radius=r, subdivisions=3, location=(tx + dx, 4.9 + dy, dz))
            f = bpy.context.object
            f.data.materials.append(M["folha"])
            d = f.modifiers.new("d", "DISPLACE")
            tex = bpy.data.textures.new("n", "CLOUDS")
            tex.noise_scale = 0.35
            d.texture, d.strength = tex, 0.35
            bpy.ops.object.shade_smooth()
    postes = (-14.0, 14.0)
    for px in postes:
        caixa("poste", (px, 3.0, 4.5), (0.22, 0.22, 9.0), M["poste"])
        caixa("cruzeta", (px, 3.0, 8.5), (0.12, 1.6, 0.12), M["poste"])
    for dy in (-0.6, 0.0, 0.6):  # fios com barriga
        cu = bpy.data.curves.new("fio", "CURVE")
        cu.dimensions, cu.bevel_depth = "3D", 0.012
        sp = cu.splines.new("BEZIER")
        sp.bezier_points.add(1)
        for k, px in enumerate(postes):
            p = sp.bezier_points[k]
            p.co = (px, 3.0 + dy, 8.6)
            p.handle_left = p.handle_right = (px + (8 if k == 0 else -8), 3.0 + dy, 7.3)
        o = bpy.data.objects.new("fio", cu)
        sc.collection.objects.link(o)
        o.data.materials.append(M["preto"])


def luz():
    w = bpy.data.worlds.new("mundo")
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    sky = nt.nodes.new("ShaderNodeTexSky")
    for attr, val in (("sun_elevation", math.radians(38)), ("sun_rotation", math.radians(150)), ("air_density", 1.2)):
        if hasattr(sky, attr):
            setattr(sky, attr, val)
    nt.links.new(sky.outputs["Color"], nt.nodes["Background"].inputs["Color"])
    nt.nodes["Background"].inputs["Strength"].default_value = 0.35
    bpy.ops.object.light_add(type="SUN", rotation=(math.radians(52), 0, math.radians(150)))
    s = bpy.context.object.data
    s.energy, s.angle = 3.2, math.radians(2.5)
    s.color = (1.0, 0.96, 0.9)


def camera():
    alvo = bpy.data.objects.new("alvo", None)
    sc.collection.objects.link(alvo)
    bpy.ops.object.camera_add()
    cam = bpy.context.object
    sc.camera = cam
    cam.data.lens = 26
    cam.data.dof.use_dof = True
    cam.data.dof.focus_object = alvo
    cam.data.dof.aperture_fstop = 4.0
    tr = cam.constraints.new("TRACK_TO")
    tr.target, tr.track_axis, tr.up_axis = alvo, "TRACK_NEGATIVE_Z", "UP_Y"
    n = int(FPS * DUR)
    # travelling lento: plano geral 3/4 traseiro -> aproxima do pneu murcho
    chaves = ((1, (4.6, -4.4, 1.05), (0.6, 0.6, 0.95)), (n, (2.0, -3.6, 0.8), (1.55, -0.9, 0.45)))
    if GANCHO:  # 3/4 traseiro baixo, aproxima devagar do esforço
        chaves = ((1, (3.4, -4.0, 1.0), (2.0, 0.0, 0.85)), (n, (3.0, -3.1, 0.95), (2.1, 0.0, 0.9)))
    for f, cp, ap in chaves:
        cam.location, alvo.location = cp, ap
        cam.keyframe_insert("location", frame=f)
        alvo.keyframe_insert("location", frame=f)
    for o in (cam, alvo):
        for fc in o.animation_data.action.fcurves if hasattr(o.animation_data.action, "fcurves") else []:
            for k in fc.keyframe_points:
                k.interpolation = "BEZIER"
                k.easing = "EASE_IN_OUT"
    sc.frame_start, sc.frame_end = 1, n


cenario()
carro()
luz()
camera()
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "3d"))
import boneco3d  # noqa: E402

# você: parado olhando o pneu, depois se ajoelha para consertar
if GANCHO:  # segura o para-choque e puxa pra cima; o carro nem se mexe
    if LOOK == "realista":
        boneco3d.add_boneco([(1, "Push_Loop", 0, 1)], loc=(2.45, 0.0, 0), rot_z=math.radians(-90), camisa=(0.5, 0.05, 0.03), calca=(0.015, 0.025, 0.07), cabelo="Hair_Buzzed")
    else:
        cam = (0.08, 0.08, 0.09) if LOOK == "noite" else (0.75, 0.75, 0.72)
        boneco3d.add_boneco([(1, "Push_Loop", 0, 1)], loc=(2.45, 0.0, 0), rot_z=math.radians(-90), camisa=cam, calca=(0.05, 0.07, 0.12), tenis=(0.25, 0.12, 0.05), manequim=True)
else:
    boneco3d.add_boneco([(1, "Idle_Loop", 0, 1), (34, "Fixing_Kneeling", 0, 1)], loc=(1.95, -1.3, 0), rot_z=math.radians(-120), camisa=(0.55, 0.36, 0.03), calca=(0.015, 0.025, 0.07))



def aplicar_look():
    """Variações de visual sobre a mesma cena (para comparar ganchos)."""
    malhas = [o for o in sc.objects if o.type == "MESH" and not o.hide_render]
    if LOOK == "noite":  # clima sério da nota falsa: noite azulada, poste amarelo, carro iluminado de lado
        bg = sc.world.node_tree.nodes["Background"]
        for l in list(bg.inputs["Color"].links):
            sc.world.node_tree.links.remove(l)
        bg.inputs["Color"].default_value = (0.012, 0.02, 0.045, 1)
        bg.inputs["Strength"].default_value = 1.0
        for o in sc.objects:
            if o.type == "LIGHT" and o.data.type == "SUN":
                o.data.energy, o.data.color = 0.15, (0.5, 0.6, 1.0)
        for loc, cor, e in (((3.6, 1.8, 4.2), (1.0, 0.62, 0.3), 900), ((0.5, -3.5, 2.0), (0.6, 0.75, 1.0), 250)):
            bpy.ops.object.light_add(type="POINT", location=loc)
            bpy.context.object.data.energy, bpy.context.object.data.color = e, cor
            bpy.context.object.data.shadow_soft_size = 0.3
    elif LOOK == "contorno":  # traço preto (casco invertido) + cores chapadas
        sc.render.use_freestyle = True  # traço preto do próprio Blender
        sc.render.line_thickness_mode = "RELATIVE"
        ls = sc.view_layers[0].freestyle_settings.linesets[0] if sc.view_layers[0].freestyle_settings.linesets else sc.view_layers[0].freestyle_settings.linesets.new("tr")
        ls.select_by_visibility = True
        if ls.linestyle is None:
            ls.linestyle = bpy.data.linestyles.new("traco")
        ls.linestyle.color = (0.02, 0.02, 0.03)
        ls.linestyle.thickness = 2.2
        for m in bpy.data.materials:
            if m.use_nodes and "Principled BSDF" in m.node_tree.nodes:
                b = m.node_tree.nodes["Principled BSDF"]
                b.inputs["Roughness"].default_value = 0.9
                b.inputs["Coat Weight"].default_value = 0
        for o in sc.objects:
            if o.type == "LIGHT" and o.data.type == "SUN":
                o.data.angle = 0.0
    elif LOOK == "lowpoly":  # facetado
        for o in malhas:
            if len(o.data.polygons) > 30:
                d = o.modifiers.new("lowpoly", "DECIMATE")
                d.ratio = 0.03
            for p in o.data.polygons:
                p.use_smooth = False


aplicar_look()
r = sc.render
r.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 6
r.resolution_x, r.resolution_y = RES, int(RES * 16 / 9)
r.fps = FPS
sc.view_settings.view_transform = "AgX"
sc.view_settings.exposure = -1.6
sc.view_settings.look = "AgX - Punchy" if "AgX - Punchy" in [i.identifier for i in sc.view_settings.bl_rna.properties["look"].enum_items] else "None"
r.image_settings.file_format = "PNG"
r.filepath = f"{OUT}/f_"
if FRAME:
    sc.frame_set(FRAME)
    r.filepath = f"{OUT}/teste_{FRAME}.png"
    bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
