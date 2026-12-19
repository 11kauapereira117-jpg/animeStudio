/**
 * Dynamic captions for vertical shorts: 2–4 words at a time, heavy type (Inter Black, OFL, in
 * assets/fonts), a dark outline, the word being spoken in yellow with a small pop, placed where
 * they do not cover a face, a hand or the action, inside the platforms' safe area.
 *
 *   chunkWords(words)           → caption groups (breaks at punctuation, pauses and a width limit)
 *   layoutCaption(group, opts)  → lines and sizes (measured from the font itself, auto-shrink)
 *   placeCaption(…)             → a zone (low / high / mid) clear of the avoid boxes, sticky
 *   captionSvg(group, t, …)     → a transparent 1080×1920 SVG overlay for time t
 *
 * Safe area (TikTok / Shorts / Reels UI): nothing in the top 12 % or the bottom 18 %, 7 % side
 * margins. Captions are composited AFTER the frame's post blur, so they are always sharp.
 */
import { fontMetrics } from "./fontmetrics";
import type { Word } from "./timing";

export const FONT_FILE = `${import.meta.dirname}/../../assets/fonts/Inter-Black.otf`;
export const FONT_FAMILY = "Inter";

export interface CaptionStyle {
  /** Font size in scene px (1080 wide). */
  size: number;
  minSize: number;
  fill: string;
  highlight: string;
  stroke: string;
  /** Outline width as a fraction of the font size. */
  strokeK: number;
  /** Upper-case the text. */
  upper: boolean;
  /** Words per caption. */
  minWords: number;
  maxWords: number;
  /** Max line width (fraction of the frame width) and lines. */
  maxWidth: number;
  maxLines: number;
  /** Pop of the active word (scale at its first frame), settling over `popFrames`. */
  pop: number;
  popFrames: number;
}

export const STYLE_TEL: CaptionStyle = {
  size: 92, minSize: 64, fill: "#ffffff", highlight: "#ffd84d", stroke: "#15121f", strokeK: 0.2, upper: true,
  minWords: 2, maxWords: 4, maxWidth: 0.86, maxLines: 2, pop: 1.08, popFrames: 4,
};

/** Words that lead into the next one (pt-BR articles, prepositions, conjunctions, clitics). */
const LEAD = new Set("o a os as um uma uns umas de do da dos das no na nos nas em ao à aos às por pelo pela com sem e ou mas que se me te lhe nem pra para".split(" "));

export interface CaptionGroup { words: Word[]; start: number; end: number }

