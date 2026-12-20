/**
 * Night grade for any set: `setOptions.dark` (0..1, true = 1) re-grades every colour of the layers
 * towards a blue night (a per-channel multiply, no SVG filter: cheap to raster), so day sets (bakery, bedroom,
 * kitchen, classroom…) serve EP05's night story without new art. Lit things stay readable because
 * the matrix keeps a share of the original colour. Sets with a native night (`night: true` on rua)
 * do not need it.
 */
type Layer = { id: string; z: number; art?: unknown };

export function nightTint(o: Record<string, any>, art: { background: string; layers: unknown[] }): { background: string; layers: unknown[] } {
  const k = o.dark === true ? 1 : Number(o.dark) || 0;
  if (k <= 0) return art;
  const grade = (svg: string) => svg.replace(/"(white|#fff)"/gi, '"#ffffff"').replace(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi, (m) => darken(m, k));
  const layers = (art.layers as Layer[]).map((l) => (typeof l.art !== "string" ? l : { ...l, art: grade(l.art) }));
  return { background: darken(art.background, k), layers };
}

function darken(hex: string, k: number): string {
  let h = /^#([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(hex)?.[1];
  if (!h) return hex;
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  const v = parseInt(h, 16), f = [1 - 0.58 * k, 1 - 0.5 * k, 1 - 0.2 * k];
  const c = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map((x, i) => Math.min(255, Math.round(x * f[i]! + (i === 2 ? 13 * k : 0))));
  return `#${c.map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}
