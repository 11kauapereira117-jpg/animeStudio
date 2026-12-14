/**
 * Explicações REALISTAS do vídeo do ímã (padrão do canal: o vídeo é 2D limpo, mas o "como funciona" sobe de nível).
 * Ímã com polo N e polo S de verdade, linhas de campo saindo do N e entrando no S (calculadas), pó de ferro se
 * alinhando ao campo, cofre de aço escovado com gavetas, mola helicoidal e cartucho de tinta, chumbadores no
 * concreto e a tarja do cartão como mini-ímãs N/S.
 */
import { clamp, ease, f, lerp } from "./arte_caixa";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const rnd = (i: number, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

export const DEFS_REAL = `<defs>
<linearGradient id="rImaFace" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7c0f0d"/><stop offset="0.18" stop-color="#c3221b"/><stop offset="0.32" stop-color="#ff6a55"/><stop offset="0.42" stop-color="#e0352b"/><stop offset="0.75" stop-color="#b51d17"/><stop offset="1" stop-color="#6a0b09"/></linearGradient>
<linearGradient id="rImaLado" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a0806"/><stop offset="1" stop-color="#3a0403"/></linearGradient>
<linearGradient id="rCromo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b7278"/><stop offset="0.22" stop-color="#e9eef1"/><stop offset="0.35" stop-color="#ffffff"/><stop offset="0.5" stop-color="#a9b2b8"/><stop offset="0.78" stop-color="#d7dde0"/><stop offset="1" stop-color="#5d656b"/></linearGradient>
<linearGradient id="rAco" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8f989e"/><stop offset="0.3" stop-color="#cdd3d6"/><stop offset="0.55" stop-color="#9ea7ad"/><stop offset="0.8" stop-color="#c3cacd"/><stop offset="1" stop-color="#6f787e"/></linearGradient>
<linearGradient id="rAcoV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9dee1"/><stop offset="0.5" stop-color="#9aa3a9"/><stop offset="1" stop-color="#6c757b"/></linearGradient>
<linearGradient id="rInterior" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3034"/><stop offset="1" stop-color="#14181b"/></linearGradient>
<linearGradient id="rPlastico" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5157"/><stop offset="0.08" stop-color="#3a4046"/><stop offset="0.92" stop-color="#2c3136"/><stop offset="1" stop-color="#1c2024"/></linearGradient>
<linearGradient id="rNotaBorda" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5d8a9a"/><stop offset="0.5" stop-color="#a9c9d2"/><stop offset="1" stop-color="#6f98a6"/></linearGradient>
<linearGradient id="rMola" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f7"/><stop offset="0.4" stop-color="#9aa3a9"/><stop offset="1" stop-color="#4c5459"/></linearGradient>
<radialGradient id="rLuz" cx="0.35" cy="0.25" r="0.8"><stop offset="0" stop-color="#fff" stop-opacity="0.22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="rVinheta" cx="0.5" cy="0.5" r="0.7"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient>
<radialGradient id="rGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#9fe2ff" stop-opacity="0.55"/><stop offset="1" stop-color="#9fe2ff" stop-opacity="0"/></radialGradient>
<filter id="rEscovado" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="0.002 0.35" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.22 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="rConcreto" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="4" seed="9"/><feDiffuseLighting lighting-color="#b9b3a8" surfaceScale="2.2"><feDistantLight azimuth="225" elevation="48"/></feDiffuseLighting><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="rPapel" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.25  0 0 0 0 0.25  0 0 0 0.18 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="rMadeira" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.08" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.22  0 0 0 0 0.12  0 0 0 0.45 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="rSombra" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="28"/></filter>
<filter id="rBlur6" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="rBrilho" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>`;

// ------------------------------------------------------------------------------------------------ o ímã
/** Polos no desenho do ímã (coordenadas locais, antes de escala/rotação): N à esquerda, S à direita. */
export const POLO_N: [number, number] = [-220, 380], POLO_S: [number, number] = [220, 380];
const FERRADURA = "M-300 260 V0 A300 300 0 0 1 300 0 V260 H140 V0 A140 140 0 0 0 -140 0 V260 Z";

/** Ímã de ferradura realista (tinta vermelha brilhante, espessura, polos de aço cromado com N e S gravados). */
export function imaReal(x: number, y: number, s: number, rot = 0, sombra = true): string {
  const polo = (px: number, letra: string, cor: string) => `<g transform="translate(${px} 0)">
    <rect x="-80" y="260" width="160" height="128" rx="6" fill="url(#rCromo)"/><rect x="-80" y="260" width="160" height="10" fill="#4f565b" opacity="0.6"/>
    <rect x="-80" y="372" width="160" height="16" rx="4" fill="#59616a"/><text x="0" y="350" font-family="Inter" font-weight="900" font-size="74" text-anchor="middle" fill="${cor}" stroke="#2a2f33" stroke-width="2">${letra}</text></g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s.toFixed(4)})">
    ${sombra ? `<path d="${FERRADURA}" transform="translate(40 60)" fill="#000" opacity="0.28" filter="url(#rSombra)"/>` : ""}
    <path d="${FERRADURA}" transform="translate(16 14)" fill="url(#rImaLado)"/>
    <path d="${FERRADURA}" fill="url(#rImaFace)"/>
    <path d="M-262 250 V0 A262 262 0 0 1 -60 -255" stroke="#ffb3a6" stroke-width="16" fill="none" opacity="0.55" stroke-linecap="round"/>
    <path d="M-272 220 V10" stroke="#fff" stroke-width="6" opacity="0.5" stroke-linecap="round"/>
    <path d="${FERRADURA}" fill="none" stroke="#3a0403" stroke-width="4" opacity="0.6"/>
    ${polo(-220, "N", "#c62828")}${polo(220, "S", "#1f5fbf")}</g>`;
}

// linhas de campo: carga + no N, − no S (2D); traçadas uma vez
type Pt = [number, number];
const campoE = (p: Pt): Pt => {
  const a = [p[0] - POLO_N[0], p[1] - POLO_N[1]], b = [p[0] - POLO_S[0], p[1] - POLO_S[1]];
  const ra = a[0] * a[0] + a[1] * a[1] + 400, rb = b[0] * b[0] + b[1] * b[1] + 400;
  return [a[0] / ra - b[0] / rb, a[1] / ra - b[1] / rb];
};
const dentro = (p: Pt) => p[1] < 375 && p[1] > -320 && Math.hypot(p[0], Math.max(p[1], 0)) < 310 && (p[1] < 0 ? Math.hypot(p[0], p[1]) > 130 : Math.abs(p[0]) > 130);
let LINHAS: Pt[][] | null = null;
function linhas(): Pt[][] {
  if (LINHAS) return LINHAS;
  LINHAS = [];
  for (let k = 0; k < 15; k++) {
    const ang = (-0.15 + (k / 14) * 1.3) * Math.PI; // de "um pouco para dentro" até "para fora", descendo
    let p: Pt = [POLO_N[0] + 70 * Math.cos(Math.PI / 2 + (ang - Math.PI * 0.5)), POLO_N[1] + 20 + 40 * Math.abs(Math.sin(ang))];
    p = [POLO_N[0] - 70 * Math.cos(ang), POLO_N[1] + 25 + 50 * Math.sin(Math.max(0.05, ang))];
    const pts: Pt[] = [p];
    for (let i = 0; i < 900; i++) {
      const E = campoE(p), m = Math.hypot(E[0], E[1]) || 1;
      p = [p[0] + (E[0] / m) * 9, p[1] + (E[1] / m) * 9];
      pts.push(p);
      if (Math.hypot(p[0] - POLO_S[0], p[1] - POLO_S[1]) < 70 || Math.abs(p[0]) > 2200 || p[1] > 2400 || p[1] < -1400 || dentro(p)) break;
    }
    LINHAS.push(pts);
  }
  return LINHAS;
}
/**
 * Campo magnético do ímã (mesma posição/escala/rotação do imaReal): linhas saindo do N e entrando no S, com
 * setas andando N → S, e pó de ferro alinhado ao campo. k 0…1: aparece; corte: x local a partir do qual o campo
 * é barrado (a chapa de aço "segura" o campo).
 */
export function campoReal(x: number, y: number, s: number, rot: number, k: number, t: number, o: { po?: boolean; linhas?: boolean; corte?: number } = {}): string {
  if (k <= 0) return "";
  const cut = o.corte;
  const ls = (o.linhas ?? true) ? linhas().map((pts, i) => {
    const vis = cut === undefined ? pts : pts.filter((p) => p[1] < cut);
    if (vis.length < 2) return "";
    const d = "M" + vis.filter((_, j) => j % 2 === 0).map((p) => `${f(p[0])} ${f(p[1])}`).join(" L");
    return `<path d="${d}" stroke="#7fd6ff" stroke-width="10" fill="none" opacity="${f(0.35 * k)}" filter="url(#rBlur6)"/><path d="${d}" stroke="#e8f8ff" stroke-width="4" fill="none" stroke-dasharray="26 22" stroke-dashoffset="${f(-t * 160 - i * 13)}" opacity="${f(0.9 * k)}"/>`;
  }).join("") : "";
  // pó de ferro: risquinhos orientados pelo campo
  const po = o.po ? range(34 * 30).map((i) => {
    const gx = -1150 + (i % 34) * 70 + (rnd(i, 1) - 0.5) * 40, gy = -500 + Math.floor(i / 34) * 70 + (rnd(i, 2) - 0.5) * 40;
    const p: Pt = [gx, gy];
    if (dentro(p) || (gy < 390 && Math.abs(gx) < 310 && gy > -320)) return "";
    if (cut !== undefined && gy > cut) return "";
    const E = campoE(p), m = Math.hypot(E[0], E[1]), a = Math.atan2(E[1], E[0]);
    const op = clamp(m * 9000) * k; if (op < 0.06) return "";
    const L = 14 + 10 * rnd(i, 3), c = Math.cos(a) * L, sn = Math.sin(a) * L;
    return `<path d="M${f(gx - c)} ${f(gy - sn)} L${f(gx + c)} ${f(gy + sn)}" stroke="#2b2f33" stroke-width="4.5" stroke-linecap="round" opacity="${f(op)}"/>`;
  }).join("") : "";
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s.toFixed(4)})">${po}${ls}</g>`;
}

