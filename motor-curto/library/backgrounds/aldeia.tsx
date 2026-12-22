/** Aldeia de Corvanda, noite da chuva de cinza (APROVADA no E1: nunca redesenhar). Camadas: céu, vulcão, casario, rua, frente. */
import { memo } from "react";
import { INK, Line, Part, rnd, useUid } from "../../src/engine/draw";

export const Ceu = memo(() => (
  <g>
    <defs>
      <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#11132e" /><stop offset=".45" stopColor="#2b2350" /><stop offset=".68" stopColor="#6d3358" /><stop offset=".84" stopColor="#c9563f" /><stop offset="1" stopColor="#f0954a" /></linearGradient>
      <radialGradient id="clarao"><stop offset="0" stopColor="#ffd27a" stopOpacity=".95" /><stop offset=".3" stopColor="#ff8a3c" stopOpacity=".55" /><stop offset="1" stopColor="#ff6a30" stopOpacity="0" /></radialGradient>
    </defs>
    <rect x={-600} y={-700} width={3200} height={1700} fill="url(#ceu)" />
    {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={-300 + rnd(i) * 2600} cy={-500 + rnd(i + 200) * 720} r={1.5 + rnd(i + 50) * 2.4} fill="#f4e6d0" opacity={0.35 + rnd(i + 9) * 0.6} />)}
    <path d="M1220,-22 A62,62 0 1 0 1262,72 A52,52 0 1 1 1220,-22Z" fill="#f3e3c0" />
  </g>
));
const puff = (seed: number, n: number, x: number, y: number, w: number, h: number, r: number) =>
  Array.from({ length: n }, (_, i) => { const a = i / (n - 1); return [x + (a - 0.5) * w + (rnd(seed + i) - 0.5) * 40, y - Math.sin(a * Math.PI) * h + (rnd(seed + i + 40) - 0.5) * 30, r * (0.7 + rnd(seed + i + 80) * 0.6)] as const; });
