/** Câmera 2.5D. Mundo de 1080x1920; cada camada anda e cresce conforme a profundidade (1 = personagem). */
import type { ReactNode } from "react";
import { H, W } from "../formato";
import { clamp, mix } from "./draw";

const CX = W / 2, CY = H / 2;

export interface Cam { x: number; y: number; z: number }
export interface CamKey extends Cam { f: number; ease?: "suave" | "linear" | "chega" }
const EASE = {
  linear: (t: number) => t,
  suave: (t: number) => t * t * t * (t * (6 * t - 15) + 10),
  chega: (t: number) => 1 - Math.pow(1 - t, 3),
};
export function camAt(keys: CamKey[], f: number): Cam {
  const i = Math.max(0, keys.findLastIndex((k) => k.f <= f)), a = keys[i]!, b = keys[i + 1];
  if (!b) return a;
  const t = EASE[b.ease ?? "suave"](clamp((f - a.f) / (b.f - a.f)));
  return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), z: a.z * Math.pow(b.z / a.z, t) };
}
/** Tremor: só para impacto. Some sozinho. */
export const shake = (c: Cam, f: number, at: number, amp = 14, dur = 12): Cam => {
  if (f < at || f >= at + dur) return c;
  const k = amp * Math.pow(1 - (f - at) / dur, 2), n = f - at;
  return { ...c, x: c.x + k * Math.sin(n * 2.4), y: c.y + k * Math.cos(n * 3.1) };
};
const zoomOf = (c: Cam, depth: number) => 1 + (c.z - 1) * (0.3 + 0.7 * depth);
/** Ponto do mundo -> pixel do quadro (para prender etiqueta e para o QA). */
export const project = (c: Cam, x: number, y: number, depth = 1): [number, number] => {
  const z = zoomOf(c, depth);
  return [CX + z * (x - CX - (c.x - CX) * depth), CY + z * (y - CY - (c.y - CY) * depth)];
};
export function Layer({ cam, depth, blur = 0, children }: { cam: Cam; depth: number; blur?: number; children: ReactNode }) {
  const z = zoomOf(cam, depth);
  const tx = CX - z * (CX + (cam.x - CX) * depth), ty = CY - z * (CY + (cam.y - CY) * depth);
  return <g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${z.toFixed(4)})`} style={blur ? { filter: `blur(${blur}px)` } : undefined}>{children}</g>;
}
