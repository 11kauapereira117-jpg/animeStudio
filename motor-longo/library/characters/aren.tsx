/** Aren: corpo em 5 idades e 8 poses. Cada pose é um desenho fixo, montado uma vez a partir das medidas da idade e das âncoras. */
import type { ReactNode } from "react";
import { Line, Part, Tube } from "../../src/engine/draw";
import { an, Attach, type Anchor, type Pose } from "../../src/rig/anchors";
import type { CharacterDef } from "../../src/rig/Actor";
import { CabecaFrente, CabecaLado, CabelosTras, Lagrimas, PELE, RIM, type Idade } from "./arenCabeca";
import type { FaceState } from "../../src/rig/face";
import { Fist, OpenHand, PointHand } from "../../src/rig/hands";

export interface ArenPose extends Pose { view: "frente" | "lado"; face: FaceState; tears?: boolean }
interface Med { head: number; neck: number; T: number; sw: number; ww: number; hw: number; hem: number; U: number; F: number; aw: number; thigh: number; shin: number; lw: number; foot: number; hand: number }
const M: Record<Idade, Med> = {
  0: { head: 0.78, neck: 74, T: 96, sw: 46, ww: 56, hw: 52, hem: 12, U: 34, F: 32, aw: 30, thigh: 26, shin: 24, lw: 36, foot: 14, hand: 0.58 },
  7: { head: 0.9, neck: 92, T: 118, sw: 58, ww: 56, hw: 68, hem: 44, U: 54, F: 50, aw: 32, thigh: 56, shin: 50, lw: 38, foot: 20, hand: 0.68 },
  12: { head: 0.86, neck: 98, T: 148, sw: 70, ww: 56, hw: 64, hem: 30, U: 72, F: 66, aw: 34, thigh: 84, shin: 78, lw: 42, foot: 22, hand: 0.76 },
  17: { head: 0.82, neck: 106, T: 186, sw: 96, ww: 68, hw: 78, hem: 52, U: 90, F: 84, aw: 44, thigh: 114, shin: 108, lw: 52, foot: 26, hand: 0.9 },
  25: { head: 0.8, neck: 116, T: 218, sw: 126, ww: 84, hw: 88, hem: 30, U: 100, F: 94, aw: 58, thigh: 124, shin: 118, lw: 64, foot: 30, hand: 1.08 },
};
type HandK = "punho" | "aberta" | "aponta";
interface Arm { u: number; f: number; h: HandK; front?: boolean }
interface Spec { view?: "lado"; lean?: number; aE: Arm; aD: Arm; lE: [number, number]; lD: [number, number]; air?: number; headRot?: number; headDx?: number; headDy?: number; sit?: boolean; face: FaceState; tears?: boolean }
const rad = Math.PI / 180;
type P = [number, number];
const add = (p: P, len: number, deg: number): P => [p[0] + len * Math.sin(deg * rad), p[1] + len * Math.cos(deg * rad)];
const n = (v: number) => +v.toFixed(1);

/* ---- roupa por idade: cor da camisa, calça, bota e o que vai por cima do tronco ---- */
const O = {
  0: { top: "#e9dcc0", topS: "#c3ab92", leg: "#e9dcc0", legS: "#c3ab92", boot: "#e9dcc0", bootS: "#c3ab92", fore: "#e9dcc0", foreS: "#c3ab92" },
  7: { top: "#cdb68d", topS: "#a08565", leg: "#5d5568", legS: "#433c50", boot: "#7a5138", bootS: "#573726", fore: PELE.c, foreS: PELE.sh },
  12: { top: "#e0d2b2", topS: "#b59f86", leg: "#5b6152", legS: "#41473d", boot: "#6b4632", bootS: "#4a2f23", fore: PELE.c, foreS: PELE.sh },
  17: { top: "#56607a", topS: "#3c4459", leg: "#46414f", legS: "#312d3a", boot: "#553a2d", bootS: "#39261f", fore: "#56607a", foreS: "#3c4459" },
  25: { top: "#7f869c", topS: "#565c74", leg: "#3e3b4a", legS: "#2a2833", boot: "#6d7389", bootS: "#484d62", fore: "#7f869c", foreS: "#565c74" },
} as const;
const RED = "#c8472f", REDS = "#8e2d25", LEA = "#74482f", LEAS = "#502f21", GOLD = "#e0ad4a", GOLDS = "#a87428", BRASA = "#ff8a2e";

