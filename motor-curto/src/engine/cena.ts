/** Uma cena é só dado: planos, atores e legendas. O desenho e o verificador leem a mesma descrição. */
import type { CharacterDef, PoseKey } from "../rig/Actor";
import type { FaceState } from "../rig/face";
import type { Objeto } from "../scenes/objetos";
import { H, W } from "../formato";
import { camAt, shake, type Cam, type CamKey } from "./camera";
import type { ValorBarra } from "./barra";
import type { Legenda } from "./legenda";
export type Tipo = "aberto" | "medio" | "close" | "debaixo" | "decima" | "ombro" | "objeto";
export interface Tremor { f: number; amp: number; dur: number }
export interface AtorCena { def: CharacterDef; keys: PoseKey[]; x: number; y: number; s?: number; face: (f: number) => FaceState; seed?: number; pulo?: boolean; bob?: (f: number) => number; /** Defasagem da respiração, para o grupo não respirar junto. */ fase?: number }
export interface Plano { id: string; f0: number; tipo: Tipo; fundo: string; cam: CamKey[]; atores: AtorCena[]; tremor?: Tremor;
  /** Inclinação da câmera em graus: positiva olha de baixo, negativa olha de cima. */ incl?: number;
  /** Cenário rico: 6 a 10 objetos, cada um na sua profundidade; `entra` = quadro do pop com faíscas. */ objetos?: Objeto[]; luz?: string; voa?: "papel" | "folha" | "petala"; /** Entra varrendo: borrão de movimento de 3 quadros em volta do corte. */ varrida?: boolean; /** Desfoque do cenário, em px. */ desfoque?: number; /** Incenso apagado: cenário sem nada andando. */ semFumaca?: boolean }
export interface Cena { id: string; dur: number; planos: Plano[]; legendas: Legenda[]; /** Barra de confiança: valor a partir de cada quadro. */ barra?: ValorBarra[]; audio?: string; /** Quadro em que começa o glitch de 3 quadros. */ glitch?: number; /** Plaquinha de meses em cima da cabeça do primeiro ator do plano. */ contador?: (f: number) => number; /** Regra de câmera calma: no máximo 1 plano com câmera andando a cada 4, a 3 a 6% por segundo. */ calma?: boolean }
export const planoEm = (c: Cena, f: number): Plano => c.planos[Math.max(0, c.planos.findLastIndex((p) => p.f0 <= f))]!;
export const poseKeyEm = (a: AtorCena, f: number): PoseKey => a.keys[Math.max(0, a.keys.findLastIndex((k) => k.f <= f))]!;
export const camDoPlano = (p: Plano, f: number): Cam => { const c = camAt(p.cam, f); return p.tremor ? shake(c, f, p.tremor.f, p.tremor.amp, p.tremor.dur) : c; };
/** Perspectiva do CSS (`perspective(P) rotateX(incl)`): a mesma conta serve ao verificador. */
export const PERSP = 1600;
export const inclina = ([x, y]: [number, number], graus = 0): [number, number] => { const a = (graus * Math.PI) / 180, dy = y - H / 2, k = PERSP / (PERSP - dy * Math.sin(a)); return [W / 2 + (x - W / 2) * k, H / 2 + dy * Math.cos(a) * k]; };
