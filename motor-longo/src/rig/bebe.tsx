/** Bebê do cartão IDADE 0 (RASCUNHO do E1). O Aren de verdade é desenhado e aprovado no E2. */
import { Line, Part } from "../engine/draw";
import { Features, MouthLayer, type FaceSkin, type FaceState } from "./face";
const SK: FaceSkin = { skin: "#f6c7a4", skinSh: "#dc9a7e", iris: "#e08a2c", brow: "#4a3440", browW: 0.75, eyeR: 37, eyeY: 14, gap: 44, mouthY: 76, mouthS: 0.8, lidless: true };
export const BebeCabeca = ({ st, sway = 0 }: { st: FaceState; sway?: number }) => (
  <g>
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 121} 22) scale(${s} 1)`}><Part d="M-8,-20 C12,-30 24,-16 20,4 C16,20 6,24 -8,20Z" fill={SK.skin} shade={SK.skinSh} sx={5} /></g>)}
    <Part d="M-122,4 C-126,-84 -66,-124 0,-124 C66,-124 126,-84 122,4 C130,60 88,112 0,114 C-88,112 -130,60 -122,4Z" fill={SK.skin} shade={SK.skinSh} sx={20} sy={12} />
    <ellipse cx={-82} cy={62} rx={24} ry={15} fill="#f0856b" opacity={0.5} /><ellipse cx={82} cy={62} rx={24} ry={15} fill="#f0856b" opacity={0.5} />
    <Features st={st} sk={SK} /><Line d="M-7,54 Q0,60 7,54" w={4} /><MouthLayer st={st} sk={SK} />
    <g transform={`rotate(${sway} 0 -110)`}>
      <Part d="M-74,-94 C-70,-138 -20,-152 10,-146 C52,-146 82,-122 86,-88 C62,-104 44,-106 30,-104 C34,-96 32,-88 26,-80 C10,-100 -40,-106 -74,-94Z" fill="#4a3440" shade="#33222e" sx={10} sy={-8} />
      <Part d="M-14,-146 C-42,-150 -46,-186 -16,-192 C-26,-176 -14,-166 4,-160 C20,-150 26,-118 6,-74 C-2,-92 -26,-112 -14,-146Z" fill="#f4f1ea" shade="#c9c4d0" sx={8} sy={4} />
    </g>
  </g>
);