function torsoPath(m: Med, side: boolean) {
  const { T, sw, ww, hw, hem } = m;
  if (side) { const d = sw * 0.62; return `M${n(-d * 0.45)},${-T} C${n(-d * 1.2)},${n(-T * 0.96)} ${n(-d * 1.15)},${n(-T * 0.5)} ${n(-d * 0.92)},${n(-T * 0.2)} L${n(-hw * 0.7)},${hem} Q0,${hem + 9} ${n(hw * 0.7)},${hem} L${n(d * 0.95)},${n(-T * 0.2)} C${n(d * 1.3)},${n(-T * 0.5)} ${n(d * 1.2)},${n(-T * 0.95)} ${n(d * 0.45)},${-T}Z`; }
  const k = sw * 0.34;
  return `M${n(-k)},${-T - 4} C${n(-sw * 0.7)},${-T} ${-sw},${n(-T * 0.97)} ${n(-sw)},${n(-T * 0.8)} C${n(-sw * 0.98)},${n(-T * 0.55)} ${-ww},${n(-T * 0.4)} ${-ww},${n(-T * 0.2)} L${-hw},${hem} Q0,${hem + 10} ${hw},${hem} L${ww},${n(-T * 0.2)} C${ww},${n(-T * 0.4)} ${n(sw * 0.98)},${n(-T * 0.55)} ${n(sw)},${n(-T * 0.8)} C${sw},${n(-T * 0.97)} ${n(sw * 0.7)},${-T} ${n(k)},${-T - 4}Z`;
}
const Belt = ({ y, w, h, c = LEA, s = LEAS, buckle = true }: { y: number; w: number; h: number; c?: string; s?: string; buckle?: boolean }) => <g><Part d={`M${-w},${y} Q0,${y + 8} ${w},${y} V${y + h} Q0,${y + h + 8} ${-w},${y + h}Z`} fill={c} shade={s} sx={8} sy={3} />{buckle && <Part d={`M${-h * 0.6},${y + 1} h${h * 1.2} v${h + 7} h${-h * 1.2}Z`} fill={GOLD} shade={GOLDS} sx={4} sy={4} />}</g>;
function Roupa({ id, m, side }: { id: Idade; m: Med; side: boolean }) {
  const { T, sw, ww, hw, hem } = m, o = O[id], bw = side ? sw * 0.6 : ww + 2;
  return (
    <g>
      <Part d={torsoPath(m, side)} fill={o.top} shade={o.topS} rim={RIM} sx={side ? -14 : 16}>
        {id === 7 && <path d={`M${-hw * 0.62},${-T * 0.02} l26,4 l-3,26 l-26,-4Z`} fill={RED} stroke={REDS} strokeWidth={3} strokeDasharray="5 4" />}
        {id === 17 && <path d={`M-140,-40 L40,-220 M-100,20 L120,-200 M-40,40 L160,-160 M140,-40 L-40,-220 M100,20 L-120,-200 M40,40 L-160,-160`} stroke={o.topS} strokeWidth={4} opacity={0.75} />}
      </Part>
      {id === 0 && <><Line d={`M0,${-T + 8} V${-10}`} w={3} c={o.topS} />{[0.7, 0.45, 0.2].map((k) => <circle key={k} cx={side ? 20 : 0} cy={-T * k} r={4.5} fill={RED} />)}</>}
      {id === 7 && <><Line d={`M${side ? 14 : -12},${-T - 2} L${side ? 22 : 0},${-T + 26} L${side ? 26 : 12},${-T - 2}`} w={4} /><Belt y={-T * 0.2} w={bw} h={11} c="#b79660" s="#8a6d42" buckle={false} /><Line d={`M${bw * 0.4},${-T * 0.2 + 14} l-5,26 M${bw * 0.4 + 5},${-T * 0.2 + 14} l8,22`} w={6} c="#8a6d42" /></>}
      {id === 12 && <>
        {side ? <Part d={`M${-sw * 0.3},${-T} C${-sw * 0.8},${-T * 0.9} ${-sw * 0.72},${-T * 0.4} ${-sw * 0.62},${hem - 12} H${sw * 0.3} C${sw * 0.44},${-T * 0.4} ${sw * 0.4},${-T * 0.8} ${sw * 0.2},${-T}Z`} fill={LEA} shade={LEAS} sx={-10} />
          : [-1, 1].map((s) => <Part key={s} d={`M${s * sw * 0.3},${-T - 4} L${s * sw * 0.86},${-T * 0.93} C${s * sw * 0.8},${-T * 0.6} ${s * (ww + 5)},${-T * 0.4} ${s * (ww + 4)},${-T * 0.2} L${s * (hw + 3)},${hem - 12} L${s * 16},${hem - 4} L${s * 13},${-T * 0.6}Z`} fill={LEA} shade={LEAS} sx={s < 0 ? 6 : 12} />)}
        <Belt y={-T * 0.17} w={bw + 3} h={13} c="#3d2a26" s="#2a1b19" />
        {/* queimado do treino */}
        {!side && [[34, -30, 11], [46, -14, 7], [28, -10, 5]].map(([x, y, r]) => <g key={x}><ellipse cx={x} cy={hem + y! - 6} rx={r} ry={r! * 0.8} fill="#2a1a18" /><ellipse cx={x! - 1} cy={hem + y! - 6} rx={r! * 0.5} ry={r! * 0.36} fill="#e0d2b2" /></g>)}</>}
      {id === 17 && <><Belt y={-T * 0.18} w={bw + 3} h={17} /><Line d={side ? "" : `M${-ww * 0.2},${-T * 0.1 + 14} L${-hw * 0.3},${hem + 4}`} w={4} c={o.topS} /></>}
      {id === 25 && <>
        <path d={side ? `M${sw * 0.2},${-T * 0.9} L${sw * 0.42},${-T * 0.7} L${sw * 0.24},${-T * 0.56} L${sw * 0.5},${-T * 0.36}` : `M-14,${-T * 0.86} L10,${-T * 0.72} L-10,${-T * 0.6} L16,${-T * 0.42} M10,${-T * 0.72} L46,${-T * 0.66} L62,${-T * 0.76} M-10,${-T * 0.6} L-44,${-T * 0.52} L-58,${-T * 0.6}`} fill="none" stroke="#c23f1c" strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" />
        <path d={side ? `M${sw * 0.2},${-T * 0.9} L${sw * 0.42},${-T * 0.7} L${sw * 0.24},${-T * 0.56} L${sw * 0.5},${-T * 0.36}` : `M-14,${-T * 0.86} L10,${-T * 0.72} L-10,${-T * 0.6} L16,${-T * 0.42} M10,${-T * 0.72} L46,${-T * 0.66} L62,${-T * 0.76} M-10,${-T * 0.6} L-44,${-T * 0.52} L-58,${-T * 0.6}`} fill="none" stroke="#ffc259" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
        {!side && <Line d={`M${-ww * 0.9},${-T * 0.32} Q0,${-T * 0.24} ${ww * 0.9},${-T * 0.32}`} w={4} />}
        <Belt y={-T * 0.17} w={bw + 3} h={19} c="#3d2a26" s="#2a1b19" />
        {(side ? [0] : [-1, 1]).map((s) => <Part key={s} d={side ? `M-34,${-4} H38 L34,${hem + 34} L0,${hem + 48} L-34,${hem + 34}Z` : `M${s * 14},-4 L${s * (hw + 6)},-8 L${s * (hw + 12)},${hem + 26} L${s * 58},${hem + 46} L${s * 18},${hem + 26}Z`} fill={o.top} shade={o.topS} sx={10} />)}
        {!side && <Part d={`M-20,-2 H20 L16,${hem + 58} L0,${hem + 74} L-16,${hem + 58}Z`} fill={RED} shade={REDS} sx={8} />}</>}
    </g>);
}
/** Lenço/cachecol vermelho: cor que acompanha o Aren em todas as idades. Vai entre o tronco e a cabeça. */
function Lenco({ id, m, side }: { id: Idade; m: Med; side: boolean }) {
  const y = -m.T, w = m.sw * (side ? 0.5 : 0.62);
  if (id === 7) return null;
  if (id === 0) return <Part d={`M${-w},${y - 6} Q0,${y + 14} ${w},${y - 6} Q${w * 0.8},${y + 44} 0,${y + 50} Q${-w * 0.8},${y + 44} ${-w},${y - 6}Z`} fill={RED} shade={REDS} sx={8} />;
  if (id === 25) return side ? null : <Part d={`M${-w},${y - 18} Q0,${y + 16} ${w},${y - 18} L${w * 0.8},${y + 16} Q0,${y + 40} ${-w * 0.8},${y + 16}Z`} fill={RED} shade={REDS} sx={12} />;
  return <g>{id === 17 && <Part d={side ? `M${-w * 0.6},${y} C${-w * 2.2},${y - 6} ${-w * 3.2},${y + 24} ${-w * 4.2},${y + 14} C${-w * 3.6},${y + 44} ${-w * 1.8},${y + 46} ${-w * 0.4},${y + 26}Z` : `M${w * 0.3},${y + 10} C${w * 0.7},${y + 40} ${w * 0.5},${y + 70} ${w * 0.8},${y + 98} L${w * 0.2},${y + 104} C0,${y + 70} ${w * 0.1},${y + 40} ${-w * 0.1},${y + 16}Z`} fill={RED} shade={REDS} sx={8} />}<Part d={`M${-w * 1.05},${y - 12} Q0,${y + 10} ${w * 1.05},${y - 12} C${w * 1.25},${y + 6} ${w},${y + 24} ${w * 0.4},${y + 28} Q0,${y + 36} ${-w * 0.4},${y + 28} C${-w},${y + 24} ${-w * 1.25},${y + 6} ${-w * 1.05},${y - 12}Z`} fill={RED} shade={REDS} sx={10} />{id === 12 && !side && <Part d={`M-9,${y + 24} H9 L16,${y + 56} L0,${y + 46} L-14,${y + 58}Z`} fill={RED} shade={REDS} sx={6} />}</g>;
}
const Capa = ({ m, side, wind }: { m: Med; side: boolean; wind: number }) => side
  ? <Part d={`M${m.sw * 0.2},${-m.T - 6} C${-m.sw * 0.8},${-m.T} ${-m.sw * 0.9 - wind * 0.4},${-m.T * 0.3} ${-m.sw * 0.8 - wind},${m.thigh + 40 - wind * 0.5} Q${-m.sw * 0.4 - wind * 0.7},${m.thigh + 60 - wind * 0.3} ${-10 - wind * 0.3},${m.thigh + 40}Z`} fill={RED} shade={REDS} sx={-24} />
  : <Part d={`M${-m.sw * 0.6},${-m.T} C${-m.sw * 1.35},${-m.T * 0.8} ${-m.sw * 1.3},${m.thigh * 0.4} ${-m.sw * 1.42},${m.thigh + 74} L${-m.sw * 0.9},${m.thigh + 58} L${-m.sw * 0.4},${m.thigh + 80} H${m.sw * 0.4} L${m.sw * 0.9},${m.thigh + 58} L${m.sw * 1.42},${m.thigh + 74} C${m.sw * 1.3},${m.thigh * 0.4} ${m.sw * 1.35},${-m.T * 0.8} ${m.sw * 0.6},${-m.T}Z`} fill={RED} shade={REDS} sx={26} />;

