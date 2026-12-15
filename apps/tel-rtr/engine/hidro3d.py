"""Explicação do macaco hidráulico em 3D realista (rua 360° + asfalto de verdade + carro), Cycles.
Cada parte é uma função de cena; os quadros saem com a numeração global do episódio:
  out/macaco2d/png/fNNNN.png        (cenas que vão direto pro vídeo)
  out/macaco2d/alav/fNNNN.png       (camada RGBA da alavanca, para o boneco 2D empurrar o cano por cima)
  out/macaco2d/alav/fNNNN.json      (onde fica a ponta do cano na imagem)
Uso: <python do bpy> engine/hidro3d.py --cena alavanca|cano10|gota|cilindros|aperta|areas|cabo|arroz|reguas|valvula [--passo 2] [--samples 12] [--quadro T]
"""
import json
import math
import os
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Euler, Matrix, Vector

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, "3d"))
import carro_q as CQ  # noqa: E402
import cena_rua as CR  # noqa: E402

arg = sys.argv
CENA = arg[arg.index("--cena") + 1]
PASSO = int(arg[arg.index("--passo") + 1]) if "--passo" in arg else 2
SAMPLES = int(arg[arg.index("--samples") + 1]) if "--samples" in arg else 12
QUADRO = float(arg[arg.index("--quadro") + 1]) if "--quadro" in arg else None
RX, RY, FPS = 540, 960, 30
OUT = "out/macaco2d"
os.makedirs(f"{OUT}/png", exist_ok=True)
os.makedirs(f"{OUT}/alav", exist_ok=True)


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def lin(t, a, b):
    return clamp((t - a) / (b - a))


def ease(u):
    return u * u * (3 - 2 * u)


def ef(t, a, b):
    return ease(lin(t, a, b))


def lerp(a, b, u):
    return a + (b - a) * u


# ------------------------------------------------------------------ mundo
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
w = bpy.data.worlds.new("rua")
sc.world = w
w.use_nodes = True
nt = w.node_tree
env = nt.nodes.new("ShaderNodeTexEnvironment")
env.image = bpy.data.images.load(os.path.join(AQUI, "3d/assets/ph/pretville_street_8k.hdr"))
tc, mp = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeMapping")
mp.inputs["Rotation"].default_value = (0, 0, math.radians(-133))
nt.links.new(tc.outputs["Generated"], mp.inputs["Vector"])
nt.links.new(mp.outputs["Vector"], env.inputs["Vector"])
nt.links.new(env.outputs["Color"], nt.nodes["Background"].inputs["Color"])


def mat(nome, cor, rough, metal=0.0, trans=0.0, ior=1.45, emis=None):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Transmission Weight"].default_value = trans
    b.inputs["IOR"].default_value = ior
    if emis:
        b.inputs["Emission Color"].default_value = (*emis, 1)
        b.inputs["Emission Strength"].default_value = 0.0
    return m


def asfalto():
    m = bpy.data.materials.new("asfalto")
    m.use_nodes = True
    n, ln = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    tc_, mp_ = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeMapping")
    mp_.inputs["Scale"].default_value = (12, 12, 12)
    ln.new(tc_.outputs["UV"], mp_.inputs["Vector"])
    d = os.path.join(AQUI, "3d/assets/ph/asfalto/asphalt_02_")

    def tex(nome, cor=True):
        t = n.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(d + nome + "_2k.jpg")
        if not cor:
            t.image.colorspace_settings.name = "Non-Color"
        ln.new(mp_.outputs["Vector"], t.inputs["Vector"])
        return t
    ln.new(tex("diff").outputs["Color"], b.inputs["Base Color"])
    ln.new(tex("rough", False).outputs["Color"], b.inputs["Roughness"])
    nm = n.new("ShaderNodeNormalMap")
    ln.new(tex("nor_gl", False).outputs["Color"], nm.inputs["Color"])
    ln.new(nm.outputs["Normal"], b.inputs["Normal"])
    return m


