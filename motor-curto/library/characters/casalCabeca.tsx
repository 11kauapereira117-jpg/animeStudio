/** Cabeças do casal. Nilo: cachos escuros. Dália: cabelo ondulado e a flor. Sempre com os dois olhos à vista. */
import type { ReactNode } from "react";
import { Line, Part } from "../../src/engine/draw";
import { Features, MouthLayer, type FaceSkin, type FaceState } from "../../src/rig/face";
import type { MedidasCabeca } from "../../src/rig/Actor";
export type Quem = "nilo" | "dalia";
export const PELE = { nilo: { c: "#c98d62", sh: "#a1653f" }, dalia: { c: "#f3c3a0", sh: "#d3937a" } } as const;
export const RIM = "#ffe2b4";
const SK: Record<Quem, FaceSkin> = {
  nilo: { skin: PELE.nilo.c, skinSh: PELE.nilo.sh, iris: "#8a5526", brow: "#2b1f24", browW: 1.15, eyeR: 28, eyeY: 0, gap: 37, mouthY: 72, mouthS: 0.88 },
  dalia: { skin: PELE.dalia.c, skinSh: PELE.dalia.sh, iris: "#4f9a63", brow: "#6d2f24", browW: 0.75, eyeR: 32, eyeY: -2, gap: 41, mouthY: 70, mouthS: 0.76, lidless: true },
};
const FACE: Record<Quem, string> = {
  nilo: "M-92,-28 C-97,-102 -52,-124 0,-124 C52,-124 97,-102 92,-28 C93,32 82,80 46,114 C26,130 -26,130 -46,114 C-82,80 -93,32 -92,-28Z",
  dalia: "M-93,-24 C-98,-100 -52,-124 0,-124 C52,-124 98,-100 93,-24 C94,36 66,88 24,114 C10,122 -10,122 -24,114 C-66,88 -94,36 -93,-24Z",
};
export const MEDIDAS_CASAL: Record<Quem, MedidasCabeca> = {
  nilo: { rosto: { x0: -98, y0: -100, x1: 98, y1: 126 }, cabeca: { x0: -124, y0: -190, x1: 124, y1: 128 }, olhos: { gap: 37, y: 0, r: 28 } },
  dalia: { rosto: { x0: -98, y0: -100, x1: 98, y1: 122 }, cabeca: { x0: -146, y0: -176, x1: 146, y1: 176 }, olhos: { gap: 41, y: -2, r: 32 } },
};
const N = "#3a2a30", NS = "#251a20", NL = "#6b4c4c", D = "#a4482f", DS = "#74301f", DL = "#d87a4d";

