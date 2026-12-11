/** Model sheet of the Tel RTR cast: views and emotions. Run: npx tsx apps/tel-rtr/tools/sheet.ts */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { type SceneDoc, evaluateScene, frameToSVG } from "@anime-studio/core";
import { prepareScene } from "@anime-studio/rigid";
import { buildCast, castHeights } from "../engine/cast";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "out", "sheet");
mkdirSync(OUT, { recursive: true });
const docs = buildCast();
console.log("heights", castHeights(docs));
const cells: { c: string; view: string; emo: string }[] = [];
for (const c of Object.keys(docs)) for (const [view, emo] of [["front", "neutral"], ["profile", "happy"], ["side", "neutral"], ["back", "neutral"], ["half", "sad"], ["half", "surprised"]]) cells.push({ c, view, emo });
const cw = 300, W = cw * 6, H = 760 * 2, floor = 700;
const scene = {
  format: "toon-scene", version: 1, width: W, height: H, fps: 30, duration: 1, background: "#efe6d6",
  characters: Object.fromEntries(Object.keys(docs).map((k) => [k, k])),
  actors: cells.map((x, i) => ({ id: "a" + i, character: x.c, x: cw / 2 + (i % 6) * cw, y: floor + Math.floor(i / 6) * 760 })),
  script: cells.flatMap((x, i) => [
    { at: 0, actor: "a" + i, action: "play", clip: "idle", loop: true, layer: -1 },
    { at: 0, actor: "a" + i, action: "pose", control: "view", value: x.view, duration: 0 },
    { at: 0, actor: "a" + i, action: "pose", control: "emotion", value: x.emo, duration: 0 },
  ]),
} as unknown as SceneDoc;
const f = evaluateScene(await prepareScene(scene, { characters: docs }), 0.4);
writeFileSync(join(OUT, "sheet.svg"), frameToSVG(f));
execFileSync("rsvg-convert", ["-w", "1500", "-o", join(OUT, "sheet.png"), join(OUT, "sheet.svg")]);
console.log("ok", join(OUT, "sheet.png"));
