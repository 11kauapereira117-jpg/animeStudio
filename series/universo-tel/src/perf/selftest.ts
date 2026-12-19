/**
 * Safety tests of the fast guard: every case that makes resvg panic without a guard must render
 * with guardLayers, and the pixels must match the engine's guardOpacity (path A).
 *   npx tsx src/perf/selftest.ts
 */
import { spawnSync } from "node:child_process";
import { Rasterizer } from "@anime-studio/cli";
import { FastRasterizer, foldLeafOpacity, parseTransform } from "./raster-fast";

const W = 1080, H = 1920, wrap = (b: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#eee"/>${b}</svg>`;
export const CASES: Record<string, string> = {
  "opacity group off canvas": `<g opacity="0.5"><circle cx="-5000" cy="300" r="40" fill="red"/></g>`,
  "opacity leaf off canvas (fill+stroke)": `<circle cx="300" cy="-9000" r="40" fill="red" stroke="#000" stroke-width="4" opacity="0.5"/>`,
  "clip leaf off canvas": `<defs><clipPath id="k"><circle cx="-3000" cy="-3000" r="50"/></clipPath></defs><rect x="-3050" y="-3050" width="100" height="100" fill="blue" clip-path="url(#k)"/>`,
  "clip group off canvas, nested transforms": `<defs><clipPath id="k2"><rect x="0" y="0" width="40" height="40"/></clipPath></defs><g transform="matrix(3 0 0 3 -9000 200)"><g transform="rotate(30 10 10)" clip-path="url(#k2)"><rect width="40" height="40" fill="green"/></g></g>`,
  "opacity group under scale, partly visible": `<g transform="matrix(2 0 0 2 -100 -100)"><g opacity="0.6"><rect x="-10" y="-10" width="200" height="120" fill="purple" stroke="#000"/></g></g>`,
  "clip on canvas (mouth-like)": `<defs><clipPath id="m"><path d="M500 900 C540 880 580 880 620 900 C580 940 540 940 500 900Z"/></clipPath></defs><g transform="rotate(12 560 910)"><path d="M480 890 H640 V950 H480Z" fill="#d8606a" clip-path="url(#m)"/></g>`,
  "folded leaf opacity": `<rect x="100" y="100" width="300" height="300" fill="#e8665a" opacity="0.92"/><line x1="0" y1="0" x2="1080" y2="1920" stroke="#000" stroke-width="9" opacity="0.4"/>`,
  "group with a filter inside": `<defs><filter id="b"><feGaussianBlur stdDeviation="6"/></filter></defs><g opacity="0.7"><circle cx="540" cy="960" r="100" fill="orange" filter="url(#b)"/></g>`,
  "zero-scale group": `<g transform="matrix(0 0 0 0 0 0)" opacity="0.5"><rect width="10" height="10"/></g>`,
};

if (process.argv[2] === "one") {
  const svg = wrap(CASES[process.argv[3]!]!), w = 360, h = 640;
  const B = new FastRasterizer({ width: w, height: h }).rgba(svg);
  let A: Buffer | undefined;
  try { A = new Rasterizer({ width: w, height: h }).rgba(svg); } catch { A = undefined; }
  let n = 0;
  if (A) for (let i = 0; i < A.length; i += 4) if (Math.max(...[0, 1, 2, 3].map((k) => Math.abs(A![i + k]! - B[i + k]!))) > 8) n++;
  console.log(JSON.stringify({ diff: A ? n : null }));
} else {
  let bad = 0;
  const ok = (c: boolean, m: string) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
  const t = parseTransform("matrix(2 0 0 2 10 20) rotate(90)")!;
  ok(Math.abs(t[0]) < 1e-9 && Math.abs(t[1] - 2) < 1e-9 && t[4] === 10, "parseTransform matrix·rotate");
  ok(parseTransform("perspective(3)") === undefined, "parseTransform refuses unknown");
  ok(foldLeafOpacity(`<rect fill="red" opacity="0.5"/>`) === `<rect fill="red" fill-opacity="0.5"/>`, "fold fill-only");
  ok(foldLeafOpacity(`<rect fill="red" stroke="#000" opacity="0.5"/>`).includes(` opacity="0.5"`), "keep fill+stroke");
  ok(foldLeafOpacity(`<line stroke="#000" opacity="0.5"/>`).includes(`stroke-opacity="0.5"`), "fold stroke-only line");
  for (const name of Object.keys(CASES)) {
    const r = spawnSync(process.execPath, ["--import", "tsx", import.meta.filename, "one", name], { encoding: "utf8" });
    if (r.status !== 0) { ok(false, `${name}: crashed (${(r.stderr || "").split("\n").find((l) => /panick|error/i.test(l)) ?? r.status})`); continue; }
    const { diff } = JSON.parse(r.stdout.trim().split("\n").pop()!);
    ok(diff === null || diff < 60, `${name}: renders; ${diff === null ? "A crashed" : `${diff} px differ from A`}`);
  }
  console.log(bad ? `${bad} failure(s)` : "all passed");
  process.exit(bad ? 1 : 0);
}
