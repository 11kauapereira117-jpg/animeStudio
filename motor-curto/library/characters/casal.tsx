/** Casal do motor-curto: 8 poses inteiras cada, com âncoras. Cada pose é um desenho fixo montado a partir das medidas. */
import type { ReactNode } from "react";
import { Line, Part, Tube } from "../../src/engine/draw";
import type { CharacterDef } from "../../src/rig/Actor";
import { an, Attach, type Pose } from "../../src/rig/anchors";
import { Cabeca, CabeloTras, MEDIDAS_CASAL, PELE, RIM, type Quem } from "./casalCabeca";
import type { FaceState } from "../../src/rig/face";
import { Fist, OpenHand, PointHand } from "../../src/rig/hands";

/** `corpo: lado` é só o corpo: a cabeça segue virada para a câmera, com os dois olhos. */
export interface PoseCasal extends Pose { corpo: "frente" | "lado"; face: FaceState }
interface Med { head: number; neck: number; T: number; sw: number; ww: number; hw: number; hem: number; U: number; F: number; aw: number; thigh: number; shin: number; lw: number; foot: number; hand: number }
const M: Record<Quem, Med> = {
  nilo: { head: 0.86, neck: 116, T: 192, sw: 104, ww: 76, hw: 78, hem: 34, U: 94, F: 88, aw: 48, thigh: 116, shin: 108, lw: 54, foot: 27, hand: 0.95 },
  dalia: { head: 0.86, neck: 110, T: 162, sw: 76, ww: 54, hw: 66, hem: 8, U: 80, F: 76, aw: 38, thigh: 104, shin: 98, lw: 38, foot: 23, hand: 0.78 },
};
const C = {
  nilo: { top: "#2f8088", topS: "#1e5a66", leg: "#46507a", legS: "#313858", boot: "#f1ece2", bootS: "#bdb6bd" },
  dalia: { top: "#e8a93c", topS: "#b97a28", leg: "#4a3348", legS: "#332232", boot: "#8d4b37", bootS: "#633025" },
} as const;
const TEE = "#f3ead8", TEES = "#cbbda9", SAIA = "#7a3a63", SAIAS = "#562545", FONE = "#f0603f", FONES = "#b23c2a", FIO = "#e23d4e";
type HandK = "punho" | "aberta" | "aponta";
interface Arm { u: number; f: number; h: HandK; front?: boolean; k?: number }
interface Spec { lado?: boolean; lean?: number; aE: Arm; aD: Arm; lE: [number, number]; lD: [number, number]; air?: number; headRot?: number; headDx?: number; headDy?: number; face: FaceState }
type P = [number, number];
const rad = Math.PI / 180, n = (v: number) => +v.toFixed(1);
const add = (p: P, len: number, deg: number): P => [p[0] + len * Math.sin(deg * rad), p[1] + len * Math.cos(deg * rad)];

