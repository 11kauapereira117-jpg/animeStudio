import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { postRGBA } from "./post-mem";
const S = "/tmp/claude-0/s/955142155581/scratchpad/", src = process.argv[2]!, w = 720, h = 1280;
const op = { motion: { length: 36, angle: 61.66 }, zoom: { amount: 0.12, centre: [0.5, 0.5] as [number, number] } };
const rgba = execFileSync("ffmpeg", ["-loglevel", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "rgba", "-"], { maxBuffer: 1 << 26 });
for (const [name, o] of [["zoom", { zoom: op.zoom }], ["motion", { motion: op.motion }], ["both", op]] as const) {
  const t = performance.now(); const out = postRGBA(new Uint8Array(rgba), w, h, o as never); const ms = performance.now() - t;
  writeFileSync(S + `mem-${name}.rgba`, out);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${w}x${h}`, "-i", S + `mem-${name}.rgba`, S + `mem-${name}.png`]);
  execFileSync("cp", [src, S + `im-${name}.png`]);
  const { applyPost } = await import("../cine/render");
  applyPost(S + `im-${name}.png`, o as never, w);
  let psnr = ""; try { execFileSync("compare", ["-metric", "PSNR", S + `im-${name}.png`, S + `mem-${name}.png`, "null:"]); } catch (e: any) { psnr = String(e.stderr).trim(); }
  console.log(name.padEnd(7), `mem ${ms.toFixed(0)} ms`, "PSNR vs ImageMagick", psnr);
}
