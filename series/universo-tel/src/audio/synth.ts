/**
 * Synthesized sound library (free, generated in code, reusable): writes assets/sfx/syn_*.wav and
 * assets/music/syn_suspense.wav. Re-run to regenerate: npx tsx src/audio/synth.ts
 *
 *   syn_whoosh   cut / zoom transition (band-passed noise sweep)
 *   syn_pop      caption accent / take pop (short pitched blip)
 *   syn_boom     low hit for a reveal (sine drop + thump)
 *   syn_splash   water splash (noise bursts with droplet plips)
 *   syn_doorbell shop door bell (two bright bells)
 *   syn_ding     fright "ding" (high bell)
 *   syn_siren    distant siren (two-tone wail, 1.3 s)
 *   amb_noite    night ambience loop: crickets + soft wind (8 s)
 *   amb_padaria  bakery murmur loop (8 s)
 *   music/syn_suspense  short low suspense loop (drone + slow pulse, 8 s)
 */
import { mkdirSync } from "node:fs";
import { writeWav, SAMPLE_RATE } from "@anime-studio/cli";

const SR = SAMPLE_RATE;
let seed = 7;
const noise = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 31 - 1; };
const buf = (sec: number) => new Float32Array(Math.round(sec * SR));
/** one-pole low-pass / high-pass in place */
const lp = (x: Float32Array, hz: (i: number) => number) => { let y = 0; for (let i = 0; i < x.length; i++) { const a = 1 - Math.exp((-2 * Math.PI * hz(i)) / SR); y += a * (x[i]! - y); x[i] = y; } return x; };
const hp = (x: Float32Array, hz: number) => { const l = lp(Float32Array.from(x), () => hz); for (let i = 0; i < x.length; i++) x[i] = x[i]! - l[i]!; return x; };
const norm = (x: Float32Array, peak = 0.8) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); for (let i = 0; i < x.length; i++) x[i] = (x[i]! / (m || 1)) * peak; return x; };
const env = (i: number, n: number, a: number, r: number) => Math.min(1, i / Math.max(1, a * SR)) * Math.min(1, (n - i) / Math.max(1, r * SR));
const bell = (x: Float32Array, at: number, hz: number, dec: number, amp = 1) => { const o = Math.round(at * SR); for (let i = 0; i + o < x.length; i++) { const t = i / SR; x[i + o]! += amp * Math.exp(-t / dec) * (Math.sin(2 * Math.PI * hz * t) + 0.5 * Math.sin(2 * Math.PI * hz * 2.76 * t) + 0.25 * Math.sin(2 * Math.PI * hz * 5.4 * t)); } };

const S: Record<string, Float32Array> = {};
{ const x = buf(0.55), n = x.length; for (let i = 0; i < n; i++) x[i] = noise() * Math.sin((Math.PI * i) / n) ** 2; lp(x, (i) => 300 + 5000 * Math.sin((Math.PI * i) / n)); S.syn_whoosh = norm(hp(x, 200), 0.7); }
{ const x = buf(0.12), n = x.length; for (let i = 0; i < n; i++) { const t = i / SR; x[i] = Math.sin(2 * Math.PI * (500 + 900 * (t / 0.12)) * t) * Math.exp(-t / 0.035); } S.syn_pop = norm(x, 0.7); }
{ const x = buf(1.2), n = x.length; let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (2 * Math.PI * (40 + 80 * Math.exp(-t / 0.08))) / SR; x[i] = Math.sin(ph) * Math.exp(-t / 0.35) + 0.4 * noise() * Math.exp(-t / 0.02); } S.syn_boom = norm(lp(x, () => 900), 0.9); }
{ const x = buf(0.9), n = x.length; for (let i = 0; i < n; i++) { const t = i / SR; x[i] = noise() * (Math.exp(-t / 0.09) + 0.3 * Math.exp(-((t - 0.12) ** 2) / 0.004)); } lp(x, (i) => 6000 - 4000 * (i / n)); for (let k = 0; k < 9; k++) bell(x, 0.08 + noise() * 0.06 + k * 0.07, 900 + Math.abs(noise()) * 1400, 0.02, 0.25); S.syn_splash = norm(hp(x, 150), 0.8); }
{ const x = buf(1.6); bell(x, 0, 1568, 0.45); bell(x, 0.22, 1318, 0.55); S.syn_doorbell = norm(x, 0.6); }
{ const x = buf(1.0); bell(x, 0, 2093, 0.3); S.syn_ding = norm(x, 0.6); }
{ const x = buf(1.3), n = x.length; let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, hz = 700 + 260 * Math.sin(2 * Math.PI * 1.6 * t); ph += (2 * Math.PI * hz) / SR; x[i] = (Math.sin(ph) + 0.3 * Math.sin(2 * ph)) * env(i, n, 0.15, 0.3); } S.syn_siren = norm(lp(x, () => 2500), 0.45); }
{ const x = buf(8), n = x.length; for (let i = 0; i < n; i++) x[i] = noise() * 0.5; lp(x, (i) => 300 + 150 * Math.sin((2 * Math.PI * i) / n)); for (let c = 0; c < 8 * 6; c++) { const at = c / 6 + Math.abs(noise()) * 0.05, hz = 4300 + (c % 3) * 250; for (let k = 0; k < 3; k++) bell(x, (at + k * 0.045) % 7.8, hz, 0.012, 0.18); } S.amb_noite = norm(x, 0.5); }
{ const x = buf(8), n = x.length; for (let i = 0; i < n; i++) x[i] = noise(); lp(x, () => 900); hp(x, 180); for (let i = 0; i < n; i++) { const t = i / SR; x[i] = x[i]! * (0.6 + 0.4 * Math.sin(2 * Math.PI * 3.1 * t) * Math.sin(2 * Math.PI * 0.7 * t)); } bell(x, 3.1, 2600, 0.06, 0.08); bell(x, 6.2, 2400, 0.06, 0.08); S.amb_padaria = norm(x, 0.5); }
const M = buf(8);
{ const n = M.length, notes = [55, 55, 58.27, 51.91]; for (let i = 0; i < n; i++) { const t = i / SR, hz = notes[Math.floor(t / 2) % 4]!; M[i] = 0.5 * Math.sin(2 * Math.PI * hz * t) + 0.25 * Math.sin(2 * Math.PI * hz * 1.5 * t) + 0.15 * Math.sin(2 * Math.PI * hz * 2 * t) * (0.5 + 0.5 * Math.sin(2 * Math.PI * 0.25 * t)); M[i] *= 0.75 + 0.25 * Math.exp(-((t % 1) / 0.12)); } lp(M, () => 700); norm(M, 0.6); }

const dir = `${import.meta.dirname}/../../assets`;
mkdirSync(`${dir}/sfx`, { recursive: true });
for (const [k, x] of Object.entries(S)) writeWav(`${dir}/sfx/${k}.wav`, x, SR);
writeWav(`${dir}/music/syn_suspense.wav`, M, SR);
console.log(`wrote ${Object.keys(S).length} sfx + 1 music loop`);
