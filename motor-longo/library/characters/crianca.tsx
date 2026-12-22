/** Curupira criança (cap. I): o mesmo desenho do Curupira aprovado, menor, cabeça maior em proporção e chama curta. 3 poses. */
import type { JSX } from "react";
import { Line, Part, Tube } from "../../src/engine/draw";
import { PELE, PeFrente, Tronco, type PoseC, type Rosto } from "./curupira";
import { an, Attach } from "../../src/rig/anchors";
import type { CharacterDef } from "../../src/rig/Actor";
import { Features, MouthLayer, type FaceSkin } from "../../src/rig/face";
import { Fist } from "../../src/rig/hands";
import { angMao, formaTronco, Membro, Tronco2, type Pt } from "../../src/rig/membros";
const sk: FaceSkin = { skin: PELE.c, skinSh: PELE.sh, iris: "#7ccf46", brow: "#7d2114", browW: 0.8, eyeR: 39, eyeY: 12, gap: 45, lidless: true, mouthY: 80, mouthS: 0.72 };
const V = ["#4f8f4a", "#3d7a48", "#69a552"], VS = "#285238";

function Chama({ t }: { t: number }) {
  const b = (i: number, k = 5) => +(k * Math.sin(t / 3.4 + i * 1.9)).toFixed(1), y = (i: number) => +(4 * Math.sin(t / 2.7 + i * 2.6)).toFixed(1);
  return <g>
    <Part d={`M-110,-16 C-126,-60 -124,-92 ${-108 + b(1)},${-128 + y(1)} C-102,-112 -92,-110 -80,-116 C-80,-140 -70,-160 ${-52 + b(2)},${-176 + y(2)} C-50,-156 -42,-146 -30,-144 C-28,-172 -10,-198 ${16 + b(3, 7)},${-222 + y(3)} C14,-192 26,-168 42,-146 C54,-152 64,-164 ${70 + b(4)},${-180 + y(4)} C84,-156 88,-134 84,-114 C96,-114 106,-122 ${112 + b(5)},${-136 + y(5)} C126,-96 126,-60 110,-16 C100,-40 92,-52 80,-60 L70,-46 C60,-68 44,-80 24,-84 L10,-64 C-4,-82 -24,-86 -40,-82 L-52,-54 C-66,-64 -78,-64 -88,-56 C-98,-46 -106,-32 -110,-16Z`} fill="#d8391f" />
    <path d={`M-84,-74 C-88,-96 -72,-124 ${-54 + b(2, 4)},${-138 + y(2)} C-52,-122 -40,-114 -26,-114 C-24,-138 -8,-160 ${13 + b(3, 5)},${-180 + y(3)} C12,-154 26,-132 44,-116 C54,-122 62,-134 ${66 + b(4, 4)},${-146 + y(4)} C80,-120 86,-96 82,-74 C66,-92 38,-102 0,-103 C-38,-102 -68,-92 -84,-74Z`} fill="#f4761f" />
    <path d={`M-34,-108 C-20,-122 -4,-134 ${10 + b(3, 4)},${-156 + y(3)} C12,-136 24,-122 40,-108 C18,-114 -14,-114 -34,-108Z`} fill="#ffc93d" /></g>;
}
/** `ergue` sobe os traços do rosto: cabeça inclinada para trás. */
interface RostoK extends Rosto { ergue?: number }
function Cabeca({ st }: { st: RostoK }) {
  const t = st.turn ?? 0, e = -(st.ergue ?? 0);
  return <g>
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 104 - t * 10} ${26 - e * 0.8}) scale(${s * 0.62} .7)`}><Part d="M-10,-26 C14,-34 40,-46 58,-62 C56,-26 40,18 10,30 L-10,24Z" fill={PELE.c} shade={PELE.sh} sx={6} /><Line d="M6,-10 Q24,-16 36,-34" w={3} c={PELE.sh} /></g>)}
    <Part d="M-108,0 C-112,-88 -60,-118 0,-118 C60,-118 112,-88 108,0 C116,50 84,98 40,112 Q0,120 -40,112 C-84,98 -116,50 -108,0Z" fill={PELE.c} shade={PELE.sh} rim="#ffb14a" sx={18} sy={9}>
      {[-1, 1].map((s) => <ellipse key={s} cx={s * 72 + t * 16} cy={58 + e} rx={18} ry={11} fill="#d9694a" opacity={0.45} />)}
      {([[-80, 58], [-68, 66], [-56, 70], [56, 70], [68, 66], [80, 58]] as Pt[]).map(([x, y]) => <circle key={x} cx={x + t * 16} cy={y + e} r={3.4} fill="#ff9d4a" />)}
    </Part>
    <g transform={`translate(0 ${e})`}><Features st={st} sk={sk} /><g transform={`translate(${t * 24} 0)`}><Line d="M-11,52 Q0,61 11,52" w={4.5} /></g><MouthLayer st={st} sk={sk} /></g>
    <g transform={`translate(0 ${e * 0.7})`}><Chama t={st.t ?? 0} /></g></g>;
}
const Folha = ({ x, y, r, s = 1, i = 0 }: { x: number; y: number; r: number; s?: number; i?: number }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><Part d="M0,-8 C20,4 22,34 0,62 C-22,34 -20,4 0,-8Z" fill={V[i % 3]!} shade={VS} sx={7} sy={3} w={5} /><Line d="M0,0 V48 M0,18 L9,10 M0,18 L-9,10" w={3} c={VS} /></g>;
/** Mão espalmada vista pelas costas: encosta de verdade na casca. */
const MaoCostas = () => <g>{["M22,-20 L56,-36", "M30,-7 L68,-13", "M30,8 L67,11", "M22,20 L54,32"].map((d) => <Tube key={d} d={d} w={16} fill={PELE.c} shade={PELE.sh} />)}<Tube d="M2,-14 Q8,-36 22,-46" w={16} fill={PELE.c} shade={PELE.sh} /><Part d="M-14,-20 C4,-30 32,-28 40,-12 C45,4 40,24 24,28 C4,32 -14,26 -16,16Z" fill={PELE.c} shade={PELE.sh} sx={5} sy={6} /><path d="M20,-22 L46,-30 L56,-14 L56,10 L46,26 L24,22Z" fill={PELE.c} /><Line d="M36,-19 l7,-3 M41,-8 l8,-1 M41,7 l8,0 M36,18 l6,3" w={3} c={PELE.sh} /></g>;

export interface PoseK extends PoseC { rosto: RostoK }
function pose(id: string, sp: { o?: Pt; cab: [number, number, number]; bE: [Pt, Pt]; bD: [Pt, Pt]; palma?: boolean; atras?: JSX.Element; rosto: RostoK }): PoseK {
  const o = sp.o ?? [0, -132], q: Pt = [0, -76], sw = 40, pes: [Pt, Pt] = [[-22, -18], [22, -18]];
  const p: PoseK = { id, rosto: sp.rosto, body: null, anchors: { cabeca: an(o[0] + sp.cab[0], o[1] - 70 + sp.cab[1], sp.cab[2], 0.76), pescoco: an(...o), peito: an(o[0] / 2, -104), maoE: an(...sp.bE[1], angMao(...sp.bE), 0.46), maoD: an(...sp.bD[1], angMao(...sp.bD), sp.palma ? 0.52 : 0.46), peE: an(...pes[0], 0, 0.8), peD: an(...pes[1], 0, 0.8) } };
  const Perna = ({ s }: { s: -1 | 1 }) => { const a = s < 0 ? pes[0] : pes[1]; return <g><Tube d={`M${s * 18},${q[1]} C${s * 18},-64 ${a[0]},-66 ${a[0]},-54 V${a[1] - 6}`} w={25} fill={PELE.c} shade={PELE.sh} /><Attach pose={p} to={s < 0 ? "peE" : "peD"}><PeFrente s={s} /></Attach></g>; };
  const Braco = ({ s }: { s: -1 | 1 }) => { const [c, m] = s < 0 ? sp.bE : sp.bD; return <g><Membro p={[[o[0] + s * sw * 0.8, o[1] + 13], c, m]} w={22} c={PELE.c} sh={PELE.sh} /><Attach pose={p} to={s < 0 ? "maoE" : "maoD"}><g transform={s < 0 ? "scale(1 -1)" : undefined}>{s > 0 && sp.palma ? <MaoCostas /> : <Fist k={PELE} />}</g></Attach></g>; };
  p.body = <g>{sp.atras}<Braco s={-1} />{!sp.palma && <Braco s={1} />}<Perna s={-1} /><Perna s={1} />
    <Tronco2 o={o} q={q}>{(T) => <g><Part d={formaTronco(T, sw, sw * 0.92, sw * 0.96, 8)} fill={PELE.c} shade={PELE.sh} rim="#ffb14a" sx={10} /><Line d="M-3,-16 q3,4 6,0" w={3.5} />
      {[-36, -18, 0, 18, 36].map((x, i) => <Folha key={x} x={x} y={-4} r={-x * 0.5} s={0.6} i={i + 1} />)}{[-27, -9, 9, 27].map((x, i) => <Folha key={x} x={x} y={-6} r={-x * 0.4} s={0.42} i={i} />)}
      <Part d={`M${-sw * 0.98},-11 Q0,-2 ${sw * 0.98},-11 V-2 Q0,7 ${-sw * 0.98},-2Z`} fill="#8b6a3c" shade="#5e4427" sx={5} sy={2} w={4} />
      {[-38, -20, 0, 20, 38].map((x, i) => <Folha key={x} x={x} y={-T - 1 + Math.abs(x) * 0.12} r={-x} s={0.46} i={i} />)}</g>}</Tronco2>{sp.palma && <Braco s={1} />}</g>;
  return p;
}
export const posesCrianca: Record<string, PoseK> = {
  "parado": pose("parado", { cab: [0, 0, 0], bE: [[-52, -94], [-58, -66]], bD: [[52, -94], [58, -66]], rosto: { eyes: "aberto", brows: "neutra", mouth: "X" } }),
  "tocando a árvore": pose("tocando a árvore", { o: [4, -132], cab: [0, 0, 4], palma: true, bE: [[-50, -96], [-58, -68]], bD: [[62, -112], [100, -128]], atras: <g transform="translate(160 -4)"><Tronco w={124} h={360} /></g>, rosto: { eyes: "aberto", brows: "neutra", mouth: "sorriso", turn: 0.45, look: [0.5, 0.1] } }),
  "olhando o céu": pose("olhando o céu", { o: [-3, -132], cab: [-5, 2, -7], bE: [[-54, -96], [-62, -70]], bD: [[52, -96], [60, -70]], rosto: { eyes: "aberto", brows: "neutra", mouth: "O", turn: 0.15, look: [0.15, -1], ergue: 13 } }),
};
export const crianca: CharacterDef = { id: "crianca", poses: posesCrianca, headBack: () => <circle cy={-50} r={230} fill="url(#fogoGlow)" />, head: (st) => <Cabeca st={st as RostoK} /> };
