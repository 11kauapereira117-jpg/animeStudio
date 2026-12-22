/** Bram, o ferreiro (APROVADO no E1: nunca redesenhar). Pés em 0,0; para cima é negativo. */
import { INK, Line, Part, Tube } from "../../src/engine/draw";
import { an, Attach, type Pose } from "../../src/rig/anchors";
import type { CharacterDef } from "../../src/rig/Actor";
import { Features, HeadShape, MouthLayer, type FaceSkin } from "../../src/rig/face";
import { Fist, OpenHand, PointHand } from "../../src/rig/hands";

const RIM = "#ffb066";
const SK: FaceSkin = { skin: "#e3a477", skinSh: "#bd7655", iris: "#5f8a5a", brow: "#7a2f18", browW: 1.35, mouthY: 72 };
const K = { c: SK.skin, sh: SK.skinSh };
const HAIR = "#a9431f", HAIR_S = "#7c2c17", HAIR_L = "#d9713a";
const SHIRT = "#dfcda4", SHIRT_S = "#b59a78", AP = "#7a4a2c", AP_S = "#57321f", PANT = "#474459", PANT_S = "#322f42", BOOT = "#4a3026", BOOT_S = "#332019";

const Legs = () => (
  <g>
    {[-1, 1].map((s) => (
      <g key={s}>
        <Part d={s < 0 ? "M-120,-215 L-4,-215 L-14,-44 L-104,-44Z" : "M120,-215 L4,-215 L14,-44 L104,-44Z"} fill={PANT} shade={PANT_S} rim={s < 0 ? RIM : undefined} />
        <Part d={s < 0 ? "M-108,-70 L-12,-70 C-10,-40 -12,-20 -10,2 L-134,2 C-142,-24 -124,-38 -106,-42Z" : "M108,-70 L12,-70 C10,-40 12,-20 10,2 L134,2 C142,-24 124,-38 106,-42Z"} fill={BOOT} shade={BOOT_S} rim={s < 0 ? RIM : undefined} />
        <Line d={s < 0 ? "M-133,-9 H-11" : "M133,-9 H11"} w={6} /><Line d={s < 0 ? "M-106,-58 H-14" : "M106,-58 H14"} w={3} />
      </g>))}
  </g>
);
const Torso = () => (
  <g>
    <Part d="M-70,-398 C-114,-394 -132,-360 -134,-310 C-142,-270 -138,-230 -122,-196 L122,-196 C138,-230 142,-270 134,-310 C132,-360 114,-394 70,-398 C40,-380 -40,-380 -70,-398Z" fill={SHIRT} shade={SHIRT_S} rim={RIM} sx={24} />
    <Tube d="M-52,-350 L-66,-392" w={18} fill={AP} shade={AP_S} cap="butt" /><Tube d="M52,-350 L66,-392" w={18} fill={AP} shade={AP_S} cap="butt" />
    <Part d="M-66,-352 Q0,-342 66,-352 C72,-300 112,-272 118,-232 L110,-74 Q0,-52 -110,-74 L-118,-232 C-112,-272 -72,-300 -66,-352Z" fill={AP} shade={AP_S} sx={22}>
      <path d="M-70,-120 l30,-12 l14,20 l-28,12Z M40,-292 q22,-8 28,10 q-10,16 -28,6Z" fill={AP_S} opacity={0.7} />
    </Part>
    <Line d="M-58,-342 Q0,-333 58,-342 M-100,-84 Q0,-63 100,-84" w={2.5} c="#c98c55" />
    <Part d="M-122,-236 Q0,-214 122,-236 L122,-204 Q0,-182 -122,-204Z" fill="#3d2a26" shade="#2a1b19" sx={10} sy={4} />
    <Part d="M-22,-228 H22 V-188 H-22Z" fill="#e0ad4a" shade="#a87428" sx={6} sy={5} /><path d="M-9,-217 H9 V-199 H-9Z" fill="#3d2a26" />
    <Tube d="M72,-186 L78,-120" w={10} fill="#a9adb8" shade="#72778a" /><Tube d="M88,-186 L84,-116" w={10} fill="#a9adb8" shade="#72778a" />
    <Part d="M50,-172 L108,-176 L104,-112 L56,-108Z" fill="#8d5936" shade={AP_S} sx={8} sy={6} />
  </g>
);
const Sleeve = ({ d }: { d: string }) => <Tube d={d} w={66} fill={SHIRT} shade={SHIRT_S} />;
const Fore = ({ d }: { d: string }) => <Tube d={d} w={48} fill={K.c} shade={K.sh} />;
const Cuff = ({ x, y, r }: { x: number; y: number; r: number }) => <g transform={`translate(${x} ${y}) rotate(${r})`}><Part d="M-14,-38 Q0,-44 14,-38 L14,38 Q0,44 -14,38Z" fill={SHIRT} shade={SHIRT_S} sx={6} /></g>;
const feet = { peE: an(-70, 0), peD: an(70, 0) };

