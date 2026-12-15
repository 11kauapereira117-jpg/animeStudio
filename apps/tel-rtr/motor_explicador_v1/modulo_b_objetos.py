"""Módulo B — objetos com peças móveis e pivôs corretos: carro, macaco hidráulico de garrafa e corte do mecanismo.

Os objetos são mais detalhados que os personagens. Toda peça móvel tem um pivô no ponto físico de giro.
Mudança de ponto de vista = mover a câmera em volta da geometria 3D (nunca girar uma imagem plana).
"""
import math, bmesh, bpy
from nucleo import caixa, cilindro, esfera, mat, pivo, texto

R = math.radians


class Carro:
    """Sedã compacto original. Eixo X = comprimento (frente em +X). Lado do motorista em -Y.

    Pivôs: `corpo` gira em torno da linha de contato das rodas do lado +Y (o lado oposto ao macaco),
    então levantar o lado -Y é só `levanta(cm)`. Rodas têm pivô no centro (giro e murchar).
    """
    L, W, RODA, EIXO = 4.1, 1.74, 0.32, 1.32

    def __init__(self, nome="carro", cor="#c8472f"):
        L, W, r = self.L, self.W, self.RODA
        self.nome = nome
        tinta = mat(f"tinta{cor}", cor, 0.32, 0.15, verniz=1.0)
        preto, vidro = mat("borracha", "#202022", 0.9), mat("vidroCarro", "#16202a", 0.04, 0.4)
        cromo, plast = mat("cromo", "#cfd3d6", 0.18, 1.0), mat("plast", "#26272a", 0.6)
        self.raiz = pivo(f"{nome}_raiz")
        self.corpo = pivo(f"{nome}_corpo", self.raiz, (0, W / 2, 0))     # linha de apoio do lado +Y
        c = pivo(f"{nome}_casco", self.corpo, (0, -W / 2, 0))              # volta para o centro
        baixo = caixa(f"{nome}_baixo", (L, W, 0.56), (0, 0, 0.5), tinta, c, bevel=0.2, seg=6, liso=True)
        for v in baixo.data.vertices:                                       # capô e porta-malas caem nas pontas
            if v.co.z > 0 and abs(v.co.x) > 1.0: v.co.z -= 0.07
            if v.co.z < 0 and abs(v.co.x) > 1.0: v.co.z += 0.05
        cab = caixa(f"{nome}_cabine", (2.05, W - 0.14, 0.55), (-0.15, 0, 1.02), tinta, c, bevel=0.16, seg=6, liso=True)
        for v in cab.data.vertices:                                         # afunila o teto (para-brisa inclinado)
            if v.co.z > 0:
                v.co.x = v.co.x * 0.72 - 0.08
                v.co.y *= 0.93
        # vidros (laterais, para-brisa, traseiro)
        for s in (-1, 1):
            caixa(f"{nome}_vidroLat{s}", (1.32, 0.02, 0.36), (-0.2, s * (W / 2 - 0.07 + 0.012), 1.05), vidro, c, bevel=0.03)
            caixa(f"{nome}_coluna{s}", (0.06, 0.03, 0.4), (-0.15, s * (W / 2 - 0.06), 1.05), tinta, c)
            caixa(f"{nome}_porta{s}", (0.012, 0.02, 0.5), (-0.15, s * (W / 2 + 0.003), 0.55), plast, c)
            caixa(f"{nome}_porta2{s}", (0.012, 0.02, 0.5), (0.85, s * (W / 2 + 0.003), 0.55), plast, c)
            caixa(f"{nome}_maca{s}", (0.16, 0.03, 0.03), (0.5, s * (W / 2 + 0.01), 0.68), cromo, c)
            caixa(f"{nome}_maca2{s}", (0.16, 0.03, 0.03), (-0.5, s * (W / 2 + 0.01), 0.68), cromo, c)
            caixa(f"{nome}_espelho{s}", (0.12, 0.16, 0.1), (0.62, s * (W / 2 + 0.06), 0.92), tinta, c, bevel=0.03)
            caixa(f"{nome}_saia{s}", (L - 1.9, 0.04, 0.08), (0, s * (W / 2 + 0.005), 0.26), plast, c)
        pb = caixa(f"{nome}_parabrisa", (0.03, W - 0.3, 0.46), (0.83, 0, 1.03), vidro, c, rot=(0, R(-52), 0))
        caixa(f"{nome}_traseiro", (0.03, W - 0.3, 0.42), (-1.13, 0, 1.03), vidro, c, rot=(0, R(48), 0))
        # frente e traseira
        for s in (-1, 1):
            caixa(f"{nome}_farolAro{s}", (0.07, 0.38, 0.16), (L / 2 - 0.05, s * 0.6, 0.6), cromo, c, bevel=0.05, seg=4, liso=True)
            caixa(f"{nome}_farol{s}", (0.06, 0.33, 0.12), (L / 2 - 0.02, s * 0.6, 0.6), mat("farolVidro", "#dfe8ee", 0.03, 0.0, verniz=1.0), c, bevel=0.045, seg=4, liso=True)
            esfera(f"{nome}_lampada{s}", 0.045, (L / 2 - 0.0, s * 0.66, 0.6), mat("farol", "#fff3d6", 0.2, emis=4.0), c)
            caixa(f"{nome}_seta{s}", (0.05, 0.08, 0.06), (L / 2 - 0.03, s * 0.84, 0.6), mat("pisca", "#ff9a1f", 0.3, emis=0.8), c, bevel=0.02)
            caixa(f"{nome}_lanterna{s}", (0.06, 0.32, 0.12), (-L / 2 + 0.02, s * 0.6, 0.66), mat("lanterna", "#c4201b", 0.3, emis=1.2), c, bevel=0.02)
        caixa(f"{nome}_grade", (0.04, 0.7, 0.14), (L / 2 - 0.01, 0, 0.5), plast, c, bevel=0.02)
        caixa(f"{nome}_parachoqueF", (0.16, W + 0.02, 0.16), (L / 2 - 0.02, 0, 0.32), plast, c, bevel=0.05)
        caixa(f"{nome}_parachoqueT", (0.16, W + 0.02, 0.16), (-L / 2 + 0.02, 0, 0.34), plast, c, bevel=0.05)
        caixa(f"{nome}_placa", (0.02, 0.4, 0.12), (-L / 2 - 0.07, 0, 0.36), mat("placa", "#eef0f2", 0.5), c)
        # ponto de apoio do macaco (reforço na soleira, lado -Y, atrás da porta)
        caixa(f"{nome}_apoio", (0.18, 0.08, 0.05), (-0.95, -W / 2 + 0.12, 0.19), cromo, c)
        # caixas de roda escuras
        for x in (-self.EIXO, self.EIXO):
            for s in (-1, 1):
                cilindro(f"{nome}_arco{x}{s}", r + 0.07, 0.05, (x, s * (W / 2 - 0.3), r), plast, c, rot=(R(90), 0, 0))
        # rodas: pivô no centro, pneu + aro + cubo + raios
        self.rodas = {}
        for x in (-self.EIXO, self.EIXO):
            for s in (-1, 1):
                pv = pivo(f"{nome}_roda{x}{s}", c, (x, s * (W / 2 - 0.12), r))
                cilindro(f"{nome}_pneu{x}{s}", r, 0.22, (0, 0, 0), preto, pv, rot=(R(90), 0, 0), lados=48, bevel=0.07, seg=5)
                cilindro(f"{nome}_aro{x}{s}", r * 0.64, 0.2, (0, s * 0.012, 0), mat("aro", "#a9afb3", 0.22, 0.95), pv, rot=(R(90), 0, 0), lados=48, bevel=0.02, seg=3)
                cilindro(f"{nome}_fundoAro{x}{s}", r * 0.55, 0.2, (0, s * 0.02, 0), mat("aroFundo", "#2c2e31", 0.5, 0.6), pv, rot=(R(90), 0, 0), lados=40)
                for k in range(5):
                    a = k * 2 * math.pi / 5 + 0.6
                    esfera(f"{nome}_porca{x}{s}{k}", 0.012, (math.cos(a) * 0.07, s * 0.122, math.sin(a) * 0.07), cromo, pv)
                for k in range(5):
                    a = k * 2 * math.pi / 5
                    caixa(f"{nome}_raio{x}{s}{k}", (0.055, 0.03, r * 0.56), (0, s * 0.108, 0), mat("aro", "#a9afb3", 0.22, 0.95), pv, rot=(0, a, 0), bevel=0.012, liso=True)
                cilindro(f"{nome}_cubo{x}{s}", 0.06, 0.235, (0, 0, 0), cromo, pv, rot=(R(90), 0, 0))
                self.rodas[(x, s)] = pv

    def coloca(self, x, y, heading=0.0):
        self.raiz.location = (x, y, 0); self.raiz.rotation_euler = (0, 0, math.radians(heading))

    def levanta(self, cm):
        """Gira o corpo em torno do apoio do lado +Y para o lado -Y subir `cm` centímetros."""
        self.corpo.rotation_euler.x = -math.atan2(cm / 100, self.W)

    def murcha(self, x, s, k):
        """Pneu furado: achata a roda (k 0…1) sem tirar o carro do chão."""
        pv = self.rodas[(x, s)]
        pv.scale = (1 + 0.06 * k, 1, 1 - 0.18 * k)
        pv.location.z = self.RODA * (1 - 0.18 * k)


