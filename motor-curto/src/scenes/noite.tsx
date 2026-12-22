/** Monta o cenário rico: base, objetos por profundidade, coisas voando em 3 velocidades e luz do plano. */
import type { ReactNode } from "react";
import { Attach } from "../rig/anchors";
import { CASAL } from "../../library/characters/casal";
import { CabeloTras, Flor } from "../../library/characters/casalCabeca";
import { Faiscas } from "../engine/barra";
import { Layer, type Cam } from "../engine/camera";
import type { Plano } from "../engine/cena";
import { Part, rnd, useUid } from "../engine/draw";
import { H, W } from "../formato";
import { desenha, type Objeto } from "./objetos";
const POP = [0.25, 0.75, 1.18, 1.24, 1.12, 1, 0.96, 0.99];
function Obj({ o, f, piso }: { o: Objeto; f: number; piso: boolean }) {
  const n = o.entra === undefined ? 99 : f - o.entra; if (n < 0) return null;
  const alto = ["duvida", "coracaoNeon", "balao", "partido", "carta", "mariposa", "relogio", "quadro"].includes(o.t) ? 0 : o.t === "varal" ? 40 : -130, mesa = ["vela", "caneca", "gato"].includes(o.t), chao = piso && o.t !== "tapete";
  return <g transform={`translate(${o.x} ${o.y}) rotate(${o.rot ?? 0}) scale(${o.s ?? 1})`}>{chao && <ellipse cy={mesa ? 4 : 30} rx={mesa ? 100 : 160} ry={mesa ? 26 : 92} fill="#140c18" opacity={0.35} />}{mesa && !piso && <g><rect x={-150} y={0} width={300} height={24} fill="#2a1d33" stroke="#231a22" strokeWidth={5} /><path d="M-104,24 v44 l36,-44Z M104,24 v44 l-36,-44Z" fill="#2a1d33" stroke="#231a22" strokeWidth={5} strokeLinejoin="round" /></g>}<g transform={`translate(0 ${alto}) scale(${POP[n] ?? 1}) translate(0 ${-alto})`}>{desenha(o, f)}</g>{n < 22 && <Faiscas x={0} y={alto} n={n} q={22} />}</g>;
}
/** Papéis, folhas ou pétalas: a camada da frente passa só embaixo, longe dos rostos. */
function Voa({ f, tipo, k }: { f: number; tipo: NonNullable<Plano["voa"]>; k: 0 | 1 | 2 }) {
  const q = [9, 6, 4][k]!, v = [3.2, 8, 19][k]!, s = [0.5, 0.85, 1.7][k]!;
  return <g>{Array.from({ length: q }, (_, i) => {
    const r = (j: number) => rnd(i * 7 + j + k * 100), x = ((r(1) * 1700 + f * v * (0.8 + r(2) * 0.5)) % 1700) - 300, base = k === 2 ? 1500 + r(3) * 330 : 620 + r(3) * 1060, y = base + 60 * Math.sin(f / 14 + r(4) * 6), gira = f * (4 + r(5) * 5) + r(6) * 360, vira = Math.cos(f / (5 + r(7) * 4) + i);
    return <g key={i} transform={`translate(${x} ${y}) rotate(${gira}) scale(${s} ${s * (0.35 + 0.65 * Math.abs(vira))})`}>
      {tipo === "papel" ? <Part d="M-34,-44 H34 V44 H-34Z" fill="#fff4dc" shade="#cdb9b4" sx={8} w={4}><path d="M-20,-22H20M-20,-4H20M-20,14H8" stroke="#9b7f8f" strokeWidth={5} /></Part>
        : tipo === "folha" ? <Part d="M0,-50 C36,-24 30,28 0,50 C-30,28 -36,-24 0,-50Z" fill={i % 2 ? "#ff9f45" : "#e2574c"} shade="#a83a35" sx={8} w={4}><path d="M0,-44V50" stroke="#a83a35" strokeWidth={5} /></Part>
          : <Part d="M0,-34 C30,-34 34,10 0,36 C-34,10 -30,-34 0,-34Z" fill={i % 2 ? "#ff86a8" : "#e5487a"} shade="#b02a5c" sx={7} w={4} />}</g>;
  })}</g>;
}
/** Base do cenário: parede, teto (visto de baixo) ou piso (visto de cima). */
function Base({ tipo, luz }: { tipo: Plano["tipo"]; luz: string }): ReactNode {
  const id = useUid();
  if (tipo === "decima") return <g><rect x={-600} y={-600} width={2300} height={3200} fill="#5a3b48" />{Array.from({ length: 21 }, (_, i) => { const a = 540 + (i - 10) * 90, b = 540 + (i - 10) * 235; return <path key={i} d={`M${a},-600 L${b},2500`} stroke="#3c2634" strokeWidth={8} />; })}{Array.from({ length: 26 }, (_, i) => { const y = rnd(i) * 2300 - 200, k = (i % 20) - 10, t = (y + 600) / 3100, x0 = 540 + k * (90 + 145 * t), w = 90 + 145 * t; return <path key={i} d={`M${x0},${y}h${w}`} stroke="#3c2634" strokeWidth={7} />; })}<rect x={-600} y={-600} width={2300} height={3200} fill={luz} opacity={0.16} /></g>;
  const teto = tipo === "debaixo";
  return <g><linearGradient id={id} x2="0" y2="1"><stop stopColor="#3a2f58" /><stop offset=".55" stopColor="#5a4472" /><stop offset="1" stopColor="#3b2c4d" /></linearGradient>
    <rect x={-900} y={-900} width={2900} height={3800} fill={`url(#${id})`} />{Array.from({ length: 21 }, (_, i) => <rect key={i} x={-900 + i * 140} y={-900} width={62} height={3800} fill="#fff" opacity={0.03} />)}
    {teto && <g><rect x={-900} y={-900} width={2900} height={1240} fill="#2c2144" />{[-500, -160, 180, 520, 860, 1200].map((x) => <path key={x} d={`M${x},340 L${540 + (x - 540) * 2.4},-900 h90 L${x + 44},340Z`} fill="#4a3322" stroke="#231a22" strokeWidth={5} />)}<rect x={-900} y={330} width={2900} height={34} fill="#6d5686" stroke="#231a22" strokeWidth={5} /></g>}
    {tipo === "aberto" && <g><rect x={-900} y={1500} width={2900} height={1400} fill="#5a3b48" /><rect x={-900} y={1470} width={2900} height={36} fill="#6d5686" stroke="#231a22" strokeWidth={5} />{[1590, 1700, 1840].map((y) => <path key={y} d={`M-900,${y}H2000`} stroke="#3c2634" strokeWidth={7} />)}</g>}
    <rect x={-900} y={-900} width={2900} height={3800} fill={luz} opacity={0.13} /></g>;
}
/** Dália de costas para o over-the-shoulder: corpo e cabelo aprovados, só escurecidos e fora de foco. */
const Costas = () => { const p = CASAL.dalia.poses["chorando"]!; return <g transform="translate(105 2560) scale(2.7)" style={{ filter: "brightness(.62) blur(4px)" }}>{p.body}<Attach pose={p} to="cabeca"><CabeloTras q="dalia" sway={0} /><Part d="M-112,70 C-134,-90 -84,-172 0,-174 C84,-172 134,-90 112,70 Q0,110 -112,70Z" fill="#74301f" w={0}><path d="M-70,-110 C-40,-146 30,-150 66,-116 C30,-128 -30,-126 -70,-110Z" fill="#b5553a" /><path d="M0,-170V110 M-54,-150 C-70,-60 -62,20 -66,96 M54,-150 C70,-60 62,20 66,96" fill="none" stroke="#5a2418" strokeWidth={5} /></Part><Flor x={-82} y={-104} s={0.92} /></Attach></g>; };
const camada = (p: Plano, cam: Cam, f: number, a: number, b: number) => (p.objetos ?? []).filter((o) => o.d >= a && o.d < b).sort((x, y) => x.d - y.d).map((o, i) => <Layer key={`${o.t}${i}`} cam={cam} depth={o.d} blur={o.d > 1 ? 5 : p.tipo === "close" ? 4 : o.d < 0.6 ? 1.5 : 0}><Obj o={o} f={f} piso={p.tipo === "decima"} /></Layer>);
export const Tras = ({ p, cam, f }: { p: Plano; cam: Cam; f: number }) => <>
  <Layer cam={cam} depth={p.tipo === "aberto" || p.tipo === "decima" ? 0.9 : 0.4}><Base tipo={p.tipo} luz={p.luz!} /></Layer>
  {camada(p, cam, f, 0, 0.6)}{p.voa && <Layer cam={cam} depth={0.5} blur={2}><Voa f={f} tipo={p.voa} k={0} /></Layer>}{camada(p, cam, f, 0.6, 1.001)}{p.voa && <Layer cam={cam} depth={0.85}><Voa f={f} tipo={p.voa} k={1} /></Layer>}</>;
export const Frente = ({ p, cam, f }: { p: Plano; cam: Cam; f: number }) => <>
  {p.tipo === "ombro" && <Layer cam={cam} depth={1.25}><Costas /></Layer>}{camada(p, cam, f, 1.001, 9)}{p.voa && <Layer cam={cam} depth={1.5} blur={5}><Voa f={f} tipo={p.voa} k={2} /></Layer>}</>;
/** Luz colorida do plano e vinheta, por cima do mundo e por baixo da barra e da legenda. */
export const Clima = ({ p }: { p: Plano }) => { const a = useUid(), b = useUid(); return <g><radialGradient id={a} cx=".5" cy=".3" r=".8"><stop stopColor={p.luz} stopOpacity=".3" /><stop offset="1" stopColor={p.luz} stopOpacity="0" /></radialGradient><radialGradient id={b} r=".74"><stop offset=".5" stopColor="#0d0716" stopOpacity="0" /><stop offset="1" stopColor="#0d0716" stopOpacity=".72" /></radialGradient>
  <rect width={W} height={H} fill={`url(#${a})`} style={{ mixBlendMode: "soft-light" }} /><rect width={W} height={H} fill={`url(#${b})`} /></g>; };
