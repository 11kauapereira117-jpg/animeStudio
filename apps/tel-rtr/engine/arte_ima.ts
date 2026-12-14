/**
 * Arte de "Se você grudar um ímã gigante no caixa eletrônico" (vertical 1080×1920).
 * Padrão novo do canal (estudo HOWCOME): de DIA, claro, fundo cheio, personagem de frente e articulado,
 * sombras suaves em degradê. Reaproveita a nota e o caixa de arte_caixa.ts.
 */
import { C, atm, clamp, ease, f, lerp, nota } from "./arte_caixa";
export { C, atm, nota };
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const rnd = (i: number, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

/** Degradês e filtros extras do ímã (entram junto com DEFS). */
export const DEFS_IMA = `<defs>
<linearGradient id="gParedeDia" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eae3d6"/><stop offset="1" stop-color="#d9cfbf"/></linearGradient>
<linearGradient id="gPisoDia" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfc8bd"/><stop offset="1" stop-color="#a89f92"/></linearGradient>
<linearGradient id="gCeu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb6e6"/><stop offset="1" stop-color="#d8ecf7"/></linearGradient>
<linearGradient id="gImaV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8e1c1a"/><stop offset="0.35" stop-color="#e2443a"/><stop offset="0.6" stop-color="#c62f28"/><stop offset="1" stop-color="#7a1614"/></linearGradient>
<linearGradient id="gPolo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d969c"/><stop offset="0.4" stop-color="#f2f5f6"/><stop offset="1" stop-color="#7d868c"/></linearGradient>
<linearGradient id="gAco" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9aa4aa"/><stop offset="0.5" stop-color="#c9d0d4"/><stop offset="1" stop-color="#7c868c"/></linearGradient>
<linearGradient id="gJeans" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2c4766"/><stop offset="0.5" stop-color="#3d5f86"/><stop offset="1" stop-color="#263f5c"/></linearGradient>
<radialGradient id="gSolJanela" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff6dc" stop-opacity="0.55"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/></radialGradient>
<radialGradient id="gSombra" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#000" stop-opacity="0.45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<radialGradient id="gFaisca" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff9d8"/><stop offset="0.4" stop-color="#ffd24a" stop-opacity="0.9"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient>
</defs>`;

// ------------------------------------------------------------------------------------------------
// O personagem ("você"): de frente, articulado. Pé em (x,y); altura 1000*s.
// Ângulos em graus: 0 = para baixo; positivo gira para +x (direita da tela).
// ------------------------------------------------------------------------------------------------
export type Expr = "neutro" | "esforco" | "susto" | "triste" | "sorriso" | "desconfiado";
export interface Pose {
  bracoE?: [number, number]; bracoD?: [number, number]; // [ombro, cotovelo (relativo)]
  pernaE?: [number, number]; pernaD?: [number, number]; // [quadril, joelho (relativo)]
  tronco?: number; cabeca?: number; olhar?: [number, number]; expr?: Expr; piscar?: boolean;
  /** Algo na mão direita / esquerda (SVG desenhado em coordenadas da mão, palma em 0,0). */
  naMaoD?: string; naMaoE?: string;
  camisa?: string; camisa2?: string; pele?: string; pele2?: string; bone?: string; cabelo?: string;
  /** Sem boné (cabelo). */
  semBone?: boolean;
}
const P = (x: number, y: number, a: number, l: number): [number, number] => [x + l * Math.sin((a * Math.PI) / 180), y + l * Math.cos((a * Math.PI) / 180)];
const seg = (a: [number, number], b: [number, number], w: number, cor: string, cor2: string) =>
  `<path d="M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])}" stroke="${cor2}" stroke-width="${w}" stroke-linecap="round"/>` +
  `<path d="M${f(a[0] - w * 0.12)} ${f(a[1])} L${f(b[0] - w * 0.12)} ${f(b[1])}" stroke="${cor}" stroke-width="${f(w * 0.72)}" stroke-linecap="round"/>`;
export function pessoa(x: number, y: number, s: number, o: Pose = {}): string {
  const pele = o.pele ?? "#c99470", pele2 = o.pele2 ?? "#9f6b4c";
  const cam = o.camisa ?? "#2f7fbf", cam2 = o.camisa2 ?? "#215f91";
  const tr = o.tronco ?? 0, ex = o.expr ?? "neutro";
  const [bEo, bEc] = o.bracoE ?? [8, -6], [bDo, bDc] = o.bracoD ?? [-8, 6];
  const [pEq, pEj] = o.pernaE ?? [3, 0], [pDq, pDj] = o.pernaD ?? [-3, 0];
  // quadris e pernas (coordenadas locais; pé em 0)
  const qE: [number, number] = [-62, -480], qD: [number, number] = [62, -480];
  const jE = P(qE[0], qE[1], pEq, 245), jD = P(qD[0], qD[1], pDq, 245);
  const tE = P(jE[0], jE[1], pEq + pEj, 225), tD = P(jD[0], jD[1], pDq + pDj, 225);
  const tenis = (p: [number, number], lado: number) => `<g transform="translate(${f(p[0])} ${f(p[1])})"><path d="M${-48 + lado * 8} -14 Q${-50 + lado * 8} -40 ${-10 + lado * 8} -42 L${38 + lado * 8} -38 Q${62 + lado * 10} -26 ${60 + lado * 10} 4 L${-50 + lado * 8} 8 Z" fill="#f2f2f0"/><path d="M${-50 + lado * 8} 0 H${60 + lado * 10}" stroke="#b9b9b9" stroke-width="10"/><path d="M${-20 + lado * 8} -38 L${10 + lado * 8} -20" stroke="#d24a40" stroke-width="8"/></g>`;
  const pernas = seg(qE, jE, 118, "url(#gJeans)", "#203650") + seg(jE, tE, 100, "url(#gJeans)", "#203650") + seg(qD, jD, 118, "url(#gJeans)", "#203650") + seg(jD, tD, 100, "url(#gJeans)", "#203650") +
    `<path d="M${f(jE[0] - 30)} ${f(jE[1] - 10)} q30 12 60 0 M${f(jD[0] - 30)} ${f(jD[1] - 10)} q30 12 60 0" stroke="#1b2e45" stroke-width="5" fill="none" opacity="0.6"/>` + tenis(tE, -1) + tenis(tD, 1);
  // tronco (camiseta) girando em torno do quadril
  const ombE: [number, number] = [-128, -800], ombD: [number, number] = [128, -800];
  const camiseta = `<path d="M-118 -505 Q-130 -650 -150 -780 Q-80 -835 0 -832 Q80 -835 150 -780 Q130 -650 118 -505 Q0 -485 -118 -505 Z" fill="${cam}"/>
    <path d="M40 -830 Q150 -790 150 -780 Q130 -650 118 -505 Q70 -495 30 -498 Q90 -640 40 -830 Z" fill="${cam2}" opacity="0.55"/>
    <path d="M-60 -700 q30 30 10 90 M40 -620 q-20 40 10 80 M-90 -560 q40 10 70 -10" stroke="${cam2}" stroke-width="6" fill="none" opacity="0.55"/>
    <path d="M-45 -830 Q0 -790 45 -830" stroke="${cam2}" stroke-width="14" fill="none"/>
    <rect x="-125" y="-520" width="250" height="38" rx="10" fill="#3a2a20"/><rect x="-18" y="-518" width="36" height="34" rx="5" fill="#c9a24a"/>`;
  // braços
  const cE = P(ombE[0], ombE[1], bEo, 215), cD = P(ombD[0], ombD[1], bDo, 215);
  const mE = P(cE[0], cE[1], bEo + bEc, 195), mD = P(cD[0], cD[1], bDo + bDc, 195);
  const manga = (o_: [number, number], a: number) => seg(o_, P(o_[0], o_[1], a, 95), 104, cam, cam2);
  const mao = (p: [number, number], ang: number, item?: string) => `<g transform="translate(${f(p[0])} ${f(p[1])}) rotate(${f(-ang)})"><ellipse cx="0" cy="18" rx="34" ry="42" fill="${pele}"/><path d="M-30 20 q-6 30 10 44 M-10 40 v28 M8 40 v30 M24 36 v26" stroke="${pele2}" stroke-width="7" stroke-linecap="round" fill="none"/>${item ?? ""}</g>`;
  const bracos = (lado: "E" | "D") => {
    const [om, co, ma, a1, a2, item] = lado === "E" ? [ombE, cE, mE, bEo, bEo + bEc, o.naMaoE] as const : [ombD, cD, mD, bDo, bDo + bDc, o.naMaoD] as const;
    return seg(om, co, 84, pele, pele2) + seg(co, ma, 74, pele, pele2) + manga(om, a1) + mao(ma, a2, item);
  };
  // cabeça (com pescoço)
  const ol = o.olhar ?? [0, 0];
  const olhos = o.piscar ? `<path d="M-46 -6 q16 8 32 0 M14 -6 q16 8 32 0" stroke="#2a1d16" stroke-width="6" fill="none"/>` :
    [-30, 30].map((dx) => `<ellipse cx="${dx}" cy="-6" rx="17" ry="${ex === "susto" ? 15 : ex === "esforco" ? 7 : 11}" fill="#f6f1ea"/><circle cx="${f(dx + ol[0] * 6)}" cy="${f(-6 + ol[1] * 4)}" r="${ex === "susto" ? 7 : 8}" fill="#3a2518"/><circle cx="${f(dx + ol[0] * 6 + 2)}" cy="${f(-9 + ol[1] * 4)}" r="2.5" fill="#fff"/>`).join("");
  const sob = { neutro: [0, 0], esforco: [14, -10], susto: [-16, 6], triste: [-10, 14], sorriso: [-4, 0], desconfiado: [10, -14] }[ex];
  const sobr = `<path d="M-52 ${-34 + sob[0] * 0.3} L-10 ${-34 + sob[1] * 0.3 + (ex === "esforco" ? 8 : 0)}" stroke="#2a1d16" stroke-width="10" stroke-linecap="round"/><path d="M10 ${-34 + sob[1] * 0.3 + (ex === "esforco" ? 8 : 0)} L52 ${-34 + (ex === "desconfiado" ? -4 : sob[0] * 0.3)}" stroke="#2a1d16" stroke-width="10" stroke-linecap="round"/>`;
  const boca = {
    neutro: `<path d="M-20 62 Q0 66 20 62" stroke="#7a3a30" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    esforco: `<rect x="-30" y="52" width="60" height="22" rx="8" fill="#fff"/><path d="M-30 63 H30" stroke="#c9c2b8" stroke-width="3"/><rect x="-30" y="52" width="60" height="22" rx="8" fill="none" stroke="#7a3a30" stroke-width="5"/>`,
    susto: `<ellipse cx="0" cy="66" rx="17" ry="22" fill="#5a1e1a"/>`,
    triste: `<path d="M-24 70 Q0 56 24 70" stroke="#7a3a30" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    sorriso: `<path d="M-30 56 Q0 86 30 56 Z" fill="#fff" stroke="#7a3a30" stroke-width="5"/>`,
    desconfiado: `<path d="M-18 64 Q4 60 22 56" stroke="#7a3a30" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  }[ex];
  const bone = o.semBone ? `<path d="M-92 -40 Q-96 -130 0 -136 Q96 -130 92 -40 Q60 -96 0 -96 Q-60 -96 -92 -40 Z" fill="${o.cabelo ?? "#2a1d16"}"/>` :
    `<path d="M-96 -36 Q-100 -150 0 -152 Q100 -150 96 -36 Z" fill="${o.bone ?? "#c63a32"}"/><path d="M-40 -146 Q0 -156 40 -146 Q30 -100 0 -98 Q-30 -100 -40 -146 Z" fill="#fff" opacity="0.12"/>
     <path d="M-100 -40 Q0 -66 100 -40 Q120 -20 0 -18 Q-120 -20 -100 -40 Z" fill="${o.bone ?? "#c63a32"}"/><path d="M-100 -40 Q0 -66 100 -40" stroke="#00000030" stroke-width="6" fill="none"/>`;
  const cabeca = `<g transform="translate(0 -900) rotate(${f(o.cabeca ?? 0)})">
    <rect x="-34" y="60" width="68" height="70" fill="${pele2}"/>
    <ellipse cx="-86" cy="10" rx="16" ry="26" fill="${pele2}"/><ellipse cx="86" cy="10" rx="16" ry="26" fill="${pele2}"/>
    <path d="M-84 -30 Q-88 70 -40 104 Q0 124 40 104 Q88 70 84 -30 Q80 -110 0 -112 Q-80 -110 -84 -30 Z" fill="${pele}"/>
    <path d="M40 104 Q88 70 84 -30 Q80 -100 30 -110 Q70 -40 40 104 Z" fill="${pele2}" opacity="0.35"/>
    <path d="M-50 90 Q0 124 50 90 Q46 112 0 120 Q-46 112 -50 90 Z" fill="#3a2a22" opacity="0.25"/>
    ${olhos}${sobr}<path d="M-4 0 Q-12 36 -4 40 Q6 44 14 38" stroke="${pele2}" stroke-width="6" fill="none"/>${boca}${bone}</g>`;
  const sombra = `<ellipse cx="0" cy="6" rx="${f(180)}" ry="34" fill="url(#gSombra)"/>`;
  // ordem: braço de trás conforme o ângulo (braço levantado à frente fica por cima)
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s.toFixed(4)})">${sombra}${pernas}<g transform="rotate(${f(tr)} 0 -480)">${camiseta}${cabeca}${bracos("E")}${bracos("D")}</g></g>`;
}

