/** ÂNCORAS: toda pose declara onde estão cabeça, pescoço, peito, mãos e pés. Nada é preso "no olho". */
import type { ReactNode } from "react";
export const ANCHORS = ["cabeca", "pescoco", "peito", "maoE", "maoD", "peE", "peD"] as const;
export type AnchorName = (typeof ANCHORS)[number];
export interface Anchor { x: number; y: number; rot: number; s: number }
export type Anchors = Record<AnchorName, Anchor>;
export const an = (x: number, y: number, rot = 0, s = 1): Anchor => ({ x, y, rot, s });

export interface Pose {
  id: string;
  anchors: Anchors;
  /** Desenho do corpo (atrás da cabeça) e o que passa na frente dela (mãos na cabeça, braço). */
  body: ReactNode;
  front?: ReactNode;
}
export function Attach({ pose, to, children }: { pose: Pose; to: AnchorName; children: ReactNode }) {
  const a = pose.anchors[to];
  if (!a) throw new Error(`pose "${pose.id}" sem a âncora "${to}"`);
  return <g transform={`translate(${a.x} ${a.y}) rotate(${a.rot}) scale(${a.s})`}>{children}</g>;
}
