/** Padre Anchieta (cap. V): desenho original. Jovem (26 anos em 1560), sem barba, batina escura. Não segue nenhum retrato existente. 3 poses. */
import type { JSX } from "react";
import { Line, Part, Tube } from "../../src/engine/draw";
import { an, Attach, type Pose } from "../../src/rig/anchors";
import type { CharacterDef } from "../../src/rig/Actor";
import { Features, MouthLayer, type FaceSkin, type FaceState } from "../../src/rig/face";
import { Fist } from "../../src/rig/hands";
import { angMao, Membro, type Pt } from "../../src/rig/membros";
const PELE = { c: "#dcb092", sh: "#a97863" }, BAT = "#45435a", BATS = "#2c2a3c", DOB = "#1f1d2b", CAB = "#4b382f", CABS = "#30231f", LUZ = "#a9d6cf", PERG = "#e6d8b4", PERGS = "#b7a57e", MAD = "#6d5142", MADS = "#483429";
const sk: FaceSkin = { skin: PELE.c, skinSh: PELE.sh, iris: "#7a5a3c", brow: CAB, browW: 0.95, eyeR: 25, eyeY: -4, gap: 34, mouthY: 86, mouthS: 0.76 };
interface RostoA extends FaceState { ergue?: number }

function Cabeca({ st }: { st: RostoA }) {
  const t = st.turn ?? 0, e = -(st.ergue ?? 0);
  return <g>
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 86 - t * 12} ${10 - e * 0.8}) scale(${s} 1)`}><Part d="M-8,-20 C12,-30 24,-14 18,6 C14,20 4,24 -8,18Z" fill={PELE.c} shade={PELE.sh} sx={5} /></g>)}
    <Part d="M-84,-40 C-88,-106 -48,-122 0,-122 C48,-122 88,-106 84,-40 C86,24 78,70 52,102 C36,124 16,130 0,130 C-16,130 -36,124 -52,102 C-78,70 -86,24 -84,-40Z" fill={PELE.c} shade={PELE.sh} rim={LUZ} sx={16} sy={9} />
    <g transform={`translate(0 ${e})`}>
      <Line d={`M${-52 + t * 18},56 Q${-46 + t * 18},68 ${-38 + t * 18},74 M${52 + t * 18},56 Q${46 + t * 18},68 ${38 + t * 18},74`} w={3.5} c={PELE.sh} />
      <Features st={st} sk={sk} />
      <g transform={`translate(${t * 25} 0)`}><Line d="M-2,-6 C4,14 14,34 14,42 Q10,54 -8,49" w={4.5} /></g><MouthLayer st={st} sk={sk} /></g>
    <g transform={`translate(${t * 6} ${e * 0.7})`}><Part d="M-90,-6 C-108,-84 -82,-146 -8,-150 C76,-152 108,-92 90,-6 L79,-22 C82,-50 78,-66 68,-78 C40,-72 8,-80 -20,-100 C-28,-84 -48,-74 -68,-72 C-77,-60 -82,-48 -79,-22Z" fill={CAB} shade={CABS} sx={13} sy={-4} /><Line d="M-20,-102 C-24,-114 -22,-124 -14,-132 M10,-122 C34,-118 54,-108 68,-94 M-40,-104 C-54,-100 -64,-92 -72,-82" w={4} c="#6d5546" /></g></g>;
}
const Gola = ({ x, y, r = 0 }: { x: number; y: number; r?: number }) => <g transform={`translate(${x} ${y}) rotate(${r})`}><Tube d="M0,12 V-34" w={38} fill={PELE.sh} shade={PELE.sh} cap="butt" /><Part d="M-34,-12 Q0,6 34,-12 L38,8 Q0,28 -38,8Z" fill="#e9e6df" shade="#b3b1b8" sx={6} sy={3} w={4} /></g>;
const FRENTE = "M-32,-334 C-62,-332 -84,-320 -84,-290 C-84,-232 -64,-204 -64,-178 C-74,-110 -94,-50 -100,-14 Q0,6 100,-14 C94,-50 74,-110 64,-178 C64,-204 84,-232 84,-290 C84,-320 62,-332 32,-334Z";
const LADO = "M-26,-334 C-60,-326 -66,-290 -62,-240 C-58,-204 -50,-192 -50,-178 C-60,-110 -78,-50 -86,-14 Q0,6 82,-14 C72,-60 56,-120 50,-178 C58,-220 62,-270 52,-308 C46,-326 36,-334 22,-334Z";
const Batina = ({ lado }: { lado?: boolean }) => { const c = lado ? 26 : 0, w = lado ? 51 : 65; return <g>
  {(lado ? [-26, 40] : [-44, 44]).map((x) => <Part key={x} d={lado ? `M${x - 26},-22 H${x + 18} C${x + 40},-18 ${x + 48},-6 ${x + 44},2 H${x - 28}Z` : `M${x - 26},-22 H${x + 26} C${x + 36},-8 ${x + 34},2 ${x + 30},4 H${x - 30} C${x - 34},2 ${x - 36},-8 ${x - 26},-22Z`} fill="#3a2f2e" shade="#241d1d" sx={6} />)}
  <Part d={lado ? LADO : FRENTE} fill={BAT} shade={BATS} rim={LUZ} sx={18} sy={6} />
  <Line d={lado ? `M${c},-318 C${c + 14},-260 ${c + 6},-200 ${c},-176 M-30,-150 C-38,-100 -48,-60 -52,-22 M6,-150 C8,-100 10,-60 12,-14` : "M0,-306 V-176 M-34,-148 C-44,-100 -52,-60 -56,-20 M0,-148 V-10 M34,-148 C44,-100 52,-60 56,-20"} w={3.5} c={DOB} />
  {[-290, -262, -234, -206].map((y) => <circle key={y} cx={c + (lado ? 14 : 9)} cy={y} r={4.5} fill={DOB} />)}
  <Part d={`M${-w},-186 Q0,-174 ${w},-186 V-162 Q0,-150 ${-w},-162Z`} fill="#33314a" shade={DOB} sx={8} sy={3} w={4} /><Part d={lado ? "M-22,-162 h20 l4,72 l-26,4Z" : "M-40,-162 h20 l4,76 l-28,4Z"} fill="#33314a" shade={DOB} sx={5} w={4} /></g>; };
/** Objetos de mão, no espaço da âncora já desgirado. */
const Pena = () => <g><Line d="M-46,15 L34,-60" w={5} c="#efe9dc" /><Line d="M-46,15 L-28,-2" w={6} c="#231a22" /><Part d="M14,-22 C2,-60 22,-110 66,-134 C76,-92 62,-44 22,-16Z" fill="#efe9dc" shade="#bcb6b0" sx={8} sy={2} w={4} /><Line d="M20,-32 C30,-64 44,-94 60,-122 M28,-54 l-12,-10 M36,-72 l-12,-12 M34,-60 l18,-4 M44,-82 l16,-4" w={3} c="#a39d98" /></g>;
const Rolo = () => <g><Tube d="M0,-58 V58" w={27} fill={PERG} shade={PERGS} cap="butt" /><ellipse cy={-60} rx={17} ry={7} fill={PERGS} stroke="#231a22" strokeWidth={4} /><Line d="M-7,-60 q7,-5 12,1 q-4,5 -8,1" w={2.5} /><Tube d="M-13,24 H13" w={6} fill="#8d4238" shade="#5f2b28" cap="butt" /></g>;
/** Rabiscos ilegíveis de propósito: nenhuma letra real. */
const rab = (x: number, y: number, w: number, k: number) => { let d = `M${x},${y}`; for (let i = 0; i * 7 < w; i++) d += ` q3.5,${(i * k) % 3 ? -5 : 4} 7,0`; return d; };
const Mesa = () => <g><Part d="M-216,-112 H216 V6 H-216Z" fill={MADS} shade="#33251f" sx={16} sy={0} /><Line d="M-110,-104 V2 M0,-104 V2 M110,-104 V2" w={4} c="#2a1e1a" />
  <Part d="M-196,-184 H196 L232,-126 V-106 H-232 V-126Z" fill={MAD} shade={MADS} sx={8} sy={16} /><Line d="M-232,-126 H232" w={4} /><Line d="M-190,-160 H-120 M120,-170 H176 M130,-140 H200" w={3} c={MADS} />
  <Part d="M-62,-176 L66,-178 L84,-134 L-80,-132Z" fill={PERG} shade={PERGS} sx={5} sy={4} w={4} /><Line d={[rab(-50, -166, 96, 5), rab(-54, -157, 84, 7), rab(-58, -148, 58, 4)].join(" ")} w={2.5} c="#6b5744" /></g>;
const Vela = () => <g transform="translate(-152 -146)"><circle cy={-86} r={150} fill="url(#velaGlow)" /><Part d="M-30,-2 Q0,-12 30,-2 Q26,14 0,15 Q-26,14 -30,-2Z" fill="#8a8792" shade="#5b5966" sx={6} sy={3} w={4} /><Part d="M-12,-2 V-58 Q0,-64 12,-58 V-2 Q0,4 -12,-2Z" fill="#efe6cf" shade="#bfb396" sx={6} w={4} /><Line d="M0,-60 V-68" w={3.5} /><path d="M0,-106 C14,-86 13,-66 0,-65 C-13,-66 -14,-86 0,-106Z" fill="#ffd98a" stroke="#c98a3e" strokeWidth={3} /><path d="M0,-88 C6,-78 6,-69 0,-68 C-6,-69 -6,-78 0,-88Z" fill="#fff7df" /></g>;
export const DefsVela = () => <defs><radialGradient id="velaGlow"><stop offset="0" stopColor="#ffe0a0" stopOpacity={0.6} /><stop offset="1" stopColor="#ffe0a0" stopOpacity={0} /></radialGradient></defs>;

export interface PoseA extends Pose { rosto: RostoA }
function pose(id: string, sp: { lado?: boolean; desce?: number; cab: [number, number, number]; bE: [Pt, Pt]; bD: [Pt, Pt]; naD?: JSX.Element; mesa?: boolean; rosto: RostoA }): PoseA {
  const dy = sp.desce ?? 0, oy = -334 + dy, sx = sp.lado ? 4 : 62;
  const p: PoseA = { id, rosto: sp.rosto, body: null, anchors: { cabeca: an((sp.lado ? 8 : 0) + sp.cab[0], oy - 98 + sp.cab[1], sp.cab[2], 0.78), pescoco: an(sp.lado ? 4 : 0, oy), peito: an(0, oy + 80), maoE: an(...sp.bE[1], angMao(...sp.bE), 0.76), maoD: an(...sp.bD[1], angMao(...sp.bD), 0.76), peE: an(-44, -4), peD: an(44, -4) } };
  const Braco = ({ s, far }: { s: -1 | 1; far?: boolean }) => { const [c, m] = s < 0 ? sp.bE : sp.bD, r = angMao(c, m); const k = 26 / Math.hypot(m[0] - c[0], m[1] - c[1]), pu: Pt = [m[0] - (m[0] - c[0]) * k, m[1] - (m[1] - c[1]) * k];
    return <g><Tube d={`M${pu} L${m}`} w={26} fill={PELE.c} shade={PELE.sh} /><Membro p={[[s * sx, oy + 30], c, pu]} w={44} c={far ? BATS : BAT} sh={BATS} /><g transform={`translate(${pu[0]} ${pu[1]}) rotate(${r})`}><Tube d="M12,-18 V18" w={9} fill="#e9e6df" shade="#b3b1b8" /></g>
      {s > 0 && sp.naD && <Attach pose={p} to="maoD"><g transform={`rotate(${-r}) scale(${1 / 0.76})`}>{sp.naD}</g></Attach>}
      <Attach pose={p} to={s < 0 ? "maoE" : "maoD"}><g transform={!sp.lado && s < 0 ? "scale(1 -1)" : undefined}><Fist k={PELE} /></g></Attach></g>; };
  const corpo = <g transform={dy ? `translate(0 ${dy})` : undefined}><Batina lado={sp.lado} /></g>;
  if (sp.mesa) { p.body = <g><clipPath id="atrasMesa"><rect x={-300} y={-600} width={600} height={470} /></clipPath><g clipPath="url(#atrasMesa)">{corpo}</g><Gola x={0} y={oy} /></g>; p.front = <g><Mesa /><Vela /><Braco s={-1} /><Braco s={1} /></g>; }
  else p.body = <g>{sp.lado && <Braco s={-1} far />}{corpo}<Gola x={sp.lado ? 4 : 0} y={oy} />{!sp.lado && <Braco s={-1} />}<Braco s={1} /></g>;
  return p;
}
export const posesAnchieta: Record<string, PoseA> = {
  "escrevendo": pose("escrevendo", { mesa: true, desce: 34, cab: [6, 6, 5], bE: [[-116, -206], [-56, -152]], bD: [[118, -206], [48, -158]], naD: <Pena />, rosto: { eyes: "aberto", brows: "neutra", mouth: "X", turn: 0.1, look: [0.2, 0.85] } }),
  "olhando para cima": pose("olhando para cima", { cab: [-4, 2, -6], bE: [[-104, -232], [-24, -252]], bD: [[106, -236], [98, -168]], naD: <g transform="rotate(12)"><Rolo /></g>, rosto: { eyes: "aberto", brows: "alta", mouth: "X", turn: 0.2, look: [0.2, -1], ergue: 13 } }),
  "de perfil": pose("de perfil", { lado: true, cab: [0, 0, 2], bE: [[24, -236], [20, -172]], bD: [[-14, -236], [66, -204]], naD: <g transform="rotate(16)"><Rolo /></g>, rosto: { eyes: "aberto", brows: "neutra", mouth: "X", turn: 0.8, look: [0.5, 0] } }),
};
export const anchieta: CharacterDef = { id: "anchieta", poses: posesAnchieta, headBack: () => null, head: (st) => <Cabeca st={st as RostoA} /> };
