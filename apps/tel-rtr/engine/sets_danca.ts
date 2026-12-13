/**
 * Cenários e objetos de "Nessa cidade, todo mundo dança" (Mundo do Teo, Short vertical 1080×1920).
 *  - `cidadeAerea(u, t)`: a cidade vista do alto, em 3D de verdade (casas-caixa projetadas em perspectiva,
 *    pintadas de trás para a frente) para o gancho: a câmera voa por cima dos telhados e desce até a praça.
 *    Desenho de TELA (1080×1920), não de cena: entra no `screen` de uma cena sem atores;
 *  - `gigantao(x, y, h, st)`: o Gigantão (o bicho do morro, original: magro e altíssimo, pelo grafite arrepiado,
 *    galhos secos na cabeça, olhos amarelos e sorriso cheio de dentes), em qualquer escala, com as 5 danças e as caras (feliz, tédio, bocejo, fome, surpresa);
 *  - `praca()`: a praça da cidade ao nível da rua (céu + morro); as casas da frente (`pracaFrente`) são
 *    desenhadas por cima do Gigantão no `under` da cena, para ele ficar ATRÁS da cidade;
 *  - `placaEscala(k, t)`: a placa "ESCALA DE DANÇA" em tela, com a linha `k` acesa.
 */
import { type TelSet, INK, ln, rect, rnd, range, thin } from "./sets";
import { TELCAM_LAYER } from "./post";
import { FLOOR } from "./sets_meianoite";
import { jamal } from "./motion";

export { FLOOR };
const f = (x: number) => +x.toFixed(1);
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const TAU = Math.PI * 2;
type Light = TelSet["lighting"];
const txt = (x: number, y: number, s: string, size: number, fill: string, extra = "") =>
  `<text x="${f(x)}" y="${f(y)}" font-family="Arial Black,Arial" font-weight="900" font-size="${f(size)}" fill="${fill}" text-anchor="middle" ${extra}>${s}</text>`;

// ------------------------------------------------------------------------------------------------
// O Gigantão
// ------------------------------------------------------------------------------------------------

export type Humor = "feliz" | "tedio" | "boceja" | "fome" | "surpresa" | "parado";
export interface GigState {
  t: number;
  /** 0 = parado; 1..4 = as danças da cidade; 5 = a quinta (a da vó); 6 = o passinho do Jamal. */
  passo?: number;
  humor?: Humor;
  /** Para onde os olhos olham (-1 esquerda … 1 direita; y: -1 cima … 1 baixo). */
  olhar?: [number, number];
  /** Inclinar para a frente (graus), para chegar perto / abaixar. */
  curva?: number;
  /** Braço direito (da tela) estendido para baixo/frente, oferecendo a mão (0..1). */
  mao?: number;
  /** 0..1: bocejo aberto. */
  boca?: number;
}

const PELO = "#232838", PELO2 = "#151926", PELO3 = "#3a4258", OUTL = "#07080d", RIM = "#9fb6e8";
/** Altura do rosto (fração da altura total, a partir do pé) — para enquadrar o rosto. */
export const ROSTO = 0.885;

/** Pose dos braços e do corpo de cada dança no instante t (ciclo de 1 s, como os clipes telDance*). */
function passoGig(passo: number, t: number) {
  const p = ((t % 1) + 1) % 1, S = (k = 1, d = 0) => Math.sin(TAU * (p * k + d));
  const beat = (k = 2) => Math.abs(Math.sin(Math.PI * p * k));
  switch (passo) {
    case 1: return { aE: 150 + 30 * S(), aD: 150 - 30 * S(), dE: 15, dD: 15, rot: 4 * S(), bob: 30 * (1 - beat()), dx: 0, pe: S() };
    case 2: return { aE: 55 + 25 * S(), aD: 55 - 25 * S(), dE: 95, dD: 95, rot: 6 * S(1, 0.25), bob: 20 * beat(), dx: 60 * S(), pe: S() };
    case 3: { const k = Math.floor(p * 4); return { aE: k % 2 ? 90 : 60, aD: k % 2 ? 60 : 90, dE: k % 2 ? 90 : 10, dD: k % 2 ? 10 : 90, rot: [0, 3, 0, -3][k], bob: k % 2 ? 16 : 0, dx: 0, pe: k % 2 ? 1 : -1 }; }
    case 4: return { aE: 30, aD: 30, dE: 125, dD: 125, rot: 10 * S(), bob: 20 + 20 * S(2), dx: 24 * S(), pe: 0 };
    case 6: { // o passinho do Jamal (mesma conta dos moradores: ciclo de 2 s)
      const j = jamal((((t / 2) % 1) + 1) % 1);
      return { aE: 28 - 48 * j.lado, aD: 28 + 48 * j.lado, dE: -8, dD: -8, rot: -5 * j.lado, bob: 26 * j.pulo, dx: 70 * j.lado, pe: j.lado > 0 ? j.pulo : -j.pulo };
    }
    case 5: return { aE: 172, aD: 40 + 40 * beat(4), dE: 0, dD: 110 - 30 * beat(4), rot: 8 + 5 * S(), bob: 60 + 16 * beat(), dx: 40 * S(), pe: S(2) };
    default: return { aE: 18 + 3 * Math.sin(t * 1.3), aD: 18 + 3 * Math.sin(t * 1.3 + 1), dE: 10, dD: 10, rot: 1.5 * Math.sin(t * 0.9), bob: 6 * Math.sin(t * 1.7), dx: 0, pe: 0 };
  }
}

