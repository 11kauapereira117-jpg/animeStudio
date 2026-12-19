/** A (engine Rasterizer) vs B (FastRasterizer) on one SVG: time and pixel difference. */
import { readFileSync, writeFileSync } from "node:fs";
import { Rasterizer } from "@anime-studio/cli";
import { FastRasterizer } from "./raster-fast";
const svg = readFileSync(process.argv[2]!, "utf8"), width = +(process.argv[3] ?? 720), h = Math.round((1920 * width) / 1080);
const t = (f: () => Buffer) => { const a = performance.now(); const b = f(); return [performance.now() - a, b] as const; };
const [tb, B] = t(() => new FastRasterizer({ width, height: h }).rgba(svg));
const [ta, A] = process.env.NOA ? [NaN, B] : t(() => new Rasterizer({ width, height: h }).rgba(svg));
let n = 0, mx = 0;
for (let i = 0; i < A.length; i += 4) { const d = Math.max(...[0, 1, 2, 3].map((k) => Math.abs(A[i + k]! - B[i + k]!))); if (d > 8) n++; if (d > mx) mx = d; }
console.log(`A ${ta.toFixed(0)} ms  B ${tb.toFixed(0)} ms  pixels differing >8: ${n} (${((100 * n) / (A.length / 4)).toFixed(3)}%) max ${mx}`);
if (process.env.OUT) { const { Resvg } = { Resvg: null }; writeFileSync(process.env.OUT, B); }
