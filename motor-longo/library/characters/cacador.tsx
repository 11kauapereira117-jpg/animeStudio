/** Caçador (APROVADO: nunca redesenhar): adulto, chapéu de palha, camisa suja, espingarda de cano longo e sacola na cintura. Cores frias e apagadas: o fogo do Curupira é a única cor quente. */
import type { JSX } from "react";
import { Line, Part, Tube } from "../../src/engine/draw";
import { an, Attach, type Pose } from "../../src/rig/anchors";
import type { CharacterDef } from "../../src/rig/Actor";
import { Features, MouthLayer, type FaceSkin, type FaceState } from "../../src/rig/face";
import { Fist, OpenHand } from "../../src/rig/hands";
import { angMao, formaTronco, Membro, Tronco2, type Pt } from "../../src/rig/membros";
const PELE = { c: "#c69a7c", sh: "#8f6757" }, CAM = "#8d9488", CAMS = "#626a66", CAL = "#4b4c55", CALS = "#33343e", BOT = "#3f3634", BOTS = "#29211f", PAL = "#b9ad82", PALS = "#827a5e", CAB = "#33292a", LUZ = "#a9d6cf";
const sk: FaceSkin = { skin: PELE.c, skinSh: PELE.sh, iris: "#5f7f8c", brow: CAB, browW: 1.25, eyeR: 25, eyeY: -5, gap: 34, mouthY: 80, mouthS: 0.82 };

