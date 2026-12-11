/**
 * Utilidades de SVG para os pós-processos do app (castfix, espelhos): achar um grupo `<g>` inteiro
 * (com os filhos) e a caixa de um caminho. O SVG vem do `frameToSVG` do motor, que escreve só
 * comandos absolutos (M/L/C/Q/Z): basta um varredor simples de tags.
 */
import { flatten } from "./svgfix";

/** Início e fim (exclusivo) do elemento `<g ...>` que começa em `start`, com todos os filhos. */
export function groupEnd(svg: string, start: number): number {
  const re = /<(\/?)g\b[^>]*?(\/?)>/g;
  re.lastIndex = start;
  let depth = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(svg))) {
    if (m[1]) depth--;
    else if (!m[2]) depth++;
    if (depth === 0) return m.index + m[0].length;
  }
  return svg.length;
}

/** O grupo de um ator (`<g id="actor-art-ID" ...>…</g>`), ou null. */
export function actorGroup(svg: string, id: string): { start: number; end: number } | null {
  const start = svg.indexOf(`<g id="actor-art-${id}"`);
  if (start < 0) return null;
  return { start, end: groupEnd(svg, start) };
}

/** Ids de todos os atores desenhados no quadro, na ordem de desenho. */
export function actorIds(svg: string): string[] {
  return [...svg.matchAll(/<g id="actor-art-([^"]+)"/g)].map((m) => m[1]);
}

export type Box = [number, number, number, number];

export function pathBox(d: string): Box {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const s of flatten(d)) for (const [x, y] of s.pts) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  return [x0, y0, x1, y1];
}

export function unionBox(a: Box | null, b: Box): Box {
  return a ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : b;
}

/** Matriz SVG `matrix(a b c d e f)` → números. */
export type Mat6 = [number, number, number, number, number, number];
export function parseMatrix(s: string): Mat6 {
  const n = s.split(/[\s,]+/).filter(Boolean).map(Number);
  return [n[0], n[1], n[2], n[3], n[4], n[5]];
}
export const applyMat = (m: Mat6, x: number, y: number): [number, number] => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
