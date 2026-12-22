/** Personagem em cena: pose inteira segurada, troca com "pop" de 4 quadros, respiração, piscar e rosto. */
import type { ReactNode } from "react";
import { Attach, type AnchorName, type Pose } from "./anchors";
import type { Caixa } from "../formato";
import type { FaceState } from "./face";

/** Medidas da cabeça no espaço dela (antes da escala da âncora). O verificador 9:16 usa isto. */
export interface MedidasCabeca { rosto: Caixa; cabeca: Caixa; olhos: { gap: number; y: number; r: number } }
export interface CharacterDef {
  id: string;
  medidas?: MedidasCabeca;
  poses: Record<string, Pose>;
  /** Peças presas à cabeça: atrás do corpo e na frente. `sway` em graus. */
  headBack: (st: FaceState, sway: number) => ReactNode;
  head: (st: FaceState, sway: number) => ReactNode;
}
export interface PoseKey { f: number; pose: string }
/** Piscada de 5 quadros: meio, fechado, fechado, fechado, meio. */
export const blinkEyes = (f: number, seed: number): "meio" | "fechado" => { const n = (f + seed * 17) % 74; return n < 61 || n >= 64 ? "meio" : "fechado"; };
export const blinkAt = (f: number, seed = 0) => { const n = (f + seed * 17) % 74; return n >= 60 && n < 65; };

export function Actor({ def, keys, f, x, y, s = 1, face, bob = 0, blink = true, props = {}, seed = 0, shadow = 190, pulo = true, fase = 0 }: {
  def: CharacterDef; keys: PoseKey[]; f: number; x: number; y: number; s?: number; face: FaceState; bob?: number; blink?: boolean; props?: Partial<Record<AnchorName, ReactNode>>; seed?: number; shadow?: number; /** false: troca de pose seca, sem o "pop" de escala. */ pulo?: boolean; fase?: number;
}) {
  const k = keys[Math.max(0, keys.findLastIndex((q) => q.f <= f))]!, pose = def.poses[k.pose];
  if (!pose) throw new Error(`${def.id}: pose "${k.pose}" não existe`);
  const n = f - k.f, first = k === keys[0];
  const pop = first || !pulo ? 0 : [-0.07, -0.02, 0.035, 0.015][n] ?? 0;
  const breath = 0.007 * Math.sin((f / 24) * Math.PI * 0.8 + fase);
  const st = blink && face.eyes !== "surpreso" && blinkAt(f, seed) ? { ...face, eyes: blinkEyes(f, seed) } : face;
  const sway = 2.2 * Math.sin(f / 15 + seed) + (first || !pulo ? 0 : 7 * Math.exp(-n / 7) * Math.cos(n / 2.6));
  const sy = 1 + pop + breath, sx = 1 - pop * 0.7 - breath * 0.4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={shadow} ry={shadow === 190 ? 20 : shadow * 0.13} fill="#140c18" opacity={0.42} />
      <g transform={`scale(${sx.toFixed(4)} ${sy.toFixed(4)})`}>
        <Attach pose={pose} to="cabeca">{def.headBack(st, sway)}</Attach>
        {pose.body}
        {(Object.keys(props) as AnchorName[]).map((a) => <Attach key={a} pose={pose} to={a}>{props[a]}</Attach>)}
        <Attach pose={pose} to="cabeca"><g transform={`translate(0 ${(-bob * 7).toFixed(2)}) rotate(${(bob * 2.2).toFixed(2)})`}>{def.head(st, sway)}</g></Attach>
        {pose.front}
      </g>
    </g>
  );
}