// ------------------------------------------------------------------------------------------------
// Objetos
// ------------------------------------------------------------------------------------------------
/** Ímã de ferradura (vermelho, polos prateados), centro em (x,y), largura 600*s, aberto para baixo. */
export function ima(x: number, y: number, s: number, rot = 0, brilho = 0): string {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s.toFixed(4)})">
    <ellipse cx="0" cy="20" rx="340" ry="320" fill="#000" opacity="0.18" filter="url(#blur20)"/>
    <path d="M-300 260 V0 A300 300 0 0 1 300 0 V260 H140 V0 A140 140 0 0 0 -140 0 V260 Z" fill="url(#gImaV)"/>
    <path d="M-270 250 V0 A270 270 0 0 1 -40 -265" stroke="#ff8a7a" stroke-width="14" fill="none" opacity="0.6"/>
    <rect x="-300" y="260" width="160" height="120" fill="url(#gPolo)"/><rect x="140" y="260" width="160" height="120" fill="url(#gPolo)"/>
    <text x="-220" y="350" font-family="Inter" font-weight="800" font-size="70" fill="#4a5258" text-anchor="middle">N</text><text x="220" y="350" font-family="Inter" font-weight="800" font-size="70" fill="#4a5258" text-anchor="middle">S</text>
    ${brilho > 0 ? `<ellipse cx="0" cy="380" rx="380" ry="120" fill="#bfe6ff" opacity="${f(brilho * 0.5)}" filter="url(#blur20)"/>` : ""}</g>`;
}
/** Linhas de campo magnético saindo dos polos (k: 0…1 anima). */
export function campo(x: number, y: number, s: number, k: number, t: number, bloqueio = 0): string {
  if (k <= 0) return "";
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s.toFixed(4)})" opacity="${f(clamp(k))}">${range(6).map((i) => {
    const r = 120 + i * 70, d = bloqueio > 0 ? Math.min(r * 2, 160 + i * 20) : r * 2;
    return `<path d="M-220 380 C-220 ${380 + r} 220 ${380 + r} 220 380" stroke="#7fd0ff" stroke-width="6" fill="none" stroke-dasharray="24 18" stroke-dashoffset="${f(-t * 120)}" opacity="${f(0.8 - i * 0.1)}"/>`.replace(/C-220/, `C-220`) + (d ? "" : "");
  }).join("")}</g>`;
}
/** Faíscas no ponto do impacto (u: 0…1 desde a batida). */
export function faiscas(x: number, y: number, u: number, n = 14): string {
  if (u < 0 || u > 1) return "";
  return `<g>${`<circle cx="${f(x)}" cy="${f(y)}" r="${f(160 * (1 - u) + 40)}" fill="url(#gFaisca)" opacity="${f(1 - u)}"/>`}${range(n).map((i) => {
    const a = rnd(i, 3) * Math.PI * 2, v = 300 + rnd(i, 4) * 500, px = x + Math.cos(a) * v * u, py = y + Math.sin(a) * v * u + 600 * u * u;
    return `<path d="M${f(px)} ${f(py)} l${f(-Math.cos(a) * 40)} ${f(-Math.sin(a) * 40)}" stroke="#ffd96a" stroke-width="8" stroke-linecap="round" opacity="${f(1 - u)}"/>`;
  }).join("")}</g>`;
}
/** Texto grande do gancho (CAIXA ALTA, branco com contorno), y do centro. */
export function textoGrande(linhas: string[], k: number, y = 300, size = 92, cor = "#ffffff"): string {
  if (k <= 0) return "";
  const sc = 0.85 + 0.15 * ease(k * 3);
  return `<g transform="translate(540 ${y}) scale(${sc.toFixed(3)})" opacity="${f(clamp(k * 4))}">${linhas.map((l, i) => {
    const yy = (i - (linhas.length - 1) / 2) * size * 1.08;
    const fill = l.startsWith("!") ? "#ffd24a" : cor, tx = l.replace(/^!/, "");
    return `<text x="0" y="${f(yy + size * 0.35)}" font-family="Inter" font-weight="900" font-size="${size}" text-anchor="middle" stroke="#000" stroke-width="${f(size * 0.16)}" stroke-linejoin="round" fill="#000" opacity="0.85">${tx}</text>
      <text x="0" y="${f(yy + size * 0.35)}" font-family="Inter" font-weight="900" font-size="${size}" text-anchor="middle" fill="${fill}">${tx}</text>`;
  }).join("")}</g>`;
}

