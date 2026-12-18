/**
 * Renders a scene exported by `test8s.ts` (out/test8s/scene.json + characters.json) to PNG frames
 * with resvg (Rasterizer) in parallel worker processes, then encodes an H.264 MP4 with ffmpeg.
 *
 *   npx tsx src/video.ts [width=720] [step=1] [workers=4]   → out/test8s/frames/, deliverables/teste-8s-D.mp4
 *   npx tsx src/video.ts sheet <first> <last> <step>         → a contact sheet of those frames
 */
import { existsSync, execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { evaluateScene, frameToSVG, type SceneDoc } from "@anime-studio/core";
import { Rasterizer } from "@anime-studio/cli";
import { prepareScene } from "@anime-studio/rigid";

const DIR = `${import.meta.dirname}/../out/test8s`;
const FRAMES = `${DIR}/frames`, SHEET = `${DIR}/sheet-frames`;

async function worker(k: number, n: number, width: number, frames: number[], dir = FRAMES) {
  const scene = JSON.parse(readFileSync(`${DIR}/scene.json`, "utf8")) as SceneDoc;
  const characters = JSON.parse(readFileSync(`${DIR}/characters.json`, "utf8"));
  const c = await prepareScene(scene, { characters });
  const ras = new Rasterizer({ width, height: Math.round((scene.height * width) / scene.width) });
  for (let i = k; i < frames.length; i += n) {
    const f = frames[i];
    writeFileSync(`${dir}/f${String(f).padStart(3, "0")}.png`, ras.png(frameToSVG(evaluateScene(c, f / scene.fps))));
  }
}

async function renderAll(frames: number[], width: number, workers: number, dir = FRAMES) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${DIR}/jobs.json`, JSON.stringify(frames));
  await Promise.all(
    Array.from({ length: workers }, (_, k) =>
      new Promise<void>((res, rej) => {
        const p = spawn("npx", ["tsx", import.meta.filename, "worker", String(k), String(workers), String(width), dir], { stdio: "inherit" });
        p.on("exit", (code) => (code === 0 ? res() : rej(new Error(`worker ${k} exited ${code}`))));
      }),
    ),
  );
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === "worker") {
  const [k, n, width] = args.slice(0, 3).map(Number);
  await worker(k, n, width, JSON.parse(readFileSync(`${DIR}/jobs.json`, "utf8")), args[3] ?? FRAMES);
} else if (cmd === "sheet") {
  const [a, b, step, cols = 8] = args.map(Number);
  const frames: number[] = [];
  for (let f = a; f <= b; f += step) frames.push(f);
  // (its own folder: the video's frames are kept)
  await renderAll(frames, 270, 4, SHEET);
  const files = frames.map((f) => `${SHEET}/f${String(f).padStart(3, "0")}.png`);
  const out = `${DIR}/sheet-${a}-${b}.png`;
  execFileSync("montage", [...files, "-tile", `${cols}x`, "-geometry", "+3+3", "-background", "#222", "-fill", "#fff", "-pointsize", "14", out]);
  console.log(out);
} else {
  const width = Number(cmd ?? 720), step = Number(args[0] ?? 1), workers = Number(args[1] ?? 4);
  const frames: number[] = [];
  // Only the frames not rendered yet (delete out/test8s/frames/ after changing the scene).
  for (let f = 0; f < 240; f += step) if (!existsSync(`${FRAMES}/f${String(f).padStart(3, "0")}.png`)) frames.push(f);
  if (frames.length) await renderAll(frames, width, workers);
  const mp4 = `${import.meta.dirname}/../deliverables/teste-8s-D.mp4`;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "30", "-i", `${FRAMES}/f%03d.png`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "17", "-preset", "slow", "-movflags", "+faststart", mp4]);
  console.log(mp4);
}
