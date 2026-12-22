/** Peças comuns para corpos desenhados por pontos: membro que passa pelo cotovelo/joelho e tronco entre ombro e quadril. */
import type { ReactNode } from "react";
import { Tube } from "../engine/draw";
export type Pt = [number, number];
const n = (v: number) => +v.toFixed(1);
export const membro = (a: Pt, b: Pt, c: Pt) => `M${n(a[0])},${n(a[1])} Q${n(b[0] * 1.6 - (a[0] + c[0]) * 0.3)},${n(b[1] * 1.6 - (a[1] + c[1]) * 0.3)} ${n(c[0])},${n(c[1])}`;
export const Membro = ({ p, w, c, sh }: { p: [Pt, Pt, Pt]; w: number; c: string; sh: string }) => <Tube d={membro(...p)} w={w} fill={c} shade={sh} />;
export const angMao = (b: Pt, c: Pt) => n((Math.atan2(c[1] - b[1], c[0] - b[0]) * 180) / Math.PI);
/** Desenha no espaço do tronco: quadril em 0,0 e ombros em 0,-T. */
export function Tronco2({ o, q, children }: { o: Pt; q: Pt; children: (T: number) => ReactNode }) {
  const T = Math.hypot(o[0] - q[0], o[1] - q[1]), r = (Math.atan2(o[0] - q[0], q[1] - o[1]) * 180) / Math.PI;
  return <g transform={`translate(${q[0]} ${q[1]}) rotate(${n(r)})`}>{children(n(T))}</g>;
}
export const formaTronco = (T: number, sw: number, ww: number, hw: number, hem: number) =>
  `M${-sw * 0.36},${-T - 6} C${-sw * 0.75},${-T - 3} ${-sw},${-T * 0.97} ${-sw},${-T * 0.78} C${-sw},${-T * 0.5} ${-ww},${-T * 0.42} ${-ww},${-T * 0.2} L${-hw},${hem} Q0,${hem + 10} ${hw},${hem} L${ww},${-T * 0.2} C${ww},${-T * 0.42} ${sw},${-T * 0.5} ${sw},${-T * 0.78} C${sw},${-T * 0.97} ${sw * 0.75},${-T - 3} ${sw * 0.36},${-T - 6}Z`;
