/** Cartão IDADE 0: quarto de madeira, janela com o vulcão, berço e o bebê. */
import { memo } from "react";
import { INK, Line, mix, Part, Tube } from "../engine/draw";
import { Titulo } from "../engine/ui";
import { BebeCabeca } from "../rig/bebe";
import { blinkAt } from "../rig/Actor";
import { Cinza } from "../../library/backgrounds/aldeia";
const Fundo = memo(() => (
  <g>
    <defs>
      <radialGradient id="vela" cx="0.3" cy="0.5" r="0.8"><stop offset="0" stopColor="#ffcf7a" stopOpacity=".16" /><stop offset=".6" stopColor="#ff9a3c" stopOpacity="0" /><stop offset="1" stopColor="#1a0d1c" stopOpacity=".72" /></radialGradient>
      <linearGradient id="ceuj" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1a3e" /><stop offset="1" stopColor="#e0653f" /></linearGradient>
    </defs>
    <rect x={-100} y={-100} width={2120} height={1300} fill="#8d5a3c" />
    {Array.from({ length: 13 }, (_, i) => <g key={i}><rect x={-60 + i * 160} y={-100} width={i % 3 ? 154 : 156} height={960} fill={i % 2 ? "#97613f" : "#855337"} /><Line d={`M${20 + i * 160},${120 + (i % 4) * 90} q12,60 0,130`} c="#6b402c" w={5} o={0.7} /></g>)}
    <path d="M-100,860 H2020 V1200 H-100Z" fill="#57342b" /><path d="M-100,836 H2020 V872 H-100Z" fill="#6b402c" stroke={INK} strokeWidth={4} />
    <Line d="M-100,960 H2020 M300,872 L200,1200 M900,872 L880,1200 M1500,872 L1600,1200" c="#432620" w={5} />
  </g>));
const Janelao = memo(() => (
  <g transform="translate(1180 70)">
    <rect width={520} height={330} fill="url(#ceuj)" /><circle cx={270} cy={96} r={150} fill="#ff9a4c" opacity={0.45} />
    <path d="M60,330 C160,250 210,170 236,100 Q270,112 304,98 C330,170 390,250 480,330Z" fill="#4a2a48" /><path d="M262,104 C256,160 290,190 270,250 C262,280 250,300 252,330 H280 C276,300 300,270 298,230 C296,180 276,160 284,104Z" fill="#ffb23e" />
  </g>));
const Moldura = memo(() => (
  <g transform="translate(1180 70)"><path d="M0,0 H520 V330 H0Z M150,0 V330 M390,0 V330" fill="none" stroke={INK} strokeWidth={34} /><path d="M0,0 H520 V330 H0Z M150,0 V330 M390,0 V330" fill="none" stroke="#6b402c" strokeWidth={24} />
    <Part d="M-40,336 H560 V372 H-40Z" fill="#7d4c34" shade="#57342b" sx={0} sy={14} />
    <Part d="M-50,-40 H110 C104,80 60,220 -34,330Z" fill="#b4483f" shade="#7e2c33" sx={26} /><Part d="M570,-40 H410 C416,80 460,220 554,330Z" fill="#b4483f" shade="#7e2c33" sx={26} /></g>));
const BercoTras = memo(() => <g><Part d="M160,620 C170,390 300,290 480,290 C660,290 790,390 800,620Z" fill="#7b4a33" shade="#553024" sx={30} /><Line d="M300,600 V366 M390,600 V312 M480,600 V296 M570,600 V312 M660,600 V366" c="#553024" w={8} />
  <Part d="M236,780 V600 C220,500 290,420 480,420 C670,420 740,500 724,600 V780Z" fill="#f2ead8" shade="#cbbfb4" sx={16} /></g>);
const BercoFrente = memo(() => <g>
  <Part d="M210,820 C200,740 300,690 480,690 C660,690 760,740 750,820Z" fill="#6f8fb5" shade="#4c6791" sx={26}><path d="" fill="#e8c46a" /></Part>
  <Part d="M210,742 C300,672 660,672 750,742 L744,782 C650,716 310,716 216,782Z" fill="#f2ead8" shade="#cbbfb4" sx={0} sy={8} />
  <Part d="M130,770 H830 L770,960 H190Z" fill="#a5683f" shade="#734429" sx={34} sy={14}><Line d="M150,832 H810 M170,896 H790" c="#734429" w={5} /></Part><Part d="M110,744 H850 V788 H110Z" fill="#bb7a4a" shade="#8a5433" sx={0} sy={14} />
  <Tube d="M190,980 Q480,1060 770,980" w={34} fill="#a5683f" shade="#734429" />
  <path d="M480,846 c-34,-30 -46,8 0,42 c46,-34 34,-72 0,-42Z" fill="#e8c46a" stroke={INK} strokeWidth={4} /></g>);
const Mao = ({ x, r }: { x: number; r: number }) => <g transform={`translate(${x} 706) rotate(${r})`}><Part d="M-26,6 C-32,-20 -14,-34 2,-32 C22,-32 32,-14 26,8Z" fill="#f6c7a4" shade="#dc9a7e" sx={7} /><Line d="M-10,-30 V-14 M6,-32 V-14" w={3} /></g>;

export function CartaoIdade({ f, idade }: { f: number; idade: number }) {
  const z = mix(1.02, 1.1, f / 48), rock = 1.5 * Math.sin(f / 9), look: [number, number] = f < 14 ? [0.1, 0.1] : [0.75, -0.45];
  return (
    <g transform={`translate(860 560) scale(${z}) translate(-860 -560)`}>
      <Fundo /><Janelao /><clipPath id="jan"><rect x={1180} y={70} width={520} height={330} /></clipPath><g clipPath="url(#jan)"><Cinza f={f} n={90} seed={4} /></g><Moldura />
      <g transform={`rotate(${rock} 480 1300)`}>
        <BercoTras />
        <g transform={`translate(480 ${548 + 3 * Math.sin(f / 7)}) rotate(${-rock * 1.4})`}><BebeCabeca sway={3 * Math.sin(f / 8)} st={{ eyes: blinkAt(f, 2.35) ? "fechado" : "aberto", brows: f < 14 ? "neutra" : "alta", mouth: f < 14 ? "X" : f < 30 ? "U" : "sorriso", look, turn: f < 14 ? 0 : 0.35 }} /></g>
        <Mao x={350} r={-12} /><Mao x={612} r={12} /><BercoFrente />
      </g>
      <rect x={-200} y={-200} width={2320} height={1500} fill="url(#vela)" />
      <Titulo x={1390} y={675} size={215} fill="#ffd23e" n={f - 4} rot={-3}>IDADE</Titulo><Titulo x={1400} y={960} size={300} fill="#ffd23e" n={f - 10} rot={-3}>{String(idade)}</Titulo>
    </g>);
}
