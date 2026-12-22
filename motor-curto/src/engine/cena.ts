/** Uma cena é só dado: planos, atores e legendas. O desenho e o verificador leem a mesma descrição. */
import type { CharacterDef, PoseKey } from "../rig/Actor";
import type { FaceState } from "../rig/face";
import type { Objeto } from "../scenes/objetos";
import { H, W } from "../formato";
import { camAt, shake, type Cam, type CamKey } from "./camera";
import type { ValorBarra } from "./barra";
import type { Legenda } from "./legenda";
export type Tipo = "aberto" | "medio" | "close" | "debaixo" | "decima" | "ombro";
export interface Tremor { f: number; amp: number; dur: number }
export interface AtorCena { def: CharacterDef; keys: PoseKey[]; x: number; y: number; s?: number; face: (f: number) => FaceState; seed?: number; pulo?: boolean; bob?: (f: number) => number }
export interface Plano { id: string; f0: number; tipo: Tipo; fundo: string; cam: CamKey[]; atores: AtorCena[]; tremor?: Tremor;
  /** Inclinação da câmera em graus: positiva olha de baixo, negativa olha de cima. */ incl?: number;
  /** Cenário rico: 6 a 10 objetos, cada um na sua profundidade; `entra` = quadro do pop com faíscas. */ objetos?: Objeto[]; luz?: string; voa?: "papel" | "folha" | "petala" }
export interface Cena { id: string; dur: number; planos: Plano[]; legendas: Legenda[]; /** Barra de confiança: valor a partir de cada quadro. */ barra?: ValorBarra[]; audio?: string; /** Quadro em que começa o glitch de 3 quadros. */ glitch?: number; /** Plaquinha de meses em cima da cabeça do primeiro ator do plano. */ contador?: (f: number) => number }
export const planoEm = (c: Cena, f: number): Plano => c.planos[Math.max(0, c.planos.findLastIndex((p) => p.f0 <= f))]!;
export const poseKeyEm = (a: AtorCena, f: number): PoseKey => a.keys[Math.max(0, a.keys.findLastIndex((k) => k.f <= f))]!;
export const camDoPlano = (p: Plano, f: number): Cam => { const c = camAt(p.cam, f); return p.tremor ? shake(c, f, p.tremor.f, p.tremor.amp, p.tremor.dur) : c; };
/** Perspectiva do CSS (`perspective(P) rotateX(incl)`): a mesma conta serve ao verificador. */
export const PERSP = 1600;
export const inclina = ([x, y]: [number, number], graus = 0): [number, number] => { const a = (graus * Math.PI) / 180, dy = y - H / 2, k = PERSP / (PERSP - dy * Math.sin(a)); return [W / 2 + (x - W / 2) * k, H / 2 + dy * Math.cos(a) * k]; };
