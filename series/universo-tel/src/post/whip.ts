/**
 * "Whip" cut: a 3-frame horizontal motion blur over chosen cuts (last frame before, the cut frame, the first after).
 *   npx tsx src/post/whip.ts in.mp4 out.mp4 2.0,6.0 [fps=24] [strength=90]
 */
import { execFileSync } from "node:child_process";
const [inp, out, list, fpsA, strA] = process.argv.slice(2);
const fps = +(fpsA ?? 24), px = +(strA ?? 90), cuts = (list ?? "").split(",").filter(Boolean).map(Number);
const en = cuts.map((t) => `between(t,${(t - 1.5 / fps).toFixed(4)},${(t + 1.5 / fps).toFixed(4)})`).join("+") || "0";
// a strong horizontal box blur only on those frames reads as a fast pan between shots
const vf = `avgblur=sizeX=${Math.round(px / 2)}:sizeY=1:enable='${en}',avgblur=sizeX=${Math.round(px / 4)}:sizeY=1:enable='${en}'`;
execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", inp!, "-vf", vf, "-c:a", "copy", out!], { stdio: "inherit" });
console.log(out);