// ------------------------------------------------------------------------------------------------ mesa e nota
/** Mesa de madeira de verdade (veios), luz de janela. Coordenadas do mundo: tampo de y=topo para baixo. */
export function mesaReal(topo = 250): string {
  return `<rect x="-3000" y="-3000" width="6000" height="${3000 + topo}" fill="#e8e2d6"/><rect x="-3000" y="-3000" width="6000" height="${3000 + topo}" fill="url(#rLuz)"/>
    <rect x="-3000" y="${topo}" width="6000" height="2600" fill="#a8774a"/><rect x="-3000" y="${topo}" width="6000" height="2600" fill="#a8774a" filter="url(#rMadeira)"/>
    <rect x="-3000" y="${topo}" width="6000" height="14" fill="#c9965f"/>`;
}

/**
 * Macro da tinta da nota "no microscópio": fibras do papel, a tinta do número e os grãos de óxido de ferro
 * dentro dela; `alinha` 0…1 gira os grãos para o ímã (vindo da direita).
 */
export function tintaMacro(t: number, k: number, alinha: number, destaque = 0): string {
  const papel = `<rect x="-1400" y="-1400" width="2800" height="2800" fill="#d9e3e2"/><rect x="-1400" y="-1400" width="2800" height="2800" fill="#d9e3e2" filter="url(#rPapel)"/>` +
    range(140).map((i) => { const x = -1300 + rnd(i, 4) * 2600, y = -1300 + rnd(i, 5) * 2600, a = rnd(i, 6) * 6.28, L = 60 + rnd(i, 7) * 160; return `<path d="M${f(x)} ${f(y)} q${f(Math.cos(a) * L * 0.5)} ${f(Math.sin(a) * L * 0.5 + 20)} ${f(Math.cos(a) * L)} ${f(Math.sin(a) * L)}" stroke="#b9c9c8" stroke-width="5" fill="none" opacity="0.8"/>`; }).join("");
  const tinta = `<path d="M-700 -500 C-300 -620 300 -560 760 -420 L700 520 C300 600 -300 620 -760 480 Z" fill="#3c6f80" opacity="0.92"/><path d="M-700 -500 C-300 -620 300 -560 760 -420 L700 520 C300 600 -300 620 -760 480 Z" fill="#3c6f80" filter="url(#rPapel)"/>`;
  const graos = range(220).map((i) => {
    const x = -680 + rnd(i, 8) * 1380, y = -460 + rnd(i, 9) * 920, a0 = rnd(i, 10) * 180, a = lerp(a0, 0, ease(clamp(alinha * 1.3 - rnd(i, 11) * 0.3)));
    const L = 16 + rnd(i, 12) * 22, w = 10 + rnd(i, 13) * 8;
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><rect x="${f(-L)}" y="${f(-w / 2)}" width="${f(2 * L)}" height="${f(w)}" rx="${f(w / 2)}" fill="#141617"/><rect x="${f(-L * 0.7)}" y="${f(-w / 2 + 1.5)}" width="${f(L * 0.8)}" height="2.5" fill="#8a9298" opacity="0.7"/></g>`;
  }).join("");
  const lente = `<rect x="-1400" y="-1400" width="2800" height="2800" fill="url(#rVinheta)"/>`;
  // destaque progressivo: um anel amarelo em volta de cada grão, um depois do outro
  const aneis = destaque > 0 ? range(220).filter((i) => i % 19 === 0).map((i, j) => {
    const u = clamp(destaque * 13 - j * 1.0); if (u <= 0) return "";
    const x = -680 + rnd(i, 8) * 1380, y = -460 + rnd(i, 9) * 920;
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(lerp(90, 46, ease(u)))}" fill="none" stroke="#ffd24a" stroke-width="9" opacity="${f(ease(u))}"/>`;
  }).join("") : "";
  // o campo do ímã entrando pela direita (quando os grãos começam a virar)
  const campo = alinha > 0 ? range(7).map((i) => `<path d="M1500 ${-450 + i * 150} H-1500" stroke="#e8f8ff" stroke-width="7" stroke-dasharray="40 30" stroke-dashoffset="${f(t * 260)}" opacity="${f(0.75 * clamp(alinha * 2))}"/>`).join("") : "";
  return papel + tinta + `<g opacity="${f(k)}">${graos}</g>` + aneis + campo + lente;
}