const Orelha = ({ s, x }: { s: -1 | 1; x: number }) => <g transform={`translate(${s * x} 4) scale(${s * 0.9} .9)`}><Part d="M-8,-22 C12,-34 27,-18 22,4 C19,20 8,26 -8,22Z" fill={PELE.nilo.c} shade={PELE.nilo.sh} sx={5} /><Line d="M4,-13 Q14,-9 8,8" w={3} /></g>;
export const Flor = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}>
  {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <g key={a} transform={`rotate(${a})`}><Part d="M-11,-8 C-18,-30 -8,-46 0,-50 C8,-46 18,-30 11,-8Z" fill="#e5487a" shade="#b02a5c" sx={5} sy={0} w={4} /></g>)}
  {[22, 82, 142, 202, 262, 322].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M-8,0 C-12,-18 -5,-27 0,-30 C5,-27 12,-18 8,0Z" fill="#ff86a8" stroke="#b02a5c" strokeWidth={2.5} /></g>)}
  <circle r={9} fill="#ffd266" stroke="#231a22" strokeWidth={3.5} /></g>;
const Lagrimas = ({ sk, t }: { sk: FaceSkin; t: number }) => <g>{[-1, 1].map((s) => { const x = s * (sk.gap! + 14) + t * 20, y = sk.eyeY! + sk.eyeR! * 0.9; return <Part key={s} d={`M${x},${y} C${x + 18},${y + 22} ${x + 16},${y + 42} ${x},${y + 44} C${x - 16},${y + 42} ${x - 18},${y + 22} ${x},${y}Z`} fill="#a9e0f7" shade="#6cb3dc" sx={5} sy={4} w={3.5} />; })}</g>;

export function CabeloTras({ q, sway }: { q: Quem; sway: number }): ReactNode {
  if (q === "nilo") return <Part d="M-92,-50 C-108,14 -100,62 -78,82 H78 C100,62 108,14 92,-50Z" fill={NS} shade="#1a1217" />;
  return <g transform={`rotate(${(sway * 0.5).toFixed(2)} 0 -60)`}>
    <Part d="M-104,-60 C-140,-6 -124,30 -138,66 C-152,100 -136,122 -144,146 C-124,150 -112,142 -106,132 C-104,152 -90,168 -70,172 C-66,156 -58,146 -44,138 H44 C58,146 66,156 70,172 C90,168 104,152 106,132 C112,142 124,150 144,146 C136,122 152,100 138,66 C124,30 140,-6 104,-60Z" fill={DS} shade="#4f1f17" />
    <Line d="M-116,40 C-126,74 -114,96 -122,120 M116,40 C126,74 114,96 122,120 M-96,70 C-102,96 -92,116 -84,140 M96,70 C102,96 92,116 84,140" w={4} c={D} /></g>;
}
export function Cabeca({ q, st, sway }: { q: Quem; st: FaceState; sway: number }) {
  const sk = SK[q], t = st.turn ?? 0, nilo = q === "nilo";
  return (
    <g>
      {nilo && ([-1, 1] as const).map((s) => (t * s > 0.7 ? null : <Orelha key={s} s={s} x={92 - s * t * 8} />))}
      <Part d={FACE[q]} fill={sk.skin} shade={sk.skinSh} rim={RIM} sx={18} sy={9}>
        {[-1, 1].map((s) => <ellipse key={s} cx={s * 64 + t * 16} cy={nilo ? 40 : 46} rx={nilo ? 16 : 20} ry={nilo ? 8 : 11} fill={nilo ? "#b2502f" : "#ee7466"} opacity={nilo ? 0.28 : 0.42} />)}
      </Part>
      <Features st={st} sk={sk} />
      {!nilo && ([-1, 1] as const).map((s) => { const shut = st.eyes === "fechado", r = sk.eyeR! * (st.eyes === "surpreso" ? 1.14 : 1); return <g key={s} transform={`translate(${s * sk.gap! + t * 20} ${sk.eyeY!}) scale(${s * (t * s > 0 ? 1 - 0.16 * Math.abs(t) : 1)} 1)`}><path transform={shut ? `translate(${r * 0.36} ${r * 0.72}) scale(.7)` : undefined} d={`M${r * 0.72},${-r * 0.8} Q${r * 1.1},${-r * 0.7} ${r * 1.42},${-r * 1.04} Q${r * 1.3},${-r * 0.5} ${r * 0.98},${-r * 0.3}Z`} fill="#231a22" stroke="#231a22" strokeWidth={3} strokeLinejoin="round" /></g>; })}
      {nilo ? <Line d={`M${-2 + t * 26},-2 C${6 + t * 30},16 ${15 + t * 30},28 ${11 + t * 28},34 Q${2 + t * 26},41 ${-11 + t * 26},34`} w={4.5} /> : <Line d={`M${-5 + t * 28},36 Q${2 + t * 30},43 ${8 + t * 28},35`} w={4} />}
      {/* pinta da Dália: ajuda a reconhecer no close */}
      {!nilo && <circle cx={47 + t * 14} cy={56} r={4} fill="#7c3d33" />}
      {st.lagrimas && <Lagrimas sk={sk} t={t} />}
      <MouthLayer st={st} sk={sk} />
      <g transform={`rotate(${(sway * 0.25).toFixed(2)} 0 -100)`}>
        {nilo ? <Part d="M-96,6 C-110,-26 -116,-60 -102,-88 C-126,-102 -116,-138 -90,-136 C-94,-164 -62,-178 -42,-162 C-28,-190 10,-190 20,-168 C42,-188 78,-174 74,-148 C104,-152 120,-122 102,-98 C120,-70 112,-28 96,6 C94,-16 92,-34 86,-50 C82,-64 74,-74 62,-82 C52,-62 34,-62 26,-80 C14,-58 -8,-58 -18,-80 C-30,-58 -50,-58 -58,-78 C-72,-72 -82,-60 -86,-48 C-92,-30 -94,-14 -96,6Z" fill={N} shade={NS} rim={RIM} sx={12} sy={-9}>
          <path d="M-78,-124 C-68,-144 -48,-146 -36,-134 C-52,-134 -64,-128 -72,-112Z M-14,-150 C0,-166 18,-160 22,-146 C8,-150 -4,-146 -12,-136Z M50,-138 C68,-142 80,-130 78,-116 C70,-126 60,-128 48,-124Z" fill={NL} />
          <Line d="M-42,-162 C-24,-150 -24,-128 -40,-122 C-52,-120 -56,-132 -46,-136 M20,-168 C38,-154 38,-130 22,-124 C10,-122 8,-134 16,-138 M74,-148 C84,-132 80,-114 66,-110 M-90,-136 C-78,-126 -80,-108 -92,-102" w={3.5} c={NS} /></Part>
          : <>
            <Part d="M-92,-70 C-116,-26 -116,16 -104,48 C-114,70 -106,92 -92,106 C-94,86 -86,72 -84,52 C-82,24 -88,-10 -78,-48Z" fill={D} shade={DS} sx={7} sy={0} />
            <Part d="M92,-70 C116,-26 116,16 104,48 C114,70 106,92 92,106 C94,86 86,72 84,52 C82,24 88,-10 78,-48Z" fill={D} shade={DS} sx={7} sy={0} />
            <Part d="M-104,-14 C-124,-70 -112,-128 -70,-152 C-30,-176 24,-176 60,-154 C108,-128 124,-70 104,-14 C100,-40 90,-60 74,-78 C58,-94 46,-108 38,-124 C24,-92 -20,-66 -72,-60 C-88,-50 -98,-34 -104,-14Z" fill={D} shade={DS} rim={RIM} sx={12} sy={-9}>
              <path d="M-82,-104 C-68,-132 -30,-148 4,-148 C-20,-136 -52,-118 -66,-92Z" fill={DL} /><Line d="M38,-124 C30,-140 14,-150 -4,-154 M14,-108 C-8,-92 -40,-80 -70,-78" w={3.5} c={DS} /></Part>
            <Flor x={82} y={-104} s={0.92} /></>}
      </g>
    </g>);
}