def tijolo_mat():
    m = bpy.data.materials.new("tijolo")
    m.use_nodes = True
    n, ln = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    br = n.new("ShaderNodeTexBrick")
    br.inputs["Color1"].default_value = (0.42, 0.12, 0.06, 1)
    br.inputs["Color2"].default_value = (0.32, 0.09, 0.05, 1)
    br.inputs["Mortar"].default_value = (0.55, 0.52, 0.48, 1)
    br.inputs["Scale"].default_value = 4
    br.inputs["Mortar Size"].default_value = 0.012
    ln.new(br.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.9
    bp = n.new("ShaderNodeBump")
    ln.new(br.outputs["Fac"], bp.inputs["Height"])
    bp.inputs["Strength"].default_value = 0.4
    ln.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


VIDRO = mat("vidro", (0.95, 0.98, 1.0), 0.03, trans=1.0, ior=1.45)
OLEO = mat("oleo", (1.0, 0.52, 0.04), 0.06, trans=0.85, ior=1.47, emis=(1.0, 0.55, 0.08))
CROMO = mat("cromo", (0.85, 0.86, 0.88), 0.09, metal=1.0)
FERRO = mat("ferro", (0.55, 0.56, 0.58), 0.38, metal=1.0)
AMAR = mat("amarelo", (0.95, 0.62, 0.02), 0.35)
VERM = mat("vermelho", (0.85, 0.06, 0.04), 0.4, emis=(1, 0.1, 0.05))
VERDE = mat("verde", (0.05, 0.65, 0.2), 0.4, emis=(0.1, 1, 0.3))
SACO = mat("saco", (0.72, 0.6, 0.42), 0.9)

bpy.ops.mesh.primitive_plane_add(size=60)
chao = bpy.context.object
chao.data.materials.append(asfalto())


def novo(o, m=None, smooth=True, nome=None):
    if m:
        o.data.materials.append(m)
    if smooth and o.type == "MESH":
        for p in o.data.polygons:
            p.use_smooth = True
    if nome:
        o.name = nome
    return o


def cil(r, h, loc, m, v=64, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=v, location=loc, rotation=rot)
    o = novo(bpy.context.object, m)
    return o


def tubo(r_ext, r_int, h, loc, m):
    """Cilindro oco (parede de vidro)."""
    o = cil(r_ext, h, loc, m)
    so = o.modifiers.new("s", "SOLIDIFY")
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="DESELECT")
    bpy.ops.object.mode_set(mode="OBJECT")
    for p in o.data.polygons:  # tira tampas
        p.select = abs(p.normal.z) > 0.9
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.delete(type="FACE")
    bpy.ops.object.mode_set(mode="OBJECT")
    so.thickness = r_ext - r_int
    so.offset = -1
    return o


def camera(loc, alvo, lente=35, dof=None):
    if "cam" not in bpy.data.objects:
        bpy.ops.object.camera_add()
        c = bpy.context.object
        c.name = "cam"
        sc.camera = c
        c.data.sensor_fit, c.data.sensor_height = "VERTICAL", 36
        a = CR.vazio("alvo_cam")
        tr = c.constraints.new("TRACK_TO")
        tr.target, tr.track_axis, tr.up_axis = a, "TRACK_NEGATIVE_Z", "UP_Y"
    c = bpy.data.objects["cam"]
    c.location = loc
    bpy.data.objects["alvo_cam"].location = alvo
    c.data.lens = lente
    c.data.dof.use_dof = dof is not None
    if dof:
        c.data.dof.focus_distance = (Vector(loc) - Vector(alvo)).length
        c.data.dof.aperture_fstop = dof
    return c


def tremor(t, k=0.006):
    return Vector((k * math.sin(t * 1.7), k * math.cos(t * 1.3), 0.6 * k * math.sin(t * 2.3)))


