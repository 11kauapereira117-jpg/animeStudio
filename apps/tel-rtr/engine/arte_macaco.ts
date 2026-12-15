/**
 * Arte do "Se você quiser levantar um carro sozinho" (macaco hidráulico), no padrão do canal:
 * rua de bairro de dia (lado), carro hatch velho, cano + tijolo (alavanca), macaco hidráulico em corte
 * (óleo laranja brilhando dentro do vidro, pistões de aço, bolinha da válvula), escalada (caminhão, avião, lava-jato).
 * Mundo: chão da rua em y = PISO_M (pés e pneus), x cresce para a direita.
 */
import { readFileSync } from "node:fs";
import { clamp, ease, f, lerp } from "./arte_caixa";

export const PISO_M = 250;
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const INK = "#1f1b22";

export const DEFS_MACACO = `<defs>
  <linearGradient id="mVolume" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.38"/><stop offset="0.3" stop-color="#fff" stop-opacity="0.05"/><stop offset="0.62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.32"/></linearGradient>
  <linearGradient id="mVidro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9eef8"/><stop offset="0.55" stop-color="#8fb9d2"/><stop offset="1" stop-color="#5f8fae"/></linearGradient>
  <linearGradient id="mCeu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fa8e8"/><stop offset="1" stop-color="#bfe0f6"/></linearGradient>
  <linearGradient id="mAsfalto" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6066"/><stop offset="1" stop-color="#3f4247"/></linearGradient>
  <linearGradient id="mOleo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e07000"/><stop offset="0.45" stop-color="#ffb02e"/><stop offset="1" stop-color="#d86400"/></linearGradient>
  <linearGradient id="mAco" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d868e"/><stop offset="0.35" stop-color="#eef2f5"/><stop offset="0.6" stop-color="#b9c1c8"/><stop offset="1" stop-color="#6d757c"/></linearGradient>
  <linearGradient id="mVidro" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfe9f5" stop-opacity="0.55"/><stop offset="0.2" stop-color="#ffffff" stop-opacity="0.35"/><stop offset="1" stop-color="#a9cfe0" stop-opacity="0.5"/></linearGradient>
  <linearGradient id="mCarro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2574a"/><stop offset="1" stop-color="#b53a2f"/></linearGradient>
  <linearGradient id="mAmarelo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d99a00"/><stop offset="0.4" stop-color="#ffd23a"/><stop offset="1" stop-color="#c78800"/></linearGradient>
  <radialGradient id="mBrilho"><stop offset="0" stop-color="#fff3b0" stop-opacity="0.9"/><stop offset="1" stop-color="#ffb02e" stop-opacity="0"/></radialGradient>
  <linearGradient id="mFundo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4efe6"/><stop offset="1" stop-color="#ddd3c3"/></linearGradient>
</defs>`;

/** Rua de bairro brasileiro, de dia, vista de lado. */
let FUNDO_REAL: string | null = null;
/** Fundo realista (foto da rua em 3D) no lugar do cenário desenhado: FUNDO_REAL=arquivo.jpg */
function fundoReal(): string | null {
  if (!process.env.FUNDO_REAL) return null;
  if (FUNDO_REAL === null) FUNDO_REAL = "data:image/jpeg;base64," + readFileSync(process.env.FUNDO_REAL).toString("base64");
  const L = +(process.env.FUNDO_L ?? 7000), A = L * 16 / 9, fy = +(process.env.FUNDO_Y ?? 0.72);
  return `<image href="${FUNDO_REAL}" x="${-L / 2}" y="${f(PISO_M - fy * A)}" width="${L}" height="${f(A)}" preserveAspectRatio="none"/>`;
}