const Nuvem = ({ seed, x, y, w, c, hi }: { seed: number; x: number; y: number; w: number; c: string; hi: string }) => {
  const ps = puff(seed, 9, x, y, w, 60, w * 0.105);
  return <g>{ps.map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill={c} />)}<rect x={x - w / 2} y={y - 10} width={w} height={w * 0.085} rx={w * 0.04} fill={c} />{ps.map(([a, b, r], i) => <circle key={"h" + i} cx={a - r * 0.08} cy={b + r * 0.3} r={r * 0.62} fill={hi} opacity={0.55} />)}</g>;
};
export const Vulcao = ({ f }: { f: number }) => {
  const fl = 1 + 0.06 * Math.sin(f / 3.1) + 0.04 * Math.sin(f / 1.7);
  return (
    <g>
      <circle cx={600} cy={215} r={430 * fl} fill="url(#clarao)" />
      {/* fumaça: massa única (contorno, corpo, luz de baixo), sobe devagar */}
      {["#2a1f3a", "#43324f", "#8a4a50"].map((c, k) => <g key={c}>{Array.from({ length: 17 }, (_, i) => { const a = ((i + f / 46) % 17) / 17, r = (34 + a * 175) * (0.85 + 0.3 * rnd(i)) * Math.min(1, a * 7), x = 600 + a * a * 520 + Math.sin(i * 2.3) * (14 + 66 * a), y = 205 - a * 780, m = [1.05, 0.96, 0.5][k]!; return <circle key={i} cx={x - (k === 2 ? r * 0.34 : 0)} cy={y + (k === 2 ? r * 0.36 : 0)} r={r * m} fill={c} opacity={k === 2 ? Math.max(0, 0.95 - a * 1.7) : 1} />; })}</g>)}
      <VulcaoMonte />
      <path d="M520,214 Q600,240 682,212 Q672,192 600,194 Q532,196 520,214Z" fill="#ffdf7e" opacity={0.75 + 0.25 * Math.sin(f / 2.3)} />
      {Array.from({ length: 12 }, (_, i) => { const p = ((f + i * 7) % 34) / 34, v = (rnd(i) - 0.5) * 330; return <circle key={i} cx={600 + v * p} cy={205 - 250 * p * (0.6 + rnd(i + 4) * 0.6) + 260 * p * p} r={7 * (1 - p) + 2} fill={p < 0.4 ? "#ffe08a" : "#ff8a3c"} opacity={1 - p} />; })}
    </g>
  );
};
const VulcaoMonte = memo(() => (
  <g>
    <path d="M-700,900 L-420,560 L-230,640 L-20,470 L160,620 L330,900Z M900,900 L1130,600 L1290,660 L1500,470 L1700,620 L1900,520 L2500,900Z" fill="#4a2f57" />
    <Part d="M60,960 C250,760 400,520 512,216 C560,238 640,238 688,212 C790,500 960,770 1180,960Z" fill="#5b3350" shade="#3a2342" sx={95} sy={-20} w={0}>
      <path d="M512,216 C430,440 330,640 200,830 L330,800 C420,620 480,440 548,226Z" fill="#7d4056" />
      <path d="M640,400 l60,170 l-30,-20 l50,190 M420,620 l-50,120 M760,640 l60,150" stroke="#2f1c38" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.6} />
      <path d="M566,226 C560,300 590,340 572,410 C556,470 516,500 520,590 C522,650 486,690 470,790 L500,800 C520,710 566,670 560,600 C556,540 604,500 614,420 C620,350 592,300 606,232Z" fill="#ff7a2e" />
      <path d="M578,226 C574,300 602,340 588,412 C574,470 534,510 538,590 C540,640 510,690 492,770 C520,700 550,660 548,596 C546,530 594,490 600,416 C604,350 582,300 596,232Z" fill="#ffd261" />
      <path d="M636,232 C650,300 690,330 700,400 C706,440 740,470 744,520 C722,480 690,460 680,410 C670,350 634,310 622,234Z" fill="#ff7a2e" />
    </Part>
  </g>
));
export const Casario = memo(() => {
  const hs = [[-420, 250, 210], [-150, 190, 260], [60, 230, 190], [300, 170, 235], [470, 210, 170], [690, 180, 215], [860, 220, 175], [1060, 180, 240], [1240, 230, 190], [1480, 200, 250], [1690, 240, 200], [1940, 200, 240]] as const;
  return (
    <g>
      <path d="M-800,760 C-300,640 200,690 700,672 C1200,640 1700,690 2700,640 V1500 H-800Z" fill="#35264a" />
      {hs.map(([x, w, h], i) => { const y = 770 - h; return (
        <g key={i}>
          <path d={`M${x},790 V${y} H${x + w} V790Z`} fill={i % 2 ? "#4d345c" : "#443057"} /><path d={`M${x + w * 0.66},790 V${y} H${x + w} V790Z`} fill="#33233f" opacity={0.7} />
          <path d={`M${x - 18},${y + 6} L${x + w / 2},${y - w * 0.62} L${x + w + 18},${y + 6}Z`} fill="#2c1f3d" /><path d={`M${x - 18},${y + 6} L${x + w / 2},${y - w * 0.62} l10,12 L${x + 4},${y + 6}Z`} fill="#c2694f" opacity={0.85} />
          <rect x={x + w * 0.7} y={y - w * 0.5} width={22} height={w * 0.36} fill="#2c1f3d" />
          <Line d={`M${x + w * 0.33},${y} V790 M${x + w * 0.66},${y} V790 M${x},${y + h * 0.45} H${x + w}`} c="#2c1f3d" w={7} />
          {[0.1, 0.42, 0.75].map((k, j) => rnd(i * 5 + j) > 0.35 && <g key={j}><rect x={x + w * k} y={y + h * 0.14} width={w * 0.16} height={h * 0.22} fill="#ffc45e" /><path d={`M${x + w * (k + 0.08)},${y + h * 0.14} v${h * 0.22}`} stroke="#5d3a4a" strokeWidth={4} /></g>)}
        </g>); })}
      {[-300, 200, 640, 1010, 1420, 1860].map((x, i) => <g key={x}><rect x={x - 7} y={690} width={14} height={110} fill="#241a33" />{[[0, 0, 58], [-40, 30, 42], [38, 34, 44], [6, -46, 40]].map(([a, b, r], j) => <circle key={j} cx={x + a!} cy={660 + b! + i * 3} r={r} fill={j % 2 ? "#33284a" : "#2b2140"} />)}</g>)}
    </g>);
});
const Janela = ({ x, y, w, h, on = true, flor = false }: { x: number; y: number; w: number; h: number; on?: boolean; flor?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    {on && <ellipse cx={w / 2} cy={h / 2} rx={w * 1.5} ry={h * 1.2} fill="url(#halo)" />}
    <Part d={`M${-w * 0.42},0 H-8 V${h} H${-w * 0.42}Z`} fill="#4f7a72" shade="#355750" sx={6} sy={4} /><Part d={`M${w * 1.42},0 H${w + 8} V${h} H${w * 1.42}Z`} fill="#4f7a72" shade="#355750" sx={6} sy={4} />
    <Line d={`M${-w * 0.36},${h * 0.25} H-14 M${-w * 0.36},${h * 0.5} H-14 M${-w * 0.36},${h * 0.75} H-14 M${w + 14},${h * 0.25} H${w * 1.36} M${w + 14},${h * 0.5} H${w * 1.36} M${w + 14},${h * 0.75} H${w * 1.36}`} w={3} c="#29443f" />
    <Part d={`M-8,-8 H${w + 8} V${h + 8} H-8Z`} fill="#6b4230" shade="#4a2c22" sx={4} sy={4} /><rect width={w} height={h} fill={on ? "url(#vidro)" : "#3a3a58"} />
    {on ? <path d={`M0,${h} V${h * 0.62} Q${w * 0.28},${h * 0.5} ${w * 0.2},0 H0Z M${w},${h} V${h * 0.62} Q${w * 0.72},${h * 0.5} ${w * 0.8},0 H${w}Z`} fill="#d9713a" opacity={0.65} /> : <path d={`M0,${h * 0.7} L${w * 0.6},0 h${w * 0.2} L0,${h}Z`} fill="#565a80" />}
    <Line d={`M${w / 2},0 V${h} M0,${h / 2} H${w}`} w={6} c="#4a2c22" /><rect width={w} height={h} fill="none" stroke={INK} strokeWidth={3.5} />
    {flor && <g><Part d={`M-16,${h + 10} H${w + 16} L${w + 8},${h + 38} H-8Z`} fill="#7a4a2c" shade="#57321f" sx={6} sy={5} />{Array.from({ length: 8 }, (_, i) => <g key={i}><circle cx={-6 + (i * (w + 12)) / 7} cy={h + 4 - (i % 2) * 8} r={12} fill="#476b46" />{i % 2 === 0 && <circle cx={-4 + (i * (w + 12)) / 7} cy={h - 6} r={8} fill="#e4574f" />}</g>)}</g>}
  </g>);
const Telhas = ({ x, w, y, h, c, sh }: { x: number; w: number; y: number; h: number; c: string; sh: string }) => {
  const rows = 6;
  return <Part d={`M${x - 46},${y} L${x + 34},${y - h} H${x + w - 34} L${x + w + 46},${y}Z`} fill={c} shade={sh} sx={70} sy={0}>
    {Array.from({ length: rows }, (_, r) => { const yy = y - h + (h / rows) * (r + 1), n = Math.ceil((w + 100) / 38); let d = `M${x - 60 + (r % 2) * 19},${yy - 12}`; for (let i = 0; i < n + 1; i++) d += ` q19,22 38,0`; return <Line key={r} d={d} w={4} c={sh} />; })}
    {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={x + rnd(i + x) * w} cy={y - h + 6 + rnd(i + x + 30) * h * 0.25} rx={50 + rnd(i) * 40} ry={9} fill="#b9aebb" opacity={0.75} />)}
  </Part>;
};
const Pedras = ({ x, y, w, h, seed }: { x: number; y: number; w: number; h: number; seed: number }) => (
  <Part d={`M${x},${y} H${x + w} V${y + h} H${x}Z`} fill="#6d6478" shade="#4f4860" sx={40} sy={0}>
    {Array.from({ length: 3 }, (_, r) => Array.from({ length: Math.ceil(w / 66) + 1 }, (_, i) => <rect key={r + "-" + i} x={x + i * 66 - (r % 2) * 33 + 4} y={y + (r * h) / 3 + 4} width={56} height={h / 3 - 8} rx={10} fill={rnd(seed + r * 13 + i) > 0.5 ? "#857b90" : "#766d83"} />))}
  </Part>);