function tronco(m: Med, lado: boolean) {
  const { T, ww, hw, hem } = m, sw = m.sw;
  if (lado) { const d = sw * 0.62; return `M${n(-d * 0.45)},${-T} C${n(-d * 1.2)},${n(-T * 0.96)} ${n(-d * 1.15)},${n(-T * 0.5)} ${n(-d * 0.92)},${n(-T * 0.2)} L${n(-hw * 0.72)},${hem} Q0,${hem + 9} ${n(hw * 0.72)},${hem} L${n(d * 0.95)},${n(-T * 0.2)} C${n(d * 1.3)},${n(-T * 0.5)} ${n(d * 1.2)},${n(-T * 0.95)} ${n(d * 0.45)},${-T}Z`; }
  const k = sw * 0.34;
  return `M${n(-k)},${-T - 4} C${n(-sw * 0.7)},${-T} ${-sw},${n(-T * 0.97)} ${-sw},${n(-T * 0.8)} C${n(-sw * 0.98)},${n(-T * 0.55)} ${-ww},${n(-T * 0.4)} ${-ww},${n(-T * 0.2)} L${-hw},${hem} Q0,${hem + 10} ${hw},${hem} L${ww},${n(-T * 0.2)} C${ww},${n(-T * 0.4)} ${n(sw * 0.98)},${n(-T * 0.55)} ${sw},${n(-T * 0.8)} C${sw},${n(-T * 0.97)} ${n(sw * 0.7)},${-T} ${n(k)},${-T - 4}Z`;
}
function RoupaNilo({ m, lado }: { m: Med; lado: boolean }) {
  const { T, sw, ww, hw, hem } = m, c = C.nilo;
  return <g>
    <Part d={tronco(m, lado)} fill={TEE} shade={TEES} sx={14}>
      <path d={`M-200,${-T * 0.52}H200 M-200,${-T * 0.3}H200`} stroke={FONE} strokeWidth={11} opacity={0.9} />
    </Part>
    {lado
      ? <Part d={`M${n(-sw * 0.3)},${-T} C${n(-sw * 0.8)},${n(-T * 0.92)} ${n(-sw * 0.74)},${n(-T * 0.4)} ${n(-hw * 0.82)},${hem + 8} H${n(sw * 0.2)} C${n(sw * 0.36)},${n(-T * 0.4)} ${n(sw * 0.4)},${n(-T * 0.8)} ${n(sw * 0.24)},${-T}Z`} fill={c.top} shade={c.topS} rim={RIM} sx={-12} />
      : ([-1, 1] as const).map((s) => <g key={s}><Part d={`M${s * sw * 0.3},${-T - 5} C${n(s * sw * 0.72)},${-T} ${s * (sw + 1)},${n(-T * 0.97)} ${s * (sw + 1)},${n(-T * 0.8)} C${n(s * sw * 0.98)},${n(-T * 0.55)} ${s * (ww + 7)},${n(-T * 0.4)} ${s * (ww + 7)},${n(-T * 0.2)} L${s * (hw + 7)},${hem + 8} Q${s * 60},${hem + 14} ${s * 32},${hem + 12} L${s * 24},${n(-T * 0.55)}Z`} fill={c.top} shade={c.topS} rim={RIM} sx={s < 0 ? 8 : 14} />
        <Line d={`M${s * (ww - 2)},${n(-T * 0.12)} L${s * 46},${n(-T * 0.02)}`} w={4} c={c.topS} /></g>)}
  </g>;
}
/** Fones no pescoço: a assinatura do Nilo. */
const Fones = ({ m, lado }: { m: Med; lado: boolean }) => { const y = -m.T, w = lado ? 40 : 54; return <g>
  <Tube d={`M${-w},${y + 14} Q${lado ? 6 : 0},${y + 42} ${w},${y + 14}`} w={11} fill="#4a4450" shade="#322d38" />
  {[-1, 1].map((s) => <g key={s} transform={`translate(${s * w} ${y + 18}) rotate(${s * -16})`}><Part d="M-17,-22 C-6,-29 8,-29 17,-22 C22,-6 22,10 17,24 C6,31 -8,31 -17,24 C-22,10 -22,-6 -17,-22Z" fill={FONE} shade={FONES} sx={7} sy={5} /><ellipse cy={1} rx={8} ry={13} fill="#ffd9b8" stroke={FONES} strokeWidth={3} /></g>)}</g>; };
