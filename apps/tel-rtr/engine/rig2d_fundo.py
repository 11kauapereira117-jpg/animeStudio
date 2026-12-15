"""Fundo do teste 2D: rua 360° (Poly Haven) + camada do carro Quaternius com a sombra, de lado.
Gera out/rig2d/fundo.png, out/rig2d/carro.png (RGBA) e out/rig2d/fundo.json (projeção chão/para-choque em px)."""
import json
import math
import os
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, "3d"))
import carro_q as CQ  # noqa: E402
import cena_rua as CR  # noqa: E402

RX, RY = 540, 960
OUT = "out/rig2d"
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
bpy.ops.mesh.primitive_plane_add(size=200)
bpy.context.object.is_shadow_catcher = True

D = Vector((math.cos(math.radians(127)), math.sin(math.radians(127)), 0))  # direção da câmera (mesma do episódio)
DIR = Vector((D.y, -D.x, 0))  # direita da tela, no chão
car = CQ.carro("hatch", (0.34, 0.004, 0.003), rot_z=math.radians(37))  # traseira para a direita da tela
bpy.ops.object.camera_add(location=tuple(-D * 8.5 + Vector((1.2 * DIR.x, 1.2 * DIR.y, 1.0))))
cam = bpy.context.object
sc.camera = cam
cam.data.sensor_fit, cam.data.sensor_height, cam.data.lens = "VERTICAL", 36, 32
alvo = CR.vazio("alvo", tuple(DIR * 1.2 + Vector((0, 0, 0.75))))
tr = cam.constraints.new("TRACK_TO")
tr.target, tr.track_axis, tr.up_axis = alvo, "TRACK_NEGATIVE_Z", "UP_Y"
CR.render_rapido(RX, RY, 24)
sc.view_settings.exposure = 0.0
bpy.context.view_layer.update()


def px(p):
    v = world_to_camera_view(sc, cam, Vector(p))
    return [round(v.x * RX, 2), round((1 - v.y) * RY, 2)]


info = {"res": [RX, RY]}
M = car["raiz"].matrix_world
info["parachoque"] = px(M @ Vector((2.12, 0, 0.47)))  # traseira, altura do para-choque
info["parachoque_alto"] = px(M @ Vector((2.0, 0, 0.78)))  # tampa traseira (para apoiar a mão)
info["roda_d_chao"] = px(M @ Vector((-1.23, 0, 0)))  # pivô quando a traseira balança
info["chao"] = [[s, *px(DIR * s), round(px(DIR * s + Vector((0, 0, 1)))[1], 2)] for s in [x * 0.25 for x in range(4, 24)]]
# chao: [s (m à direita do centro), x_px, y_chao_px, y_1m_px] -> escala = y_chao - y_1m (px por metro)
json.dump(info, open(f"{OUT}/fundo.json", "w"), indent=1)
# 1) fundo sem carro
for o in car["raiz"].children_recursive:
    o.hide_render = True
sc.render.filepath = os.path.abspath(f"{OUT}/fundo.png")
bpy.ops.render.render(write_still=True)
# 2) só o carro + a sombra dele (transparente)
for o in car["raiz"].children_recursive:
    o.hide_render = False
sc.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.0
sc.render.film_transparent = True
sc.render.filepath = os.path.abspath(f"{OUT}/carro.png")
bpy.ops.render.render(write_still=True)
print("ok", info["parachoque"])
