/** Sala à noite: dois lados do mesmo cômodo. Luz quente do abajur, luz fria da janela, vinheta por cima. */
import type { ReactNode } from "react";
import { Layer, type Cam } from "../engine/camera";
import { INK, Line, Part, rnd } from "../engine/draw";
import { H, W } from "../formato";
const Defs = () => <defs>
  <linearGradient id="parede" x2="0" y2="1"><stop stopColor="#3a2f58" /><stop offset=".55" stopColor="#54406b" /><stop offset="1" stopColor="#3b2c4d" /></linearGradient>
  <linearGradient id="noite" x2="0" y2="1"><stop stopColor="#16275a" /><stop offset="1" stopColor="#3f5f9c" /></linearGradient>
  <radialGradient id="quente"><stop stopColor="#ffd98a" stopOpacity=".95" /><stop offset=".3" stopColor="#ffb75e" stopOpacity=".5" /><stop offset="1" stopColor="#ff9a4a" stopOpacity="0" /></radialGradient>
  <radialGradient id="fria"><stop stopColor="#9cc4ff" stopOpacity=".5" /><stop offset="1" stopColor="#6d9cff" stopOpacity="0" /></radialGradient>
  <radialGradient id="vinheta" cx=".5" cy=".5" r=".72"><stop offset=".5" stopColor="#0d0716" stopOpacity="0" /><stop offset="1" stopColor="#0d0716" stopOpacity=".78" /></radialGradient></defs>;
const Parede = () => <g><rect x={-500} y={-400} width={2100} height={2800} fill="url(#parede)" />{Array.from({ length: 15 }, (_, i) => <rect key={i} x={-460 + i * 140} y={-400} width={62} height={2800} fill="#fff" opacity={0.025} />)}</g>;
const Abajur = ({ x, y }: { x: number; y: number }) => <g><circle cx={x} cy={y} r={620} fill="url(#quente)" /><Line d={`M${x},${y + 60}V${y + 1200}`} w={18} c="#2a1d33" /><Part d={`M${x - 62},${y - 90} H${x + 62} L${x + 118},${y + 78} Q${x},${y + 100} ${x - 118},${y + 78}Z`} fill="#ffdf9e" shade="#f2a95a" sx={18} /></g>;
const Janela = ({ x, y }: { x: number; y: number }) => <g>
  <circle cx={x + 230} cy={y + 340} r={680} fill="url(#fria)" /><rect x={x - 22} y={y - 22} width={504} height={764} fill="#2b2038" stroke={INK} strokeWidth={6} /><rect x={x} y={y} width={460} height={720} fill="url(#noite)" />
  <circle cx={x + 330} cy={y + 120} r={44} fill="#f6f0d2" />
  {[0, 1, 2, 3, 4].map((i) => { const h = 210 + rnd(i + 3) * 230; return <g key={i}><rect x={x + i * 92} y={y + 720 - h} width={92} height={h} fill={i % 2 ? "#1b2550" : "#222e60"} />{Array.from({ length: 12 }, (_, k) => rnd(i * 20 + k) > 0.45 && <rect key={k} x={x + i * 92 + 14 + (k % 3) * 24} y={y + 745 - h + Math.floor(k / 3) * 44} width={13} height={20} fill="#ffd27a" />)}</g>; })}
  <path d={`M${x + 230},${y}V${y + 720}M${x},${y + 330}H${x + 460}`} stroke="#2b2038" strokeWidth={18} /></g>;
const Estante = ({ x, y }: { x: number; y: number }) => <g>{[0, 330].map((d, r) => <g key={d}><rect x={x} y={y + d} width={520} height={24} fill="#2a1d33" stroke={INK} strokeWidth={5} />{Array.from({ length: 9 }, (_, i) => { const h = 120 + rnd(i + r * 9) * 80; return i === 5 ? null : <rect key={i} x={x + 20 + i * 52} y={y + d - h} width={42} height={h} fill={["#c2574f", "#d99a45", "#3f8a86", "#7d5a9a"][(i + r) % 4]} stroke={INK} strokeWidth={5} />; })}</g>)}</g>;
export type NomeFundo = "sala-janela" | "sala-estante";
export function Sala({ lado, cam, blur }: { lado: NomeFundo; cam: Cam; blur: number }): ReactNode {
  return <><Defs /><Layer cam={cam} depth={0.5} blur={blur}><Parede />{lado === "sala-janela" ? <><Janela x={600} y={560} /><Abajur x={60} y={760} /></> : <><Estante x={-90} y={760} /><Abajur x={1010} y={640} /></>}</Layer></>;
}
/** Vai por cima dos personagens: banho de luz do abajur e vinheta. */
export const LuzEVinheta = ({ lado }: { lado: NomeFundo }) => <g><circle cx={lado === "sala-janela" ? 40 : 1040} cy={760} r={760} fill="url(#quente)" opacity={0.3} style={{ mixBlendMode: "soft-light" }} /><rect width={W} height={H} fill="url(#vinheta)" /></g>;
