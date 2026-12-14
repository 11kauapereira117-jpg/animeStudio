"""Personagem 3D (Quaternius, CC0) com roupa por shader e animações prontas (Universal Animation Library).

add_boneco(nome_acao, loc, rot_z, inicio) -> armature. Use dentro de um script bpy.
Roupa: camiseta, calça jeans e tênis pintados no corpo pelas coordenadas de repouso (Generated),
então acompanham o movimento sem tremer.
"""
import math
import os

import bpy
from mathutils import Matrix

A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets")
UBC = os.path.join(A, "ubc", "Base Characters")
TEX = os.path.join(UBC, "Textures")


def _img(nome):
    return bpy.data.images.load(os.path.join(TEX, nome), check_existing=True)


def _mat_corpo(camisa, calca, tenis, pele="T_Superhero_Male_Ligh.png"):
    m = bpy.data.materials.new("roupa")
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    b = N["Principled BSDF"]
    tc = N.new("ShaderNodeTexCoord")
    if pele:
        sk = N.new("ShaderNodeTexImage")
        sk.image = _img(pele)
        L.new(tc.outputs["UV"], sk.inputs["Vector"])
    else:  # manequim: bege fosco liso
        sk = N.new("ShaderNodeRGB")
        sk.outputs["Color"].default_value = (0.72, 0.52, 0.36, 1)
    sep = N.new("ShaderNodeSeparateXYZ")
    L.new(tc.outputs["Generated"], sep.inputs["Vector"])

    def faixa(saida, lo, hi):  # 1 entre lo e hi (suave)
        a = N.new("ShaderNodeMapRange")
        a.inputs["From Min"].default_value, a.inputs["From Max"].default_value = lo - 0.004, lo + 0.004
        c = N.new("ShaderNodeMapRange")
        c.inputs["From Min"].default_value, c.inputs["From Max"].default_value = hi + 0.004, hi - 0.004
        L.new(saida, a.inputs["Value"])
        L.new(saida, c.inputs["Value"])
        mu = N.new("ShaderNodeMath")
        mu.operation = "MULTIPLY"
        L.new(a.outputs["Result"], mu.inputs[0])
        L.new(c.outputs["Result"], mu.inputs[1])
        return mu.outputs["Value"]

    def mix(base, cor, fac):
        mx = N.new("ShaderNodeMix")
        mx.data_type = "RGBA"
        L.new(fac, mx.inputs["Factor"])
        L.new(base, mx.inputs["A"])
        mx.inputs["B"].default_value = (*cor, 1)
        return mx.outputs["Result"]

    # Generated: X = envergadura (braços abertos em T), Z = altura. Manga curta: |x-0.5| < 0.17.
    xs = N.new("ShaderNodeMath")
    xs.operation = "SUBTRACT"
    L.new(sep.outputs["X"], xs.inputs[0])
    xs.inputs[1].default_value = 0.5
    ab = N.new("ShaderNodeMath")
    ab.operation = "ABSOLUTE"
    L.new(xs.outputs["Value"], ab.inputs[0])
    tronco = faixa(ab.outputs["Value"], -1, 0.21)
    alt_camisa = faixa(sep.outputs["Z"], 0.50, 0.845)
    cm = N.new("ShaderNodeMath")
    cm.operation = "MULTIPLY"
    L.new(tronco, cm.inputs[0])
    L.new(alt_camisa, cm.inputs[1])
    cor = mix(sk.outputs[0], camisa, cm.outputs["Value"])
    cor = mix(cor, calca, faixa(sep.outputs["Z"], 0.045, 0.505))
    cor = mix(cor, tenis, faixa(sep.outputs["Z"], -1, 0.05))
    L.new(cor, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.75
    return m


def _mat_img(nome, img, rough=0.6):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    t = m.node_tree.nodes.new("ShaderNodeTexImage")
    t.image = _img(img)
    m.node_tree.links.new(t.outputs["Color"], m.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
    m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = rough
    return m


def _mat_cor(nome, cor, rough):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Roughness"].default_value = rough
    return m


_ACOES = {}


def _acoes():
    if not _ACOES:
        antes = set(bpy.data.objects)
        bpy.ops.import_scene.fbx(filepath=os.path.join(A, "ual", "Unreal Engine", "AL_Standard.fbx"))
        for o in set(bpy.data.objects) - antes:
            bpy.data.objects.remove(o)
        for a in bpy.data.actions:
            if "|" in a.name:
                a.use_fake_user = True
                _ACOES[a.name.split("|")[-1]] = a
    return _ACOES


def add_boneco(trilha, loc=(0, 0, 0), rot_z=0.0, camisa=(0.16, 0.3, 0.55), calca=(0.06, 0.09, 0.18),
               tenis=(0.03, 0.03, 0.03), cabelo="Hair_SimpleParted", escala=1.0, manequim=False):
    """trilha: lista de (frame_inicio, nome_acao, frame_dentro_da_acao_inicial, velocidade) em NLA, sem cortes secos."""
    acoes = _acoes()
    antes = set(bpy.data.objects)
    if manequim:  # boneco-manequim bege fosco (o mesmo rig das animações): o look do HOWCOME
        ja = set(bpy.data.actions)
        bpy.ops.import_scene.fbx(filepath=os.path.join(A, "ual", "Unreal Engine", "AL_Standard.fbx"))
        # usa as ações que vieram ligadas a este manequim (mesmos nomes, sufixo .001)
        acoes = {a.name.split("|")[-1].split(".")[0]: a for a in set(bpy.data.actions) - ja}
    else:
        bpy.ops.import_scene.fbx(filepath=os.path.join(UBC, "Unity", "Superhero_Male_FullBody.fbx"))
    novos = set(bpy.data.objects) - antes
    arm = [o for o in novos if o.type == "ARMATURE"][0]
    for o in novos:
        if manequim and o.type == "MESH":
            o.data.materials.clear()
            o.data.materials.append(_mat_corpo(camisa, calca, tenis, pele=None))
            for p in o.data.polygons:
                p.use_smooth = True
            continue
        if o.type != "MESH":
            continue
        o.data.materials.clear()
        if "Eye" in o.name and "brow" not in o.name.lower():
            o.data.materials.append(_mat_img("olho", "T_Eye_Brown.png", 0.15))
        elif "brow" in o.name.lower():
            o.data.materials.append(_mat_cor("sobrancelha", (0.03, 0.018, 0.01), 0.8))
        else:
            o.data.materials.append(_mat_corpo(camisa, calca, tenis))
        for p in o.data.polygons:
            p.use_smooth = True
    # cabelo preso ao osso da cabeça (bone parent é relativo à PONTA do osso)
    hb = arm.data.bones["Head"]
    antes = set(bpy.data.objects)
    if not manequim:
        bpy.ops.import_scene.fbx(filepath=os.path.join(A, "ubc", "Hairstyles", "Origin at 0", "FBX (Unity)", f"{cabelo}.fbx"))
    for o in set(bpy.data.objects) - antes:
        if o.type != "MESH":
            bpy.data.objects.remove(o)
            continue
        mw = o.matrix_world.copy()
        o.parent, o.parent_type, o.parent_bone = arm, "BONE", "Head"
        o.matrix_parent_inverse = (arm.matrix_world @ hb.matrix_local @ Matrix.Translation((0, hb.length, 0))).inverted()
        o.matrix_basis = mw
        o.data.materials.clear()
        o.data.materials.append(_mat_cor("cabelo", (0.03, 0.018, 0.01), 0.55))
    # animações: uma trilha NLA por ação, com transição suave (blend_in) entre elas
    arm.animation_data_create()
    arm.animation_data.action = None  # o FBX vem com a pose T ativa por cima das trilhas
    for i, item in enumerate(trilha):
        f0, nome, a0, vel = item[:4]
        blend = item[4] if len(item) > 4 else 8  # 0 = troca seca (use em corte de câmera)
        act = acoes[nome]
        fim = trilha[i + 1][0] + 8 if i + 1 < len(trilha) else f0 + 600
        tr = arm.animation_data.nla_tracks.new()
        st = tr.strips.new(f"{nome}{i}", int(f0), act)
        st.action_frame_start = a0
        st.action_frame_end = act.frame_range[1]
        st.scale = 1 / (vel or 1)
        dur = (act.frame_range[1] - a0) * st.scale
        if nome.endswith("Loop"):
            st.repeat = max(1.0, (fim - f0) / dur)
        # segura a última pose (as trilhas de cima cobrem): nunca cai na pose T entre clipes
        st.extrapolation = "HOLD" if i == 0 else "HOLD_FORWARD"
        if i and blend:
            st.blend_in = blend
        if act.slots:
            st.action_slot = act.slots[0]
    # a animação controla o próprio objeto; posiciona por uma âncora (Empty) acima dele
    ancora = bpy.data.objects.new("ancora_boneco", None)
    bpy.context.scene.collection.objects.link(ancora)
    ancora.location, ancora.rotation_euler.z, ancora.scale = loc, rot_z, (escala,) * 3
    arm.parent = ancora
    return arm


def rosto(arm, olho=(0.02, 0.02, 0.025), sep=0.036, frente=-0.105, z=1.70):
    """Rosto mínimo no manequim: dois olhos e sobrancelhas presos ao osso da cabeça (rig UE, frente em -Y)."""
    hb = arm.data.bones["Head"]
    m = _mat_cor("olhos", olho, 0.25)
    objs = []
    for s in (-1, 1):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.013, location=(s * sep, frente, z), segments=16, ring_count=8)
        o = bpy.context.object
        o.scale.y = 0.5
        objs.append(o)
        bpy.ops.mesh.primitive_cube_add(location=(s * sep, frente + 0.004, z + 0.03), rotation=(0, s * 0.12, 0))
        b = bpy.context.object
        b.scale = (0.017, 0.004, 0.0045)
        objs.append(b)
    bpy.context.view_layer.update()
    A = arm.matrix_world.copy()  # posição de repouso -> mundo (o boneco já está na âncora)
    for o in objs:
        o.data.materials.append(m)
        mw = A @ o.matrix_world
        o.parent, o.parent_type, o.parent_bone = arm, "BONE", "Head"
        o.matrix_parent_inverse = (arm.matrix_world @ hb.matrix_local @ Matrix.Translation((0, hb.length, 0))).inverted()
        o.matrix_basis = mw
    return objs