class MacacoGarrafa:
    """Macaco hidráulico de garrafa: base, corpo (cilindro grande), êmbolo que sobe, sela, bomba e alavanca.

    `estado(sobe_m, alavanca_graus)`: êmbolo sobe `sobe_m` metros; a alavanca gira no pivô da bomba.
    """
    def __init__(self, nome="macaco", escala=1.0):
        s = escala
        verm, metal = mat("macacoVerm", "#b3261e", 0.35, 0.2), mat("aco", "#b9bfc4", 0.2, 1.0)
        escuro = mat("acoEsc", "#3a3d40", 0.4, 0.6)
        self.raiz = pivo(f"{nome}_raiz")
        caixa(f"{nome}_base", (0.24 * s, 0.2 * s, 0.04 * s), (0, 0, 0.02 * s), verm, self.raiz, bevel=0.01 * s)
        cilindro(f"{nome}_corpo", 0.065 * s, 0.17 * s, (0, 0, 0.125 * s), verm, self.raiz, bevel=0.008 * s)
        cilindro(f"{nome}_anel", 0.07 * s, 0.015 * s, (0, 0, 0.21 * s), escuro, self.raiz)
        self.embolo = pivo(f"{nome}_emb", self.raiz, (0, 0, 0.215 * s))
        cilindro(f"{nome}_haste", 0.042 * s, 0.14 * s, (0, 0, -0.05 * s), metal, self.embolo)
        cilindro(f"{nome}_sela", 0.05 * s, 0.025 * s, (0, 0, 0.032 * s), escuro, self.embolo)
        # bomba lateral com pivô da alavanca
        cilindro(f"{nome}_bomba", 0.02 * s, 0.11 * s, (0.09 * s, 0, 0.09 * s), metal, self.raiz)
        self.piv_alav = pivo(f"{nome}_pivAlav", self.raiz, (0.09 * s, 0, 0.16 * s))
        caixa(f"{nome}_garfo", (0.05 * s, 0.03 * s, 0.03 * s), (0.02 * s, 0, 0), escuro, self.piv_alav)
        cilindro(f"{nome}_alavanca", 0.011 * s, 0.6 * s, (0.32 * s, 0, 0), metal, self.piv_alav, rot=(0, R(90), 0), lados=12)
        self.s = s

    def coloca(self, x, y, heading=0.0):
        self.raiz.location = (x, y, 0); self.raiz.rotation_euler = (0, 0, math.radians(heading))

    def estado(self, sobe_m, alavanca_graus):
        self.embolo.location.z = 0.215 * self.s + sobe_m
        self.piv_alav.rotation_euler.y = math.radians(-alavanca_graus)