const V = "#4b2d24";
const Casa = ({ x, y, w, h, wall, wallS, roof, roofS, seed, children }: { x: number; y: number; w: number; h: number; wall: string; wallS: string; roof: string; roofS: string; seed: number; children?: React.ReactNode }) => {
  const t = y - h, m = t + h * 0.46, n = 4;
  return <g>
    <Part d={`M${x + w * 0.68},${t - 90} V${t - 300} H${x + w * 0.68 + 66} V${t - 90}Z`} fill="#7b5a5c" shade="#543c46" sx={18} sy={0} /><Part d={`M${x + w * 0.68 - 9},${t - 300} h84 v-20 h-84Z`} fill="#8f6c6a" shade="#543c46" sx={14} />
    <Part d={`M${x},${t} H${x + w} V${y} H${x}Z`} fill={wall} shade={wallS} sx={w * 0.2} sy={0} />
    <rect x={x} y={t} width={w} height={34} fill={INK} opacity={0.3} />
    <Pedras x={x - 6} y={y - 92} w={w + 12} h={92} seed={seed} />
    {Array.from({ length: n + 1 }, (_, i) => <Part key={i} d={`M${x + (i * (w - 24)) / n},${t} h24 V${y - 92} h-24Z`} fill="#75473a" shade={V} sx={8} sy={0} w={3.5} />)}
    {[0, n - 1].map((i) => { const a = x + 24 + (i * (w - 24)) / n, b = x + ((i + 1) * (w - 24)) / n, up = i === 0; return <Part key={"d" + i} d={up ? `M${a},${y - 92} L${b - 18},${m + 22} H${b} V${m + 40} L${a + 22},${y - 92}Z` : `M${b},${y - 92} L${a + 18},${m + 22} H${a} V${m + 40} L${b - 22},${y - 92}Z`} fill="#75473a" shade={V} sx={6} sy={6} w={3.5} />; })}
    {[t, m].map((yy) => <Part key={yy} d={`M${x - 8},${yy} H${x + w + 8} v24 H${x - 8}Z`} fill="#83523f" shade={V} sx={0} sy={8} w={3.5} />)}
    <Telhas x={x} w={w} y={t + 8} h={210} c={roof} sh={roofS} />{children}
  </g>; };