// ------------------------------------------------------------------------------------------------ cofre
function mola(x0: number, x1: number, r: number, voltas: number): string {
  // mola helicoidal vista de lado: espiras com a parte de trás mais escura
  const L = x1 - x0, n = Math.max(4, Math.round(voltas)), passo = L / n;
  let tras = "", frente = "";
  for (let i = 0; i < n; i++) {
    const a = x0 + i * passo;
    tras += `<path d="M${f(a + passo * 0.5)} ${-r} L${f(a)} ${r}" stroke="#3d4449" stroke-width="13" stroke-linecap="round"/>`;
    frente += `<path d="M${f(a)} ${r} L${f(a + passo * 0.5)} ${-r} M${f(a + passo * 0.5)} ${-r} L${f(a + passo)} ${r}" stroke="url(#rMola)" stroke-width="15" stroke-linecap="round" fill="none"/>`;
  }
  return tras + frente;
}
function mix(a: string, b: string, u: number): string {
  const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const A = p(a), B = p(b), k = clamp(u);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join("");
}
/**
 * O cofre do caixa em corte, realista (mesma moldura de coordenadas do cofreCorte: paredes −700…700 × −900…600,
 * gavetas em y −520, −150, 220). Aço escovado de 120 de espessura, interior escuro com luz, gavetas de
 * plástico preto com trilhos, pilhas de notas, mola de verdade, cartucho de tinta com etiqueta.
 */
