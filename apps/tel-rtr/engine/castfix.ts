/**
 * Episódio dos espelhos — detalhes de figurino que o kit não tem, desenhados no SVG de cada quadro
 * (fora do motor, como engine/svgfix.ts):
 *  - a mecha azul do cabelo do Tel (e do Tel do futuro): uma faixa inclinada recortada pela forma do
 *    próprio cabelo, então acompanha a cabeça em todas as vistas e expressões;
 *  - a roupa rasgada do Tel do futuro: rasgos com a pele aparecendo e manchas, recortados pela forma
 *    da camiseta e da calça.
 * O ator é reconhecido pelo personagem que ele desenha (`chars`: id do ator → personagem).
 */
import { ALL_LOOKS } from "./cast";
import { type Box, actorIds, groupEnd, pathBox } from "./svgutil";

const INK = "#2b2330";
const STREAK = "#2f7fe6";
const STREAK_HI = "#7cc0ff";

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

let uid = 0;

/** Desenho extra recortado pela forma de um caminho, inserido logo depois dele (mesmo espaço). */
function clipped(tag: string, inner: (b: Box) => string, minArea = 0): string {
  const d = attr(tag, "d");
  if (!d) return tag;
  const b = pathBox(d);
  if ((b[2] - b[0]) * (b[3] - b[1]) < minArea) return tag;
  const id = `tcf${uid++}`;
  const stroke = attr(tag, "stroke");
  const re = stroke ? `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${attr(tag, "stroke-width") ?? 3}" stroke-linejoin="round"/>` : "";
  return `${tag}<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner(b)}</g>${re}`;
}

const pts = (b: Box, list: [number, number][]) => list.map(([u, v]) => `${(b[0] + u * (b[2] - b[0])).toFixed(1)} ${(b[1] + v * (b[3] - b[1])).toFixed(1)}`).join(" L");

function streak(b: Box): string {
  return `<path d="M${pts(b, [[0.3, -0.05], [0.47, -0.05], [0.41, 1.05], [0.22, 1.05]])} Z" fill="${STREAK}"/>` +
    `<path d="M${pts(b, [[0.36, -0.05], [0.4, -0.05], [0.33, 1.05], [0.29, 1.05]])} Z" fill="${STREAK_HI}" opacity="0.8"/>`;
}

/** Um rasgo serrilhado em (u, v) da caixa, tamanho s (fração da largura). */
function tear(b: Box, u: number, v: number, s: number, skin: string, seed: number): string {
  const w = b[2] - b[0];
  const cx = b[0] + u * w, cy = b[1] + v * (b[3] - b[1]);
  const r = s * w;
  const n = 9;
  const p = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = i % 2 ? 0.45 + 0.2 * Math.abs(Math.sin(seed * 7 + i)) : 1;
    return `${(cx + Math.cos(a) * r * k * 1.25).toFixed(1)} ${(cy + Math.sin(a) * r * k * 0.8).toFixed(1)}`;
  });
  return `<path d="M${p.join(" L")} Z" fill="${skin}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
}

function smudge(b: Box, u: number, v: number, s: number): string {
  const w = b[2] - b[0];
  return `<ellipse cx="${(b[0] + u * w).toFixed(1)}" cy="${(b[1] + v * (b[3] - b[1])).toFixed(1)}" rx="${(s * w).toFixed(1)}" ry="${(s * w * 0.6).toFixed(1)}" fill="#2a1d18" opacity="0.22"/>`;
}

/** A máscara preta de ladrão (faixa nos olhos com as pontas amarradas), recortada pela cabeça. */
export const MASCARA = { v0: 0.4, v1: 0.6 };
function mascara(b: Box): string {
  const y0 = b[1] + MASCARA.v0 * (b[3] - b[1]), y1 = b[1] + MASCARA.v1 * (b[3] - b[1]);
  return `<path d="M${b[0] - 10} ${y0.toFixed(1)} Q${((b[0] + b[2]) / 2).toFixed(1)} ${(y0 - 8).toFixed(1)} ${b[2] + 10} ${y0.toFixed(1)} V${y1.toFixed(1)} Q${((b[0] + b[2]) / 2).toFixed(1)} ${(y1 + 6).toFixed(1)} ${b[0] - 10} ${y1.toFixed(1)} Z" fill="#1c1a22"/>`;
}

function fixActor(g: string, char: string): string {
  const look = ALL_LOOKS[char];
  if (!look) return g;
  if (char === "ladrao") {
    const skin = look.skin.toLowerCase();
    return g.replace(/<path\b[^>]*>/g, (tag) => (attr(tag, "fill")?.toLowerCase() === skin ? clipped(tag, mascara, 5000) : tag));
  }
  const hair = look.hairColor.toLowerCase();
  const top = look.topColor.toLowerCase();
  const bottom = look.bottomColor.toLowerCase();
  const future = char === "telF";
  return g.replace(/<path\b[^>]*>/g, (tag) => {
    const fill = attr(tag, "fill")?.toLowerCase();
    if (fill === hair) return clipped(tag, streak, 200);
    if (future && fill === top) {
      return clipped(tag, (b) => tear(b, 0.3, 0.3, 0.12, "#b9876a", 1) + tear(b, 0.7, 0.62, 0.1, "#b9876a", 2) + tear(b, 0.42, 0.9, 0.09, "#b9876a", 3) + smudge(b, 0.62, 0.25, 0.14) + smudge(b, 0.25, 0.72, 0.12), 1500);
    }
    if (future && fill === bottom) return clipped(tag, (b) => tear(b, 0.5, 0.5, 0.16, "#b9876a", 4) + smudge(b, 0.45, 0.8, 0.2), 1500);
    return tag;
  });
}

/** Aplica os detalhes de figurino a todos os atores do quadro. `chars`: id do ator → personagem. */
export function castFix(svg: string, chars: Record<string, string> = {}): string {
  uid = 0;
  let out = svg;
  for (const id of actorIds(svg)) {
    const char = chars[id] ?? id.replace(/\d+$/, "");
    if (!["tel", "telF", "telC", "ladrao"].includes(char)) continue;
    const start = out.indexOf(`<g id="actor-art-${id}"`);
    const end = groupEnd(out, start);
    out = out.slice(0, start) + fixActor(out.slice(start, end), char) + out.slice(end);
  }
  return out;
}