CR.render_rapido(RX, RY, SAMPLES)
sc.cycles.max_bounces = 10
sc.cycles.transmission_bounces = 10
sc.cycles.transparent_max_bounces = 10
sc.cycles.glossy_bounces = 4
sc.view_settings.exposure = 0.0

# ------------------------------------------------------------------ o carro (mesmo do resto do vídeo)
car = CQ.carro("hatch", (0.34, 0.004, 0.003))
for o in [car["corpo"]]:
    for p in o.data.polygons:
        p.use_smooth = True


def ergue(ang_graus, sobe=0.0):
    """Levanta a traseira do carro (gira na roda da frente)."""
    car["piv"].rotation_euler.y = -math.radians(ang_graus)
    car["raiz"].location.z = sobe


# ------------------------------------------------------------------ o macaco aberto (cilindros de vidro com óleo)
BX, TX = 0.0, 0.5  # centro do cilindro largo / fino (em x)
RB, RT = 0.16, 0.036
H0, H1 = 0.06, 0.62  # fundo e topo dos cilindros
HID = {}


def monta_hidro(x0=0.0, y0=0.0):
    g = CR.vazio("hidro", (x0, y0, 0))
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x0 + (TX + BX) / 2, y0, 0.025))
    b = novo(bpy.context.object, FERRO)
    b.scale = (TX - BX + 0.5, 0.42, 0.05)
    bv = b.modifiers.new("b", "BEVEL")
    bv.width, bv.segments = 0.01, 3
    pecas = {"base": b}
    pecas["vb"] = tubo(RB + 0.012, RB, H1 - H0, (x0 + BX, y0, (H0 + H1) / 2), VIDRO)
    pecas["vt"] = tubo(RT + 0.01, RT, H1 - H0, (x0 + TX, y0, (H0 + H1) / 2), VIDRO)
    pecas["ob"] = cil(RB - 0.002, 1, (x0 + BX, y0, 0), OLEO)
    pecas["ot"] = cil(RT - 0.002, 1, (x0 + TX, y0, 0), OLEO)
    pecas["oc"] = cil(0.028, TX - BX, (x0 + (TX + BX) / 2, y0, H0 + 0.03), OLEO, rot=(0, math.radians(90), 0))
    pecas["cc"] = tubo(0.038, 0.028, TX - BX - 2 * RB + 0.02, (x0 + (TX + BX) / 2 + (RB - RT) / 2, y0, H0 + 0.03), VIDRO)
    pecas["cc"].rotation_euler.y = math.radians(90)
    pecas["pb"] = cil(RB - 0.003, 0.05, (x0 + BX, y0, 0), CROMO)
    pecas["pt"] = cil(RT - 0.003, 0.04, (x0 + TX, y0, 0), CROMO)
    pecas["hb"] = cil(0.04, 0.6, (x0 + BX, y0, 0), CROMO)
    pecas["ht"] = cil(0.012, 0.5, (x0 + TX, y0, 0), CROMO)
    HID.update(pecas)
    HID["x0"], HID["y0"] = x0, y0
    pistoes(0.4, 0.4)
    return pecas


def pistoes(zb, zt, brilho=0.0):
    """zb/zt: altura do óleo (= face de baixo do pistão) no largo e no fino."""
    x0, y0 = HID["x0"], HID["y0"]
    for k, x, z, r in (("b", BX, zb, RB), ("t", TX, zt, RT)):
        o = HID["o" + k]
        o.scale.z = max(0.001, z - H0)
        o.location = (x0 + x, y0, H0 + (z - H0) / 2)
        HID["p" + k].location = (x0 + x, y0, z + (0.025 if k == "b" else 0.02))
        hh = HID["h" + k]
        hh.location = (x0 + x, y0, z + hh.dimensions.z / 2 + 0.03)
    OLEO.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 1.4 * brilho


def mostra(pecas, a):
    """Faz as peças crescerem do chão (a 0..1)."""
    for o in pecas:
        o.hide_render = a <= 0.001