export function rua(t: number): string {
  if (process.env.FUNDO_DIR) return ""; // a rua de verdade vem por trás (story/macaco.ts)
  const real = fundoReal();
  if (real) return real;
  const ceu = `<rect x="-12000" y="-16000" width="24000" height="16000" fill="url(#mCeu)"/>` +
    range(4).map((i) => `<g transform="translate(${f(-4000 + i * 2600 + ((t * 25) % 300))} ${-3300 + rnd(i, 1) * 500})" fill="#fff" opacity="0.9"><ellipse cx="0" cy="0" rx="380" ry="120"/><ellipse cx="200" cy="-70" rx="260" ry="130"/><ellipse cx="-220" cy="-40" rx="220" ry="100"/></g>`).join("");
  const cores = ["#f3c98b", "#9fd3c7", "#f2a6a0", "#c7d98f", "#f7e3a3", "#b8c9f0", "#f0b58a"];
  const casas = range(16).map((i) => {
    const x = -11000 + i * 1500, h = 1500 + rnd(i, 2) * 500, c = cores[i % cores.length];
    const jan = range(2).map((j) => `<rect x="${f(x + 220 + j * 640)}" y="${f(-h + 380)}" width="360" height="320" fill="#6f8fa6" stroke="#fff" stroke-width="22"/><path d="M${f(x + 400 + j * 640)} ${f(-h + 380)} V${f(-h + 700)}" stroke="#fff" stroke-width="14"/>`).join("");
    const porta = i % 2 ? `<rect x="${f(x + 560)}" y="-1050" width="300" height="1050" fill="#8a5a3c"/>` : `<rect x="${f(x + 120)}" y="-1000" width="1200" height="1000" fill="#6b6f74"/>${range(12).map((k) => `<path d="M${f(x + 120)} ${-1000 + k * 84} H${f(x + 1320)}" stroke="#5a5e63" stroke-width="10"/>`).join("")}`;
    return `<g><rect x="${f(x)}" y="${f(-h)}" width="1440" height="${f(h)}" fill="${c}"/><rect x="${f(x - 30)}" y="${f(-h - 60)}" width="1500" height="70" fill="#d9d2c4"/>${jan}${porta}</g>`;
  }).join("");
  const muro = `<rect x="-12000" y="-300" width="24000" height="300" fill="#e8e0d0"/>`;
  const placa = `<g transform="translate(1250 -1500)"><rect x="-380" y="-130" width="760" height="260" rx="20" fill="#ff7a1a" stroke="#fff" stroke-width="16"/><text x="0" y="40" font-family="Inter" font-weight="900" font-size="120" fill="#fff" text-anchor="middle">EXPLICA AÍ!</text><text x="0" y="110" font-family="Inter" font-weight="800" font-size="44" fill="#fff" text-anchor="middle" opacity="0.9">BORRACHARIA</text></g>`;
  const poste = (x: number) => `<g><rect x="${x - 40}" y="-3300" width="80" height="3300" fill="#a5a5a0"/><rect x="${x - 300}" y="-3150" width="600" height="40" fill="#8f8f8a"/></g>`;
  const fios = `<path d="M-12000 -3000 Q-2500 -2700 ${-1200} -3100 T4000 -3000 T8000 -2950" stroke="#2a2a2a" stroke-width="10" fill="none"/><path d="M-12000 -2900 Q-2500 -2600 -1200 -3000 T4000 -2900" stroke="#2a2a2a" stroke-width="8" fill="none"/>`;
  const arvore = (x: number) => `<g><rect x="${x - 50}" y="-1100" width="100" height="1100" fill="#7a5236"/>${range(6).map((k) => `<circle cx="${f(x - 300 + rnd(k, 7) * 600)}" cy="${f(-1300 - rnd(k, 8) * 600)}" r="${f(300 + rnd(k, 9) * 160)}" fill="${k % 2 ? "#5d9b4e" : "#4f8a42"}"/>`).join("")}</g>`;
  const calcada = `<rect x="-12000" y="0" width="24000" height="${PISO_M - 120}" fill="#cfc8bb"/><rect x="-12000" y="${PISO_M - 140}" width="24000" height="40" fill="#b1aa9d"/>`;
  const asfalto = `<rect x="-12000" y="${PISO_M - 100}" width="24000" height="9000" fill="url(#mAsfalto)"/>` +
    range(20).map((i) => `<rect x="${-11800 + i * 1300}" y="${PISO_M + 900}" width="600" height="40" fill="#e9e3c9" opacity="0.8"/>`).join("");
  return `${ceu}${fios}${casas}${placa}${poste(-2600)}${poste(3600)}${arvore(-3600)}${arvore(2700)}${muro}${calcada}${asfalto}`;
}

/** Pneu: r = raio; murcho 0..1 achata a base. */
export function pneu(x: number, y: number, r: number, murcho = 0, girar = 0): string {
  const ach = r * 0.28 * murcho;
  const borr = murcho > 0
    ? `<path d="M${f(x - r)} ${f(y)} A${r} ${r} 0 0 1 ${f(x + r)} ${f(y)} L${f(x + r + ach * 0.6)} ${f(y + r - ach)} Q${f(x)} ${f(y + r + ach * 0.15)} ${f(x - r - ach * 0.6)} ${f(y + r - ach)} Z" fill="#26272b" stroke="${INK}" stroke-width="8"/>`
    : `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#26272b" stroke="${INK}" stroke-width="8"/>`;
  const cy = y - ach * 0.3;
  return `<g>${borr}<circle cx="${f(x)}" cy="${f(cy)}" r="${f(r * 0.58)}" fill="#b9c0c6" stroke="${INK}" stroke-width="6"/>
    <g transform="rotate(${f(girar)} ${f(x)} ${f(cy)})">${range(5).map((i) => `<circle cx="${f(x + r * 0.3 * Math.cos(i * 1.2566))}" cy="${f(cy + r * 0.3 * Math.sin(i * 1.2566))}" r="${f(r * 0.06)}" fill="#6d757c"/>`).join("")}</g>
    <circle cx="${f(x)}" cy="${f(cy)}" r="${f(r * 0.13)}" fill="#6d757c"/></g>`;
}

