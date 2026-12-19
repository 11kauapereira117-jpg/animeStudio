/**
 * The camera post blur of src/cine/render.ts (applyPost, kept as the reference) with the same
 * ImageMagick operations, tuned for parallel workers:
 *  - one ImageMagick thread per process (`-limit thread 1`): the workers already fill the cores,
 *    and OpenMP threads on top of them only fight for the CPU;
 *  - the zoom copies use bilinear interpolation (`-filter point -interpolate bilinear`) instead of
 *    the default EWA resampling: they are averaged into a blur, so the result is visually the same
 *    (measured: research/PERFORMANCE.md).
 */
import { execFileSync } from "node:child_process";
import { renameSync } from "node:fs";
import type { PostOp } from "../cine/camera";

export function applyPostFast(file: string, op: PostOp, width: number, opts: { threads?: number; bilinear?: boolean } = {}) {
  const args: string[] = ["-limit", "thread", String(opts.threads ?? 1), file];
  const tmp = `${file}.tmp.png`;
  if (op.zoom) {
    const h = Math.round((width * 16) / 9), cx = op.zoom.centre[0] * width, cy = op.zoom.centre[1] * h;
    const n = 6;
    for (let i = 1; i < n; i++) args.push("(", "-clone", "0", ...(opts.bilinear ?? true ? ["-filter", "point", "-interpolate", "bilinear"] : []), "-distort", "SRT", `${cx.toFixed(1)},${cy.toFixed(1)} ${(1 + (op.zoom.amount * i) / (n - 1)).toFixed(4)} 0`, ")");
    args.push("-evaluate-sequence", "mean");
  }
  if (op.motion) {
    const sig = (op.motion.length / 2.5).toFixed(2), a = op.motion.angle;
    args.push("(", "+clone", "-motion-blur", `0x${sig}+${a.toFixed(1)}`, ")", "(", "-clone", "0", "-motion-blur", `0x${sig}+${(a + 180).toFixed(1)}`, ")", "-delete", "0", "-evaluate-sequence", "mean");
  }
  args.push(tmp);
  execFileSync("convert", args);
  renameSync(tmp, file);
}
