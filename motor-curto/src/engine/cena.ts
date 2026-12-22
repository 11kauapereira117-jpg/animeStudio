/** Uma cena é só dado: planos, atores e legendas. O desenho e o verificador leem a mesma descrição. */
import type { CharacterDef, PoseKey } from "../rig/Actor";
import type { FaceState } from "../rig/face";
import type { CamKey } from "./camera";
import type { ValorBarra } from "./barra";
import type { Legenda } from "./legenda";
export type Tipo = "aberto" | "medio" | "close";
export interface AtorCena { def: CharacterDef; keys: PoseKey[]; x: number; y: number; s?: number; face: (f: number) => FaceState; seed?: number; pulo?: boolean; bob?: (f: number) => number }
export interface Plano { id: string; f0: number; tipo: Tipo; fundo: string; cam: CamKey[]; atores: AtorCena[] }
export interface Cena { id: string; dur: number; planos: Plano[]; legendas: Legenda[]; /** Barra de confiança: valor a partir de cada quadro. */ barra?: ValorBarra[]; audio?: string }
export const planoEm = (c: Cena, f: number): Plano => c.planos[Math.max(0, c.planos.findLastIndex((p) => p.f0 <= f))]!;
export const poseKeyEm = (a: AtorCena, f: number): PoseKey => a.keys[Math.max(0, a.keys.findLastIndex((k) => k.f <= f))]!;
