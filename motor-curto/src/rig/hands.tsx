/** Mãos no espaço da âncora: pulso em 0,0 e dedos para +x. */
import { Line, Part, Tube } from "../engine/draw";
export interface Skin { c: string; sh: string }
const FIST = "M-12,-22 C6,-34 38,-31 45,-14 C50,2 48,20 34,27 C16,33 -8,28 -14,18 Z";
export const Fist = ({ k }: { k: Skin }) => <g><Part d={FIST} fill={k.c} shade={k.sh} sx={6} sy={8} /><Line d="M24,-13 Q34,-12 42,-9 M22,0 Q34,1 45,3 M20,13 Q32,14 41,15" w={3} /></g>;
export const PointHand = ({ k }: { k: Skin }) => <g><Tube d="M30,-16 L78,-19" w={17} fill={k.c} shade={k.sh} /><Fist k={k} /><Tube d="M4,-20 Q16,-34 28,-32" w={14} fill={k.c} shade={k.sh} /></g>;
export const OpenHand = ({ k }: { k: Skin }) => (
  <g>{["M24,-20 L58,-38", "M32,-7 L73,-14", "M32,8 L72,11", "M24,20 L58,33"].map((d) => <Tube key={d} d={d} w={16} fill={k.c} shade={k.sh} />)}
    <Tube d="M2,-14 Q6,-38 20,-48" w={16} fill={k.c} shade={k.sh} />
    <Part d="M-14,-20 C4,-30 32,-28 40,-12 C45,4 40,24 24,28 C4,32 -14,26 -16,16Z" fill={k.c} shade={k.sh} sx={5} sy={6} /><path d="M20,-22 L46,-30 L56,-14 L56,10 L46,26 L24,22Z" fill={k.c} /><Line d="M10,2 Q22,-4 30,4" w={3} /></g>
);
