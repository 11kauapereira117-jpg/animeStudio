/**
 * Benchmark A (engine Rasterizer + ImageMagick post) vs B (FastRasterizer + in-memory post) on the
 * same frames of an episode render's segments, in N parallel workers, with per-operation times and
 * peak memory.  npx tsx src/perf/bench90.ts <outDir> <A|B> <workers> <width> <outTag>
 * Frames: 90 representative frames of EP01 preview v2 (church 9 characters + camera blur + sneeze,
 * kitchen, walk, montage FX). Output PNGs go to <outDir>-bench<tag>/<seg>/fNNNNN.png.
 */
import { spawn } from "node:child_process";
import { appendFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { evaluateScene, frameToSVG, type SceneDoc } from "@anime-studio/core";
import { Rasterizer } from "@anime-studio/cli";
import { prepareScene } from "@anime-studio/rigid";
import { applyPost } from "../cine/render";
import { pad5, type SegmentPlan } from "../episode/render";
import { FastRasterizer } from "./raster-fast";
import { postRGBA } from "./post-mem";
import { encodePNG } from "./png";

export const PICK: Record<string, number[]> = {
  s01: [0, 10, 20, 24, 25, 26, 27, 28, 40, 50, 60, 64, 66, 68, 70, 72, 74, 80, 95, 105, 115, 140, 160, 175, 190, 210, 225, 245, 260, 280], // 30: wide, nose snap, whip/zoom blur, sneeze+vanish, ring, reveal, faint
  s02: [0, 4, 8, 12, 14, 16, 20, 30, 45, 60, 70, 76], // 12: kitchen, teleport in, spit
  s03: [0, 6, 12, 18, 24, 30, 36, 42, 48, 54, 60, 66, 71], // 13: memory grade, walk
  s04: [0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84, 88, 92, 96, 99, 100, 101, 70, 30, 10, 2, 6, 14, 18].slice(0, 35), // 35: calendar, cat, pepper, counter, celebration
};

async function worker(out: string, engine: string, k: number, n: number, width: number, tag: string) {
  const jobs: [string, number][] = Object.entries(PICK).flatMap(([s, fs]) => fs.map((f) => [s, f] as [string, number]));
  let cur = "", c: any, plan!: SegmentPlan, rasA: Rasterizer | undefined, rasB: FastRasterizer | undefined;
  const log = `${out}-bench${tag}/perf-${k}.log`;
  for (let i = k - 1; i < jobs.length; i += n) {
    const [s, f] = jobs[i]!;
    if (s !== cur) {
      const t = performance.now();
      cur = s;
      plan = JSON.parse(readFileSync(`${out}/seg-${s}/plan.json`, "utf8"));
      const scene = JSON.parse(readFileSync(`${out}/seg-${s}/scene.json`, "utf8")) as SceneDoc;
      c = await prepareScene(scene, { characters: JSON.parse(readFileSync(`${out}/characters.json`, "utf8")) });
      const h = Math.round((1920 * width) / 1080);
      if (engine === "A") rasA = new Rasterizer({ width, height: h }); else rasB = new FastRasterizer({ width, height: h });
      appendFileSync(log, `prepare ${s} ${(performance.now() - t).toFixed(0)}\n`);
    }
    const file = `${out}-bench${tag}/${s}/f${pad5(f)}.png`;
    const a = performance.now();
    const svg = frameToSVG(evaluateScene(c, plan.times[f]!));
    const b = performance.now();
    const op = plan.post[f];
    let rast = 0, post = 0, png = 0;
    if (engine === "A") {
      const x = performance.now(); const buf = rasA!.png(svg); rast = performance.now() - x;
      writeFileSync(file, buf);
      const y = performance.now(); if (op) applyPost(file, op, width); post = performance.now() - y;
    } else {
      const x = performance.now(); const img = rasB!.render(svg); rast = performance.now() - x;
      const y = performance.now(); const px = op ? postRGBA(img.pixels, img.width, img.height, op) : undefined; post = performance.now() - y;
      const z = performance.now(); const buf = px ? encodePNG(px, img.width, img.height) : img.asPng(); png = performance.now() - z;
      writeFileSync(file, buf);
    }
    appendFileSync(log, `frame ${s} ${f} eval ${(b - a).toFixed(0)} raster ${rast.toFixed(0)} post ${post.toFixed(0)} png ${png.toFixed(0)} total ${(performance.now() - a).toFixed(0)} rssMB ${(process.memoryUsage().rss / 1048576).toFixed(0)}\n`);
  }
  appendFileSync(log, `maxRSSMB ${(process.resourceUsage().maxRSS / 1024).toFixed(0)}\n`);
}

const [out, engine, w, width, tag] = process.argv.slice(2);
if (process.argv[7] === "worker") {
  await worker(out!, engine!, +process.argv[8]!, +process.argv[9]!, +width!, tag!);
} else {
  const n = +w!;
  rmSync(`${out}-bench${tag}`, { recursive: true, force: true });
  for (const s of Object.keys(PICK)) mkdirSync(`${out}-bench${tag}/${s}`, { recursive: true });
  const t = performance.now();
  await Promise.all(Array.from({ length: n }, (_, k) => new Promise<void>((res, rej) => {
    const pr = spawn(process.execPath, ["--import", "tsx", import.meta.filename, out!, engine!, w!, width!, tag!, "worker", String(k + 1), String(n)], { stdio: "inherit" });
    pr.on("exit", (code) => (code === 0 ? res() : rej(new Error(`worker exited ${code}`))));
  })));
  const wall = (performance.now() - t) / 1000, frames = Object.values(PICK).flat().length;
  const lines = Array.from({ length: n }, (_, k) => readFileSync(`${out}-bench${tag}/perf-${k + 1}.log`, "utf8")).join("");
  const avg: Record<string, number[]> = {};
  for (const l of lines.split("\n").filter((x) => x.startsWith("frame"))) { const p = l.split(" "); for (let i = 3; i < p.length; i += 2) (avg[`${p[1]} ${p[i]}`] ??= []).push(+p[i + 1]!); }
  const peak = Math.max(...[...lines.matchAll(/maxRSSMB (\d+)/g)].map((m) => +m[1]!));
  const res = { engine, workers: n, width, frames, wall: +wall.toFixed(1), perFrame: +(wall / frames).toFixed(3), fps: +(frames / wall).toFixed(2), peakRSSperWorkerMB: peak,
    perSegmentMs: Object.fromEntries(Object.entries(avg).filter(([k]) => !k.endsWith("rssMB")).map(([k, v]) => [k, Math.round(v.reduce((a, b) => a + b, 0) / v.length)])) };
  writeFileSync(`${out}-bench${tag}/result.json`, JSON.stringify(res, null, 1));
  console.log(JSON.stringify(res));
}