export function cofreReal(t: number, o: { manchado?: number; gav?: number; saque?: number; aco?: number; cartucho?: number; espessura?: number } = {}): string {
  const fundo = `<rect x="-2400" y="-2400" width="4800" height="4800" fill="#5d666c"/><rect x="-2400" y="-2400" width="4800" height="4800" fill="#5d666c" filter="url(#rEscovado)"/>
    <rect x="-2400" y="-2400" width="4800" height="4800" fill="url(#rLuz)"/>`;
  const aco = o.aco ?? 0, esp = o.espessura ?? 0;
  const parede = `<rect x="-760" y="-960" width="1520" height="1620" rx="18" fill="#000" opacity="0.4" filter="url(#rSombra)" transform="translate(30 40)"/>
    <rect x="-700" y="-900" width="1400" height="1500" rx="18" fill="url(#rAco)"/><rect x="-700" y="-900" width="1400" height="1500" rx="18" fill="#fff" filter="url(#rEscovado)"/>
    <rect x="-580" y="-780" width="1160" height="1260" rx="8" fill="url(#rInterior)"/>
    <path d="M-580 -780 H580 V-760 H-560 V480 H-580 Z" fill="#000" opacity="0.45"/>
    <path d="M-700 -900 L-580 -780 M700 -900 L580 -780 M-700 600 L-580 480 M700 600 L580 480" stroke="#59636a" stroke-width="5"/>
    ${range(8).map((i) => { const [x, y] = [[-650, -850], [650, -850], [-650, 550], [650, 550], [0, -850], [0, 550], [-650, -150], [650, -150]][i]; return `<circle cx="${x}" cy="${y}" r="20" fill="#8a9399" stroke="#4d565c" stroke-width="4"/><path d="M${x - 11} ${y} H${x + 11}" stroke="#4d565c" stroke-width="5"/>`; }).join("")}
    ${aco > 0 ? `<rect x="-700" y="-900" width="1400" height="1500" rx="18" fill="none" stroke="#ffd27a" stroke-width="${f(8 + 10 * aco)}" opacity="${f(aco * (0.55 + 0.35 * Math.sin(t * 8)))}" filter="url(#rBrilho)"/>` : ""}
    ${esp > 0 ? `<g opacity="${f(esp)}"><path d="M-700 -980 H-580" stroke="#ffd27a" stroke-width="14"/><path d="M-700 -1020 V-940 M-580 -1020 V-940" stroke="#ffd27a" stroke-width="14"/><text x="-300" y="-1050" font-family="Inter" font-weight="800" font-size="120" fill="#fff" text-anchor="middle" stroke="#000" stroke-width="16" paint-order="stroke">aço grosso</text></g>` : ""}`;
  const man = o.manchado ?? 0, gav = o.gav ?? 1, saque = o.saque ?? 0, cart = o.cartucho ?? 0;
  const gaveta = (y: number, i: number) => {
    const entra = ease(clamp(gav * 3 - i)); if (entra <= 0) return "";
    const sai = i === 1 ? saque : 0, n = 26 - Math.floor(sai), px = -300 + Math.floor(sai) * 11 + 11 * ease(sai % 1);
    const notas = range(n).map((k) => { const st = clamp(man * 2.2 - (n - 1 - k) / n * 1.6), c = mix("#7fa9b6", "#b0307a", st);
      return `<rect x="${f(px + 22 + k * 11)}" y="-112" width="10" height="224" rx="1.5" fill="${c}"/><rect x="${f(px + 22 + k * 11)}" y="-112" width="3" height="224" fill="#fff" opacity="0.35"/>`; }).join("");
    const voa = i === 1 && sai > 0 && sai < 6 ? `<rect x="${f(px + 22 + n * 11 + 220 * ease(sai % 1))}" y="-112" width="10" height="224" fill="#7fa9b6" opacity="${f(1 - (sai % 1))}"/>` : "";
    const cx = 455;
    const tinta = cart > 0 ? `<g opacity="${f(1 - clamp(cart - 0.7) * 2)}">${range(16).map((q) => { const a = rnd(q, 21) * 6.28, r = (60 + rnd(q, 22) * 320) * ease(clamp(cart)); return `<circle cx="${f(cx + Math.cos(a) * r * 1.2 - 60)}" cy="${f(Math.sin(a) * r * 0.45)}" r="${f(18 + rnd(q, 23) * 50)}" fill="#a41f72" opacity="0.75"/>`; }).join("")}</g>` : "";
    return `<g transform="translate(${f((1 - entra) * 1500)} ${y})">
      <rect x="-540" y="-160" width="1080" height="320" rx="10" fill="url(#rPlastico)"/>${range(9).map((q) => `<path d="M${-500 + q * 120} -160 v24 M${-500 + q * 120} 160 v-24" stroke="#1a1e21" stroke-width="6"/>`).join("")}
      <rect x="-505" y="-128" width="1010" height="256" rx="6" fill="#15191c"/>
      ${notas}${voa}
      <g transform="translate(0 0)">${mola(-490, px - 26, 46, 8)}</g>
      <rect x="${f(px - 28)}" y="-122" width="30" height="244" rx="4" fill="url(#rAcoV)" stroke="#3a4146" stroke-width="3"/>
      <rect x="${cx - 36}" y="-82" width="72" height="164" rx="8" fill="#2a2d31" stroke="#0e1012" stroke-width="4"/><rect x="${cx - 28}" y="-40" width="56" height="58" fill="#f2c230"/>
      <path d="M${cx} -32 L${cx + 20} 8 H${cx - 20} Z" fill="#111"/><rect x="${cx - 2}" y="-20" width="4" height="14" fill="#f2c230"/>
      <circle cx="${cx}" cy="50" r="8" fill="${cart > 0 ? "#ff3b30" : "#3a5a3a"}"/>${tinta}
      <path d="M-540 -160 H540" stroke="#fff" stroke-width="3" opacity="0.25"/></g>`;
  };
  return `${fundo}${parede}${gaveta(-520, 0)}${gaveta(-150, 1)}${gaveta(220, 2)}`;
}