// ------------------------------------------------------------------------------------------------
// Sala do banco DE DIA (caixa do meio em x=0, pé em y=0)
// ------------------------------------------------------------------------------------------------
export function salaDia(t: number, o: { tela?: string; tela2?: string; telaCor?: string; alarme?: boolean; tremor?: number } = {}): string {
  const al = o.alarme && Math.floor(t * 4) % 2 === 0;
  const parede = `<rect x="-2600" y="-2700" width="5200" height="2700" fill="url(#gParedeDia)"/>
    <rect x="-2600" y="-420" width="5200" height="420" fill="#c9bda9"/><rect x="-2600" y="-430" width="5200" height="14" fill="#b3a68f"/>`;
  const janela = `<g><rect x="-2450" y="-2350" width="1250" height="1850" fill="url(#gCeu)"/>
    ${range(5).map((i) => `<rect x="${f(-2420 + i * 240)}" y="${f(-1450 + rnd(i, 4) * 300)}" width="${f(180 + rnd(i, 5) * 60)}" height="1000" fill="${["#d8c9b0", "#c7d3d9", "#e5d6c3", "#b9c6cf", "#d3c2a8"][i]}"/>`).join("")}
    ${range(5).map((i) => range(6).map((j) => `<rect x="${f(-2400 + i * 240 + 20)}" y="${f(-1380 + j * 120 + rnd(i, 4) * 300)}" width="40" height="60" fill="#8aa6b8" opacity="0.7"/>`).join("")).join("")}
    <circle cx="-1500" cy="-650" r="170" fill="#5f9a52"/><circle cx="-1650" cy="-560" r="130" fill="#6eab5e"/><rect x="-1560" y="-560" width="30" height="300" fill="#6a4a32"/>
    <rect x="-2450" y="-560" width="1250" height="60" fill="#8f8a84"/>
    <path d="M-2450 -2350 H-1200 V-500 H-2450 Z M-1825 -2350 V-500 M-2450 -1420 H-1200" stroke="#5d646a" stroke-width="26" fill="none"/>
    <path d="M-2300 -2300 L-2050 -2300 L-2400 -900 Z" fill="#fff" opacity="0.18"/></g>`;
  const luzJanela = `<path d="M-2450 -500 L-1200 -500 L-200 900 L-2000 900 Z" fill="#fff2d0" opacity="0.22"/>`;
  const piso = `<rect x="-2600" y="0" width="5200" height="1700" fill="url(#gPisoDia)"/>
    ${range(16).map((i) => `<path d="M${-2600 + i * 340} 0 L${-3400 + i * 450} 1700" stroke="#b4ab9e" stroke-width="4"/>`).join("")}
    ${range(7).map((i) => `<path d="M-2600 ${f(30 + i * i * 34)} H2600" stroke="#b4ab9e" stroke-width="4"/>`).join("")}`;
  const teto = `<rect x="-2600" y="-2800" width="5200" height="140" fill="#f2efe8"/>${[-1300, 0, 1300].map((x) => `<rect x="${x - 300}" y="-2660" width="600" height="34" rx="6" fill="#fffef6"/>`).join("")}`;
  const cartaz = `<g transform="translate(1250 -1700)"><rect x="-260" y="-340" width="520" height="680" fill="#fff" stroke="#d0c6b4" stroke-width="10"/><rect x="-230" y="-310" width="460" height="300" fill="${C.laranja}"/>
    <text x="0" y="-130" font-family="Inter" font-weight="900" font-size="90" fill="#fff" text-anchor="middle">EXPLICA</text><text x="0" y="-40" font-family="Inter" font-weight="900" font-size="90" fill="#fff" text-anchor="middle">AÍ!</text>
    ${range(5).map((i) => `<rect x="-200" y="${40 + i * 50}" width="${400 - i * 50}" height="18" rx="9" fill="#d9d2c6"/>`).join("")}</g>`;
  const planta = (x: number) => `<g transform="translate(${x} 0)"><path d="M-110 0 L-90 -260 H90 L110 0 Z" fill="#b5653f"/><rect x="-100" y="-280" width="200" height="34" rx="8" fill="#9a5333"/>
    ${range(9).map((i) => `<path d="M0 -270 Q${f(-260 + i * 65)} ${f(-560 - rnd(i, 2) * 260)} ${f(-300 + i * 75)} ${f(-760 - rnd(i, 3) * 200)}" stroke="${i % 2 ? "#4f8a42" : "#3f7436"}" stroke-width="34" fill="none" stroke-linecap="round"/>`).join("")}</g>`;
  const cadeiras = range(3).map((i) => `<g transform="translate(${-2300 + i * 330} 260)"><rect x="-130" y="-360" width="260" height="40" rx="14" fill="#3e5f86"/><rect x="-130" y="-640" width="260" height="290" rx="20" fill="#4a6f98"/><rect x="-110" y="-320" width="16" height="320" fill="#6b7177"/><rect x="94" y="-320" width="16" height="320" fill="#6b7177"/></g>`).join("");
  const lixo = `<g transform="translate(980 0)"><rect x="-80" y="-230" width="160" height="230" rx="16" fill="#7b8388"/><rect x="-90" y="-250" width="180" height="30" rx="10" fill="#5d646a"/></g>`;
  const tela = o.tela ?? "BEM-VINDO";
  const caixas = [-720, 720].map((x) => atm(x, 0, 1, { tela: "BEM-VINDO", tela2: "insira o cartão", bocaK: 0.2 })).join("") +
    `<g transform="translate(${f(o.tremor ?? 0)} 0)">${atm(0, 0, 1, { tela, tela2: o.tela2, telaCor: o.telaCor, bocaK: 0.3 })}</g>`;
  const luzAlarme = al ? `<rect x="-2600" y="-2800" width="5200" height="4500" fill="#ff2a1a" opacity="0.18"/>` : "";
  const sirene = `<g transform="translate(-380 -1650)"><rect x="-50" y="-20" width="100" height="40" fill="#555"/><path d="M-44 -20 A44 50 0 0 1 44 -20 Z" fill="${al ? "#ff3b30" : "#8a2a24"}"/>${al ? `<circle cx="0" cy="-40" r="120" fill="#ff3b30" opacity="0.35" filter="url(#blur20)"/>` : ""}</g>`;
  const cctv = `<g transform="translate(560 -2500)"><rect x="-12" y="-80" width="24" height="80" fill="#8a9095"/><rect x="-80" y="0" width="190" height="80" rx="16" fill="#e8ecee"/><circle cx="110" cy="40" r="30" fill="#2a3036"/><circle cx="-50" cy="20" r="10" fill="${Math.floor(t * 1.5) % 2 ? "#ff3b30" : "#6a1a18"}"/></g>`;
  return `${parede}${janela}${teto}${cartaz}${piso}${luzJanela}${cadeiras}${planta(-1100)}${planta(1650)}${lixo}${caixas}${sirene}${cctv}${luzAlarme}`;
}

