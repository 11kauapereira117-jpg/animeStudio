/** EP06 sound: per-mood music (C fast & cheerful, S low & slow, A fast & tense) + episode sfx. */
import { writeWav, SAMPLE_RATE } from "@anime-studio/cli";
const SR = SAMPLE_RATE;
let seed = 7; const noise = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 31 - 1; };
const buf = (s: number) => new Float32Array(Math.round(s * SR));
const lp = (x: Float32Array, hz: number) => { let y = 0; const a = 1 - Math.exp((-2 * Math.PI * hz) / SR); for (let i = 0; i < x.length; i++) { y += a * (x[i]! - y); x[i] = y; } return x; };
const norm = (x: Float32Array, p = 0.8) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); for (let i = 0; i < x.length; i++) x[i] = (x[i]! / (m || 1)) * p; return x; };
const tone = (x: Float32Array, at: number, hz: number, dur: number, amp: number, kind: "sq" | "sin" | "bell" = "sin") => {
  const o = Math.round(at * SR), n = Math.round(dur * SR);
  for (let i = 0; i < n && i + o < x.length; i++) { const t = i / SR, e = Math.min(1, t / 0.01) * Math.exp(-t / (dur * 0.6));
    const v = kind === "sq" ? Math.sign(Math.sin(2 * Math.PI * hz * t)) * 0.5 : kind === "bell" ? Math.sin(2 * Math.PI * hz * t) + 0.5 * Math.sin(2 * Math.PI * hz * 2.76 * t) : Math.sin(2 * Math.PI * hz * t);
    x[i + o]! += amp * e * v; }
};
const moods: [number, number, "C" | "S" | "A"][] = JSON.parse(process.argv[2]!);
const total = moods[moods.length - 1]![1] + 1.5;
const M = buf(total);
const mid = (m: number) => 440 * 2 ** ((m - 69) / 12);
for (const [a, b, k] of moods) {
  if (k === "C") { // jingle: 152 bpm, major, sleigh bells
    const beat = 60 / 152, mel = [72, 76, 79, 76, 77, 74, 71, 74, 72, 76, 79, 84, 79, 76, 74, 72];
    for (let t = a, i = 0; t < b; t += beat / 2, i++) {
      tone(M, t, mid(mel[i % 16]!), beat * 0.45, 0.22, "sq");
      if (i % 2 === 0) tone(M, t, mid([48, 53, 55, 48][(i >> 3) % 4]!), beat * 0.9, 0.35);
      for (let j = 0; j < 160; j++) { const o = Math.round(t * SR) + j * 3; if (o < M.length) M[o]! += noise() * 0.08 * Math.exp(-j / 60); }
    }
  } else if (k === "S") { // low slow drone + ticking clock
    for (let t = a; t < b; t += 2.4) { tone(M, t, mid(38), 2.6, 0.5); tone(M, t, mid(41), 2.6, 0.25); }
    for (let t = a; t < b; t += 1) tone(M, t, 1800, 0.03, 0.08);
  } else { // tense: 168 bpm low ostinato
    const beat = 60 / 168, notes = [45, 45, 48, 45, 46, 45, 44, 45];
    for (let t = a, i = 0; t < b; t += beat / 2, i++) { tone(M, t, mid(notes[i % 8]!), beat * 0.5, 0.4, "sq"); if (i % 4 === 0) tone(M, t, 55, 0.25, 0.6); }
  }
}
lp(M, 3000);
writeWav(`${import.meta.dirname}/musica.wav`, norm(M, 0.7), SR);
const dir = `${import.meta.dirname}/../../assets/sfx`;
{ const x = buf(2.2); for (let i = 0; i < x.length; i++) { const t = i / SR, e = Math.sin(Math.PI * Math.min(1, t / 1.0)) ** 2 + (t > 1.1 ? Math.sin(Math.PI * Math.min(1, (t - 1.1) / 1.0)) ** 2 * 0.8 : 0); x[i] = noise() * e; } writeWav(`${dir}/ep06_respira.wav`, norm(lp(x, 700), 0.7), SR); }
{ const x = buf(0.9); for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = noise() * (0.6 + 0.4 * Math.sin(t * 90)) * Math.exp(-t / 0.5) * (Math.abs(Math.sin(t * 37)) > 0.3 ? 1 : 0.3); } writeWav(`${dir}/ep06_rasga.wav`, norm(x, 0.8), SR); }
{ const x = buf(2.6); for (let k = 0; k < 12; k++) tone(x, k * 0.17, 392, 1.2, 0.4, "bell"); writeWav(`${dir}/ep06_sino12.wav`, norm(x, 0.85), SR); }
{ const x = buf(1.2); for (let k = 0; k < 6; k++) tone(x, k * 0.06, 1800 + k * 300, 0.5, 0.3, "bell"); writeWav(`${dir}/ep06_plim.wav`, norm(x, 0.6), SR); }
{ const x = buf(0.7); let ph = 0; for (let i = 0; i < x.length; i++) { const t = i / SR, hz = 260 * Math.exp(-t * 3.2) + 60; ph += (2 * Math.PI * hz) / SR; x[i] = Math.sin(ph) * Math.exp(-((t - 0.18) ** 2) / 0.02) + 0.3 * noise() * Math.exp(-t / 0.05); } writeWav(`${dir}/ep06_gulp.wav`, norm(lp(x, 1200), 0.85), SR); }