// ------------------------------------------------------------------------------------------------ chumbadores
/** Corte do piso: concreto de verdade (agregado, textura), chumbadores rosqueados com porca e arruela segurando a base de aço. */
export function chumbadoresReal(t: number, puxa: number, tilt: number): string {
  const conc = `<rect x="-3000" y="0" width="6000" height="2400" fill="#a19a8e"/><rect x="-3000" y="0" width="6000" height="2400" fill="#a19a8e" filter="url(#rConcreto)"/>` +
    range(110).map((i) => `<path d="M${f(-1400 + rnd(i, 1) * 2800)} ${f(60 + rnd(i, 2) * 1300)} l${f(20 + rnd(i, 3) * 30)} ${f(-8 - rnd(i, 4) * 14)} l${f(18 + rnd(i, 5) * 20)} ${f(14 + rnd(i, 6) * 16)} l${f(-30 - rnd(i, 7) * 20)} ${f(16 + rnd(i, 8) * 10)} Z" fill="${["#8c857a", "#b7b0a4", "#7d776d"][i % 3]}" stroke="#6f695f" stroke-width="2"/>`).join("") +
    `<rect x="-3000" y="-26" width="6000" height="40" fill="#cfc6b6"/><rect x="-3000" y="10" width="6000" height="10" fill="#000" opacity="0.2"/>`;
  const paraf = [-330, 330].map((x) => `<g transform="translate(${x} 0)">
    <rect x="-24" y="-70" width="48" height="640" fill="url(#rCromo)"/>${range(15).map((i) => `<path d="M-24 ${-60 + i * 40} L24 ${-42 + i * 40}" stroke="#56606a" stroke-width="6"/>`).join("")}
    <path d="M-24 560 Q0 640 70 600" stroke="url(#rCromo)" stroke-width="44" fill="none" stroke-linecap="round"/>
    <rect x="-80" y="-104" width="160" height="22" rx="4" fill="url(#rAcoV)"/>
    <path d="M-56 -170 H56 L70 -137 L56 -104 H-56 L-70 -137 Z" fill="url(#rCromo)" stroke="#4b545a" stroke-width="4"/><path d="M-20 -170 V-104 M20 -170 V-104" stroke="#7a838a" stroke-width="3"/>
    <rect x="-90" y="-190" width="180" height="110" rx="12" fill="none" stroke="#5aff9a" stroke-width="10" opacity="${f(puxa > 0.6 ? 0.9 : 0)}"/></g>`).join("");
  const base = `<g transform="rotate(${f(tilt)} 420 -50)"><rect x="-500" y="-1500" width="1000" height="1430" fill="url(#rAco)"/><rect x="-500" y="-1500" width="1000" height="1430" fill="#fff" filter="url(#rEscovado)"/>
    <rect x="-560" y="-104" width="1120" height="70" fill="url(#rAcoV)"/><rect x="-560" y="-104" width="1120" height="8" fill="#fff" opacity="0.5"/></g>`;
  return `<rect x="-3000" y="-3000" width="6000" height="3000" fill="#d8d0c2"/><rect x="-3000" y="-3000" width="6000" height="3000" fill="url(#rLuz)"/>` + base + conc + paraf;
}