export interface CarroOpt { ergue?: number; murcho?: number; semRodaTras?: boolean; tremor?: number; cor?: string }
/** Hatch velho de lado (frente para a esquerda), comprimento 3300; rodas no chão PISO_M. `ergue` gira em torno da roda da frente (traseira sobe, em unidades). */
export function carro(cx: number, o: CarroOpt = {}): string {
  const r = 230, yR = PISO_M - r, xF = cx - 1080, xT = cx + 1020, L = xT - xF;
  const ang = -Math.atan2(o.ergue ?? 0, L) * 180 / Math.PI, tr = o.tremor ?? 0;
  const casca = `M${cx - 1650} ${yR + 40} V${yR - 280} Q${cx - 1640} ${yR - 420} ${cx - 1380} ${yR - 450} L${cx - 700} ${yR - 500} L${cx - 380} ${yR - 860} Q${cx - 320} ${yR - 920} ${cx - 200} ${yR - 920} L${cx + 1180} ${yR - 920} Q${cx + 1300} ${yR - 920} ${cx + 1360} ${yR - 820} L${cx + 1620} ${yR - 380} Q${cx + 1660} ${yR - 300} ${cx + 1650} ${yR - 200} V${yR + 40} Z`;
  const body = `<g stroke="${INK}" stroke-width="9" stroke-linejoin="round">
    <path d="${casca}" fill="${o.cor ?? "url(#mCarro)"}"/>
    <path d="${casca}" fill="url(#mVolume)" stroke="none"/>
    <path d="M${cx - 1600} ${yR - 300} L${cx + 1630} ${yR - 300}" stroke="#fff" stroke-width="10" opacity="0.28"/>
    <path d="M${cx - 1600} ${yR - 120} L${cx + 1640} ${yR - 120}" stroke="#000" stroke-width="7" opacity="0.18"/>
    <path d="M${cx - 620} ${yR - 520} L${cx - 330} ${yR - 840} H${cx + 380} V${yR - 520} Z" fill="url(#mVidro)"/>
    <path d="M${cx + 440} ${yR - 520} V${yR - 840} H${cx + 1150} L${cx + 1360} ${yR - 540} Z" fill="url(#mVidro)"/>
    <path d="M${cx + 600} ${yR - 830} L${cx + 470} ${yR - 530} M${cx + 760} ${yR - 830} L${cx + 650} ${yR - 530} M${cx + 80} ${yR - 830} L${cx - 60} ${yR - 530}" stroke="#fff" stroke-width="26" opacity="0.35"/>
    <path d="M${cx - 300} ${yR - 820} L${cx - 120} ${yR - 820} L${cx - 420} ${yR - 560}" fill="none" stroke="#fff" stroke-width="10" opacity="0.6"/>
    <path d="M${cx - 640} ${yR - 500} V${yR + 20} M${cx + 410} ${yR - 500} V${yR + 20}" fill="none" stroke-width="6"/>
    <rect x="${cx - 1680}" y="${yR - 40}" width="260" height="110" rx="20" fill="#3a3d42"/><rect x="${cx + 1460}" y="${yR - 40}" width="230" height="110" rx="20" fill="#3a3d42"/>
    <rect x="${cx - 1650}" y="${yR - 330}" width="150" height="90" rx="14" fill="#ffe9a8"/><rect x="${cx + 1540}" y="${yR - 380}" width="110" height="140" rx="12" fill="#e2392d"/>
    <rect x="${cx - 260}" y="${yR - 420}" width="120" height="26" rx="10" fill="#3a3d42"/><rect x="${cx + 770}" y="${yR - 420}" width="120" height="26" rx="10" fill="#3a3d42"/>
  </g>
  <path d="M${xF - 300} ${yR - 10} A300 300 0 0 1 ${xF + 300} ${yR - 10} M${xT - 300} ${yR - 10} A300 300 0 0 1 ${xT + 300} ${yR - 10}" fill="#222" stroke="${INK}" stroke-width="9"/>`;
  const rodaF = pneu(xF, yR, r);
  const rodaT = o.semRodaTras ? "" : pneu(xT, yR - (o.ergue ?? 0) * 0, r, o.murcho ?? 0);
  // a traseira sobe girando em torno do contato da roda da frente; a roda de trás vai junto
  return `<g transform="translate(${f(tr)} 0) rotate(${f(ang)} ${f(xF)} ${f(PISO_M)})">${body}${rodaF}${rodaT}</g>`;
}

