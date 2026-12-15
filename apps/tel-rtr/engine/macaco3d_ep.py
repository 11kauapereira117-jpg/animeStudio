"""Episódio completo 3D (Blender/bpy, grátis) — "Se você quiser levantar um carro sozinho" (macaco hidráulico).

Reaproveita a narração e a linha do tempo do vídeo 2D (out/macaco/timeline.json + story/macaco.vozes.json):
cada plano começa e termina nas mesmas palavras, então efeitos e música do mix antigo continuam sincronizados.

Uso (na pasta apps/tel-rtr):
  python engine/macaco3d_ep.py --stills 30,200,400        # quadros de teste
  python engine/macaco3d_ep.py --check                    # checagens automáticas (pés, mãos, rodas)
  python engine/macaco3d_ep.py --render 1 2755            # PNGs em out/macaco3d_ep/png
  python engine/macaco3d_ep.py --save                     # salva o .blend
"""
import json
import math
import os
import sys

import bpy  # noqa: I001
import bmesh
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, "3d"))
import boneco3d  # noqa: E402
import cena_rua as CR  # noqa: E402
import carro_q as CQ  # noqa: E402
import toon  # noqa: E402

args = sys.argv[1:]
OUT = "out/macaco3d_ep"
RES = int(args[args.index("--res") + 1]) if "--res" in args else 720
SAMPLES = int(args[args.index("--samples") + 1]) if "--samples" in args else 16
FPS = 30

TL = json.load(open("out/macaco/timeline.json" if os.path.exists("out/macaco/timeline.json") else "story/macaco.timeline.json"))
VZ = {v["code"]: v for v in json.load(open("story/macaco.vozes.json"))}
ST = {v["code"]: v["start"] for v in TL["voices"]}
NF = TL["video"]["frames"]
DUR = TL["video"]["duration"]


def s(c):
    return ST[c]


def e(c):
    return ST[c] + VZ[c]["dur"]


def w(c, i):
    ws = VZ[c].get("words")
    n = len(VZ[c]["text"].split())
    i = min(i, n - 1)
    return ST[c] + (ws[i][0] if ws else i * VZ[c]["dur"] / n)


def F(t):
    return max(1, min(NF, int(round(t * FPS)) + 1))


def T(f):
    return (f - 1) / FPS


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def lin(t, a, b):
    return clamp((t - a) / (b - a)) if b != a else float(t >= a)


def ease(u):
    return u * u * (3 - 2 * u)


def lerp(a, b, u):
    return a + (b - a) * u


def lerpv(a, b, u):
    return tuple(lerp(x, y, u) for x, y in zip(a, b))


bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = FPS
sc.frame_start, sc.frame_end = 1, NF
bpy.context.preferences.edit.keyframe_new_interpolation_type = "CONSTANT"
MM = CR.M()


def key(obj, path, fn, f0=1, f1=NF, idx=-1):
    """Chave por quadro: valor = fn(t). Só grava quando muda (economiza)."""
    ult = None
    for f in range(f0, f1 + 1):
        v = fn(T(f))
        if v is None:
            continue
        vv = tuple(v) if isinstance(v, (tuple, list, Vector)) else v
        if vv != ult or f in (f0, f1):
            setattr(obj, path, v) if idx < 0 else getattr(obj, path).__setitem__(idx, v)
            obj.keyframe_insert(path, frame=f, index=idx)
            ult = vv


def visivel(objs, fn):
    """fn(t) -> bool; chaves de hide_render só nas trocas."""
    for o in objs:
        ult = None
        for f in range(1, NF + 1):
            v = not fn(T(f))
            if v != ult:
                o.hide_render = v
                o.keyframe_insert("hide_render", frame=f)
                ult = v


def descendentes(o):
    r = [o]
    for c in o.children:
        r += descendentes(c)
    return r


# ====================== tempos (mesmas palavras do 2D) ======================
m1 = w("N01", 6)
t1, tNem = w("N02", 6), w("N02", 11)
tAl, tLonge = w("N03", 9), w("N03", 13)
tDez, tRua = w("N04", 8), w("N04", 13)
tO = w("N05", 5)
tFino, tLargo, tCarro, tLig, tOleo6 = w("N06", 8), w("N06", 11), w("N06", 13), w("N06", 5), w("N06", 3)
tAp, tIg = w("N07", 6), w("N07", 12)
tA, tVinte, tF8 = w("N08", 4), w("N08", 6), w("N08", 11)
tCabo, tDez9, tDuz = w("N09", 2), w("N09", 8), w("N09", 12)
tArroz, tTon = w("N10", 6), w("N10", 16)
tF11, tG11 = w("N11", 6), w("N11", 11)
tBol, tVolta = w("N12", 4), w("N12", 14)
tCam, tAv, tLav = w("N14", 18), w("N14", 20), w("N14", 22)
tEst, tMur = w("N15", 7), w("N15", 12)
A = {c: s(c) - 0.05 for c in ST}
A["N01"] = 0.0
FIM = DUR

# ====================== cenário ======================
CUT_Y = -0.60  # plano do corte didático (cilindros cortados ao meio)
XB, XS = 0.45, 2.95  # cilindro largo (embaixo do carro) e fino
GIRO_HDRI = float(args[args.index("--giro") + 1]) if "--giro" in args else -133.0
_antes = set(bpy.data.objects)
chao, tampa = CR.cenario(buraco=(-0.15, 3.25, -6.1, -0.3, -1.3))
# rua de verdade: foto 360° (Poly Haven, CC0) no fundo; do cenário procedural só fica o chão (que só recebe
# sombra) e o buraco do corte com as paredes de terra
for o in set(bpy.data.objects) - _antes:
    nm = o.name.split(".")[0]
    if nm in ("chao", "tampa"):
        o.is_shadow_catcher = True
    elif nm not in ("terraF", "terraE", "terraD", "terraC", "crosta"):
        bpy.data.objects.remove(o)
_w = bpy.data.worlds.new("rua")
sc.world = _w
_w.use_nodes = True
_env = _w.node_tree.nodes.new("ShaderNodeTexEnvironment")
_hdr = os.path.join(AQUI, "3d/assets/ph/pretville_street_8k.hdr")
if not os.path.exists(_hdr):
    _hdr = os.path.join(AQUI, "3d/assets/ph/pretville_street_4k.hdr")
_env.image = bpy.data.images.load(_hdr)
_w.node_tree.links.new(_env.outputs["Color"], _w.node_tree.nodes["Background"].inputs["Color"])
_tc = _w.node_tree.nodes.new("ShaderNodeTexCoord")
_mp = _w.node_tree.nodes.new("ShaderNodeMapping")
_mp.inputs["Rotation"].default_value = (0, 0, math.radians(GIRO_HDRI))  # rua ensolarada atrás do carro
_w.node_tree.links.new(_tc.outputs["Generated"], _mp.inputs["Vector"])
_w.node_tree.links.new(_mp.outputs["Vector"], _env.inputs["Vector"])
car = CQ.carro("hatch", (0.34, 0.004, 0.003))
R_RODA = 0.263
BETA_MAX = -math.asin(0.14 / 2.47)  # traseira erguida pelo macaco (cubo traseiro sobe 14 cm)
SILL = CQ.fundo(car, 0.45)  # fundo da lataria em cima do macaco


def sill_z(beta, x=XB):
    """z do fundo da soleira no x dado com o carro girado beta em torno do eixo dianteiro (x=-1.23)."""
    dx = x + 1.23
    return dx * math.sin(-beta) + SILL * math.cos(beta)


# pneu traseiro do lado da rua murcha no começo (achata e desce em relação ao cubo; o cubo não se move)
pn = car["pneus"]["TE"]


def murcho(t):
    return ease(lin(t, 0.0, 1.2))


key(pn, "scale", lambda t: (1.0 + 0.1 * murcho(t), 1.0, 1.0 - 0.21 * murcho(t)), 1, F(1.4))
pn_base = pn.location.copy()
key(pn, "location", lambda t: (pn_base.x, pn_base.y, pn_base.z - 0.05 * murcho(t)), 1, F(1.4))

# ---------- props da alavanca ----------
mt_tij = CR.mat("tijolo", (0.55, 0.22, 0.12), 0.9, noise=20, bump=0.4)
tijolos = []
for k in range(5):
    tijolos.append(CR.caixa("tijolo", (XB + (0.01 if k % 2 else -0.01), -1.3, 0.03 + k * 0.06), (0.2, 0.1, 0.057), mt_tij, 0.006, rot=(0, 0, 0.04 * (k % 3))))