/** Franja de pelo arrepiado em volta de um contorno (lista de pontos fechada): pontas para fora. */
function franja(pts: [number, number][], comp: number, seed: number): string {
  const n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n;
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % n];
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = mx - cx, dy = my - cy, d = Math.hypot(dx, dy) || 1;
    const L = comp * (0.6 + 0.8 * rnd(i, seed)), tw = 0.25 * (rnd(i, seed + 1) - 0.5);
    out.push(`${f(x0)} ${f(y0)}`, `${f(mx + (dx / d + tw) * L)} ${f(my + (dy / d - tw) * L)}`);
  }
  return `M${out.join(" L")} Z`;
}
const elipse = (cx: number, cy: number, rx: number, ry: number, n = 28): [number, number][] => range(n).map((i) => [cx + rx * Math.cos((i / n) * TAU), cy + ry * Math.sin((i / n) * TAU)]);

/**
 * O Gigantão (o bicho do morro): magro e altíssimo, meio corcunda, pelo grafite arrepiado, galhos secos na
 * cabeça, dois olhos amarelos de pupila fina e um sorriso de orelha a orelha cheio de dentes; braços compridos
 * até os joelhos, com garras. Pés em (x, y), altura h (px, até a ponta dos galhos). Unidade interna: 1000 = altura.
 */
