/**
 * The episode's clock is the narration: subtitles (SRT) give the lines, the narration audio gives
 * where the voice really is, and the script places every beat on them.
 *
 *  - `parseSrt` / `toSrt`: SubRip files (comma or dot milliseconds, BOM, CRLF, multi-line cues).
 *  - `wordTimes`: every word of every cue with a start and an end. Inside a cue the words are spread
 *    over the parts where the voice is actually heard (`voicedSegments` of the narration, from
 *    `@anime-studio/lipsync`), in proportion to their length; without audio, over the whole cue.
 *    An external word list (e.g. from a local Whisper run: `[{word,start,end}]`) replaces it.
 *  - `resolveTime`: the script's time references (see `TimeRef`).
 */
import { readFileSync } from "node:fs";

export interface Cue { index: number; start: number; end: number; text: string }
export interface Word { text: string; start: number; end: number; cue: number }

const ts = (s: string): number => {
  const m = s.trim().match(/^(\d+):(\d{1,2}):(\d{1,2})[,.](\d{1,3})$/);
  if (!m) throw new Error(`SRT: bad time "${s}"`);
  return +m[1]! * 3600 + +m[2]! * 60 + +m[3]! + +m[4]!.padEnd(3, "0") / 1000;
};
const fmt = (t: number) => {
  const ms = Math.round(t * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`;
};

export function parseSrt(text: string): Cue[] {
  const out: Cue[] = [];
  for (const block of text.replace(/^\uFEFF/, "").replace(/\r/g, "").split(/\n\s*\n/)) {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    const ti = lines.findIndex((l) => l.includes("-->"));
    if (ti < 0) continue;
    const [a, b] = lines[ti]!.split("-->");
    const words = lines.slice(ti + 1).join(" ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    if (!words) continue;
    out.push({ index: out.length + 1, start: ts(a!), end: ts(b!.split(/\s/).filter(Boolean)[0]!), text: words });
  }
  out.sort((x, y) => x.start - y.start).forEach((c, i) => (c.index = i + 1));
  for (const c of out) if (!(c.end > c.start)) throw new Error(`SRT: cue ${c.index} ends before it starts`);
  return out;
}
export const readSrt = (file: string) => parseSrt(readFileSync(file, "utf8"));
export const toSrt = (cues: Cue[]) => cues.map((c, i) => `${i + 1}\n${fmt(c.start)} --> ${fmt(c.end)}\n${c.text}\n`).join("\n");

/** Words with times: spread over the voiced parts of each cue (or the whole cue without audio). */
export function wordTimes(cues: Cue[], voiced?: [number, number][]): Word[] {
  const out: Word[] = [];
  for (const c of cues) {
    const words = c.text.split(/\s+/).filter(Boolean);
    const weight = words.map((w) => w.replace(/[^\p{L}\p{N}]/gu, "").length + 1);
    const total = weight.reduce((a, b) => a + b, 0);
    // the voiced parts inside the cue, clipped to it; none heard → the whole cue
    let segs = (voiced ?? []).map(([a, b]): [number, number] => [Math.max(a, c.start), Math.min(b, c.end)]).filter(([a, b]) => b - a > 0.04);
    if (!segs.length) segs = [[c.start, c.end]];
    const len = segs.reduce((a, [x, y]) => a + y - x, 0);
    // map "voice time" (0..len) to the clock
    const clock = (v: number) => {
      for (const [a, b] of segs) { if (v <= b - a) return a + v; v -= b - a; }
      return segs[segs.length - 1]![1];
    };
    let acc = 0;
    words.forEach((w, i) => {
      const s = clock((acc / total) * len);
      acc += weight[i]!;
      out.push({ text: w, start: s, end: clock((acc / total) * len), cue: c.index });
    });
  }
  return out;
}

/** An external word list (local Whisper and similar): `[{ word | text, start, end }]`, in seconds. */
export function readWords(file: string, cues: Cue[]): Word[] {
  const raw = JSON.parse(readFileSync(file, "utf8")) as { word?: string; text?: string; start: number; end: number }[];
  return raw.map((r) => {
    const cue = cues.find((c) => r.start >= c.start - 0.05 && r.start < c.end)?.index ?? 0;
    return { text: (r.word ?? r.text ?? "").trim(), start: r.start, end: r.end, cue };
  }).filter((w) => w.text);
}

/**
 * A time in the script. A number is seconds of the episode; strings refer to the narration:
 *   "c12"        start of subtitle 12          "c12.end"   its end
 *   "c12:3"      start of its 3rd word         "c12:3.end" end of that word
 *   "w40"        start of word 40 (episode)    "w40.end"
 *   "s3" / "s3.end"  start / end of scene 3 (by id)
 *   "1:02.5"     minutes:seconds
 * Any of them + or − seconds: "c12+0.4", "c3.end-0.2". "end" is the end of the episode.
 */
export type TimeRef = number | string;

export interface Clock { cues: Cue[]; words: Word[]; scenes?: Record<string, { start: number; end: number }>; duration: number }

export function resolveTime(ref: TimeRef, k: Clock): number {
  if (typeof ref === "number") return ref;
  const m = ref.trim().match(/^(.*?)(?:\s*([+-])\s*(\d+(?:\.\d+)?))?$/)!;
  const base = m[1]!.trim(), off = m[2] ? (m[2] === "+" ? 1 : -1) * +m[3]! : 0;
  let t: number;
  let mm: RegExpMatchArray | null;
  if (base === "" || base === "start") t = 0;
  else if (base === "end") t = k.duration;
  else if ((mm = base.match(/^(\d+):(\d+(?:\.\d+)?)$/))) t = +mm[1]! * 60 + +mm[2]!;
  else if ((mm = base.match(/^\d+(?:\.\d+)?$/))) t = +base;
  else if ((mm = base.match(/^c(\d+)(?::(\d+))?(\.end)?$/))) {
    const c = k.cues[+mm[1]! - 1];
    if (!c) throw new Error(`time "${ref}": no subtitle ${mm[1]}`);
    if (mm[2]) {
      const w = k.words.filter((x) => x.cue === c.index)[+mm[2] - 1];
      if (!w) throw new Error(`time "${ref}": subtitle ${mm[1]} has no word ${mm[2]}`);
      t = mm[3] ? w.end : w.start;
    } else t = mm[3] ? c.end : c.start;
  } else if ((mm = base.match(/^w(\d+)(\.end)?$/))) {
    const w = k.words[+mm[1]! - 1];
    if (!w) throw new Error(`time "${ref}": no word ${mm[1]}`);
    t = mm[2] ? w.end : w.start;
  } else if ((mm = base.match(/^(.+?)(\.end)?$/)) && k.scenes?.[mm[1]!]) {
    const s = k.scenes[mm[1]!]!;
    t = mm[2] ? s.end : s.start;
  } else throw new Error(`time "${ref}": not understood (use seconds, c12, c12:3, w40, a scene id, 1:02.5, ±s)`);
  return t + off;
}

/**
 * Subtitles from known lines and the narration itself (no external tool): each line is a cue, and
 * the boundaries between lines are put in the pauses of the voice. A dynamic programme picks, for
 * the n − 1 boundaries, the pauses that best match each line's expected share of speech (by its
 * letters) while preferring long pauses — narrators breathe between sentences.
 *
 * `voiced`: voiced segments [start, end] of the narration (lipsync `voicedSegments`).
 */
export function alignLines(lines: string[], voiced: [number, number][]): Cue[] {
  const n = lines.length;
  if (!n || !voiced.length) return [];
  const segs = voiced;
  const G = segs.length; // a boundary may sit after segment g (0..G-2)
  const speech: number[] = [0];
  for (const [a, b] of segs) speech.push(speech[speech.length - 1]! + (b - a));
  const total = speech[G]!;
  const weight = lines.map((l) => l.replace(/[^\p{L}\p{N}]/gu, "").length + 2);
  const W = weight.reduce((a, b) => a + b, 0);
  const expect = weight.map((w) => (w / W) * total);
  const gap = (g: number) => segs[g + 1]![0] - segs[g]![1];
  // dp[i][g]: best cost with line i ending after segment g
  const INF = 1e18;
  const dp = Array.from({ length: n }, () => new Float64Array(G).fill(INF));
  const from = Array.from({ length: n }, () => new Int32Array(G).fill(-1));
  const cost = (i: number, s0: number, g: number) => {
    const d = speech[g + 1]! - speech[s0]!, e = expect[i]!;
    const r = Math.log((d + 0.05) / (e + 0.05));
    const pause = g < G - 1 ? Math.min(gap(g), 1.2) : 1.2;
    return r * r * 4 - Math.log(pause + 0.02);
  };
  for (let g = 0; g < G; g++) dp[0]![g] = cost(0, 0, g);
  for (let i = 1; i < n; i++)
    for (let g = i; g < G; g++) {
      let best = INF, arg = -1;
      for (let p = i - 1; p < g; p++) {
        const v = dp[i - 1]![p]! + cost(i, p + 1, g);
        if (v < best) { best = v; arg = p; }
      }
      dp[i]![g] = best; from[i]![g] = arg;
    }
  // the last line ends at the last segment
  const ends: number[] = new Array(n);
  ends[n - 1] = G - 1;
  for (let i = n - 1; i > 0; i--) ends[i - 1] = from[i]![ends[i]!]!;
  if (ends.some((e) => e === undefined || e < 0)) throw new Error(`cannot align ${n} lines on ${G} voiced segments: the audio has fewer pauses than lines`);
  const cues: Cue[] = [];
  let s0 = 0;
  for (let i = 0; i < n; i++) {
    const e = ends[i]!;
    cues.push({ index: i + 1, start: Math.max(0, segs[s0]![0] - 0.04), end: segs[e]![1] + 0.06, text: lines[i]! });
    s0 = e + 1;
  }
  return cues;
}

/** The lines of a text file: one cue per non-empty line ("#" lines are comments). */
export const readLines = (file: string) => readFileSync(file, "utf8").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