// ------------------------------------------------------------------------------------------------ tarja
/**
 * A tarja magnética de perto: a faixa marrom do cartão e, dentro dela, os mini-ímãs (N vermelho / S azul).
 * Os dados são a ORDEM deles (uns N→S, outros S→N). `k` 0…1: o ímã passa da esquerda para a direita e deixa todos
 * virados para o mesmo lado (dado apagado).
 */
export function tarjaReal(t: number, k: number, imaX: number): string {
  const n = 9, bits = [1, -1, -1, 1, -1, 1, 1, -1, 1];
  const faixa = `<rect x="-3000" y="-3000" width="6000" height="6000" fill="#1d4f78"/><rect x="-3000" y="-3000" width="6000" height="6000" fill="url(#rLuz)"/>
    <rect x="-3000" y="-300" width="6000" height="600" fill="#3a2a1f"/><rect x="-3000" y="-300" width="6000" height="600" fill="#3a2a1f" filter="url(#rPapel)"/>
    <rect x="-3000" y="-300" width="6000" height="10" fill="#000" opacity="0.5"/><rect x="-3000" y="290" width="6000" height="10" fill="#7a5a44" opacity="0.6"/>`;
  const barras = range(n).map((i) => {
    const x = -720 + i * 180, passou = imaX > x - 40, d = passou ? 1 : bits[i];
    const virando = passou && imaX < x + 160 ? (imaX - x + 40) / 200 : passou ? 1 : 0;
    const sx = bits[i] === 1 ? 1 : lerp(-1, 1, ease(clamp(virando)));
    const L = 70, cN = "#d33a30", cS = "#2a64c9", sc = passou ? sx : d, op = clamp(Math.abs(sc) * 2 - 0.4);
    const txt = (lt: string, lx: number) => `<text x="${f(x + lx)}" y="22" font-family="Inter" font-weight="900" font-size="56" text-anchor="middle" fill="#fff" opacity="${f(op)}">${lt}</text>`;
    return `<g transform="translate(${x} 0) scale(${f(sc)} 1)"><rect x="${-L}" y="-46" width="${L}" height="92" fill="${cS}"/><rect x="0" y="-46" width="${L}" height="92" fill="${cN}"/>
      <rect x="${-L}" y="-46" width="${2 * L}" height="16" fill="#fff" opacity="0.25"/><rect x="${-L}" y="-46" width="${2 * L}" height="92" fill="none" stroke="#111" stroke-width="5"/></g>` + txt("N", (sc * L) / 2) + txt("S", (-sc * L) / 2);
  }).join("");
  const leg = (txt: string, y: number, op: number) => `<text x="${f(lerp(-450, 450, k))}" y="${y}" font-family="Inter" font-weight="800" font-size="60" fill="#fff" text-anchor="middle" stroke="#000" stroke-width="10" paint-order="stroke" opacity="${f(op)}">${txt}</text>`;
  return faixa + barras + leg("dados = ordem dos mini-ímãs", -880, 1 - clamp(k * 3)) + leg("tudo virado igual = apagou", -880, clamp(k * 3 - 2));
}

