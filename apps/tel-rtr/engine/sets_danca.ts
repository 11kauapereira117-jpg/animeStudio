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
import { contatoJamal, jamal } from "./motion";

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
  /** Força o pé: >0 levanta o pé esquerdo, <0 o direito (0..1) — para a pisada. */
  pe?: number;
  /** De costas (sem olhos nem boca): para o plano por cima do ombro dele. */
  costas?: boolean;
  /** Cor do contorno de luz (contraluz do sol baixo, à esquerda); "" = sem. */
  rim?: string;
  /** Peso/inércia (braços e cabeça atrasados, pouso esmaga). Padrão: ligado. */
  inercia?: boolean;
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

/** Mola no tempo (inércia de um corpo enorme): segue `alvo(t)` com atraso, passa do ponto e assenta. */
function molaT(alvo: (t: number) => number, t: number, hz: number, zeta: number, janela = 1.4): number {
  const dt = 1 / 120, w = 2 * Math.PI * hz;
  let x = alvo(t - janela), v = 0;
  for (let u = t - janela; u < t; u += dt) { const a = w * w * (alvo(u) - x) - 2 * zeta * w * v; v += a * dt; x += v * dt; }
  return x;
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
  const passo = st.passo ?? 0;
  const ps0 = passoGig(passo, t);
  // peso: braços e cabeça chegam atrasados e passam do ponto; o pouso do passinho esmaga o corpo
  const ps = st.inercia === false ? ps0 : {
    ...ps0,
    aE: molaT((u) => passoGig(passo, u).aE, t, 1.9, 0.38), aD: molaT((u) => passoGig(passo, u).aD, t, 1.9, 0.38),
    dE: molaT((u) => passoGig(passo, u).dE, t, 1.5, 0.34), dD: molaT((u) => passoGig(passo, u).dD, t, 1.5, 0.34),
    rot: molaT((u) => passoGig(passo, u).rot, t, 2.6, 0.5),
  };
  const cabRot = st.inercia === false ? 0 : molaT((u) => passoGig(passo, u).rot, t, 1.3, 0.3) - ps.rot;
  const pouso = passo === 6 ? contatoJamal((((t / 2) % 1) + 1) % 1) : 0;
  const humor = st.humor ?? "feliz";
  const curva = (st.curva ?? 0) + 6; // sempre um pouco corcunda
  const [ox, oy] = st.olhar ?? [0, 0];
  const pisca = humor !== "boceja" && (t % 4.3) < 0.1;
  const id = `g${Math.round(x)}${Math.round(y)}`;
  const defs = `<defs><linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="${PELO2}"/><stop offset="0.65" stop-color="${PELO}"/><stop offset="1" stop-color="${PELO3}"/></linearGradient>` +
    `<radialGradient id="${id}o"><stop offset="0" stop-color="#fff6a0"/><stop offset="0.55" stop-color="#ffcc2a"/><stop offset="1" stop-color="#e08a10"/></radialGradient>` +
    `<radialGradient id="${id}h"><stop offset="0" stop-color="#ffd23a" stop-opacity="0.55"/><stop offset="1" stop-color="#ffd23a" stop-opacity="0"/></radialGradient>` +
    // volume 3D: luz de cima-esquerda, sombra própria embaixo-direita, um rebote frio na borda
    `<radialGradient id="${id}v" cx="0.34" cy="0.28" r="0.8"><stop offset="0" stop-color="#6e7a9c"/><stop offset="0.3" stop-color="${PELO3}"/><stop offset="0.62" stop-color="${PELO}"/><stop offset="0.88" stop-color="${PELO2}"/><stop offset="1" stop-color="#2a3350"/></radialGradient>` +
    `<radialGradient id="${id}e" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#fffbd0"/><stop offset="0.35" stop-color="#ffd84a"/><stop offset="0.8" stop-color="#e8900e"/><stop offset="1" stop-color="#8a4a08"/></radialGradient>` +
    `<linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#b8a88e"/></linearGradient>` +
    `<radialGradient id="${id}m" cx="0.5" cy="0.2" r="0.9"><stop offset="0" stop-color="#5a0a14"/><stop offset="1" stop-color="#120204"/></radialGradient>` +
    `<filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter></defs>`;
  // pernas compridas (joelho para a frente), um pé sobe no ritmo
  const perna = (lado: -1 | 1, sobe: number) => {
    const hx = lado * 70, kx = lado * 95 + 30, ky = -230 - sobe * 0.6, fx = lado * 85, fy = -sobe;
    const d = `M${hx} -420 Q${f(kx + 40)} ${f(ky)} ${f(kx)} ${f(ky)} L${f(fx)} ${f(fy - 10)}`;
    return `<path d="${d}" stroke="${OUTL}" stroke-width="74" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${PELO}" stroke-width="58" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${d}" stroke="${PELO2}" stroke-width="22" fill="none" stroke-linecap="round" transform="translate(14 6)" opacity="0.9"/><path d="${d}" stroke="#5a6480" stroke-width="10" fill="none" stroke-linecap="round" transform="translate(-14 -4)" opacity="0.8"/>` +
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
    return `<path d="${d}" stroke="${OUTL}" stroke-width="64" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${PELO}" stroke-width="48" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${d}" stroke="${PELO2}" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(11 6)" opacity="0.9"/><path d="${d}" stroke="#5a6480" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(-11 -5)" opacity="0.8"/>${pelos}<circle cx="${f(Hh[0])}" cy="${f(Hh[1])}" r="36" fill="${PELO2}" stroke="${OUTL}" stroke-width="8"/>${garras}`;
  };
  const mao = st.mao ?? 0;
  const aD = mao > 0 ? ps.aD + (75 - ps.aD) * mao : ps.aD, dD = mao > 0 ? ps.dD + (-15 - ps.dD) * mao : ps.dD;
  // tronco peludo
  const tronco = elipse(0, -580, 175, 210, 30);
  const tr = `<path d="${franja(tronco, 60, 31)}" fill="url(#${id}v)" stroke="${OUTL}" stroke-width="9" stroke-linejoin="round"/>` +
    `<ellipse cx="10" cy="-735" rx="150" ry="60" fill="#000" opacity="0.45" filter="url(#${id}b)"/>` +
    range(10).map((i) => { const xx = -150 + rnd(i, 71) * 160, yy = -740 + rnd(i, 72) * 260; return `<path d="M${f(xx)} ${f(yy)} q${f(-8 + 16 * rnd(i, 73))} 22 ${f(-4 + 8 * rnd(i, 74))} 44" stroke="#7a86a8" stroke-width="4" fill="none" opacity="0.55" stroke-linecap="round"/>`; }).join("") +
    range(14).map((i) => { const xx = -120 + rnd(i, 41) * 240, yy = -720 + rnd(i, 42) * 280; return `<path d="M${f(xx)} ${f(yy)} q${f(10 - 20 * rnd(i, 43))} 30 ${f(-6 + 12 * rnd(i, 44))} 60" stroke="${PELO3}" stroke-width="6" fill="none" opacity="0.7" stroke-linecap="round"/>`; }).join("") +
    `<path d="M150 -720 Q190 -580 150 -430" stroke="${RIM}" stroke-width="10" fill="none" opacity="0.55" stroke-linecap="round"/>`;
  // cabeça: oval peludo, galhos secos, olhos e o sorriso
  const cab = elipse(0, -850, 118, 100, 22);
  const galho = (lado: -1 | 1) => {
    const d = `M${lado * 50} -930 Q${lado * 80} -1010 ${lado * 70} -1060 M${lado * 72} -1000 Q${lado * 130} -1030 ${lado * 150} -1080 M${lado * 66} -1040 Q${lado * 40} -1080 ${lado * 30} -1110 M${lado * 120} -1040 L${lado * 175} -1040`;
    return `<path d="${d}" stroke="${OUTL}" stroke-width="30" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#4a3a2e" stroke-width="16" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#8a6a50" stroke-width="5" fill="none" stroke-linecap="round" transform="translate(-4 -3)"/>`;
  };
  const olho = (cx: number) => {
    const cy = -880, r = 32;
    const fecha = pisca ? 1 : humor === "tedio" ? 0.45 : humor === "boceja" ? 0.5 : humor === "fome" ? 0.25 : 0;
    const arreg = humor === "surpresa" ? 1.3 : 1;
    const pupW = humor === "surpresa" ? 3 : humor === "fome" ? 5 : 8;
    // pálpebra pesada: a metade de cima do olho, com a borda de baixo curva (pelo da cabeça)
    const rx = r * arreg + 3, ry = r * arreg * 0.82 + 3, yb = cy - ry + 2 * ry * fecha;
    const lid = fecha > 0 ? `<path d="M${f(cx - rx)} ${f(Math.min(cy, yb))} A${f(rx)} ${f(ry)} 0 0 1 ${f(cx + rx)} ${f(Math.min(cy, yb))} ${fecha > 0.5 ? `L${f(cx + rx * Math.sqrt(Math.max(0, 1 - ((yb - cy) / ry) ** 2)))} ${f(yb)}` : ""} Q${f(cx)} ${f(yb + 8)} ${f(cx - rx * (fecha > 0.5 ? Math.sqrt(Math.max(0, 1 - ((yb - cy) / ry) ** 2)) : 1))} ${f(fecha > 0.5 ? yb : Math.min(cy, yb))} Z" fill="${PELO3}" stroke="${OUTL}" stroke-width="7" stroke-linejoin="round"/><path d="M${f(cx - rx * 0.7)} ${f(Math.min(cy, yb) - ry * 0.35)} Q${f(cx)} ${f(Math.min(cy, yb) - ry * 0.75)} ${f(cx + rx * 0.7)} ${f(Math.min(cy, yb) - ry * 0.35)}" stroke="#7a86a8" stroke-width="5" fill="none" opacity="0.7"/>` : "";
    return `<circle cx="${cx}" cy="${cy}" r="${f(r * 2.6)}" fill="url(#${id}h)"/><ellipse cx="${cx}" cy="${cy + 4}" rx="${f(r * arreg + 10)}" ry="${f(r * arreg * 0.82 + 9)}" fill="#05060a" opacity="0.7"/>` +
      `<ellipse cx="${cx}" cy="${cy}" rx="${f(r * arreg)}" ry="${f(r * arreg * 0.82)}" fill="url(#${id}e)" stroke="${OUTL}" stroke-width="7"/>` +
      `<ellipse cx="${f(cx + ox * 14)}" cy="${f(cy + oy * 10)}" rx="${pupW}" ry="${f(r * 0.7)}" fill="${OUTL}"/>` +
      `<path d="M${f(cx - r * 0.85)} ${f(cy - r * 0.2)} A${f(r * 0.9)} ${f(r * 0.72)} 0 0 1 ${f(cx + r * 0.85)} ${f(cy - r * 0.2)}" stroke="#7a3a06" stroke-width="6" fill="none" opacity="0.45"/>` +
      `<ellipse cx="${f(cx - r * 0.38)}" cy="${f(cy - r * 0.38)}" rx="${f(r * 0.2)}" ry="${f(r * 0.13)}" fill="#fff" opacity="0.95" transform="rotate(-25 ${f(cx - r * 0.38)} ${f(cy - r * 0.38)})"/><circle cx="${f(cx + r * 0.35)}" cy="${f(cy + r * 0.35)}" r="${f(r * 0.07)}" fill="#fff" opacity="0.7"/>${lid}`;
  };
  const dentes = (y0: number, y1: number, n: number, larg: number) => range(n).map((i) => {
    const xx = -larg + ((i + 0.5) * 2 * larg) / n, cur = Math.abs(xx) / larg;
    const yy0 = y0 - 22 * cur * cur;
    return `<path d="M${f(xx - (larg / n) * 0.95)} ${f(yy0)} L${f(xx)} ${f(yy0 + (y1 - y0) * (1 - 0.35 * cur))} L${f(xx + (larg / n) * 0.95)} ${f(yy0)} Z" fill="url(#${id}d)" stroke="${OUTL}" stroke-width="3"/>`;
  }).join("");
  const bo = humor === "boceja" ? Math.max(0.6, st.boca ?? 1) : st.boca ?? 0;
  let boca: string;
  if (bo > 0.05) {
    const ab = 40 + 150 * bo;
    boca = `<path d="M-100 -820 Q0 ${f(-820 + ab * 1.4)} 100 -820 Q0 -835 -100 -820 Z" fill="url(#${id}m)" stroke="${OUTL}" stroke-width="7"/>` + dentes(-826, -790, 9, 96) +
      `<ellipse cx="0" cy="${f(-822 + ab * 0.42)}" rx="${f(30 + 22 * bo)}" ry="${f(10 + 16 * bo)}" fill="#7a1a2a"/>`;
  } else if (humor === "tedio") {
    boca = `<path d="M-90 -808 Q0 -800 90 -808" stroke="${OUTL}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  } else if (humor === "surpresa") {
    boca = `<ellipse cx="0" cy="-790" rx="30" ry="40" fill="#1a0306" stroke="${OUTL}" stroke-width="7"/>`;
  } else {
    // o sorriso de orelha a orelha (fome: com baba e língua comprida)
    boca = `<path d="M-112 -836 Q0 -735 112 -836 Q0 -800 -112 -836 Z" fill="url(#${id}m)" stroke="${OUTL}" stroke-width="7"/>` + dentes(-830, -800, 13, 104) +
      (humor === "fome" ? `<path d="M40 -790 q30 60 6 130 q-14 18 -26 -4 q10 -60 -6 -110 z" fill="#9a2a3a" stroke="${OUTL}" stroke-width="6"/><path d="M-60 -786 q4 40 -2 70" stroke="#cfe4f0" stroke-width="7" opacity="0.8" stroke-linecap="round"/>` +
        (() => { const u = (t * 0.55) % 1; return `<path d="M-62 -716 q2 ${f(30 * u)} 0 ${f(40 + 120 * u)}" stroke="#cfe4f0" stroke-width="6" opacity="0.75" stroke-linecap="round"/><ellipse cx="-62" cy="${f(-670 + 120 * u + 30 * u * u)}" rx="9" ry="13" fill="#e4f2fa" opacity="${f(0.9 - 0.4 * u)}"/>`; })() : "");
  }
  const cabeca = `<path d="${franja(cab, 34, 57)}" fill="url(#${id}v)" stroke="${OUTL}" stroke-width="8" stroke-linejoin="round"/>` + galho(-1) + galho(1) + (st.costas ? "" : olho(-48) + olho(48) + boca) +
    `<path d="M100 -900 Q122 -850 100 -800" stroke="${RIM}" stroke-width="7" fill="none" opacity="0.5"/>`;
  const sombra = `<ellipse cx="0" cy="0" rx="260" ry="40" fill="#000" opacity="0.25"/>`;
  const peV = st.pe ?? ps.pe, peE = Math.max(0, peV) * (st.pe !== undefined ? 160 : 70), peD = Math.max(0, -peV) * (st.pe !== undefined ? 160 : 70);
  const sq = 1 - 0.07 * pouso + 0.03 * (passo === 6 ? jamal((((t / 2) % 1) + 1) % 1).pulo : 0);
  const corpo = `<g transform="translate(${f(ps.dx)} ${f(-ps.bob + 22 * pouso)}) translate(0 -420) scale(${(1 / Math.sqrt(sq)).toFixed(3)} ${sq.toFixed(3)}) translate(0 420) rotate(${f(ps.rot + curva)} 0 -420)">` +
    braco(-1, ps.aE, ps.dE, false) + tr + `<g transform="rotate(${f(cabRot * 1.6)} 0 -760) translate(0 -885) scale(1.28) translate(0 850)">${cabeca}</g>` + braco(1, aD, dD, mao > 0.5) + `</g>`;
  const rim = st.rim ?? "#ffb26b";
  const rimDef = rim ? `<filter id="${id}r" x="-15%" y="-15%" width="130%" height="130%"><feOffset in="SourceAlpha" dx="16" dy="12" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/><feGaussianBlur in="e" stdDeviation="2.5" result="eb"/><feFlood flood-color="${rim}"/><feComposite in2="eb" operator="in" result="rim"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="rim"/></feMerge></filter>` : "";
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${k.toFixed(4)})">${defs}${rimDef ? `<defs>${rimDef}</defs>` : ""}${sombra}<g${rim ? ` filter="url(#${id}r)"` : ""}><g transform="translate(${f(ps.dx * 0.5)} 0)">${perna(-1, peE)}${perna(1, peD)}</g>${corpo}</g></g>`;
}

// ------------------------------------------------------------------------------------------------
// A cidade vista do alto (3D)
// ------------------------------------------------------------------------------------------------

export type V3 = [number, number, number];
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
export function toCam(c: Cam3, p: V3): V3 {
  const rx = p[0] - c.x, ry = p[1] - c.y, rz = p[2] - c.z;
  const s = Math.sin(c.pitch), co = Math.cos(c.pitch);
  return [rx, ry * co + rz * s, -ry * s + rz * co];
}
const NEAR = 30;
export function proj(c: Cam3, q: V3): [number, number] {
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
export function cidade3D(c: Cam3, t: number, gig: GigState | null, gigPos: { x: number; z: number; h: number } = GIG3, tarde = false): string {
  const hz = proj(c, toCam(c, [c.x, 0, c.z + 60000]))[1];
  const ceu = tarde
    ? `<defs><linearGradient id="dcCeuT" gradientUnits="userSpaceOnUse" x1="0" y1="${f(hz - 1500)}" x2="0" y2="${f(hz)}"><stop offset="0" stop-color="#2c4f96"/><stop offset="0.55" stop-color="#d98a7a"/><stop offset="0.85" stop-color="#ffb877"/><stop offset="1" stop-color="#ffe2a8"/></linearGradient>` +
      `<radialGradient id="dcSol"><stop offset="0" stop-color="#fff8dc"/><stop offset="0.25" stop-color="#ffe7a0" stop-opacity="0.9"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient></defs><rect x="-40" y="-40" width="1160" height="2000" fill="url(#dcCeuT)"/>` +
      (() => { const q = toCam(c, [-2600, 700, 12000]); if (q[2] < NEAR) return ""; const [sx, sy] = proj(c, q); return `<circle cx="${f(sx)}" cy="${f(sy)}" r="520" fill="url(#dcSol)"/><circle cx="${f(sx)}" cy="${f(sy)}" r="70" fill="#fff6d8"/>`; })()
    : `<defs><linearGradient id="dcCeu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4aa8ec"/><stop offset="0.7" stop-color="#bfe6fb"/><stop offset="1" stop-color="#f4fbff"/></linearGradient></defs><rect x="-40" y="-40" width="1160" height="2000" fill="url(#dcCeu)"/>`;
  const haze = tarde ? `<defs><linearGradient id="dcHz" gradientUnits="userSpaceOnUse" x1="0" y1="${f(hz - 900)}" x2="0" y2="${f(hz + 250)}"><stop offset="0" stop-color="#ffd7a0" stop-opacity="0"/><stop offset="0.75" stop-color="#ffd7a0" stop-opacity="0.42"/><stop offset="1" stop-color="#ffe6c0" stop-opacity="0.15"/></linearGradient></defs><rect x="-40" y="-40" width="1160" height="2000" fill="url(#dcHz)"/>` : "";
  // horizonte (onde o chão bem longe cruza a tela)
  const nuvens = range(5).map((i) => {
    const q = toCam(c, [-3000 + i * 1500, 2600 + rnd(i, 3) * 700, 9000]);
    if (q[2] < NEAR) return "";
    const [sx, sy] = proj(c, q), s = 1000 / q[2];
    return `<g opacity="0.95"><ellipse cx="${f(sx)}" cy="${f(sy)}" rx="${f(420 * s)}" ry="${f(120 * s)}" fill="#fff"/><ellipse cx="${f(sx - 160 * s)}" cy="${f(sy + 30 * s)}" rx="${f(240 * s)}" ry="${f(90 * s)}" fill="#fff"/></g>`;
  }).join("");
  const chao = poly3(c, [[-9000, 0, -3000], [9000, 0, -3000], [9000, 0, 12000], [-9000, 0, 12000]], tarde ? "#8cb866" : "#7cc47a");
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
  const nevoa = tarde ? `<rect x="-40" y="-40" width="1160" height="2000" fill="#ff9a50" opacity="0.10"/>` : `<rect x="-40" y="-40" width="1160" height="2000" fill="#cfe9fb" opacity="0.06"/>`;
  return ceu + nuvens + chao + morroLonge + (longe ? gigSvg + morro : morro + gigSvg) + haze + ruas + fonte + itens.map((i) => i.svg()).join("") + nevoa;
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

export function praca(noite = false, tarde = false): TelSet {
  const X0 = -1400, X1 = 2600;
  const c = noite ? { sky0: "#0a1030", sky1: "#2a3a6a", morro: "#1e3a3a", morro2: "#284a44" } : tarde ? { sky0: "#2c4f96", sky1: "#ffc489", morro: "#3f7a50", morro2: "#5f8a5a" } : { sky0: "#4aa8ec", sky1: "#e8f6fc", morro: "#4c9a5c", morro2: "#5aa86a" };
  const sk = noite ? "N" : tarde ? "T" : "D";
  const sky = `<defs><linearGradient id="prSky${sk}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.sky0}"/>${tarde ? `<stop offset="0.6" stop-color="#d98a7a"/>` : ""}<stop offset="1" stop-color="${c.sky1}"/></linearGradient>` +
    `<radialGradient id="prSol"><stop offset="0" stop-color="#fff8dc"/><stop offset="0.25" stop-color="#ffe7a0" stop-opacity="0.9"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient></defs>` +
    rect(X0 - 800, -2400, X1 - X0 + 1600, 3800, `url(#prSky${sk})`) +
    (tarde ? `<circle cx="-300" cy="560" r="900" fill="url(#prSol)"/><circle cx="-300" cy="560" r="120" fill="#fff6d8"/>` : noite ? `<circle cx="1100" cy="-1250" r="520" fill="#f4f0dc" opacity="0.18"/><circle cx="1100" cy="-1250" r="380" fill="#f4f0dc"/><circle cx="980" cy="-1330" r="60" fill="#e4dcc4"/><circle cx="1220" cy="-1150" r="40" fill="#e4dcc4"/>` : "") +
    range(6).map((i) => `<path d="M${X0 + i * 700 + rnd(i, 7) * 200} ${-1300 + rnd(i, 8) * 500} q 80 -60 180 -12 q 80 -50 150 12 q 80 0 90 40 z" fill="#fff" opacity="${noite ? 0.15 : 0.9}"/>`).join("");
  const morro = `<path d="M${X0 - 800} ${PR.casasY} L${X0 - 800} 900 Q 300 300 1100 700 Q 1900 300 ${X1 + 800} 950 L${X1 + 800} ${PR.casasY} Z" fill="${c.morro2}"/>` +
    `<path d="M${X0 - 800} ${PR.casasY} Q 200 820 1100 900 Q 2000 820 ${X1 + 800} ${PR.casasY} Z" fill="${c.morro}" ${ln}/>`;
  const chao = rect(X0 - 400, PR.casasY, X1 - X0 + 800, 1400, noite ? "#5a5060" : tarde ? "#e8c8a0" : "#e8d8b8") +
    range(60).map((i) => `<path d="M${X0 - 400 + i * 80} ${PR.casasY} L${X0 - 400 + i * 80 - 120} ${PR.casasY + 1400}" stroke="${noite ? "#4a4050" : "#d8c4a0"}" stroke-width="4"/>`).join("") +
    range(8).map((r) => `<path d="M${X0 - 400} ${PR.casasY + 40 + r * r * 22} H${X1 + 400}" stroke="${noite ? "#4a4050" : "#d8c4a0"}" stroke-width="4"/>`).join("");
  return {
    id: noite ? "pracaNoite" : tarde ? "pracaTarde" : "praca",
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
      : tarde
        ? { lights: [{ id: "sun", type: "point", x: -300, y: 560, radius: 2600, glow: 0.3, color: "#ffd090" }, { id: "key", type: "directional", angle: -40, glow: 0 }], shading: { light: "key", color: "#3a4a8a", opacity: 0.3, rim: "#ffb26b", rimOpacity: 0.75, offset: 7 }, grade: { color: "#ff9a50", opacity: 0.12 }, vignette: { color: "#1a1030", opacity: 0.32 } }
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

// ------------------------------------------------------------------------------------------------
// Luz, profundidade e molduras (plano dos 15 s iniciais: roteiros/danca_plano15.md)
// ------------------------------------------------------------------------------------------------

/** Névoa entre o Gigantão (fundo) e as casas (meio), em coordenadas de cena da praça. */
export function nevoaPraca(noite = false, k = 1): string {
  const c = noite ? "#3a5a9a" : "#ffd7a0";
  return `<defs><linearGradient id="nvP${noite ? "N" : "T"}" gradientUnits="userSpaceOnUse" x1="0" y1="-1600" x2="0" y2="${PR.casasY}"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset="0.7" stop-color="${c}" stop-opacity="${f(0.32 * k)}"/><stop offset="1" stop-color="${c}" stop-opacity="${f(0.5 * k)}"/></linearGradient></defs><rect x="-2400" y="-1600" width="5600" height="${PR.casasY + 1600}" fill="url(#nvP${noite ? "N" : "T"})"/>`;
}

/** A sombra do Gigantão varrendo a tela (u: 0..1 posição da borda), opacidade a. Tela. */
export function sombraVarre(u: number, a = 0.32, inclin = 260): string {
  const x = -600 + 2200 * u;
  return `<defs><linearGradient id="sbV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a1030" stop-opacity="${a}"/><stop offset="0.85" stop-color="#1a1030" stop-opacity="${a}"/><stop offset="1" stop-color="#1a1030" stop-opacity="0"/></linearGradient></defs>` +
    `<path d="M-200 -50 L${f(x)} -50 L${f(x - inclin)} 1970 L-200 1970 Z" fill="url(#sbV)"/>`;
}

/** Pernas de dois dançarinos em primeiro plano (vista do chão), cortadas na borda, desfocadas. Tela. */
export function pernasFrente(t: number): string {
  const perna = (x: number, cor: string, sapato: string, fase: number, esp: number) => {
    const j = jamal((((t / 2 + fase) % 1) + 1) % 1), dx = 70 * j.lado, up = 50 * j.pulo;
    return `<g transform="translate(${f(x + dx)} ${f(-up)})"><path d="M-110 1100 L-150 1820 L-20 1820 L-10 1100 Z M20 1100 L40 1820 L170 1820 L120 1100 Z" fill="${cor}" stroke="#0b0a12" stroke-width="10"/>` +
      `<path d="M-190 1820 q-10 -70 50 -70 h120 q40 0 40 70 z M10 1820 q-10 -70 50 -70 h120 q40 0 50 70 z" fill="${sapato}" stroke="#0b0a12" stroke-width="10"/></g>`;
  };
  return `<defs><filter id="pfB"><feGaussianBlur stdDeviation="9"/></filter><linearGradient id="pfL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.25"/></linearGradient></defs>` +
    `<g filter="url(#pfB)" opacity="0.97">${perna(-90, "#2a3a6a", "#e84a3a", 0, 0)}${perna(1060, "#5a2a4a", "#f2c230", 0.02, 0)}</g><rect x="0" y="1500" width="1080" height="420" fill="url(#pfL)"/>`;
}

/** Nuvem de poeira no pé do Gigantão (tela: x, y do pé; s escala; u 0..1 desde a pisada). */
export function poeira(x: number, y: number, s: number, u: number): string {
  if (u < 0 || u > 1) return "";
  return range(9).map((i) => {
    const a = Math.PI * (0.05 + 0.9 * (i / 8)), r = (60 + 260 * ease(u)) * s, rr = (40 + 90 * u) * s * (0.7 + 0.6 * rnd(i, 61));
    return `<circle cx="${f(x - Math.cos(a) * r * 1.6)}" cy="${f(y - Math.sin(a) * r * 0.5)}" r="${f(rr)}" fill="#e8c8a0" opacity="${f(0.75 * (1 - u))}"/>`;
  }).join("");
}

/** Ombro e galho do Gigantão em primeiro plano, de costas (plano por cima do ombro). Tela; sai pra cima-esquerda com u. */
export function ombroGig(t: number, u: number): string {
  const dx = -700 * ease(u), dy = -900 * ease(u);
  return `<defs><filter id="ogB"><feGaussianBlur stdDeviation="${f(3 + 6 * u)}"/></filter></defs><g filter="url(#ogB)" transform="translate(${f(dx)} ${f(dy)})">${gigantao(-260, 2750, 2600, { t, passo: 0, costas: true, curva: 14, rim: "#ffb26b" })}</g>`;
}

/** Fileira de bandeirinhas enorme em primeiro plano, no alto da tela (moldura), desfocada. */
export function bandeirinhasFrente(t: number): string {
  const cores = ["#e84a3a", "#f2c230", "#3a8ad8", "#4ab06a", "#f08a3a", "#d84ab0"];
  const flags = range(9).map((k) => {
    const u = (k + 0.5) / 9, bx = -80 + 1240 * u, by = 40 + 150 * Math.sin(u * Math.PI) + 10 * Math.sin(t * 5 + k);
    return `<path d="M${f(bx - 62)} ${f(by)} h124 v150 l-62 -46 l-62 46 z" fill="${cores[k % 6]}" stroke="#0b0a12" stroke-width="6"/>`;
  }).join("");
  return `<defs><filter id="bfB"><feGaussianBlur stdDeviation="7"/></filter></defs><g filter="url(#bfB)"><path d="M-80 40 Q540 340 1160 40" stroke="#0b0a12" stroke-width="10" fill="none"/>${flags}</g>`;
}

/** Batente de janela escuro em primeiro plano (tela): só o vão da janela fica aberto. */
export function janelaFrente(): string {
  const x0 = 150, y0 = 330, x1 = 930, y1 = 1330;
  return `<defs><linearGradient id="jfP" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a2a3a"/><stop offset="1" stop-color="#140e18"/></linearGradient></defs>` +
    `<path fill-rule="evenodd" d="M-20 -20 H1100 V1940 H-20 Z M${x0} ${y0} H${x1} V${y1} H${x0} Z" fill="url(#jfP)"/>` +
    `<rect x="${x0 - 30}" y="${y0 - 30}" width="${x1 - x0 + 60}" height="${y1 - y0 + 60}" fill="none" stroke="#6a4a3a" stroke-width="40"/>` +
    `<rect x="${(x0 + x1) / 2 - 14}" y="${y0}" width="28" height="${y1 - y0}" fill="#6a4a3a"/><rect x="${x0}" y="${(y0 + y1) / 2 - 14}" width="${x1 - x0}" height="28" fill="#6a4a3a"/>` +
    `<rect x="${x0 - 60}" y="${y1 + 20}" width="${x1 - x0 + 120}" height="50" rx="10" fill="#7a5a4a" stroke="#0b0a12" stroke-width="6"/>` +
    `<path d="M${x0 - 10} ${y0 - 10} q120 380 30 ${y1 - y0 + 20} H${x0 - 10} Z" fill="#c84a5a" opacity="0.95"/>` +
    `<path d="M${x0} ${y0} L${x0 + 300} ${y0} L${x0} ${y0 + 500} Z" fill="#fff" opacity="0.06"/>`;
}

/** Nuca e ombro da Bia em primeiro plano (embaixo à esquerda), desfocados; `olha` 0..1 inclina pra cima. Tela. */
export function nucaBia(olha: number): string {
  const r = -12 * olha;
  return `<defs><filter id="nbB"><feGaussianBlur stdDeviation="10"/></filter></defs><g filter="url(#nbB)" transform="translate(260 1940) rotate(${f(r)}) translate(-260 -1940)">` +
    `<path d="M-120 1960 Q-100 1560 260 1520 Q640 1560 660 1960 Z" fill="#f4f4f4" stroke="#0b0a12" stroke-width="10"/>` +
    range(4).map((i) => `<path d="M${-110 + i * 30} ${1700 + i * 60} Q260 ${1640 + i * 60} ${640 - i * 10} ${1700 + i * 60}" stroke="#2a9a8a" stroke-width="34" fill="none"/>`).join("") +
    `<ellipse cx="270" cy="${f(1330 - 30 * olha)}" rx="230" ry="260" fill="#f2c75a" stroke="#0b0a12" stroke-width="10"/>` +
    range(7).map((i) => `<path d="M${90 + i * 60} ${f(1120 - 30 * olha + Math.abs(i - 3) * 20)} Q${100 + i * 58} ${f(1340 - 30 * olha)} ${80 + i * 62} ${f(1560 - 30 * olha - Math.abs(i - 3) * 25)}" stroke="#d8a840" stroke-width="12" fill="none" stroke-linecap="round"/>`).join("") +
    `<ellipse cx="270" cy="${f(1180 - 30 * olha)}" rx="70" ry="50" fill="#e84a8a" stroke="#0b0a12" stroke-width="8"/><path d="M270 ${f(1210 - 30 * olha)} q60 140 20 300 q-40 -20 -50 -80 q-10 -100 30 -220 z" fill="#f2c75a" stroke="#0b0a12" stroke-width="8"/></g>`;
}

/** Sombra de nuvem passando (u: 0..1) + queda de luz. Tela. */
export function nuvemPassa(u: number): string {
  if (u <= 0) return "";
  const x = -1200 + 2400 * u;
  return `<defs><radialGradient id="npR"><stop offset="0.5" stop-color="#102040" stop-opacity="0.34"/><stop offset="1" stop-color="#102040" stop-opacity="0"/></radialGradient></defs>` +
    `<rect x="0" y="0" width="1080" height="1920" fill="#203060" opacity="${f(0.16 * clamp(u * 2.5))}"/><ellipse cx="${f(x)}" cy="960" rx="1300" ry="1500" fill="url(#npR)"/>`;
}

/** O Gigantão de noite: silhueta preta, só os olhos acesos. */
export function silhueta(svg: string): string {
  return svg.replace(/#232838|#151926|#3a4258|#4a3a2e|#ece4d2|#d8d0c0|#9fb6e8|#07080d/g, "#04050a");
}

/** Poste da praça com poça de luz no chão (cena) e a sombra dura de quem está embaixo. */
export function poste(x: number, quem: number): string {
  const y = FLOOR;
  return `<defs><radialGradient id="psL"><stop offset="0" stop-color="#ffe9a0" stop-opacity="0.55"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient><radialGradient id="psC"><stop offset="0" stop-color="#ffe9a0" stop-opacity="0.22"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient></defs>` +
    `<path d="M${x - 110} ${y - 1180} L${quem - 520} ${y + 60} L${quem + 520} ${y + 60} Z" fill="url(#psC)"/>` +
    `<ellipse cx="${quem}" cy="${y + 10}" rx="560" ry="120" fill="url(#psL)"/>` +
    `<ellipse cx="${quem + 160}" cy="${y + 14}" rx="200" ry="28" fill="#000" opacity="0.5"/>` +
    `<rect x="${x - 16}" y="${y - 1200}" width="32" height="1200" fill="#1a1a24" stroke="#000" stroke-width="6"/><path d="M${x} ${y - 1200} q0 -60 -110 -60" stroke="#1a1a24" stroke-width="22" fill="none"/>` +
    `<path d="M${x - 170} ${y - 1250} h120 l-20 50 h-80 z" fill="#2a2a34" stroke="#000" stroke-width="6"/><ellipse cx="${x - 110}" cy="${y - 1196}" rx="44" ry="12" fill="#fff3c0"/>`;
}

/** Gotinha de suor (tela). */
export function suor(x: number, y: number, u: number): string {
  if (u <= 0) return "";
  const yy = y + 60 * ((u * 1.3) % 1);
  return `<path d="M${f(x)} ${f(yy - 34)} q22 30 0 46 q-22 -16 0 -46 z" fill="#9ad8f4" stroke="#0b0a12" stroke-width="5"/>`;
}

/** Primeiro plano do plano de baixo (P1): poste à esquerda e quina de casa à direita, desfocados (moldura de esquina). Tela. */
export function esquinaFrente(t: number): string {
  const sway = 4 * Math.sin(t * 2);
  return `<defs><filter id="eqB" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>` +
    `<linearGradient id="eqW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c8704a"/><stop offset="0.25" stop-color="#8a3e2e"/><stop offset="1" stop-color="#4a2028"/></linearGradient></defs>` +
    `<g filter="url(#eqB)">` +
    // poste
    `<rect x="40" y="-40" width="58" height="2000" fill="#22222c"/><rect x="40" y="-40" width="16" height="2000" fill="#ffb26b" opacity="0.55"/>` +
    `<path d="M70 180 q0 -90 150 -90 h40" stroke="#22222c" stroke-width="30" fill="none"/><path d="M230 70 h110 l-25 60 h-60 z" fill="#2a2a34"/>` +
    // quina da casa à direita, com janela e vaso de planta
    `<path d="M905 -40 L1120 -40 L1120 1960 L870 1960 Z" fill="url(#eqW)"/>` +
    `<rect x="935" y="760" width="200" height="300" fill="#2a1a24"/><rect x="935" y="760" width="200" height="300" fill="none" stroke="#e8d0b0" stroke-width="18"/>` +
    `<rect x="915" y="1060" width="230" height="34" fill="#e8d0b0"/>` +
    `<g transform="rotate(${sway.toFixed(1)} 1000 1060)"><ellipse cx="985" cy="1015" rx="70" ry="60" fill="#3e8a4a"/><ellipse cx="1030" cy="990" rx="50" ry="45" fill="#56b066"/><circle cx="960" cy="985" r="16" fill="#e84a5a"/><circle cx="1015" cy="965" r="14" fill="#f2c230"/></g>` +
    `</g>` +
    // chão perto da câmera, mais escuro (profundidade)
    `<defs><linearGradient id="eqC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a1030" stop-opacity="0.45"/></linearGradient></defs><rect x="0" y="1450" width="1080" height="470" fill="url(#eqC)"/>`;
}

// ------------------------------------------------------------------------------------------------
// Interiores e lugares do meio da história (N06–N15)
// ------------------------------------------------------------------------------------------------

export type Interior = "igreja" | "dentista" | "vo" | "voVazia" | "velorio";

/** Um interior simples (parede + piso em perspectiva + decoração), com a luz de cada lugar. */
export function interior(tipo: Interior): TelSet {
  const X0 = -900, X1 = 2000, Y = FLOOR;
  const P: Record<Interior, { parede: string; parede2: string; piso: string; linha: string; luz: string; grade: [string, number] }> = {
    igreja: { parede: "#f4ead8", parede2: "#e6d6bc", piso: "#b86a4a", linha: "#a05a3e", luz: "#fff2c8", grade: ["#ffd8a0", 0.08] },
    dentista: { parede: "#cfeaf2", parede2: "#b4dbe8", piso: "#e8eef0", linha: "#c8d4d8", luz: "#ffffff", grade: ["#a0e0ff", 0.05] },
    vo: { parede: "#f2c894", parede2: "#e0a870", piso: "#9a6a44", linha: "#7a5034", luz: "#ffd890", grade: ["#ff9a40", 0.18] },
    voVazia: { parede: "#8a94a0", parede2: "#6e7884", piso: "#5a5650", linha: "#4a4640", luz: "#cfd8e8", grade: ["#304060", 0.3] },
    velorio: { parede: "#5a6270", parede2: "#4a5260", piso: "#3a3c44", linha: "#2e3038", luz: "#c8d0e0", grade: ["#203048", 0.35] },
  };
  const c = P[tipo];
  const parede = rect(X0 - 400, -1400, X1 - X0 + 800, Y + 1400 - 380, c.parede) + rect(X0 - 400, Y - 380, X1 - X0 + 800, 380, c.parede2, ln);
  const piso = rect(X0 - 400, Y, X1 - X0 + 800, 1200, c.piso) +
    range(30).map((i) => `<path d="M${X0 - 400 + i * 120} ${Y} L${X0 - 700 + i * 140} ${Y + 1200}" stroke="${c.linha}" stroke-width="4"/>`).join("") +
    range(7).map((r) => `<path d="M${X0 - 400} ${Y + 30 + r * r * 24} H${X1 + 400}" stroke="${c.linha}" stroke-width="4"/>`).join("");
  let deco = "";
  if (tipo === "igreja") {
    deco = range(3).map((i) => { const x = -300 + i * 760; return `<path d="M${x} ${Y - 500} V${Y - 1100} Q${x + 130} ${Y - 1330} ${x + 260} ${Y - 1100} V${Y - 500} Z" fill="#9ad0f0" ${ln}/><path d="M${x + 130} ${Y - 1230} V${Y - 500} M${x} ${Y - 850} H${x + 260}" stroke="${INK}" stroke-width="8"/><path d="M${x + 20} ${Y - 520} L${x + 120} ${Y - 1090}" stroke="#fff" stroke-width="18" opacity="0.4"/>`; }).join("") +
      `<path d="M300 ${Y} V${Y - 900} Q600 ${Y - 1250} 900 ${Y - 900} V${Y}" fill="none" stroke="#f0f0f0" stroke-width="60"/>` +
      range(14).map((i) => { const u = i / 13, a = Math.PI * u, x = 600 - 300 * Math.cos(a), y = Y - 900 - 330 * Math.sin(a) + (i % 2) * 10; return `<circle cx="${f(x)}" cy="${f(y)}" r="46" fill="${["#f2a0b8", "#fff", "#f6d0e0"][i % 3]}" ${thin}/>`; }).join("") +
      range(12).map((i) => `<circle cx="${i < 6 ? 260 + (i % 2) * 40 : 940 - (i % 2) * 40}" cy="${Y - 140 - (i % 6) * 130}" r="40" fill="${["#f2a0b8", "#fff", "#f6d0e0"][i % 3]}" ${thin}/>`).join("") +
      rect(-900, Y - 160, 900, 160, "#7a4a32", ln) + rect(1300, Y - 160, 900, 160, "#7a4a32", ln);
  } else if (tipo === "dentista") {
    deco = rect(-200, Y - 1150, 420, 300, "#fff", ln) + `<path d="M-160 ${Y - 1100} h340 M-160 ${Y - 1040} h260 M-160 ${Y - 980} h300" stroke="#9ab" stroke-width="16"/>` +
      `<path d="M10 ${Y - 1310} q60 -60 120 0 q-10 110 -60 120 q-50 -10 -60 -120 z" fill="#fff" ${ln}/>` +
      // cadeira de dentista
      `<path d="M1150 ${Y} V${Y - 260} M1050 ${Y} H1250" stroke="#8a98a8" stroke-width="40" stroke-linecap="round"/>` +
      `<path d="M820 ${Y - 300} H1400 Q1440 ${Y - 300} 1460 ${Y - 360} L1560 ${Y - 760} Q1570 ${Y - 800} 1530 ${Y - 810} L1480 ${Y - 820} Q1440 ${Y - 820} 1430 ${Y - 780} L1350 ${Y - 420} H840 Q790 ${Y - 420} 790 ${Y - 360} Q790 ${Y - 300} 820 ${Y - 300} Z" fill="#3aa0b8" ${ln}/>` +
      `<path d="M1500 ${Y - 1350} V${Y - 1050} L1300 ${Y - 900}" stroke="#8a98a8" stroke-width="22" fill="none"/><ellipse cx="1280" cy="${Y - 880}" rx="110" ry="60" fill="#fff8c0" ${ln}/>`;
  } else if (tipo === "vo" || tipo === "voVazia") {
    const vz = tipo === "voVazia";
    deco = // janela, cortina, quadro, abajur, poltrona de balanço
      rect(-500, Y - 1150, 520, 560, vz ? "#4a5a70" : "#9ad8f0", ln) + `<path d="M-240 ${Y - 1150} V${Y - 590} M-500 ${Y - 870} H20" stroke="${INK}" stroke-width="10"/>` +
      (vz ? range(24).map((i) => `<path d="M${-480 + rnd(i, 81) * 480} ${Y - 1130 + rnd(i, 82) * 500} l-10 40" stroke="#cfe0f0" stroke-width="4" opacity="0.8"/>`).join("") : "") +
      `<path d="M-560 ${Y - 1200} Q-520 ${Y - 900} -560 ${Y - 560} H-460 Q-430 ${Y - 900} -460 ${Y - 1200} Z" fill="${vz ? "#6a5060" : "#c84a5a"}" ${ln}/>` +
      `<path d="M1500 ${Y - 1300} Q1470 ${Y - 900} 1520 ${Y - 420} H2000 V${Y - 1300} Z" fill="${vz ? "#6a5060" : "#c84a5a"}" ${ln}/>` +
      rect(560, Y - 1180, 300, 360, "#8a5a3a", ln) + rect(590, Y - 1150, 240, 300, vz ? "#9aa4b0" : "#f6e7c8", ln) +
      `<circle cx="710" cy="${Y - 1040}" r="60" fill="${vz ? "#b0b8c4" : "#eeeae4"}" ${thin}/><path d="M650 ${Y - 870} q60 -90 120 0" fill="${vz ? "#8a94a0" : "#6ac0b0"}" ${thin}/>` +
      `<path d="M1180 ${Y} V${Y - 520} M1100 ${Y - 520} h160 l-40 -160 h-80 z" stroke="${INK}" stroke-width="10" fill="${vz ? "#9a9480" : "#ffe6a0"}"/>` +
      `<path d="M1500 ${Y + 20} Q1700 ${Y + 60} 1900 ${Y + 20}" stroke="#6a4a3a" stroke-width="26" fill="none"/>` +
      `<path d="M1560 ${Y} V${Y - 420} Q1700 ${Y - 520} 1840 ${Y - 420} V${Y} M1540 ${Y - 220} H1860" stroke="#6a4a3a" stroke-width="26" fill="none" stroke-linecap="round"/>` +
      rect(1580, Y - 260, 240, 60, vz ? "#7a6a70" : "#9a7cc0", ln);
  } else if (tipo === "velorio") {
    deco = range(3).map((i) => { const x = -300 + i * 760; return rect(x, Y - 1150, 280, 520, "#2a3448", ln) + range(20).map((k) => `<path d="M${x + 10 + rnd(k + i * 20, 91) * 260} ${Y - 1140 + rnd(k + i * 20, 92) * 480} l-8 36" stroke="#b8c8e0" stroke-width="4" opacity="0.7"/>`).join(""); }).join("") +
      // foto da vó com moldura e flores
      rect(520, Y - 980, 260, 320, "#3a2a20", ln) + rect(545, Y - 955, 210, 270, "#f6e7c8") + `<circle cx="650" cy="${Y - 860}" r="56" fill="#eeeae4" ${thin}/><path d="M594 ${Y - 900} q56 -70 112 0" fill="#eeeae4" ${thin}/><circle cx="628" cy="${Y - 860}" r="16" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="672" cy="${Y - 860}" r="16" fill="none" stroke="${INK}" stroke-width="4"/><path d="M600 ${Y - 690} q50 -80 100 0" fill="#6ac0b0" ${thin}/>` +
      `<path d="M530 ${Y - 990} l240 0" stroke="#111" stroke-width="22"/>` +
      rect(400, Y - 640, 500, 300, "#4a3a34", ln) + range(16).map((i) => `<circle cx="${420 + (i % 8) * 64}" cy="${Y - 650 - Math.floor(i / 8) * 40}" r="34" fill="${["#f2f2f2", "#e8d8f0", "#fff6d8"][i % 3]}" ${thin}/>`).join("") +
      range(4).map((i) => `<rect x="${330 + i * 200}" y="${Y - 440}" width="20" height="140" fill="#f4f0e0"/><ellipse cx="${340 + i * 200}" cy="${Y - 450}" rx="10" ry="18" fill="#ffcc4a"/>`).join("");
  }
  return {
    id: `in_${tipo}`,
    background: c.parede,
    floor: FLOOR,
    bounds: [X0 - 400, -1400, X1 + 400, 2700],
    marks: { centro: 600 },
    layers: [
      { id: "parede", z: -100, art: parede + deco },
      { id: "piso", z: -90, art: piso },
      TELCAM_LAYER,
    ] as TelSet["layers"],
    props: [],
    lighting: { lights: [{ id: "l", type: "point", x: 600, y: -300, radius: 2000, glow: 0.18, color: c.luz }, { id: "key", type: "directional", angle: -30, glow: 0 }], shading: { light: "key", color: "#2a2a4a", opacity: 0.26, rim: c.luz, rimOpacity: 0.45, offset: 5 }, grade: { color: c.grade[0], opacity: c.grade[1] }, vignette: { color: "#100818", opacity: tipo === "velorio" || tipo === "voVazia" ? 0.6 : 0.3 } } as Light,
  };
}

/** A banca do seu Zé (cena da praça; pés em x, chão PR.casasY+... use y = FLOOR). */
export function banca(x: number, y = FLOOR, tombada = 0): string {
  return `<g transform="rotate(${f(-80 * tombada)} ${x + 260} ${y})">` + rect(x - 260, y - 620, 520, 620, "#3a8a5a", ln) + `<path d="M${x - 320} ${y - 620} L${x - 260} ${y - 760} H${x + 260} L${x + 320} ${y - 620} Z" fill="#e84a3a" ${ln}/>` +
    range(6).map((i) => `<path d="M${x - 320 + i * 107} ${y - 620} l53 -140" stroke="#fff" stroke-width="22"/>`).join("") +
    range(8).map((i) => rect(x - 230 + (i % 4) * 115, y - 560 + Math.floor(i / 4) * 170, 95, 140, ["#f2c230", "#fff", "#7ab0dc", "#f29a8a"][i % 4], thin)).join("") +
    rect(x - 260, y - 220, 520, 40, "#2a6a4a", ln) + txt(x, y - 650, "BANCA DO ZÉ", 54, "#fff") + `</g>`;
}

/** A cratera onde era a praça (cena: centro x, chão y). */
export function cratera(x: number, y: number, t: number): string {
  const fumaca = range(6).map((i) => { const u = ((t * 0.25 + i / 6) % 1); return `<circle cx="${f(x - 400 + i * 160 + 60 * Math.sin(u * 5 + i))}" cy="${f(y - 80 - 700 * u)}" r="${f(80 + 160 * u)}" fill="#8a8a90" opacity="${f(0.45 * (1 - u))}"/>`; }).join("");
  return `<ellipse cx="${x}" cy="${y + 60}" rx="900" ry="170" fill="#4a3a30" ${ln}/><ellipse cx="${x}" cy="${y + 80}" rx="760" ry="120" fill="#241a16"/>` +
    range(14).map((i) => `<path d="M${f(x - 950 + rnd(i, 95) * 1900)} ${f(y + 40 + rnd(i, 96) * 60)} l30 -50 l40 30 l-20 40 z" fill="#7a6a5a" ${thin}/>`).join("") + fumaca;
}

/** Chuva (tela). */
export function chuva(t: number, n = 70, a = 0.55): string {
  return range(n).map((i) => { const u = ((t * 2.2 + rnd(i, 97)) % 1), x = rnd(i, 98) * 1200 - 60 + 120 * u; return `<path d="M${f(x)} ${f(-100 + 2100 * u)} l-24 90" stroke="#cfe0f0" stroke-width="4" opacity="${a}"/>`; }).join("") +
    `<rect width="1080" height="1920" fill="#203048" opacity="0.18"/>`;
}

/** Guarda-chuva preto (cena), cabo em (x, y). */
export function guardaChuva(x: number, y: number, s = 1): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V-420" stroke="${INK}" stroke-width="12"/><path d="M-240 -380 Q0 -620 240 -380 Q180 -410 120 -380 Q60 -410 0 -380 Q-60 -410 -120 -380 Q-180 -410 -240 -380 Z" fill="#14161c" ${ln}/><path d="M-120 -470 Q0 -580 60 -560" stroke="#5a6070" stroke-width="8" fill="none"/></g>`;
}

/** Filtro de lembrança (tela): tom quente de foto antiga + vinheta redonda. */
export function lembranca(): string {
  return `<defs><radialGradient id="lbV" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stop-color="#3a1a08" stop-opacity="0"/><stop offset="1" stop-color="#3a1a08" stop-opacity="0.75"/></radialGradient></defs><rect width="1080" height="1920" fill="#ffb060" opacity="0.16"/><rect width="1080" height="1920" fill="url(#lbV)"/>`;
}

/** Mini placa da escala (tela), no alto. */
export function placaMini(k: number, entra: number): string {
  return `<g transform="translate(270 -40) scale(0.5)">${placaEscala(k, entra)}</g>`;
}