const Capuz = ({ m, lado }: { m: Med; lado: boolean }) => { const w = m.sw * (lado ? 0.5 : 0.66), x = lado ? -12 : 0, y = -m.T; return <Part d={`M${x - w},${y + 14} C${x - w * 1.12},${y - 34} ${x - w * 0.5},${y - 44} ${x},${y - 42} C${x + w * 0.5},${y - 44} ${x + w * 1.12},${y - 34} ${x + w},${y + 14} Q${x},${y + 40} ${x - w},${y + 14}Z`} fill={C.nilo.topS} shade="#163f49" />; };
/** A barra da saia acompanha as coxas da pose, então a perna nunca fura o tecido. */
function RoupaDalia({ m, lado, sp }: { m: Med; lado: boolean; sp: Spec }) {
  const { T, hw } = m, c = C.dalia, ww = lado ? m.sw * 0.56 : m.ww;
  const xs = lado ? [sp.lE[0], sp.lD[0]].map((a) => Math.sin(a * rad) * m.thigh * 0.8) : [-hw * 0.5 - Math.sin(sp.lE[0] * rad) * m.thigh * 0.8, hw * 0.5 + Math.sin(sp.lD[0] * rad) * m.thigh * 0.8];
  const x0 = Math.min(-hw * 1.12, Math.min(...xs) - m.lw), x1 = Math.max(hw * 1.12, Math.max(...xs) + m.lw), y = m.thigh * 0.72, y0 = y - Math.max(0, -x0 - hw * 1.3) * 0.3, y1 = y - Math.max(0, x1 - hw * 1.3) * 0.3;
  return <g>
    <Part d={`M${n(-ww)},${n(-T * 0.2)} C${n(-ww * 1.2)},0 ${n(x0 * 0.96)},${n(y0 * 0.3)} ${n(x0)},${n(y0)} Q${n(x0 * 0.5)},${n(y + 15)} 0,${n(y + 9)} Q${n(x1 * 0.5)},${n(y + 15)} ${n(x1)},${n(y1)} C${n(x1 * 0.96)},${n(y1 * 0.3)} ${n(ww * 1.2)},0 ${n(ww)},${n(-T * 0.2)}Z`} fill={SAIA} shade={SAIAS} rim={RIM} sx={16}>
      <Line d={`M${n(x0 * 0.4)},14 L${n(x0 * 0.56)},${n(y + 10)} M0,18 L0,${n(y + 10)} M${n(x1 * 0.4)},14 L${n(x1 * 0.56)},${n(y + 10)}`} w={4} c={SAIAS} /></Part>
    <Part d={tronco(m, lado)} fill={c.top} shade={c.topS} rim={RIM} sx={lado ? -12 : 14}>
      <Line d={`M-26,${-T * 0.72} V${-T * 0.08} M0,${-T * 0.7} V${-T * 0.08} M26,${-T * 0.72} V${-T * 0.08}`} w={4} c={c.topS} o={0.6} />
      <path d={`M-200,${-6}H200V40H-200Z`} fill={c.topS} opacity={0.55} /></Part>
    <Part d={`M-27,${-T - 26} Q0,${-T - 17} 27,${-T - 26} L33,${-T + 5} Q0,${-T + 19} -33,${-T + 5}Z`} fill={c.top} shade={c.topS} sx={8} />
  </g>;
}
function Pe({ q, m, lado, s }: { q: Quem; m: Med; lado: boolean; s: number }) {
  const o = C[q], w = m.lw * 0.62, h = m.foot, up = q === "nilo" ? 14 : m.shin * 0.42;
  return <g transform={lado ? undefined : `scale(${s} 1)`}><Part d={lado ? `M${-w},${-up} H${w} L${w},${-h * 0.2} C${w * 1.6},${h * 0.05} ${w * 2.3},${h * 0.2} ${w * 2.2},${h} H${-w * 1.05}Z` : `M${-w},${-up} H${w} L${w},${-h * 0.1} C${w * 1.7},${h * 0.1} ${w * 1.8},${h * 0.5} ${w * 1.6},${h} H${-w * 1.05} C${-w * 1.2},${h * 0.4} ${-w},0 ${-w},${-up}Z`} fill={o.boot} shade={o.bootS} sx={9} />
    <Line d={lado ? `M${-w},${h * 0.6} H${w * 2.1}` : `M${-w * 1.05},${h * 0.6} H${w * 1.62}`} w={4.5} />
    {q === "nilo" ? <Line d={lado ? `M${w * 0.3},${-3} l10,12 M${w * 0.8},${-1} l10,11` : `M${-w * 0.3},-2 H${w * 0.7} M${-w * 0.2},8 H${w * 0.9}`} w={4} c={FONE} /> : <Tube d={`M${-w},${-up + 3} H${w}`} w={8} fill={o.bootS} shade={o.bootS} cap="butt" />}</g>;
}
/** Mão com o fio vermelho no pulso: o casal usa igual. */
const Mao = ({ q, h, flip }: { q: Quem; h: HandK; flip: boolean }) => { const k = PELE[q]; return <g transform={flip ? "scale(1 -1)" : undefined}>{h === "punho" ? <Fist k={k} /> : h === "aberta" ? <OpenHand k={k} /> : <PointHand k={k} />}<Tube d="M-9,-20 Q-4,0 -9,19" w={7} fill={FIO} shade="#a92338" /></g>; };

