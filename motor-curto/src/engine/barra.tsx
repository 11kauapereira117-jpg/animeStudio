/** BARRA DE CONFIANÇA: assinatura fixa da tela. Coração, trilho e %. Na mudança, o número estoura com faíscas. */
import { FAIXA_BARRA } from "../formato";
import { clamp, mix, rnd, useUid } from "./draw";
import { FONT } from "./ui";
export interface ValorBarra { f: number; v: number; /** A mudança racha a barra e o coração, e a rachadura fica. */ racha?: boolean }
const DUR = 14, INK = "#1b1220";
const cor = (v: number) => (v >= 55 ? ["#ff5f8f", "#ffa3bd"] : v >= 30 ? ["#ff8a3c", "#ffc07a"] : ["#e5383b", "#ff8a80"]) as [string, string];
const CORACAO = "M0,40 C-58,2 -50,-42 -22,-42 C-8,-42 0,-30 0,-24 C0,-30 8,-42 22,-42 C50,-42 58,2 0,40Z";
export function Barra({ valores, f }: { valores: ValorBarra[]; f: number }) {
  const id = useUid(), i = Math.max(0, valores.findLastIndex((k) => k.f <= f)), b = valores[i]!, a = valores[i - 1]?.v ?? b.v, n = i ? f - b.f : 999;
  const t = 1 - Math.pow(1 - clamp(n / DUR), 3), v = mix(a, b.v, t), cai = b.v < a, [c, luz] = cor(v);
  const cy = (FAIXA_BARRA.y0 + FAIXA_BARRA.y1) / 2, x0 = 178, L = 530, h = 42, nx = 835;
  const pop = [1.18, 1.42, 1.5, 1.42, 1.3, 1.2, 1.12, 1.06, 1.02][n] ?? 1, bate = 1 + 0.05 * Math.max(0, Math.sin((f / 24) * Math.PI * 2.2)), treme = n < 12 ? (12 - n) * 0.9 * Math.sin(n * 2.6) : 0;
  // o pedaço perdido fica claro por um instante e depois some
  const perdido = cai && n < 26 ? { x: x0 + (L * v) / 100, w: (L * (a - v)) / 100, o: clamp((26 - n) / 12) } : null;
  const rk = valores.findLast((k) => k.racha && k.f <= f), m = rk ? f - rk.f : -1, ab = clamp((m + 1) / 5), rx = x0 + (L * (rk?.v ?? 0)) / 100;
  return <g transform={m >= 0 && m < 10 ? `translate(${(10 - m) * 1.8 * Math.sin(m * 2.9)} ${(10 - m) * 1.2 * Math.cos(m * 3.7)})` : undefined}>
    <rect x={x0 - 40} y={cy - h / 2 - 7} width={L + 47} height={h + 14} rx={(h + 14) / 2} fill={INK} />
    <clipPath id={id}><rect x={x0 - 32} y={cy - h / 2} width={L + 32} height={h} rx={h / 2} /></clipPath>
    <g clipPath={`url(#${id})`}><rect x={x0 - 40} y={cy - h / 2} width={L + 47} height={h} fill="#4a3d57" />
      <rect x={x0 - 40} y={cy - h / 2} width={40 + (L * v) / 100} height={h} fill={c} /><rect x={x0 - 40} y={cy - h / 2 + 6} width={40 + (L * v) / 100} height={9} fill={luz} opacity={0.85} />
      {perdido && <rect x={perdido.x} y={cy - h / 2} width={perdido.w} height={h} fill="#fff4d6" opacity={perdido.o} />}</g>
    <g transform={`translate(${118 + treme} ${cy}) scale(${1.12 * bate * (n < 9 ? 1 + (pop - 1) * 0.45 : 1)})`}><path d={CORACAO} fill={c} stroke={INK} strokeWidth={9} strokeLinejoin="round" /><path d="M-30,-14 C-32,-26 -26,-32 -18,-32" fill="none" stroke={luz} strokeWidth={7} strokeLinecap="round" /></g>
    {rk && <g fill="none" strokeLinejoin="round" strokeLinecap="round">{[
      `M${rx - 6},${cy - 34} L${rx + 9},${cy - 12} L${rx - 9},${cy + 3} L${rx + 8},${cy + 34}`, `M${rx + 9},${cy - 12} L${rx + 44},${cy - 4} L${rx + 62},${cy - 20} L${rx + 92},${cy - 8}`, `M${rx - 9},${cy + 3} L${rx - 42},${cy + 10} L${rx - 60},${cy - 6}`, `M${rx + 44},${cy - 4} L${rx + 56},${cy + 22}`, "M121,155 L107,176 L128,192 L108,212 L118,236"].map((d) => <g key={d}><path d={d} stroke={INK} strokeWidth={9} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - ab} /><path d={d} stroke="#fff4d6" strokeWidth={2.5} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - ab} transform="translate(2 1)" /></g>)}</g>}
    {m >= 0 && m < 22 && Array.from({ length: 9 }, (_, i) => { const k = 12 + rnd(i + 5) * 12; return <path key={i} d={`M${-k},${-k * 0.5} L${k},${-k * 0.7} L${k * 0.4},${k}Z`} fill={i % 2 ? c : luz} stroke={INK} strokeWidth={4} opacity={clamp((22 - m) / 6)} transform={`translate(${rx + (rnd(i) - 0.5) * (60 + m * 16)} ${cy - 10 - m * (4 + rnd(i + 9) * 6) + m * m * 0.62}) rotate(${m * (rnd(i + 2) - 0.5) * 50})`} />; })}
    {n < 22 && <Faiscas x={nx} y={cy} n={n} />}
    <g transform={`translate(${nx + treme * 0.6} ${cy + 30}) scale(${pop})`}>{([[INK, 18], [n < 10 ? "#fff3b0" : "#ffffff", 0]] as [string, number][]).map(([k, w]) => <text key={w} textAnchor="middle" fontFamily={FONT} fontSize={86} fill={k} stroke={w ? k : "none"} strokeWidth={w} strokeLinejoin="round">{`${Math.round(v)}%`}</text>)}</g>
  </g>;
}
/** Faíscas: riscos que abrem do ponto, caem um pouco e somem. Sempre iguais no mesmo quadro. */
export const Faiscas = ({ x, y, n, q = 26 }: { x: number; y: number; n: number; q?: number }) => <g>{Array.from({ length: q }, (_, i) => {
  const ang = (i / q) * Math.PI * 2 + rnd(i) * 0.4, vida = 13 + rnd(i + 40) * 9, t = n / vida; if (t >= 1) return null;
  const vel = 120 + rnd(i + 80) * 120, r = (k: number) => 40 + vel * (1 - Math.pow(1 - clamp(k), 2.4)), p = (k: number): [number, number] => [x + Math.cos(ang) * r(k), y + Math.sin(ang) * r(k) * 0.8 + 46 * k * k];
  const [x1, y1] = p(t), [x0, y0] = p(t - 0.16), w = (1 - t) * (i % 3 ? 8 : 13) + 1;
  return <g key={i} strokeLinecap="round" opacity={clamp((1 - t) * 2.4)}><path d={`M${x0},${y0}L${x1},${y1}`} stroke="#ff8a2e" strokeWidth={w + 5} /><path d={`M${x0},${y0}L${x1},${y1}`} stroke="#fff3b0" strokeWidth={w} /></g>;
})}</g>;
