/** Folha de expressões em close (cabeça e ombros). Run: npx tsx apps/tel-rtr/tools/expressions.ts */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { type SceneDoc, evaluateScene, frameToSVG } from "@anime-studio/core";
import { prepareScene } from "@anime-studio/rigid";
import { buildCast } from "../engine/cast";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "out", "sheet");
mkdirSync(OUT, { recursive: true });
const docs = buildCast(process.env.EYES ? { eyes: process.env.EYES as never } : {});
const COMBOS: Record<string, { emotion: unknown; faceFx?: string; head?: string }> = process.env.COMBOS ? JSON.parse(process.env.COMBOS) : {};
const EMO = Object.keys(COMBOS).length ? Object.keys(COMBOS) : (process.argv[2] ?? "neutral,surprised,scared,gape,embarrassed,flustered,happy,joy,sad,teary,crying,annoyed").split(",");
const fx: Record<string, string> = Object.fromEntries((process.argv[3] ?? "").split(",").filter(Boolean).map((p) => p.split(":")));
const cw = 400, rowH = 470, W = cw * EMO.length, H = rowH * 2;
const cells = ["lia", "davi"].flatMap((c, r) => EMO.map((e, i) => ({ c, e, i, r })));
const scene = {
  format: "toon-scene", version: 1, width: W, height: H, fps: 30, duration: 1, background: "#efe6d6",
  characters: { lia: "lia", davi: "davi" },
  actors: cells.map((x, k) => ({ id: "a" + k, character: x.c, x: cw / 2 + x.i * cw, y: x.r * rowH + 1420, scale: 2.4 })),
  script: cells.flatMap((x, k) => [
    { at: 0, actor: "a" + k, action: "play", clip: "idle", loop: true, layer: -1 },
    { at: 0, actor: "a" + k, action: "pose", control: "view", value: "half", duration: 0 },
    { at: 0, actor: "a" + k, action: "pose", control: "emotion", value: COMBOS[x.e]?.emotion ?? x.e, duration: 0 },
    ...(COMBOS[x.e]?.faceFx ? [{ at: 0, actor: "a" + k, action: "pose", control: "faceFx", value: COMBOS[x.e].faceFx, duration: 0 }] : []),
    ...(COMBOS[x.e]?.head ? [{ at: 0, actor: "a" + k, action: "pose", control: "head", value: COMBOS[x.e].head, duration: 0 }] : []),
    ...(fx[x.e] ? [{ at: 0, actor: "a" + k, action: "pose", control: "faceFx", value: fx[x.e], duration: 0 }] : []),
  ]),
} as unknown as SceneDoc;
const f = evaluateScene(await prepareScene(scene, { characters: docs }), 0.5);
writeFileSync(join(OUT, "expr.svg"), frameToSVG(f));
execFileSync("rsvg-convert", ["-w", String(Math.min(2400, W)), "-o", join(OUT, `expr_${process.env.EYES ?? "round"}.png`), join(OUT, "expr.svg")]);
console.log(EMO.join(" "));
