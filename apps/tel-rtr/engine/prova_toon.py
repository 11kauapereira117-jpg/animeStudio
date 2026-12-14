"""Prova v2: carro Quaternius (CC0) + personagem humano UBC sobre a rua real (HDRI Poly Haven)."""
import math
import os
import sys

import bpy
import bmesh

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
bpy.context.object.is_shadow_catcher = True


def tecido(nome, cor, rough=0.85, escala=400.0, bump=0.25):
    """Pano fosco com trama fina (noise) para não parecer plástico."""
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    b = N["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Sheen Weight"].default_value = 0.4
    nz = N.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = escala
    bp = N.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = bump
    L.new(nz.outputs["Fac"], bp.inputs["Height"])
    L.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


def vestir(arm, pecas):
    """Roupa de verdade: copia a pele, recorta a região (camiseta/calça/tênis) e infla por cima, seguindo o rig."""
    corpo = max((c for c in arm.children if c.type == "MESH"), key=lambda o: len(o.data.vertices))
    vs = [v.co for v in corpo.data.vertices]
    x0, x1 = min(v.x for v in vs), max(v.x for v in vs)
    z0, z1 = min(v.z for v in vs), max(v.z for v in vs)
    for nome, zlo, zhi, xmax, inflar, mat in pecas:
        o = corpo.copy()
        o.data = corpo.data.copy()
        o.name = nome
        corpo.users_collection[0].objects.link(o)
        bm = bmesh.new()
        bm.from_mesh(o.data)
        fora = [v for v in bm.verts if not (zlo <= (v.co.z - z0) / (z1 - z0) <= zhi
                                            and abs((v.co.x - x0) / (x1 - x0) - 0.5) <= xmax)]
        bmesh.ops.delete(bm, geom=fora, context="VERTS")
        bm.to_mesh(o.data)
        bm.free()
        o.data.materials.clear()
        o.data.materials.append(mat)
        d = o.modifiers.new("inflar", "DISPLACE")
        d.direction, d.strength, d.mid_level = "NORMAL", inflar, 0.0
        o.modifiers.move(len(o.modifiers) - 1, 0)
        so = o.modifiers.new("espessura", "SOLIDIFY")
        so.thickness = 0.008
        o.modifiers.move(len(o.modifiers) - 1, 1)
        for pl in o.data.polygons:
            pl.use_smooth = True


def carro_q(nome="NormalCar1", cor=(0.32, 0.01, 0.008), loc=(0, 0, 0), rot_z=0.0):
    """Importa um carro do pack Quaternius, pinta a lataria e junta tudo num Empty raiz."""
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=os.path.join(AQUI, "3d/assets/qcars/FBX", nome + ".fbx"))
    novos = [o for o in bpy.data.objects if o not in antes]
    raiz = CR.vazio(nome + "_raiz")
    for o in novos:
        CR.prender(o, raiz)
        for m in o.data.materials:
            b = m.node_tree.nodes.get("Principled BSDF") if m.use_nodes else None
            if not b:
                continue
            b.inputs["Alpha"].default_value = 1.0
            m.surface_render_method = "DITHERED"
            b.inputs["Transmission Weight"].default_value = 0.0
            if m.name in ("Blue", "LightBlue"):
                b.inputs["Base Color"].default_value = (*cor, 1)
                b.inputs["Roughness"].default_value = 0.25
                b.inputs["Coat Weight"].default_value = 1.0
            elif m.name == "Windows":
                b.inputs["Base Color"].default_value = (0.01, 0.012, 0.015, 1)
                b.inputs["Roughness"].default_value = 0.05
    for o in novos:  # tira o aspecto facetado: suaviza, mas mantém os vincos da lataria
        if o.type == "MESH":
            bpy.ops.object.select_all(action="DESELECT")
            o.select_set(True)
            bpy.context.view_layer.objects.active = o
            bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    raiz.location, raiz.rotation_euler.z = loc, rot_z
    return raiz


carro_q(loc=(6.2, 0.6, 0), rot_z=math.radians(-60))
arm = boneco3d.add_boneco([(1, "Idle_Talking_Loop", 0, 1)], loc=(0, 0, 0), manequim=True,
                          camisa=(0.55, 0.13, 0.03), calca=(0.035, 0.06, 0.13), tenis=(0.85, 0.85, 0.83))
boneco3d.rosto(arm)
# cabeça maior = cara de desenho (força a escala por cima da animação)
ls = arm.pose.bones["Head"].constraints.new("LIMIT_SCALE")
for e in "xyz":
    setattr(ls, f"use_min_{e}", True)
    setattr(ls, f"use_max_{e}", True)
    setattr(ls, f"min_{e}", 1.3)
    setattr(ls, f"max_{e}", 1.3)
ls.owner_space = "LOCAL"
vestir(arm, [
    ("camiseta", 0.50, 0.86, 0.23, 0.03, tecido("camiseta", (0.55, 0.13, 0.03), escala=60, bump=0.05)),
    ("calca", 0.05, 0.535, 0.5, 0.02, tecido("jeans", (0.035, 0.06, 0.13), escala=80, bump=0.05)),
    ("tenis", -0.01, 0.055, 0.5, 0.025, tecido("tenis", (0.85, 0.85, 0.83), rough=0.6, bump=0.02)),
])
arm.parent.location, arm.parent.rotation_euler.z = (5.0, -1.2, 0), math.radians(-35)
bpy.ops.object.camera_add(location=(0, 0, 1.45))
cam = bpy.context.object
sc.camera = cam
cam.data.sensor_fit, cam.data.sensor_height = "VERTICAL", 36
cam.data.lens = 32
tr = cam.constraints.new("TRACK_TO")
tr.target, tr.track_axis, tr.up_axis = CR.vazio("alvo", (5.8, -0.2, 0.75)), "TRACK_NEGATIVE_Z", "UP_Y"
CR.render_rapido(720, 1280, 16)
sc.view_settings.exposure = 0.0
sc.frame_set(20)
sc.render.filepath = os.path.abspath("out/prova_toon.png")
bpy.ops.render.render(write_still=True)