export function gigantao(x: number, y: number, h: number, st: GigState): string {
  const k = h / 1000, t = st.t;
  const ps = passoGig(st.passo ?? 0, t);
  const humor = st.humor ?? "feliz";
  const curva = (st.curva ?? 0) + 6; // sempre um pouco corcunda
  const [ox, oy] = st.olhar ?? [0, 0];
  const pisca = humor !== "boceja" && (t % 4.3) < 0.1;
  const id = `g${Math.round(x)}${Math.round(y)}`;
  const defs = `<defs><linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="${PELO2}"/><stop offset="0.65" stop-color="${PELO}"/><stop offset="1" stop-color="${PELO3}"/></linearGradient>` +
    `<radialGradient id="${id}o"><stop offset="0" stop-color="#fff6a0"/><stop offset="0.55" stop-color="#ffcc2a"/><stop offset="1" stop-color="#e08a10"/></radialGradient>` +
    `<radialGradient id="${id}h"><stop offset="0" stop-color="#ffd23a" stop-opacity="0.55"/><stop offset="1" stop-color="#ffd23a" stop-opacity="0"/></radialGradient></defs>`;
  // pernas compridas (joelho para a frente), um pé sobe no ritmo
  const perna = (lado: -1 | 1, sobe: number) => {
    const hx = lado * 70, kx = lado * 95 + 30, ky = -230 - sobe * 0.6, fx = lado * 85, fy = -sobe;
    const d = `M${hx} -420 Q${f(kx + 40)} ${f(ky)} ${f(kx)} ${f(ky)} L${f(fx)} ${f(fy - 10)}`;
    return `<path d="${d}" stroke="${OUTL}" stroke-width="74" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${PELO}" stroke-width="58" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M${f(fx - 40)} ${f(fy)} L${f(fx + 70)} ${f(fy)} l18 -6 M${f(fx + 30)} ${f(fy)} l26 8 M${f(fx)} ${f(fy)} l20 10" stroke="${OUTL}" stroke-width="22" stroke-linecap="round"/>`;
  };
  // braço comprido de garras: ombro → cotovelo → mão (ângulo 0 = pendurado, 180 = para cima)
  const braco = (lado: -1 | 1, a: number, dob: number, abre: boolean) => {
    const S = [lado * 150, -700];
    const r = (a * Math.PI) / 180, rb = ((a + dob) * Math.PI) / 180;
    const E = [S[0] + lado * 300 * Math.sin(r), S[1] + 300 * Math.cos(r)];
    const Hh = [E[0] + lado * 290 * Math.sin(rb), E[1] + 290 * Math.cos(rb)];
    const d = `M${f(S[0])} ${f(S[1])} L${f(E[0])} ${f(E[1])} L${f(Hh[0])} ${f(Hh[1])}`;
    const garras = [-1, -0.33, 0.33, 1].map((i) => {
      const ang = rb + i * (abre ? 0.5 : 0.22), L = 120 + (i === 1 || i === -1 ? -20 : 0);
      const px = Hh[0] + lado * L * Math.sin(ang), py = Hh[1] + L * Math.cos(ang);
      const qx = Hh[0] + lado * L * 0.55 * Math.sin(ang + 0.15 * lado), qy = Hh[1] + L * 0.55 * Math.cos(ang + 0.15);
      return `<path d="M${f(Hh[0])} ${f(Hh[1])} Q${f(qx)} ${f(qy)} ${f(px)} ${f(py)}" stroke="${OUTL}" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M${f(Hh[0])} ${f(Hh[1])} Q${f(qx)} ${f(qy)} ${f(px)} ${f(py)}" stroke="#d8d0c0" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="0 ${f(L * 0.7)} ${f(L)}"/>`;
    }).join("");
    const pelos = range(5).map((i) => { const u = 0.15 + i * 0.16, px = S[0] + (E[0] - S[0]) * u, py = S[1] + (E[1] - S[1]) * u; return `<path d="M${f(px)} ${f(py)} l${f(-lado * 30)} ${f(28 + 10 * rnd(i, 4))}" stroke="${PELO}" stroke-width="16" stroke-linecap="round"/>`; }).join("");
    return `<path d="${d}" stroke="${OUTL}" stroke-width="64" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${PELO}" stroke-width="48" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${pelos}<circle cx="${f(Hh[0])}" cy="${f(Hh[1])}" r="36" fill="${PELO2}" stroke="${OUTL}" stroke-width="8"/>${garras}`;
  };
  const mao = st.mao ?? 0;
  const aD = mao > 0 ? ps.aD + (75 - ps.aD) * mao : ps.aD, dD = mao > 0 ? ps.dD + (-15 - ps.dD) * mao : ps.dD;
  // tronco peludo
  const tronco = elipse(0, -580, 175, 210, 30);
  const tr = `<path d="${franja(tronco, 60, 31)}" fill="url(#${id}c)" stroke="${OUTL}" stroke-width="9" stroke-linejoin="round"/>` +
    range(14).map((i) => { const xx = -120 + rnd(i, 41) * 240, yy = -720 + rnd(i, 42) * 280; return `<path d="M${f(xx)} ${f(yy)} q${f(10 - 20 * rnd(i, 43))} 30 ${f(-6 + 12 * rnd(i, 44))} 60" stroke="${PELO3}" stroke-width="6" fill="none" opacity="0.7" stroke-linecap="round"/>`; }).join("") +
    `<path d="M150 -720 Q190 -580 150 -430" stroke="${RIM}" stroke-width="10" fill="none" opacity="0.55" stroke-linecap="round"/>`;
  // cabeça: oval peludo, galhos secos, olhos e o sorriso
  const cab = elipse(0, -850, 118, 100, 22);
  const galho = (lado: -1 | 1) => {
    const d = `M${lado * 50} -930 Q${lado * 80} -1010 ${lado * 70} -1060 M${lado * 72} -1000 Q${lado * 130} -1030 ${lado * 150} -1080 M${lado * 66} -1040 Q${lado * 40} -1080 ${lado * 30} -1110 M${lado * 120} -1040 L${lado * 175} -1040`;
    return `<path d="${d}" stroke="${OUTL}" stroke-width="30" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#4a3a2e" stroke-width="16" fill="none" stroke-linecap="round"/>`;
  };
  const olho = (cx: number) => {
    const cy = -880, r = 32;
    const fecha = pisca ? 1 : humor === "tedio" ? 0.55 : humor === "boceja" ? 0.8 : humor === "fome" ? 0.25 : 0;
    const arreg = humor === "surpresa" ? 1.3 : 1;
    const pupW = humor === "surpresa" ? 3 : humor === "fome" ? 5 : 8;
    // pálpebra pesada: a metade de cima do olho, com a borda de baixo curva (pelo da cabeça)
    const rx = r * arreg + 3, ry = r * arreg * 0.82 + 3, yb = cy - ry + 2 * ry * fecha;
    const lid = fecha > 0 ? `<path d="M${f(cx - rx)} ${f(Math.min(cy, yb))} A${f(rx)} ${f(ry)} 0 0 1 ${f(cx + rx)} ${f(Math.min(cy, yb))} ${fecha > 0.5 ? `L${f(cx + rx * Math.sqrt(Math.max(0, 1 - ((yb - cy) / ry) ** 2)))} ${f(yb)}` : ""} Q${f(cx)} ${f(yb + 8)} ${f(cx - rx * (fecha > 0.5 ? Math.sqrt(Math.max(0, 1 - ((yb - cy) / ry) ** 2)) : 1))} ${f(fecha > 0.5 ? yb : Math.min(cy, yb))} Z" fill="${PELO2}" stroke="${OUTL}" stroke-width="6" stroke-linejoin="round"/>` : "";
    return `<circle cx="${cx}" cy="${cy}" r="${f(r * 2.6)}" fill="url(#${id}h)"/><ellipse cx="${cx}" cy="${cy}" rx="${f(r * arreg)}" ry="${f(r * arreg * 0.82)}" fill="url(#${id}o)" stroke="${OUTL}" stroke-width="7"/>` +
      `<ellipse cx="${f(cx + ox * 14)}" cy="${f(cy + oy * 10)}" rx="${pupW}" ry="${f(r * 0.7)}" fill="${OUTL}"/>${lid}`;
  };
  const dentes = (y0: number, y1: number, n: number, larg: number) => range(n).map((i) => {
    const xx = -larg + ((i + 0.5) * 2 * larg) / n, cur = Math.abs(xx) / larg;
    const yy0 = y0 - 22 * cur * cur;
    return `<path d="M${f(xx - (larg / n) * 0.95)} ${f(yy0)} L${f(xx)} ${f(yy0 + (y1 - y0) * (1 - 0.35 * cur))} L${f(xx + (larg / n) * 0.95)} ${f(yy0)} Z" fill="#ece4d2" stroke="${OUTL}" stroke-width="3"/>`;
  }).join("");
  const bo = humor === "boceja" ? Math.max(0.6, st.boca ?? 1) : st.boca ?? 0;
  let boca: string;
  if (bo > 0.05) {
    const ab = 40 + 150 * bo;
    boca = `<path d="M-100 -820 Q0 ${f(-820 + ab * 1.4)} 100 -820 Q0 -835 -100 -820 Z" fill="#1a0306" stroke="${OUTL}" stroke-width="7"/>` + dentes(-826, -790, 9, 96) +
      `<ellipse cx="0" cy="${f(-822 + ab * 0.42)}" rx="${f(30 + 22 * bo)}" ry="${f(10 + 16 * bo)}" fill="#7a1a2a"/>`;
  } else if (humor === "tedio") {
    boca = `<path d="M-90 -808 Q0 -800 90 -808" stroke="${OUTL}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  } else if (humor === "surpresa") {
    boca = `<ellipse cx="0" cy="-790" rx="30" ry="40" fill="#1a0306" stroke="${OUTL}" stroke-width="7"/>`;
  } else {
    // o sorriso de orelha a orelha (fome: com baba e língua comprida)
    boca = `<path d="M-112 -836 Q0 -735 112 -836 Q0 -800 -112 -836 Z" fill="#1a0306" stroke="${OUTL}" stroke-width="7"/>` + dentes(-830, -800, 13, 104) +
      (humor === "fome" ? `<path d="M40 -790 q30 60 6 130 q-14 18 -26 -4 q10 -60 -6 -110 z" fill="#9a2a3a" stroke="${OUTL}" stroke-width="6"/><path d="M-60 -786 q4 40 -2 70" stroke="#cfe4f0" stroke-width="7" opacity="0.8" stroke-linecap="round"/>` : "");
  }
  const cabeca = `<path d="${franja(cab, 34, 57)}" fill="url(#${id}c)" stroke="${OUTL}" stroke-width="8" stroke-linejoin="round"/>` + galho(-1) + galho(1) + olho(-48) + olho(48) + boca +
    `<path d="M100 -900 Q122 -850 100 -800" stroke="${RIM}" stroke-width="7" fill="none" opacity="0.5"/>`;
  const sombra = `<ellipse cx="0" cy="0" rx="260" ry="40" fill="#000" opacity="0.25"/>`;
  const peE = Math.max(0, ps.pe) * 70, peD = Math.max(0, -ps.pe) * 70;
  const corpo = `<g transform="translate(${f(ps.dx)} ${f(-ps.bob)}) rotate(${f(ps.rot + curva)} 0 -420)">` +
    braco(-1, ps.aE, ps.dE, false) + tr + `<g transform="translate(0 -885) scale(1.28) translate(0 850)">${cabeca}</g>` + braco(1, aD, dD, mao > 0.5) + `</g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${k.toFixed(4)})">${defs}${sombra}<g transform="translate(${f(ps.dx * 0.5)} 0)">${perna(-1, peE)}${perna(1, peD)}</g>${corpo}</g>`;
}

