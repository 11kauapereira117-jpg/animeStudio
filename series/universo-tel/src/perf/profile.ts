/**
 * Per-operation cost of one frame of a rendered episode segment (CPU time, so a busy machine
 * distorts it less than wall time).  npx tsx src/perf/profile.ts <segDir> <charsJson> <width> f1,f2,...
 */
import { readFileSync, writeFileSync } from "node:fs";
import { evaluateScene, frameToSVG, type SceneDoc } from "@anime-studio/core";
import { Rasterizer, guardOpacity } from "@anime-studio/cli";
import { prepareScene } from "@anime-studio/rigid";
import { Resvg } from "/home/user/animeStudio/node_modules/.pnpm/@resvg+resvg-js@2.6.2/node_modules/@resvg/resvg-js/index.js";

const [dir, chars, w, list] = process.argv.slice(2);
const width = +w!;
const plan = JSON.parse(readFileSync(`${dir}/plan.json`, "utf8"));
const scene = JSON.parse(readFileSync(`${dir}/scene.json`, "utf8")) as SceneDoc;
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; };
const T: Record<string, number[]> = {};
const time = <X>(k: string, fn: () => X): X => { const a = cpu(), t = performance.now(); const x = fn(); (T[k] ??= []).push(cpu() - a); (T[k + " wall"] ??= []).push(performance.now() - t); return x; };
const t0 = performance.now();
const c = await prepareScene(scene, { characters: JSON.parse(readFileSync(chars!, "utf8")) });
console.log("prepareScene wall ms", (performance.now() - t0).toFixed(0));
const ras = new Rasterizer({ width, height: Math.round((scene.height * width) / scene.width) });
for (const f of list!.split(",").map(Number)) {
  const ev = time("evaluateScene", () => evaluateScene(c, plan.times[f]));
  const svg = time("frameToSVG", () => frameToSVG(ev));
  const g = time("guardOpacity", () => guardOpacity(svg));
  const font = ras.fonts.fontOptions(g);
  const r = time("resvg parse", () => new Resvg(g, { fitTo: { mode: "width", value: width }, font, shapeRendering: 2, textRendering: 1, imageRendering: 0 }));
  const img = time("resvg render", () => r.render());
  const png = time("png encode", () => img.asPng());
  time("disk write", () => writeFileSync(`/tmp/claude-0/s/955142155581/scratchpad/p.png`, png));
  console.log(Object.entries(T).filter(([k])=>!k.endsWith("wall")).map(([k,v])=>k+"="+v[v.length-1]!.toFixed(0)).join(" "));
  console.log(`f${f}: svg ${(svg.length / 1024).toFixed(0)} KB, guarded ${(g.length / 1024).toFixed(0)} KB, pads ${(g.match(/width="2000000"/g) ?? []).length}, filters ${(svg.match(/<filter/g) ?? []).length}, masks ${(svg.match(/<mask/g) ?? []).length}, clips ${(svg.match(/<clipPath/g) ?? []).length}, gradients ${(svg.match(/Gradient /g) ?? []).length}, paths ${(svg.match(/<path/g) ?? []).length}`);
}
for (const [k, v] of Object.entries(T)) if (!k.endsWith("wall")) console.log(k.padEnd(26), "cpu ms avg", (v.reduce((a, b) => a + b, 0) / v.length).toFixed(0).padStart(6), "  wall avg", (T[k + " wall"]!.reduce((a, b) => a + b, 0) / v.length).toFixed(0));
if (process.env.DUMP) { const ev = evaluateScene(c, plan.times[+process.env.DUMP]); writeFileSync(`/tmp/claude-0/s/955142155581/scratchpad/f.svg`, frameToSVG(ev)); }