mt_cano = CR.mat("cano", (0.55, 0.56, 0.58), 0.35, 0.9, noise=20)
TIP = Vector((XB, -0.55, 0.18))
DIRC = Vector((0, -1, 0.2)).normalized()
bpy.ops.mesh.primitive_cylinder_add(radius=0.03, depth=1, location=(0, 0, 0.5), vertices=20)
cano = bpy.context.object
cano.name = "cano"
cano.data.materials.append(mt_cano)
for v in cano.data.vertices:
    v.co.z += 0.5  # origem na ponta
cano.location = TIP
cano.rotation_mode = "QUATERNION"
cano.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(DIRC)
L3 = 2.85 / abs(DIRC.y)  # ponta solta a y=-3.4
L10 = 8.65 / abs(DIRC.y)  # encosta no muro do outro lado
key(cano, "scale", lambda t: (1, 1, L3 * ease(lin(t, A["N03"], A["N03"] + 0.5)) + 0.01) if t < A["N04"] else
    (1 - ease(lin(t, tO - 0.2, tO + 0.2)),) * 2 + (lerp(L3, L10, ease(lin(t, A["N04"] + 0.3, tDez + 0.4))),), F(A["N03"]), F(A["N06"]))


def pos_cano(y):
    return TIP + DIRC * ((TIP.y - y) / abs(DIRC.y))


# gota de óleo (N05)
mt_oleo = CR.mat("oleo", (0.5, 0.26, 0.015), 0.06, coat=1.0, emis=((1.0, 0.55, 0.1), 0.0))
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.12, segments=32, ring_count=16)
gota = bpy.context.object
gota.name = "gota"
for v in gota.data.vertices:
    if v.co.z > 0:
        k = v.co.z / 0.12
        v.co.z *= 1 + 1.3 * k * k
        v.co.x *= 1 - 0.7 * k * k
        v.co.y *= 1 - 0.7 * k * k
bpy.ops.object.shade_smooth()
gota.data.materials.append(mt_oleo)
PG = pos_cano(-2.2)
gota.location = PG
key(gota, "scale", lambda t: (ease(lin(t, tO - 0.15, tO + 0.35)),) * 3, F(A["N05"]), F(A["N06"]))
key(gota, "rotation_euler", lambda t: (0, 0, 1.2 * (t - tO)), F(A["N05"]), F(A["N06"]))

# ---------- macaco em corte (N06–N12) ----------


def meio_cil(nome, r, h, loc, m, casca=0.0, rot=None, verts=48):
    """Cilindro cortado ao meio no plano y=CUT_Y (metade de trás). Origem na base; escala Z = altura."""
    me = bpy.data.meshes.new(nome)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=not casca, segments=verts, radius1=r, radius2=r, depth=1.0)
    for v in bm.verts:
        v.co.z += 0.5
    if rot is not None:  # cilindro deitado ao longo de X
        for v in bm.verts:
            v.co.x, v.co.z = v.co.z, v.co.x
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    res = bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, 0), plane_no=(0, -1, 0), clear_outer=True)
    if not casca:
        borda = [g for g in res["geom_cut"] if isinstance(g, bmesh.types.BMEdge)]
        bmesh.ops.holes_fill(bm, edges=borda)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(nome, me)
    sc.collection.objects.link(o)
    o.data.materials.append(m)
    for p in o.data.polygons:
        p.use_smooth = True
    if casca:
        so = o.modifiers.new("so", "SOLIDIFY")
        so.thickness, so.offset = casca, 1
    o.location = loc
    if rot is None:
        o.scale.z = h
    else:
        o.scale.x = h
    return o


def meia_esfera(nome, r, loc, m, casca=0.0):
    me = bpy.data.meshes.new(nome)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=r)
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, 0), plane_no=(0, -1, 0), clear_outer=True)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(nome, me)
    sc.collection.objects.link(o)
    o.data.materials.append(m)
    for p in o.data.polygons:
        p.use_smooth = True
    if casca:
        so = o.modifiers.new("so", "SOLIDIFY")
        so.thickness = casca
    o.location = loc
    return o


mt_aco = CR.mat("aco", (0.6, 0.62, 0.65), 0.3, 1.0)
mt_aco_corte = CR.mat("aco_corte", (0.85, 0.3, 0.08), 0.5, 0.3)  # face cortada pintada (desenho técnico)
mt_pistao = CR.mat("pistao", (0.35, 0.37, 0.4), 0.35, 1.0)
mt_amarelo = CR.mat("amarelo", (0.85, 0.55, 0.02), 0.35, coat=0.5)
mt_seta = CR.mat("seta", (1.0, 0.85, 0.1), 0.4, emis=((1.0, 0.8, 0.1), 2.0))
mt_cabo = CR.mat("cabo", (0.08, 0.08, 0.09), 0.4, 0.6, emis=((1.0, 0.8, 0.1), 0.0))

Z0 = -1.15  # fundo dos cilindros
corte = []
cil_g = meio_cil("cilLargo", 0.2, -Z0, (XB, CUT_Y, Z0), mt_aco, casca=0.02)
fundo_g = meio_cil("fundoLargo", 0.22, 0.04, (XB, CUT_Y, Z0 - 0.04), mt_aco)
cil_f = meio_cil("cilFino", 0.04, 0.35 - Z0, (XS, CUT_Y, Z0), mt_aco, casca=0.012)
fundo_f = meio_cil("fundoFino", 0.055, 0.04, (XS, CUT_Y, Z0 - 0.04), mt_aco)
ZP = Z0 + 0.1  # cano de ligação
tubo = meio_cil("tubo", 0.032, XS - XB, (XB, CUT_Y, ZP), mt_aco, casca=0.008, rot=True)
XV = XS - 0.3
valv = meia_esfera("valvula", 0.07, (XV, CUT_Y, ZP), mt_aco, casca=0.01)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.03, location=(XV + 0.035, CUT_Y - 0.01, ZP), segments=24, ring_count=12)
bola = bpy.context.object
bola.name = "bola"
bola.data.materials.append(CR.mat("bola", (0.75, 0.76, 0.78), 0.1, 1.0))
bpy.ops.object.shade_smooth()
sede = meio_cil("sede", 0.034, 0.02, (XV + 0.07, CUT_Y, ZP), mt_aco, casca=0.012, rot=True)
oleo_tubo = meio_cil("oleoTubo", 0.024, XS - XB, (XB, CUT_Y, ZP), mt_oleo, rot=True)
oleo_g = meio_cil("oleoLargo", 0.18, 1.0, (XB, CUT_Y, Z0), mt_oleo)
oleo_f = meio_cil("oleoFino", 0.028, 1.0, (XS, CUT_Y, Z0), mt_oleo)
pist_g = meio_cil("pistLargo", 0.179, 0.06, (XB, CUT_Y, 0), mt_pistao)
haste_g = meio_cil("hasteLargo", 0.05, 1.0, (XB, CUT_Y, 0), mt_aco)
sela_g = meio_cil("selaLargo", 0.08, 0.025, (XB, CUT_Y, 0), mt_pistao)
pist_f = meio_cil("pistFino", 0.0275, 0.05, (XS, CUT_Y, 0), mt_pistao)
haste_f = meio_cil("hasteFino", 0.012, 0.45, (XS, CUT_Y, 0), mt_aco)
tampa_f = CR.cilindro("tampaFino", (XS, CUT_Y, 0), 0.035, 0.03, mt_pistao)
for o in (oleo_g, oleo_f, oleo_tubo):  # óleo um pouco à frente do corte para aparecer
    o.location.y -= 0.001
corte += [cil_g, fundo_g, cil_f, fundo_f, tubo, valv, bola, sede, oleo_tubo, oleo_g, oleo_f, pist_g, haste_g, sela_g, pist_f, haste_f, tampa_f]