/** Estepe deitado/ em pé; murcho 0..1. */
export const estepe = (x: number, y: number, s: number, murcho: number) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">${pneu(0, -230, 230, murcho)}</g>`;

export const tijolos = (x: number, y: number, n: number) => Array.from({ length: n }, (_, i) => tijolo(x, y - i * 130)).join("");
export const tijolo = (x: number, y: number) => `<g stroke="${INK}" stroke-width="7"><rect x="${x - 110}" y="${y - 130}" width="220" height="130" fill="#c2552f"/><path d="M${x - 110} ${y - 65} H${x + 110} M${x} ${y - 130} V${y - 65} M${x - 55} ${y - 65} V${y}" stroke="#8a3a1f" stroke-width="5"/></g>`;

/** Cano: de (x0,y0) a (x1,y1). */
export const cano = (x0: number, y0: number, x1: number, y1: number, esp = 46) =>
  `<path d="M${f(x0)} ${f(y0)} L${f(x1)} ${f(y1)}" stroke="${INK}" stroke-width="${esp + 16}" stroke-linecap="round"/><path d="M${f(x0)} ${f(y0)} L${f(x1)} ${f(y1)}" stroke="#9aa3ab" stroke-width="${esp}" stroke-linecap="round"/><path d="M${f(x0)} ${f(y0 - esp * 0.22)} L${f(x1)} ${f(y1 - esp * 0.22)}" stroke="#e6ebef" stroke-width="${esp * 0.25}" stroke-linecap="round"/>`;

/** Seta de força (grossa), apontando no ângulo ang (graus, 0 = direita); comprimento len. */
export function setaForca(x: number, y: number, ang: number, len: number, k: number, cor = "#ff3b30", larg = 40): string {
  if (k <= 0) return "";
  const l = len * ease(k), c = Math.cos(ang * Math.PI / 180), s = Math.sin(ang * Math.PI / 180);
  const x1 = x + c * l, y1 = y + s * l, hx = -c * larg * 1.6, hy = -s * larg * 1.6, px = -s * larg * 1.3, py = c * larg * 1.3;
  return `<g opacity="${f(clamp(k * 3))}"><path d="M${f(x)} ${f(y)} L${f(x1 + hx * 0.6)} ${f(y1 + hy * 0.6)}" stroke="${INK}" stroke-width="${larg + 14}" stroke-linecap="round"/><path d="M${f(x)} ${f(y)} L${f(x1 + hx * 0.6)} ${f(y1 + hy * 0.6)}" stroke="${cor}" stroke-width="${larg}" stroke-linecap="round"/>
    <path d="M${f(x1)} ${f(y1)} L${f(x1 + hx + px)} ${f(y1 + hy + py)} L${f(x1 + hx - px)} ${f(y1 + hy - py)} Z" fill="${cor}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/></g>`;
}

/** Placa de número (×20, 1 t…) */
export const placaNum = (x: number, y: number, txt: string, k: number, cor = "#ffd23a", fs = 110) => k <= 0 ? "" :
  `<g transform="translate(${f(x)} ${f(y)}) scale(${f(0.6 + 0.4 * ease(clamp(k * 1.5)) + 0.08 * Math.sin(clamp(k) * Math.PI))})" opacity="${f(clamp(k * 3))}"><text x="0" y="0" font-family="Inter" font-weight="900" font-size="${fs}" text-anchor="middle" fill="${cor}" stroke="${INK}" stroke-width="${fs * 0.16}" stroke-linejoin="round" paint-order="stroke">${txt}</text></g>`;