/** Groups of 2–4 words; a group closes on punctuation, on a pause ≥ 0.28 s or when it gets too wide. */
export function chunkWords(words: Word[], st: CaptionStyle = STYLE_TEL, W = 1080): CaptionGroup[] {
  const fm = fontMetrics(FONT_FILE);
  const groups: Word[][] = [];
  let cur: Word[] = [];
  const text = (ws: Word[]) => ws.map((w) => (st.upper ? w.text.toUpperCase() : w.text)).join(" ");
  for (let i = 0; i < words.length; i++) {
    const w = words[i]!, next = words[i + 1];
    cur.push(w);
    const punct = /[.!?…;:,]["»”)]?$/.test(w.text);
    const pause = next ? next.start - w.end >= 0.28 : true;
    const cueBreak = next ? next.cue !== w.cue : true;
    // a group must fit on ONE line at the smallest size (one line reads fastest)
    const tooWide = next ? fm.width(text([...cur, next]), st.minSize) + (cur.length * st.minSize * 0.14) > W * st.maxWidth : false;
    if (cur.length >= st.maxWords || ((punct || pause || cueBreak || tooWide) && cur.length >= st.minWords) || ((pause || cueBreak) && cur.length >= 1 && /[.!?…]$/.test(w.text))) {
      // a closing little word ("de", "e", "no") opens the next caption instead, when no pause or
      // punctuation holds it here
      const lw = cur[cur.length - 1]!;
      if (cur.length > st.minWords && !punct && !pause && !cueBreak && LEAD.has(lw.text.toLowerCase().replace(/[^\p{L}]/gu, ""))) {
        groups.push(cur.slice(0, -1));
        cur = [lw];
      } else {
        groups.push(cur);
        cur = [];
      }
    }
  }
  if (cur.length) {
    // a lone last word joins the previous group when it fits
    const last = groups[groups.length - 1];
    if (cur.length < st.minWords && last && last.length + cur.length <= st.maxWords && cur[0]!.start - last[last.length - 1]!.end < 0.28) last.push(...cur);
    else groups.push(cur);
  }
  // never end a caption on a little word that belongs to the next one ("acenar DE | um jeito")
  for (let i = 0; i < groups.length - 1; i++) {
    const g = groups[i]!, nx = groups[i + 1]!, last = g[g.length - 1]!;
    if (g.length > 1 && nx.length < st.maxWords && LEAD.has(last.text.toLowerCase().replace(/[^\p{L}]/gu, "")) && !/[.!?…,;:]$/.test(last.text) && fm.width(text([last, ...nx]), st.minSize) + nx.length * st.minSize * 0.14 <= W * st.maxWidth) nx.unshift(g.pop()!);
  }
  return groups.map((g, i) => {
    const nextStart = groups[i + 1]?.[0]!.start ?? Infinity;
    // shown from its first word to the next group (bridging short gaps), held ≥ 0.4 s
    const end = Math.min(nextStart, Math.max(g[g.length - 1]!.end + 0.25, g[0]!.start + 0.4));
    return { words: g, start: g[0]!.start, end };
  });
}

export interface CaptionLayout { lines: { words: { text: string; i: number; x: number; w: number }[]; width: number }[]; size: number; height: number; width: number }

/** Lines and font size: one line if it fits, else two balanced lines, shrinking down to `minSize`. */
export function layoutCaption(g: CaptionGroup, st: CaptionStyle = STYLE_TEL, W = 1080): CaptionLayout {
  const fm = fontMetrics(FONT_FILE);
  const texts = g.words.map((w) => (st.upper ? w.text.toUpperCase() : w.text));
  const maxW = W * st.maxWidth;
  const build = (size: number, breaks: number[]): CaptionLayout => {
    // word gap: a space plus room for the outlines and the active word's pop
    const space = fm.width(" ", size) + size * 0.14;
    const lines: CaptionLayout["lines"] = [];
    let from = 0;
    for (const b of [...breaks, texts.length]) {
      const ws = texts.slice(from, b).map((t, k) => ({ text: t, i: from + k, x: 0, w: fm.width(t, size) }));
      let x = 0;
      for (const w of ws) { w.x = x; x += w.w + space; }
      lines.push({ words: ws, width: x - space });
      from = b;
    }
    return { lines, size, height: lines.length * size * 1.08, width: Math.max(...lines.map((l) => l.width)) };
  };
  // one line, shrinking down to minSize; only then two lines
  for (let size = st.size; size >= st.minSize; size -= 4) {
    const one = build(size, []);
    if (one.width <= maxW) return one;
  }
  for (let size = st.size; size >= st.minSize; size -= 4) {
    if (st.maxLines > 1 && texts.length > 1) {
      // the most balanced break
      let best: CaptionLayout | null = null;
      for (let b = 1; b < texts.length; b++) {
        const two = build(size, [b]);
        if (two.width <= maxW && (!best || two.width < best.width)) best = two;
      }
      if (best) return best;
    }
  }
  return build(st.minSize, texts.length > 1 ? [Math.ceil(texts.length / 2)] : []);
}

export type Zone = "low" | "bottom" | "high" | "mid" | "top" | "foot";
/** Caption centre y for each zone (fraction of the frame height), inside the safe area. */
export const ZONES: Record<Zone, number> = { low: 0.7, bottom: 0.77, high: 0.2, mid: 0.5, top: 0.11, foot: 0.86 };
export interface Box { x0: number; y0: number; x1: number; y1: number }

/**
 * Picks the zone: the preferred one (or the previous caption's, to keep the eye still) unless the
 * caption's box would cover one of the `avoid` boxes (faces, hands, the key prop — in output frame
 * coordinates, 1080×1920), then the next free zone; if none is free, the one with least overlap.
 */
export function placeCaption(lay: CaptionLayout, avoid: Box[], prev: Zone | undefined, prefer: Zone = "low", W = 1080, H = 1920): Zone {
  const order: Zone[] = [...new Set<Zone>([prev ?? prefer, prefer, "low", "bottom", "high", "mid", "foot", "top"])];
  const pad = lay.size * 0.3;
  const overlap = (z: Zone) => {
    const cy = ZONES[z] * H, b: Box = { x0: (W - lay.width) / 2 - pad, x1: (W + lay.width) / 2 + pad, y0: cy - lay.height / 2 - pad, y1: cy + lay.height / 2 + pad };
    return avoid.reduce((a, o) => a + Math.max(0, Math.min(b.x1, o.x1) - Math.max(b.x0, o.x0)) * Math.max(0, Math.min(b.y1, o.y1) - Math.max(b.y0, o.y0)), 0);
  };
  for (const z of order) if (overlap(z) === 0) return z;
  return order.reduce((a, z) => (overlap(z) < overlap(a) ? z : a), order[0]!);
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The overlay at time t (seconds of the episode): a transparent W×H SVG, or "" when no caption. */
export function captionSvg(g: CaptionGroup, lay: CaptionLayout, zone: Zone, t: number, st: CaptionStyle = STYLE_TEL, fps = 30, W = 1080, H = 1920): string {
  if (t < g.start || t >= g.end) return "";
  const active = g.words.findIndex((w, i) => t >= w.start && t < (g.words[i + 1]?.start ?? g.end));
  // the whole caption pops in on its first frames (scale 0.86 → 1)
  const age = (t - g.start) * fps;
  const inK = age >= 3 ? 1 : 0.86 + (0.14 * age) / 3;
  const cy = ZONES[zone] * H;
  const top = cy - lay.height / 2;
  let body = "";
  lay.lines.forEach((line, li) => {
    const x0 = (W - line.width) / 2, base = top + (li + 0.86) * lay.size * 1.08;
    for (const w of line.words) {
      const on = w.i === active;
      const wa = on ? (t - g.words[w.i]!.start) * fps : Infinity;
      const k = on ? 1 + (st.pop - 1) * Math.max(0, 1 - wa / st.popFrames) : 1;
      const cx = x0 + w.x + w.w / 2, yy = base - lay.size * 0.35;
      const tf = k !== 1 ? ` transform="translate(${cx.toFixed(1)} ${yy.toFixed(1)}) scale(${k.toFixed(3)}) translate(${(-cx).toFixed(1)} ${(-yy).toFixed(1)})"` : "";
      body += `<text x="${(x0 + w.x).toFixed(1)}" y="${base.toFixed(1)}"${tf} fill="${on ? st.highlight : st.fill}">${esc(w.text)}</text>`;
    }
  });
  const sw = (lay.size * st.strokeK).toFixed(1);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<g transform="translate(${W / 2} ${cy}) scale(${inK.toFixed(3)}) translate(${-W / 2} ${-cy})" font-family="${FONT_FAMILY}" font-weight="900" font-size="${lay.size}" stroke="${st.stroke}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke" style="paint-order:stroke">` +
    // a soft drop shadow under the outline for busy backgrounds
    `<g transform="translate(0 ${(lay.size * 0.06).toFixed(1)})" opacity="0.35" fill="${st.stroke}">${body.replace(/fill="[^"]*"/g, "")}</g>${body}</g></svg>`;
}

/** The captions of an episode, placed: one entry per group with its layout and zone. */
export interface PlacedCaption { group: CaptionGroup; layout: CaptionLayout; zone: Zone; style?: CaptionStyle }

export function planCaptions(words: Word[], avoidAt: (t: number) => Box[], opts: { style?: CaptionStyle; prefer?: Zone; overrides?: { from: number; to: number; zone: Zone }[] } = {}): PlacedCaption[] {
  const st = opts.style ?? STYLE_TEL;
  let prev: Zone | undefined;
  return chunkWords(words, st).map((g) => {
    const layout = layoutCaption(g, st);
    const forced = opts.overrides?.find((o) => g.start >= o.from && g.start < o.to)?.zone;
    // the boxes to keep clear during the whole caption (sampled at five times across it)
    const avoid = [0, 0.25, 0.5, 0.75, 0.99].map((u) => g.start + (g.end - g.start) * u).flatMap((t) => avoidAt(t));
    const zone = forced ?? placeCaption(layout, avoid, prev, opts.prefer ?? "low");
    prev = zone;
    return { group: g, layout, zone, style: st };
  });
}