def salvar(f, cam=None, ponta=None):
    if QUADRO is not None:
        sc.render.filepath = os.path.abspath(f"{OUT}/h3d_{CENA}.png")
    elif cam == "alav":
        sc.render.filepath = os.path.abspath(f"{OUT}/alav/f{f:04d}.png")
    else:
        sc.render.filepath = os.path.abspath(f"{OUT}/png/f{f:04d}.png")
    bpy.ops.render.render(write_still=True)
    if ponta is not None and QUADRO is None:
        json.dump(ponta, open(f"{OUT}/alav/f{f:04d}.json", "w"))


def px(p):
    v = world_to_camera_view(sc, sc.camera, Vector(p))
    return [round(v.x * RX, 2), round((1 - v.y) * RY, 2)]


def rodar(a, b, fn):
    if QUADRO is not None:
        fn(QUADRO, QUADRO - a, int(QUADRO * FPS) + 1)
        return
    f0, f1 = int(round(a * FPS)) + 1, int(round(b * FPS))
    for f in range(f0, f1 + 1, PASSO):
        t = (f - 1) / FPS
        bpy.context.view_layer.update()
        fn(t, t - a, f)


# ------------------------------------------------------------------ cenas
D = Vector((math.cos(math.radians(127)), math.sin(math.radians(127)), 0))  # câmera da rua (mesma do fundo 2D)
DIR = Vector((D.y, -D.x, 0))


LONGO = 1.05


def cena_alavanca():
    """Camada RGBA: carro + tijolo + cano (o boneco 2D empurra a ponta). Mesma câmera do fundo 2D."""
    sc.render.film_transparent = True
    chao.is_shadow_catcher = True
    car["raiz"].rotation_euler.z = math.radians(37)
    cam = camera(tuple(-D * 8.5 + Vector((1.2 * DIR.x, 1.2 * DIR.y, 1.7))), tuple(DIR * 1.2 + Vector((0, 0, 0.75))), 32)
    M = car["raiz"].matrix_world
    bpy.context.view_layer.update()
    M = car["raiz"].matrix_world.copy()
    tras = M @ Vector((1.95, 0.0, 0.0))  # embaixo da traseira
    fora = (M.to_3x3() @ Vector((1, 0, 0))).normalized()  # para trás do carro
    piv = tras + fora * 0.25
    bpy.ops.mesh.primitive_cube_add(size=1, location=(piv.x, piv.y, 0.1))
    tj = novo(bpy.context.object, tijolo_mat(), smooth=False)
    tj.scale = (0.2, 0.1, 0.2)
    tj.rotation_euler.z = math.atan2(fora.y, fora.x)
    bv = tj.modifiers.new("b", "BEVEL")
    bv.width, bv.segments = 0.008, 2
    bpy.ops.mesh.primitive_cylinder_add(radius=0.03, depth=3.0, vertices=32)
    cano = novo(bpy.context.object, FERRO)
    pv = Vector((piv.x, piv.y, 0.23))

    def f(t, st, fr):
        if QUADRO is not None:
            print("PONTA", px(pv + Vector((fora.x, fora.y, 0)) * LONGO), "PIV", px(pv))
        entra = ef(st, 0.0, 0.8)
        th = lerp(12, -9, ef(st, 2.0, 6.5))
        r = math.radians(th)
        d = Vector((fora.x * math.cos(r), fora.y * math.cos(r), math.sin(r)))
        ini = pv - d * 0.45 - fora * (1 - entra) * 3.5
        fim = pv + d * LONGO - fora * (1 - entra) * 3.5
        cano.location = (ini + fim) / 2
        cano.rotation_euler = (fim - ini).to_track_quat("Z", "Y").to_euler()
        cano.scale.z = (fim - ini).length / 3.0
        sobe_tras = max(0.0, (pv - d * 0.45).z - (pv - Vector((fora.x * math.cos(math.radians(12)), fora.y * math.cos(math.radians(12)), math.sin(math.radians(12)))) * 0.45).z)
        ergue(math.degrees(math.atan2(sobe_tras, 2.6)))
        salvar(fr, "alav", {"ponta": px(fim), "meio": px(pv + d * 1.6), "piv": px(pv)})
    rodar(9.804, 17.468, f)


