/** Renders every frame of one shot in order, printing each time first: finds a frame that crashes the rasterizer. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { compileScene, evaluateScene, frameToSVG } from "@anime-studio/core";
import { Rasterizer } from "../../../packages/cli/src/index";
import { characters, FPS } from "../lib/stage";
const id = process.argv[2];
const doc = JSON.parse(readFileSync(join(import.meta.dirname, "..", "out", `${id}.scene.json`), "utf8"));
const sc = compileScene(doc, { characters });
const r = new Rasterizer({ width: 720, height: 1280 });
const n = Math.ceil(doc.duration * FPS);
for (let f = 0; f < n; f++) {
  process.stdout.write(`${f}\n`);
  r.png(frameToSVG(evaluateScene(sc, f / FPS)));
}
console.log("ok");
