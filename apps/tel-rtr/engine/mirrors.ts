/**
 * Episódio dos espelhos — o sistema de espelhos (camada do app, fora do motor).
 *
 * Um espelho é um retângulo, arco ou oval de vidro no cenário (a moldura é desenhada no próprio
 * cenário). O reflexo é feito de ATORES do motor como outro qualquer — mesmo personagem com outro
 * id (`telM`), ou outro personagem (o Tel do futuro) — posicionados atrás do vidro, com roteiro
 * próprio. Aqui, em cada quadro:
 *  - o grupo de cada ator-reflexo é tirado do lugar e redesenhado recortado pelo vidro (clip-path em
 *    coordenadas de tela, calculadas com a matriz da câmera), por baixo dos atores reais;
 *  - o vidro ganha tom, brilho diagonal, e (quando pedido) brilho mágico, rachaduras que crescem a
 *    partir de um ponto de impacto e o estouro: o vidro some e os cacos voam para fora com brilhos.
 * Tudo determinístico (mesmo quadro → mesmo desenho), para o render poder ser refeito igual.
 */
import { type Mat6, applyMat } from "./svgutil";

export interface MirrorSpec {
  id: string;
  /** Vidro em coordenadas de cena (px): canto superior esquerdo, largura, altura. */
  x: number;
  y: number;
  w: number;
  h: number;
  shape?: "rect" | "arch" | "oval";
  /** Atores desenhados só dentro do vidro (o reflexo). */
  reflect?: string[];
  /** Opacidade do reflexo em função do tempo da cena (fantasma, sumiço). */
  reflectOpacity?: (t: number) => number;
  /** Opacidade de cada ator-reflexo (troca de um reflexo por outro). */
  opacity?: Record<string, (t: number) => number>;
  /** Tom do vidro. */
  tint?: string;
  tintOpacity?: number;
  /** Desenho extra dentro do vidro, por baixo do reflexo (coordenadas de cena). */
  content?: (t: number) => string;
  /** Desenho extra dentro do vidro, POR CIMA do reflexo (chuva, moedas caindo). */
  overlay?: (t: number) => string;
  /** Intervalos de brilho mágico [início, fim] (tempo da cena). */
  glow?: [number, number][];
  glowColor?: string;
  /** Rachaduras: instante e ponto de impacto (padrão: um ponto perto do centro). */
  cracks?: { at: number; x?: number; y?: number; size?: number }[];
  /** Estouro do vidro (tempo da cena). */
  shatter?: number;
}

const r1 = (i: number, k = 1) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const f = (n: number) => n.toFixed(1);

/** Contorno do vidro em coordenadas de cena. */
export function glassOutline(m: MirrorSpec): [number, number][] {
  const { x, y, w, h } = m;
  const shape = m.shape ?? "rect";
  if (shape === "oval") {
    return Array.from({ length: 56 }, (_, i) => {
      const a = (i / 56) * Math.PI * 2;
      return [x + w / 2 + (Math.cos(a) * w) / 2, y + h / 2 + (Math.sin(a) * h) / 2] as [number, number];
    });
  }
  if (shape === "arch") {
    const r = w / 2;
    const top: [number, number][] = Array.from({ length: 29 }, (_, i) => {
      const a = Math.PI + (i / 28) * Math.PI;
      return [x + r + Math.cos(a) * r, y + r + Math.sin(a) * r] as [number, number];
    });
    return [[x, y + h], ...top, [x + w, y + h]];
  }
  return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
}

const pathOf = (pts: [number, number][]) => `M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(" L")} Z`;