function make(id: string, anchors: Pose["anchors"], body: (p: Pose) => React.ReactNode, front?: (p: Pose) => React.ReactNode): Pose {
  const p: Pose = { id, anchors, body: null };
  p.body = body(p); p.front = front?.(p);
  return p;
}
const poses: Record<string, Pose> = {
  parado: make("parado", { ...feet, cabeca: an(0, -486, 0), pescoco: an(0, -395), peito: an(0, -310), maoE: an(-138, -214, 14), maoD: an(176, -196, 82) },
    () => <g><Legs /><Torso /></g>,
    (p) => <g>
      <Fore d="M-196,-268 Q-176,-226 -136,-216" /><Sleeve d="M-114,-338 Q-172,-326 -194,-280" /><Cuff x={-194} y={-268} r={74} /><Attach pose={p} to="maoE"><Fist k={K} /></Attach>
      <Fore d="M172,-270 Q182,-236 177,-204" /><Sleeve d="M114,-338 Q160,-326 170,-282" /><Cuff x={172} y={-268} r={84} /><Attach pose={p} to="maoD"><Fist k={K} /></Attach>
    </g>),
  apontando: make("apontando", { ...feet, cabeca: an(-16, -488, -5), pescoco: an(-6, -395), peito: an(-4, -310), maoE: an(-298, -432, -156), maoD: an(176, -196, 82) },
    () => <g><Legs /><g transform="translate(-14 -2) skewX(2)"><Torso /></g></g>,
    (p) => <g>
      <Fore d="M-208,-388 L-296,-430" /><Sleeve d="M-114,-342 Q-160,-358 -204,-386" /><Cuff x={-214} y={-390} r={25} /><Attach pose={p} to="maoE"><g transform="scale(1 -1)"><PointHand k={K} /></g></Attach>
      <Fore d="M172,-270 Q182,-236 177,-204" /><Sleeve d="M108,-338 Q158,-326 170,-282" /><Cuff x={172} y={-268} r={84} /><Attach pose={p} to="maoD"><Fist k={K} /></Attach>
    </g>),
  assustado: make("assustado", { ...feet, cabeca: an(0, -470, 0), pescoco: an(0, -390), peito: an(0, -310), maoE: an(-146, -540, -58), maoD: an(146, -540, -122) },
    () => <g><Legs /><Torso /></g>,
    (p) => <g>
      <Fore d="M-212,-396 Q-200,-480 -152,-532" /><Sleeve d="M-122,-334 Q-190,-328 -212,-384" /><Cuff x={-211} y={-398} r={-84} /><Attach pose={p} to="maoE"><OpenHand k={K} /></Attach>
      <Fore d="M212,-396 Q200,-480 152,-532" /><Sleeve d="M122,-334 Q190,-328 212,-384" /><Cuff x={211} y={-398} r={84} /><Attach pose={p} to="maoD"><g transform="scale(1 -1)"><OpenHand k={K} /></g></Attach>
    </g>),
};
const FACE = "M-97,-30 C-100,-102 -52,-124 0,-124 C52,-124 100,-102 97,-30 C98,30 92,64 70,90 C48,112 22,118 0,118 C-22,118 -48,112 -70,90 C-92,64 -98,30 -97,-30Z";