// ------------------------------------------------------------------------------------------------
// Por dentro: corte do caixa (cofre de aço, gavetas com notas e molas) — claro, estilo ilustração técnica
// ------------------------------------------------------------------------------------------------
export function cofreCorte(t: number, o: { imaK?: number; manchado?: number; molaK?: number; gav?: number; saque?: number; aco?: number; cartucho?: number } = {}): string {
  const fundo = `<rect x="-2000" y="-2000" width="4000" height="4000" fill="#e9eef1"/>${range(30).map((i) => `<path d="M${-2000 + i * 140} -2000 V2000" stroke="#d6dfe4" stroke-width="3"/><path d="M-2000 ${-2000 + i * 140} H2000" stroke="#d6dfe4" stroke-width="3"/>`).join("")}`;
  const aco = o.aco ?? 0, brilhoAco = aco > 0 ? `<rect x="-700" y="-900" width="1400" height="1500" rx="30" fill="none" stroke="#ffb02e" stroke-width="${f(10 + 14 * aco)}" opacity="${f(aco * (0.6 + 0.4 * Math.sin(t * 8)))}"/>` : "";
  const parede = `<rect x="-700" y="-900" width="1400" height="1500" rx="30" fill="url(#gAco)"/><rect x="-580" y="-780" width="1160" height="1260" rx="16" fill="#3a4248"/>
    <path d="M-700 -900 L-580 -780 M700 -900 L580 -780 M-700 600 L-580 480 M700 600 L580 480" stroke="#6c767c" stroke-width="6"/>${brilhoAco}`;
  const man = o.manchado ?? 0, gav = o.gav ?? 1, saque = o.saque ?? 0, cart = o.cartucho ?? 0;
  const gaveta = (y: number, i: number) => {
    const entra = ease(clamp(gav * 3 - i)); if (entra <= 0) return "";
    // saque: a mola empurra a pilha para a direita conforme notas saem (só a gaveta do meio)
    const sai = i === 1 ? saque : 0, n = 16 - Math.floor(sai), px = -310 + Math.floor(sai) * 16 + 16 * ease(sai % 1);
    const notas = range(n).map((k) => { const st = clamp(man * 2.2 - (n - 1 - k) / n * 1.6); return `<rect x="${f(px + 20 + k * 16)}" y="-110" width="12" height="220" fill="${mix2("#86a4ab", "#b0307a", st)}" stroke="#5e7a82" stroke-width="1.5"/>`; }).join("");
    const voa = i === 1 && sai > 0 && sai < 6 ? `<rect x="${f(px + 20 + n * 16 + 200 * ease(sai % 1))}" y="-110" width="12" height="220" fill="#86a4ab" opacity="${f(1 - (sai % 1))}"/>` : "";
    const L = px - (-480), zig = range(10).map((k) => `L${f(-480 + (k + 0.5) * L / 10)} ${k % 2 ? -60 : 60}`).join(" ");
    const seta = i === 1 && sai > 0 ? `<path d="M${f(px - 120)} -200 h150 m-40 -30 l40 30 l-40 30" stroke="#ff8a1f" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : "";
    const cx = 455, bolha = cart > 0 ? `<circle cx="${cx}" cy="0" r="${f(40 + 260 * ease(clamp(cart)))}" fill="#b0307a" opacity="${f(0.55 * (1 - clamp(cart - 0.6) * 1.5))}"/>` : "";
    return `<g transform="translate(${f((1 - entra) * 1500)} ${y})"><rect x="-520" y="-150" width="1040" height="300" rx="14" fill="#d8dde0"/><rect x="-500" y="-130" width="1000" height="260" rx="10" fill="#f6f7f7"/>
      ${notas}${voa}<path d="M-480 0 ${zig} L${f(px)} 0" stroke="#7d868c" stroke-width="8" fill="none"/>
      <rect x="${f(px - 20)}" y="-120" width="24" height="240" fill="#9aa4aa"/>${seta}
      <rect x="${cx - 30}" y="-70" width="60" height="140" rx="10" fill="#5a3a6a"/><rect x="${cx - 18}" y="-56" width="36" height="20" rx="4" fill="#c64aa0"/>${bolha}</g>`;
  };
  const imaFora = (o.imaK ?? 0) > 0 ? ima(-1080, -200, 0.9, 90) : "";
  return `${fundo}${parede}${gaveta(-520, 0)}${gaveta(-150, 1)}${gaveta(220, 2)}${imaFora}`;
}
function mix2(a: string, b: string, u: number): string {
  const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const A = p(a), B = p(b), k = clamp(u);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join("");
}

/** Cartão de banco (frente: chip; verso: tarja). `apagado` 0…1 some a tarja; `lado` "frente"|"verso". */
export function cartao(x: number, y: number, s: number, rot: number, lado: "frente" | "verso", apagado = 0, chipOk = 0): string {
  const corpo = `<rect x="-428" y="-270" width="856" height="540" rx="40" fill="#1f5f8f"/><rect x="-428" y="-270" width="856" height="540" rx="40" fill="url(#gMetalV)" opacity="0.25"/>`;
  const frente = `<rect x="-330" y="-80" width="150" height="120" rx="18" fill="#d9b44a"/><path d="M-330 -20 H-180 M-255 -80 V40 M-300 -80 V40 M-210 -80 V40" stroke="#a7852a" stroke-width="5"/>
    ${chipOk > 0 ? `<rect x="-350" y="-100" width="190" height="160" rx="26" fill="none" stroke="#5aff9a" stroke-width="10" opacity="${f(chipOk)}"/>` : ""}
    <text x="-320" y="150" font-family="DejaVu Sans Mono" font-weight="700" font-size="54" fill="#e8eef2">5021 •••• •••• 0042</text><text x="300" y="-180" font-family="Inter" font-weight="900" font-size="60" fill="#fff" text-anchor="middle">banco</text>`;
  const verso = `<rect x="-428" y="-200" width="856" height="110" fill="#111"/>${range(60).map((i) => `<rect x="${-420 + i * 14}" y="-196" width="6" height="102" fill="#3a3a3a" opacity="${f(1 - apagado)}"/>`).join("")}
    <rect x="-380" y="-40" width="560" height="90" fill="#f2f2ee"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s.toFixed(4)})"><rect x="-418" y="-250" width="856" height="540" rx="40" fill="#000" opacity="0.3" filter="url(#blur20)"/>${corpo}${lado === "frente" ? frente : verso}</g>`;
}