// ------------------------------------------------------------------------------------------------
// A cidade vista do alto (3D)
// ------------------------------------------------------------------------------------------------

type V3 = [number, number, number];
export interface Cam3 { x: number; y: number; z: number; pitch: number; f?: number }

const CASA_CORES = ["#f2c75a", "#7ab0dc", "#f29a8a", "#9ad8a8", "#f6e7a8", "#c8a0e0", "#f2b05a", "#a0d0e8", "#fff4e6"];
const TELHA_CORES = ["#c8584a", "#b8484a", "#d8704a", "#5a7ab8", "#4a9a6a"];

/** As casas da cidade: grade de quarteirões, com a avenida no meio (x≈0) e a praça em z∈[2380,2820]. */
export const PRACA_Z = 2600;
interface Casa { x0: number; x1: number; z0: number; z1: number; h: number; cor: string; telha: string; arvore?: boolean }
const CASAS: Casa[] = (() => {
  const out: Casa[] = [];
  const CEL = 250;
  for (let iz = -2; iz < 22; iz++) for (let ix = -6; ix <= 6; ix++) {
    const cx = ix * CEL, cz = iz * CEL;
    if (Math.abs(cx) < 200) continue; // avenida
    if (iz % 5 === 4) continue; // ruas transversais
    if (Math.abs(cz - PRACA_Z) < 330 && Math.abs(cx) < 700) continue; // praça
    const i = (iz + 10) * 31 + ix + 7;
    if (rnd(i, 11) < 0.16) { out.push({ x0: cx, x1: cx, z0: cz, z1: cz, h: 0, cor: "", telha: "", arvore: true }); continue; }
    const w = 150 + rnd(i, 12) * 60, d = 150 + rnd(i, 13) * 50;
    out.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2, h: 110 + rnd(i, 14) * 110 + (rnd(i, 15) < 0.08 ? 180 : 0),
      cor: CASA_CORES[Math.floor(rnd(i, 16) * CASA_CORES.length)], telha: TELHA_CORES[Math.floor(rnd(i, 17) * TELHA_CORES.length)] });
  }
  return out;
})();