function Bota({ id, m, side, s }: { id: Idade; m: Med; side: boolean; s: number }) {
  const o = O[id], w = m.lw * 0.66, h = m.foot, up = id === 0 ? 4 : m.shin * (id === 7 ? 0.3 : 0.52);
  // âncora do pé: tornozelo em 0,0; sola em +foot
  return <g transform={side ? undefined : `scale(${s} 1)`}><Part d={side ? `M${-w},${-up} H${w} L${w},${-h * 0.2} C${w * 1.6},${h * 0.05} ${w * 2.3},${h * 0.2} ${w * 2.2},${h} H${-w * 1.05}Z` : `M${-w},${-up} H${w} L${w},${-h * 0.1} C${w * 1.7},${h * 0.1} ${w * 1.8},${h * 0.5} ${w * 1.6},${h} H${-w * 1.05} C${-w * 1.2},${h * 0.4} ${-w},0 ${-w},${-up}Z`} fill={o.boot} shade={o.bootS} sx={10} />
    {id > 0 && <Line d={side ? `M${-w},${h * 0.62} H${w * 2.1}` : `M${-w * 1.05},${h * 0.62} H${w * 1.62}`} w={5} />}{(id === 12 || id === 17) && <Tube d={`M${-w},${-up + 5} H${w}`} w={9} fill={o.bootS} shade={o.bootS} cap="butt" />}{id === 25 && <Part d={`M${-w * 1.1},${-up - 12} Q0,${-up - 34} ${w * 1.1},${-up - 12} L${w * 0.8},${-up + 14} H${-w * 0.8}Z`} fill={o.boot} shade={o.bootS} sx={8} />}</g>;
}
const Mao = ({ h, flip, luva }: { h: HandK; flip: boolean; luva: boolean }) => { const k = luva ? { c: "#565c74", sh: "#3c4155" } : PELE; return <g transform={flip ? "scale(1 -1)" : undefined}>{h === "punho" ? <Fist k={k} /> : h === "aberta" ? <OpenHand k={k} /> : <PointHand k={k} />}</g>; };