# cabo da bomba (alavanca): pivô em PIV, braço curto 0,1 até a haste do fino, braço longo 1,0
PIV = Vector((XS - 0.1, CUT_Y - 0.06, 0.55))
suporte = CR.caixa("suporte", (XS - 0.1, CUT_Y - 0.06, 0.45), (0.03, 0.03, 0.2), mt_aco)
bpy.ops.mesh.primitive_cylinder_add(radius=0.016, depth=1.0, vertices=16)
cabo = bpy.context.object
cabo.name = "cabo"
for v in cabo.data.vertices:  # deitado ao longo de +X a partir do pivô
    v.co.z += 0.5
    v.co.x, v.co.z = v.co.z, v.co.x
cabo.data.materials.append(mt_cabo)
cabo.location = PIV
cabo_bomba = CR.cilindro("manopla", (0, 0, 0), 0.026, 0.18, CR.mat("borracha", (0.6, 0.05, 0.03), 0.6), rot=(0, math.pi / 2, 0))
cabo_bomba.location = (0.91, 0, 0)
cabo_bomba.parent = cabo
corte += [suporte, cabo, cabo_bomba]


def ponto_cabo(theta, d):
    return PIV + Vector((d * math.cos(theta), 0, d * math.sin(theta)))


# setas (pressão igual / força)
def seta(nome, base, direcao, comp, larg=0.02):
    bpy.ops.mesh.primitive_cylinder_add(radius=larg, depth=comp * 0.7, location=(0, 0, comp * 0.35), vertices=16)
    a = bpy.context.object
    bpy.ops.mesh.primitive_cone_add(radius1=larg * 2.4, depth=comp * 0.3, location=(0, 0, comp * 0.85), vertices=16)
    c = bpy.context.object
    a.select_set(True)
    c.select_set(True)
    bpy.context.view_layer.objects.active = a
    bpy.ops.object.join()
    a.name = nome
    a.data.materials.append(mt_seta)
    a.location = base
    a.rotation_mode = "QUATERNION"
    a.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(Vector(direcao).normalized())
    a.scale = (0, 0, 0)
    return a


Y_S = CUT_Y - 0.03
setas7 = [seta("sDesce", (XS, Y_S, -0.25), (0, 0, -1), 0.3), seta("sTubo", (XS - 0.6, Y_S, ZP), (-1, 0, 0), 0.3),
          seta("sSobe", (XB, Y_S, -0.75), (0, 0, 1), 0.3), seta("sLadoE", (XB - 0.02, Y_S, -0.55), (-1, 0, 0), 0.3), seta("sLadoD", (XB + 0.02, Y_S, -0.55), (1, 0, 0), 0.3)]
seta_forca = seta("sForca", (XB, Y_S - 0.2, 0.3), (0, 0, 1), 1.0, 0.06)
seta_fluxo = seta("sFluxo", (XV + 0.14, Y_S, ZP), (-1, 0, 0), 0.22, 0.012)
corte += setas7 + [seta_forca, seta_fluxo]

# régua (N11)
mt_regua = CR.mat("regua", (0.95, 0.85, 0.3), 0.5)
reguas = []
for x0, h, n in ((XS + 0.12, 0.42, 20), (XB + 0.3, 0.42, 20)):
    rg = CR.caixa("regua", (x0, CUT_Y - 0.08, 0.1 + h / 2 - 0.25), (0.05, 0.01, h), mt_regua)
    reguas.append(rg)
    for k in range(n + 1):
        reguas.append(CR.caixa("marca", (x0 - 0.012, CUT_Y - 0.086, 0.1 - 0.25 + k * h / n), (0.025 if k % 5 else 0.04, 0.004, 0.004), MM["preto"]))
corte += reguas

# saco de arroz (N10)
mt_saco = CR.mat("saco", (0.9, 0.88, 0.8), 0.8, noise=30, bump=0.3)
saco = CR.caixa("saco", (0, 0, -0.2), (0.22, 0.1, 0.3), mt_saco, 0.04)
bpy.ops.object.text_add(location=(0, -0.052, -0.17), rotation=(math.pi / 2, 0, 0))
rot_saco = bpy.context.object
rot_saco.data.body = "ARROZ\n5 kg"
rot_saco.data.size, rot_saco.data.align_x, rot_saco.data.align_y = 0.055, "CENTER", "CENTER"
rot_saco.data.materials.append(CR.mat("vermelho", (0.7, 0.04, 0.03), 0.5))
corda = CR.cilindro("corda", (0, 0, -0.03), 0.006, 0.06, CR.mat("corda", (0.5, 0.4, 0.25), 0.9))
pai_saco = CR.vazio("pai_saco")
for o in (saco, rot_saco, corda):
    o.parent = pai_saco
corte += [saco, rot_saco, corda]

# ---------- macaco de garrafa real (N13–N15) ----------
JX, JY = XB, -0.62
jack = [CR.cilindro("jBase", (JX, JY, 0.015), 0.11, 0.03, mt_amarelo), CR.cilindro("jCorpo", (JX, JY, 0.12), 0.075, 0.2, mt_amarelo),
        CR.cilindro("jTopo", (JX, JY, 0.225), 0.06, 0.012, mt_aco)]
jram = CR.cilindro("jRam", (JX, JY, 0.23), 0.045, 1.0, mt_aco)
for v in jram.data.vertices:
    v.co.z += 0.5
jsela = CR.cilindro("jSela", (0, 0, 0), 0.055, 0.025, mt_pistao)
jsock = CR.caixa("jSoquete", (JX, JY - 0.09, 0.09), (0.04, 0.06, 0.04), mt_aco)
JPIV = Vector((JX, JY - 0.12, 0.09))
bpy.ops.mesh.primitive_cylinder_add(radius=0.013, depth=0.85, location=(0, 0, 0.425), vertices=16)
jcabo = bpy.context.object
jcabo.name = "jCabo"
bpy.ops.object.transform_apply(location=True)
jcabo.data.materials.append(MM["preto"])
jcabo.location = JPIV
jack += [jram, jsela, jsock, jcabo]
JL = 0.85


def jack_fim(theta):  # cabo sai para -Y (para você) e sobe theta
    return JPIV + Vector((0, -JL * math.cos(theta), JL * math.sin(theta)))


# ---------- o outro carro (azul, N04) e os lugares da escalada (N14) ----------
azul = CQ.carro("azul", (0.03, 0.12, 0.38), loc=(30, -3.9, 0), modelo="NormalCar2")
# pátio do caminhão
X_CAM = 200.0
mt_conc = CR.mat("concreto", (0.5, 0.49, 0.46), 0.85, noise=4, bump=0.2)
mt_galpao = CR.mat_tijolo("galpao", (0.6, 0.62, 0.64), (0.55, 0.57, 0.6), (0.4, 0.4, 0.42), 0.08, 4.0, 0.6, 0.5)
lugar_cam = [CR.caixa("patio", (X_CAM, 0, -0.05), (80, 80, 0.1), mt_conc), CR.caixa("galpao", (X_CAM, 14, 5), (50, 1, 10), mt_galpao)]
cam_raiz = CR.vazio("caminhao", (X_CAM, 0, 0))
pc_cam = []
mt_cab = CR.mat("cabine", (0.85, 0.85, 0.85), 0.35, 0.1, coat=0.8)
mt_bau = CR.mat("bau", (0.15, 0.3, 0.6), 0.5)
pc_cam += [CR.caixa("cab", (X_CAM - 3.6, 0, 2.0), (1.9, 2.4, 2.4), mt_cab, 0.12), CR.caixa("pbrisa", (X_CAM - 4.56, 0, 2.5), (0.04, 2.1, 0.9), MM["vidro"], 0.03),
           CR.caixa("bau", (X_CAM + 0.8, 0, 2.4), (6.4, 2.5, 2.9), mt_bau, 0.05), CR.caixa("chassi", (X_CAM - 0.8, 0, 0.75), (8.4, 1.4, 0.3), MM["preto"])]
for x in (-3.6, 1.2, 2.6):
    for sd in (-1, 1):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.33, minor_radius=0.17, location=(X_CAM + x, sd * 1.05, 0.5), rotation=(math.pi / 2, 0, 0), major_segments=40, minor_segments=14)
        o = bpy.context.object
        o.scale.z = 1.4
        o.data.materials.append(MM["pneu"])
        pc_cam.append(o)
        pc_cam.append(CR.cilindro("cubo", (X_CAM + x, sd * 1.22, 0.5), 0.26, 0.06, MM["calota"], rot=(math.pi / 2, 0, 0)))
for o in pc_cam:
    CR.prender(o, cam_raiz)