export const bram: CharacterDef = {
  id: "bram", poses,
  headBack: (_st, sway) => (
    <g>
      <g transform={`rotate(${sway} 70 20)`}>
        <Part d="M56,-30 C120,-20 150,40 142,96 C138,130 124,150 108,166 C112,136 100,118 84,100 C64,78 50,40 56,-30Z" fill={HAIR_S} shade="#5c1f12" />
        <Part d="M84,28 C100,22 124,26 132,38 L126,56 C112,46 98,46 86,50Z" fill="#e0ad4a" shade="#a87428" sx={6} />
      </g>
      <Part d="M-104,-60 C-124,0 -116,54 -96,80 L96,80 C116,54 124,0 104,-60Z" fill={HAIR_S} shade="#5c1f12" />
    </g>),
  head: (st, sway) => {
    const t = st.turn ?? 0;
    return (
      <g>
        {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 99 - t * 9} 4) scale(${s} 1)`}><Part d="M-8,-22 C10,-34 26,-20 22,2 C20,20 8,28 -8,24Z" fill={SK.skin} shade={SK.skinSh} sx={5} /><Line d="M4,-14 Q14,-10 8,8" w={3} /></g>)}
        <HeadShape d={FACE} sk={SK} rim={RIM} />
        {/* bochechas coradas do calor da forja */}
        <ellipse cx={-66 + t * 14} cy={32} rx={20} ry={12} fill="#e0694a" opacity={0.4} /><ellipse cx={70 + t * 14} cy={32} rx={20} ry={12} fill="#e0694a" opacity={0.4} />
        <Features st={st} sk={SK} />
        {/* barba: presa ao queixo, balança só na ponta */}
        <g transform={`rotate(${(sway * 0.35).toFixed(2)} 0 60)`}>
          <Part d={`M-101,-8 C-88,14 -84,40 -62,42 C-36,40 -20,${44} ${t * 14},44 C24,44 40,40 64,42 C86,40 90,14 101,-8 C114,44 112,92 88,128 C82,124 78,122 74,120 C70,142 54,160 36,168 C34,160 30,156 24,152 C16,170 4,184 -8,190 C-12,176 -18,164 -28,154 C-34,160 -42,164 -52,164 C-66,150 -74,136 -76,120 C-80,124 -86,126 -92,126 C-112,92 -114,44 -101,-8Z`} fill={HAIR} shade={HAIR_S} rim={RIM} sx={20} sy={12}>
            <path d="M-64,70 C-60,100 -52,122 -40,138 M-14,104 C-14,130 -10,150 -4,166 M44,96 C44,116 40,134 32,146" fill="none" stroke={HAIR_S} strokeWidth={5} strokeLinecap="round" />
            <path d="M-84,60 C-82,84 -74,100 -66,110 M-38,100 C-36,118 -30,130 -24,138" fill="none" stroke={HAIR_L} strokeWidth={5} strokeLinecap="round" />
          </Part>
        </g>
        <MouthLayer st={st} sk={SK} />
        <g transform={`translate(${t * 20} 0)`}>
          <Part d="M0,40 C-18,28 -44,30 -62,48 C-70,58 -78,60 -86,56 C-82,72 -58,78 -40,70 C-24,64 -10,58 0,56 C10,58 24,64 40,70 C58,78 82,72 86,56 C78,60 70,58 62,48 C44,30 18,28 0,40Z" fill={HAIR} shade={HAIR_S} sx={4} sy={-8} />
          <Part d="M-15,14 C-28,18 -28,42 -10,43 C-4,47 8,47 12,43 C30,42 30,18 16,14 C12,2 -10,2 -15,14Z" fill="#dc8f66" shade={SK.skinSh} sx={8} sy={5} w={4} />
        </g>
        {/* cabelo da frente: massa + mechas afinadas + brilho */}
        <g transform={`rotate(${(sway * 0.25).toFixed(2)} 0 -90)`}>
          <Part d="M-103,-4 C-126,-100 -78,-168 6,-172 C40,-186 64,-176 74,-164 C112,-138 122,-76 104,-4 C100,-34 98,-58 90,-80 C86,-76 80,-74 74,-74 C74,-84 68,-92 60,-98 C40,-88 10,-84 -20,-92 C-14,-96 -10,-102 -8,-108 C-36,-92 -66,-86 -88,-82 C-97,-58 -100,-34 -103,-4Z" fill={HAIR} shade={HAIR_S} rim={RIM} sx={16} sy={-10}>
            <path d="M-84,-104 C-62,-140 -20,-154 20,-152 C-10,-142 -46,-128 -66,-98Z" fill={HAIR_L} /><path d="M34,-150 C62,-140 80,-122 88,-98 C76,-114 58,-128 36,-136Z" fill={HAIR_L} opacity={0.6} />
            <path d="M-10,-160 C-34,-142 -40,-122 -8,-108 M44,-164 C70,-140 76,-116 60,-98" fill="none" stroke={HAIR_S} strokeWidth={5} strokeLinecap="round" />
          </Part>
        </g>
        {/* fuligem */}
        <path d={`M${54 + t * 10},8 q14,-6 22,2 q-8,10 -22,-2Z`} fill={INK} opacity={0.28} />
      </g>);
  },
};
/** Marreta: preso à mão, cabo desce até o chão. */
export const Marreta = () => (
  <g transform="rotate(-82) translate(4 8)">
    <Tube d="M4,-62 L4,150" w={18} fill="#a8713f" shade="#74482a" /><Line d="M-4,-40 H12 M-4,-28 H12" w={3} />
    <Part d="M-54,146 Q-58,140 -50,136 H58 Q66,140 62,148 V184 Q64,192 56,194 H-50 Q-58,190 -54,184Z" fill="#8f95a8" shade="#5d6278" rim={RIM} sx={12} sy={10} /><Line d="M-30,138 V192 M38,138 V192" w={3} />
  </g>
);
