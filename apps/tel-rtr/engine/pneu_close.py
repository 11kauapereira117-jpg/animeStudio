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
ARO2 = mat("aro_escuro", (0.02, 0.02, 0.022), 0.6, metal=0.0)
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

# pneu escaneado de verdade (Poly Haven "old_tyre", CC0): raio 0,30 m, largura 0,165, eixo em Y
bpy.ops.import_scene.gltf(filepath=os.path.join(AQUI, "3d/assets/ph/old_tyre/old_tyre.gltf"))
pn = bpy.context.selected_objects[0]
bpy.context.view_layer.objects.active = pn
R_EXT, LARG = 0.30, 0.165
R_INT = min(math.hypot(v.co.x, v.co.z) for v in pn.data.vertices)
QUEDA = R_EXT - (R_INT + 0.035)  # vazio: o aro fica a ~5 cm do chão
cz = R_EXT - QUEDA
centro = Vector((c.x, c.y, cz))
sub = pn.modifiers.new("s", "SUBSURF")
sub.subdivision_type, sub.levels = "SIMPLE", 2
bpy.ops.object.modifier_apply(modifier="s")
pn.location = centro
bpy.ops.object.transform_apply(location=True)
CHAO, FAIXA = 0.004, 0.11
zmin = min(v.co.z for v in pn.data.vertices)
for v in pn.data.vertices:  # banda de baixo achatada no chão + lateral estufada (borracha sem ar)
    p = v.co
    topo = CHAO + FAIXA
    if p.z < topo:
        u = (p.z - zmin) / (topo - zmin)  # 0 = fundo, 1 = começo da faixa
        f = 1 - u
        p.z = CHAO + FAIXA * (u ** 1.8)
        p.y = centro.y + (p.y - centro.y) * (1 + 0.75 * f * f * (2 - f))
        p.x = centro.x + (p.x - centro.x) * (1 + 0.14 * f)
for pl in pn.data.polygons:
    pl.use_smooth = True
LARG = 0.2
R_ARO = R_INT + 0.004

# aro: disco + 5 raios + cubo + porcas
face_y = centro.y + lado * 0.055
bpy.ops.mesh.primitive_cylinder_add(radius=R_ARO, depth=0.09, vertices=96, location=centro, rotation=(math.radians(90), 0, 0))
aro = bpy.context.object
aro.data.materials.append(ARO2)
bpy.ops.mesh.primitive_torus_add(major_radius=R_ARO, minor_radius=0.012, major_segments=96, minor_segments=12,
                                 location=(centro.x, face_y, centro.z), rotation=(math.radians(90), 0, 0))
bpy.context.object.data.materials.append(ARO)
for i in range(5):
    a = math.radians(i * 72 + 18)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(centro.x + math.cos(a) * R_ARO * 0.52, face_y - lado * 0.004, centro.z + math.sin(a) * R_ARO * 0.52),
                                    rotation=(0, -a, 0))
    o = bpy.context.object
    o.scale = (R_ARO * 0.95, 0.03, 0.05)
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

# prego enfiado na banda, onde a câmera vê
ang = math.radians(28)
dirr = Vector((-math.sin(ang), 0, -math.cos(ang)))
orig = centro + Vector((0, lado * 0.035, 0)) + dirr * 0.6
dg = bpy.context.evaluated_depsgraph_get()
ok, pt, nrm, *_ = sc.ray_cast(dg, orig, -dirr)
bpy.ops.mesh.primitive_cylinder_add(radius=0.013, depth=0.004, vertices=24, location=pt + nrm * 0.002)
cab = bpy.context.object
cab.rotation_euler = nrm.to_track_quat("Z", "Y").to_euler()
cab.data.materials.append(FERRO)
bpy.ops.mesh.primitive_cylinder_add(radius=0.0035, depth=0.01, vertices=12, location=pt + nrm * 0.004)
bpy.context.object.rotation_euler = cab.rotation_euler
bpy.context.object.data.materials.append(FERRO)

# câmera baixa, de lado e um pouco de frente, fechada no pneu
cam_pos = Vector((centro.x - 0.62, centro.y + lado * 0.8, 0.2))
bpy.ops.object.camera_add(location=cam_pos)
cam = bpy.context.object
sc.camera = cam
cam.data.sensor_fit, cam.data.sensor_height, cam.data.lens = "VERTICAL", 36, 40
cam.data.dof.use_dof = True
cam.data.dof.focus_distance = (cam_pos - centro).length
cam.data.dof.aperture_fstop = 2.8
alvo = CR.vazio("alvo", tuple(Vector((centro.x - 0.03, centro.y, 0.14))))
tr = cam.constraints.new("TRACK_TO")
tr.target, tr.track_axis, tr.up_axis = alvo, "TRACK_NEGATIVE_Z", "UP_Y"
CR.render_rapido(540, 960, SAMPLES)
sc.view_settings.exposure = 0.0
sc.render.filepath = os.path.abspath(f"{OUT}/pneu.png")
bpy.ops.render.render(write_still=True)
print("ok", sc.render.filepath)
