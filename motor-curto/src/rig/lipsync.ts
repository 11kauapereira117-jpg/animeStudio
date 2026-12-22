/** Boca pelo áudio: letras da palavra repartidas no tempo dela (Whisper), fechada quando a voz cala. */
import type { Viseme } from "./face";
export interface Timing { lines: { who: string; text: string; s: number; e: number; words: { w: string; s: number; e: number }[] }[]; rms: number[] }
const MAP: Record<string, Viseme> = { a: "A", e: "E", i: "I", o: "O", u: "U", y: "I", m: "X", b: "X", p: "X", f: "F", v: "F", l: "L", n: "L", d: "L", t: "L", r: "E", s: "I", z: "I", c: "E", g: "E", j: "U", x: "U", q: "U", k: "E" };
export function visemeAt(t: Timing, who: string, frame: number, fps: number): Viseme | null {
  const sec = (frame - (frame % 2)) / fps, line = t.lines.find((l) => l.who === who && sec >= l.s && sec < l.e);
  if (!line) return null;
  if (Math.max(t.rms[frame] ?? 0, t.rms[frame - 1] ?? 0) < 0.012) return "X";
  const i = line.words.findLastIndex((w) => w.s <= sec), w = line.words[i];
  if (!w) return "X";
  const end = Math.max(w.e, w.s + 0.08), ch = [...w.w.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "").replace(/h/g, "")];
  if (!ch.length || sec > end + 0.06) return "X";
  const wt = ch.map((c) => ("aeiou".includes(c) ? 1.6 : 0.7)), sum = wt.reduce((a, b) => a + b, 0);
  let p = Math.min(0.999, (sec - w.s) / (end - w.s)) * sum;
  for (let k = 0; k < ch.length; k++) { p -= wt[k]!; if (p < 0) return MAP[ch[k]!] ?? "E"; }
  return "X";
}