/** Ponto do mundo → câmera (x, y para cima, z = profundidade). */
function toCam(c: Cam3, p: V3): V3 {
  const rx = p[0] - c.x, ry = p[1] - c.y, rz = p[2] - c.z;
  const s = Math.sin(c.pitch), co = Math.cos(c.pitch);
  return [rx, ry * co + rz * s, -ry * s + rz * co];
}
const NEAR = 30;
function proj(c: Cam3, q: V3): [number, number] {
  const F = c.f ?? 1000;
  return [540 + (F * q[0]) / q[2], 960 - (F * q[1]) / q[2]];
}
/** Polígono 3D → caminho em tela (recortado no plano perto da câmera). */
function poly3(c: Cam3, pts: V3[], fill: string, extra = ""): string {
  const q = pts.map((p) => toCam(c, p));
  const out: V3[] = [];
  for (let i = 0; i < q.length; i++) {
    const a = q[i], b = q[(i + 1) % q.length];
    const ina = a[2] >= NEAR, inb = b[2] >= NEAR;
    if (ina) out.push(a);
    if (ina !== inb) { const u = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, NEAR]); }
  }
  if (out.length < 3) return "";
  return `<path d="M${out.map((p) => proj(c, p).map(f).join(" ")).join(" L")} Z" fill="${fill}" ${extra}/>`;
}
const esc = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)})`;
};

/** Um morador visto de longe (bonequinho dançando), com o pé em p. */
function bonequinho(c: Cam3, p: V3, i: number, t: number): string {
  const q = toCam(c, p);
  if (q[2] < NEAR) return "";
  const [sx, sy] = proj(c, q);
  const s = (c.f ?? 1000) / q[2];
  const hh = 70 * s, bob = Math.abs(Math.sin((t + i * 0.13) * Math.PI * 2)) * 6 * s;
  const cor = CASA_CORES[i % CASA_CORES.length], up = Math.sin((t + i * 0.21) * TAU) > 0;
  const y0 = sy - bob;
  return `<g><path d="M${f(sx - 9 * s)} ${f(y0 - hh * 0.55)} L${f(sx - 22 * s)} ${f(y0 - hh * (up ? 1.0 : 0.4))} M${f(sx + 9 * s)} ${f(y0 - hh * 0.55)} L${f(sx + 22 * s)} ${f(y0 - hh * (up ? 0.4 : 1.0))}" stroke="${INK}" stroke-width="${f(5 * s)}" stroke-linecap="round"/>` +
    `<rect x="${f(sx - 10 * s)}" y="${f(y0 - hh * 0.7)}" width="${f(20 * s)}" height="${f(hh * 0.7)}" rx="${f(8 * s)}" fill="${cor}" stroke="${INK}" stroke-width="${f(2.5 * s)}"/>` +
    `<circle cx="${f(sx)}" cy="${f(y0 - hh * 0.82)}" r="${f(13 * s)}" fill="#e3b08a" stroke="${INK}" stroke-width="${f(2.5 * s)}"/></g>`;
}

/** Onde fica o Gigantão no mundo (atrás do morro, no fundo da cidade) e o tamanho dele. */
export const GIG3 = { x: 380, z: 6400, h: 2700 };

/**
 * A cidade do alto, vista pela câmera `c` (mundo: x para a direita, y para cima, z para a frente).
 * `gig`: estado do Gigantão (null = não aparece). `gigPos` muda onde ele está (para ele chegar perto no final).
 */
export function cidade3D(c: Cam3, t: number, gig: GigState | null, gigPos: { x: number; z: number; h: number } = GIG3): string {
  const ceu = `<defs><linearGradient id="dcCeu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4aa8ec"/><stop offset="0.7" stop-color="#bfe6fb"/><stop offset="1" stop-color="#f4fbff"/></linearGradient></defs><rect x="-40" y="-40" width="1160" height="2000" fill="url(#dcCeu)"/>`;
  // horizonte (onde o chão bem longe cruza a tela)
  const nuvens = range(5).map((i) => {
    const q = toCam(c, [-3000 + i * 1500, 2600 + rnd(i, 3) * 700, 9000]);
    if (q[2] < NEAR) return "";
    const [sx, sy] = proj(c, q), s = 1000 / q[2];
    return `<g opacity="0.95"><ellipse cx="${f(sx)}" cy="${f(sy)}" rx="${f(420 * s)}" ry="${f(120 * s)}" fill="#fff"/><ellipse cx="${f(sx - 160 * s)}" cy="${f(sy + 30 * s)}" rx="${f(240 * s)}" ry="${f(90 * s)}" fill="#fff"/></g>`;
  }).join("");
  const chao = poly3(c, [[-9000, 0, -3000], [9000, 0, -3000], [9000, 0, 12000], [-9000, 0, 12000]], "#7cc47a");
  // morro atrás da cidade: faixa curva de pontos
  const morroPts = (zz: number, alt: number, larg: number): V3[] => [...range(25).map((i) => { const xx = -larg + (2 * larg * i) / 24; return [xx, alt * (1 - (xx / larg) ** 2), zz] as V3; }), [larg, 0, zz], [-larg, 0, zz]];
  const morroLonge = poly3(c, morroPts(7600, 900, 5200), "#5aa86a");
  const morro = poly3(c, morroPts(6000, 620, 3600), "#4c9a5c", `stroke="${INK}" stroke-width="3"`);
  const gigSvg = gig ? (() => {
    const q = toCam(c, [gigPos.x, 0, gigPos.z]);
    if (q[2] < NEAR) return "";
    const [sx, sy] = proj(c, q);
    return gigantao(sx, sy, ((c.f ?? 1000) * gigPos.h) / q[2], gig);
  })() : "";
  const longe = gigPos.z > 5000; // atrás do morro (o morro cobre as pernas)
  const ruas = poly3(c, [[-110, 1, -3000], [110, 1, -3000], [110, 1, 12000], [-110, 1, 12000]], "#8a8a9a") +
    range(5).map((i) => { const z = 4 * 250 + i * 1250; return poly3(c, [[-2400, 1, z - 90], [2400, 1, z - 90], [2400, 1, z + 90], [-2400, 1, z + 90]], "#8a8a9a"); }).join("") +
    poly3(c, [[-640, 2, PRACA_Z - 300], [640, 2, PRACA_Z - 300], [640, 2, PRACA_Z + 300], [-640, 2, PRACA_Z + 300]], "#e8d8b8", `stroke="${INK}" stroke-width="2"`) +
    range(40).map((i) => poly3(c, [[-6 + 0, 2, -2000 + i * 300], [6, 2, -2000 + i * 300], [6, 2, -1880 + i * 300], [-6, 2, -1880 + i * 300]], "#f4f0d8")).join("");
  // fonte da praça + moradores dançando em roda
  const fonte = poly3(c, [[-90, 30, PRACA_Z - 90], [90, 30, PRACA_Z - 90], [90, 30, PRACA_Z + 90], [-90, 30, PRACA_Z + 90]], "#6ac0e0", `stroke="${INK}" stroke-width="2"`);
  const gente = range(46).map((i) => {
    const a = (i / 46) * TAU + t * 0.4 * (i % 2 ? 1 : -1), r = 180 + (i % 3) * 110;
    return { p: [Math.cos(a) * r, 0, PRACA_Z + Math.sin(a) * r * 0.9] as V3, i };
  });
  // tudo o que fica de pé no chão, de trás para a frente
  type It = { z: number; svg: () => string };
  const itens: It[] = [];
  for (const h of CASAS) {
    const zc = toCam(c, [(h.x0 + h.x1) / 2, h.h / 2, (h.z0 + h.z1) / 2])[2];
    if (zc < NEAR) continue;
    // casa raspando na câmera: some (senão vira uma lâmina enorme na borda do quadro)
    if (!h.arvore && Math.min(...[[h.x0, 0, h.z0], [h.x1, 0, h.z0], [h.x0, h.h + 70, h.z0], [h.x1, h.h + 70, h.z0]].map((p) => toCam(c, p as V3)[2])) < 260) continue;
    if (h.arvore) {
      itens.push({ z: zc, svg: () => {
        const q = toCam(c, [h.x0, 60, h.z0]); const [sx, sy] = proj(c, q); const s = 1000 / q[2];
        const tr = proj(c, toCam(c, [h.x0, 0, h.z0]));
        return `<path d="M${f(tr[0])} ${f(tr[1])} L${f(sx)} ${f(sy)}" stroke="#6a4a3a" stroke-width="${f(14 * s)}"/><circle cx="${f(sx)}" cy="${f(sy - 30 * s)}" r="${f(80 * s)}" fill="#3e9a52" stroke="${INK}" stroke-width="${f(Math.max(1, 3 * s))}"/><circle cx="${f(sx - 26 * s)}" cy="${f(sy - 52 * s)}" r="${f(40 * s)}" fill="#56b066"/>`;
      } });
      continue;
    }
    itens.push({ z: zc, svg: () => {
      const { x0, x1, z0, z1, h: hh } = h, ry = hh + 70, zm = (z0 + z1) / 2;
      const st = `stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"`;
      let s = "";
      s += poly3(c, [[x0, hh, z1], [x1, hh, z1], [x1, ry, zm], [x0, ry, zm]], esc(h.telha, 0.8), st); // água de trás
      if (c.x < x0) s += poly3(c, [[x0, 0, z0], [x0, 0, z1], [x0, hh, z1], [x0, hh, z0]], esc(h.cor, 0.78), st) + poly3(c, [[x0, hh, z0], [x0, hh, z1], [x0, ry, zm]], esc(h.cor, 0.78), st);
      if (c.x > x1) s += poly3(c, [[x1, 0, z0], [x1, 0, z1], [x1, hh, z1], [x1, hh, z0]], esc(h.cor, 0.86), st) + poly3(c, [[x1, hh, z0], [x1, hh, z1], [x1, ry, zm]], esc(h.cor, 0.86), st);
      s += poly3(c, [[x0, 0, z0], [x1, 0, z0], [x1, hh, z0], [x0, hh, z0]], h.cor, st); // frente
      // janelas e porta na frente
      const wx = (x1 - x0) / 5;
      s += poly3(c, [[x0 + wx, hh * 0.55, z0 - 1], [x0 + 2 * wx, hh * 0.55, z0 - 1], [x0 + 2 * wx, hh * 0.8, z0 - 1], [x0 + wx, hh * 0.8, z0 - 1]], "#cfe8f6", st);
      s += poly3(c, [[x1 - 2 * wx, hh * 0.55, z0 - 1], [x1 - wx, hh * 0.55, z0 - 1], [x1 - wx, hh * 0.8, z0 - 1], [x1 - 2 * wx, hh * 0.8, z0 - 1]], "#cfe8f6", st);
      s += poly3(c, [[(x0 + x1) / 2 - wx * 0.45, 0, z0 - 1], [(x0 + x1) / 2 + wx * 0.45, 0, z0 - 1], [(x0 + x1) / 2 + wx * 0.45, hh * 0.42, z0 - 1], [(x0 + x1) / 2 - wx * 0.45, hh * 0.42, z0 - 1]], "#7a4a3a", st);
      s += poly3(c, [[x0 - 8, hh, z0 - 8], [x1 + 8, hh, z0 - 8], [x1 + 8, ry, zm], [x0 - 8, ry, zm]], h.telha, st); // água da frente
      return s;
    } });
  }
  for (const g of gente) { const zc = toCam(c, g.p)[2]; if (zc >= NEAR) itens.push({ z: zc, svg: () => bonequinho(c, g.p, g.i, t) }); }
  itens.sort((a, b) => b.z - a.z);
  const nevoa = `<rect x="-40" y="-40" width="1160" height="2000" fill="#cfe9fb" opacity="0.06"/>`;
  return ceu + nuvens + chao + morroLonge + (longe ? gigSvg + morro : morro + gigSvg) + ruas + fonte + itens.map((i) => i.svg()).join("") + nevoa;
}

