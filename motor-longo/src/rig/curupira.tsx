/** Curupira: cabelo de fogo, folhas e PÉS VIRADOS PARA TRÁS em todas as vistas (de frente vê-se o calcanhar; de costas, os dedos). */
import { Line, Part } from "../engine/draw";
import { an, Attach, type Pose } from "./anchors";
import type { CharacterDef } from "./Actor";
import { Features, MouthLayer, type FaceSkin, type FaceState } from "./face";
import { Fist, OpenHand } from "./hands";
import { angMao, formaTronco, Membro, Tronco2, type Pt } from "./membros";

export interface Rosto extends FaceState { boca?: "canto" | "assobio"; vista?: "costas"; t?: number }
export const PELE = { c: "#a9673f", sh: "#74412b" };
const FOGO = "#ffb14a", V = ["#4f8f4a", "#3d7a48", "#69a552"], VS = "#285238";
const sk: FaceSkin = { skin: PELE.c, skinSh: PELE.sh, iris: "#7ccf46", brow: "#7d2114", browW: 1.15, eyeR: 36, eyeY: 2, gap: 43, lidless: true, mouthY: 74, mouthS: 0.9 };

/* ---- fogo: línguas em volta de um centro; três camadas; `t` faz tremular ---- */
function linguas(tips: [number, number][], rIn: number, k: number, t: number, sobe: number) {
  const pol = (deg: number, r: number): Pt => [Math.sin((deg * Math.PI) / 180) * r, -Math.cos((deg * Math.PI) / 180) * r];
  const f = (p: Pt) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  const val = tips.map(([a], i) => (i ? (a + tips[i - 1]![0]) / 2 : a - 15)); val.push(tips[tips.length - 1]![0] + 15);
  let d = `M${f(pol(val[0]!, rIn))}`;
  tips.forEach(([a, l], i) => {
    const L = rIn + (l + 9 * Math.sin(t / 3.1 + i * 2.3)) * k, tip = pol(a, L); tip[1] -= sobe * k; tip[0] += 7 * Math.sin(t / 4 + i * 1.7);
    const c1 = pol(val[i]! - 7, rIn + (L - rIn) * 0.6), c2 = pol(val[i + 1]! - 9, rIn + (L - rIn) * 0.34);
    d += ` Q${f(c1)} ${f(tip)} Q${f(c2)} ${f(pol(val[i + 1]!, rIn))}`;
  });
  return d + "Z";
}
const TIPS: [number, number][] = [[-104, 34], [-78, 58], [-52, 74], [-28, 92], [-4, 116], [20, 98], [44, 84], [70, 62], [98, 36]];
/** Língua solta (gota): raiz redonda dentro do cabelo, ponta para fora. Sem contorno: dá o miolo quente. */
const Gota = ({ a, r, l, w, c, t }: { a: number; r: number; l: number; w: number; c: string; t: number }) => { const L = l + 6 * Math.sin(t / 3 + a), k = a * 0.08; return <path transform={`rotate(${a}) translate(0 ${-r})`} fill={c} d={`M0,${w} C${-w * 1.3},${w} ${-w * 1.1},${-L * 0.3} ${-w * 0.35 - k},${-L * 0.55} Q${-k},${-L * 0.8} ${k + 4},${-L} C${w * 0.5},${-L * 0.6} ${w * 1.3},${w} 0,${w}Z`} />; };
const Miolo = ({ t }: { t: number }) => <g>
  {[-86, -62, -38, -14, 10, 34, 58, 82].map((a, i) => <Gota key={a} a={a} r={96} l={72 + (i % 2) * 22 + 20 * Math.cos((a * Math.PI) / 180)} w={21} c="#f4761f" t={t + i} />)}
  {[-70, -46, -24, -2, 20, 44, 68].map((a, i) => <Gota key={a} a={a} r={94} l={42 + (i % 2) * 18 + 14 * Math.cos((a * Math.PI) / 180)} w={14} c="#ffb52e" t={t + i * 2} />)}
  {[-34, -12, 10, 32].map((a, i) => <Gota key={a} a={a} r={96} l={30 + (i % 2) * 10} w={8} c="#ffe27a" t={t + i} />)}</g>;
