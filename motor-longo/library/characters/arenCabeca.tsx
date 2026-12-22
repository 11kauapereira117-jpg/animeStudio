/** Aren: cabeça em 5 idades (frente e lado). Assinatura: mecha branca na testa, olhos cor de brasa. Cicatriz no queixo a partir dos 17. */
import { INK, Line, Part } from "../../src/engine/draw";
import { BROW, Eye, Features, MouthLayer, MouthShape, type FaceSkin, type FaceState } from "../../src/rig/face";
export type Idade = 0 | 7 | 12 | 17 | 25;
export const PELE = { c: "#efb78f", sh: "#cb8767" };
export const RIM = "#ffb066";
const H = "#4b3543", HS = "#32222e", HL = "#775566", W = "#f6f3ec", WS = "#c6c0cf";
const base = { skin: PELE.c, skinSh: PELE.sh, iris: "#e58a26", brow: "#3b2833" };
const SK: Record<Idade, FaceSkin> = {
  0: { ...base, browW: 0.6, eyeR: 36, eyeY: 18, gap: 44, mouthY: 78, mouthS: 0.72, lidless: true },
  7: { ...base, browW: 0.8, eyeR: 36, eyeY: 4, gap: 41, mouthY: 76, mouthS: 0.85, lidless: true },
  12: { ...base, browW: 0.95, eyeR: 32, eyeY: -4, gap: 38, mouthY: 73, mouthS: 0.88 },
  17: { ...base, browW: 1.1, eyeR: 27, eyeY: -12, gap: 37, mouthY: 66, mouthS: 0.85 },
  25: { ...base, browW: 1.3, eyeR: 23, eyeY: -20, gap: 37, mouthY: 66, mouthS: 0.88 },
};
const FACE: Record<Idade, string> = {
  0: "M-122,4 C-126,-84 -66,-124 0,-124 C66,-124 126,-84 122,4 C130,60 88,112 0,114 C-88,112 -130,60 -122,4Z",
  7: "M-106,-8 C-110,-92 -58,-124 0,-124 C58,-124 110,-92 106,-8 C110,52 70,112 0,114 C-70,112 -110,52 -106,-8Z",
  12: "M-99,-20 C-103,-98 -54,-124 0,-124 C54,-124 103,-98 99,-20 C100,44 62,114 0,120 C-62,114 -100,44 -99,-20Z",
  17: "M-92,-28 C-97,-102 -52,-124 0,-124 C52,-124 97,-102 92,-28 C92,32 78,82 40,116 C22,128 -22,128 -40,116 C-78,82 -92,32 -92,-28Z",
  25: "M-93,-34 C-98,-106 -52,-126 0,-126 C52,-126 98,-106 93,-34 C95,16 92,60 82,86 C68,114 40,138 24,140 H-24 C-40,138 -68,114 -82,86 C-92,60 -95,16 -93,-34Z",
};
const Cicatriz = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y}) rotate(24)`}><Line d="M0,-17 L0,17" w={8} c="#b0604f" /><Line d="M0,-15 L0,15" w={4} c="#ffe3d2" /><Line d="M-7,-7 H7 M-7,6 H7" w={3} c="#b0604f" /></g>;
/** Mecha branca: a mesma forma em todas as idades. Raiz no alto, ponta na testa. */
const Mecha = ({ s = 1, x = 0, y = 0, r = 0 }: { s?: number; x?: number; y?: number; r?: number }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><Part d="M16,-62 C-20,-56 -44,-26 -38,8 C-34,34 -18,52 4,66 C-2,40 6,20 26,4 C38,-10 38,-38 16,-62Z" fill={W} shade={WS} sx={9} sy={2} /><Line d="M6,-46 C-14,-30 -24,-4 -12,30 M18,-36 C10,-22 4,-8 4,8" w={3.5} c={WS} /></g>;
const Orelha = ({ s, x, y, k = 1 }: { s: number; x: number; y: number; k?: number }) => <g transform={`translate(${s * x} ${y}) scale(${s * k} ${k})`}><Part d="M-8,-22 C12,-34 27,-18 22,4 C19,20 8,26 -8,22Z" fill={PELE.c} shade={PELE.sh} sx={5} /><Line d="M4,-13 Q14,-9 8,8" w={3} /></g>;

const FRONT: Record<Idade, string> = {
  0: "M-74,-94 C-70,-138 -20,-152 10,-146 C52,-146 82,-122 86,-88 C62,-104 44,-106 30,-104 C34,-96 32,-88 26,-80 C10,-100 -40,-106 -74,-94Z",
  7: "M-111,8 C-134,-60 -118,-120 -78,-142 L-96,-168 L-50,-156 L-40,-186 L-6,-162 L24,-188 L36,-158 L78,-166 L74,-140 C118,-118 134,-60 111,8 C108,-16 104,-34 98,-48 L80,-34 L70,-68 L48,-46 L30,-84 L8,-62 L-22,-88 L-42,-50 L-64,-72 L-80,-36 L-98,-48 C-104,-34 -108,-16 -111,8Z",
  12: "M-104,34 C-134,-40 -124,-116 -76,-146 C-40,-172 0,-166 14,-176 C22,-164 24,-160 30,-160 C46,-164 60,-172 68,-168 C66,-158 70,-152 78,-146 C124,-114 132,-40 104,34 C102,4 100,-20 92,-44 L82,-26 C78,-50 72,-66 58,-80 C40,-66 14,-62 -16,-78 C-30,-58 -56,-48 -82,-50 C-92,-28 -100,4 -104,34Z",
  17: "M-96,46 C-126,-20 -130,-96 -88,-134 L-116,-140 C-92,-160 -66,-162 -48,-164 L-58,-186 C-30,-184 -10,-176 6,-168 C26,-186 52,-190 74,-184 L64,-164 C92,-162 110,-150 122,-134 L94,-128 C128,-94 126,-20 96,46 C96,14 94,-12 86,-46 L74,-30 C72,-56 62,-78 48,-90 C30,-76 6,-74 -20,-86 C-34,-62 -58,-54 -78,-56 C-90,-26 -94,12 -96,46Z",
  25: "M-96,52 C-124,-16 -128,-98 -82,-138 C-50,-170 -8,-176 30,-168 C84,-162 126,-118 118,-40 C116,0 106,30 96,52 C98,16 96,-22 82,-62 C64,-86 40,-98 18,-104 C-10,-96 -44,-90 -76,-66 C-90,-30 -98,14 -96,52Z",
};
const Nariz = ({ id, t }: { id: Idade; t: number }) => id === 0 ? <Line d="M-7,54 Q0,60 7,54" w={4} /> : id === 7 ? <Line d={`M${-8 + t * 26},42 Q${t * 30},51 ${8 + t * 26},42`} w={4.5} />
  : id === 12 ? <Line d={`M${-2 + t * 26},14 C${8 + t * 30},26 ${12 + t * 30},38 ${-8 + t * 26},42`} w={4.5} /> : id === 17 ? <Line d={`M${-2 + t * 26},-6 C${6 + t * 30},14 ${16 + t * 30},30 ${12 + t * 28},36 Q${2 + t * 26},42 ${-10 + t * 26},36`} w={4.5} />
    : <g transform={`translate(${t * 26} 0)`}><path d="M4,-22 L18,32 L4,38Z" fill={PELE.sh} /><Line d="M-6,-24 C-2,0 -14,24 -16,30 Q-12,40 -4,37 Q4,43 10,37 Q20,38 18,28" w={4.5} /></g>;

export const CabelosTras = ({ id, sway, lado }: { id: Idade; sway: number; lado?: boolean }) => {
  if (lado || id < 12) return null;
  return <g transform={`rotate(${(sway * 0.4).toFixed(2)} 0 -40)`}>{id === 12 ? <Part d="M-104,-40 C-122,30 -112,66 -90,84 L-76,66 H76 L90,84 C112,66 122,30 104,-40Z" fill={HS} shade="#241721" />
    : id === 17 ? <Part d="M-102,-50 C-126,30 -124,84 -104,120 L-88,98 L-76,132 L-50,100 H50 L78,130 L88,98 L106,118 C124,84 126,30 102,-50Z" fill={HS} shade="#241721" />
      : <Part d="M-100,-60 C-128,20 -138,96 -122,156 C-108,148 -100,140 -94,130 C-90,150 -80,166 -66,174 L-40,130 H40 L66,174 C82,166 90,150 94,130 C100,140 110,148 122,154 C138,96 128,20 100,-60Z" fill={HS} shade="#241721" />}</g>;
};
export function CabecaFrente({ id, st, sway }: { id: Idade; st: FaceState; sway: number }) {
  const sk = SK[id], t = st.turn ?? 0, ex = { 0: 121, 7: 106, 12: 98, 17: 92, 25: 93 }[id];
  return (
    <g>
      <Orelha s={-1} x={ex + t * 8} y={id < 12 ? 20 : 4} k={id < 12 ? 1 : 0.9} /><Orelha s={1} x={ex - t * 8} y={id < 12 ? 20 : 4} k={id < 12 ? 1 : 0.9} />
      <Part d={FACE[id]} fill={sk.skin} shade={sk.skinSh} rim={RIM} sx={18} sy={9}>
        {id === 25 && <path d="M-96,20 C-84,40 -70,46 -56,46 C-40,42 -34,40 0,41 C34,40 40,42 56,46 C70,46 84,40 96,20 V150 H-96Z" fill="#8a5d58" opacity={0.34} transform={`translate(${t * 10} 0)`} />}
        {id < 17 && [-1, 1].map((s) => <ellipse key={s} cx={s * (id === 0 ? 84 : 72) + t * 16} cy={id === 0 ? 64 : id === 7 ? 54 : 44} rx={id < 12 ? 21 : 17} ry={id < 12 ? 13 : 9} fill="#e9775d" opacity={id < 12 ? 0.5 : 0.32} />)}
      </Part>
      {id === 25 && <Line d={`M${-62 + t * 18},22 Q${-54 + t * 18},32 ${-42 + t * 18},34 M${62 + t * 18},22 Q${54 + t * 18},32 ${42 + t * 18},34`} w={3} c={PELE.sh} />}
      {id === 7 && <g fill="#c9785a">{[[-84, 40], [-72, 36], [-62, 42], [64, 42], [74, 36], [86, 40]].map(([x, y]) => <circle key={x} cx={x! + t * 16} cy={y} r={3.4} />)}</g>}
      <Features st={st} sk={sk} /><Nariz id={id} t={t} /><MouthLayer st={st} sk={sk} />
      {id >= 17 && <Cicatriz x={30 + t * 14} y={id === 17 ? 97 : 108} />}
      <g transform={`rotate(${(sway * (id < 12 ? 0.5 : 0.25)).toFixed(2)} 0 -100)`}>
        <Part d={FRONT[id]} fill={H} shade={HS} rim={id ? RIM : undefined} sx={14} sy={-9}>
          {id > 0 && <><path d={id === 7 ? "M42,-134 C66,-126 84,-108 92,-84 C78,-102 60,-114 40,-120Z" : "M40,-146 C70,-138 92,-116 98,-88 C82,-110 62,-124 38,-130Z"} fill={HL} /><path d="M-84,-98 C-78,-116 -66,-130 -50,-138 C-58,-122 -66,-108 -70,-92Z" fill={HL} /></>}
        </Part>
        <Mecha {...({ 0: { s: 0.58, x: 0, y: -104 }, 7: { s: 0.78, x: -4, y: -98, r: 4 }, 12: { s: 0.84, x: -10, y: -100, r: 4 }, 17: { s: 0.86, x: -10, y: -104, r: 6 }, 25: { s: 0.94, x: -22, y: -102, r: 30 } }[id])} />
      </g>
    </g>);
}
const LADO: Record<Exclude<Idade, 0>, { nx: number; ny: number; ch: string; ey: number }> = {
  7: { nx: 114, ny: 36, ch: "C104,54 106,62 102,70 C106,84 92,104 62,110 C30,118 0,112 -20,96", ey: 6 },
  12: { nx: 118, ny: 32, ch: "C104,50 106,58 102,68 C106,84 98,108 70,116 C36,118 4,104 -18,84", ey: -4 },
  17: { nx: 124, ny: 28, ch: "C106,44 108,54 104,64 C108,80 106,112 82,122 C50,122 8,92 -14,68", ey: -12 },
  25: { nx: 130, ny: 30, ch: "C110,44 112,56 106,66 C112,82 114,124 86,136 C48,136 2,100 -14,70", ey: -20 },
};
export function CabecaLado({ id, st, sway }: { id: Exclude<Idade, 0>; st: FaceState; sway: number }) {
  const L = LADO[id], sk = { ...SK[id], gap: 0, eyeR: SK[id].eyeR! * 0.94 }, [dy, ang] = BROW[st.brows], bw = sk.browW!, top = L.ey - sk.eyeR * 1.1 - 13;
  return (
    <g>
      {id >= 12 && <g transform={`rotate(${(-sway * 0.8).toFixed(2)} -40 0)`}><Part d={id === 12 ? "M-60,-40 C-130,-20 -132,50 -112,84 L-92,66 L-76,92 L-40,50Z" : id === 17 ? "M-60,-60 C-144,-20 -146,70 -124,120 L-104,94 L-90,130 L-62,96 L-30,50Z" : "M-60,-60 C-150,-20 -166,90 -146,164 C-130,154 -122,146 -114,132 C-108,154 -98,168 -82,176 L-54,110 L-24,60Z"} fill={HS} shade="#241721" /></g>}
      <Part d={`M-20,-124 C50,-126 92,-98 95,-52 C96,-30 92,-16 ${L.nx - 16},${L.ny - 24} Q${L.nx + 6},${L.ny - 6} ${L.nx - 4},${L.ny + 3} Q${L.nx - 14},${L.ny + 10} 100,${L.ny + 10} ${L.ch} C-80,80 -106,30 -106,-30 C-106,-92 -72,-124 -20,-124Z`} fill={sk.skin} shade={sk.skinSh} sx={-16} sy={9}>
        {id === 25 && <path d="M-30,20 C0,50 40,46 60,46 C80,40 100,42 130,42 V150 H-30Z" fill="#8a5d58" opacity={0.34} />}
      </Part>
      {id < 17 && <ellipse cx={42} cy={id === 7 ? 54 : 44} rx={19} ry={11} fill="#e9775d" opacity={0.42} />}
      <g transform="translate(58 0) scale(.78 1)"><Eye side={1} st={{ ...st, turn: 0 }} sk={{ ...sk, eyeY: L.ey }} /></g>
      <g transform={`translate(62 ${top + dy}) rotate(${ang})`}><path d={`M-28,${5 * bw} C-22,${-9 * bw} 12,${-13 * bw} 30,${3 * bw} C14,${-1 * bw} -8,${3 * bw} -28,${5 * bw}Z`} fill={sk.brow} stroke={sk.brow} strokeWidth={5 * bw} strokeLinejoin="round" /></g>
      <g transform={`translate(80 ${sk.mouthY! + 1}) scale(${0.6 * sk.mouthS!} ${sk.mouthS})`}><MouthShape m={st.mouth} /></g>
      {id >= 17 && <Cicatriz x={72} y={id === 17 ? 100 : 112} />}
      <Part d="M-26,-22 C-10,-34 8,-18 2,6 C-2,22 -14,28 -24,20Z" fill={sk.skin} shade={sk.skinSh} sx={5} /><Line d="M-15,-12 Q-6,-8 -12,8" w={3} />
      <g transform={`rotate(${(-sway * 0.25).toFixed(2)} 0 -100)`}>
        <Part d={id === 7 ? "M104,-60 C108,-104 84,-140 52,-150 L62,-178 L22,-162 L4,-190 L-20,-160 L-60,-174 L-62,-146 L-104,-140 L-100,-112 C-136,-80 -136,-20 -112,30 L-92,70 L-78,44 L-60,58 L-46,10 L-30,-26 L-12,-42 L4,-24 L20,-66 L40,-52 L56,-86 L76,-66 L86,-82Z"
          : id === 12 ? "M104,-58 C106,-124 52,-168 0,-166 C-20,-178 -34,-176 -44,-170 L-38,-160 C-112,-146 -138,-78 -122,0 C-116,34 -104,56 -88,74 L-74,52 L-60,64 C-54,34 -44,4 -32,-26 L-10,-40 L4,-16 C10,-40 18,-58 34,-76 C58,-74 84,-68 104,-58Z"
            : id === 17 ? "M102,-62 C108,-110 88,-142 58,-158 L72,-182 C40,-190 16,-180 0,-168 L-30,-188 L-36,-162 L-84,-168 L-78,-144 L-122,-128 L-106,-108 C-134,-60 -128,10 -100,64 L-80,40 L-62,60 C-56,30 -46,2 -32,-26 L-12,-42 L4,-4 C12,-36 18,-62 36,-84 C60,-80 84,-72 102,-62Z"
              : "M94,-74 C92,-130 44,-172 -14,-170 C-92,-166 -136,-104 -126,-24 C-122,16 -110,46 -92,72 L-60,58 C-56,28 -46,0 -32,-26 L-12,-44 L2,16 C10,-22 14,-62 30,-92 C54,-96 78,-88 94,-74Z"} fill={H} shade={HS} sx={-14} sy={-9}><path d="M-70,-120 C-40,-142 -6,-148 24,-142 C0,-132 -40,-122 -64,-98Z" fill={HL} /></Part>
        <g transform={`translate(${id === 25 ? 50 : 62} ${id === 25 ? -108 : -96}) scale(-1 1) rotate(${id === 25 ? 24 : 4})`}><Mecha s={{ 7: 0.76, 12: 0.8, 17: 0.84, 25: 0.88 }[id]} /></g>
      </g>
    </g>);
}
export const Lagrimas = ({ id }: { id: Idade }) => <g>{[-1, 1].map((s) => <Part key={s} d={`M${s * 62},${SK[id].eyeY! + 26} C${s * 80},${SK[id].eyeY! + 48} ${s * 78},${SK[id].eyeY! + 66} ${s * 66},${SK[id].eyeY! + 68} C${s * 54},${SK[id].eyeY! + 66} ${s * 52},${SK[id].eyeY! + 48} ${s * 62},${SK[id].eyeY! + 26}Z`} fill="#9fdcf5" shade="#6cb3dc" sx={5} sy={4} w={3.5} />)}</g>;
void INK;