/** A câmera do gancho: alto e longe (u = 0) → baixinho, na entrada da praça (u = 1). */
export function camVoo(u: number): Cam3 {
  const e = ease(u), e2 = 1 - (1 - clamp(u)) ** 2.2;
  return { x: -60 + 60 * e, y: 1700 - 1520 * e2, z: -900 + 2700 * e, pitch: ((40 - 33 * e) * Math.PI) / 180 };
}

// ------------------------------------------------------------------------------------------------
// A praça ao nível da rua
// ------------------------------------------------------------------------------------------------

/** Onde ficam as coisas na praça (cena): o Gigantão de fundo e a linha das casas. */
export const PR = { gigX: 1100, gigY: 1050, gigH: 2300, casasY: 1340 };

export function praca(noite = false): TelSet {
  const X0 = -1400, X1 = 2600;
  const c = noite ? { sky0: "#0a1030", sky1: "#2a3a6a", morro: "#1e3a3a", morro2: "#284a44" } : { sky0: "#4aa8ec", sky1: "#e8f6fc", morro: "#4c9a5c", morro2: "#5aa86a" };
  const sky = `<defs><linearGradient id="prSky${noite ? "N" : "D"}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.sky0}"/><stop offset="1" stop-color="${c.sky1}"/></linearGradient></defs>` +
    rect(X0 - 800, -2400, X1 - X0 + 1600, 3800, `url(#prSky${noite ? "N" : "D"})`) +
    range(6).map((i) => `<path d="M${X0 + i * 700 + rnd(i, 7) * 200} ${-1300 + rnd(i, 8) * 500} q 80 -60 180 -12 q 80 -50 150 12 q 80 0 90 40 z" fill="#fff" opacity="${noite ? 0.15 : 0.9}"/>`).join("");
  const morro = `<path d="M${X0 - 800} ${PR.casasY} L${X0 - 800} 900 Q 300 300 1100 700 Q 1900 300 ${X1 + 800} 950 L${X1 + 800} ${PR.casasY} Z" fill="${c.morro2}"/>` +
    `<path d="M${X0 - 800} ${PR.casasY} Q 200 820 1100 900 Q 2000 820 ${X1 + 800} ${PR.casasY} Z" fill="${c.morro}" ${ln}/>`;
  const chao = rect(X0 - 400, PR.casasY, X1 - X0 + 800, 1400, noite ? "#5a5060" : "#e8d8b8") +
    range(60).map((i) => `<path d="M${X0 - 400 + i * 80} ${PR.casasY} L${X0 - 400 + i * 80 - 120} ${PR.casasY + 1400}" stroke="${noite ? "#4a4050" : "#d8c4a0"}" stroke-width="4"/>`).join("") +
    range(8).map((r) => `<path d="M${X0 - 400} ${PR.casasY + 40 + r * r * 22} H${X1 + 400}" stroke="${noite ? "#4a4050" : "#d8c4a0"}" stroke-width="4"/>`).join("");
  return {
    id: noite ? "pracaNoite" : "praca",
    background: c.sky1,
    floor: FLOOR,
    bounds: [X0, -2400, X1, 2500],
    marks: { centro: 600 },
    layers: [
      { id: "sky", z: -100, parallax: 0.2, art: sky },
      { id: "morro", z: -95, art: morro },
      { id: "chao", z: -85, art: chao },
      TELCAM_LAYER,
    ] as TelSet["layers"],
    props: [],
    lighting: (noite
      ? { lights: [{ id: "lua", type: "point", x: 600, y: -800, radius: 2000, glow: 0.2, color: "#cfd8ff" }, { id: "key", type: "directional", angle: -30, glow: 0 }], shading: { light: "key", color: "#10183a", opacity: 0.34, rim: "#9ab0ff", rimOpacity: 0.45, offset: 6 }, grade: { color: "#2a3a8a", opacity: 0.3 }, vignette: { color: "#03050f", opacity: 0.6 } }
      : { lights: [{ id: "sun", type: "point", x: 1200, y: -800, radius: 2200, glow: 0.22, color: "#fff2c0" }, { id: "key", type: "directional", angle: 35, glow: 0 }], shading: { light: "key", color: "#4a5a8a", opacity: 0.22, rim: "#fff3d6", rimOpacity: 0.5, offset: 5 }, grade: { color: "#ffe0a0", opacity: 0.07 }, vignette: { color: "#203048", opacity: 0.22 } }) as Light,
  };
}

