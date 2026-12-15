"""Módulo C — explicações visuais reutilizáveis: setas, fluxo, medidor, número e barras de comparação.

Todos são objetos 3D da própria cena (recebem a mesma luz/profundidade), com `mostrar(t)` dirigido pela narração.
"""
import math
from nucleo import caixa, cilindro, mat, pivo, texto, mola, lin, ease, mostra, clamp
import bpy

R = math.radians
AMARELO, VERMELHO, AZUL, BRANCO = "#ffc400", "#ff2a1a", "#2f9bff", "#ffffff"


def _cone(nome, r, h, m, pai, loc):
    bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=0, depth=h, vertices=24, location=loc)
    o = bpy.context.active_object; o.name = nome; o.parent = pai; o.data.materials.append(m)
    return o


class Seta:
    """Seta 3D com pivô na cauda, apontando para +Z local. `estado(k, comp)` cresce de 0 a `comp` metros."""
    def __init__(self, nome, cor=AMARELO, grossura=0.05, pai=None, loc=(0, 0, 0), rot=(0, 0, 0)):
        m = mat(f"seta{cor}", cor, 0.4, emis=0.7)
        self.raiz = pivo(nome, pai, loc); self.raiz.rotation_euler = rot
        self.haste = pivo(f"{nome}_h", self.raiz)
        cilindro(f"{nome}_cil", grossura, 1.0, (0, 0, 0.5), m, self.haste, lados=16)
        self.ponta = pivo(f"{nome}_p", self.raiz)
        _cone(f"{nome}_cone", grossura * 2.6, grossura * 5, m, self.ponta, (0, 0, grossura * 2.5))
        self.g = grossura
        self.estado(0, 1)

    def estado(self, k, comp=1.0, pulso=0.0):
        vis = k > 0.001
        mostra(self.raiz, vis)
        if not vis: return
        L = max(0.001, comp * k - self.g * 5 * 0.6)
        self.haste.scale = (1 + pulso, 1 + pulso, L)
        self.ponta.location.z = L
        self.ponta.scale = (1 + pulso,) * 3


class Fluxo:
    """Fileira de chevrons que correm ao longo de um segmento (mostra o óleo passando)."""
    def __init__(self, nome, a, b, n=6, cor=AMARELO, tam=0.07, pai=None):
        import mathutils
        self.a, self.b = mathutils.Vector(a), mathutils.Vector(b)
        d = (self.b - self.a).normalized()
        self.pecas = []
        m = mat(f"flux{cor}", cor, 0.4, emis=0.8)
        for i in range(n):
            p = pivo(f"{nome}{i}", pai)
            p.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
            _cone(f"{nome}c{i}", tam, tam * 1.6, m, p, (0, 0, 0))
            self.pecas.append(p)
        self.n = n

    def estado(self, k_vis, fase):
        for i, p in enumerate(self.pecas):
            u = ((i / self.n) + fase) % 1.0
            p.location = self.a.lerp(self.b, u)
            s = k_vis * math.sin(math.pi * u) ** 0.5
            p.scale = (s, s, s)
            mostra(p, s > 0.02)


