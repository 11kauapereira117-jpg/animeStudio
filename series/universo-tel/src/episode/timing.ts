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