/** As casas da frente da praça (por cima do Gigantão), com bandeirinhas de festa entre elas. */
export function pracaFrente(t: number, noite = false): string {
  const y = PR.casasY;
  const casas = range(9).map((i) => {
    const x = -1400 + i * 460 + rnd(i, 21) * 40, w = 400, hh = 420 + rnd(i, 22) * 260;
    const cor = noite ? esc(CASA_CORES[i % CASA_CORES.length], 0.5) : CASA_CORES[(i * 4) % CASA_CORES.length];
    const telha = TELHA_CORES[i % TELHA_CORES.length];
    const jan = noite ? "#f4d890" : "#cfe8f6";
    return `<g>${rect(x, y - hh, w, hh, cor, ln)}<path d="M${x - 20} ${y - hh} L${x + w / 2} ${y - hh - 150} L${x + w + 20} ${y - hh} Z" fill="${telha}" ${ln}/>` +
      `${rect(x + 50, y - hh + 80, 110, 110, jan, ln)}${rect(x + w - 160, y - hh + 80, 110, 110, jan, ln)}${rect(x + w / 2 - 60, y - 230, 120, 230, "#7a4a3a", ln)}</g>`;
  }).join("");
  const band = range(8).map((i) => {
    const x0 = -1180 + i * 460, x1 = x0 + 460, cy = y - 520;
    const flags = range(7).map((k) => {
      const u = (k + 0.5) / 7, bx = x0 + (x1 - x0) * u, by = cy + 90 * Math.sin(u * Math.PI) + 6 * Math.sin(t * 6 + k + i);
      return `<path d="M${f(bx - 22)} ${f(by)} h44 v52 l-22 -16 l-22 16 z" fill="${["#e84a3a", "#f2c230", "#3a8ad8", "#4ab06a", "#f08a3a", "#d84ab0"][(k + i) % 6]}" ${thin}/>`;
    }).join("");
    return `<path d="M${x0} ${cy} Q${(x0 + x1) / 2} ${cy + 180} ${x1} ${cy}" stroke="${INK}" stroke-width="4" fill="none"/>${flags}`;
  }).join("");
  return casas + band;
}