class Medidor:
    """Manômetro: mostrador, marcas, ponteiro com pivô no centro e número. `estado(k_vis, valor 0…1, rotulo)`."""
    def __init__(self, nome, raio=0.22, pai=None, loc=(0, 0, 0), rot=(R(90), 0, 0), cor_aro="#c9ced2"):
        self.raiz = pivo(nome, pai, loc); self.raiz.rotation_euler = rot
        cilindro(f"{nome}_aro", raio * 1.12, 0.06, (0, 0, 0), mat("aroMed", cor_aro, 0.2, 1.0), self.raiz)
        cilindro(f"{nome}_face", raio, 0.065, (0, 0, 0.002), mat("faceMed", "#f6f1e6", 0.5), self.raiz)
        mt = mat("marcaMed", "#222222", 0.5)
        for i in range(11):
            a = R(-130 + 26 * i)
            caixa(f"{nome}_m{i}", (0.012, 0.012, raio * (0.16 if i % 5 else 0.24)), (math.sin(a) * raio * 0.82, -math.cos(a) * raio * 0.82 * 0, 0), mt, self.raiz)
        # marcas: reposiciona no plano do mostrador (XZ local após a rotação do cilindro → usamos XY do cilindro)
        for i, o in enumerate([c for c in self.raiz.children if c.name.startswith(f"{nome}_m")]):
            a = R(-130 + 26 * i)
            o.location = (math.sin(a) * raio * 0.8, math.cos(a) * raio * 0.8, 0.036)
            o.rotation_euler = (R(90), 0, -a)
        caixa(f"{nome}_zonaV", (raio * 0.5, raio * 0.08, 0.003), (raio * 0.52, raio * 0.4, 0.035), mat("zonaV", "#d9412f", 0.5), self.raiz, rot=(0, 0, R(-35)))
        self.ponteiro = pivo(f"{nome}_pont", self.raiz, (0, 0, 0.04))
        caixa(f"{nome}_agulha", (0.016, raio * 0.85, 0.01), (0, raio * 0.38, 0), mat("agulha", VERMELHO, 0.4, emis=0.6), self.ponteiro)
        cilindro(f"{nome}_centro", 0.025, 0.03, (0, 0, 0.005), mat("aco", "#b9bfc4", 0.2, 1.0), self.ponteiro)
        self.estado(0, 0)

    def estado(self, k_vis, valor):
        mostra(self.raiz, k_vis > 0.001)
        s = max(0.001, k_vis); self.raiz.scale = (s, s, s)
        self.ponteiro.rotation_euler.z = -R(-130 + 260 * clamp(valor))


class Numero:
    """Número/rótulo 3D que aparece com 'pop'. O texto pode trocar (contador)."""
    def __init__(self, nome, s, cor=AMARELO, tam=0.3, pai=None, loc=(0, 0, 0), rot=(R(90), 0, 0), emis=0.6):
        self.o = texto(nome, s, loc, tam, mat(f"num{cor}{emis}", cor, 0.4, emis=emis), pai, rot, extr=tam * 0.12)
        self.o.scale = (0.001,) * 3

    def estado(self, t, t0, s=None, sai=None):
        k = mola(t, t0, 0.35, 0.3)
        if sai is not None: k *= 1 - ease(lin(t, sai, sai + 0.25))
        self.o.scale = (max(0.001, k),) * 3
        mostra(self.o, k > 0.01)
        if s is not None: self.o.data.body = s


class Barras:
    """Comparação lado a lado (força, peso, velocidade): duas barras que crescem até os valores."""
    def __init__(self, nome, rotulos, cores=(AZUL, AMARELO), pai=None, loc=(0, 0, 0), largura=0.35, gap=0.6, alt_max=1.4):
        self.raiz = pivo(nome, pai, loc); self.cols = []; self.alt = alt_max
        for i, (rt, c) in enumerate(zip(rotulos, cores)):
            pv = pivo(f"{nome}_b{i}", self.raiz, (i * gap, 0, 0))
            caixa(f"{nome}_bx{i}", (largura, largura * 0.6, 1.0), (0, 0, 0.5), mat(f"bar{c}", c, 0.4, emis=0.8), pv, bevel=0.02)
            texto(f"{nome}_t{i}", rt, (i * gap, -0.25, -0.15), 0.12, mat("txtBranco", "#ffffff", 0.4, emis=1.5), self.raiz)
            self.cols.append(pv)

    def estado(self, k_vis, valores):
        mostra(self.raiz, k_vis > 0.001)
        for pv, v in zip(self.cols, valores):
            pv.scale = (1, 1, max(0.001, self.alt * v * k_vis))