// ------------------------------------------------------------------------------------------------ etiquetas com seta
/**
 * Etiqueta com seta (como no 1º vídeo): o texto em (lx, ly) e uma seta que se desenha até a peça em (px, py).
 * Coordenadas do mundo; z = zoom da câmera do plano (o texto fica sempre do mesmo tamanho na tela). k 0…1 anima.
 */
export function rotulo(px: number, py: number, lx: number, ly: number, txt: string, k: number, z: number, cor = "#ffffff"): string {
  if (k <= 0.001) return "";
  const s = 1 / z, u = ease(clamp(k * 1.4)), fs = 50 * s;
  const ax = lx, ay = ly + (py > ly ? 16 * s : -fs - 4 * s); // a seta sai da borda do texto do lado da peça
  const dx = px - ax, dy = py - ay, L = Math.hypot(dx, dy) || 1, ex = ax + dx * u, ey = ay + dy * u;
  const ux = dx / L, uy = dy / L, h = 22 * s;
  const ponta = u > 0.95 ? `<path d="M${f(px)} ${f(py)} L${f(px - ux * h - uy * h * 0.6)} ${f(py - uy * h + ux * h * 0.6)} L${f(px - ux * h + uy * h * 0.6)} ${f(py - uy * h - ux * h * 0.6)} Z" fill="${cor}" stroke="#000" stroke-width="${f(3 * s)}"/>` : "";
  const linha = `<path d="M${f(ax)} ${f(ay)} L${f(ex)} ${f(ey)}" stroke="#000" stroke-width="${f(11 * s)}" stroke-linecap="round" opacity="0.55"/><path d="M${f(ax)} ${f(ay)} L${f(ex)} ${f(ey)}" stroke="${cor}" stroke-width="${f(5.5 * s)}" stroke-linecap="round"/>`;
  const texto = `<text x="${f(lx)}" y="${f(ly)}" font-family="Inter" font-weight="800" font-size="${f(fs)}" text-anchor="middle" fill="${cor}" stroke="#000" stroke-width="${f(11 * s)}" stroke-linejoin="round" paint-order="stroke" opacity="${f(clamp(k * 3))}">${txt}</text>`;
  return `<g>${linha}${ponta}${texto}</g>`;
}