def _meio_tubo(nome, r, h, loc, m, pai, espessura=0.025):
    """Cilindro cortado ao meio (só a metade de trás), com espessura: o 'corte' que mostra o interior."""
    bm = bmesh.new()
    bmesh.ops.create_circle(bm, cap_ends=False, radius=r, segments=48)
    bm.verts.ensure_lookup_table()
    for v in [v for v in bm.verts if v.co.y < -1e-4]: bm.verts.remove(v)
    ex = bmesh.ops.extrude_edge_only(bm, edges=bm.edges[:])
    for v in [e for e in ex["geom"] if isinstance(e, bmesh.types.BMVert)]: v.co.z += h
    for v in bm.verts: v.co.z -= h / 2
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.parent = pai; o.data.materials.append(m)
    sd = o.modifiers.new("sd", "SOLIDIFY"); sd.thickness = espessura
    for p in me.polygons: p.use_smooth = True
    return o


class CorteHidraulico:
    """Vista em corte do princípio do macaco: cilindro fino e cilindro largo ligados por baixo, cheios de óleo.

    `estado(desce_fino)`: o pistão fino desce `desce_fino` m; o largo sobe na razão das áreas (volume conservado).
    """
    def __init__(self, nome="corte", r_fino=0.11, r_largo=0.42, altura=1.3, x_fino=-1.0, x_largo=0.55):
        self.rf, self.rl, self.h = r_fino, r_largo, altura
        self.razao = (r_fino / r_largo) ** 2
        vidro = mat("paredeCorte", "#9aa2a8", 0.3, 0.8)
        oleo = mat("oleo", "#d9780f", 0.2, emis=0.12)
        pist = mat("pistao", "#d7dadd", 0.22, 1.0)
        corte = mat("faceCorte", "#d1462f", 0.5)
        self.raiz = pivo(f"{nome}_raiz")
        self.nivel0 = 0.75 * altura
        self.cols = []
        for nm, r, x in (("fino", r_fino, x_fino), ("largo", r_largo, x_largo)):
            _meio_tubo(f"{nome}_tubo{nm}", r + 0.03, altura, (x, 0, altura / 2 + 0.18), vidro, self.raiz)
            # óleo: cilindro escalado em Z a partir do fundo
            pv = pivo(f"{nome}_oleoP{nm}", self.raiz, (x, 0, 0.18))
            col = cilindro(f"{nome}_oleo{nm}", r, 1.0, (0, 0, 0.5), oleo, pv, lados=40)
            pp = pivo(f"{nome}_pistP{nm}", self.raiz, (x, 0, 0.18))
            cilindro(f"{nome}_pist{nm}", r + 0.005, 0.09, (0, 0, 0.045), pist, pp, lados=40)
            cilindro(f"{nome}_haste{nm}", r * 0.35, 0.5, (0, 0, 0.34), pist, pp, lados=20)
            self.cols.append((pv, pp, r))
        # canal de baixo (também em corte)
        dx = x_largo - x_fino
        caixa(f"{nome}_canal", (dx, 0.2, 0.16), ((x_fino + x_largo) / 2, 0.06, 0.1), vidro, self.raiz, bevel=0.02)
        caixa(f"{nome}_canalOleo", (dx, 0.12, 0.1), ((x_fino + x_largo) / 2, 0.0, 0.1), oleo, self.raiz)
        caixa(f"{nome}_base", (dx + 1.4, 0.7, 0.06), ((x_fino + x_largo) / 2, 0.15, -0.01), mat("baseCorte", "#3b3f45", 0.5, 0.4), self.raiz, bevel=0.02)
        # carga em cima do pistão largo (bloco "1 tonelada")
        self.carga = pivo(f"{nome}_cargaP", self.cols[1][1], (0, 0, 0.6))
        caixa(f"{nome}_carga", (1.0, 0.7, 0.45), (0, 0.05, 0.22), mat("carga", "#5b6770", 0.5, 0.5), self.carga, bevel=0.04)
        texto(f"{nome}_cargaTxt", "1 TONELADA", (0, -0.36, 0.22), 0.16, mat("txtBranco", "#ffffff", 0.4, emis=0.8), self.carga, extr=0.02)
        self.x_fino, self.x_largo = x_fino, x_largo
        self.estado(0.0)

    def estado(self, desce_fino):
        sobe = desce_fino * self.razao
        for (pv, pp, r), dz in zip(self.cols, (-desce_fino, sobe)):
            n = self.nivel0 + dz
            pv.scale = (1, 1, n)
            pp.location.z = 0.18 + n
        return sobe