ram_cam = CR.cilindro("ramCam", (X_CAM - 0.8, 0, 0), 0.35, 1.0, mt_aco)
for v in ram_cam.data.vertices:
    v.co.z += 0.5
lugar_cam += pc_cam + [ram_cam, CR.cilindro("baseCam", (X_CAM - 0.8, 0, 0.05), 0.6, 0.1, mt_amarelo)]
# aeroporto
X_AV = -200.0
lugar_av = [CR.caixa("pista", (X_AV, 0, -0.05), (160, 160, 0.1), mt_conc)]
for i in range(-6, 7):
    lugar_av.append(CR.caixa("faixaP", (X_AV + i * 8, -14, 0.002), (4, 0.4, 0.005), CR.mat("faixaAm", (0.9, 0.7, 0.05), 0.6)))
av_raiz = CR.vazio("aviao", (X_AV, 0, 0))
mt_av = CR.mat("aviao", (0.92, 0.93, 0.95), 0.3, 0.2, coat=0.8)
pc_av = []
pc_av.append(CR.cilindro("fuselagem", (X_AV, 0, 4.0), 1.8, 26, mt_av, rot=(0, math.pi / 2, 0), verts=48))
bpy.ops.mesh.primitive_uv_sphere_add(radius=1.8, location=(X_AV - 13, 0, 4.0), segments=48, ring_count=24)
nariz = bpy.context.object
nariz.scale.x = 1.7
nariz.data.materials.append(mt_av)
bpy.ops.object.shade_smooth()
pc_av.append(nariz)
bpy.ops.mesh.primitive_cone_add(radius1=1.8, radius2=0.35, depth=7, location=(X_AV + 16.5, 0, 4.5), rotation=(0, math.pi / 2, 0), vertices=48)
cauda = bpy.context.object
cauda.data.materials.append(mt_av)
bpy.ops.object.shade_smooth()
pc_av += [cauda, CR.caixa("asa", (X_AV + 1, 0, 3.0), (5, 30, 0.35), mt_av, 0.12), CR.caixa("estab", (X_AV + 17.5, 0, 5.2), (2.4, 9, 0.2), mt_av, 0.08),
          CR.caixa("deriva", (X_AV + 17.5, 0, 7.4), (3.4, 0.25, 4.6), CR.mat("derivaAz", (0.05, 0.2, 0.55), 0.4), 0.08, rot=(0, -0.35, 0)),
          CR.caixa("cabineAv", (X_AV - 14.8, 0, 4.9), (1.2, 2.2, 0.6), MM["vidro"], 0.15)]
for sd in (-1, 1):
    pc_av.append(CR.cilindro("motor", (X_AV - 0.5, sd * 6.5, 2.2), 0.9, 3.6, CR.mat("motor", (0.75, 0.76, 0.8), 0.3, 0.6), rot=(0, math.pi / 2, 0)))
for k in range(16):
    for sd in (-1, 1):
        pc_av.append(CR.caixa("janelaAv", (X_AV - 9.5 + k * 1.3, sd * 1.79, 4.6), (0.35, 0.04, 0.45), MM["vidro"], 0.1))
pc_av.append(CR.caixa("faixaAv", (X_AV + 0.5, 0, 3.9), (26, 3.62, 0.25), CR.mat("derivaAz2", (0.05, 0.2, 0.55), 0.4)))
for o in pc_av:
    CR.prender(o, av_raiz)
rams_av = []
for x in (-9.0, 1.5):
    r = CR.cilindro("ramAv", (X_AV + x, 0, 0), 0.5, 1.0, mt_aco)
    for v in r.data.vertices:
        v.co.z += 0.5
    rams_av.append(r)
    lugar_av.append(CR.cilindro("baseAv", (X_AV + x, 0, 0.1), 0.9, 0.2, mt_amarelo))
lugar_av += pc_av + rams_av
# lava-jato (interior)
LY = 60.0
mt_piso = CR.mat_tijolo("pisoLJ", (0.55, 0.56, 0.58), (0.5, 0.51, 0.53), (0.35, 0.35, 0.36), 0.6, 0.6, 0.4, 0.2)
mt_azul = CR.mat_tijolo("azulejo", (0.75, 0.85, 0.92), (0.72, 0.82, 0.9), (0.85, 0.85, 0.85), 0.15, 0.15, 0.15, 0.1)
mt_poste_el = CR.mat("posteElev", (0.1, 0.25, 0.65), 0.4)
lugar_lj = [CR.caixa("pisoLJ", (0, LY, -0.05), (14, 12, 0.1), mt_piso), CR.caixa("paredeF", (0, LY + 5, 2.5), (14, 0.2, 5), mt_azul),
            CR.caixa("paredeE", (-6.5, LY, 2.5), (0.2, 12, 5), mt_azul), CR.caixa("paredeD", (6.5, LY, 2.5), (0.2, 12, 5), mt_azul),
            CR.caixa("tetoLJ", (0, LY, 5.05), (14, 12, 0.1), MM["moldura"]), CR.caixa("ralo", (0, LY - 1, 0.002), (6, 0.2, 0.005), MM["preto"])]
bpy.ops.object.text_add(location=(0, LY + 4.88, 3.8), rotation=(math.pi / 2, 0, 0))
tx = bpy.context.object
tx.data.body, tx.data.size, tx.data.align_x = "LAVA-JATO", 0.7, "CENTER"
tx.data.extrude = 0.02
tx.data.materials.append(CR.mat("azulLJ", (0.02, 0.15, 0.6), 0.4))
lugar_lj.append(tx)
for x in (-1.9, 1.9):
    lugar_lj.append(CR.caixa("colElev", (x, LY, 1.6), (0.3, 0.3, 3.2), mt_poste_el, 0.03))
for k in range(3):
    lugar_lj.append(CR.cilindro("balde", (-4.5 + k * 0.5, LY + 4.3, 0.18), 0.15, 0.35, CR.mat("baldeA", (0.1, 0.35, 0.8), 0.5)))
bpy.ops.mesh.primitive_torus_add(major_radius=0.35, minor_radius=0.05, location=(4.8, LY + 4.85, 1.5), rotation=(math.pi / 2, 0, 0))
mang = bpy.context.object
mang.data.materials.append(CR.mat("mangueira", (0.8, 0.6, 0.05), 0.5))
lugar_lj.append(mang)
bpy.ops.object.light_add(type="AREA", location=(0, LY, 4.9))
luz_lj = bpy.context.object
luz_lj.data.energy, luz_lj.data.size = 900, 6
prata = CQ.carro("prata", (0.45, 0.46, 0.48), loc=(0, LY, 0))
bracos = [CR.caixa("braco", (x, LY + y, 0.18), (0.9, 0.1, 0.06), mt_poste_el) for x in (-1.5, 1.5) for y in (-0.5, 0.5)]
pai_elev = CR.vazio("elev", (0, LY, 0))
for o in bracos:
    CR.prender(o, pai_elev)
lugar_lj += [luz_lj] + bracos
prata["raiz"].parent = pai_elev
prata["raiz"].location = (0, 0, 0)
for o in descendentes(prata["raiz"]):
    lugar_lj.append(o)

# ====================== personagem ======================
ANCORAS = []  # (t, loc, rot_graus)
TRILHA = []  # (t, acao, a0, vel, blend)


def ancora(t, loc, rot):
    ANCORAS.append((t, loc, rot))


def clip(t, nome, a0=0, vel=1.0, blend=8):
    TRILHA.append((F(t), nome, a0, vel, blend))


def rumo(dx, dy):  # rotação Z para o boneco (frente em -Y) olhar na direção (dx, dy)
    return math.degrees(math.atan2(dy, dx)) + 90