const FogoTras = ({ t }: { t: number }) => <g><circle cy={-60} r={270} fill="url(#fogoGlow)" /><Part d={linguas(TIPS, 100, 1, t, 26)} fill="#d8391f" shade="#a42418" sx={10} sy={-6} /></g>;
const NUCA = "C-116,40 -96,80 -74,112 L-54,84 L-36,126 L-12,92 L8,132 L28,92 L52,122 L68,82 L88,104 C106,70 116,30 104,-20";
const FogoCostas = ({ t }: { t: number }) => <g><path d={`M-104,-20 ${NUCA} C104,-130 -104,-130 -104,-20Z`} fill="#d8391f" /><Line d={`M-104,-20 ${NUCA}`} w={4.5} /><Miolo t={t} />
  <path d="M-82,-90 C-96,-10 -78,44 -58,76 L-44,44 L-24,90 L-6,50 L14,92 L30,48 L54,78 C76,44 92,-10 82,-90 C50,-120 -50,-120 -82,-90Z" fill="#f4761f" /><path d="M-54,-96 C-60,-30 -44,10 -28,42 L-12,10 L4,50 L18,10 L36,36 C52,6 58,-40 54,-96 C30,-112 -30,-112 -54,-96Z" fill="#ffb52e" /><path d="M-26,-96 C-28,-50 -18,-26 -8,-4 L4,-24 L16,-2 C26,-26 30,-56 26,-96Z" fill="#ffe27a" /></g>;
export const DefsFogo = () => <defs><radialGradient id="fogoGlow"><stop offset="0" stopColor="#ff9a3c" stopOpacity={0.5} /><stop offset="1" stopColor="#ff9a3c" stopOpacity={0} /></radialGradient></defs>;