export interface CorteOpt {
  /** 0..1 descida do pistão fino (curso inteiro = 360 un.) */ desce?: number;
  /** subida do pistão largo, em un. */ sobe?: number;
  /** 0..1: brilho da pressão espalhando pelo óleo */ pressao?: number;
  /** 0..1 mostra as setas iguais nas paredes */ setas?: number;
  /** 0..1 mostra o cabo da bomba (alavanca) */ cabo?: number;
  /** ângulo do cabo (graus; 0 = horizontal) */ caboAng?: number;
  /** 0..1 mostra válvula + reservatório */ valvula?: number;
  /** bolinha aberta 0..1 */ abre?: number;
  /** fluxo de óleo pelo canal: -1..1 */ fluxo?: number;
  /** 0..1 carga (o carro) em cima */ carga?: number;
  /** desenho pendurado na ponta do cabo */ saco?: string;
  /** sem chão de estúdio (a rua em corte vem por fora) */ semChao?: boolean;
  /** destaque (amarelo) no fino / largo */ dFino?: number; dLargo?: number;
}
/** O macaco hidráulico em corte, centro na origem. Fino em x=-420 (largura interna 80), largo em x=260 (largura 360 → área ×20). */
export function macacoCorte(t: number, o: CorteOpt = {}): string {
  const desce = (o.desce ?? 0) * 360, sobe = o.sobe ?? 0;
  const xf = -420, wf = 80, xl = 260, wl = 360, base = 520, topoF = -520, topoL = -260;
  const yPf = topoF + 140 + desce, yPl = topoL + 60 - sobe; // faces de baixo dos pistões (topo do óleo)
  const pr = o.pressao ?? 0, glow = pr > 0 ? `<g opacity="${f(0.55 * pr * (0.85 + 0.15 * Math.sin(t * 9)))}">` : "";
  const oleo = `<g>
    <rect x="${xf - wf / 2}" y="${f(yPf)}" width="${wf}" height="${f(base - yPf)}" fill="url(#mOleo)"/>
    <rect x="${xl - wl / 2}" y="${f(yPl)}" width="${wl}" height="${f(base - yPl)}" fill="url(#mOleo)"/>
    <rect x="${xf - wf / 2}" y="${base - 10}" width="${xl - xf + wl / 2 - (-wf / 2)}" height="90" fill="url(#mOleo)"/>
    ${range(26).map((i) => { const px = lerp(xf - 30, xl + 150, rnd(i, 3)), py = lerp(-200, base + 60, rnd(i, 4)) + Math.sin(t * 2 + i) * 12 + (o.fluxo ?? 0) * 0; const dentro = (Math.abs(px - xf) < wf / 2 - 8 && py > yPf + 10) || (Math.abs(px - xl) < wl / 2 - 8 && py > yPl + 10) || py > base; return dentro ? `<circle cx="${f(px + (o.fluxo ?? 0) * ((t * 260 + i * 37) % 120))}" cy="${f(py)}" r="${f(5 + rnd(i, 5) * 6)}" fill="#fff3c0" opacity="0.6"/>` : ""; }).join("")}
  </g>`;
  const brilho = pr > 0 ? `${glow}<rect x="${xf - wf / 2}" y="${f(yPf)}" width="${wf}" height="${f(base - yPf)}" fill="#fff6a0"/><rect x="${xl - wl / 2}" y="${f(yPl)}" width="${wl}" height="${f(base - yPl)}" fill="#fff6a0"/><rect x="${xf - wf / 2}" y="${base - 10}" width="${xl - xf + wl / 2 + wf / 2}" height="90" fill="#fff6a0"/></g>` : "";
  const vidro = `<g stroke="${INK}" stroke-width="10" fill="url(#mVidro)">
    <path d="M${xf - wf / 2 - 26} ${topoF} V${base + 106} H${xl + wl / 2 + 30} V${topoL} H${xl + wl / 2} V${base + 80} H${xf - wf / 2} V${topoF} Z"/>
    <path d="M${xl - wl / 2 - 30} ${topoL} V${base - 10} H${xf + wf / 2} V${topoF} H${xf + wf / 2 + 26} V${base - 36} H${xl - wl / 2} V${topoL} Z"/>
  </g>`;
  // pistões
  const pf = `<g stroke="${INK}" stroke-width="8"><rect x="${xf - wf / 2}" y="${f(yPf - 70)}" width="${wf}" height="70" fill="url(#mAco)"/><rect x="${xf - 14}" y="${f(yPf - 360)}" width="28" height="292" fill="url(#mAco)"/></g>`;
  const pl = `<g stroke="${INK}" stroke-width="8"><rect x="${xl - wl / 2}" y="${f(yPl - 160)}" width="${wl}" height="160" fill="url(#mAco)"/><path d="M${xl - wl / 2} ${f(yPl - 110)} H${xl + wl / 2} M${xl - wl / 2} ${f(yPl - 50)} H${xl + wl / 2}" stroke="#454b51" stroke-width="6"/>
    <rect x="${xl - 70}" y="${f(yPl - 560)}" width="140" height="400" fill="url(#mAco)"/><rect x="${xl - 230}" y="${f(yPl - 610)}" width="460" height="60" rx="12" fill="#5d646a"/></g>`;
  // carga: pedaço do carro (soleira + roda) em cima do pistão largo
  const ck = o.carga ?? 0;
  const carga = ck > 0 ? `<g opacity="${f(clamp(ck * 2))}" transform="translate(0 ${f(yPl - 610)})"><path d="M-260 0 H700 V-240 Q660 -380 460 -390 H-260 Z" fill="url(#mCarro)" stroke="${INK}" stroke-width="10"/><rect x="-260" y="-60" width="960" height="60" fill="#3a3d42"/>${pneu(500, -10, 190)}<text x="200" y="-190" font-family="Inter" font-weight="900" font-size="80" fill="#fff" text-anchor="middle" stroke="${INK}" stroke-width="12" paint-order="stroke">1 tonelada</text></g>` : "";
  // cabo da bomba (alavanca): pivô à esquerda do fino, empurra a haste
  const cb = o.cabo ?? 0, ca = o.caboAng ?? 0;
  const pivX = xf + 100, pivY = yPf - 360;
  const cabo = cb > 0 ? `<g opacity="${f(clamp(cb * 2))}"><rect x="${pivX - 20}" y="${f(pivY)}" width="40" height="${f(base + 100 - pivY)}" fill="#5d646a" stroke="${INK}" stroke-width="8"/>
    <g transform="rotate(${f(-ca)} ${pivX} ${f(pivY)})"><rect x="${pivX - 1000}" y="${f(pivY - 22)}" width="1040" height="44" rx="22" fill="#d8342f" stroke="${INK}" stroke-width="9"/><rect x="${pivX - 1010}" y="${f(pivY - 34)}" width="200" height="68" rx="30" fill="#2a2d31" stroke="${INK}" stroke-width="8"/>${o.saco ? `<g transform="translate(${pivX - 900} ${f(pivY + 20)})">${o.saco}</g>` : ""}</g>
    <circle cx="${pivX}" cy="${f(pivY)}" r="30" fill="#c9d0d6" stroke="${INK}" stroke-width="8"/></g>` : "";
  // válvula (bolinha) no canal + reservatório + bolinha de retorno
  const vk = o.valvula ?? 0, ab = clamp(o.abre ?? 0);
  const vx = (xf + xl) / 2 - 80, vy = base + 35;
  const valv = vk > 0 ? `<g opacity="${f(clamp(vk * 2))}"><path d="M${vx - 40} ${base - 10} L${vx - 8} ${vy} L${vx - 40} ${base + 80}" fill="#5d646a" stroke="${INK}" stroke-width="7"/>
    <circle cx="${f(vx + 30 * ab)}" cy="${vy}" r="34" fill="url(#mAco)" stroke="${INK}" stroke-width="7"/><path d="M${f(vx + 64 + 30 * ab)} ${vy} q20 -25 40 0 t40 0 t40 0" stroke="#8a9095" stroke-width="8" fill="none"/></g>` : "";
  const res = vk > 0 ? `<g opacity="${f(clamp(vk * 2))}"><rect x="${xf - 330}" y="140" width="170" height="380" fill="url(#mVidro)" stroke="${INK}" stroke-width="9"/><rect x="${xf - 322}" y="${f(260 + 40 * (o.desce ?? 0))}" width="154" height="${f(252 - 40 * (o.desce ?? 0))}" fill="url(#mOleo)"/><text x="${xf - 245}" y="110" font-family="Inter" font-weight="800" font-size="44" text-anchor="middle" fill="${INK}">reserva</text></g>` : "";
  const dest = (x: number, y: number, w: number, h: number, k?: number) => (k ?? 0) > 0 ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="none" stroke="#ffe14a" stroke-width="16" opacity="${f(clamp((k ?? 0) * 2) * (0.7 + 0.3 * Math.sin(t * 8)))}"/>` : "";
  // setas da pressão: iguais em todas as paredes
  const sk = o.setas ?? 0;
  const setas = sk > 0 ? [
    ...range(3).map((i) => setaForca(xf - wf / 2 + 6, yPf + 60 + i * 120, 180, 90, sk, "#ff6a1f", 22)),
    ...range(3).map((i) => setaForca(xl - wl / 2 + 6, yPl + 80 + i * 150, 180, 90, sk, "#ff6a1f", 22)),
    ...range(3).map((i) => setaForca(xl + wl / 2 - 6, yPl + 80 + i * 150, 0, 90, sk, "#ff6a1f", 22)),
    setaForca(xf, yPf + 4, -90, 100, sk, "#ff6a1f", 22), ...range(3).map((i) => setaForca(xl - 120 + i * 120, yPl + 4, -90, 100, sk, "#ff6a1f", 22)),
  ].join("") : "";
  const chao = `<rect x="-2000" y="${base + 106}" width="4000" height="900" fill="#cbbfac"/><rect x="-2000" y="${base + 106}" width="4000" height="16" fill="#a89b86"/>`;
  return `${o.semChao ? "" : chao}${res}${oleo}${brilho}${vidro}${valv}${pf}${pl}${carga}${cabo}${dest(xf - wf / 2 - 40, yPf - 90, wf + 80, base - yPf + 140, o.dFino)}${dest(xl - wl / 2 - 40, yPl - 180, wl + 80, base - yPl + 230, o.dLargo)}${setas}`;
}

/** Vista de cima das áreas: 1 círculo fino × 20 círculos dentro do largo. */
export function areas(x: number, y: number, k: number, n: number): string {
  if (k <= 0) return "";
  const rf = 40, R = 180;
  const pos: [number, number][] = [];
  for (let i = 0; pos.length < 20 && i < 400; i++) { const a = i * 2.39996, rr = 22 * Math.sqrt(i + 0.5) * 1.62; if (rr < R - rf + 4) pos.push([rr * Math.cos(a), rr * Math.sin(a)]); }
  return `<g opacity="${f(clamp(k * 2))}"><circle cx="${x - 300}" cy="${y}" r="${rf}" fill="#ffb02e" stroke="${INK}" stroke-width="8"/>
    <circle cx="${x + 120}" cy="${y}" r="${R + 10}" fill="#fbe3b5" stroke="${INK}" stroke-width="9"/>
    ${pos.slice(0, Math.round(20 * clamp(n))).map(([dx, dy]) => `<circle cx="${f(x + 120 + dx)}" cy="${f(y + dy)}" r="${rf - 4}" fill="#ffb02e" stroke="${INK}" stroke-width="5"/>`).join("")}</g>`;
}

/** Saco de arroz 5 kg. */
export const sacoArroz = (x: number, y: number, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})" stroke="${INK}" stroke-width="8" stroke-linejoin="round"><path d="M-130 0 L-150 -330 Q-150 -380 -100 -385 H100 Q150 -380 150 -330 L130 0 Z" fill="#f6f1e4"/><rect x="-110" y="-280" width="220" height="140" rx="16" fill="#2f8f4e" stroke-width="5"/><text x="0" y="-195" font-family="Inter" font-weight="900" font-size="60" fill="#fff" text-anchor="middle" stroke="none">ARROZ</text><text x="0" y="-60" font-family="Inter" font-weight="900" font-size="64" fill="${INK}" text-anchor="middle" stroke="none">5 kg</text></g>`;

/** Régua vertical com marcas e rótulo. */
export const regua = (x: number, y0: number, y1: number, txt: string, k: number, cor = "#ffe14a") => k <= 0 ? "" :
  `<g opacity="${f(clamp(k * 2))}"><path d="M${x} ${f(y0)} V${f(lerp(y0, y1, ease(k)))}" stroke="${INK}" stroke-width="22"/><path d="M${x} ${f(y0)} V${f(lerp(y0, y1, ease(k)))}" stroke="${cor}" stroke-width="10"/><path d="M${x - 30} ${f(y0)} H${x + 30} M${x - 30} ${f(lerp(y0, y1, ease(k)))} H${x + 30}" stroke="${INK}" stroke-width="10"/>
  <text x="${x + 50}" y="${f((y0 + lerp(y0, y1, ease(k))) / 2 + 20)}" font-family="Inter" font-weight="900" font-size="70" fill="${cor}" stroke="${INK}" stroke-width="12" paint-order="stroke">${txt}</text></g>`;

/** Macaco-garrafa amarelo de verdade (vista de lado), base no chão em (x, PISO_M); sobe = extensão do pistão. */
export function macacoGarrafa(x: number, sobe: number, caboAng: number, marca = true): string {
  const y = PISO_M;
  return `<g stroke="${INK}" stroke-width="8" stroke-linejoin="round">
    <rect x="${x - 170}" y="${y - 50}" width="340" height="50" rx="10" fill="#c78800"/>
    <path d="M${x - 120} ${y - 50} V${y - 380} Q${x - 120} ${y - 420} ${x - 80} ${y - 420} H${x + 80} Q${x + 120} ${y - 420} ${x + 120} ${y - 380} V${y - 50} Z" fill="url(#mAmarelo)"/>
    ${marca ? `<text x="${x}" y="${y - 220}" font-family="Inter" font-weight="900" font-size="40" fill="${INK}" text-anchor="middle" stroke="none">EXPLICA</text><text x="${x}" y="${y - 175}" font-family="Inter" font-weight="900" font-size="40" fill="${INK}" text-anchor="middle" stroke="none">AÍ! 2T</text>` : ""}
    <rect x="${x - 50}" y="${f(y - 420 - sobe)}" width="100" height="${f(sobe + 10)}" fill="url(#mAco)"/><rect x="${x - 75}" y="${f(y - 450 - sobe)}" width="150" height="40" rx="8" fill="#5d646a"/>
    <rect x="${x + 120}" y="${y - 160}" width="60" height="70" fill="#5d646a"/>
    <g transform="rotate(${f(caboAng)} ${x + 180} ${y - 125})"><rect x="${x + 170}" y="${y - 145}" width="560" height="40" rx="20" fill="#2a2d31"/></g>
  </g>`;
}

/** Escalada: caminhão, avião e elevador do lava-jato (silhuetas chapadas), cada um com um pistão hidráulico. */
export function caminhao(x: number, ergue: number): string {
  return `<g stroke="${INK}" stroke-width="10" stroke-linejoin="round" transform="translate(${x} 0)">
    <rect x="-1500" y="${f(PISO_M - 1700 - ergue)}" width="2100" height="1150" fill="#3a7bd5"/><path d="M600 ${f(PISO_M - 1300 - ergue)} H1100 L1400 ${f(PISO_M - 900 - ergue)} V${f(PISO_M - 500 - ergue)} H600 Z" fill="#f2c230"/>
    <rect x="${-200}" y="${f(PISO_M - 550 - ergue)}" width="120" height="${f(300 + ergue)}" fill="url(#mAco)"/>
    ${pneu(-1100, PISO_M - 300 - ergue * 0.5, 300)}${pneu(-450, PISO_M - 300, 300)}${pneu(1000, PISO_M - 300, 300)}</g>`;
}
export function aviao(x: number, ergue: number): string {
  return `<g stroke="${INK}" stroke-width="10" stroke-linejoin="round" transform="translate(${x} ${f(-ergue)})">
    <path d="M-2400 -900 Q-2600 -1200 -2200 -1300 H1600 L2300 -2100 H2600 L2300 -1250 Q2400 -900 2100 -900 Z" fill="#eef2f5"/>
    <path d="M-600 -1050 L600 -1050 L200 -600 H-300 Z" fill="#c9d0d6"/>${range(10).map((i) => `<circle cx="${-1800 + i * 330}" cy="-1150" r="45" fill="#5d8fb0"/>`).join("")}
    <rect x="-80" y="-600" width="160" height="${f(600 + PISO_M - 30 + ergue - 300)}" fill="url(#mAco)"/></g>`;
}
export function elevador(x: number, ergue: number): string {
  return `<g stroke="${INK}" stroke-width="9" transform="translate(${x} 0)">
    <rect x="-1900" y="${PISO_M - 30}" width="3800" height="30" fill="#5d646a"/>
    <rect x="-90" y="${f(PISO_M - 30 - ergue)}" width="180" height="${f(ergue + 10)}" fill="url(#mAco)"/>
    <rect x="-1700" y="${f(PISO_M - 90 - ergue)}" width="3400" height="60" fill="#e2392d"/>
    <g transform="translate(0 ${f(-ergue - 60)})">${carro(0, { cor: "#3a8fd5" }).replace(/translate\(0 0\)/, "")}</g>
    <g transform="translate(1300 -1500)"><rect x="-450" y="-120" width="900" height="240" rx="20" fill="#3ab0e2"/><text x="0" y="40" font-family="Inter" font-weight="900" font-size="110" fill="#fff" text-anchor="middle" stroke="none">LAVA-JATO</text></g></g>`;
}

/** Fundo liso claro para as cenas de corte (estúdio). */
export const estudio = () => `<rect x="-5000" y="-5000" width="10000" height="10000" fill="url(#mFundo)"/>`;

/** A rua em corte para os planos do mecanismo: asfalto no nível g, terra cortada embaixo, o carro em cima
 *  com a soleira apoiada no prato do pistão largo (x = 260). Mesmas unidades do macacoCorte. */
export function ruaCorte(t: number, g: number, sobe: number, murcho = 1): string {
  const terra = `<rect x="-6000" y="${g}" width="12000" height="4000" fill="#8a5a3a"/>` +
    range(5).map((i) => `<rect x="-6000" y="${g + 140 + i * 260}" width="12000" height="${120 + (i % 2) * 40}" fill="${i % 2 ? "#7a4e32" : "#9a6a46"}" opacity="0.7"/>`).join("") +
    range(40).map((i) => `<circle cx="${f(-3000 + rnd(i, 11) * 6000)}" cy="${f(g + 120 + rnd(i, 12) * 1500)}" r="${f(10 + rnd(i, 13) * 22)}" fill="#6b4329" opacity="0.6"/>`).join("") +
    `<rect x="-6000" y="${g}" width="12000" height="70" fill="#4a4d52"/><path d="M-6000 ${g + 70} H6000" stroke="${INK}" stroke-width="10"/>`;
  const mundo = `<g transform="translate(0 ${f(g - PISO_M - sobe)})">${carro(-260, { murcho })}</g>`;
  return `<g transform="translate(0 ${f(g - PISO_M)})">${rua(t).replace(/<rect x="-12000" y="${PISO_M - 100}"[^>]*>/, "")}</g>${terra}${mundo}`;
}