# N01
ancora(0, (0.1, -1.8, 0), rumo(1.0, 1.0))
clip(0, "Idle_Loop", blend=0)
clip(0.3, "Hit_Chest", vel=0.8, blend=3)
clip(0.85, "Idle_Loop", blend=8)
# N02: agachado, as duas mãos embaixo do para-choque traseiro
ancora(A["N02"], (2.34, -0.03, 0), rumo(-1, 0))
clip(A["N02"], "Crouch_Idle_Loop", blend=0)
# "Nem mexe": cai sentado para trás
ancora(tNem - 0.05, (2.68, -0.05, 0), rumo(-1, 0))
clip(tNem - 0.05, "Death01", a0=4, vel=1.5, blend=0)
# N03/N04: empurra a ponta do cano
ancora(A["N03"], (XB + 0.02, -3.62, 0), rumo(0, 1))
clip(A["N03"], "Push_Loop", blend=0)
clip(tRua, "Hit_Chest", vel=0.8, blend=3)
clip(tRua + 0.5, "Idle_Loop", blend=8)
# N06–N09: ao lado do corte
ancora(A["N06"], (3.62, -0.95, 0), rumo(-1, 0.2))
clip(A["N06"], "Idle_Loop", blend=0)
ancora(A["N07"], (3.4, -0.82, 0), rumo(-1, 0.15))
clip(A["N07"], "Crouch_Idle_Loop", blend=0)
clip(A["N08"], "Idle_Loop", blend=10)
ancora(A["N09"], (3.98, -0.8, 0), rumo(-1, 0.15))
clip(A["N09"], "Crouch_Idle_Loop", blend=0)
# N13: agachado bombeando
ancora(A["N13"], (JX + 0.06, -1.64, 0), rumo(0, 1))
clip(A["N13"], "Crouch_Idle_Loop", blend=0)
# N14: de pé, orgulhoso, olhando o carro erguido
ancora(A["N14"], (2.45, -1.75, 0), rumo(-0.8, 1))
clip(A["N14"], "Idle_Loop", blend=0)
# N15: segura o pneu (furado e depois o estepe) na frente do peito
ancora(A["N15"], (1.75, -2.05, 0), rumo(0.15, -1))
clip(A["N15"], "Idle_Loop", blend=0)
clip(tMur + 0.95, "Hit_Head", vel=0.8, blend=4)
clip(tMur + 1.5, "Death01", a0=4, vel=1.3, blend=6)

arm = boneco3d.add_boneco(TRILHA, loc=ANCORAS[0][1], rot_z=math.radians(ANCORAS[0][2]), camisa=(0.17, 0.3, 0.5), calca=(0.025, 0.03, 0.05),
                          tenis=(0.75, 0.75, 0.75), manequim=True)
anc = arm.parent
toon.toon(arm)  # visual desenho 3D: contorno, cor chapada, cabeça quadrada, camisa de time
olhos = []
boneco = [o for o in descendentes(anc) if o.type == "MESH"]
anc.rotation_mode = "XYZ"
for t, loc, rot in ANCORAS:
    anc.location = loc
    anc.rotation_euler = (0, 0, math.radians(rot))
    anc.keyframe_insert("location", frame=F(t))
    anc.keyframe_insert("rotation_euler", frame=F(t))

# mãos por IK (encostam nos objetos)
alvo = {lado: CR.vazio("alvo_" + lado) for lado in ("r", "l")}
ik = {}
for lado in ("r", "l"):
    c = arm.pose.bones["lowerarm_" + lado].constraints.new("IK")
    c.target, c.chain_count = alvo[lado], 2
    ik[lado] = c

# ====================== animação de cada plano ======================


def theta_bomba(t, t0, t1, prim):
    """Ângulo do cabo: embaixo nos instantes prim + k*1.25 (mesmo tempo do som 'bomba')."""
    if t < t0 or t > t1:
        return None
    fase = ((t - prim) / 1.25) % 1.0
    c = 0.5 + 0.5 * math.cos(2 * math.pi * fase)  # 1 = embaixo
    return c


def bombadas(t, t0, prim):
    """Quantas descidas já aconteceram (contínuo), para o carro subir em degraus."""
    if t < prim - 0.35:
        return 0.0
    k = (t - (prim - 0.35)) / 1.25
    n = math.floor(k)
    u = clamp((k - n) / 0.28)  # sobe só durante a descida
    return n + ease(u)


PRIM13 = A["N13"] + 0.25
N_BOMB = max(1, int((A["N14"] - PRIM13) / 1.25) + 1)


def beta(t):
    """Inclinação do carro: parado até N10; sobe um tiquinho no N10; em degraus no N13; fica erguido depois."""
    if t < A["N10"]:
        return 0.0
    if t < A["N11"]:
        return -0.004 * ease(lin(t, tArroz, tArroz + 1.0))
    if t < A["N13"]:
        return -0.004
    if t < A["N14"]:
        return lerp(-0.004, BETA_MAX, bombadas(t, A["N13"], PRIM13) / N_BOMB)
    return BETA_MAX


key(car["piv"], "rotation_euler", lambda t: (0, beta(t), 0))

# --- macaco em corte: pistões e óleo seguem o cabo ---
TH_CIMA, TH_BAIXO = math.radians(25), math.radians(-5)
HASTE_F = 0.45


def estado_corte(t):
    """Devolve (z do topo do pistão fino, theta do cabo ou None, z do pistão largo)."""
    zf_rep = 0.12  # topo do pistão fino em repouso
    th = None
    zf = zf_rep
    if A["N07"] <= t < A["N09"]:
        zf = zf_rep - 0.05 * ease(lin(t, tAp - 0.15, tAp + 0.25))
    elif A["N09"] <= t < A["N11"]:
        th = TH_CIMA if t < tArroz else lerp(TH_CIMA, TH_BAIXO, ease(lin(t, tArroz, tArroz + 0.8)))
    elif A["N11"] <= t < A["N12"]:  # demonstração da régua: o fino desce 40 cm, o largo sobe 2
        zf = zf_rep - 0.4 * ease(lin(t, tF11 - 0.6, tF11 + 0.6))
    elif A["N12"] <= t < A["N13"]:
        c = theta_bomba(t, A["N12"], A["N13"], A["N12"] + 0.3)
        th = lerp(TH_CIMA, TH_BAIXO, c)
    if th is not None:
        zf = ponto_cabo(th, 0.1).z - HASTE_F
    zl = sill_z(beta(t)) - 0.27  # topo do pistão largo: a haste vai até a soleira
    if A["N11"] <= t < A["N12"]:
        zl += 0.02 * ease(lin(t, tF11 - 0.6, tF11 + 0.6))
    return zf, th, zl