const Porta = ({ x, y }: { x: number; y: number }) => <g><Part d={`M${x},${y} V${y - 178} Q${x + 58},${y - 230} ${x + 116},${y - 178} V${y}Z`} fill="#8a4a35" shade="#5e2f26" rim="#ffb066" /><Line d={`M${x + 38},${y} V${y - 204} M${x + 78},${y} V${y - 204}`} w={3} /><Line d={`M${x},${y - 150} h70 M${x},${y - 50} h70`} w={9} c="#3b3440" /><circle cx={x + 96} cy={y - 92} r={8} fill="#e0ad4a" stroke={INK} strokeWidth={3} /></g>;
const Barril = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><ellipse cy={2} rx={64} ry={12} fill="#140c18" opacity={0.4} /><Part d="M-46,-120 C-64,-80 -64,-40 -46,0 H46 C64,-40 64,-80 46,-120Z" fill="#9a6238" shade="#693f28" rim="#ffb066" sx={20} /><Line d="M-18,-118 C-26,-80 -26,-40 -18,-2 M18,-118 C26,-80 26,-40 18,-2" w={3} /><Line d="M-55,-92 Q0,-80 55,-92 M-55,-26 Q0,-14 55,-26" w={10} c="#4c4a5c" /><ellipse cy={-120} rx={46} ry={11} fill="#c9bfca" stroke={INK} strokeWidth={4} /></g>;
const Caixa = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><Part d="M-54,-96 H54 V0 H-54Z" fill="#a87446" shade="#744a2e" rim="#ffb066" sx={16} /><Line d="M-54,-96 L54,0 M54,-96 L-54,0" w={14} c="#744a2e" /><Line d="M-46,-88 H46 V-8 H-46Z" w={4} /></g>;

