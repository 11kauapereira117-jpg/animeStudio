/**
 * Performance Engine V4 — renderer "B": the segmented episode render of src/episode/render.ts
 * (kept untouched as the reference "A") with:
 *  - FastRasterizer (raster-fast.ts): canvas-local layer pads + leaf-opacity folding;
 *  - captions rasterized once per distinct caption (not per frame) and laid over the frames by
 *    FFmpeg's overlay filter in the encode (no ImageMagick process per frame);
 *  - per-operation timings logged by every worker (perf-<k>.log) for the benchmark;
 *  - camera post blur in memory on the RGBA (post-mem.ts) and one PNG encode (no ImageMagick);
 *  - draft mode: no camera post blur (the cut and movement check), same 30 fps.
 * Same checkpoints and frame cache as A; the frame key also names the engine, so A and B frames
 * are never mixed in one segment.
 */
import { execFileSync, spawn } from "node:child_process";
import { appendFileSync, existsSync, linkSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import type { SceneDoc } from "@anime-studio/core";
// V4.1: the series fork of the engine core (engine/core-v41: off-frame actors are not drawn)
import { evaluateScene as evaluateV41, frameToSVG } from "../../engine/core-v41/src/index";
const evaluateScene = evaluateV41 as unknown as (c: unknown, t: number) => ReturnType<typeof evaluateV41>;
import { prepareScene } from "@anime-studio/rigid";
import { postRGBA } from "./post-mem";
import { encodePNG } from "./png";
import { FONT_FILE } from "../episode/captions";
import { pad5, sha, type SegmentPlan } from "../episode/render";
import { FastRasterizer } from "./raster-fast";

export interface FastPlan extends SegmentPlan { engine: "fast"; draft?: boolean }

export const frameKeyB = (p: FastPlan, f: number) => sha(`B|${p.draft ? "draft" : ""}|${p.sceneKey}|${p.charsKey}|${p.times[f]}|${JSON.stringify(p.draft ? null : p.post[f] ?? null)}|${p.width}`);

function doneKeys(dir: string): Map<number, string> {
  const m = new Map<number, string>();
  if (!existsSync(dir)) return m;
  for (const f of readdirSync(dir).filter((x) => /^done-\d+\.log$/.test(x)))
    for (const line of readFileSync(`${dir}/${f}`, "utf8").split("\n")) { const [a, k] = line.split(" "); if (a && k) m.set(+a, k); }
  return m;
}

export function prepareSegmentB(dir: string, doc: SceneDoc, plan: FastPlan): number[] {
  mkdirSync(`${dir}/raw`, { recursive: true });
  writeFileSync(`${dir}/scene.json`, JSON.stringify(doc));
  writeFileSync(`${dir}/plan.json`, JSON.stringify(plan));
  const done = doneKeys(dir);
  for (const f of readdirSync(dir).filter((x) => /^(done|perf)-\d+\.log$/.test(x))) rmSync(`${dir}/${f}`);
  const keep: string[] = [], todo: number[] = [];
  for (let f = 0; f < plan.frames; f++) {
    const k = frameKeyB(plan, f);
    if (done.get(f) === k && existsSync(`${dir}/raw/f${pad5(f)}.png`)) keep.push(`${f} ${k}`);
    else if (!plan.draft || f % 2 === 0) todo.push(f);
  }
  writeFileSync(`${dir}/done-0.log`, keep.length ? keep.join("\n") + "\n" : "");
  // a scene that got shorter leaves frames past its end in raw/: the encoder would play them too
  for (const x of readdirSync(`${dir}/raw`)) { const m = /^f(\d+)\.png$/.exec(x); if (m && +m[1]! >= plan.frames) rmSync(`${dir}/raw/${x}`); }
  return todo;
}

export async function drawFramesB(dir: string, characters: string, todo: number[], workers: number) {
  if (!todo.length) return;
  writeFileSync(`${dir}/jobs.json`, JSON.stringify(todo));
  const n = Math.max(1, Math.min(workers, todo.length));
  await Promise.all(Array.from({ length: n }, (_, k) => new Promise<void>((res, rej) => {
    const pr = spawn(process.execPath, ["--import", "tsx", import.meta.filename, "worker", dir, characters, String(k + 1), String(n)], { stdio: "inherit" });
    pr.on("exit", (code) => (code === 0 ? res() : rej(new Error(`render worker ${k + 1} exited ${code}`))));
  })));
}

export interface WorkerScene { dir: string; plan: FastPlan; scene: SceneDoc; compiled: Awaited<ReturnType<typeof prepareScene>>; k: number; prepMs: number; ras?: FastRasterizer; capRas?: FastRasterizer }

/** Draws one frame of a prepared scene into raw/ (+ its caption into capcache/) and logs it. */
export function drawOne(ws: WorkerScene, f: number) {
  const { dir, plan, k } = ws;
  if (!ws.ras) {
    ws.ras = new FastRasterizer({ width: plan.width, height: Math.round((ws.scene.height * plan.width) / ws.scene.width), fonts: [FONT_FILE] }); // text in world props (signs) needs a font: no glyphs = empty box = resvg panic
    ws.capRas = new FastRasterizer({ width: plan.width, height: Math.round((1920 * plan.width) / 1080), fonts: [FONT_FILE] });
    mkdirSync(`${dir}/capcache`, { recursive: true });
    appendFileSync(`${dir}/perf-${k}.log`, `prepare ${ws.prepMs.toFixed(0)}\n`);
  }
  const file = `${dir}/raw/f${pad5(f)}.png`, tmp = `${file}.part.png`;
  const a = performance.now();
  const ev = evaluateScene(ws.compiled, plan.times[f]!);
  const b = performance.now();
  const svg = frameToSVG(ev);
  const cc = performance.now();
  const img = ws.ras.render(svg);
  const d = performance.now();
  // camera post blur in memory (post-mem.ts), then one PNG encode
  const op = plan.draft ? null : plan.post[f];
  const px = op ? postRGBA(img.pixels, img.width, img.height, op) : undefined;
  const e = performance.now();
  const png = px ? encodePNG(px, img.width, img.height) : img.asPng();
  const g = performance.now();
  writeFileSync(tmp, png);
  const h = performance.now();
  renameSync(tmp, file);
  // this frame's caption, rasterized once per distinct caption (shared cache of the segment)
  const ck = capFile(dir, plan.captions[f] ?? "");
  if (!existsSync(ck)) { writeFileSync(`${ck}.${k}.part`, ws.capRas!.png(plan.captions[f] || BLANK)); renameSync(`${ck}.${k}.part`, ck); }
  appendFileSync(`${dir}/done-${k}.log`, `${f} ${frameKeyB(plan, f)}\n`);
  appendFileSync(`${dir}/perf-${k}.log`, `frame ${f} eval ${(b - a).toFixed(0)} svg ${(cc - b).toFixed(0)} raster ${(d - cc).toFixed(0)} post ${(e - d).toFixed(0)} png ${(g - e).toFixed(0)} write ${(h - g).toFixed(0)} total ${(performance.now() - a).toFixed(0)}\n`);
}

async function worker(dir: string, charsFile: string, k: number, n: number) {
  const t0 = performance.now();
  const plan = JSON.parse(readFileSync(`${dir}/plan.json`, "utf8")) as FastPlan;
  const scene = JSON.parse(readFileSync(`${dir}/scene.json`, "utf8")) as SceneDoc;
  const compiled = await prepareScene(scene, { characters: JSON.parse(readFileSync(charsFile, "utf8")) });
  const ws: WorkerScene = { dir, plan, scene, compiled, k, prepMs: performance.now() - t0 };
  const jobs = JSON.parse(readFileSync(`${dir}/jobs.json`, "utf8")) as number[];
  for (let i = k - 1; i < jobs.length; i += n) drawOne(ws, jobs[i]!);
}

/** Draft: every odd frame repeats the even one before it (half the drawing, still 30 fps). */
export function fillDraftFrames(dir: string, plan: FastPlan) {
  if (!plan.draft) return;
  const log: string[] = [];
  for (let f = 1; f < plan.frames; f += 2) {
    const out = `${dir}/raw/f${pad5(f)}.png`;
    rmSync(out, { force: true });
    linkSync(`${dir}/raw/f${pad5(f - 1)}.png`, out);
    log.push(`${f} ${frameKeyB(plan, f)}`);
  }
  if (log.length) appendFileSync(`${dir}/done-0.log`, log.join("\n") + "\n");
}

export const segmentKeyB = (p: FastPlan, crf: number) => sha(Array.from({ length: p.frames }, (_, f) => frameKeyB(p, f)).join(",") + "|" + p.captions.map(sha).join(",") + `|crf${crf}`);

const BLANK = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"/>`;
const capFile = (dir: string, svg: string) => `${dir}/capcache/${sha(`${svg}`)}.png`;

/** Captions: one PNG per distinct caption (drawn by the workers, capcache/), linked per frame; FFmpeg overlays them while encoding. */
export function encodeSegmentB(dir: string, plan: FastPlan, crf = 17): boolean {
  const args = encodeArgs(dir, plan, crf);
  if (!args) return false;
  execFileSync("ffmpeg", args);
  writeFileSync(`${dir}/seg.key`, segmentKeyB(plan, crf));
  rmSync(`${dir}/cap`, { recursive: true, force: true });
  return true;
}

/** encodeSegmentB without blocking (the V4.1 pool encodes a scene while the next ones are drawn). */
export async function encodeSegmentAsync(dir: string, plan: FastPlan, crf = 17): Promise<boolean> {
  const args = encodeArgs(dir, plan, crf);
  if (!args) return false;
  await new Promise<void>((res, rej) => { const p = spawn("ffmpeg", args, { stdio: "inherit" }); p.on("exit", (c) => (c === 0 ? res() : rej(new Error(`ffmpeg exited ${c}`)))); });
  writeFileSync(`${dir}/seg.key`, segmentKeyB(plan, crf));
  rmSync(`${dir}/cap`, { recursive: true, force: true });
  return true;
}

/** Prepares the caption links and returns the FFmpeg arguments (undefined: the segment is up to date). */
function encodeArgs(dir: string, plan: FastPlan, crf: number): string[] | undefined {
  const key = segmentKeyB(plan, crf);
  if (existsSync(`${dir}/seg.mp4`) && existsSync(`${dir}/seg.key`) && readFileSync(`${dir}/seg.key`, "utf8") === key) return undefined;
  const capDir = `${dir}/cap`;
  rmSync(capDir, { recursive: true, force: true });
  mkdirSync(capDir, { recursive: true });
  mkdirSync(`${dir}/capcache`, { recursive: true });
  let ras: FastRasterizer | undefined; // only for captions edited after the frames were drawn
  for (let f = 0; f < plan.frames; f++) {
    const file = capFile(dir, plan.captions[f] ?? "");
    if (!existsSync(file)) { ras ??= new FastRasterizer({ width: plan.width, height: Math.round((1920 * plan.width) / 1080), fonts: [FONT_FILE] }); writeFileSync(file, ras.png(plan.captions[f] || BLANK)); }
    linkSync(file, `${capDir}/c${pad5(f)}.png`);
  }
  return ["-y", "-loglevel", "error", "-framerate", String(plan.fps), "-i", `${dir}/raw/f%05d.png`, "-framerate", String(plan.fps), "-i", `${capDir}/c%05d.png`,
    "-filter_complex", "[0:v][1:v]overlay=0:0:format=auto", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", String(crf), "-preset", "medium", "-threads", "2", "-r", String(plan.fps), `${dir}/seg.mp4`];
}

if (import.meta.url === `file://${process.argv[1]}` && process.argv[2] === "worker") {
  const [dir, chars, k, n] = process.argv.slice(3);
  await worker(dir!, chars!, +k!, +n!);
}
