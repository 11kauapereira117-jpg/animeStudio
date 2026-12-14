"""Prova: carro 3D + boneco sobre foto 360° real (Poly Haven, CC0) com chão que só recebe sombra."""
import math
import os
import sys

import bpy
from mathutils import Vector

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, "3d"))
import boneco3d  # noqa: E402
import cena_rua as CR  # noqa: E402

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = 30
w = bpy.data.worlds.new("w")
sc.world = w
w.use_nodes = True
nt = w.node_tree
env = nt.nodes.new("ShaderNodeTexEnvironment")
env.image = bpy.data.images.load(os.path.join(AQUI, "3d/assets/ph/pretville_street_8k.hdr"))
nt.links.new(env.outputs["Color"], nt.nodes["Background"].inputs["Color"])
bpy.ops.mesh.primitive_plane_add(size=200)
chao = bpy.context.object
chao.is_shadow_catcher = True
car = CR.carro("hatch", (0.30, 0.006, 0.004), loc=(6.2, 0.6, 0), rot_z=math.radians(200))
pn = car["pneus"]["TE"]
pn.scale = (1.1, 0.79, 1.45)
pn.location.z -= 0.058
# boneco agachado segurando o para-choque traseiro (IK nas duas mãos)
bpy.context.view_layer.update()
M = car["raiz"].matrix_world
atras = M @ Vector((2.34, -0.03, 0))
arm = boneco3d.add_boneco([(1, "Crouch_Idle_Loop", 0, 1), (56, "Death01", 4, 1.5, 0)], loc=tuple(atras), rot_z=math.radians(200 - 90), camisa=(0.17, 0.3, 0.5), calca=(0.025, 0.03, 0.05), tenis=(0.75, 0.75, 0.75), manequim=True)
arm.parent.scale = (0.94, 0.94, 1.0)
for lado, p in (("r", (2.03, 0.3, 0.45)), ("l", (2.03, -0.3, 0.45))):
    e = CR.vazio("alvo_" + lado, tuple(M @ Vector(p)))
    c = arm.pose.bones["lowerarm_" + lado].constraints.new("IK")
    c.target, c.chain_count = e, 2
    for f, v in ((1, 1.0), (55, 1.0), (56, 0.0)):  # solta o para-choque quando cai
        c.influence = v
        arm.keyframe_insert(f'pose.bones["lowerarm_{lado}"].constraints["IK"].influence', frame=f)
bpy.ops.object.camera_add(location=(0, 0, 1.45))
cam = bpy.context.object
sc.camera = cam
cam.data.sensor_fit, cam.data.sensor_height = "VERTICAL", 36
alvo = CR.vazio("alvo", (6.3, 0.9, 0.45))
for f, ln in ((1, 30), (90, 40)):  # aproxima devagar só com zoom (fundo de foto não aceita câmera andando)
    cam.data.lens = ln
    cam.data.keyframe_insert("lens", frame=f)
tr = cam.constraints.new("TRACK_TO")
tr.target, tr.track_axis, tr.up_axis = alvo, "TRACK_NEGATIVE_Z", "UP_Y"
ANIM = "--anim" in sys.argv
CR.render_rapido(720, 1280, 12 if ANIM else 32)
sc.view_settings.exposure = 0.0
sc.render.film_transparent = False
if ANIM:
    sc.frame_start, sc.frame_end = 1, 90
    sc.render.filepath = os.path.abspath("out/gancho_hdri/f")
    bpy.ops.render.render(animation=True)
else:
    sc.frame_set(20)
    sc.render.filepath = os.path.abspath("out/prova_hdri.png")
    bpy.ops.render.render(write_still=True)