/** Rua: casa à esquerda, forja aberta à direita, chão. Fundo do personagem. */
export const Rua = memo(() => (
  <g>
    <defs>
      <radialGradient id="halo"><stop offset="0" stopColor="#ffbe5c" stopOpacity=".6" /><stop offset="1" stopColor="#ff9a3c" stopOpacity="0" /></radialGradient>
      <linearGradient id="vidro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff0a8" /><stop offset="1" stopColor="#ffae45" /></linearGradient>
      <linearGradient id="chao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7d5a5c" /><stop offset=".5" stopColor="#5d4353" /><stop offset="1" stopColor="#38293f" /></linearGradient>
      <radialGradient id="fogo"><stop offset="0" stopColor="#fff3b0" /><stop offset=".45" stopColor="#ffa53c" /><stop offset="1" stopColor="#c53a22" /></radialGradient>
    </defs>
    <path d="M-900,800 H2900 V2000 H-900Z" fill="url(#chao)" />
    <path d="M480,800 H900 C980,900 1200,1000 1500,1200 H-100 C260,1010 420,900 480,800Z" fill="#94706a" opacity={0.75} />
    
    {Array.from({ length: 46 }, (_, i) => { const d = rnd(i + 70), y = 822 + d * 260; return <ellipse key={i} cx={-300 + rnd(i) * 2500} cy={y} rx={(14 + rnd(i + 3) * 26) * (0.6 + d)} ry={(5 + rnd(i + 3) * 6) * (0.6 + d)} fill={i % 3 ? "#b3a4b0" : "#4b3648"} opacity={0.6} />; })}
    <Casa x={-330} y={842} w={680} h={500} wall="#e2c59a" wallS="#b08d7c" roof="#8c4148" roofS="#5f2a3a" seed={3}>
      <Janela x={-120} y={405} w={92} h={112} /><Janela x={196} y={405} w={92} h={112} flor />
      <Porta x={10} y={842} /><Janela x={204} y={612} w={86} h={104} />
      {/* lampião */}
      <Line d="M352,560 H414 V584" w={9} c="#3b3440" /><circle cx={414} cy={622} r={105} fill="url(#halo)" /><Part d="M394,584 H434 L442,644 H386Z" fill="#ffd56e" shade="#ff9f3a" sx={8} /><Line d="M388,582 L414,562 L440,582Z M386,648 H442" w={7} c="#3b3440" />
    </Casa>
    <Caixa x={420} y={846} s={0.9} /><Caixa x={396} y={762} s={0.62} /><Barril x={-20 + 520} y={862} />
    {/* FORJA */}
    <Casa x={1290} y={842} w={820} h={500} wall="#c9a58c" wallS="#93716e" roof="#52607a" roofS="#363f58" seed={9}>
      <Part d="M1330,842 V600 Q1520,540 1710,600 V842Z" fill="#3b2230" shade="#26141f" sx={-30} sy={-20}>
        <rect x={1330} y={760} width={400} height={90} fill="#5a3436" />
        <circle cx={1580} cy={740} r={230} fill="url(#halo)" />
        <Pedras x={1470} y={640} w={220} h={210} seed={21} /><Part d="M1518,842 V740 Q1580,664 1642,740 V842Z" fill="url(#fogo)" sx={0} />
        <path d="M1530,842 Q1524,780 1552,752 Q1556,784 1574,766 Q1578,726 1596,714 Q1600,760 1616,770 Q1632,790 1628,842Z" fill="#fff0a0" />
        {[0, 1, 2, 3].map((i) => <g key={i}><Line d={`M${1366 + i * 26},624 v${54 + (i % 2) * 18}`} w={8} c="#b7703e" /><Line d={`M${1356 + i * 26},${682 + (i % 2) * 18} h20`} w={14} c="#a9adb8" /></g>)}<Line d="M1350,622 H1456" w={7} c="#75473a" />
      </Part>
      {[1312, 1704].map((x) => <Part key={x} d={`M${x},842 V566 h34 V842Z`} fill="#83523f" shade={V} sx={10} sy={0} />)}
      <Janela x={1822} y={405} w={92} h={112} flor /><Janela x={1500} y={398} w={86} h={104} on={false} />
      {/* placa da forja */}
      <Line d="M1290,520 H1200 M1290,480 L1216,518" w={9} c="#3b3440" /><Line d="M1216,522 V546 M1262,522 V546" w={5} c="#3b3440" /><Part d="M1186,546 H1292 V632 Q1239,664 1186,632Z" fill="#a87446" shade="#744a2e" rim="#ffb066" /><Line d="M1239,584 V640" w={13} /><Line d="M1239,584 V640" w={7} c="#e8c46a" /><path d="M1204,560 H1274 V590 H1204Z" fill="#e6e8f0" stroke={INK} strokeWidth={4} />
    </Casa>
    {/* bigorna no toco */}
    <g transform="translate(1410 900)"><ellipse cy={4} rx={84} ry={14} fill="#140c18" opacity={0.4} /><Part d="M-50,0 L-44,-74 H44 L50,0Z" fill="#8a5836" shade="#5e3a27" rim="#ffb066" /><Part d="M-104,-140 C-80,-122 -58,-116 -38,-112 L-28,-92 L-44,-74 H44 L28,-92 L40,-112 H64 V-146 H-62 C-80,-146 -96,-144 -104,-140Z" fill="#767c92" shade="#4b5066" rim="#ffb066" /></g>
    {/* gato na chaminé: easter egg */}
    <g transform="translate(1700 147)"><path d="M0,0 C-26,-4 -30,-44 -12,-58 L-14,-80 L0,-68 L14,-68 L28,-80 L27,-58 C44,-40 40,-6 26,0 C60,4 66,-24 56,-40" fill="#1b1424" stroke="#1b1424" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /><circle cx={-2} cy={-50} r={5} fill="#ffd261" /><circle cx={16} cy={-50} r={5} fill="#ffd261" /></g>
  </g>
));
export const BrilhoForja = ({ f }: { f: number }) => <g opacity={0.75 + 0.15 * Math.sin(f / 2.6) + 0.1 * Math.sin(f / 1.3)}><ellipse cx={1500} cy={880} rx={420} ry={95} fill="url(#halo)" /></g>;