def cena_cano10():
    """Cano de 10 m: atravessa a rua; câmera sobe e abre; outro carro chega e para."""
    M = car["raiz"].matrix_world
    bpy.context.view_layer.update()
    tras = Vector((1.95, 0, 0))
    fora = Vector((1, 0, 0))
    piv = tras + fora * 0.55
    bpy.ops.mesh.primitive_cube_add(size=1, location=(piv.x, 0, 0.1))
    tj = novo(bpy.context.object, tijolo_mat(), smooth=False)
    tj.scale = (0.2, 0.1, 0.2)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.045, depth=1.0, vertices=32)
    cano = novo(bpy.context.object, FERRO)
    pv = Vector((piv.x, 0, 0.23))
    outro = CQ.carro("azul", (0.03, 0.12, 0.45), modelo="NormalCar2")
    outro["raiz"].rotation_euler.z = math.radians(180)
    r = math.radians(-2.5)
    d = Vector((math.cos(r), 0, math.sin(r)))

    def f(t, st, fr):
        comp = lerp(2.4, 9.4, ef(st, 0.3, 2.6))
        ini, fim = pv - d * 0.6, pv + d * comp
        cano.location = (ini + fim) / 2
        cano.rotation_euler = (fim - ini).to_track_quat("Z", "Y").to_euler()
        cano.scale.z = (fim - ini).length
        ergue(0.9)
        outro["raiz"].location = (lerp(30, fim.x + 3.2, ef(st, 3.2, 4.4)), 0.3, 0)
        u = ef(st, 0.3, 2.6)
        v = ef(st, 2.8, 4.2)
        alvo = Vector((lerp(3.0, 8.5, u), 0, 0.3))
        loc = Vector((lerp(-2.8, 0.5, v), lerp(-2.4, -2.0, v), lerp(2.3, 1.5, v))) + tremor(t)
        camera(tuple(loc), tuple(alvo), lerp(30, 34, v))
        salvar(fr)
    rodar(17.418, 23.236, f)


def cena_gota():
    """O cano vira uma gota de óleo brilhando, flutuando acima do asfalto."""
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.12, segments=64, ring_count=32, location=(0, 0, 0.5))
    g = novo(bpy.context.object, OLEO)
    for v in g.data.vertices:  # forma de gota
        if v.co.z > 0:
            k = v.co.z / 0.12
            v.co.x *= 1 - 0.85 * k ** 1.3
            v.co.y *= 1 - 0.85 * k ** 1.3
            v.co.z *= 1 + 1.1 * k
    bpy.ops.mesh.primitive_cylinder_add(radius=0.03, depth=1.4, vertices=32, location=(0, 0, 0.5), rotation=(0, math.radians(90), 0))
    cano = novo(bpy.context.object, FERRO)
    car["raiz"].location = (-1.2, 2.5, 0)

    def f(t, st, fr):
        u = ef(st, 0.1, 1.1)
        cano.scale = (1 - u * 0.999, 1 - u * 0.999, max(0.001, 1 - u))
        cano.hide_render = u > 0.99
        s = ef(st, 0.5, 1.4) * (1 + 0.03 * math.sin(st * 6))
        g.scale = (max(0.001, s),) * 3
        g.location.z = 0.5 + 0.02 * math.sin(st * 3)
        g.rotation_euler.z = st * 0.6
        OLEO.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.6 + 0.4 * math.sin(st * 4)
        loc = Vector((0.35 * math.sin(st * 0.4), -1.15 + 0.12 * ef(st, 0, 3.4), 0.6)) + tremor(t, 0.004)
        camera(tuple(loc), (0, 0, 0.52), 50, dof=2.0)
        salvar(fr)
    rodar(23.186, 26.7, f)


