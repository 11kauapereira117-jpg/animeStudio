import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { postRGBA } from "./post-mem";
const src = process.argv[2]!, w = 1080, h = 1920;
const rgba = new Uint8Array(execFileSync("ffmpeg", ["-loglevel", "error", "-i", src, "-vf", `scale=${w}:${h}`, "-f", "rawvideo", "-pix_fmt", "rgba", "-"], { maxBuffer: 1 << 27 }));
const op = { motion: { length: 36, angle: 61.66 }, zoom: { amount: 0.12, centre: [0.5, 0.5] as [number, number] } };
for (const [k, o] of [["zoom", { zoom: op.zoom }], ["motion", { motion: op.motion }], ["both", op]] as const) {
  postRGBA(rgba, w, h, o as never);
  const t = performance.now(); const out = postRGBA(rgba, w, h, o as never);
  console.log(k, (performance.now() - t).toFixed(0), "ms", createHash("sha1").update(out).digest("hex").slice(0, 12));
}