/** Rachaduras (coordenadas de cena), crescendo com `p` 0..1. */
function crackArt(m: MirrorSpec, c: { x?: number; y?: number; size?: number }, p: number, seed: number): string {
  const cx = c.x ?? m.x + m.w * (0.35 + 0.3 * r1(seed, 3));
  const cy = c.y ?? m.y + m.h * (0.3 + 0.3 * r1(seed, 4));
  const R = (c.size ?? 1) * Math.max(m.w, m.h) * 0.9;
  const spokes = 9;
  const dark: string[] = [];
  const light: string[] = [];
  const rings: [number, number][][] = [[], []];
  for (let i = 0; i < spokes; i++) {
    const a0 = (i / spokes) * Math.PI * 2 + r1(seed + i, 5) * 0.5;
    let px = cx, py = cy, a = a0;
    const pts: [number, number][] = [[px, py]];
    const steps = 7;
    const len = R * (0.55 + 0.45 * r1(seed + i, 6));
    for (let s = 1; s <= steps; s++) {
      const u = s / steps;
      if (u > p) break;
      a += (r1(seed * 3 + i * 11 + s, 7) - 0.5) * 0.55;
      px += (Math.cos(a) * len) / steps;
      py += (Math.sin(a) * len) / steps;
      pts.push([px, py]);
      if (s === 2) rings[0].push([px, py]);
      if (s === 4) rings[1].push([px, py]);
    }
    if (pts.length > 1) {
      const d = `M${pts.map((q) => `${f(q[0])} ${f(q[1])}`).join(" L")}`;
      light.push(`<path d="${d}" stroke="#ffffff" stroke-width="5" opacity="0.75" fill="none" stroke-linejoin="round"/>`);
      dark.push(`<path d="${d}" stroke="#3a3550" stroke-width="2.4" fill="none" stroke-linejoin="round"/>`);
    }
  }
  const ringArt = rings
    .filter((r) => r.length >= 3 && p > 0.45)
    .map((r) => `<path d="M${r.map((q) => `${f(q[0])} ${f(q[1])}`).join(" L")} Z" stroke="#3a3550" stroke-width="2" fill="none" opacity="0.8"/>`)
    .join("");
  const flash = p < 1 ? `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(30 + 60 * p)}" fill="#ffffff" opacity="${(0.7 * (1 - p)).toFixed(2)}"/>` : "";
  return light.join("") + dark.join("") + ringArt + `<circle cx="${f(cx)}" cy="${f(cy)}" r="7" fill="#ffffff" opacity="0.85"/>` + flash;
}

/** Cacos do estouro (coordenadas de cena), `u` segundos depois do estouro. */
export function shardsArt(m: MirrorSpec, u: number, seed: number): string {
  if (u < 0 || u > 1.6) return "";
  const n = 26;
  const cx = m.x + m.w / 2, cy = m.y + m.h / 2;
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const sx = m.x + m.w * r1(seed + i, 11), sy = m.y + m.h * r1(seed + i, 12);
    const dx = sx - cx, dy = sy - cy;
    const dist = Math.hypot(dx, dy) + 1;
    const speed = 500 + 700 * r1(seed + i, 13);
    const px = sx + (dx / dist) * speed * u + (r1(seed + i, 14) - 0.5) * 200 * u;
    const py = sy + (dy / dist) * speed * u * 0.7 + 900 * u * u; // a gravidade puxa os cacos
    const size = (26 + 46 * r1(seed + i, 15)) * (1 + 0.9 * u); // vêm na direção da câmera
    const rot = (r1(seed + i, 16) - 0.5) * 720 * u + r1(seed + i, 17) * 360;
    const op = clamp01(1.25 - u / 1.3);
    const k = r1(seed + i, 18);
    const tri = `M0 ${f(-size)} L${f(size * (0.5 + k * 0.4))} ${f(size * 0.6)} L${f(-size * (0.6 - k * 0.3))} ${f(size * 0.4)} Z`;
    out.push(`<g transform="translate(${f(px)} ${f(py)}) rotate(${f(rot)})" opacity="${op.toFixed(2)}"><path d="${tri}" fill="${k > 0.5 ? "#cfe9ff" : "#a9c8f0"}" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round"/><path d="M${f(-size * 0.1)} ${f(-size * 0.5)} L${f(size * 0.2)} ${f(size * 0.2)}" stroke="#ffffff" stroke-width="3" opacity="0.8"/></g>`);
  }
  // brilhos em cruz
  for (let i = 0; i < 12; i++) {
    const a = r1(seed + i, 21) * Math.PI * 2;
    const d = (200 + 500 * r1(seed + i, 22)) * Math.min(1, u * 2.5);
    const s = (18 + 30 * r1(seed + i, 23)) * Math.sin(Math.min(1, u / 0.9) * Math.PI);
    if (s <= 0.5) continue;
    const x = cx + Math.cos(a) * d * (m.w / m.h + 0.4), y = cy + Math.sin(a) * d * 0.8;
    out.push(`<path d="M${f(x)} ${f(y - s)} L${f(x + s * 0.22)} ${f(y - s * 0.22)} L${f(x + s)} ${f(y)} L${f(x + s * 0.22)} ${f(y + s * 0.22)} L${f(x)} ${f(y + s)} L${f(x - s * 0.22)} ${f(y + s * 0.22)} L${f(x - s)} ${f(y)} L${f(x - s * 0.22)} ${f(y - s * 0.22)} Z" fill="#fffbe6"/>`);
  }
  // clarão no instante do estouro
  if (u < 0.25) out.push(`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(m.w * (0.7 + u * 2))}" ry="${f(m.h * (0.6 + u * 1.5))}" fill="#ffffff" opacity="${(0.85 * (1 - u / 0.25)).toFixed(2)}"/>`);
  return out.join("");
}