def cena_hidro(ini, fim, fn, carro_pos=(-0.6, 2.6, 0), carro_rot=0.0):
    pecas = monta_hidro(0, 0)
    car["raiz"].location = carro_pos
    car["raiz"].rotation_euler.z = carro_rot
    rodar(ini, fim, lambda t, st, fr: fn(t, st, fr, pecas))


def cam_hidro(t, u0, u1, st, dur, alto=0.45, lente=34):
    u = ef(st, 0, dur)
    ang = math.radians(lerp(u0, u1, u))
    alvo = Vector(((BX + TX) / 2, 0, 0.36))
    dist = 1.75
    loc = alvo + Vector((math.sin(ang) * dist, -math.cos(ang) * dist, alto)) + tremor(t)
    camera(tuple(loc), tuple(alvo), lente, dof=4.0)


def cena_cilindros():
    def f(t, st, fr, p):
        aw, ac, at = ef(st, 0.3, 0.9), ef(st, 1.0, 1.6), ef(st, 2.2, 2.8)
        for k in ("vb", "ob", "pb", "hb"):
            p[k].hide_render = aw < 0.01
        for k in ("vt", "ot", "pt", "ht"):
            p[k].hide_render = at < 0.01
        for k in ("oc", "cc"):
            p[k].hide_render = ac < 0.01
        p["base"].hide_render = aw < 0.01
        pistoes(lerp(H0 + 0.01, 0.42, aw), lerp(H0 + 0.01, 0.42, at))
        cam_hidro(t, -25, 8, st, 6.9)
        salvar(fr)
    cena_hidro(26.65, 33.594, f)


def cena_aperta():
    def f(t, st, fr, p):
        d = ef(st, 0.4, 2.4) * 0.16
        brilho = ef(st, 1.0, 1.6) * (0.6 + 0.4 * math.sin(st * 9))
        pistoes(0.42 + d * (RT / RB) ** 2, 0.42 - d, brilho)
        cam_hidro(t, 12, 0, st, 5.5, alto=0.5, lente=lerp(34, 40, ef(st, 0, 5.5)))
        salvar(fr)
    cena_hidro(33.544, 39.12, f)


def cena_areas():
    """Vista de cima: discos do tamanho do pistão fino vão caindo e cobrem o largo (20 cabem)."""
    pecas = monta_hidro(0, 0)
    pistoes(0.42, 0.42)
    car["raiz"].location = (-0.6, 2.6, 0)
    topo = 0.42 + 0.05
    pos = []
    for yy in range(-5, 6):
        for xx in range(-6, 7):
            x, y = (xx + (yy % 2) * 0.5 + 0.25) * 0.054, yy * 0.054 * 0.866
            if x * x + y * y < (RB - 0.028) ** 2:
                pos.append((x, y))
    pos = sorted(pos, key=lambda q: q[0] ** 2 + q[1] ** 2)[:20]
    discos = []
    for x, y in pos:
        d = cil(0.025, 0.012, (BX + x, y, topo + 0.006), AMAR, v=32)
        for pl in d.data.polygons:
            pl.use_smooth = False
        discos.append(d)
    print("discos", len(discos))
    HID["hb"].hide_render = True

    def f(t, st, fr):
        n = ef(st, 0.5, 2.8) * 20
        for i, d in enumerate(discos):
            q = clamp(n - i)
            d.hide_render = q <= 0
            d.location.z = topo + 0.006 + (1 - ease(q)) * 0.25
        loc = Vector((BX + 0.02, -0.06, lerp(1.25, 1.05, ef(st, 0, 5.6)))) + tremor(t, 0.004)
        camera(tuple(loc), (BX, 0, topo), 35)
        salvar(fr)
    rodar(39.07, 44.718, f)


