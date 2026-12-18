/**
 * Renders a cinematic test exported to out/<name>/ (scene.json, characters.json, plan.json):
 *  - output frame → scene time map (`plan.times`): freeze frames / hit stops repeat a scene time;
 *  - per-frame post blur from the camera (`plan.post`, see camera.ts): directional blur on pans and
 *    whips, radial zoom blur on fast zooms (ImageMagick), only where the camera itself moves;
 *  - audio (`plan.audio`, a WAV) muxed into the MP4.
 *
 *   npx tsx src/cine/render.ts <name> [width=720] [workers=4]   → deliverables/<plan.output>
 *   npx tsx src/cine/render.ts <name> sheet <first> <last> <step> [cols=10]  → out/<name>/sheet-a-b.png
 * Frames already rendered are kept (delete out/<name>/frames after changing the scene).
 */
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { evaluateScene, frameToSVG, type SceneDoc } from "@anime-studio/core";
import { Rasterizer } from "@anime-studio/cli";
import { prepareScene } from "@anime-studio/rigid";
import type { PostOp } from "./camera";

const ROOT = `${import.meta.dirname}/../..`;
const name = process.argv[2]!;
const DIR = `${ROOT}/out/${name}`;
interface Plan { frames: number; times?: number[]; post?: (PostOp | null)[]; audio?: string; output: string; fps?: number }
const plan = (): Plan => JSON.parse(readFileSync(`${DIR}/plan.json`, "utf8"));
const pad = (f: number) => String(f).padStart(3, "0");

/** ImageMagick post ops on one PNG (in place). */
export function applyPost(file: string, op: PostOp, width: number) {
  const args: string[] = [file];
  const tmp = `${file}.tmp.png`;
  if (op.zoom) {
    const h = Math.round((width * 16) / 9), cx = op.zoom.centre[0] * width, cy = op.zoom.centre[1] * h;
    const n = 6;
    for (let i = 1; i < n; i++) args.push("(", "-clone", "0", "-distort", "SRT", `${cx.toFixed(1)},${cy.toFixed(1)} ${(1 + (op.zoom.amount * i) / (n - 1)).toFixed(4)} 0`, ")");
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

async function worker(k: number, n: number, width: number, frames: number[], dir: string) {
  const scene = JSON.parse(readFileSync(`${DIR}/scene.json`, "utf8")) as SceneDoc;
  const c = await prepareScene(scene, { characters: JSON.parse(readFileSync(`${DIR}/characters.json`, "utf8")) });
  const ras = new Rasterizer({ width, height: Math.round((scene.height * width) / scene.width) });
  const p = plan(), fps = p.fps ?? 30;
  for (let i = k; i < frames.length; i += n) {
    const f = frames[i]!, file = `${dir}/f${pad(f)}.png`;
    writeFileSync(file, ras.png(frameToSVG(evaluateScene(c, p.times?.[f] ?? f / fps))));
    const op = p.post?.[f];
    if (op && dir.endsWith("/frames")) applyPost(file, op, width);
  }
}

async function renderAll(frames: number[], width: number, workers: number, dir: string) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${DIR}/jobs.json`, JSON.stringify(frames));
  await Promise.all(Array.from({ length: workers }, (_, k) => new Promise<void>((res, rej) => {
    const pr = spawn("npx", ["tsx", import.meta.filename, name, "worker", String(k), String(workers), String(width), dir], { stdio: "inherit" });
    pr.on("exit", (code) => (code === 0 ? res() : rej(new Error(`worker ${k} exited ${code}`))));
  })));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, ...args] = process.argv.slice(3);
  if (cmd === "worker") {
    const [k, n, width] = args.slice(0, 3).map(Number);
    await worker(k!, n!, width!, JSON.parse(readFileSync(`${DIR}/jobs.json`, "utf8")), args[3]!);
  } else if (cmd === "sheet") {
    const [a, b, step, cols = 10] = args.map(Number);
    const frames: number[] = [];
    for (let f = a!; f <= b!; f += step!) frames.push(f);
    // (frames of the full render when present, else small ones in their own folder)
    const SHEET = `${DIR}/sheet-frames`;
    const missing = frames.filter((f) => !existsSync(`${DIR}/frames/f${pad(f)}.png`));
    if (missing.length) await renderAll(missing, 270, 4, SHEET);
    const files = frames.map((f) => (existsSync(`${DIR}/frames/f${pad(f)}.png`) ? `${DIR}/frames/f${pad(f)}.png` : `${SHEET}/f${pad(f)}.png`));
    const out = `${DIR}/sheet-${a}-${b}.png`;
    execFileSync("montage", [...files, "-resize", "270x", "-tile", `${cols}x`, "-geometry", "+3+3", "-background", "#222", out]);
    console.log(out);
  } else {
    const width = Number(cmd ?? 720), workers = Number(args[0] ?? 4), p = plan();
    const FR = `${DIR}/frames`;
    const frames: number[] = [];
    for (let f = 0; f < p.frames; f++) if (!existsSync(`${FR}/f${pad(f)}.png`)) frames.push(f);
    if (frames.length) await renderAll(frames, width, workers, FR);
    const mp4 = `${ROOT}/deliverables/${p.output}`;
    const audio = p.audio && existsSync(`${DIR}/${p.audio}`) ? ["-i", `${DIR}/${p.audio}`, "-c:a", "aac", "-b:a", "160k", "-shortest"] : [];
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(p.fps ?? 30), "-i", `${FR}/f%03d.png`, ...audio, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "17", "-preset", "slow", "-movflags", "+faststart", mp4]);
    console.log(mp4);
  }
}
