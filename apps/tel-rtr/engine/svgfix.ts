/**
 * Motor Tel RTR V1.1 — correção de desenho aplicada no SVG de cada quadro, fora do motor.
 *
 * Os sólidos do motor (saia, por exemplo) são preenchidos com `fill-rule="evenodd"`. Na passada da
 * caminhada a saia da Lia dobra sobre si mesma: a área dobrada vira um "buraco" da cor do fundo e o
 * contorno de tinta desenha um laço no meio do tecido (visível na V1). Aqui, só nas cores da saia:
 *  1. o preenchimento passa a `nonzero` (a dobra fica cheia);
 *  2. o traço de contorno da saia perde as ilhas pequenas internas e os laços pequenos (a dobra some do contorno).
 * O resto do desenho continua exatamente como o motor faz.
 */
import { LOOKS } from "./cast";

/** Cores de sólidos que se dobram (preenchimento e sombra da saia). */
export const NONZERO_FILLS = [LOOKS.lia.bottomColor as string, "#283d62"].map((c) => c.toLowerCase());

type P = [number, number];

/** Converte `d` (M/L/C/Q/Z absolutos, como o motor escreve) em polilinhas (uma por subcaminho). */
export function flatten(d: string): { pts: P[]; closed: boolean }[] {
  const tok = d.match(/[MLCQZ]|-?\d*\.?\d+(?:e-?\d+)?/gi) ?? [];
  const out: { pts: P[]; closed: boolean }[] = [];
  let cur: P = [0, 0];
  let sub: { pts: P[]; closed: boolean } | null = null;
  let i = 0;
  const num = () => Number(tok[i++]);
  let cmd = "";
  while (i < tok.length) {
    if (/^[MLCQZ]$/i.test(tok[i])) cmd = tok[i++].toUpperCase();
    if (cmd === "M") {
      cur = [num(), num()];
      sub = { pts: [cur], closed: false };
      out.push(sub);
      cmd = "L";
    } else if (cmd === "L") {
      cur = [num(), num()];
      sub?.pts.push(cur);
    } else if (cmd === "C") {
      const a: P = [num(), num()], b: P = [num(), num()], e: P = [num(), num()], s = cur;
      for (let k = 1; k <= 8; k++) {
        const t = k / 8, u = 1 - t;
        sub?.pts.push([u * u * u * s[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * e[0], u * u * u * s[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * e[1]]);
      }
      cur = e;
    } else if (cmd === "Q") {
      const a: P = [num(), num()], e: P = [num(), num()], s = cur;
      for (let k = 1; k <= 4; k++) {
        const t = k / 4, u = 1 - t;
        sub?.pts.push([u * u * s[0] + 2 * u * t * a[0] + t * t * e[0], u * u * s[1] + 2 * u * t * a[1] + t * t * e[1]]);
      }
      cur = e;
    } else if (cmd === "Z") {
      if (sub) sub.closed = true;
      cmd = "";
    } else i++; // comando desconhecido: ignora o número
  }
  return out;
}

function cross(p: P, q: P, r: P, s: P): P | null {
  const d1x = q[0] - p[0], d1y = q[1] - p[1], d2x = s[0] - r[0], d2y = s[1] - r[1];
  const den = d1x * d2y - d1y * d2x;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((r[0] - p[0]) * d2y - (r[1] - p[1]) * d2x) / den;
  const u = ((r[0] - p[0]) * d1y - (r[1] - p[1]) * d1x) / den;
  return t > 0 && t < 1 && u > 0 && u < 1 ? [p[0] + t * d1x, p[1] + t * d1y] : null;
}

/** Remove laços pequenos (≤ 22% do perímetro) onde a linha cruza a si mesma. */
function dropLoops(pts: P[], closed: boolean): { pts: P[]; changed: boolean } {
  const ring = closed ? [...pts, pts[0]] : pts.slice();
  const len = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  let changed = false;
  for (let guard = 0; guard < 6; guard++) {
    let total = 0;
    for (let k = 1; k < ring.length; k++) total += len(ring[k - 1], ring[k]);
    let cut: { i: number; j: number; x: P } | null = null;
    for (let a = 0; a < ring.length - 1 && !cut; a++) {
      let run = 0;
      for (let b = a + 2; b < ring.length - 1; b++) {
        run += len(ring[b - 1], ring[b]);
        if (run > total * 0.22) break;
        const x = cross(ring[a], ring[a + 1], ring[b], ring[b + 1]);
        if (x) { cut = { i: a, j: b, x }; break; }
      }
    }
    if (!cut) break;
    ring.splice(cut.i + 1, cut.j - cut.i, cut.x);
    changed = true;
  }
  if (closed) ring.pop();
  return { pts: ring, changed };
}

function untangleD(d: string): string | null {
  const subs = flatten(d);
  const box = (pts: P[]) => pts.reduce<[number, number, number, number]>((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [Infinity, Infinity, -Infinity, -Infinity]);
  const boxes = subs.map((s) => box(s.pts));
  const area = (b: number[]) => (b[2] - b[0]) * (b[3] - b[1]);
  // ilhas pequenas dentro do contorno principal: a dobra do tecido vista "de dentro" — some do traço
  const inner = boxes.map((b, i) => boxes.some((o, j) => j !== i && area(b) < 0.15 * area(o) && b[0] >= o[0] && b[1] >= o[1] && b[2] <= o[2] && b[3] <= o[3]));
  let changed = inner.some(Boolean);
  const parts = subs.flatMap((s, i) => {
    if (inner[i]) return [];
    const r = dropLoops(s.pts, s.closed);
    changed ||= r.changed;
    return ["M" + r.pts.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(" L") + (s.closed ? " Z" : "")];
  });
  return changed ? parts.join(" ") : null;
}

type Box = [number, number, number, number];
function bbox(d: string): Box {
  const n = (d.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) ?? []).map(Number);
  const b: Box = [Infinity, Infinity, -Infinity, -Infinity];
  for (let k = 0; k + 1 < n.length; k += 2) {
    b[0] = Math.min(b[0], n[k]); b[2] = Math.max(b[2], n[k]);
    b[1] = Math.min(b[1], n[k + 1]); b[3] = Math.max(b[3], n[k + 1]);
  }
  return b;
}
/** O traço cobre a mesma área do preenchimento da saia (é o contorno dela). */
function sameArea(a: Box, b: Box): boolean {
  const tol = 0.06 * Math.max(a[2] - a[0], a[3] - a[1]);
  return Math.abs(a[0] - b[0]) < tol && Math.abs(a[2] - b[2]) < tol && Math.abs(a[3] - b[3]) < tol && b[3] - b[1] > 0.8 * (a[3] - a[1]);
}

const TAG_RE = /<(path|g)\b[^>]*>/g;

export function fixFrameSvg(svg: string): string {
  // caixas dos preenchimentos da saia do personagem atual (zera a cada personagem)
  let skirts: Box[] = [];
  return svg.replace(TAG_RE, (tag, name: string) => {
    if (name === "g") {
      if (tag.includes('id="actor-art-')) skirts = [];
      return tag;
    }
    const d = / d="([^"]*)"/.exec(tag)?.[1];
    const fill = /\sfill="(#[0-9a-fA-F]{3,8})"/.exec(tag)?.[1]?.toLowerCase();
    if (fill) {
      if (!NONZERO_FILLS.includes(fill)) return tag;
      if (d) skirts.push(bbox(d));
      return tag.replace('fill-rule="evenodd"', 'fill-rule="nonzero"');
    }
    if (d && skirts.length && tag.includes('fill="none"') && tag.includes("stroke=")) {
      const b = bbox(d);
      if (!skirts.some((a) => sameArea(a, b))) return tag;
      const nd = untangleD(d);
      return nd ? tag.replace(/ d="[^"]*"/, ` d="${nd}"`) : tag;
    }
    return tag;
  });
}
