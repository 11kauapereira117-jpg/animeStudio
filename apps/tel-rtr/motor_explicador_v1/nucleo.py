"""Motor Explicador v1 — núcleo: cena, materiais, primitivas, luz, câmera e render (Blender/bpy, Cycles CPU).

Filosofia: tudo é função do tempo. Cada módulo monta objetos com pivôs corretos;
a cada quadro `atualizar(t)` posiciona peças, personagens e câmera. Nada de keyframes espalhados.
"""
import math, os, bpy
from mathutils import Vector

FONTES = ["/root/.fonts/Anton-Regular.ttf", "/usr/share/fonts/opentype/inter/Inter-Black.otf"]


# ---------------------------------------------------------------- utilidades de tempo
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def lin(t, a, b): return clamp((t - a) / (b - a)) if b != a else float(t >= a)
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def ease_out(x): x = clamp(x); return 1 - (1 - x) ** 3
def lerp(a, b, k): return a + (b - a) * k
def ramp(t, a, b): return ease(lin(t, a, b))
def mola(t, a, dur=0.5, amp=0.25):
    """0→1 com leve ultrapassagem (pop)."""
    x = lin(t, a, a + dur)
    if x <= 0: return 0.0
    return 1 + amp * math.sin(x * math.pi) * (1 - x) if x < 1 else 1.0
def tremor(t, amp, freq=11.0, seed=0.0):
    return (amp * math.sin(t * freq + seed) * 0.6 + amp * math.sin(t * freq * 1.7 + seed * 3) * 0.4)


# ---------------------------------------------------------------- cena
def nova_cena(res=(int(os.environ.get("RESX", 576)), int(os.environ.get("RESY", 1024))), fps=30, amostras=24):
    sc = bpy.context.scene
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.curves):
        for d in list(coll): coll.remove(d)
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = amostras
    sc.cycles.use_denoising = True
    sc.cycles.adaptive_threshold = 0.05
    sc.render.use_persistent_data = True
    sc.cycles.max_bounces = 4
    sc.cycles.diffuse_bounces = 2
    sc.cycles.glossy_bounces = 1
    sc.cycles.transmission_bounces = 2
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = 100
    sc.render.fps = fps
    sc.render.image_settings.file_format = "PNG"
    sc.render.film_transparent = False
    try:
        sc.view_settings.view_transform = "AgX"
        sc.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        pass
    return sc


_MATS = {}
def mat(nome, cor, rough=0.6, metal=0.0, emis=0.0, alfa=1.0, verniz=0.0):
    """Material Principled com cache. cor em hex '#rrggbb' (sRGB)."""
    if nome in _MATS: return _MATS[nome]
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    c = hex_lin(cor)
    b.inputs["Base Color"].default_value = (*c, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emis > 0:
        b.inputs["Emission Color"].default_value = (*c, 1)
        b.inputs["Emission Strength"].default_value = emis
    if verniz > 0:
        b.inputs["Coat Weight"].default_value = verniz
        b.inputs["Coat Roughness"].default_value = 0.06
    if alfa < 1:
        b.inputs["Alpha"].default_value = alfa
    _MATS[nome] = m
    return m

def hex_lin(h):
    h = h.lstrip("#")
    if len(h) == 3: h = "".join(c * 2 for c in h)
    s = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in s)


# ---------------------------------------------------------------- objetos e pivôs
def pivo(nome, pai=None, loc=(0, 0, 0)):
    """Empty que serve de articulação. Filhos giram em torno dele."""
    e = bpy.data.objects.new(nome, None)
    e.empty_display_size = 0.05
    bpy.context.scene.collection.objects.link(e)
    if pai: e.parent = pai
    e.location = loc
    return e

def _liga(o, pai, m):
    if pai: o.parent = pai
    if m: o.data.materials.append(m)
    return o

