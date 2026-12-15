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


carro_q(loc=(7.5, 1.2, 0), rot_z=math.radians(-80))
import toon  # noqa: E402
arm = boneco3d.add_boneco([(1, "Walk_Loop", 0, 1), (62, "Crouch_Idle_Loop", 0, 1)], loc=(0, 0, 0), manequim=True)
toon.toon(arm)
anc = arm.parent
anc.rotation_euler.z = math.radians(180)  # andando para +Y
for f, y in ((1, -2.2), (62, 0.3)):
    anc.location = (4.6, y, 0)
    anc.keyframe_insert("location", frame=f)
for fc in anc.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
    for kp in fc.keyframe_points:
        kp.interpolation = "LINEAR"
bpy.ops.object.camera_add(location=(0, 0, 1.45))
cam = bpy.context.object
sc.camera = cam
cam.data.sensor_fit, cam.data.sensor_height = "VERTICAL", 36
cam.data.lens = 30
tr = cam.constraints.new("TRACK_TO")
tr.target, tr.track_axis, tr.up_axis = CR.vazio("alvo", (4.6, -0.6, 0.9)), "TRACK_NEGATIVE_Z", "UP_Y"
CR.render_rapido(540, 960, 8)
sc.view_settings.exposure = 0.0
sc.frame_start, sc.frame_end, sc.frame_step = 1, 90, 2
sc.render.filepath = os.path.abspath("out/prova_anda/f")
bpy.ops.render.render(animation=True)
