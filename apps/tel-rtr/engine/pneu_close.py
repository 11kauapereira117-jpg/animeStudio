"""Close realista do pneu furado (Blender, HDRI da rua): pneu de verdade murcho (achatado embaixo, lateral estufada),
prego na banda, aro prata de 5 raios, no carro Quaternius. Saída: out/macaco2d/pneu.png (540×960).
Uso: <python do bpy> engine/pneu_close.py [--samples 64]"""
import math
import os
import sys

import bpy
from mathutils import Vector

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, "3d"))
import carro_q as CQ  # noqa: E402
import cena_rua as CR  # noqa: E402

SAMPLES = int(sys.argv[sys.argv.index("--samples") + 1]) if "--samples" in sys.argv else 64
OUT = "out/macaco2d"
os.makedirs(OUT, exist_ok=True)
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
bpy.ops.mesh.primitive_plane_add(size=40)
chao = bpy.context.object


def mat(nome, cor, rough, metal=0.0, bump=0.0):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if bump:
        n = m.node_tree.nodes
        nz, bp = n.new("ShaderNodeTexNoise"), n.new("ShaderNodeBump")
        nz.inputs["Scale"].default_value = 180
        bp.inputs["Strength"].default_value = bump
        m.node_tree.links.new(nz.outputs["Fac"], bp.inputs["Height"])
        m.node_tree.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


BORRACHA = mat("borracha", (0.008, 0.008, 0.009), 0.9, bump=0.35)
BORRACHA.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0.25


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


chao.data.materials.append(asfalto())
ARO = mat("aro", (0.75, 0.76, 0.78), 0.22, metal=1.0)
ARO2 = mat("aro_escuro", (0.05, 0.05, 0.055), 0.5, metal=0.3)
FERRO = mat("prego", (0.45, 0.43, 0.4), 0.35, metal=1.0)

car = CQ.carro("hatch", (0.34, 0.004, 0.003))
bpy.context.view_layer.update()
roda = car["pneus"]["TC"]
c = roda.matrix_world.translation.copy()
lado = 1 if c.y > 0 else -1
roda.hide_render = True
for pl in car["corpo"].data.polygons:
    pl.use_smooth = True
car["raiz"].location.z -= 0.035  # o canto baixa com o pneu vazio
bpy.context.view_layer.update()
c = car["rodas"]["TC"].matrix_world.translation.copy()

R_EXT, LARG = 0.285, 0.2
QUEDA = 0.075  # o aro desce: pneu vazio
cz = R_EXT - QUEDA
centro = Vector((c.x, c.y, cz))

# pneu: toro achatado (perfil de pneu) com o eixo em Y
bpy.ops.mesh.primitive_torus_add(major_radius=R_EXT - 0.06, minor_radius=0.06, major_segments=160, minor_segments=40)
pn = bpy.context.object
pn.scale = (1, 1, LARG / 0.12)
bpy.ops.object.transform_apply(scale=True)
pn.rotation_euler.x = math.radians(90)
bpy.ops.object.transform_apply(rotation=True)
pn.location = centro
bpy.ops.object.transform_apply(location=True)
CHAO = 0.004
for v in pn.data.vertices:  # achata embaixo e estufa a lateral (pneu murcho de verdade)
    p = v.co
    if p.z < CHAO + 0.05:
        dz = max(0.0, (CHAO + 0.05) - p.z)
        if p.z < CHAO:
            p.z = CHAO + (p.z - CHAO) * 0.04
        f = min(1.0, dz / 0.11)
        p.y = centro.y + (p.y - centro.y) * (1 + 0.32 * f)
        p.x = centro.x + (p.x - centro.x) * (1 + 0.1 * f)
for pl in pn.data.polygons:
    pl.use_smooth = True
pn.data.materials.append(BORRACHA)
sub = pn.modifiers.new("s", "SUBSURF")
sub.levels = sub.render_levels = 1

# aro: disco + 5 raios + cubo + porcas
face_y = centro.y + lado * (LARG / 2 - 0.035)
bpy.ops.mesh.primitive_cylinder_add(radius=0.2, depth=LARG - 0.05, vertices=96, location=centro, rotation=(math.radians(90), 0, 0))
aro = bpy.context.object
aro.data.materials.append(ARO2)
bpy.ops.mesh.primitive_torus_add(major_radius=0.205, minor_radius=0.013, major_segments=96, minor_segments=12,
                                 location=(centro.x, face_y, centro.z), rotation=(math.radians(90), 0, 0))
bpy.context.object.data.materials.append(ARO)
for i in range(5):
    a = math.radians(i * 72 + 18)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(centro.x + math.cos(a) * 0.105, face_y + lado * 0.006, centro.z + math.sin(a) * 0.105),
                                    rotation=(0, -a, 0))
    o = bpy.context.object
    o.scale = (0.2, 0.02, 0.045)
    o.data.materials.append(ARO)
    bev = o.modifiers.new("b", "BEVEL")
    bev.width, bev.segments = 0.004, 3
bpy.ops.mesh.primitive_cylinder_add(radius=0.045, depth=0.04, vertices=48, location=(centro.x, face_y + lado * 0.01, centro.z),
                                    rotation=(math.radians(90), 0, 0))
bpy.context.object.data.materials.append(ARO)
for i in range(5):
    a = math.radians(i * 72 - 18)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.008, depth=0.03, vertices=6, location=(centro.x + math.cos(a) * 0.03, face_y + lado * 0.03, centro.z + math.sin(a) * 0.03),
                                        rotation=(math.radians(90), 0, 0))
    bpy.context.object.data.materials.append(FERRO)

# prego enfiado na banda (um pouco à frente do chão, do lado da câmera)
ang = math.radians(34)
pt = Vector((centro.x - math.sin(ang) * (R_EXT - 0.005), centro.y + lado * 0.05, centro.z - math.cos(ang) * (R_EXT - 0.005)))
rad = Vector((-math.sin(ang), 0, -math.cos(ang)))
bpy.ops.mesh.primitive_cylinder_add(radius=0.016, depth=0.005, vertices=24, location=pt + rad * 0.006)
cab = bpy.context.object
cab.rotation_euler = rad.to_track_quat("Z", "Y").to_euler()
cab.data.materials.append(FERRO)
bpy.ops.mesh.primitive_cylinder_add(radius=0.005, depth=0.03, vertices=12, location=pt + rad * 0.001)
bpy.context.object.rotation_euler = cab.rotation_euler
bpy.context.object.data.materials.append(FERRO)

# câmera baixa, de lado e um pouco de frente, fechada no pneu
cam_pos = centro + Vector((-0.62, lado * 1.0, 0.02))
bpy.ops.object.camera_add(location=cam_pos)
cam = bpy.context.object
sc.camera = cam
cam.data.sensor_fit, cam.data.sensor_height, cam.data.lens = "VERTICAL", 36, 40
cam.data.dof.use_dof = True
cam.data.dof.focus_distance = (cam_pos - centro).length
cam.data.dof.aperture_fstop = 2.8
alvo = CR.vazio("alvo", tuple(centro + Vector((0.02, 0, -0.02))))
tr = cam.constraints.new("TRACK_TO")
tr.target, tr.track_axis, tr.up_axis = alvo, "TRACK_NEGATIVE_Z", "UP_Y"
CR.render_rapido(540, 960, SAMPLES)
sc.view_settings.exposure = 0.0
sc.render.filepath = os.path.abspath(f"{OUT}/pneu.png")
bpy.ops.render.render(write_still=True)
print("ok", sc.render.filepath)