function monta(q: Quem, nome: string, sp: Spec): PoseCasal {
  const m = M[q], o = C[q], lado = !!sp.lado, lean = sp.lean ?? 0;
  const drop = ([a, b]: [number, number]) => m.thigh * Math.cos(a * rad) + m.shin * Math.cos(b * rad) + m.foot;
  const hip: P = [0, -Math.max(drop(sp.lE), drop(sp.lD)) - (sp.air ?? 0)];
  const mundo = ([x, y]: P): P => [hip[0] + x * Math.cos(lean * rad) - y * Math.sin(lean * rad), hip[1] + x * Math.sin(lean * rad) + y * Math.cos(lean * rad)];
  const arm = (a: Arm, s: -1 | 1) => {
    const sh = mundo(lado ? [s * -4, -m.T * 0.82] : [s * (m.sw - m.aw * 0.42), -m.T * 0.83]), k = lado ? 1 : s;
    const el = add(sh, m.U, a.u * k), hd = add(el, m.F * (a.k ?? 1), a.f * k);
    return { a, s, sh, el, hd, anchor: an(n(hd[0]), n(hd[1]), n(90 - a.f * k), m.hand) };
  };
  const leg = ([a, b]: [number, number], s: -1 | 1) => {
    const h: P = [hip[0] + (lado ? s * 5 : s * m.hw * 0.5), hip[1] - 6], k = lado ? 1 : s, kn = add(h, m.thigh, a * k), ft = add(kn, m.shin, b * k);
    return { s, h, kn, ft, anchor: an(n(ft[0]), n(ft[1]), lado ? n(-b * 0.8) : 0) };
  };
  const E = arm(sp.aE, -1), D = arm(sp.aD, 1), lE = leg(sp.lE, -1), lD = leg(sp.lD, 1), nk = mundo([lado ? 6 : 0, -m.T]), hd = mundo([lado ? 10 : 0, -m.T]);
  const p: PoseCasal = { id: nome, corpo: lado ? "lado" : "frente", face: sp.face, body: null,
    anchors: { cabeca: an(n(hd[0] + (sp.headDx ?? 0)), n(hd[1] - m.neck * 0.86 + (sp.headDy ?? 0)), sp.headRot ?? 0, m.head), pescoco: an(n(nk[0]), n(nk[1])), peito: an(...(mundo([0, -m.T * 0.6]).map(n) as P)), maoE: E.anchor, maoD: D.anchor, peE: lE.anchor, peD: lD.anchor } };
  const Perna = ({ l, far }: { l: typeof lE; far?: boolean }) => <g>
    <Tube d={`M${n(l.h[0])},${n(l.h[1])} Q${n(l.kn[0])},${n(l.kn[1])} ${n(l.ft[0])},${n(l.ft[1] - 4)}`} w={m.lw} fill={far ? o.legS : o.leg} shade={o.legS} />
    <Attach pose={p} to={l.s < 0 ? "peE" : "peD"}><Pe q={q} m={m} lado={lado} s={l.s} /></Attach></g>;
  const Braco = ({ b, far }: { b: typeof E; far?: boolean }) => <g>
    <Tube d={`M${n(b.sh[0])},${n(b.sh[1])} Q${n(b.el[0])},${n(b.el[1])} ${n(b.hd[0])},${n(b.hd[1])}`} w={m.aw} fill={far ? o.topS : o.top} shade={o.topS} />
    {b.a.front && <circle cx={n(b.sh[0] - (lado ? 0 : b.s * m.aw * 0.2))} cy={n(b.sh[1] - 1)} r={m.aw * 0.47} fill={o.top} />}
    <Attach pose={p} to={b.s < 0 ? "maoE" : "maoD"}><Mao q={q} h={b.a.h} flip={!lado && b.s < 0} /></Attach></g>;
  const tr = `translate(${n(hip[0])} ${n(hip[1])}) rotate(${lean})`;
  const tras = lado ? [E] : [E, D].filter((b) => !b.a.front), frente = lado ? [D] : [E, D].filter((b) => b.a.front);
  const roupa: ReactNode = q === "nilo" ? <RoupaNilo m={m} lado={lado} /> : <RoupaDalia m={m} lado={lado} sp={sp} />;
  p.body = <g>
    {q === "nilo" && <g transform={tr}><Capuz m={m} lado={lado} /></g>}
    {tras.map((b) => <Braco key={b.s} b={b} far={lado} />)}
    <Perna l={lE} far={lado} /><Perna l={lD} />
    <Tube d={`M${n(nk[0])},${n(nk[1] + 10)} L${n(p.anchors.cabeca.x)},${n(p.anchors.cabeca.y + 60 * m.head)}`} w={m.sw * (lado ? 0.42 : q === "nilo" ? 0.46 : 0.48)} fill={PELE[q].sh} shade={PELE[q].sh} />
    <g transform={tr}>{roupa}</g>
    {frente.map((b) => <Braco key={b.s} b={b} />)}
    {q === "nilo" && <g transform={tr}><Fones m={m} lado={lado} /></g>}
  </g>;
  return p;
}
const F = (eyes: FaceState["eyes"], brows: FaceState["brows"], mouth: FaceState["mouth"], turn = 0, look: [number, number] = [0, 0], lagrimas = false): FaceState => ({ eyes, brows, mouth, turn, look, ...(lagrimas ? { lagrimas } : {}) });
/** Mesma lista da folha do Aren, com "braços cruzados" no lugar de "forte": é a pose da desconfiança. */
export const POSES_CASAL = ["parado", "falando", "andando", "correndo", "assustado", "braços cruzados", "chorando", "apontando"] as const;
type NomePose = (typeof POSES_CASAL)[number];
const S: Record<Quem, Record<NomePose, Spec>> = {
  nilo: {
    parado: { aE: { u: 18, f: 6, h: "punho" }, aD: { u: 18, f: 6, h: "punho" }, lE: [9, 4], lD: [9, 4], face: F("aberto", "neutra", "sorriso", 0.12) },
    falando: { lean: 3, aE: { u: 20, f: 4, h: "punho" }, aD: { u: 36, f: 126, h: "aberta", front: true }, lE: [12, 2], lD: [7, 4], headRot: 5, face: F("aberto", "alta", "A", 0.35, [0.3, 0]) },
    andando: { lado: true, lean: 4, aE: { u: 26, f: 46, h: "punho" }, aD: { u: -26, f: -4, h: "punho" }, lE: [-28, -56], lD: [24, 6], face: F("aberto", "neutra", "X", 0.9, [0.4, 0]) },
    correndo: { lado: true, lean: 15, air: 14, aE: { u: 50, f: 122, h: "punho" }, aD: { u: -58, f: 30, h: "punho" }, lE: [-30, -98], lD: [60, 2], headRot: -4, face: F("aberto", "brava", "dentes", 0.9, [0.4, 0]) },
    assustado: { lean: -6, aE: { u: 60, f: 156, h: "aberta" }, aD: { u: 60, f: 156, h: "aberta" }, lE: [20, -6], lD: [5, 12], headRot: -5, headDy: 6, face: F("surpreso", "alta", "susto", -0.25) },
    "braços cruzados": { lean: -2, aE: { u: 10, f: -96, h: "punho", front: true, k: 1.4 }, aD: { u: 10, f: -108, h: "punho", front: true, k: 1.4 }, lE: [12, 4], lD: [12, 4], headRot: 4, face: F("meio", "brava", "X", 0.3, [0.6, 0]) },
    chorando: { lean: 5, aE: { u: 18, f: 4, h: "punho" }, aD: { u: 28, f: 12, h: "punho" }, lE: [3, 2], lD: [5, 2], headRot: 8, headDy: 9, face: F("triste", "triste", "tristeza", 0.2, [0.1, 0.4], true) },
    apontando: { lean: 5, aE: { u: 34, f: 8, h: "punho" }, aD: { u: 82, f: 98, h: "aponta", front: true }, lE: [18, 0], lD: [14, 8], headRot: 4, face: F("aberto", "brava", "E", 0.6, [0.8, -0.1]) },
  },
  dalia: {
    parado: { lean: -2, aE: { u: 20, f: 2, h: "punho" }, aD: { u: 58, f: -40, h: "punho", front: true }, lE: [4, 2], lD: [12, 6], headRot: 3, face: F("aberto", "neutra", "sorriso", -0.12) },
    falando: { lean: -3, aE: { u: 34, f: 132, h: "aberta", front: true }, aD: { u: 22, f: 4, h: "punho" }, lE: [6, 3], lD: [11, 2], headRot: -5, face: F("aberto", "alta", "A", -0.35, [-0.3, 0]) },
    andando: { lado: true, lean: 3, aE: { u: 24, f: 50, h: "punho" }, aD: { u: -24, f: 0, h: "punho" }, lE: [-24, -50], lD: [22, 6], face: F("aberto", "alta", "sorriso", 0.9, [0.4, 0]) },
    correndo: { lado: true, lean: 13, air: 14, aE: { u: 50, f: 122, h: "punho" }, aD: { u: -56, f: 34, h: "punho" }, lE: [-28, -96], lD: [54, 2], headRot: -4, face: F("aberto", "triste", "E", 0.9, [0.4, 0]) },
    assustado: { lean: 6, aE: { u: 56, f: 160, h: "aberta" }, aD: { u: 56, f: 160, h: "aberta" }, lE: [5, 10], lD: [18, -4], headRot: 5, headDy: 5, face: F("surpreso", "alta", "susto", 0.25) },
    "braços cruzados": { lean: 2, aE: { u: 10, f: -108, h: "punho", front: true, k: 1.36 }, aD: { u: 10, f: -96, h: "punho", front: true, k: 1.36 }, lE: [5, 3], lD: [12, 5], headRot: -5, face: F("meio", "brava", "tristeza", -0.3, [-0.6, 0]) },
    chorando: { lean: -5, aE: { u: 26, f: 12, h: "punho" }, aD: { u: 18, f: 4, h: "punho" }, lE: [4, 2], lD: [2, 2], headRot: -8, headDy: 9, face: F("triste", "triste", "tristeza", -0.2, [-0.1, 0.4], true) },
    apontando: { lean: -5, aE: { u: 82, f: 98, h: "aponta", front: true }, aD: { u: 34, f: 8, h: "punho" }, lE: [14, 8], lD: [18, 0], headRot: -4, face: F("bravo", "brava", "E", -0.6, [-0.8, -0.1]) },
  },
};
export interface DefCasal extends CharacterDef { nome: string; poses: Record<string, PoseCasal>; sombra: number }
const def = (q: Quem, nome: string, sombra: number): DefCasal => ({
  id: q, nome, sombra, medidas: MEDIDAS_CASAL[q], poses: Object.fromEntries(POSES_CASAL.map((k) => [k, monta(q, k, S[q][k])])),
  headBack: (_s, sway) => <CabeloTras q={q} sway={sway} />, head: (st, sway) => <Cabeca q={q} st={st} sway={sway} />,
});
export const CASAL: Record<Quem, DefCasal> = { nilo: def("nilo", "NILO", 150), dalia: def("dalia", "DÁLIA", 125) };