def anim_corte():
    f0, f1 = F(A["N06"]), F(A["N13"])
    key(pist_f, "location", lambda t: (XS, CUT_Y, estado_corte(t)[0] - 0.05), f0, f1)
    key(haste_f, "location", lambda t: (XS, CUT_Y, estado_corte(t)[0]), f0, f1)
    key(tampa_f, "location", lambda t: (XS, CUT_Y, estado_corte(t)[0] + HASTE_F), f0, f1)
    key(oleo_f, "scale", lambda t: (1, 1, max(0.01, (estado_corte(t)[0] - 0.05 - Z0) * ease(lin(t, tOleo6, tOleo6 + 0.5)))), f0, f1)
    key(pist_g, "location", lambda t: (XB, CUT_Y, estado_corte(t)[2] - 0.06), f0, f1)
    key(haste_g, "location", lambda t: (XB, CUT_Y, estado_corte(t)[2]), f0, f1)
    key(haste_g, "scale", lambda t: (1, 1, sill_z(beta(t)) - 0.025 - estado_corte(t)[2]), f0, f1)
    key(sela_g, "location", lambda t: (XB, CUT_Y, sill_z(beta(t)) - 0.025), f0, f1)
    key(oleo_g, "scale", lambda t: (1, 1, max(0.01, (estado_corte(t)[2] - 0.06 - Z0) * ease(lin(t, tOleo6, tOleo6 + 0.5)))), f0, f1)
    key(oleo_tubo, "scale", lambda t: (max(0.01, (XS - XB) * ease(lin(t, tLig - 0.2, tLig + 0.5))), 1, 1), f0, f1)
    key(tubo, "scale", lambda t: (max(0.01, (XS - XB) * ease(lin(t, tLig - 0.3, tLig + 0.3))), 1, 1), f0, f1)
    # peças aparecem na ordem da fala
    key(cil_f, "scale", lambda t: (1, 1, max(0.01, (0.35 - Z0) * ease(lin(t, A["N06"] + 0.1, A["N06"] + 0.6)))), f0, f1)
    key(cil_g, "scale", lambda t: (1, 1, max(0.01, -Z0 * ease(lin(t, A["N06"] + 0.1, A["N06"] + 0.6)))), f0, f1)
    key(cabo, "rotation_euler", lambda t: (0, -(estado_corte(t)[1] or TH_CIMA), 0), f0, f1)
    # brilho do óleo = pressão
    def brilho(t):
        if A["N07"] <= t < A["N08"]:
            return 3.0 * ease(lin(t, tAp - 0.1, tAp + 0.3))
        if A["N10"] <= t < A["N11"]:
            return 2.0 * ease(lin(t, tArroz, tArroz + 0.6))
        if A["N12"] <= t < A["N13"]:
            c = theta_bomba(t, A["N12"], A["N13"], A["N12"] + 0.3)
            return 1.5 * c
        return 0.0
    base = lambda t: 0.6 if corte_on(t) else 0.0  # noqa: E731  óleo sempre visível no corte
    em = mt_oleo.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
    for f in range(f0, f1 + 1):
        v = round(base(T(f)) + brilho(T(f)), 3)
        em.default_value = v
        em.keyframe_insert("default_value", frame=f)
    em.default_value = 0.0
    em.keyframe_insert("default_value", frame=f1 + 1)
    emc = mt_cabo.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
    for f in (f0, F(tCabo - 0.1), F(tCabo + 0.2), F(A["N10"]), F(A["N10"]) + 1):
        tt = T(f)
        emc.default_value = 4.0 if tCabo <= tt < A["N10"] else 0.0
        emc.keyframe_insert("default_value", frame=f)
    for o in setas7:
        key(o, "scale", lambda t: (ease(lin(t, tIg - 0.2, tIg + 0.2)) if A["N07"] <= t < A["N08"] else 0,) * 3, f0, f1)
    key(seta_forca, "scale", lambda t: (ease(lin(t, tF8 - 0.2, tF8 + 0.3)) if A["N08"] <= t < A["N09"] else 0,) * 3, f0, f1)

    def fluxo(t):
        if A["N12"] <= t < A["N13"]:
            fase = ((t - (A["N12"] + 0.3)) / 1.25) % 1.0
            return fase > 0.55 or fase < 0.02  # descendo
        return False
    key(seta_fluxo, "scale", lambda t: (1, 1, 1) if fluxo(t) else (0, 0, 0), f0, f1)
    key(bola, "location", lambda t: (XV + (-0.01 if fluxo(t) else 0.035), CUT_Y - 0.01, ZP + (0.012 if fluxo(t) else 0)), f0, f1)
    for o in reguas:
        base = o.location.copy()
        key(o, "scale", lambda t: (1, 1, 1) if A["N11"] <= t < A["N12"] else (0, 0, 0), f0, f1)
    # saco de arroz cai e pendura na ponta do cabo
    def pos_saco(t):
        th = estado_corte(t)[1] or TH_CIMA
        p = ponto_cabo(th, 0.95)
        queda = 1.0 - ease(lin(t, tArroz - 0.35, tArroz))
        return (p.x, p.y, p.z + 0.9 * queda)
    key(pai_saco, "location", pos_saco, f0, f1)
    key(pai_saco, "scale", lambda t: (1, 1, 1) if A["N10"] <= t < A["N11"] and t > tArroz - 0.35 else (0, 0, 0), f0, f1)


corte_on = lambda t: A["N06"] <= t < A["N13"]  # noqa: E731
anim_corte()

# macaco real: haste até a soleira; cabo bombeando (N13)


def th_jack(t):
    if A["N13"] <= t < A["N14"]:
        c = theta_bomba(t, A["N13"], A["N14"], PRIM13)
        return lerp(math.radians(32), math.radians(6), c)
    return math.radians(32)


f13 = F(A["N13"])
key(jram, "scale", lambda t: (1, 1, max(0.01, sill_z(beta(t)) - 0.025 - 0.23)), f13, NF)
key(jsela, "location", lambda t: (JX, JY, sill_z(beta(t)) - 0.0125), f13, NF)
key(jcabo, "rotation_euler", lambda t: (math.pi / 2 - th_jack(t), 0, 0), f13, NF)

# ---------- outro carro chega e buzina (N04): rodas giram pela distância ----------
X_AZ0, X_AZ1 = 26.0, 4.3


def x_azul(t):
    return lerp(X_AZ0, X_AZ1, 1 - (1 - lin(t, tDez - 0.4, tRua)) ** 2)


key(azul["raiz"], "location", lambda t: (x_azul(t), -3.9, 0), F(A["N04"]), F(A["N05"]))
for rd in azul["rodas"].values():
    key(rd, "rotation_euler", lambda t: (0, (x_azul(t) - X_AZ0) / R_RODA, 0), F(A["N04"]), F(A["N05"]))

# ---------- escalada (N14) ----------
key(cam_raiz, "location", lambda t: (X_CAM, 0, 1.6 * ease(lin(t, tCam, tAv))), F(A["N14"]), NF)
key(ram_cam, "scale", lambda t: (1, 1, 0.6 + 1.6 * ease(lin(t, tCam, tAv))), F(A["N14"]), NF)
key(av_raiz, "location", lambda t: (X_AV, 0, 2.2 * ease(lin(t, tAv, tLav))), F(A["N14"]), NF)
for r in rams_av:
    key(r, "scale", lambda t: (1, 1, 1.9 + 2.2 * ease(lin(t, tAv, tLav))), F(A["N14"]), NF)
key(pai_elev, "location", lambda t: (0, LY, 1.5 * ease(lin(t, tLav, A["N15"]))), F(A["N14"]), NF)

# ---------- N15: tira o pneu furado, pega o estepe, o estepe murcha ----------
roda_te = car["rodas"]["TE"]
mt_estepe_aro = CR.mat("aroEstepe", (0.25, 0.26, 0.28), 0.4, 0.8)


def pneu_solto(nome, aro_mt):
    raiz = CR.vazio(nome)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.205, minor_radius=0.1, rotation=(math.pi / 2, 0, 0), major_segments=48, minor_segments=18)
    p = bpy.context.object
    p.scale = (1, 1, 1.45)
    p.data.materials.append(MM["pneu"])
    bpy.ops.object.shade_smooth()
    a = CR.cilindro(nome + "_aro", (0, 0, 0), 0.17, 0.12, aro_mt, rot=(math.pi / 2, 0, 0))
    p.parent = raiz
    a.parent = raiz
    return raiz, p


furado, furado_p = pneu_solto("furado", MM["calota"])
estepe, estepe_p = pneu_solto("estepe", mt_estepe_aro)
MAO = Vector((1.75, -2.4, 1.0))  # centro do pneu segurado na frente do peito
f15 = F(A["N15"])
key(furado, "location", lambda t: tuple(MAO) if t < tEst - 0.05 else (2.75, -1.75, 0.145), f15, NF)
key(furado, "rotation_euler", lambda t: (0, 0, 0) if t < tEst - 0.05 else (math.pi / 2, 0, 0.3), f15, NF)
furado_p.scale = (1.1, 0.79, 1.45)
T_SOLTA = tMur + 0.95


def pos_estepe(t):
    if t < T_SOLTA:
        return tuple(MAO)
    u = ease(lin(t, T_SOLTA, T_SOLTA + 0.35))
    return (MAO.x, MAO.y - 0.15 * u, lerp(MAO.z, 0.25, u * u))


key(estepe, "location", pos_estepe, f15, NF)
key(estepe, "rotation_euler", lambda t: (0.5 * ease(lin(t, T_SOLTA, T_SOLTA + 0.35)), 0, 0), f15, NF)
key(estepe_p, "scale", lambda t: (1 + 0.1 * ease(lin(t, tMur, tMur + 0.8)), 1 - 0.2 * ease(lin(t, tMur, tMur + 0.8)), 1.45), f15, NF)

# ====================== visibilidade ======================
corte_on = lambda t: A["N06"] <= t < A["N13"]  # noqa: E731
INICIO = {o: tLig - 0.3 for o in (tubo, valv, bola, sede, oleo_tubo)}
INICIO.update({o: tCabo - 0.1 for o in (suporte, cabo, cabo_bomba)})
for o in corte:
    if o in (cabo, cabo_bomba, suporte):
        continue
    t_ini = INICIO.get(o, A["N06"])
    visivel([o], lambda t, t_ini=t_ini: corte_on(t) and t >= t_ini)
