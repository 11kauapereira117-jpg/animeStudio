/**
 * Frame-by-frame A vs B: PSNR of every raw frame of two renders of the same episode (same times,
 * same width), worst frames first.  npx tsx src/perf/framecmp.ts <outA> <outB> [segments]
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
const [A, B, only] = process.argv.slice(2);
const segs = readdirSync(A!).filter((d) => d.startsWith("seg-") && (!only || only.split(",").includes(d.slice(4))));
const rows: [string, number][] = [];
for (const s of segs) {
  const files = readdirSync(`${A}/${s}/raw`).filter((f) => /^f\d+\.png$/.test(f));
  for (const f of files) {
    if (!existsSync(`${B}/${s}/raw/${f}`)) continue;
    let out = "";
    try { out = execFileSync("compare", ["-metric", "PSNR", `${A}/${s}/raw/${f}`, `${B}/${s}/raw/${f}`, "null:"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); }
    catch (e: any) { out = String(e.stderr); }
    const v = /inf/.test(out) ? 99 : parseFloat(out);
    rows.push([`${s}/${f}`, v]);
  }
}
rows.sort((a, b) => a[1] - b[1]);
const by = (lo: number) => rows.filter((r) => r[1] >= lo).length;
console.log(`frames ${rows.length}; PSNR ≥ 40 dB: ${by(40)}, ≥ 35: ${by(35)}, ≥ 30: ${by(30)}; median ${rows[Math.floor(rows.length / 2)]?.[1].toFixed(1)} dB`);
console.log("worst:", rows.slice(0, 8).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(" | "));
