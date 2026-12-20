/**
 * Segmented episode render with a frame cache and checkpoints.
 *
 * One segment per script scene, in out/episodes/<id>/seg-<scene>/:
 *   scene.json, plan.json   the engine scene and its per-frame plan (times, post, captions)
 *   raw/f00000.png          the frame, post blur applied (the CACHE: kept between runs)
 *   done-<worker>.log       a line "frame key" appended after each frame is safely on disk (the
 *                           CHECKPOINT: a crash or a stop loses at most the frames being drawn)
 *   seg.mp4 + seg.key       the encoded segment and the key of what it was made from
 *
 * A frame's key is a hash of everything that draws it (scene, characters, time, post op, width).
 * On every run only frames whose key changed or that are missing are drawn again; a segment is
 * re-encoded only when one of its frames or captions changed. Captions are composited over the
 * frame at encode time (never blurred, and editing them never redraws the animation).
 */
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, linkSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { evaluateScene, frameToSVG, type SceneDoc } from "@anime-studio/core";
import { Rasterizer } from "@anime-studio/cli";
import { prepareScene } from "@anime-studio/rigid";
import { applyPost } from "../cine/render";
import type { PostOp } from "../cine/camera";
import { FONT_FILE } from "./captions";

export const pad5 = (f: number) => String(f).padStart(5, "0");
export const sha = (s: string) => createHash("sha1").update(s).digest("hex").slice(0, 16);

export interface SegmentPlan {
  id: string;
  fps: number;
  width: number;
  /** Global first frame and frame count. */
  f0: number;
  frames: number;
  times: number[];
  post: (PostOp | null)[];
  /** Caption overlay per frame (an SVG, "" = none). */
  captions: string[];
  /** Hashes of the scene and the characters (part of every frame key). */
  sceneKey: string;
  charsKey: string;
}

export const frameKey = (p: SegmentPlan, f: number) => sha(`${p.sceneKey}|${p.charsKey}|${p.times[f]}|${JSON.stringify(p.post[f] ?? null)}|${p.width}`);

/** Frames already safely drawn with their keys (from the worker logs). */
function doneKeys(dir: string): Map<number, string> {
  const m = new Map<number, string>();
  if (!existsSync(dir)) return m;
  for (const f of readdirSync(dir).filter((x) => /^done-\d+\.log$/.test(x)))
    for (const line of readFileSync(`${dir}/${f}`, "utf8").split("\n")) {
      const [a, k] = line.split(" ");
      if (a && k) m.set(+a, k);
    }
  return m;
}

/** Writes the segment's inputs; returns the frames that must be drawn. */
export function prepareSegment(dir: string, doc: SceneDoc, plan: SegmentPlan): number[] {
  mkdirSync(`${dir}/raw`, { recursive: true });
  writeFileSync(`${dir}/scene.json`, JSON.stringify(doc));
  writeFileSync(`${dir}/plan.json`, JSON.stringify(plan));
  const done = doneKeys(dir);
  // compact the logs into one checkpoint
  for (const f of readdirSync(dir).filter((x) => /^done-\d+\.log$/.test(x))) rmSync(`${dir}/${f}`);
  const keep: string[] = [];
  const todo: number[] = [];
  for (let f = 0; f < plan.frames; f++) {
    const k = frameKey(plan, f);
    if (done.get(f) === k && existsSync(`${dir}/raw/f${pad5(f)}.png`)) keep.push(`${f} ${k}`);
    else todo.push(f);
  }
  writeFileSync(`${dir}/done-0.log`, keep.length ? keep.join("\n") + "\n" : "");
  // a scene that got shorter leaves frames past its end in raw/: the encoder would play them too
  for (const x of readdirSync(`${dir}/raw`)) { const m = /^f(\d+)\.png$/.exec(x); if (m && +m[1]! >= plan.frames) rmSync(`${dir}/raw/${x}`); }
  return todo;
}

/** Draws frames in `workers` child processes (each prepares the scene once). */
export async function drawFrames(dir: string, characters: string, todo: number[], workers: number) {
  if (!todo.length) return;
  writeFileSync(`${dir}/jobs.json`, JSON.stringify(todo));
  const n = Math.max(1, Math.min(workers, todo.length));
  await Promise.all(Array.from({ length: n }, (_, k) => new Promise<void>((res, rej) => {
    const pr = spawn("npx", ["tsx", import.meta.filename, "worker", dir, characters, String(k + 1), String(n)], { stdio: "inherit" });
    pr.on("exit", (code) => (code === 0 ? res() : rej(new Error(`render worker ${k + 1} exited ${code}`))));
  })));
}