function monta(id: Idade, nome: string, sp: Spec): ArenPose {
  const m = M[id], o = O[id], side = sp.view === "lado", lean = sp.lean ?? 0;
  const drop = ([a, b]: [number, number]) => m.thigh * Math.cos(a * rad) + m.shin * Math.cos(b * rad) + m.foot;
  const hip: P = [0, sp.sit ? -m.lw * 0.62 : -Math.max(drop(sp.lE), drop(sp.lD)) - (sp.air ?? 0)];
  const T2W = ([x, y]: P): P => [hip[0] + x * Math.cos(lean * rad) - y * Math.sin(lean * rad), hip[1] + x * Math.sin(lean * rad) + y * Math.cos(lean * rad)];
  const arm = (a: Arm, s: -1 | 1) => {
    const sh = T2W(side ? [s * -4, -m.T * 0.82] : [s * (m.sw - m.aw * 0.42), -m.T * 0.83]), k = side ? 1 : s;
    const el = add(sh, m.U, a.u * k), hd = add(el, m.F, a.f * k), dir = 90 - a.f * k;
    return { a, s, sh, el, hd, anchor: an(n(hd[0]), n(hd[1]), n(dir), m.hand) };
  };
  const leg = ([a, b]: [number, number], s: -1 | 1) => {
    const h: P = [hip[0] + (side ? s * 5 : s * m.hw * 0.5), hip[1] - 6], k = side ? 1 : s, kn = add(h, m.thigh, a * k), ft = add(kn, m.shin, b * k);
    return { s, h, kn, ft, anchor: an(n(ft[0]), n(ft[1]) + (side ? 0 : 0), side ? n(-b * 0.8) : 0) };
  };
  const E = arm(sp.aE, -1), D = arm(sp.aD, 1), lE = leg(sp.lE, -1), lD = leg(sp.lD, 1);
  const nk = T2W([side ? 6 : 0, -m.T]), hd = T2W([side ? 10 : 0, -m.T]);
  const p: ArenPose = {
    id: nome, view: side ? "lado" : "frente", face: sp.face, ...(sp.tears ? { tears: true } : {}), body: null,
    anchors: { cabeca: an(n(hd[0] + (sp.headDx ?? 0)), n(hd[1] - m.neck * 0.86 + (sp.headDy ?? 0)), sp.headRot ?? 0, m.head), pescoco: an(n(nk[0]), n(nk[1])), peito: an(...(T2W([0, -m.T * 0.6]).map(n) as P)), maoE: E.anchor, maoD: D.anchor, peE: lE.anchor, peD: lD.anchor },
  };
  const Perna = ({ l, far }: { l: typeof lE; far?: boolean }) => <g>
    <Tube d={`M${n(l.h[0])},${n(l.h[1])} Q${n(l.kn[0])},${n(l.kn[1])} ${n(l.ft[0])},${n(l.ft[1] - 4)}`} w={m.lw} fill={far ? o.legS : o.leg} shade={o.legS} />
    <Attach pose={p} to={l.s < 0 ? "peE" : "peD"}><Bota id={id} m={m} side={side} s={l.s} /></Attach></g>;
  const Sentado = () => <g>{[-1, 1].map((s) => <g key={s}><Tube d={`M${s * m.hw * 0.5},${n(hip[1])} Q${s * m.hw * 1.1},${n(hip[1] - 8)} ${s * m.hw * 1.35},${n(-m.lw * 0.45)}`} w={m.lw * 1.05} fill={o.leg} shade={o.legS} /><g transform={`translate(${s * m.hw * 1.45} ${n(-m.lw * 0.62)}) scale(${s} 1)`}><Part d="M-18,-22 C-4,-34 22,-28 24,-6 C26,14 14,24 -4,22 C-20,18 -26,-8 -18,-22Z" fill={PELE.c} shade={PELE.sh} sx={6} /><Line d="M10,-20 q6,2 5,7 M17,-10 q5,3 3,8" w={3} /></g></g>)}</g>;
  const Braco = ({ q, far }: { q: typeof E; far?: boolean }) => {
    const [a, b, c] = [q.sh, q.el, q.hd], mid: P = [a[0] + (b[0] - a[0]) * 0.62, a[1] + (b[1] - a[1]) * 0.62], bare = id === 7 || id === 12, cut: P = id === 7 ? mid : b;
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) / rad;
    return <g opacity={1}>
      <Tube d={bare ? `M${n(a[0])},${n(a[1])} Q${n(b[0])},${n(b[1])} ${n(c[0])},${n(c[1])}` : `M${n(a[0])},${n(a[1])} Q${n(b[0])},${n(b[1])} ${n(c[0])},${n(c[1])}`} w={bare ? m.aw * 0.76 : m.aw} fill={far ? o.foreS : o.fore} shade={o.foreS} />
      {bare && <><Tube d={`M${n(a[0])},${n(a[1])} L${n(cut[0])},${n(cut[1])}`} w={m.aw} fill={far ? o.topS : o.top} shade={o.topS} /></>}
      {(id === 17 || id === 25) && <g transform={`translate(${n((b[0] * 0.42 + c[0] * 0.58))} ${n((b[1] * 0.42 + c[1] * 0.58))}) rotate(${n(Math.atan2(c[1] - b[1], c[0] - b[0]) / rad)})`}><Part d={`M${-m.F * 0.26},${-m.aw * 0.62} Q0,${-m.aw * 0.76} ${m.F * 0.3},${-m.aw * 0.54} V${m.aw * 0.54} Q0,${m.aw * 0.76} ${-m.F * 0.26},${m.aw * 0.62}Z`} fill={id === 17 ? LEA : "#8f96ac"} shade={id === 17 ? LEAS : "#565c74"} sx={7} sy={7} /><Line d={`M${-m.F * 0.08},${-m.aw * 0.66} V${m.aw * 0.66} M${m.F * 0.14},${-m.aw * 0.6} V${m.aw * 0.6}`} w={3} /></g>}
      {/* costura do ombro: apaga o contorno interno para o braço nascer do tronco */}
      {q.a.front && (id === 7 || id === 17 || id === 0) && <circle cx={n(a[0] - (side ? 0 : q.s * m.aw * 0.2))} cy={n(a[1] - 1)} r={m.aw * 0.47} fill={o.top} />}
      <Attach pose={p} to={q.s < 0 ? "maoE" : "maoD"}><Mao h={q.a.h} flip={side ? false : q.s < 0} luva={id === 25} /></Attach>
      {id === 25 && <g transform={`translate(${n(a[0])} ${n(a[1])}) rotate(${side ? 0 : n((ang - 90) * 0.35)})`}><Part d="M-52,20 C-60,-34 -22,-56 6,-52 C44,-50 60,-16 50,22 C26,36 -28,36 -52,20Z" fill="#8f96ac" shade="#565c74" rim={RIM} sx={12} sy={10} /><Line d="M-50,4 Q0,24 52,4 M-44,-16 Q2,2 48,-16" w={4} /></g>}
      {id === 17 && q.s === (side ? 1 : -1) && <g transform={`translate(${n(a[0])} ${n(a[1])})`}><Part d="M-34,18 C-40,-24 -14,-38 6,-34 C30,-32 40,-8 34,20 C16,30 -16,30 -34,18Z" fill={LEA} shade={LEAS} sx={9} sy={8} /><Line d="M-32,2 Q2,16 34,2" w={4} />{[-18, 2, 22].map((x) => <circle key={x} cx={x} cy={-12 + Math.abs(x) * 0.15} r={4} fill={GOLD} />)}</g>}
    </g>; };
  const pesc: ReactNode = <Tube d={`M${n(nk[0])},${n(nk[1] + 10)} L${n(p.anchors.cabeca.x)},${n(p.anchors.cabeca.y + 60 * m.head)}`} w={m.sw * (side ? 0.4 : 0.44)} fill={PELE.sh} shade={PELE.sh} />;
  const tr = `translate(${n(hip[0])} ${n(hip[1])}) rotate(${lean})`;
  const first = side ? [E] : [E, D].filter((q) => !q.a.front), last = side ? [D] : [E, D].filter((q) => q.a.front);
  p.body = <g>
    {id === 25 && <g transform={tr}><Capa m={m} side={side} wind={side ? Math.abs(sp.lE[0]) * 2.4 : 0} /></g>}
    {id === 25 && !side && <g transform={tr}>{null}</g>}
    {first.map((q) => <Braco key={q.s} q={q} far={side} />)}
    {sp.sit ? null : <><Perna l={lE} far={side} /><Perna l={lD} /></>}
    {pesc}<g transform={tr}><Roupa id={id} m={m} side={side} /><Lenco id={id} m={m} side={side} /></g>
    {sp.sit && <Sentado />}
    {last.map((q) => <Braco key={q.s} q={q} />)}
  </g>;
  return p;
}
const F = (eyes: FaceState["eyes"], brows: FaceState["brows"], mouth: FaceState["mouth"], turn = 0, look: [number, number] = [0, 0]): FaceState => ({ eyes, brows, mouth, turn, look });
export const POSES_AREN = ["parado", "falando", "andando", "correndo", "assustado", "forte", "chorando", "apontando"] as const;
function conjunto(id: Exclude<Idade, 0>): Record<string, ArenPose> {
  const k = id === 7 ? 1 : 0, big = id === 25;
  const S: Record<(typeof POSES_AREN)[number], Spec> = {
    parado: { aE: { u: big ? 24 : 16, f: big ? 8 : 4, h: "punho" }, aD: { u: big ? 24 : 16, f: big ? 8 : 4, h: "punho" }, lE: [8, 3], lD: [8, 3], face: F("aberto", "neutra", k ? "sorriso" : "X", 0.12) },
    falando: { lean: 3, aE: { u: 18, f: 2, h: "punho" }, aD: { u: 34, f: 128, h: "aberta", front: true }, lE: [12, 2], lD: [6, 4], headRot: 5, face: F("aberto", "alta", "A", 0.35, [0.3, 0]) },
    andando: { view: "lado", lean: 4, aE: { u: 26, f: 44, h: "punho" }, aD: { u: -26, f: -6, h: "punho" }, lE: [-28, -58], lD: [24, 6], face: F("aberto", "neutra", "X", 0, [0.4, 0]) },
    correndo: { view: "lado", lean: 17, air: 14, aE: { u: 48, f: 128, h: "punho" }, aD: { u: -58, f: 34, h: "punho" }, lE: [-30, -100], lD: [62, 2], headRot: -4, face: F("bravo", "brava", "dentes", 0, [0.5, 0]) },
    assustado: { lean: -6, aE: { u: 58, f: 158, h: "aberta" }, aD: { u: 58, f: 158, h: "aberta" }, lE: [20, -6], lD: [4, 12], headRot: -5, headDy: 6, face: F("surpreso", "alta", "susto", -0.25) },
    forte: { lean: -2, aE: { u: 62, f: 14, h: "punho" }, aD: { u: 78, f: 166, h: "punho" }, lE: [24, 8], lD: [24, 8], headRot: 3, face: F("bravo", "brava", "dentes", 0.15) },
    chorando: { lean: 7, aE: { u: 20, f: 4, h: "punho" }, aD: { u: 30, f: 14, h: "punho" }, lE: [2, 2], lD: [4, 2], headRot: 9, headDy: 12, tears: true, face: F("triste", "triste", "tristeza", 0.2, [0.1, 0.5]) },
    apontando: { lean: 6, aE: { u: 34, f: 6, h: "punho" }, aD: { u: 82, f: 98, h: "aponta", front: true }, lE: [18, 0], lD: [14, 8], headRot: 4, face: F("aberto", "brava", "E", 0.6, [0.8, -0.1]) },
  };
  return Object.fromEntries(Object.entries(S).map(([nome, sp]) => [nome, monta(id, nome, sp)]));
}
/* ---- bebê: 8 poses próprias ---- */
function manta(nome: string, deitado: boolean, face: FaceState): ArenPose {
  const p: ArenPose = { id: nome, view: "frente", face, body: null, anchors: { cabeca: deitado ? an(-86, -86, -74, 0.78) : an(0, -222, 0, 0.78), pescoco: deitado ? an(-10, -70) : an(0, -140), peito: deitado ? an(50, -62) : an(0, -90), maoE: an(-40, -100), maoD: an(40, -100), peE: an(-20, 0), peD: an(20, 0) } };
  const corpo = <g><Part d="M-104,-6 C-112,-92 -70,-164 0,-168 C70,-164 112,-92 104,-6 C100,64 44,132 0,140 C-44,132 -100,64 -104,-6Z" fill="#8fa6c4" shade="#647c9f" rim={RIM} sx={22}><path d="M-30,60 l20,16 l-20,16 l-20,-16Z M40,20 l20,16 l-20,16 l-20,-16Z M10,96 l16,13 l-16,13 l-16,-13Z" fill={GOLD} /></Part><Part d="M-100,-50 C-60,-10 20,30 96,16 C90,40 80,58 70,72 C10,66 -70,30 -104,-14Z" fill="#a9bdd6" shade="#7c93b4" sx={0} sy={-8} /><Part d="M-86,-120 C-50,-80 50,-80 86,-120 C96,-100 100,-84 102,-66 C50,-28 -50,-28 -102,-66 C-100,-84 -96,-100 -86,-120Z" fill="#f2ead8" shade="#cbbfb4" sx={0} sy={10} /></g>;
  p.body = deitado ? <g><Part d="M-196,-30 C-206,-66 -150,-76 -90,-62 C-20,-72 20,-60 16,-24 C18,4 -20,2 -90,2 C-160,4 -200,2 -196,-30Z" fill="#f2ead8" shade="#cbbfb4" sx={0} sy={12} /><g transform="translate(66 -66) rotate(-78) scale(.62 .9)">{corpo}</g></g> : <g transform="translate(0 -96) scale(.8 .7)">{corpo}</g>;
  return p;
}
function engatinha(): ArenPose {
  const o = O[0], p: ArenPose = { id: "engatinhando", view: "frente", face: F("aberto", "alta", "sorriso", 0.4, [0.5, -0.2]), body: null, anchors: { cabeca: an(88, -150, 6, 0.78), pescoco: an(56, -100), peito: an(30, -84), maoE: an(34, -14, 90, 0.58), maoD: an(84, -14, 90, 0.58), peE: an(-120, -16), peD: an(-96, -14) } };
  p.body = <g><Tube d="M28,-70 L34,-18" w={30} fill={o.topS} shade={o.topS} /><Attach pose={p} to="maoE"><Fist k={PELE} /></Attach>
    <Tube d="M-64,-54 Q-50,-20 -112,-18" w={36} fill={o.topS} shade={o.topS} />
    <Part d="M-104,-70 C-104,-124 -50,-132 -10,-120 C30,-124 74,-116 78,-82 C78,-48 30,-46 -6,-48 C-40,-30 -100,-26 -104,-70Z" fill={o.top} shade={o.topS} rim={RIM} sx={10} sy={14} />
    <Tube d="M-66,-60 Q-28,-22 -92,-17" w={38} fill={o.top} shade={o.topS} /><g transform="translate(-104 -18)"><Part d="M12,-18 C-10,-22 -26,-10 -24,6 C-20,18 2,18 14,14Z" fill={PELE.c} shade={PELE.sh} sx={5} /></g>
    <Tube d="M66,-74 Q84,-50 84,-20" w={30} fill={o.top} shade={o.topS} /><Attach pose={p} to="maoD"><Fist k={PELE} /></Attach></g>;
  return p;
}
const b0 = (u: number, f: number, h: HandK, front = false): Arm => ({ u, f, h, front });
const bebe: Record<string, ArenPose> = {
  enrolado: manta("enrolado", false, F("aberto", "neutra", "X", 0, [0.2, -0.1])), dormindo: manta("dormindo", true, F("fechado", "neutra", "U")),
  sentado: monta(0, "sentado", { sit: true, aE: b0(30, 10, "punho", true), aD: b0(30, 10, "punho", true), lE: [0, 0], lD: [0, 0], face: F("aberto", "neutra", "sorriso", 0.1) }),
  chorando: monta(0, "chorando", { sit: true, aE: b0(84, 122, "punho"), aD: b0(84, 122, "punho"), lE: [0, 0], lD: [0, 0], tears: true, face: F("fechado", "triste", "susto") }),
  rindo: monta(0, "rindo", { sit: true, lean: -5, aE: b0(92, 122, "aberta"), aD: b0(92, 122, "aberta"), lE: [0, 0], lD: [0, 0], headRot: -7, face: F("fechado", "alta", "A") }),
  engatinhando: engatinha(),
  "em pé": monta(0, "em pé", { lean: 5, aE: b0(84, 104, "aberta"), aD: b0(74, 90, "aberta"), lE: [14, 2], lD: [18, -4], headRot: 6, face: F("surpreso", "alta", "O", 0.15) }),
  apontando: monta(0, "apontando", { sit: true, lean: 4, aE: b0(30, 10, "punho", true), aD: b0(80, 104, "aponta", true), lE: [0, 0], lD: [0, 0], headRot: 5, face: F("aberto", "alta", "U", 0.45, [0.7, -0.2]) }),
};
export const IDADES: Idade[] = [0, 7, 12, 17, 25];
export const arenPoses: Record<Idade, Record<string, ArenPose>> = { 0: bebe, 7: conjunto(7), 12: conjunto(12), 17: conjunto(17), 25: conjunto(25) };
export const aren = (id: Idade, view: "frente" | "lado" = "frente"): CharacterDef => ({
  id: `aren${id}`, poses: arenPoses[id],
  headBack: (_s, sway) => <CabelosTras id={id} sway={sway} lado={view === "lado"} />,
  head: (st, sway) => view === "lado" && id !== 0 ? <CabecaLado id={id} st={st} sway={sway} /> : <CabecaFrente id={id} st={st} sway={sway} />,
});
export { Lagrimas };