function Cabeca({ st }: { st: Rosto }) {
  const t = st.turn ?? 0;
  if (st.vista === "costas") return <FogoCostas t={st.t ?? 0} />;
  return <g>
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 102 + t * -10} 14) scale(${s * (Math.sign(t) === s && Math.abs(t) > 0.6 ? 0.35 : 0.72)} 0.8)`}><Part d="M-10,-26 C14,-34 40,-46 58,-62 C56,-26 40,18 10,30 L-10,24Z" fill={PELE.c} shade={PELE.sh} sx={6} /><Line d="M6,-10 Q24,-16 36,-34 M8,0 Q16,4 12,14" w={3} c={PELE.sh} /></g>)}
    <Part d="M-108,-6 C-112,-92 -60,-122 0,-122 C60,-122 112,-92 108,-6 C112,46 84,92 40,110 Q0,120 -40,110 C-84,92 -112,46 -108,-6Z" fill={PELE.c} shade={PELE.sh} rim={FOGO} sx={18} sy={9}>
      {([[-78, 46], [-66, 40], [-70, 54], [66, 40], [78, 46], [70, 54]] as Pt[]).map(([x, y]) => <circle key={`${x}${y}`} cx={x + t * 16} cy={y} r={3.6} fill="#ff9d4a" />)}
    </Part>
    <Features st={st} sk={sk} />
    <g transform={`translate(${t * 24} 0)`}><Line d="M-15,42 Q-17,50 -8,50 Q0,56 8,50 Q17,50 15,42" w={4.5} /></g>
    {st.boca === "canto" ? <g transform={`translate(${t * 18} 76)`}><Line d="M-22,4 Q6,12 30,-10" w={5.5} /><Line d="M26,-16 Q34,-12 34,-4" w={4} /></g>
      : st.boca === "assobio" ? <g transform={`translate(${t * 18} 78)`}><Part d="M-15,0 C-15,-15 15,-15 15,0 C15,15 -15,15 -15,0Z" fill="#c4694f" shade="#94463a" sx={4} sy={3} w={4} /><ellipse rx={5.5} ry={6.5} fill="#3d1118" /><Line d="M-34,-10 Q-28,2 -34,14 M34,-10 Q28,2 34,14" w={3.5} c={PELE.sh} /></g>
        : <MouthLayer st={st} sk={sk} />}
    {/* franja de fogo */}
    <path d="M-112,-8 C-116,-40 -112,-70 -100,-92 H100 C114,-68 116,-38 112,-8 C106,-30 98,-46 88,-58 L80,-44 C74,-64 62,-78 48,-84 L36,-68 C26,-84 10,-92 -6,-93 L-18,-72 C-28,-84 -42,-88 -54,-84 L-66,-54 C-72,-64 -80,-66 -88,-62 C-100,-46 -108,-28 -112,-8Z" fill="#d8391f" /><path d="M-100,-88 C-70,-134 -30,-140 0,-140 C30,-140 70,-134 100,-88Z" fill="#d8391f" />
    <Line d="M-112,-8 C-108,-28 -100,-46 -88,-62 C-80,-66 -72,-64 -66,-54 L-54,-84 C-42,-88 -28,-84 -18,-72 L-6,-93 C10,-92 26,-84 36,-68 L48,-84 C62,-78 74,-64 80,-44 L88,-58 C98,-46 106,-30 112,-8" w={4.5} /><Line d="M-112,-8 C-116,-34 -113,-54 -106,-72 M112,-8 C116,-34 113,-54 106,-72" w={4.5} />
    <Miolo t={st.t ?? 0} />
  </g>;
}
/* ---- pés para trás. Tornozelo em 0,0; chão em +22 ---- */
const Dedos = ({ p, r }: { p: Pt[]; r: number[] }) => <g>{p.map(([x, y], i) => <Part key={i} d={`M${x - r[i]!},${y} a${r[i]},${r[i]} 0 1 0 ${2 * r[i]!},0 a${r[i]},${r[i]} 0 1 0 ${-2 * r[i]!},0Z`} fill={PELE.c} shade={PELE.sh} sx={3} sy={3} w={4} />)}</g>;
/** De frente: a planta foge para longe da câmera (para cima e para fora); o calcanhar redondo fica na frente. */
const Solda = ({ y = -40 }: { y?: number }) => <g><path d={`M-13.5,${y} H13.5 V-20 H-13.5Z`} fill={PELE.c} /><path d={`M7,${y} H13.5 V-20 H8Z`} fill={PELE.sh} /></g>;
export const PeFrente = ({ s }: { s: -1 | 1 }) => <g transform={`scale(${s} 1)`}>
  <Dedos p={[[80, -14], [77, -25], [67, -34], [55, -39], [40, -41]]} r={[7, 8, 8, 9, 12]} />
  <Part d="M-12,12 C-14,-8 14,-28 40,-37 C58,-42 80,-30 76,-13 C68,4 36,18 14,23Z" fill={PELE.c} shade={PELE.sh} sx={4} sy={9} />
  <Part d="M-16,-26 C-14,-10 -23,-4 -23,8 C-23,20 -11,25 0,25 C11,25 22,20 22,8 C22,-4 14,-10 16,-26Z" fill={PELE.c} shade={PELE.sh} sx={7} sy={6} /><Solda /><Line d="M-12,10 Q0,17 12,10 M-5,-20 Q-7,-10 -4,-5 M5,-20 Q7,-10 4,-5" w={3} c={PELE.sh} /></g>;
/** De lado (corpo olhando para +x): a ponta do pé aponta para -x. */
export const PeLado = () => <g><Part d="M16,-26 C18,-10 28,-2 27,10 C26,20 18,23 8,23 H-66 C-80,23 -80,8 -66,3 C-48,-2 -28,-8 -17,-26Z" fill={PELE.c} shade={PELE.sh} sx={6} sy={7} />
  <Dedos p={[[-52, 16], [-62, 15], [-73, 12]]} r={[7, 8, 11]} /><Solda /><Line d="M12,4 Q18,10 14,17" w={3} c={PELE.sh} /></g>;
/** De costas: os dedos vêm na direção de quem olha. */
export const PeCostas = ({ s }: { s: -1 | 1 }) => <g transform={`scale(${s} 1)`}><Part d="M-16,-26 C-18,-10 -30,0 -30,12 C-28,24 32,24 36,12 C36,0 18,-10 16,-26Z" fill={PELE.c} shade={PELE.sh} sx={7} sy={4} /><Dedos p={[[-24, 17], [-6, 20], [9, 20], [22, 18], [33, 14]]} r={[13, 9, 8, 8, 7]} /><Solda /></g>;

const Folha = ({ x, y, r, s = 1, i = 0 }: { x: number; y: number; r: number; s?: number; i?: number }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><Part d="M0,-8 C20,4 22,34 0,62 C-22,34 -20,4 0,-8Z" fill={V[i % 3]!} shade={VS} sx={7} sy={3} w={4} /><Line d="M0,0 V48 M0,16 L9,8 M0,16 L-9,8 M0,30 L9,22 M0,30 L-9,22" w={2.5} c={VS} /></g>;
export const Tronco = ({ w = 150, h = 620 }: { w?: number; h?: number }) => <g><Part d={`M${-w * 0.5},${-h} C${-w * 0.42},${-h * 0.6} ${-w * 0.54},${-h * 0.3} ${-w * 0.5},-60 C${-w * 0.54},-26 ${-w * 0.8},-10 ${-w * 1.02},6 H${w * 1.02} C${w * 0.78},-12 ${w * 0.54},-26 ${w * 0.5},-60 C${w * 0.44},${-h * 0.3} ${w * 0.54},${-h * 0.6} ${w * 0.46},${-h}Z`} fill="#4b5a54" shade="#303f42" rim="#7fb0a4" sx={26} sy={0} />
  {[-0.28, -0.05, 0.2].map((k, i) => <Line key={k} d={`M${w * k},${-h * 0.94} C${w * (k + 0.08)},${-h * 0.7} ${w * (k - 0.08)},${-h * 0.4} ${w * k},${-70 - i * 34}`} w={5} c="#2b383b" />)}
  <Part d={`M${-w * 0.46},${-h * 0.66} q${w * 0.3},-20 ${w * 0.36},8 q-${w * 0.2},14 ${-w * 0.36},6Z`} fill="#5d8a55" shade="#3d6647" sx={5} w={3.5} /></g>;

/* ---- poses ---- */
export interface PoseC extends Pose { rosto: Rosto }
interface Sp { vista: "frente" | "lado" | "costas"; o?: Pt; q?: Pt; cab?: [number, number, number]; bE: [Pt, Pt]; bD: [Pt, Pt]; mE?: "punho" | "aberta"; mD?: "punho" | "aberta"; pE?: [Pt, Pt]; pD?: [Pt, Pt]; rosto: Rosto; dFrente?: boolean; maosFrente?: boolean; atras?: JSX.Element; frente?: JSX.Element }
import type { JSX } from "react";
function pose(id: string, sp: Sp): PoseC {
  const lado = sp.vista === "lado", o = sp.o ?? [0, -186], q = sp.q ?? [0, -106], cab = sp.cab ?? [0, 0, 0], S = 0.82, sw = lado ? 42 : 52;
  const pE = sp.pE ?? [[-25, -62], [-28, -24]], pD = sp.pD ?? [[25, -62], [28, -24]];
  const oE: Pt = [o[0] - sw * (lado ? 0.2 : 0.8), o[1] + 16], oD: Pt = [o[0] + sw * (lado ? 0.2 : 0.8), o[1] + 16];
  const p: PoseC = { id, rosto: sp.rosto, body: null, anchors: {
    cabeca: an(o[0] + cab[0], o[1] - 74 + cab[1], cab[2], S), pescoco: an(o[0], o[1]), peito: an((o[0] + q[0]) / 2, (o[1] + q[1]) / 2),
    maoE: an(...sp.bE[1], angMao(...sp.bE), 0.6), maoD: an(...sp.bD[1], angMao(...sp.bD), 0.6), peE: an(...pE[1]), peD: an(...pD[1]) } };
  const Pe = ({ s }: { s: -1 | 1 }) => <Attach pose={p} to={s < 0 ? "peE" : "peD"}>{lado ? <PeLado /> : sp.vista === "costas" ? <PeCostas s={s} /> : <PeFrente s={s} />}</Attach>;
  const Perna = ({ s, far }: { s: -1 | 1; far?: boolean }) => { const [k, a] = s < 0 ? pE : pD; const leg = <Membro p={[[q[0] + s * (lado ? 6 : 22), q[1]], k, [a[0], a[1] - 8]]} w={32} c={far ? PELE.sh : PELE.c} sh={PELE.sh} />; return sp.vista === "frente" ? <g>{leg}<Pe s={s} /></g> : <g>{leg}<Pe s={s} /></g>; };
  const Braco = ({ s, far }: { s: -1 | 1; far?: boolean }) => { const [c, m] = s < 0 ? sp.bE : sp.bD, k = s < 0 ? sp.mE : sp.mD, flip = !lado && s < 0; return <g><Membro p={[s < 0 ? oE : oD, c, m]} w={28} c={far ? PELE.sh : PELE.c} sh={PELE.sh} /><Attach pose={p} to={s < 0 ? "maoE" : "maoD"}><g transform={flip ? "scale(1 -1)" : undefined}>{k === "aberta" ? <OpenHand k={PELE} /> : <Fist k={PELE} />}</g></Attach></g>; };
  const saia = lado ? [-34, -14, 8, 28] : [-46, -24, 0, 24, 46];
  p.body = <g>{sp.atras}
    {!sp.maosFrente && <Braco s={-1} far={lado} />}{!sp.dFrente && !sp.maosFrente && !lado && <Braco s={1} />}
    <Perna s={-1} far={lado} /><Perna s={1} />
    <Tronco2 o={o} q={q}>{(T) => <g>
      <Part d={formaTronco(T, sw, sw * 0.86, sw * 0.9, 10)} fill={PELE.c} shade={PELE.sh} rim={FOGO} sx={13} />
      {sp.vista === "frente" && <Line d="M-3,-20 q3,4 6,0" w={3.5} />}{sp.vista === "costas" && <Line d={`M0,${-T * 0.8} V${-14}`} w={3.5} c={PELE.sh} />}
      {saia.map((x, i) => <Folha key={x} x={x} y={-6} r={-x * 0.42} s={0.84} i={i + 1} />)}{saia.slice(1).map((x, i) => <Folha key={x} x={x - 11} y={-10} r={-(x - 11) * 0.36} s={0.62} i={i} />)}
      <Part d={`M${-sw * 0.96},-14 Q0,-2 ${sw * 0.96},-14 L${sw * 0.96},-2 Q0,10 ${-sw * 0.96},-2Z`} fill="#8b6a3c" shade="#5e4427" sx={6} sy={3} w={4} />
      {(lado ? [-30, -8, 14, 32] : [-50, -28, 0, 28, 50]).map((x, i) => <Folha key={x} x={x} y={-T - 2 + Math.abs(x) * 0.12} r={-x * 0.8} s={0.62} i={i} />)}
    </g>}</Tronco2>
    {sp.maosFrente && <Braco s={-1} />}{(sp.dFrente || sp.maosFrente || lado) && !sp.frente && <Braco s={1} />}
  </g>;
  p.front = sp.frente ? <g>{sp.frente}<Braco s={1} /></g> : undefined;
  return p;
}
const R = (eyes: Rosto["eyes"], brows: Rosto["brows"], mouth: Rosto["mouth"], x: Partial<Rosto> = {}): Rosto => ({ eyes, brows, mouth, ...x });
export const posesCurupira: Record<string, PoseC> = {
  "de frente": pose("de frente", { vista: "frente", bE: [[-66, -132], [-74, -92]], bD: [[66, -132], [74, -92]], rosto: R("aberto", "neutra", "X") }),
  "de costas": pose("de costas", { vista: "costas", bE: [[-66, -132], [-74, -92]], bD: [[66, -132], [74, -92]], rosto: R("aberto", "neutra", "X", { vista: "costas" }) }),
  "de perfil": pose("de perfil", { vista: "lado", o: [4, -186], bE: [[26, -138], [46, -108]], bD: [[4, -132], [16, -96]], pE: [[12, -64], [34, -24]], pD: [[-10, -64], [-18, -24]], rosto: R("aberto", "neutra", "X", { turn: 1, look: [0.5, 0] }) }),
  "mão no tronco": pose("mão no tronco", { vista: "frente", o: [-4, -186], bE: [[-68, -132], [-74, -92]], bD: [[74, -170], [112, -188]], mD: "aberta", dFrente: true, atras: <g transform="translate(150 -4)"><Tronco w={104} h={470} /></g>, rosto: R("aberto", "neutra", "X", { boca: "canto", turn: 0.35, look: [0.35, 0] }) }),
  "escondido": pose("escondido", { vista: "frente", o: [-10, -180], cab: [-24, 0, -9], bE: [[-70, -132], [-74, -92]], bD: [[66, -124], [66, -146]], frente: <g transform="translate(116 0)"><Tronco w={132} h={470} /></g>, rosto: R("aberto", "alta", "X", { turn: 0.1, look: [0.5, 0.1] }) }),
  "assobiando": pose("assobiando", { vista: "frente", cab: [0, -2, -4], bE: [[-66, -132], [-74, -92]], bD: [[66, -132], [74, -92]], rosto: R("meio", "alta", "U", { boca: "assobio", turn: 0.3 }) }),
  "olhando pra câmera": pose("olhando pra câmera", { vista: "frente", o: [0, -180], cab: [0, 6, 0], maosFrente: true, bE: [[-90, -134], [-52, -108]], bD: [[90, -134], [52, -108]], pE: [[-30, -62], [-38, -24]], pD: [[30, -62], [38, -24]], rosto: R("bravo", "brava", "X", { boca: "canto" }) }),
  "cabeça baixa": pose("cabeça baixa", { vista: "frente", o: [0, -178], cab: [0, 20, 7], bE: [[-62, -126], [-66, -84]], bD: [[62, -126], [66, -84]], rosto: R("meio", "triste", "X", { look: [0, 0.9] }) }),
};
export const EXPR_CURUPIRA: [string, Rosto][] = [["calmo", R("aberto", "neutra", "X")], ["sério", R("meio", "neutra", "X")], ["bravo", R("bravo", "brava", "dentes")], ["sorriso de canto", R("aberto", "alta", "X", { boca: "canto", turn: 0.2 })], ["olho arregalado", R("surpreso", "alta", "O")], ["olhar fixo", R("bravo", "neutra", "X")]];
export const curupira: CharacterDef = { id: "curupira", poses: posesCurupira, headBack: (st) => <FogoTras t={(st as Rosto).t ?? 0} />, head: (st) => <Cabeca st={st as Rosto} /> };