visivel([tampa], lambda t: not corte_on(t))
visivel([cano], lambda t: A["N03"] <= t < A["N06"])
visivel(tijolos, lambda t: A["N03"] <= t < A["N06"])
visivel([gota], lambda t: A["N05"] <= t < A["N06"])
visivel(jack, lambda t: t >= A["N13"])
visivel(descendentes(azul["raiz"]), lambda t: A["N04"] <= t < A["N05"])
visivel(lugar_cam, lambda t: tCam - 0.2 <= t < tAv)
visivel(lugar_av, lambda t: tAv - 0.2 <= t < tLav)
visivel(list(set(lugar_lj + descendentes(pai_elev))), lambda t: tLav - 0.2 <= t < A["N15"])
visivel([furado] + list(furado.children), lambda t: t >= A["N15"])
visivel([estepe] + list(estepe.children), lambda t: t >= tEst - 0.05)
visivel([o for o in descendentes(roda_te)], lambda t: t < A["N15"])
visivel(list(set(boneco + olhos)), lambda t: not (A["N10"] <= t < A["N13"]) and not (tCam - 0.1 <= t < A["N15"]))
visivel([cabo, cabo_bomba, suporte], lambda t: A["N09"] <= t < A["N11"] or A["N12"] <= t < A["N13"])

# ====================== mãos (IK) ======================


def maos(t):
    """Devolve ((alvo_r, inf_r), (alvo_l, inf_l)); alvo = punho (a mão passa ~8 cm)."""
    nada = ((None, 0.0), (None, 0.0))
    if A["N02"] <= t < tNem - 0.05:
        return (((2.03, 0.3, 0.45), 1.0), ((2.03, -0.3, 0.45), 1.0))
    if A["N03"] <= t < tRua:
        p = pos_cano(-3.3)
        k = ease(lin(t, A["N03"], A["N03"] + 0.4))
        return ((tuple(p + Vector((0.09, 0.08, 0.06))), k), (tuple(p + Vector((-0.09, 0.08, 0.06))), k))
    if A["N07"] <= t < A["N08"]:
        zf = estado_corte(t)[0]
        return (((XS + 0.04, CUT_Y - 0.06, zf + HASTE_F + 0.07), ease(lin(t, A["N07"], A["N07"] + 0.4))), (None, 0.0))
    if A["N09"] <= t < A["N10"]:
        p = ponto_cabo(estado_corte(t)[1] or TH_CIMA, 0.88)
        return (((p.x, p.y - 0.05, p.z + 0.06), 1.0), (None, 0.0))
    if A["N13"] <= t < A["N14"]:
        p = jack_fim(th_jack(t))
        return (((p.x + 0.06, p.y + 0.02, p.z + 0.06), 1.0), (None, 0.0))
    if A["N15"] <= t < T_SOLTA:
        return (((MAO.x - 0.27, MAO.y + 0.03, MAO.z + 0.02), 1.0), ((MAO.x + 0.27, MAO.y + 0.03, MAO.z + 0.02), 1.0))
    return nada


for lado, i in (("r", 0), ("l", 1)):
    ult = None
    for f in range(1, NF + 1):
        p, inf = maos(T(f))[i]
        if p is not None:
            alvo[lado].location = p
            alvo[lado].keyframe_insert("location", frame=f)
        if inf != ult:
            ik[lado].influence = inf
            arm.keyframe_insert(f'pose.bones["lowerarm_{lado}"].constraints["IK"].influence', frame=f)
            ult = inf

# ====================== câmera ======================
bpy.ops.object.camera_add()
cam = bpy.context.object
sc.camera = cam
cam.data.sensor_fit = "VERTICAL"
cam.data.sensor_height = 36
alvo_cam = CR.vazio("alvo_cam")
tr = cam.constraints.new("TRACK_TO")
tr.target, tr.track_axis, tr.up_axis = alvo_cam, "TRACK_NEGATIVE_Z", "UP_Y"
PLANOS = []  # (a, b, pos0, alvo0, pos1, alvo1, lente)


def plano(a, b, p0, a0, p1=None, a1=None, lente=24):
    PLANOS.append((a, b, p0, a0, p1 or p0, a1 or a0, lente))


plano(0, m1, (5.3, -5.4, 1.7), (0.9, -0.2, 0.55), (4.4, -4.5, 1.45), (1.0, -0.3, 0.5), 24)
plano(m1, A["N02"], (2.05, -2.1, 0.42), (1.24, -0.72, 0.22), (1.95, -1.95, 0.4), (1.24, -0.72, 0.22), 30)
plano(A["N02"], tNem - 0.05, (4.6, -2.9, 1.2), (2.15, -0.1, 0.55), (4.3, -2.6, 1.1), (2.2, -0.1, 0.55), 26)
plano(tNem - 0.05, A["N03"], (3.9, -2.4, 0.75), (2.9, 0.0, 0.45), (3.8, -2.3, 0.7), (2.95, 0.0, 0.42), 26)
plano(A["N03"], A["N04"], (3.6, -5.3, 1.6), (0.5, -1.9, 0.45), (3.3, -5.0, 1.5), (0.5, -1.9, 0.45), 20)
plano(A["N04"], A["N05"], (3.3, -5.0, 1.5), (0.5, -1.9, 0.45), (8.5, -8.6, 7.0), (1.0, -3.6, 0.0), 20)
plano(A["N05"], A["N06"], (1.45, -3.05, 0.75), (XB, -2.2, 0.5), (1.3, -2.95, 0.7), (XB, -2.2, 0.52), 40)
plano(A["N06"], tCarro, (1.7, -4.6, -0.55), (1.7, CUT_Y, -0.15), (1.7, -4.4, -0.55), (1.7, CUT_Y, -0.12), 24)
plano(tCarro, A["N07"], (1.7, -4.4, -0.55), (1.7, CUT_Y, -0.12), (1.3, -4.6, 0.3), (1.1, CUT_Y, 0.2), 24)
plano(A["N07"], A["N08"], (1.9, -4.3, -0.5), (1.9, CUT_Y, -0.12), (1.9, -4.1, -0.5), (1.9, CUT_Y, -0.1), 24)
plano(A["N08"], A["N09"], (0.7, -3.5, -0.45), (XB, CUT_Y, -0.1), (0.7, -3.3, -0.4), (XB, CUT_Y, 0.0), 24)
plano(A["N09"], A["N10"], (2.4, -3.7, 0.4), (3.2, CUT_Y, 0.2), (2.3, -3.6, 0.35), (3.15, CUT_Y, 0.15), 24)
plano(A["N10"], A["N11"], (1.9, -4.5, -0.5), (1.9, CUT_Y, -0.1), (1.9, -4.3, -0.5), (1.9, CUT_Y, -0.08), 24)
plano(A["N11"], A["N12"], (1.75, -4.0, -0.5), (1.75, CUT_Y, -0.05), (1.75, -3.9, -0.5), (1.75, CUT_Y, -0.05), 24)
plano(A["N12"], tBol - 0.1, (2.2, -3.4, -0.2), (2.4, CUT_Y, -0.6), (2.5, -2.4, -0.7), (XV, CUT_Y, ZP), 26)
plano(tBol - 0.1, A["N13"], (XV, -1.55, ZP + 0.05), (XV, CUT_Y, ZP), (XV, -1.45, ZP + 0.04), (XV, CUT_Y, ZP), 30)
plano(A["N13"], A["N14"], (2.55, -3.35, 0.85), (0.55, -1.1, 0.35), (2.35, -3.2, 0.8), (0.55, -1.1, 0.38), 26)
plano(A["N14"], tCam - 0.1, (5.6, -5.8, 1.9), (0.6, -0.5, 0.55), (5.0, -5.3, 1.7), (0.6, -0.5, 0.55), 24)
plano(tCam - 0.1, tAv - 0.05, (X_CAM + 9, -14, 4), (X_CAM - 0.5, 0, 2.2), (X_CAM + 8.5, -13.5, 4.2), (X_CAM - 0.5, 0, 2.8), 26)
plano(tAv - 0.05, tLav - 0.1, (X_AV + 30, -42, 9), (X_AV, 0, 4.5), (X_AV + 29, -41, 10), (X_AV, 0, 5.5), 24)
plano(tLav - 0.1, A["N15"], (3.6, LY - 5.2, 1.6), (0, LY, 1.2), (3.4, LY - 5.0, 1.8), (0, LY, 1.6), 20)
plano(A["N15"], tMur - 0.05, (2.75, -4.95, 1.4), (1.75, -1.6, 0.85), (2.6, -4.8, 1.35), (1.75, -1.6, 0.85), 26)
plano(tMur - 0.05, FIM + 0.1, (2.2, -3.6, 1.15), (1.75, -2.2, 0.75), (2.6, -4.4, 1.3), (1.9, -2.0, 0.5), 28)


