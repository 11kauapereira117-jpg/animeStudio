/**
 * Exact text widths from a font file (OpenType / TrueType), so captions can be laid out before
 * they are rasterised: the advance widths are read from the font's own `cmap` (format 4 or 12) and
 * `hmtx` tables. No dependency, no kerning (captions are short, bold and upper-case: kerning moves
 * a word by a few pixels at most; the layout keeps a margin for it).
 */
import { readFileSync } from "node:fs";

export interface FontMetrics {
  unitsPerEm: number;
  /** Width of `text` at `size` px. */
  width(text: string, size: number): number;
}

const cache = new Map<string, FontMetrics>();

export function fontMetrics(file: string): FontMetrics {
  const hit = cache.get(file);
  if (hit) return hit;
  const b = readFileSync(file);
  const u16 = (o: number) => b.readUInt16BE(o), u32 = (o: number) => b.readUInt32BE(o), i16 = (o: number) => b.readInt16BE(o);
  const tables = new Map<string, number>();
  const n = u16(4);
  for (let i = 0; i < n; i++) tables.set(b.toString("latin1", 12 + i * 16, 16 + i * 16), u32(12 + i * 16 + 8));
  const need = (t: string) => { const o = tables.get(t); if (o === undefined) throw new Error(`font ${file}: no ${t} table`); return o; };
  const unitsPerEm = u16(need("head") + 18);
  const nMetrics = u16(need("hhea") + 34);
  const hmtx = need("hmtx");
  const advance = (g: number) => u16(hmtx + 4 * Math.min(g, nMetrics - 1));
  // cmap: prefer a full-Unicode table (format 12), else the BMP one (format 4).
  const cmap = need("cmap");
  let f4 = -1, f12 = -1;
  for (let i = 0; i < u16(cmap + 2); i++) {
    const pid = u16(cmap + 4 + i * 8), eid = u16(cmap + 6 + i * 8), off = cmap + u32(cmap + 8 + i * 8);
    const fmt = u16(off);
    if (fmt === 12 && (pid === 3 || pid === 0)) f12 = off;
    if (fmt === 4 && ((pid === 3 && eid === 1) || pid === 0)) f4 = off;
  }
  const glyph = (cp: number): number => {
    if (f12 >= 0) {
      const groups = u32(f12 + 12);
      for (let g = 0; g < groups; g++) {
        const o = f12 + 16 + g * 12, s = u32(o), e = u32(o + 4);
        if (cp >= s && cp <= e) return u32(o + 8) + cp - s;
      }
      return 0;
    }
    if (f4 < 0 || cp > 0xffff) return 0;
    const segX2 = u16(f4 + 6), ends = f4 + 14, starts = ends + segX2 + 2, deltas = starts + segX2, ranges = deltas + segX2;
    for (let i = 0; i < segX2 / 2; i++) {
      if (cp > u16(ends + i * 2)) continue;
      const s = u16(starts + i * 2);
      if (cp < s) return 0;
      const ro = u16(ranges + i * 2);
      if (ro === 0) return (cp + i16(deltas + i * 2)) & 0xffff;
      const gi = u16(ranges + i * 2 + ro + (cp - s) * 2);
      return gi === 0 ? 0 : (gi + i16(deltas + i * 2)) & 0xffff;
    }
    return 0;
  };
  const adv = new Map<number, number>();
  const m: FontMetrics = {
    unitsPerEm,
    width(text, size) {
      let w = 0;
      for (const ch of text) {
        const cp = ch.codePointAt(0)!;
        let a = adv.get(cp);
        if (a === undefined) adv.set(cp, (a = advance(glyph(cp))));
        w += a;
      }
      return (w / unitsPerEm) * size;
    },
  };
  cache.set(file, m);
  return m;
}
