/** EP06 "A Senha" sound: a low drone with a heartbeat pulse (never silent) + knocks, key, stinger. */
import { writeWav, SAMPLE_RATE } from "@anime-studio/cli";
const SR = SAMPLE_RATE;
let seed = 11; const noise = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 31 - 1; };
const buf = (s: number) => new Float32Array(Math.round(s * SR));
const lp = (x: Float32Array, hz: number) => { let y = 0; const a = 1 - Math.exp((-2 * Math.PI * hz) / SR); for (let i = 0; i < x.length; i++) { y += a * (x[i]! - y); x[i] = y; } return x; };
const norm = (x: Float32Array, p = 0.8) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); for (let i = 0; i < x.length; i++) x[i] = (x[i]! / (m || 1)) * p; return x; };
const total = +process.argv[2]!;
const M = buf(total);
for (let i = 0; i < M.length; i++) {
  const t = i / SR, sw = 0.5 + 0.5 * Math.sin((2 * Math.PI * t) / 9);
  M[i] = 0.45 * Math.sin(2 * Math.PI * 41.2 * t) + 0.3 * Math.sin(2 * Math.PI * 61.7 * t + sw) + 0.18 * Math.sin(2 * Math.PI * 82.4 * t) * sw + 0.04 * noise();
  // heartbeat: lub-dub every 1.1 s
  const b = t % 1.1, hb = Math.exp(-(((b - 0.0) / 0.05) ** 2)) + 0.7 * Math.exp(-(((b - 0.22) / 0.05) ** 2));
  M[i] += 0.9 * hb * Math.sin(2 * Math.PI * 52 * t);
}
writeWav(`${import.meta.dirname}/musica.wav`, norm(lp(M, 900), 0.75), SR);
const dir = `${import.meta.dirname}/../../assets/sfx`;
const thump = (x: Float32Array, at: number, amp = 1) => { const o = Math.round(at * SR); let ph = 0; for (let i = 0; i < 0.25 * SR && i + o < x.length; i++) { const t = i / SR; ph += (2 * Math.PI * (90 + 140 * Math.exp(-t / 0.02))) / SR; x[i + o]! += amp * (Math.sin(ph) * Math.exp(-t / 0.06) + 0.6 * noise() * Math.exp(-t / 0.008)); } };
{ const x = buf(1.2); thump(x, 0); thump(x, 0.32); thump(x, 0.64); writeWav(`${dir}/senha_batidas.wav`, norm(lp(x, 2200), 0.9), SR); }
{ const x = buf(1.0); for (let k = 0; k < 4; k++) { const o = Math.round((0.1 + k * 0.17) * SR); for (let i = 0; i < 0.06 * SR; i++) x[o + i]! += noise() * Math.exp(-i / (0.01 * SR)) * (k === 3 ? 1.4 : 0.8); } writeWav(`${dir}/senha_chave.wav`, norm(x, 0.7), SR); }
{ const x = buf(2.2); for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = (Math.sin(2 * Math.PI * 233 * t) + Math.sin(2 * Math.PI * 247 * t) + 0.6 * Math.sin(2 * Math.PI * 466 * t)) * Math.exp(-t / 0.7) * Math.min(1, t / 0.01) + 0.3 * noise() * Math.exp(-t / 0.1); } writeWav(`${dir}/senha_stinger.wav`, norm(lp(x, 3000), 0.8), SR); }
