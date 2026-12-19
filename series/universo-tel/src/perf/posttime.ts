import { copyFileSync } from "node:fs";
import { applyPost } from "../cine/render";
const src = process.argv[2]!, tmp = "/tmp/claude-0/s/955142155581/scratchpad/post.png";
const op = { motion: { length: 36, angle: 61.66 }, zoom: { amount: 0.12, centre: [0.5, 0.5] as [number, number] } };
for (const [k, o] of [["zoom+motion", op], ["motion", { motion: op.motion }], ["zoom", { zoom: op.zoom }]] as const) {
  copyFileSync(src, tmp); const t = performance.now(); applyPost(tmp, o as never, 720); console.log(k, (performance.now() - t).toFixed(0), "ms");
}