// ------------------------------------------------------------------------------------------------
// Camadas de tela
// ------------------------------------------------------------------------------------------------

export const ESCALA = [["6h", "PADEIROS"], ["8h", "ESCOLA"], ["MEIO-DIA", "TODO MUNDO"], ["18h", "BOMBEIROS"], ["2h", "TURNO DA NOITE"]] as const;

/** A placa de madeira "ESCALA DE DANÇA" (tela), com a linha k acesa (k pode ser fracionário: entre duas). */
export function placaEscala(k: number, entra: number): string {
  if (entra <= 0) return "";
  const s = 0.6 + 0.4 * ease(entra), y0 = 380;
  const linhas = ESCALA.map(([h, quem], i) => {
    const on = Math.abs(i - k) < 0.5;
    return `<g opacity="${on ? 1 : 0.55}">${on ? `<rect x="110" y="${y0 + 250 + i * 150 - 70}" width="860" height="110" rx="20" fill="#ffd84a"/>` : ""}` +
      `<text x="160" y="${y0 + 250 + i * 150}" font-family="Arial Black,Arial" font-weight="900" font-size="60" fill="${on ? INK : "#fff6e0"}">${h}</text>` +
      `<text x="920" y="${y0 + 250 + i * 150}" font-family="Arial Black,Arial" font-weight="900" font-size="60" fill="${on ? INK : "#fff6e0"}" text-anchor="end">${quem}</text></g>`;
  }).join("");
  return `<g transform="translate(540 960) scale(${s.toFixed(3)}) translate(-540 -960)" opacity="${clamp(entra * 3).toFixed(2)}">` +
    `<rect x="500" y="${y0 + 1000}" width="80" height="600" fill="#6a4a3a" ${ln}/>` +
    `<rect x="60" y="${y0}" width="960" height="1060" rx="30" fill="#8a5a3a" ${ln}/><rect x="90" y="${y0 + 30}" width="900" height="1000" rx="20" fill="#2e6a4a" ${ln}/>` +
    txt(540, y0 + 140, "ESCALA DE DANÇA", 82, "#ffd84a") + linhas + `</g>`;
}

/** Nota musical subindo (para os planos com música alta). */
export function notas(t: number, x: number, y: number, n = 5): string {
  return range(n).map((i) => {
    const u = ((t * 0.7 + i / n) % 1), xx = x + 120 * Math.sin(i * 2.1 + u * 4), yy = y - 500 * u;
    return `<g opacity="${(1 - u).toFixed(2)}" transform="translate(${f(xx)} ${f(yy)}) rotate(${f(-15 + 30 * Math.sin(i))})"><ellipse cx="0" cy="0" rx="22" ry="16" fill="${INK}"/><path d="M20 -2 V-70 q20 10 30 30" stroke="${INK}" stroke-width="7" fill="none"/></g>`;
  }).join("");
}
