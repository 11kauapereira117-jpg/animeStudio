/**
 * Build de "Sobrevivendo 7 dias numa cidade abandonada — ep. 1" (16:9, só pt): gera a produção, roda o
 * validador e escreve out/cidade7/timeline.json. --stills: folha de contato; --at t1,t2: quadros soltos.
 *
 *   npx tsx apps/tel-rtr/engine/build_cidade7.ts [--stills] [--three] [--only c01,c02] [--at 3,10]
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { compileSequence, evaluateSequence, frameToSVG } from "@anime-studio/core";
import { CIDADE7_CAST, VH, VW, cidade7Episode } from "../story/cidade7";
import { setViewport } from "./viewport";
import { GATO_ANIMALS, buildMixedCast } from "./cast";
import { postFrame } from "./post";
import { buildProduction } from "./production";
import { shotKindAt } from "./look";
import { validateProduction } from "./validate";

const arg = (k: string) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : null);
setViewport(VW, VH);
const EP = cidade7Episode();
const APP = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(APP, "out", "cidade7");
mkdirSync(join(OUT, "build"), { recursive: true });

const only = arg("--only")?.split(",") ?? null;
const stories = only ? EP.stories.filter((s) => only.includes(s.id)) : EP.stories;
const offset = stories[0].start;
const shifted = stories.map((s) => ({ ...s, start: s.start - offset, end: s.end - offset }));
const duration = only ? shifted[shifted.length - 1].end : EP.duration;
const cast = buildMixedCast(CIDADE7_CAST);
const prod = buildProduction(shifted, cast, EP.timings, { duration });

for (const [id, s] of Object.entries(prod.scenes)) writeFileSync(join(OUT, "build", `${id}.scene.json`), JSON.stringify(s.doc, null, 1));
writeFileSync(join(OUT, "build", "shots.json"), JSON.stringify(prod.shots, null, 1));

const { issues, stats } = await validateProduction(prod, EP.timings, 0, { reflections: [], animals: Object.keys(GATO_ANIMALS), noSubtitles: true });
for (const s of prod.shots) console.log(`${(s.at + offset).toFixed(2).padStart(6)}–${(s.end + offset).toFixed(2).padStart(6)}  ${s.kind.padEnd(8)} zoom ${s.zoom.toFixed(2)}  ${s.label}`);
for (const i of issues) console.log(`${i.level} [${i.check}] ${i.at !== undefined ? (i.at + offset).toFixed(2) + "s " : ""}${i.msg}`);
console.log(JSON.stringify({ shots: stats.shots, meanShot: stats.meanShot, worstCameraAccel: stats.worstCameraAccel, worstFaceAccel: stats.worstFaceAccel }));
console.log(issues.some((i) => i.level === "erro") ? "validação: COM ERROS" : "validação: sem erros");

if (!only) {
  const timeline = {
    title: "Sobrevivendo 7 dias numa cidade abandonada — Episódio 1",
    lang: "pt",
    video: { width: prod.width, height: prod.height, fps: prod.fps, duration: prod.duration, frames: Math.round(prod.duration * prod.fps) },
    scenes: EP.stories.map((s, i) => ({ n: i + 1, id: s.id, start: +s.start.toFixed(3), end: +s.end.toFixed(3), ...EP.sceneInfo[s.id] })),
    shots: prod.shots.map((s, i) => ({ n: i + 1, start: +s.at.toFixed(3), end: +s.end.toFixed(3), kind: s.kind, label: s.label })),
    voices: EP.voices,
    music: EP.music,
    sfx: [...EP.sfx].sort((a, b) => a.at - b.at),
  };
  writeFileSync(join(OUT, "timeline.json"), JSON.stringify(timeline, null, 1));
  console.log(`linha do tempo: ${join(OUT, "timeline.json")} (${(prod.duration / 60).toFixed(2)} min, ${timeline.sfx.length} efeitos, ${EP.voices.filter((v) => !v.real).length} falas sem áudio)`);
}

if (arg("--at")) {
  const seq = compileSequence(prod.sequence, { scenes: prod.scenes as never });
  const dir = join(OUT, "frames");
  mkdirSync(dir, { recursive: true });
  for (const ts of arg("--at")!.split(",")) {
    const t = +ts - offset;
    const sc = Object.entries(prod.sceneTimes).find(([, v]) => t >= v.start && t < v.end)!;
    const svg = postFrame(frameToSVG(evaluateSequence(seq, t)), { fx: EP.fx[sc[0]], t: t - sc[1].start, kind: shotKindAt(prod.shots, t), chars: prod.chars });
    const f = join(dir, `f${ts}`);
    writeFileSync(f + ".svg", svg);
    execFileSync("rsvg-convert", ["-w", "960", "-o", f + ".png", f + ".svg"]);
  }
  console.log("quadros em", dir);
}

if (process.argv.includes("--stills")) {
  const seq = compileSequence(prod.sequence, { scenes: prod.scenes as never });
  const dir = join(OUT, "stills");
  mkdirSync(dir, { recursive: true });
  const files: string[] = [];
  const frac = process.argv.includes("--three") ? [0.12, 0.5, 0.9] : [0.3, 0.8];
  for (const [k, s] of prod.shots.entries()) {
    for (const [j, u] of frac.entries()) {
      const t = s.at + (s.end - s.at) * u;
      const sc = Object.entries(prod.sceneTimes).find(([, v]) => t >= v.start && t < v.end)!;
      const svg = postFrame(frameToSVG(evaluateSequence(seq, t)), { fx: EP.fx[sc[0]], t: t - sc[1].start, kind: shotKindAt(prod.shots, t), chars: prod.chars });
      const f = join(dir, `s${String(k).padStart(2, "0")}_${j}`);
      writeFileSync(f + ".svg", svg);
      execFileSync("rsvg-convert", ["-w", "320", "-o", f + ".png", f + ".svg"]);
      files.push(f + ".png");
    }
  }
  execFileSync("montage", [...files, "-tile", `${frac.length * 3}x`, "-geometry", "+2+2", "-background", "#222", join(OUT, "contact.png")]);
  console.log("folha de contato:", join(OUT, "contact.png"));
}
