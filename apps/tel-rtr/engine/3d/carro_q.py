"""Carro do pack Quaternius 'Realistic Car Pack' (CC0) montado no mesmo esqueleto do cena_rua.carro:
frente em -X, pivô no eixo dianteiro (x=-1.23) para a traseira subir, rodas em Empties no cubo (giram em Y)."""
import math
import os

import bmesh
import bpy
from mathutils import Matrix, Vector

A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "qcars", "FBX")
EIXO_D, EIXO_T = -1.23, 1.24


def _vazio(nome, loc=(0, 0, 0)):
    e = bpy.data.objects.new(nome, None)
    bpy.context.scene.collection.objects.link(e)
    e.location = loc
    return e


def _prender(filho, pai):
    bpy.context.view_layer.update()
    mw = filho.matrix_world.copy()
    filho.parent = pai
    filho.matrix_world = mw


def _origem(o, p):
    """Põe a origem do objeto no ponto p (mundo), sem mexer na malha."""
    d = o.matrix_world.inverted() @ Vector(p)
    o.data.transform(Matrix.Translation(-d))
    o.matrix_world = Matrix.Translation(Vector(p)) @ o.matrix_world.to_3x3().to_4x4()


def _separar_por_lado(o):
    """BackWheels vem numa peça só: separa em lado y<0 (E) e y>0 (C)."""
    c = o.copy()
    c.data = o.data.copy()
    o.users_collection[0].objects.link(c)
    for obj, manter in ((o, lambda v: v.co.y < 0), (c, lambda v: v.co.y >= 0)):
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not manter(v)], context="VERTS")
        bm.to_mesh(obj.data)
        bm.free()
    return o, c


def carro(nome, cor, loc=(0, 0, 0), rot_z=0.0, modelo="NormalCar1"):
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=os.path.join(A, modelo + ".fbx"))
    novos = [o for o in bpy.data.objects if o not in antes]
    malhas = [o for o in novos if o.type == "MESH"]
    for o in novos:
        if o.type != "MESH":
            bpy.data.objects.remove(o)
    # assa a transformação na malha e gira a frente para -X; escala para o entre-eixos do rig (2,47 m)
    k = (EIXO_T - EIXO_D) / 2.44
    giro = Matrix.Rotation(math.radians(-90), 4, "Z")
    for o in malhas:
        o.data = o.data.copy()
        o.data.transform(Matrix.Scale(k, 4) @ giro @ o.matrix_world)
        o.matrix_world = Matrix.Identity(4)
        for p in o.data.polygons:
            p.use_smooth = False
        o.name = f"{nome}_{o.name}"
    corpo = next(o for o in malhas if not any(w in o.name for w in ("Wheel",)))
    tras = next(o for o in malhas if "BackWheels" in o.name)
    fe = next(o for o in malhas if "FrontLeftWheel" in o.name or "FrontRight" in o.name)
    fd = next(o for o in malhas if o is not fe and "Front" in o.name)
    te, tc = _separar_por_lado(tras)
    # materiais: lataria na cor pedida, vidro escuro, nada transparente
    pint = None
    for o in malhas + [tc]:
        for m in o.data.materials:
            b = m.node_tree.nodes.get("Principled BSDF") if m and m.use_nodes else None
            if not b:
                continue
            b.inputs["Alpha"].default_value = 1.0
            b.inputs["Transmission Weight"].default_value = 0.0
            if m.name.split(".")[0] in ("Blue", "LightBlue"):
                if pint is None:
                    pint = m.copy()
                    pint.name = nome + "_pintura"
                    pb = pint.node_tree.nodes["Principled BSDF"]
                    pb.inputs["Base Color"].default_value = (*cor, 1)
                    pb.inputs["Roughness"].default_value = 0.28
                    pb.inputs["Coat Weight"].default_value = 1.0
                for i, mm in enumerate(o.data.materials):
                    if mm == m:
                        o.data.materials[i] = pint
    raiz = _vazio(nome + "_raiz")
    piv = _vazio(nome + "_piv", (EIXO_D, 0, 0))
    _prender(piv, raiz)
    _prender(corpo, piv)
    rodas, pneus = {}, {}
    for chave, lado, o, pai in (("D", "E", None, raiz), ("D", "C", None, raiz), ("T", "E", te, piv), ("T", "C", tc, piv)):
        if o is None:  # frentes: escolhe pela posição
            o = fe if (sum((v.co.y for v in fe.data.vertices)) < 0) == (lado == "E") else fd
        vs = [v.co for v in o.data.vertices]
        cx = (min(v.x for v in vs) + max(v.x for v in vs)) / 2
        cy = (min(v.y for v in vs) + max(v.y for v in vs)) / 2
        cz = (min(v.z for v in vs) + max(v.z for v in vs)) / 2
        _origem(o, (cx, cy, cz))
        eixo = _vazio(f"{nome}_roda{chave}{lado}", (cx, cy, cz))
        _prender(eixo, pai)
        _prender(o, eixo)
        rodas[chave + lado], pneus[chave + lado] = eixo, o
    raiz.location = loc
    raiz.rotation_euler.z = rot_z
    return {"raiz": raiz, "piv": piv, "rodas": rodas, "pneus": pneus, "pint": pint, "corpo": corpo}


def fundo(car, x):
    """z do fundo da lataria em x (local do carro, carro reto): para o macaco encostar certinho."""
    corpo = car["corpo"]
    M = corpo.matrix_world
    zs = [(M @ v.co).z for v in corpo.data.vertices if abs((M @ v.co).x - x) < 0.25 and abs((M @ v.co).y) < 0.5]
    return min(zs) if zs else 0.2
