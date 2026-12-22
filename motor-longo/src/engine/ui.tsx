/** Etiqueta de nome com seta e cartão de idade. */
import { clamp } from "./draw";
export const FONT = "Luckiest Guy";
const popIn = (n: number) => (n < 0 ? 0 : [0.35, 0.8, 1.12, 1.06, 0.98][n] ?? 1);
export function Titulo({ x, y, size, fill, children, n, rot = 0, w = 0.16, anchor = "middle" }: { x: number; y: number; size: number; fill: string; children: string; n: number; rot?: number; w?: number; anchor?: "middle" | "start" }) {
  const s = popIn(n); if (!s) return null;
  const p = { fontFamily: FONT, fontSize: size, textAnchor: anchor, strokeLinejoin: "round" } as const;
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><text {...p} y={size * 0.06} stroke="#1b1220" strokeWidth={size * w} fill="#1b1220">{children}</text><text {...p} stroke="#1b1220" strokeWidth={size * w * 0.8} fill="#1b1220">{children}</text><text {...p} fill={fill}>{children}</text></g>;
}
/** `at`: ponto do rosto em pixels do quadro. A seta se desenha até perto dele. */
export function Etiqueta({ nome, at, n, dx = 330, dy = -120, len }: { nome: string; at: [number, number]; n: number; dx?: number; dy?: number; len: number }) {
  if (n < 0 || n >= len) return null;
  const x = at[0] + dx, y = at[1] + dy, out = clamp((len - n) / 4), t = clamp((n - 3) / 6), sgn = Math.sign(dx);
  const a = [x - sgn * 20, y + 34], b = [at[0] + sgn * 175, at[1] + 10], d = `M${a[0]},${a[1]} Q${a[0]! - sgn * 10},${b[1]} ${b[0]},${b[1]}`;
  const head = `M${b[0]! + sgn * 34},${b[1]! - 26} L${b[0]},${b[1]} L${b[0]! + sgn * 34},${b[1]! + 24}`;
  return <g opacity={out}>{([["#1b1220", 24], ["#ffffff", 11]] as [string, number][]).map(([c, w]) => <g key={c} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"><path d={d} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - t} opacity={t > 0 ? 1 : 0} />{t >= 1 && <path d={head} />}</g>)}<Titulo x={x} y={y} size={112} fill="#fff" n={n} rot={-3}>{nome}</Titulo></g>;
}