def caixa(nome, tam, loc=(0, 0, 0), m=None, pai=None, bevel=0.0, seg=2, rot=(0, 0, 0), liso=False):
    """Caixa de tamanho (x,y,z) com cantos chanfrados (aparência de animação 3D simples)."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = nome
    o.scale = tam
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        md = o.modifiers.new("bv", "BEVEL"); md.width = bevel; md.segments = seg; md.limit_method = "ANGLE"
        if liso:
            md.harden_normals = True
            bpy.ops.object.shade_smooth()
    return _liga(o, pai, m)

def cilindro(nome, r, h, loc=(0, 0, 0), m=None, pai=None, rot=(0, 0, 0), lados=32, bevel=0.0, seg=2):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=lados, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = nome
    if bevel > 0:
        md = o.modifiers.new("bv", "BEVEL"); md.width = bevel; md.segments = seg; md.limit_method = "ANGLE"; md.harden_normals = True
    bpy.ops.object.shade_smooth()
    return _liga(o, pai, m)

def esfera(nome, r, loc=(0, 0, 0), m=None, pai=None, escala=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=24, ring_count=12)
    o = bpy.context.active_object; o.name = nome; o.scale = escala
    bpy.ops.object.shade_smooth()
    return _liga(o, pai, m)

def texto(nome, s, loc=(0, 0, 0), tam=0.3, m=None, pai=None, rot=(math.pi / 2, 0, 0), extr=0.02, alinha="CENTER"):
    cu = bpy.data.curves.new(nome, "FONT")
    cu.body = s; cu.size = tam; cu.extrude = extr; cu.align_x = alinha; cu.align_y = "CENTER"
    for f in FONTES:
        if os.path.exists(f):
            cu.font = bpy.data.fonts.load(f, check_existing=True); break
    o = bpy.data.objects.new(nome, cu)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot
    return _liga(o, pai, m)

def mostra(o, vis):
    """Liga/desliga um objeto e todos os filhos (no render)."""
    o.hide_render = not vis
    for c in o.children_recursive: c.hide_render = not vis


# ---------------------------------------------------------------- luz e mundo
def luz_por_do_sol(forca=4.5, azimute=-35, altura=14):
    """Sol baixo e quente + céu azul-alaranjado: o visual dourado da referência."""
    sol = bpy.data.objects.new("sol", bpy.data.lights.new("sol", "SUN"))
    bpy.context.scene.collection.objects.link(sol)
    sol.data.energy = forca
    sol.data.color = (1.0, 0.72, 0.45)
    sol.data.angle = math.radians(3)
    sol.rotation_euler = (math.radians(90 - altura), 0, math.radians(azimute))
    w = bpy.data.worlds.new("ceu"); bpy.context.scene.world = w; w.use_nodes = True
    nt = w.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground"); bg.inputs["Strength"].default_value = 1.25
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    rp = nt.nodes.new("ShaderNodeValToRGB")
    rp.color_ramp.elements[0].position = 0.0; rp.color_ramp.elements[0].color = (*hex_lin("#f3a35c"), 1)
    rp.color_ramp.elements[1].position = 0.55; rp.color_ramp.elements[1].color = (*hex_lin("#6f8fb8"), 1)
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], rp.inputs["Fac"])
    nt.links.new(rp.outputs["Color"], bg.inputs["Color"])
    nt.links.new(bg.outputs[0], out.inputs[0])
    return sol

def luz_area(nome, loc, alvo, energia=300, cor="#ffd9b0", tam=3):
    l = bpy.data.objects.new(nome, bpy.data.lights.new(nome, "AREA"))
    bpy.context.scene.collection.objects.link(l)
    l.data.energy = energia; l.data.size = tam; l.data.color = hex_lin(cor)
    l.location = loc
    l.rotation_euler = (Vector(alvo) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return l


# ---------------------------------------------------------------- câmera
class Camera:
    """Uma câmera só, reposicionada por plano. `mira(pos, alvo, lente, foco)`; DOF dá a profundidade da referência."""
    def __init__(self):
        self.o = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
        bpy.context.scene.collection.objects.link(self.o)
        bpy.context.scene.camera = self.o
        self.o.data.dof.use_dof = True
        self.o.data.sensor_width = 36

    def mira(self, pos, alvo, lente=35, f_stop=2.8, rolagem=0.0, foco=None):
        p, a = Vector(pos), Vector(alvo)
        self.o.location = p
        q = (a - p).to_track_quat("-Z", "Y")
        e = q.to_euler(); self.o.rotation_euler = e
        if rolagem:
            self.o.rotation_euler.rotate_axis("Z", math.radians(rolagem))
        self.o.data.lens = lente
        self.o.data.dof.aperture_fstop = f_stop
        self.o.data.dof.focus_distance = (Vector(foco) - p).length if foco else (a - p).length


# ---------------------------------------------------------------- render
def renderizar(atualizar, dur, pasta, fps=30, so=None):
    """Chama atualizar(t) e grava f%05d.png para cada quadro (ou só os tempos em `so`)."""
    os.makedirs(pasta, exist_ok=True)
    sc = bpy.context.scene
    quadros = [round(t * fps) for t in so] if so else range(int(round(dur * fps)))
    for i in quadros:
        alvo = os.path.join(pasta, f"f{i:05d}.png")
        if not so and os.path.exists(alvo): continue  # retoma render interrompido
        t = i / fps
        sc.frame_set(i)
        atualizar(t)
        sc.render.filepath = alvo
        bpy.ops.render.render(write_still=True)
        print(f"quadro {i} t={t:.2f}", flush=True)