export const Frente = memo(() => (
  <g>
    {[-260, -90, 80, 250].map((x, i) => <g key={x} transform={`rotate(${[-3, 2, -2, 4][i]} ${x} 1180)`}><Part d={`M${x},1240 V${930 + (i % 2) * 14} l30,-34 l30,34 V1240Z`} fill="#4b3246" shade="#33213a" rim="#ff9a55" /></g>)}
    <Part d="M-330,1010 L330,990 V1026 L-330,1048Z" fill="#54384c" shade="#33213a" rim="#ff9a55" sx={0} sy={14} />
    <g transform="translate(1790 1180)"><Part d="M-92,-240 C-126,-160 -126,-70 -92,20 H92 C126,-70 126,-160 92,-240Z" fill="#5a3a44" shade="#3a2438" rim="#ff9a55" sx={34} /><Line d="M-110,-186 Q0,-160 110,-186" w={17} c="#2e2438" /><ellipse cy={-240} rx={92} ry={20} fill="#9a8ea2" stroke={INK} strokeWidth={5} /></g>
    {Array.from({ length: 26 }, (_, i) => { const x = 300 + i * 56 + rnd(i) * 30, h = 40 + rnd(i + 7) * 60; return <path key={i} d={`M${x},1180 Q${x + 4},${1130 - h * 0.4} ${x + (rnd(i + 2) - 0.5) * 60},${1110 - h} Q${x + 22},${1130 - h * 0.3} ${x + 26},1180Z`} fill={i % 2 ? "#3a2a44" : "#2e2038"} />; })}
  </g>
));
/** Cinza caindo e brasas subindo, por profundidade. */
export const Cinza = ({ f, n, seed, s = 1, y0 = -900, y1 = 1150, ember = 0 }: { f: number; n: number; seed: number; s?: number; y0?: number; y1?: number; ember?: number }) => (
  <g>{Array.from({ length: n }, (_, i) => {
    const H = y1 - y0, v = 2.2 + rnd(seed + i) * 2.6, up = i < ember, p = (rnd(seed + i + 500) * H + f * v * s) % H, y = up ? y1 - p : y0 + p, x = -200 + rnd(seed + i + 900) * 2350 + Math.sin(f / 22 + i) * 26 - (up ? 0 : p * 0.12);
    const r = (3.5 + rnd(seed + i + 77) * 5) * s;
    return up ? <circle key={i} cx={x} cy={y} r={r * 0.75} fill={i % 2 ? "#ffb14a" : "#ff7a35"} opacity={0.6 + 0.4 * Math.sin(f / 3 + i)} /> : <ellipse key={i} cx={x} cy={y} rx={r * 1.25} ry={r * 0.8} transform={`rotate(${(i * 40 + f * 2) % 360} ${x} ${y})`} fill="#d8cdd6" opacity={s > 1.2 ? 0.45 : 0.8} />;
  })}</g>);