function sparkle(x: number, y: number, s: number, color: string, op: number): string {
  return `<path d="M${f(x)} ${f(y - s)} Q${f(x)} ${f(y)} ${f(x + s)} ${f(y)} Q${f(x)} ${f(y)} ${f(x)} ${f(y + s)} Q${f(x)} ${f(y)} ${f(x - s)} ${f(y)} Q${f(x)} ${f(y)} ${f(x)} ${f(y - s)} Z" fill="${color}" opacity="${op.toFixed(2)}"/>`;
}

/** Quanto o brilho mágico está ligado em t (com subida e descida suaves). */
function glowAmount(m: MirrorSpec, t: number): number {
  let g = 0;
  for (const [a, b] of m.glow ?? []) {
    if (t < a - 0.3 || t > b + 0.4) continue;
    g = Math.max(g, clamp01((t - a + 0.3) / 0.3) * clamp01((b + 0.4 - t) / 0.4));
  }
  return g;
}

/**
 * Desenho do espelho no quadro: `reflections` são os grupos (já em coordenadas de tela) dos atores-
 * reflexo. Devolve o bloco a inserir atrás dos atores e o bloco a desenhar por cima de tudo.
 */
export function mirrorBlocks(m: MirrorSpec, t: number, M: Mat6, reflections: string, seed: number): { under: string; over: string } {
  const outline = glassOutline(m);
  const screen = outline.map(([x, y]) => applyMat(M, x, y));
  const cid = `mir-${m.id}`;
  const mat = `matrix(${M.map((v) => +v.toFixed(5)).join(" ")})`;
  const shattered = m.shatter !== undefined && t >= m.shatter;
  const cx = m.x + m.w / 2;

  let inner = "";
  if (shattered) {
    // o vidro estourou: sobra o fundo escuro da moldura com pontas de vidro nas bordas
    const shards = Array.from({ length: 14 }, (_, i) => {
      const side = i % 4;
      const u = r1(seed + i, 31);
      const bx = side < 2 ? m.x + u * m.w : side === 2 ? m.x : m.x + m.w;
      const by = side === 0 ? m.y : side === 1 ? m.y + m.h : m.y + u * m.h;
      const ix = (cx - bx) * (0.12 + 0.12 * r1(seed + i, 32)), iy = (m.y + m.h / 2 - by) * (0.08 + 0.1 * r1(seed + i, 33));
      const wdt = 40 + 50 * r1(seed + i, 34);
      const along = side < 2 ? [wdt, 0] : [0, wdt];
      return `<path d="M${f(bx - along[0])} ${f(by - along[1])} L${f(bx + ix)} ${f(by + iy)} L${f(bx + along[0])} ${f(by + along[1])} Z" fill="#b9d6f2" stroke="#ffffff" stroke-width="2" opacity="0.9"/>`;
    }).join("");
    inner = `<g transform="${mat}"><path d="${pathOf(outline)}" fill="#17131f"/>${shards}</g>`;
  } else {
    const op = m.reflectOpacity ? clamp01(m.reflectOpacity(t)) : 1;
    const glow = glowAmount(m, t);
    const gc = m.glowColor ?? "#b9a6ff";
    const content = m.content ? m.content(t) : "";
    const sheen = `<path d="M${f(m.x + m.w * 0.1)} ${f(m.y)} L${f(m.x + m.w * 0.3)} ${f(m.y)} L${f(m.x - m.w * 0.1)} ${f(m.y + m.h * 0.7)} L${f(m.x - m.w * 0.3)} ${f(m.y + m.h * 0.7)} Z" fill="#ffffff" opacity="0.16"/>` +
      `<path d="M${f(m.x + m.w * 0.42)} ${f(m.y)} L${f(m.x + m.w * 0.5)} ${f(m.y)} L${f(m.x + m.w * 0.1)} ${f(m.y + m.h * 0.8)} L${f(m.x + m.w * 0.02)} ${f(m.y + m.h * 0.8)} Z" fill="#ffffff" opacity="0.12"/>`;
    const tint = `<path d="${pathOf(outline)}" fill="${m.tint ?? "#9fc4e8"}" opacity="${(m.tintOpacity ?? 0.14).toFixed(2)}"/>`;
    let magic = "";
    if (glow > 0) {
      const pulse = 0.75 + 0.25 * Math.sin(t * 9);
      magic += `<defs><radialGradient id="${cid}-g"><stop offset="0" stop-color="#ffffff" stop-opacity="0.32"/><stop offset="0.5" stop-color="${gc}" stop-opacity="0.24"/><stop offset="1" stop-color="${gc}" stop-opacity="0"/></radialGradient></defs>`;
      magic += `<ellipse cx="${f(cx)}" cy="${f(m.y + m.h * 0.45)}" rx="${f(m.w * 0.75)}" ry="${f(m.h * 0.65)}" fill="url(#${cid}-g)" opacity="${(glow * pulse).toFixed(2)}"/>`;
      for (let i = 0; i < 10; i++) {
        const ph = (t * (0.25 + 0.2 * r1(seed + i, 41)) + r1(seed + i, 42)) % 1;
        const x = m.x + m.w * (0.1 + 0.8 * r1(seed + i, 43)) + Math.sin(ph * 6 + i) * 10;
        const y = m.y + m.h * (1 - ph);
        magic += sparkle(x, y, (8 + 14 * r1(seed + i, 44)) * Math.sin(ph * Math.PI), "#fffbe6", glow * 0.95);
      }
    }
    let cracks = "";
    (m.cracks ?? []).forEach((c, i) => {
      if (t < c.at) return;
      cracks += crackArt(m, c, clamp01((t - c.at) / 0.22), seed * 7 + i * 13);
    });
    inner =
      `<g transform="${mat}">${content}</g>` +
      (reflections ? `<g opacity="${op.toFixed(3)}">${reflections}</g>` : "") +
      `<g transform="${mat}">${m.overlay ? m.overlay(t) : ""}${tint}${magic}${sheen}${cracks}</g>`;
  }
  const under = `<clipPath id="${cid}"><path d="${pathOf(screen)}"/></clipPath><g clip-path="url(#${cid})">${inner}</g>`;
  let over = "";
  if (m.shatter !== undefined) over = `<g transform="${mat}">${shardsArt(m, t - m.shatter, seed)}</g>`;
  // halo do brilho mágico em volta da moldura (fora do vidro)
  const glow = shattered ? 0 : glowAmount(m, t);
  let halo = "";
  if (glow > 0) {
    halo = `<defs><radialGradient id="${cid}-h"><stop offset="0.55" stop-color="${m.glowColor ?? "#b9a6ff"}" stop-opacity="0.35"/><stop offset="1" stop-color="${m.glowColor ?? "#b9a6ff"}" stop-opacity="0"/></radialGradient></defs>` +
      `<g transform="${mat}"><ellipse cx="${f(cx)}" cy="${f(m.y + m.h / 2)}" rx="${f(m.w * 0.95)}" ry="${f(m.h * 0.72)}" fill="url(#${cid}-h)" opacity="${glow.toFixed(2)}"/></g>`;
  }
  return { under: halo + under, over };
}