async function worker(dir: string, charsFile: string, k: number, n: number) {
  const plan = JSON.parse(readFileSync(`${dir}/plan.json`, "utf8")) as SegmentPlan;
  const scene = JSON.parse(readFileSync(`${dir}/scene.json`, "utf8")) as SceneDoc;
  const c = await prepareScene(scene, { characters: JSON.parse(readFileSync(charsFile, "utf8")) });
  const ras = new Rasterizer({ width: plan.width, height: Math.round((scene.height * plan.width) / scene.width) });
  const jobs = JSON.parse(readFileSync(`${dir}/jobs.json`, "utf8")) as number[];
  for (let i = k - 1; i < jobs.length; i += n) {
    const f = jobs[i]!, file = `${dir}/raw/f${pad5(f)}.png`, tmp = `${file}.part.png`;
    writeFileSync(tmp, ras.png(frameToSVG(evaluateScene(c, plan.times[f]!))));
    const op = plan.post[f];
    if (op) applyPost(tmp, op, plan.width);
    renameSync(tmp, file);
    appendFileSync(`${dir}/done-${k}.log`, `${f} ${frameKey(plan, f)}\n`);
  }
}

/** Key of the encoded segment: every frame key, every caption and the encoder settings. */
export const segmentKey = (p: SegmentPlan, crf: number) => sha(Array.from({ length: p.frames }, (_, f) => frameKey(p, f)).join(",") + "|" + p.captions.map(sha).join(",") + `|crf${crf}`);

/** Composites the captions and encodes the segment (skipped when its key is unchanged). */
export function encodeSegment(dir: string, plan: SegmentPlan, crf = 17): boolean {
  const key = segmentKey(plan, crf);
  if (existsSync(`${dir}/seg.mp4`) && existsSync(`${dir}/seg.key`) && readFileSync(`${dir}/seg.key`, "utf8") === key) return false;
  const fin = `${dir}/final`;
  rmSync(fin, { recursive: true, force: true });
  mkdirSync(fin, { recursive: true });
  const ras = new Rasterizer({ width: plan.width, height: Math.round((1920 * plan.width) / 1080), fonts: [FONT_FILE] });
  for (let f = 0; f < plan.frames; f++) {
    const raw = `${dir}/raw/f${pad5(f)}.png`, out = `${fin}/f${pad5(f)}.png`;
    if (!plan.captions[f]) { linkSync(raw, out); continue; }
    const cap = `${fin}/c${pad5(f)}.png`;
    writeFileSync(cap, ras.png(plan.captions[f]!));
    execFileSync("convert", [raw, cap, "-composite", out]);
    rmSync(cap);
  }
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(plan.fps), "-i", `${fin}/f%05d.png`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", String(crf), "-preset", "medium", "-r", String(plan.fps), `${dir}/seg.mp4`]);
  writeFileSync(`${dir}/seg.key`, key);
  rmSync(fin, { recursive: true, force: true });
  return true;
}

/** Joins the segments (no re-encode) and lays the mixed audio under them. */
/**
 * V6: two-pass EBU R128 loudness normalisation to the shorts target (-14 LUFS, true peak -1.5 dB).
 * The V5 mixes measured about -18 LUFS: played quieter than everything around them on the platforms.
 */
export function loudnormFilter(audio: string, I = -14, TP = -1.5, LRA = 11): string {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", audio, "-af", `loudnorm=I=${I}:TP=${TP}:LRA=${LRA}:print_format=json`, "-f", "null", "-"], { encoding: "utf8", maxBuffer: 64 << 20 });
  try {
    const m = JSON.parse(r.stderr.slice(r.stderr.lastIndexOf("{"), r.stderr.lastIndexOf("}") + 1));
    return `loudnorm=I=${I}:TP=${TP}:LRA=${LRA}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
  } catch { return `loudnorm=I=${I}:TP=${TP}:LRA=${LRA}`; }
}

export function joinSegments(dirs: string[], audio: string | undefined, out: string) {
  const list = `${out}.txt`;
  writeFileSync(list, dirs.map((d) => `file '${d}/seg.mp4'`).join("\n") + "\n");
  const a = audio && existsSync(audio) ? ["-i", audio, "-map", "0:v", "-map", "1:a", "-af", loudnormFilter(audio), "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-shortest"] : [];
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, ...a, "-c:v", "copy", "-movflags", "+faststart", out]);
  rmSync(list);
}

if (import.meta.url === `file://${process.argv[1]}` && process.argv[2] === "worker") {
  const [dir, chars, k, n] = process.argv.slice(3);
  await worker(dir!, chars!, +k!, +n!);
}
