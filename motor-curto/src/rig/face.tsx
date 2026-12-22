/** Rosto por camadas trocáveis, no espaço da cabeça (centro 0,0; meia-largura ~98). */
import { INK, Line, Part, useUid } from "../engine/draw";

export type Eyes = "aberto" | "meio" | "fechado" | "bravo" | "triste" | "surpreso";
export type Brows = "neutra" | "brava" | "triste" | "alta";
export type Viseme = "X" | "A" | "E" | "I" | "O" | "U" | "F" | "L";
export type Mouth = Viseme | "sorriso" | "tristeza" | "susto" | "dentes";
export interface FaceState { eyes: Eyes; brows: Brows; mouth: Mouth; look?: [number, number]; turn?: number; lagrimas?: boolean }
export interface FaceSkin { skin: string; skinSh: string; iris: string; brow: string; browW?: number; eyeR?: number; eyeY?: number; gap?: number; lidless?: boolean; mouthY?: number; mouthS?: number }

const LID: Record<Eyes, { cover: number; ang: number; s: number; pupil: number }> = {
  aberto: { cover: 0.13, ang: 0, s: 1, pupil: 1 }, meio: { cover: 0.46, ang: 0, s: 1, pupil: 1 },
  fechado: { cover: 1.1, ang: 0, s: 1, pupil: 1 }, bravo: { cover: 0.3, ang: 17, s: 1, pupil: 0.9 },
  triste: { cover: 0.28, ang: -16, s: 1, pupil: 1.05 }, surpreso: { cover: 0, ang: 0, s: 1.14, pupil: 0.62 },
};
export function Eye({ side, st, sk }: { side: -1 | 1; st: FaceState; sk: FaceSkin }) {
  const id = useUid(), L = sk.lidless && st.eyes === "aberto" ? { ...LID.aberto, cover: 0 } : LID[st.eyes], turn = st.turn ?? 0, R = (sk.eyeR ?? 35) * L.s;
  const far = Math.sign(turn) === side ? 1 - 0.16 * Math.abs(turn) : 1, rx = R * far, ry = R * 1.1;
  const x = side * (sk.gap ?? 36) + turn * 20, y = sk.eyeY ?? -14, [lx, ly] = st.look ?? [0, 0];
  const px = lx * rx * 0.42 - side * 3, py = ly * ry * 0.42, lidY = -ry + 2 * ry * L.cover, shut = L.cover > 1;
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={id}><ellipse rx={rx} ry={ry} /></clipPath>
      <ellipse rx={rx} ry={ry} fill={shut ? sk.skin : "#fffaf0"} />
      {!shut && <g clipPath={`url(#${id})`}>
        <ellipse rx={rx} ry={ry * 0.5} cy={-ry * 0.95} fill="#cfc4d0" />
        <g transform={`translate(${px} ${py}) scale(${L.pupil})`}>
          <circle r={R * 0.47} fill={sk.iris} stroke={INK} strokeWidth={3} /><circle r={R * 0.25} fill={INK} />
          <circle cx={-R * 0.16} cy={-R * 0.18} r={R * 0.12} fill="#fff" /><circle cx={R * 0.17} cy={R * 0.17} r={R * 0.06} fill="#fff" opacity={0.8} />
        </g>
        {L.cover > 0 && <g transform={`rotate(${-side * L.ang})`}><rect x={-90} y={-120} width={180} height={120 + lidY} fill={sk.skinSh} /><path d={`M-90,${lidY}H90`} stroke={INK} strokeWidth={5} /></g>}
      </g>}
      {shut ? <Line d={`M${-rx * 0.8},${-ry * 0.5} Q0,${-ry * 1.15} ${rx * 0.8},${-ry * 0.5}`} w={4} c={sk.skinSh} /> : <ellipse rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={4} />}
      {shut && <Line d={`M${-rx * 0.92},${ry * 0.18} Q0,${ry * 0.78} ${rx * 0.92},${ry * 0.18}`} w={7} />}
    </g>
  );
}
export const BROW: Record<Brows, [number, number]> = { neutra: [0, 3], brava: [13, -21], triste: [-5, 17], alta: [-12, -4] };
export function MouthShape({ m }: { m: Mouth }) {
  const id = useUid();
  const open = (w: number, h: number, teeth = 0.34, tongue = true) => {
    const d = `M${-w},${-h * 0.55} Q0,${-h * 0.95} ${w},${-h * 0.55} C${w * 1.08},${h * 0.5} ${w * 0.5},${h} 0,${h} C${-w * 0.5},${h} ${-w * 1.08},${h * 0.5} ${-w},${-h * 0.55}Z`;
    return <g><clipPath id={id}><path d={d} /></clipPath><path d={d} fill="#5b1a24" /><g clipPath={`url(#${id})`}>
      {tongue && <ellipse cx={0} cy={h * 1.02} rx={w * 0.72} ry={h * 0.55} fill="#e0665f" />}
      {teeth > 0 && <path d={`M${-w * 1.1},${-h * 1.2}H${w * 1.1}V${-h * 0.75 + 2 * h * teeth} Q0,${-h * 0.85 + 2 * h * teeth} ${-w * 1.1},${-h * 0.75 + 2 * h * teeth}Z`} fill="#fffdf5" />}
    </g><path d={d} fill="none" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" /></g>;
  };
  switch (m) {
    case "X": return <Line d="M-20,0 Q0,5 20,0" w={5} />;
    case "A": return open(27, 25); case "E": return open(30, 15, 0.4); case "I": return open(32, 10, 0.55, false);
    case "O": return open(17, 21, 0.12); case "U": return open(11, 13, 0, false);
    case "F": return open(23, 7, 0.75, false); case "L": return open(22, 17, 0.25);
    case "sorriso": return <g><Line d="M-30,-8 Q0,20 30,-8" w={5} /><Line d="M-35,-11 L-26,-4 M35,-11 L26,-4" w={4} /></g>;
    case "tristeza": return <Line d="M-24,8 Q0,-12 24,8" w={5} />;
    case "susto": return open(24, 32, 0.12);
    case "dentes": return <g>{open(32, 13, 1, false)}<Line d="M-30,1H30 M-15,-10V11 M0,-11V12 M15,-10V11" w={2.5} /></g>;
  }
}
export function Features({ st, sk }: { st: FaceState; sk: FaceSkin }) {
  const [dy, ang] = BROW[st.brows], turn = st.turn ?? 0, bw = sk.browW ?? 1, top = (sk.eyeY ?? -14) - (sk.eyeR ?? 35) * 1.1 - 13;
  return (
    <g>
      <Eye side={-1} st={st} sk={sk} /><Eye side={1} st={st} sk={sk} />
      {([-1, 1] as const).map((s) => (
        <g key={s} transform={`translate(${s * (sk.gap ?? 36) + turn * 20} ${top + dy}) scale(${s} 1) rotate(${ang})`}>
          <path d={`M-31,${5 * bw} C-24,${-9 * bw} 12,${-13 * bw} 34,${3 * bw} C16,${-1 * bw} -10,${3 * bw} -31,${5 * bw}Z`} fill={sk.brow} stroke={sk.brow} strokeWidth={5 * bw} strokeLinejoin="round" />
        </g>))}
    </g>
  );
}
export const MouthLayer = ({ st, sk }: { st: FaceState; sk: FaceSkin }) =>
  <g transform={`translate(${(st.turn ?? 0) * 18} ${sk.mouthY ?? 66}) scale(${sk.mouthS ?? 1})`}><MouthShape m={st.mouth} /></g>;
export const HeadShape = ({ d, sk, rim }: { d: string; sk: FaceSkin; rim?: string }) => <Part d={d} fill={sk.skin} shade={sk.skinSh} rim={rim} sx={20} sy={10} />;
