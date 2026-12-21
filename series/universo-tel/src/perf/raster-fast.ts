/**
 * Performance Engine V4 — fast rasterizer (an independent copy; the engine's Rasterizer in
 * packages/cli/src/raster.ts is untouched and stays the reference path "A").
 *
 * Same protection as the engine's guardOpacity against the resvg panic (an opacity / clip / mask
 * layer whose drawing is entirely off the canvas), at a fraction of the cost:
 *  1. `opacity` on a self-closing shape that only fills (or only strokes) becomes `fill-opacity`
 *     (`stroke-opacity`): the same pixels without a layer (resvg allocates one per opacity group).
 *  2. A guarded element gets a 1.5-px transparent pad placed ON the canvas next to its own drawing
 *     instead of a 2,000,000-unit rect: the layer stays non-empty (no panic) but is the size of the
 *     drawing, not of the canvas. Unknown transforms fall back to the big pad.
 * Measurements: research/PERFORMANCE.md.
 */
import { FontResolver } from "@anime-studio/cli";
import { Resvg } from "/home/user/animeStudio/node_modules/.pnpm/@resvg+resvg-js@2.6.2/node_modules/@resvg/resvg-js/index.js";

/** The engine's pad (kept as the fallback). */
const BIG_PAD = `<rect x="-1000000" y="-1000000" width="2000000" height="2000000" fill="#000" fill-opacity="0"/>`;
const HAS_OPACITY = /\sopacity\s*=|\sstyle\s*=\s*["'][^"']*(?<![-\w])opacity\s*:/;
const HAS_CLIP = /\s(?:clip-path|mask)\s*=/;
const LEAVES = new Set(["path", "circle", "ellipse", "rect", "line", "polyline", "polygon", "use", "image"]);
const NO_PAD = new Set(["defs", "clipPath", "mask", "pattern", "symbol", "marker", "filter", "linearGradient", "radialGradient", "text"]);
const HAS_FILTER = /\sfilter\s*=|\sstyle\s*=\s*["'][^"']*(?<![-\w])filter\s*:/;
/** A colour-only impact filter (ink silhouette): padding inside it changes no pixel, and resvg needs it. */
const IMPACT_FILTER = /\sfilter\s*=\s*["']url\(#impact-/;
const MOVED = /\s(?:opacity|clip-path|mask|transform)\s*=\s*(?:"[^"]*"|'[^']*')/g;
const TAG = /<(\/?)([a-zA-Z][\w:-]*)(\s[^<>]*?)?(\/?)>/g;

function filteredInside(svg: string, from: number): boolean {
  const tags = new RegExp(TAG.source, "g");
  tags.lastIndex = from;
  let depth = 0;
  for (let m = tags.exec(svg); m; m = tags.exec(svg)) {
    if (m[1]) { if (depth-- === 0) return false; continue; }
    if (HAS_FILTER.test(m[3] ?? "")) return true;
    if (!m[4]) depth++;
  }
  return false;
}

export type M6 = [number, number, number, number, number, number];
const I6: M6 = [1, 0, 0, 1, 0, 0];
const mul = (m: M6, n: M6): M6 => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];

/** Parses an SVG transform list; undefined when it holds something not understood. */
export function parseTransform(t: string | undefined): M6 | undefined {
  if (!t || !t.trim()) return I6;
  let m: M6 = I6;
  const re = /\s*(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)\s*,?/y;
  let used = 0;
  for (let x = re.exec(t); x; x = re.exec(t)) {
    used = re.lastIndex;
    const v = x[2]!.split(/[\s,]+/).filter(Boolean).map(Number);
    if (v.some((n) => !Number.isFinite(n))) return undefined;
    let n: M6;
    switch (x[1]) {
      case "matrix": if (v.length !== 6) return undefined; n = v as M6; break;
      case "translate": n = [1, 0, 0, 1, v[0] ?? 0, v[1] ?? 0]; break;
      case "scale": n = [v[0] ?? 1, 0, 0, v[1] ?? v[0] ?? 1, 0, 0]; break;
      case "rotate": {
        const a = ((v[0] ?? 0) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), cx = v[1] ?? 0, cy = v[2] ?? 0;
        n = mul(mul([1, 0, 0, 1, cx, cy], [c, s, -s, c, 0, 0]), [1, 0, 0, 1, -cx, -cy]);
        break;
      }
      case "skewX": n = [1, 0, Math.tan(((v[0] ?? 0) * Math.PI) / 180), 1, 0, 0]; break;
      default: n = [1, Math.tan(((v[0] ?? 0) * Math.PI) / 180), 0, 1, 0, 0];
    }
    m = mul(m, n);
  }
  return t.slice(used).trim() === "" ? m : undefined;
}

const attr = (attrs: string, name: string) => attrs.match(new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)["']`))?.[1];
const NUM = /-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;
/** A point of a shape's own drawing, in its local coordinates. */
function firstPoint(name: string, attrs: string): [number, number] {
  const num = (k: string) => { const v = parseFloat(attr(attrs, k) ?? ""); return Number.isFinite(v) ? v : 0; };
  switch (name) {
    case "path": { const n = (attr(attrs, "d") ?? "").match(NUM); return n && n.length >= 2 ? [+n[0]!, +n[1]!] : [0, 0]; }
    case "rect": case "image": case "use": return [num("x") + num("width") / 2, num("y") + num("height") / 2];
    case "circle": case "ellipse": return [num("cx"), num("cy")];
    case "line": return [num("x1"), num("y1")];
    case "polygon": case "polyline": { const n = (attr(attrs, "points") ?? "").match(NUM); return n && n.length >= 2 ? [+n[0]!, +n[1]!] : [0, 0]; }
    default: return [0, 0];
  }
}

/** `opacity` on a shape with only a fill (or only a stroke) → fill-/stroke-opacity (same pixels, no layer). */
export function foldLeafOpacity(svg: string): string {
  return svg.replace(/<(path|rect|circle|ellipse|polygon|polyline|line)(\s[^<>]*?)\s*\/>/g, (tag, name: string, attrs: string) => {
    const m = attrs.match(/\sopacity\s*=\s*"([\d.eE+-]+)"/);
    if (!m || /\s(?:fill-opacity|stroke-opacity|clip-path|mask|filter|style|marker-start|marker-mid|marker-end)\s*=/.test(attrs)) return tag;
    const fill = attr(attrs, "fill"), stroke = attr(attrs, "stroke");
    const hasFill = name === "line" ? false : fill !== "none";
    const hasStroke = !!stroke && stroke !== "none";
    if (hasFill && hasStroke) return tag;
    if (!hasFill && !hasStroke) return tag;
    return `<${name}${attrs.replace(m[0], hasStroke ? ` stroke-opacity="${m[1]}"` : ` fill-opacity="${m[1]}"`)}/>`;
  });
}

/** guardOpacity's protection with a canvas-local pad (leaf opacity folded first). */
export function guardLayers(input: string): string {
  const svg = foldLeafOpacity(input);
  const clips = !/(?:clipPathUnits|maskContentUnits)\s*=\s*["']objectBoundingBox/.test(svg);
  if (!svg.includes("opacity") && !(clips && (svg.includes("clip-path") || svg.includes("mask")))) return svg;
  const vb = svg.match(/<svg\b[^>]*\sviewBox\s*=\s*["']\s*([-\d.]+)[\s,]+([-\d.]+)[\s,]+([-\d.]+)[\s,]+([-\d.]+)/);
  const X0 = vb ? +vb[1]! : 0, Y0 = vb ? +vb[2]! : 0;
  const W = vb ? +vb[3]! : +(svg.match(/<svg\b[^>]*\swidth="([\d.]+)"/)?.[1] ?? 0), H = vb ? +vb[4]! : +(svg.match(/<svg\b[^>]*\sheight="([\d.]+)"/)?.[1] ?? 0);
  const padNear = (m: M6 | undefined, p: [number, number] | undefined): string => {
    const det = m ? m[0] * m[3] - m[1] * m[2] : 0;
    if (!W || !H || !m || !p || !Number.isFinite(det) || Math.abs(det) < 1e-12) return BIG_PAD;
    const sx = m[0] * p[0] + m[2] * p[1] + m[4], sy = m[1] * p[0] + m[3] * p[1] + m[5];
    const cx = Math.min(X0 + W - 2, Math.max(X0 + 2, sx)), cy = Math.min(Y0 + H - 2, Math.max(Y0 + 2, sy));
    const dx = cx - m[4], dy = cy - m[5];
    const lx = (m[3] * dx - m[2] * dy) / det, ly = (-m[1] * dx + m[0] * dy) / det;
    const s = 1.5 / Math.sqrt(Math.abs(det));
    const f = (v: number) => +v.toPrecision(8);
    return `<rect x="${f(lx - s / 2)}" y="${f(ly - s / 2)}" width="${f(s)}" height="${f(s)}" fill="#000" fill-opacity="0"/>`;
  };
  /** The first drawn leaf inside the element whose content starts at `from`, in that element's coordinates. */
  const firstInside = (from: number): [number, number] | undefined => {
    const tags = new RegExp(TAG.source, "g");
    tags.lastIndex = from;
    const stack: M6[] = [I6];
    let skip = 0;
    for (let x = tags.exec(svg); x; x = tags.exec(svg)) {
      const closing = x[1], name = x[2]!, attrs = x[3] ?? "", self = x[4];
      if (closing) { if (skip) skip--; else if (stack.length === 1) return undefined; else stack.pop(); continue; }
      if (skip || NO_PAD.has(name)) { if (!self) skip++; continue; }
      const t = parseTransform(attr(attrs, "transform"));
      if (!t) return undefined;
      const m = mul(stack[stack.length - 1]!, t);
      if (LEAVES.has(name)) { const p = firstPoint(name, attrs); return [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]]; }
      if (!self) stack.push(m);
    }
    return undefined;
  };
  const open: { pad: boolean; m: M6 | undefined }[] = [];
  return svg.replace(TAG, (tag, closing: string, name: string, attrs = "", self: string, offset: number) => {
    if (closing) { open.pop(); return tag; }
    const top = open[open.length - 1];
    const allowed = top ? top.pad : true;
    const ctm = top ? top.m : I6;
    const own = name === "svg" ? I6 : parseTransform(attr(attrs, "transform"));
    const m = ctm && own ? mul(ctm, own) : undefined;
    const padHere = allowed && !NO_PAD.has(name) && !(HAS_FILTER.test(attrs) && !IMPACT_FILTER.test(attrs));
    const guarded = HAS_OPACITY.test(attrs) || (clips && HAS_CLIP.test(attrs));
    const filtered = guarded && padHere && name === "g" && !self && filteredInside(svg, offset + tag.length);
    if (!self) open.push({ pad: padHere && !filtered, m });
    if (!guarded || !padHere || filtered) return tag;
    if (name === "g" && !self) return `${tag}${padNear(m, firstInside(offset + tag.length))}`;
    if (self && LEAVES.has(name)) {
      const moved: string[] = (attrs.match(MOVED) ?? []).filter((a: string) => clips || !/^\s*(?:clip-path|mask)/.test(a));
      // a blend mode goes with the opacity onto the group (inside the isolated group it would blend with nothing)
      const blend = attrs.match(/\sstyle\s*=\s*"[^"]*mix-blend-mode[^"]*"/)?.[0];
      if (blend) moved.push(blend);
      if (!moved.some((a: string) => !/^\s*transform/.test(a))) return tag;
      return `<g${moved.join("")}>${padNear(m, firstPoint(name, attrs))}<${name}${moved.reduce((rest: string, a: string) => rest.replace(a, ""), attrs)}/></g>`;
    }
    return tag;
  });
}

/**
 * A filter applied to a drawing much larger than the frame (the depth blur of a set layer) is
 * computed by resvg over the whole drawing. Its region is cut to the visible canvas plus a margin
 * of 3σ (where a Gaussian has no reach left): the same pixels on the canvas, a fraction of the work.
 * Only filters used once, made of blur / colour primitives, under a known transform.
 */
const SAFE_PRIMS = new Set(["feGaussianBlur", "feColorMatrix", "feComponentTransfer", "feFuncR", "feFuncG", "feFuncB", "feFuncA", "feComposite", "feMerge", "feMergeNode", "feBlend", "feFlood"]);
export function clipFilterRegions(svg: string): string {
  if (!svg.includes("<filter")) return svg;
  const vb = svg.match(/<svg\b[^>]*\sviewBox\s*=\s*["']\s*([-\d.]+)[\s,]+([-\d.]+)[\s,]+([-\d.]+)[\s,]+([-\d.]+)/);
  if (!vb) return svg;
  const [X0, Y0, W, H] = vb.slice(1, 5).map(Number) as [number, number, number, number];
  const uses = new Map<string, number>();
  for (const m of svg.matchAll(/\sfilter\s*=\s*["']url\(#([^)]+)\)["']/g)) uses.set(m[1]!, (uses.get(m[1]!) ?? 0) + 1);
  // filter definitions: safe? max σ
  const defs = new Map<string, number>();
  for (const m of svg.matchAll(/<filter\b([^>]*)>([\s\S]*?)<\/filter>/g)) {
    const id = attr(m[1]!, "id");
    if (!id || uses.get(id) !== 1 || /filterUnits\s*=\s*["']userSpaceOnUse|primitiveUnits\s*=\s*["']objectBoundingBox/.test(m[1]!)) continue;
    const prims = [...m[2]!.matchAll(/<([a-zA-Z]+)/g)].map((x) => x[1]!);
    if (!prims.every((p) => SAFE_PRIMS.has(p))) continue;
    let sigma = 0;
    for (const b of m[2]!.matchAll(/stdDeviation\s*=\s*["']([^"']+)["']/g)) sigma = Math.max(sigma, ...b[1]!.split(/[\s,]+/).map(Number));
    if (!Number.isFinite(sigma)) continue;
    defs.set(id, sigma);
  }
  if (!defs.size) return svg;
  // the transform of the one element using each filter
  const region = new Map<string, string>();
  const stack: (M6 | undefined)[] = [];
  const tags = new RegExp(TAG.source, "g");
  for (let x = tags.exec(svg); x; x = tags.exec(svg)) {
    const closing = x[1], name = x[2]!, attrs = x[3] ?? "", self = x[4];
    if (closing) { stack.pop(); continue; }
    const top = stack.length ? stack[stack.length - 1] : I6;
    const own = name === "svg" ? I6 : parseTransform(attr(attrs, "transform"));
    const m = top && own ? mul(top, own) : undefined;
    const fid = attrs.match(/\sfilter\s*=\s*["']url\(#([^)]+)\)["']/)?.[1];
    if (fid && defs.has(fid) && m) {
      const det = m[0] * m[3] - m[1] * m[2];
      if (Math.abs(det) > 1e-12) {
        const scale = Math.sqrt(Math.abs(det)), margin = 3 * defs.get(fid)! + 4 / scale;
        const inv = (px: number, py: number) => { const dx = px - m[4], dy = py - m[5]; return [(m[3] * dx - m[2] * dy) / det, (-m[1] * dx + m[0] * dy) / det]; };
        const pts = [inv(X0, Y0), inv(X0 + W, Y0), inv(X0, Y0 + H), inv(X0 + W, Y0 + H)];
        const xs = pts.map((p) => p[0]!), ys = pts.map((p) => p[1]!);
        const f = (v: number) => +v.toPrecision(9);
        const x0 = Math.min(...xs) - margin, y0 = Math.min(...ys) - margin, x1 = Math.max(...xs) + margin, y1 = Math.max(...ys) + margin;
        region.set(fid, ` filterUnits="userSpaceOnUse" x="${f(x0)}" y="${f(y0)}" width="${f(x1 - x0)}" height="${f(y1 - y0)}"`);
      }
    }
    if (!self) stack.push(m);
  }
  return svg.replace(/<filter\b([^>]*)>/g, (tag, a: string) => {
    const id = attr(a, "id");
    const r = id ? region.get(id) : undefined;
    if (!r) return tag;
    return `<filter${a.replace(/\s(?:x|y|width|height|filterUnits)\s*=\s*["'][^"']*["']/g, "")}${r}>`;
  });
}

/**
 * Pacote 1 (depth of field): the engine writes a layer's depth blur as CSS `filter:blur(Npx)`, whose
 * filter region is the layer's whole box. Wide set layers (≈4–5k px after the camera zoom) make resvg
 * panic (geom.rs IntRect unwrap). Each CSS blur becomes an SVG blur filter whose region is the frame
 * (user space, small margin): same picture inside the frame, bounded work, no panic.
 */
export function boundCssBlur(svg: string): string {
  if (!svg.includes("filter:blur(")) return svg;
  const vb = /<svg\b[^>]*viewBox="([-\d.]+)[ ,]+([-\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)"/.exec(svg);
  const [x, y, w, h] = vb ? vb.slice(1).map(Number) : [0, 0, 1080, 1920];
  const used = new Set<string>();
  const out = svg.replace(/style="filter:\s*blur\(([\d.]+)px\)\s*;?"/g, (_m, n: string) => { used.add(n); return `filter="url(#cssb-${n.replace(".", "_")})"`; });
  if (!used.size) return svg;
  const m = 40;
  const defs = [...used].map((n) => `<filter id="cssb-${n.replace(".", "_")}" filterUnits="userSpaceOnUse" x="${x! - m}" y="${y! - m}" width="${w! + 2 * m}" height="${h! + 2 * m}"><feGaussianBlur stdDeviation="${n}"/></filter>`).join("");
  return out.replace(/(<svg\b[^>]*>)/, `$1<defs>${defs}</defs>`);
}

/** Local bounding box of a clip shape (path/rect/circle/ellipse), or undefined when not understood. */
export function shapeBox(name: string, attrs: string): [number, number, number, number] | undefined {
  const n = (k: string) => Number(attr(attrs, k) ?? 0);
  if (name === "rect") return [n("x"), n("y"), n("x") + n("width"), n("y") + n("height")];
  if (name === "circle") return [n("cx") - n("r"), n("cy") - n("r"), n("cx") + n("r"), n("cy") + n("r")];
  if (name === "ellipse") return [n("cx") - n("rx"), n("cy") - n("ry"), n("cx") + n("rx"), n("cy") + n("ry")];
  if (name !== "path") return undefined;
  const d = attr(attrs, "d"); if (!d) return undefined;
  let x = 0, y = 0, sx = 0, sy = 0, pad = 0;
  const xs: number[] = [], ys: number[] = [];
  const arity: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
  for (const seg of d.matchAll(/([MLHVCSQTAZmlhvcsqtaz])([^MLHVCSQTAZmlhvcsqtaz]*)/g)) {
    const c = seg[1]!, C = c.toUpperCase(), rel = c !== C, v = (seg[2]!.match(NUM) ?? []).map(Number), k = arity[C]!;
    if (C === "Z") { x = sx; y = sy; continue; }
    if (!k || v.length % k) return undefined;
    for (let i = 0; i < v.length; i += k) {
      const a = v.slice(i, i + k);
      if (C === "H") x = rel ? x + a[0]! : a[0]!;
      else if (C === "V") y = rel ? y + a[0]! : a[0]!;
      else {
        if (C === "A") pad = Math.max(pad, Math.abs(a[0]!), Math.abs(a[1]!));
        else for (let j = 0; j + 1 < k - 2; j += 2) { xs.push(rel ? x + a[j]! : a[j]!); ys.push(rel ? y + a[j + 1]! : a[j + 1]!); }
        x = rel ? x + a[k - 2]! : a[k - 2]!; y = rel ? y + a[k - 1]! : a[k - 1]!;
      }
      xs.push(x); ys.push(y);
      if (C === "M") { sx = x; sy = y; }
    }
  }
  if (!xs.length) return undefined;
  return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
}

/**
 * Pacote 1: a clipped group lying wholly outside the frame, inside a blurred layer, makes resvg
 * panic (empty clip ∩ filter region → IntRect unwrap). Such groups draw nothing on the frame: they
 * are dropped. Only groups whose clip shape and full transform chain are understood are touched.
 */
export function cullOffscreenClips(svg: string, margin = 80): string {
  if (!svg.includes("clip-path") || !svg.includes("filter")) return svg;
  const vb = svg.match(/<svg\b[^>]*\sviewBox\s*=\s*["']\s*([-\d.]+)[\s,]+([-\d.]+)[\s,]+([-\d.]+)[\s,]+([-\d.]+)/);
  if (!vb) return svg;
  const [X0, Y0, W, H] = vb.slice(1, 5).map(Number) as [number, number, number, number];
  const clips = new Map<string, [number, number, number, number]>();
  for (const m of svg.matchAll(/<clipPath\b([^>]*)>\s*<(path|rect|circle|ellipse)\b([^>]*?)\/?>\s*<\/clipPath>/g)) {
    const id = attr(m[1]!, "id"), b = shapeBox(m[2]!, m[3]!);
    if (id && b && !/clipPathUnits\s*=\s*["']objectBoundingBox/.test(m[1]!) && !/\stransform=/.test(m[3]!)) clips.set(id, b);
  }
  if (!clips.size) return svg;
  const cuts: [number, number][] = [];
  const stack: { m: M6 | undefined; cut?: number }[] = [];
  const tags = new RegExp(TAG.source, "g");
  for (let x = tags.exec(svg); x; x = tags.exec(svg)) {
    const closing = x[1], name = x[2]!, attrs = x[3] ?? "", self = x[4];
    if (closing) { const top = stack.pop(); if (top?.cut !== undefined) cuts.push([top.cut, x.index + x[0].length]); continue; }
    const top = stack.length ? stack[stack.length - 1]!.m : I6;
    const own = name === "svg" ? I6 : parseTransform(attr(attrs, "transform"));
    const m = top && own ? mul(top, own) : undefined;
    let cut: number | undefined;
    const cid = name === "g" ? attrs.match(/\sclip-path\s*=\s*["']url\(#([^)]+)\)["']/)?.[1] : undefined;
    if (cid && m && clips.has(cid) && !self) {
      const [a, b, c, d] = clips.get(cid)!;
      const pts = [[a, b], [c, b], [a, d], [c, d]].map(([px, py]) => [m[0] * px! + m[2] * py! + m[4], m[1] * px! + m[3] * py! + m[5]]);
      const xs = pts.map((p) => p[0]!), ys = pts.map((p) => p[1]!);
      if (Math.max(...xs) < X0 - margin || Math.min(...xs) > X0 + W + margin || Math.max(...ys) < Y0 - margin || Math.min(...ys) > Y0 + H + margin) cut = x.index;
    }
    if (!self) stack.push({ m, cut });
  }
  if (!cuts.length) return svg;
  // outermost cuts only, applied from the end
  const keep = cuts.sort((p, q) => p[0] - q[0]).filter((c, i, a) => !a.some((o, j) => j !== i && o[0] <= c[0] && o[1] >= c[1] && (o[0] !== c[0] || o[1] !== c[1])));
  let out = svg;
  for (const [s0, s1] of keep.reverse()) out = out.slice(0, s0) + out.slice(s1);
  return out;
}

/** Drop-in for the engine's Rasterizer (same options and output) using guardLayers. */
export class FastRasterizer {
  readonly fonts: FontResolver;
  constructor(private opts: { width: number; height: number; fonts?: string[] }) { this.fonts = new FontResolver(opts.fonts); }
  render(svg: string) {
    return new Resvg(guardLayers(process.env.NOCLIPF ? boundCssBlur(cullOffscreenClips(svg)) : clipFilterRegions(boundCssBlur(cullOffscreenClips(svg)))), { fitTo: { mode: "width", value: this.opts.width }, font: this.fonts.fontOptions(svg), shapeRendering: 2, textRendering: 1, imageRendering: 0 }).render();
  }
  rgba(svg: string): Buffer {
    const img = this.render(svg), { width, height } = this.opts;
    if (img.width === width && img.height === height) return img.pixels;
    const out = Buffer.alloc(width * height * 4), rows = Math.min(height, img.height), cols = Math.min(width, img.width) * 4;
    for (let y = 0; y < rows; y++) img.pixels.copy(out, y * width * 4, y * img.width * 4, y * img.width * 4 + cols);
    return out;
  }
  png(svg: string): Buffer { return this.render(svg).asPng(); }
}