/** Ferro-velho: guindaste com eletroímã (disco) segurando um carro. `sobe` 0…1. */
export function ferroVelho(t: number, sobe: number): string {
  const ceu = `<rect x="-2500" y="-3000" width="5000" height="3000" fill="url(#gCeu)"/><circle cx="1500" cy="-2300" r="180" fill="#fff4c8" opacity="0.9"/>`;
  const chao = `<rect x="-2500" y="0" width="5000" height="1500" fill="#8a7a62"/>${range(40).map((i) => `<circle cx="${f(-2400 + rnd(i, 1) * 4800)}" cy="${f(40 + rnd(i, 2) * 1300)}" r="${f(6 + rnd(i, 3) * 16)}" fill="#6f614c"/>`).join("")}`;
  const pilha = range(7).map((i) => `<rect x="${-2400 + i * 230}" y="${-250 - (i % 3) * 140}" width="260" height="${250 + (i % 3) * 140}" fill="${["#7a5a48", "#5a6a7a", "#8a3a2a", "#6a6a5a"][i % 4]}" transform="rotate(${-6 + i * 3} ${-2270 + i * 230} 0)"/>`).join("");
  const braco = `<path d="M1400 0 V-300 H1700 V0 Z" fill="#d8a82a"/><path d="M1550 -300 L200 -2100" stroke="#d8a82a" stroke-width="90"/><path d="M1550 -300 L200 -2100" stroke="#a87c14" stroke-width="20" stroke-dasharray="80 60"/>`;
  const cy = lerp(-120, -900, ease(sobe)), cabo = `<path d="M200 -2100 V${f(cy - 420)}" stroke="#333" stroke-width="16"/>`;
  const disco = `<g transform="translate(200 ${f(cy - 420)})"><rect x="-260" y="0" width="520" height="110" rx="30" fill="#4a5056"/><rect x="-240" y="90" width="480" height="40" fill="#2f3438"/>${range(5).map((i) => `<path d="M${-200 + i * 100} 20 v60" stroke="#6a7278" stroke-width="10"/>`).join("")}</g>`;
  const carro = `<g transform="translate(200 ${f(cy)}) rotate(${f(3 * Math.sin(t * 2) * sobe)})"><path d="M-520 -60 Q-500 -200 -300 -220 L-200 -330 Q0 -380 200 -330 L320 -220 Q520 -200 540 -60 L540 40 H-520 Z" fill="#3f78b5"/>
    <path d="M-180 -310 L-100 -230 H100 L170 -310 Q0 -350 -180 -310 Z" fill="#bfe0f2"/><circle cx="-320" cy="40" r="90" fill="#222"/><circle cx="320" cy="40" r="90" fill="#222"/><circle cx="-320" cy="40" r="40" fill="#999"/><circle cx="320" cy="40" r="40" fill="#999"/></g>`;
  return ceu + chao + pilha + braco + cabo + disco + carro;
}