def cabo_obj():
    bpy.ops.mesh.primitive_cylinder_add(radius=0.014, depth=1.0, vertices=24)
    c = novo(bpy.context.object, AMAR)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.02, depth=0.12, vertices=24)
    pino = novo(bpy.context.object, CROMO)
    bpy.ops.mesh.primitive_cube_add(size=1)
    poste = novo(bpy.context.object, FERRO, smooth=False)
    return c, pino, poste


def poe_cabo(c, pino, poste, ang, curto=0.07, longo=0.75):
    """Cabo-alavanca no topo do fino: pivô à esquerda do fino, ponta comprida para a direita."""
    pv = Vector((TX - curto, 0, 0.98))
    pino.location = pv
    pino.rotation_euler = (math.radians(90), 0, 0)
    poste.location = (pv.x, 0, (0.05 + pv.z) / 2)
    poste.scale = (0.025, 0.025, pv.z - 0.05)
    r = math.radians(ang)
    d = Vector((math.cos(r), 0, math.sin(r)))
    a, b = pv - d * 0.04, pv + d * longo
    c.location = (a + b) / 2
    c.rotation_euler = (b - a).to_track_quat("Z", "Y").to_euler()
    c.scale.z = (b - a).length
    haste_z = pv.z + d.z * curto
    return b, haste_z


def cena_cabo():
    pecas = monta_hidro(0, 0)
    car["raiz"].location = (-0.6, 2.6, 0)
    c, pino, poste = cabo_obj()

    def f(t, st, fr):
        ang = 14 - 22 * (0.5 - 0.5 * math.cos(st * 2.4)) if st > 0.8 else 14
        ponta, hz = poe_cabo(c, pino, poste, ang)
        zt = hz - 0.5 / 2 - 0.03 - 0.02
        pistoes(0.42 + (0.42 - zt) * 0.05, zt)
        u = ef(st, 0, 6.6)
        alvo = Vector((0.55, 0, 0.6))
        loc = alvo + Vector((lerp(0.2, -0.1, u), -2.4, lerp(0.15, 0.3, u))) + tremor(t)
        camera(tuple(loc), tuple(alvo), 30, dof=5.0)
        salvar(fr)
    rodar(44.668, 51.372, f)


def cena_arroz():
    """Saco de 5 kg na ponta do cabo: o pistão largo empurra a traseira do carro pra cima."""
    pecas = monta_hidro(0, 0)
    c, pino, poste = cabo_obj()
    bpy.ops.mesh.primitive_cube_add(size=1)
    saco = novo(bpy.context.object, SACO)
    saco.scale = (0.22, 0.14, 0.3)
    sb = saco.modifiers.new("s", "SUBSURF")
    sb.levels = sb.render_levels = 2
    bpy.ops.object.text_add()
    tx = bpy.context.object
    tx.data.body = "ARROZ 5 kg"
    tx.data.size = 0.05
    tx.data.align_x = "CENTER"
    tx.data.extrude = 0.001
    tx.data.materials.append(VERDE)
    tx.rotation_euler = (math.radians(90), 0, 0)
    # o carro em cima do pistão largo (traseira)
    car["raiz"].rotation_euler.z = 0
    car["raiz"].location = (BX - 1.6, 0.9, 0)
    bpy.context.view_layer.update()

    def f(t, st, fr):
        desce = ef(st, 1.8, 4.6)
        ang = lerp(14, -9, desce)
        ponta, hz = poe_cabo(c, pino, poste, ang)
        zt = hz - 0.5 / 2 - 0.03 - 0.02
        zb = 0.42 + 0.09 * desce
        pistoes(zb, zt, 0.3 * desce)
        ergue(math.degrees(math.atan2(0.09 * desce, 2.0)))
        cai = 1 - ef(st, 0.8, 1.3)
        saco.location = ponta + Vector((-0.02, 0, -0.17 + cai * 0.8))
        tx.location = saco.location + Vector((0, -0.075, 0.0))
        u = ef(st, 0, 7.1)
        alvo = Vector((0.5, 0, 0.55))
        loc = alvo + Vector((lerp(0.1, -0.1, u), -2.7, lerp(0.1, 0.2, u))) + tremor(t)
        camera(tuple(loc), tuple(alvo), 30, dof=6.0)
        salvar(fr)
    rodar(51.322, 58.458, f)