def camera_em(t):
    for a, b, p0, a0, p1, a1, ln in PLANOS:
        if a <= t < b:
            u = ease(lin(t, a, b))
            soco = 1 + 0.07 * (1 - ease(lin(t, a, a + 0.35)))  # "punch-in" curto em cada corte (ritmo HOWCOME)
            return lerpv(p0, p1, u), lerpv(a0, a1, u), ln * soco
    a, b, p0, a0, p1, a1, ln = PLANOS[-1]
    return p1, a1, ln


key(cam, "location", lambda t: camera_em(t)[0])
key(alvo_cam, "location", lambda t: camera_em(t)[1])
key(cam.data, "lens", lambda t: camera_em(t)[2])

# ====================== textos na tela (pós-produção) ======================
TEXTOS = []  # (t0, t1, texto, estilo, ponto3d ou None)


def texto(t0, t1, txt, estilo="grande", p3=None):
    TEXTOS.append((t0, t1, txt, estilo, p3))


texto(t1, tNem - 0.05, "1 TONELADA", "grande")
texto(tAl, tLonge + 1.0, "ALAVANCA", "grande")
texto(tDez - 0.2, A["N05"], "10 METROS", "grande")
texto(tRua, tRua + 1.2, "BIIIII!", "buzina", (X_AZ1 - 1.9, -3.9, 1.0))
texto(tO, A["N06"], "ÓLEO", "laranja")
texto(tFino, A["N07"], "fininho", "rotulo", (XS, CUT_Y, 0.5))
texto(tLargo, A["N07"], "largo", "rotulo", (XB, CUT_Y, -0.35))
texto(tIg, A["N08"], "PRESSÃO IGUAL", "grande")
texto(tA, A["N09"], "ÁREA 20×", "grande")
texto(tF8, A["N09"], "FORÇA 20×", "verde", (XB, CUT_Y, 0.9))
texto(tDez9, tDuz, "×10", "grande")
texto(tDuz, A["N10"], "20 × 10 = 200×", "grande")
texto(tArroz, A["N11"], "5 kg", "rotulo", None)
texto(tTon, A["N11"], "1 TONELADA", "grande")
texto(tF11, A["N12"], "20 cm", "rotulo", (XS + 0.2, CUT_Y, -0.1))
texto(tG11, A["N12"], "1 cm", "rotulo", (XB + 0.38, CUT_Y, -0.1))
texto(A["N14"] + 0.3, tCam - 0.1, "MACACO\nHIDRÁULICO", "grande")
texto(tMur + 0.2, FIM, "MURCHO.", "grande")


def exportar_textos():
    out = []
    for t0, t1, txt, est, p3 in TEXTOS:
        pos = None
        if est == "rotulo" and p3 is None and txt == "5 kg":
            p3 = tuple(ponto_cabo(TH_BAIXO, 0.95) + Vector((0.25, 0, -0.2)))
        if p3 is not None:
            sc.frame_set(F(t0 + 0.05))
            v = world_to_camera_view(sc, cam, Vector(p3))
            pos = (round(v.x, 4), round(1 - v.y, 4))
        out.append({"t0": round(t0, 3), "t1": round(t1, 3), "texto": txt, "estilo": est, "pos": pos})
    os.makedirs(OUT, exist_ok=True)
    json.dump(out, open(f"{OUT}/textos.json", "w"), ensure_ascii=False, indent=1)


# ====================== checagens automáticas ======================


def checar():
    """Pés no chão, mãos nos alvos, rodas no eixo, carro sem flutuar. Imprime os problemas por quadro."""
    dg = bpy.context.evaluated_depsgraph_get
    prob = []
    caidas = [(tNem - 0.05, A["N03"]), (tMur + 1.4, FIM + 1)]
    for f in range(1, NF + 1, 3):
        t = T(f)
        sc.frame_set(f)
        if any(a <= t < b for a, b in caidas):
            continue
        if A["N10"] <= t < A["N13"] or tCam - 0.1 <= t < A["N15"]:
            continue
        mw = arm.matrix_world
        pes = [(mw @ arm.pose.bones[b].head).z for b in ("ball_l", "ball_r")]
        if min(pes) < -0.03:
            prob.append((f, "pé abaixo do chão", round(min(pes), 3)))
        if min(pes) > 0.12 and not (A["N02"] <= t < tNem):
            prob.append((f, "os dois pés no ar", round(min(pes), 3)))
        for lado, i in (("r", 0), ("l", 1)):
            p, inf = maos(t)[i]
            if p is not None and inf > 0.99:
                pulso = mw @ arm.pose.bones["hand_" + lado].head
                d = (pulso - Vector(p)).length
                if d > 0.06:
                    prob.append((f, f"mão {lado} longe do objeto", round(d, 3)))
        for nome, rd in car["rodas"].items():
            if nome == "TE" and t >= A["N15"]:
                continue
            z = rd.matrix_world.translation.z
            if z < 0.25 or z > 0.5:
                prob.append((f, f"roda {nome} fora do eixo", round(z, 3)))
            if nome.startswith("D") and abs(z - 0.30) > 0.005:
                prob.append((f, f"roda dianteira {nome} saiu do chão", round(z, 3)))
    del dg
    print("CHECAGEM", len(prob), "problemas")
    for p in prob:
        print("  ", p)
    return prob


def fcurves(act):
    try:
        return list(act.fcurves)
    except AttributeError:
        return [fc for ly in act.layers for st in ly.strips for cb in st.channelbags for fc in cb.fcurves]


for act in bpy.data.actions:  # tudo que é nosso muda em degraus por quadro (sem interpolar entre planos)
    if "|" in act.name:
        continue
    for fc in fcurves(act):
        for kp in fc.keyframe_points:
            kp.interpolation = "CONSTANT"
for nt in [m.node_tree for m in bpy.data.materials if m.node_tree and m.node_tree.animation_data and m.node_tree.animation_data.action]:
    for fc in fcurves(nt.animation_data.action):
        for kp in fc.keyframe_points:
            kp.interpolation = "CONSTANT"

CR.render_rapido(RES, int(RES * 16 / 9), SAMPLES)
sc.view_settings.exposure = 0.0  # a foto 360° já vem na luz certa
sc.render.use_persistent_data = True  # não recarrega a cena a cada quadro
os.makedirs(f"{OUT}/png", exist_ok=True)
sc.render.filepath = f"{OUT}/png/f"
sc.frame_set(1)
exportar_textos()
if "--check" in args:
    checar()
if "--save" in args:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(f"{OUT}/macaco3d_ep.blend"))
if "--exec" in args:  # depuração: roda um script com a cena montada
    exec(open(args[args.index("--exec") + 1]).read())
if "--stills" in args:
    for f in [int(x) for x in args[args.index("--stills") + 1].split(",")]:
        sc.frame_set(f)
        sc.render.filepath = f"{OUT}/stills/s{f:05d}.png"
        bpy.ops.render.render(write_still=True)
if "--render" in args:
    i = args.index("--render")
    sc.frame_start, sc.frame_end = int(args[i + 1]), int(args[i + 2])
    sc.render.use_overwrite = False  # retoma de onde parou
    sc.frame_step = int(args[args.index("--passo") + 1]) if "--passo" in args else 1  # 2 = animação "em dois"
    bpy.ops.render.render(animation=True)
if "--debug" in args:
    for f in [int(x) for x in args[args.index("--debug") + 1].split(",")]:
        sc.frame_set(f)
        print("DBG", f, round(T(f), 2), "tampa_hide", tampa.hide_render, "ik_r", round(ik["r"].influence, 2), "alvo", tuple(round(x, 2) for x in alvo["r"].location),
              "cam", tuple(round(x, 1) for x in cam.location), "carro_hide", car["piv"].children[0].hide_render, "patio_hide", lugar_cam[0].hide_render)
    print("DBG tempos", {k: round(v, 2) for k, v in A.items()}, "tCam", round(tCam, 2), "tAv", round(tAv, 2), "tLav", round(tLav, 2))
    me = chao.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    print("DBG chao faces", len(me.polygons), "mats", [m.name for m in chao.data.materials])