function Cabeca({ st }: { st: FaceState }) {
  const t = st.turn ?? 0;
  return <g>
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 92 - t * 12} 8) scale(${s} 1)`}><Part d="M-8,-22 C12,-32 26,-16 20,6 C16,20 6,26 -8,20Z" fill={PELE.c} shade={PELE.sh} sx={5} /></g>)}
    <Part d="M-90,-40 C-94,-108 -50,-124 0,-124 C50,-124 94,-108 90,-40 C92,20 88,58 72,90 C56,122 26,138 0,138 C-26,138 -56,122 -72,90 C-88,58 -92,20 -90,-40Z" fill={PELE.c} shade={PELE.sh} rim={LUZ} sx={17} sy={9}>
      <path d="M-96,30 C-76,50 -56,48 -38,44 C-16,38 16,38 38,44 C56,48 76,50 96,30 V150 H-96Z" fill="#4e4644" opacity={0.42} transform={`translate(${t * 10} 0)`} />
      <path d="M-100,-130 H100 V-66 Q0,-46 -100,-66Z" fill="#3a2f3a" opacity={0.3} />
    </Part>
    <Line d={`M${-58 + t * 18},24 Q${-46 + t * 18},33 ${-32 + t * 18},28 M${58 + t * 18},24 Q${46 + t * 18},33 ${32 + t * 18},28`} w={3.5} c={PELE.sh} />
    <Features st={st} sk={sk} />
    <g transform={`translate(${t * 26} 0)`}><Part d="M-7,-12 C-12,8 -24,24 -22,36 C-20,46 -8,44 0,48 C10,46 22,46 24,34 C24,22 10,14 12,-2" fill={PELE.c} shade={PELE.sh} sx={6} sy={3} w={4.5} /></g>
    <MouthLayer st={st} sk={sk} />
    <g transform={`translate(${t * 20} 0)`}><Part d="M0,54 C14,46 34,52 50,72 C34,70 16,70 0,64 C-16,70 -34,70 -50,72 C-34,52 -14,46 0,54Z" fill={CAB} shade="#211a1c" sx={5} sy={3} w={4} /></g>
    {[-1, 1].filter((s) => s * t < 0.5).map((s) => <Part key={s} d={`M${s * 94},-74 C${s * 98},-20 ${s * 94},6 ${s * 84},30 L${s * 80},-4 L${s * 78},-74Z`} fill={CAB} shade="#211a1c" sx={4} w={4} />)}
    {/* chapéu */}
    <g transform={`translate(${t * 8} -20) rotate(-3)`}>
      <Part d="M-172,-74 C-120,-104 120,-104 172,-74 C184,-64 150,-54 96,-54 C40,-48 -40,-48 -96,-54 C-150,-54 -184,-64 -172,-74Z" fill={PAL} shade={PALS} sx={0} sy={9} />
      <Part d="M-92,-80 C-92,-138 -76,-178 -40,-184 C-18,-188 -8,-172 4,-174 C20,-186 54,-188 70,-166 C88,-142 92,-110 92,-80 Q0,-62 -92,-80Z" fill={PAL} shade={PALS} rim={LUZ} sx={16} sy={6} />
      <Part d="M-93,-104 Q0,-84 93,-104 L92,-80 Q0,-60 -92,-80Z" fill="#4a4640" shade="#322f2c" sx={8} sy={2} w={4} />
      <Line d="M-60,-160 L-46,-116 M-26,-176 L-20,-112 M16,-170 L14,-112 M52,-168 L46,-116 M-74,-128 Q0,-112 74,-128 M-66,-148 Q0,-134 68,-150 M-140,-70 L-120,-62 M-96,-68 L-84,-58 M96,-68 L86,-58 M140,-70 L122,-62" w={2.5} c={PALS} />
      <Line d="M170,-70 l18,-8 M172,-66 l20,2 M-172,-70 l-16,-8 M-60,-52 l-6,12" w={4} c={PAL} />
    </g></g>;
}
/** Espingarda: punho em 0,0, cano para +x. */
export const Espingarda = () => <g><Tube d="M22,-7 H268" w={9} fill="#7f8c98" shade="#4d5864" cap="butt" /><Tube d="M24,2 H150" w={9} fill="#6e5a4a" shade="#483a31" /><Part d="M34,-14 L30,10 L-4,14 C-34,26 -66,38 -96,42 L-104,8 C-70,2 -40,-8 -12,-14Z" fill="#6e5a4a" shade="#483a31" sx={5} sy={7} /><Line d="M4,14 q8,18 22,2 M13,14 v9" w={4} /><Part d="M260,-16 h8 v-8 h5 v24 h-13Z" fill="#4d5864" w={3} /></g>;
const Sacola = ({ cheia }: { cheia?: boolean }) => <g><Part d={cheia ? "M-24,-4 C-50,22 -46,78 -8,82 C36,84 50,44 26,-2Z" : "M-22,-4 C-38,20 -36,58 -6,62 C28,62 38,34 22,-2Z"} fill="#77725f" shade="#524e44" sx={9} /><Part d="M-26,-8 Q0,6 26,-8 L24,8 Q0,18 -24,8Z" fill="#524e44" shade="#3a3731" sx={5} w={4} /><Line d="M-14,30 l12,10 m0,-10 l-12,10" w={3} c="#3a3731" /></g>;
const BotaF = ({ s }: { s: -1 | 1 }) => <g transform={`scale(${s} 1)`}><Part d="M-25,-50 H25 L25,-4 C42,0 46,12 42,26 H-27 C-30,10 -25,-10 -25,-50Z" fill={BOT} shade={BOTS} sx={9} /><Line d="M-26,16 H42" w={5} /><Line d="M-22,-36 H22" w={4} c={BOTS} /></g>;
const BotaL = () => <g><Part d="M-25,-50 H25 L25,-6 C42,0 64,4 60,26 H-27Z" fill={BOT} shade={BOTS} sx={9} /><Line d="M-26,16 H60" w={5} /><Line d="M-22,-36 H22" w={4} c={BOTS} /></g>;

export interface PoseH extends Pose { rosto: FaceState }
interface Arma { em: "maoE" | "maoD"; rot: number; /** Distância da mão ao ombro: dali em diante o cano passa por trás do corpo. */ ombro?: number }
interface Sp { lado?: boolean; o: Pt; q: Pt; cab?: [number, number, number]; bE: [Pt, Pt]; bD: [Pt, Pt]; mE?: "aberta"; mD?: "aberta"; pE: [Pt, Pt, number?]; pD: [Pt, Pt, number?]; arma?: Arma; rosto: FaceState; atras?: JSX.Element; pernaFrente?: boolean }
function pose(id: string, sp: Sp): PoseH {
  const { o, q, lado } = sp, cab = sp.cab ?? [0, 0, 0], sw = lado ? 62 : 84;
  const oE: Pt = [o[0] - sw * (lado ? 0.1 : 0.78), o[1] + 28], oD: Pt = [o[0] + sw * (lado ? 0.05 : 0.78), o[1] + 28];
  const p: PoseH = { id, rosto: sp.rosto, body: null, anchors: {
    cabeca: an(o[0] + cab[0], o[1] - 98 + cab[1], cab[2], 0.78), pescoco: an(...o), peito: an((o[0] + q[0]) / 2, (o[1] + q[1]) / 2),
    maoE: an(...sp.bE[1], angMao(...sp.bE), 0.82), maoD: an(...sp.bD[1], angMao(...sp.bD), 0.82), peE: an(...sp.pE[1], sp.pE[2] ?? 0), peD: an(...sp.pD[1], sp.pD[2] ?? 0) } };
  const Perna = ({ s, far }: { s: -1 | 1; far?: boolean }) => { const [k, a] = s < 0 ? sp.pE : sp.pD; return <g><Membro p={[[q[0] + s * (lado ? 8 : 34), q[1]], k, [a[0], a[1] - 22]]} w={48} c={far ? CALS : CAL} sh={CALS} /><Attach pose={p} to={s < 0 ? "peE" : "peD"}>{lado ? <BotaL /> : <BotaF s={s} />}</Attach></g>; };
  const Braco = ({ s, far }: { s: -1 | 1; far?: boolean }) => {
    const [c, m] = s < 0 ? sp.bE : sp.bD, a = s < 0 ? oE : oD, nome = s < 0 ? "maoE" : "maoD", k = s < 0 ? sp.mE : sp.mD, flip = !lado && s < 0;
    const meio: Pt = [c[0] * 0.72 + m[0] * 0.28, c[1] * 0.72 + m[1] * 0.28];
    return <g><Tube d={`M${meio} L${m}`} w={30} fill={far ? PELE.sh : PELE.c} shade={PELE.sh} /><Membro p={[a, c, meio]} w={42} c={far ? CAMS : CAM} sh={CAMS} />
      {sp.arma?.em === nome && <g transform={`translate(${m[0]} ${m[1]}) rotate(${sp.arma.rot})`}>{sp.arma.ombro ? <><clipPath id="armaOmbro"><rect x={-200} y={-100} width={200 + sp.arma.ombro} height={200} /></clipPath><g clipPath="url(#armaOmbro)"><Espingarda /></g></> : <Espingarda />}</g>}
      <Attach pose={p} to={nome}><g transform={flip ? "scale(1 -1)" : undefined}>{k ? <OpenHand k={PELE} /> : <Fist k={PELE} />}</g></Attach></g>; };
  const Corpo = <Tronco2 o={o} q={q}>{(T) => <g>
    <Tube d={`M0,${-T + 6} V${-T - 30}`} w={42} fill={PELE.sh} shade={PELE.sh} cap="butt" />
    <Part d={formaTronco(T, sw, sw * 0.84, sw * 0.9, 34)} fill={CAM} shade={CAMS} rim={LUZ} sx={17}>
      <ellipse cx={-sw * 0.4} cy={-T * 0.4} rx={24} ry={15} fill="#5d5a4e" opacity={0.55} /><ellipse cx={sw * 0.45} cy={-T * 0.68} rx={15} ry={20} fill="#5d5a4e" opacity={0.45} /><ellipse cx={sw * 0.1} cy={14} rx={30} ry={12} fill="#5d5a4e" opacity={0.5} />
    </Part>
    <Part d={`M${lado ? -6 : -26},${-T - 6} L${lado ? 20 : 0},${-T + 34} L${lado ? 36 : 26},${-T - 6}Z`} fill={PELE.c} shade={PELE.sh} sx={5} w={4} />
    <Line d={`M${lado ? 20 : 0},${-T + 34} V26`} w={3.5} />{[0.6, 0.38].map((k) => <circle key={k} cx={(lado ? 20 : 0) + 8} cy={-T * k} r={4.5} fill="#33343e" />)}
    <Part d={`M${-sw * 0.88},-20 Q0,-8 ${sw * 0.88},-20 V-2 Q0,10 ${-sw * 0.88},-2Z`} fill={BOT} shade={BOTS} sx={8} sy={3} w={4} />
    <g transform={`translate(${lado ? -30 : -sw * 0.62} 4)`}><Sacola cheia /></g></g>}</Tronco2>;
  p.body = <g>{sp.atras}{sp.arma?.ombro && <g transform={`translate(${sp.bD[1][0]} ${sp.bD[1][1]}) rotate(${sp.arma.rot})`}><Espingarda /></g>}{lado && <Braco s={-1} far />}{!sp.pernaFrente && <><Perna s={-1} far={lado} /><Perna s={1} /></>}{Corpo}{sp.pernaFrente && <><Perna s={-1} /><Perna s={1} /></>}{!lado && <Braco s={-1} />}<Braco s={1} /></g>;
  return p;
}
const R = (eyes: FaceState["eyes"], brows: FaceState["brows"], mouth: FaceState["mouth"], turn = 0, look: [number, number] = [0, 0]): FaceState => ({ eyes, brows, mouth, turn, look });
const Raiz = () => <g><Part d="M-230,8 C-190,-30 -150,-92 -70,-98 C0,-104 70,-104 120,-84 C170,-60 200,-20 240,8Z" fill="#4b5a54" shade="#303f42" rim="#7fb0a4" sx={10} sy={16} /><Line d="M-170,-24 C-120,-60 -60,-72 0,-74 M40,-74 C110,-66 150,-36 180,-8" w={4} c="#2b383b" /></g>;
const Pegada = () => <g transform="translate(206 8) scale(1.35 .75)" fill="#1c2f33"><ellipse rx={15} ry={34} transform="rotate(80)" />{[0, 1, 2, 3].map((i) => <circle key={i} cx={-44 - Math.abs(i - 1) * -3} cy={-18 + i * 12} r={6.5} />)}</g>;
const pe: { pE: [Pt, Pt]; pD: [Pt, Pt] } = { pE: [[-44, -98], [-50, -26]], pD: [[44, -98], [50, -26]] };
export const posesCacador: Record<string, PoseH> = {
  "andando": pose("andando", { lado: true, o: [14, -330], q: [0, -176], bE: [[74, -236], [112, -170]], bD: [[-26, -238], [22, -196]], pE: [[34, -100], [66, -28]], pD: [[-14, -98], [-62, -34], 16], arma: { em: "maoD", rot: 18 }, rosto: R("aberto", "neutra", "X", 0.8, [0.5, 0]) }),
  "agachado": pose("agachado", { lado: true, o: [30, -232], q: [-22, -96], cab: [26, 14, 16], bE: [[74, -150], [128, -76]], bD: [[24, -130], [70, -122]], mE: "aberta", pE: [[76, -118], [78, -26]], pD: [[4, -34], [-86, -26], 12], rosto: R("aberto", "alta", "X", 0.8, [0.6, 0.8]), atras: <Pegada /> }),
  "espingarda no ombro": pose("espingarda no ombro", { o: [0, -330], q: [0, -176], bE: [[-104, -232], [-92, -172]], bD: [[104, -226], [8, -236]], ...pe, arma: { em: "maoD", rot: -55, ombro: 106 }, rosto: R("meio", "neutra", "sorriso", 0.15) }),
  "vira pra esquerda": pose("vira pra esquerda", { o: [0, -330], q: [0, -176], cab: [-8, 0, -4], bE: [[-114, -226], [-62, -238]], bD: [[104, -240], [44, -210]], ...pe, arma: { em: "maoD", rot: 196 }, rosto: R("aberto", "alta", "X", -0.8, [-0.7, 0]) }),
  "vira pra direita": pose("vira pra direita", { o: [0, -330], q: [0, -176], cab: [8, 0, 4], bE: [[-104, -240], [-44, -210]], bD: [[114, -226], [62, -238]], ...pe, arma: { em: "maoE", rot: -16 }, rosto: R("surpreso", "alta", "O", 0.8, [0.7, 0]) }),
  "sentado na raiz": pose("sentado na raiz", { o: [0, -256], q: [0, -112], pernaFrente: true, bE: [[-98, -168], [-66, -138]], bD: [[98, -168], [66, -138]], pE: [[-74, -124], [-72, -26]], pD: [[74, -124], [72, -26]], atras: <Raiz />, rosto: R("triste", "triste", "X", -0.3, [-0.4, 0]) }),
  "cabeça baixa": pose("cabeça baixa", { o: [0, -318], q: [0, -176], cab: [0, 26, 8], bE: [[-92, -226], [-84, -158]], bD: [[92, -226], [84, -158]], ...pe, rosto: R("meio", "triste", "tristeza", 0.1, [0, 0.8]) }),
  "de frente com medo": pose("de frente com medo", { o: [0, -322], q: [0, -174], cab: [0, 6, -3], bE: [[-112, -254], [-104, -318]], bD: [[112, -254], [104, -318]], mE: "aberta", mD: "aberta", pE: [[-34, -98], [-54, -26]], pD: [[34, -98], [54, -26]], rosto: R("surpreso", "triste", "susto") }),
};
export const EXPR_CACADOR: [string, FaceState][] = [["confiante", R("meio", "neutra", "sorriso")], ["curioso", R("aberto", "alta", "X", 0.4, [0.5, 0])], ["assustado", R("surpreso", "alta", "susto")], ["perdido", R("aberto", "triste", "O", 0, [-0.7, -0.2])], ["cansado", R("meio", "triste", "X")], ["arrependido", R("triste", "triste", "tristeza", 0, [0, 0.6])]];
export const cacador: CharacterDef = { id: "cacador", poses: posesCacador, headBack: () => null, head: (st) => <Cabeca st={st} /> };