/** Loja: balcão com a atendente (pessoa sem boné) — recusa a nota. */
export function balcao(t: number, recusa: number): string {
  const fundo = `<rect x="-2000" y="-2600" width="4000" height="2600" fill="#f1e6d2"/>${range(5).map((r) => `<rect x="-1600" y="${-2200 + r * 300}" width="3200" height="22" fill="#b89068"/>${range(18).map((k) => `<rect x="${-1560 + k * 175}" y="${-2380 + r * 300}" width="130" height="170" rx="10" fill="${["#e84a3a", "#f2c230", "#3a8ad8", "#4ab06a", "#f08a3a"][(k + r) % 5]}" opacity="0.85"/>`).join("")}`).join("")}`;
  const moca = pessoa(0, 300, 1.1, { semBone: true, cabelo: "#3a2418", camisa: "#e0a63a", camisa2: "#b07a20", pele: "#a8704e", pele2: "#80523a", expr: recusa > 0.5 ? "desconfiado" : "neutro", bracoD: [lerp(-8, -150, recusa), lerp(6, -30, recusa)], bracoE: [12, -10], cabeca: 6 * Math.sin(t * 9) * recusa });
  const bal = `<rect x="-2000" y="-650" width="4000" height="900" fill="#7a5a40"/><rect x="-2000" y="-680" width="4000" height="60" fill="#9a7656"/><rect x="600" y="-900" width="420" height="260" rx="14" fill="#2f3438"/><rect x="630" y="-880" width="360" height="140" fill="#9fd8b2"/>`;
  return fundo + moca + bal;
}