// ------------------------------------------------------------------------------------------------ chip por dentro
/**
 * O chip do cartão de perto: os contatos dourados (k 0…1) ficam transparentes e mostram o microcircuito de silício
 * embaixo, com as trilhas acendendo — um pequeno computador, sem nenhuma parte magnética.
 */
export function chipMacro(t: number, abre: number): string {
  const fundo = `<rect x="-3000" y="-3000" width="6000" height="6000" fill="#1f5f8f"/><rect x="-3000" y="-3000" width="6000" height="6000" fill="url(#rLuz)"/>`;
  const die = `<rect x="-260" y="-260" width="520" height="520" rx="10" fill="#22262b" stroke="#0c0e10" stroke-width="8"/>` +
    range(12).map((i) => `<path d="M-230 ${-220 + i * 40} H${-60 + (i % 3) * 90} V${-200 + ((i * 7) % 11) * 38} H230" stroke="#3fd0ff" stroke-width="5" fill="none" opacity="${f(0.25 + 0.75 * clamp(abre * 2 - 1 + Math.sin(t * 6 + i) * 0.3))}"/>`).join("") +
    range(9).map((i) => `<rect x="${-200 + (i % 3) * 150}" y="${-200 + Math.floor(i / 3) * 150}" width="90" height="90" rx="6" fill="#2f353b" stroke="#6ad8ff" stroke-width="3" opacity="0.9"/>`).join("");
  const pads = `<g opacity="${f(1 - 0.8 * ease(clamp(abre)))}"><rect x="-430" y="-340" width="860" height="680" rx="70" fill="#d9b44a"/>` +
    `<path d="M-430 -110 H430 M-430 110 H430 M-140 -340 V340 M140 -340 V340" stroke="#a7852a" stroke-width="18"/><rect x="-430" y="-340" width="860" height="680" rx="70" fill="url(#rLuz)"/></g>`;
  const fios = range(8).map((i) => { const a = (i / 8) * 6.283, x = Math.cos(a) * 260, y = Math.sin(a) * 260; return `<path d="M${f(x)} ${f(y)} Q${f(x * 1.3)} ${f(y * 1.1)} ${f(x * 1.55)} ${f(y * 1.25)}" stroke="#e8c56a" stroke-width="5" fill="none" opacity="${f(ease(clamp(abre)))}"/>`; }).join("");
  return fundo + die + fios + pads;
}