def cena_reguas():
    pecas = monta_hidro(0, 0)
    car["raiz"].location = (-0.6, 2.6, 0)
    bv = cil(0.008, 1, (TX + RT + 0.04, 0, 0), VERM, v=16)
    bg = cil(0.008, 1, (BX - RB - 0.05, 0, 0), VERDE, v=16)

    def f(t, st, fr):
        d = ef(st, 0.6, 3.6)
        zt = 0.5 - 0.2 * d
        zb = 0.42 + 0.01 * d
        pistoes(zb, zt)
        bv.scale.z = max(0.001, 0.2 * d)
        bv.location.z = 0.5 - 0.1 * d + 0.02
        bg.scale.z = max(0.001, 0.01 * d)
        bg.location.z = 0.47 + 0.005 * d
        for m in (VERM, VERDE):
            m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 2.0
        cam_hidro(t, -6, 6, st, 6.6, alto=0.3, lente=36)
        salvar(fr)
    rodar(58.408, 65.064, f)


def cena_valvula():
    """Válvula de retenção em corte: bolinha de aço abre quando o óleo vai e fecha quando quer voltar."""
    car["raiz"].location = (-0.6, 2.8, 0)
    y0, z0 = 0, 0.35
    t1 = tubo(0.06, 0.052, 0.9, (0, y0, z0), VIDRO)
    t1.rotation_euler.y = math.radians(90)
    ol = cil(0.05, 0.9, (0, y0, z0), OLEO, rot=(0, math.radians(90), 0))
    bpy.ops.mesh.primitive_cone_add(radius1=0.052, radius2=0.022, depth=0.06, vertices=48, location=(-0.04, y0, z0), rotation=(0, math.radians(90), 0))
    sede = novo(bpy.context.object, FERRO)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.034, segments=48, ring_count=24, location=(0, y0, z0))
    bola = novo(bpy.context.object, CROMO)
    setas = []
    for i in range(4):
        bpy.ops.mesh.primitive_cone_add(radius1=0.016, depth=0.04, vertices=24)
        s = novo(bpy.context.object, VERDE)
        setas.append(s)

    def f(t, st, fr):
        ciclo = (st % 1.5) / 1.5
        indo = ciclo < 0.55
        bola.location.x = 0.03 if indo else -0.003
        for i, s in enumerate(setas):
            u = (st * 1.4 + i / 4) % 1
            s.data.materials[0] = VERDE if indo else VERM
            if indo:
                s.location = (-0.4 + u * 0.8, y0, z0 + 0.025 * (i % 2 * 2 - 1))
                s.rotation_euler = (0, math.radians(90), 0)
                s.hide_render = False
            else:
                x = 0.4 - u * 0.4
                s.location = (x, y0, z0 + 0.025 * (i % 2 * 2 - 1))
                s.rotation_euler = (0, math.radians(-90), 0)
                s.hide_render = x < 0.05
        for m in (VERM, VERDE):
            m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 2.0
        u = ef(st, 0, 6.0)
        loc = Vector((lerp(-0.08, 0.05, u), -0.55, z0 + 0.12)) + tremor(t, 0.003)
        camera(tuple(loc), (0.0, y0, z0), 40, dof=3.0)
        salvar(fr)
    rodar(65.014, 71.118, f)


{"alavanca": cena_alavanca, "cano10": cena_cano10, "gota": cena_gota, "cilindros": cena_cilindros, "aperta": cena_aperta,
 "areas": cena_areas, "cabo": cena_cabo, "arroz": cena_arroz, "reguas": cena_reguas, "valvula": cena_valvula}[CENA]()
print("ok", CENA)
