/** Hair component test: Enzo (braid) and Júlia (let down, to the floor), 3 poses × 2 angles. */
import { resolve } from "node:path";
import type { SceneDoc, ToonDoc } from "@anime-studio/core";
import { addHair } from "@anime-studio/kit";
import { buildCharacter } from "../../src/build";
import { ALL_CAST_IDS, CAST } from "../../src/looks";
import { renderStill } from "../../src/render";
const X = await import(resolve(import.meta.dirname, "extras.ts"));
for (const [k, c] of Object.entries(X.cast)) { (CAST as any)[k] = c; if (!(ALL_CAST_IDS as string[]).includes(k)) (ALL_CAST_IDS as string[]).push(k); }
const S = 560 / buildCharacter("tel" as any, "D").height;
const W = 2400, H = process.env.PROTA ? 900 : 1700;
const T = (x: number, y: number, t: string, s = 28, c = "#262234") => `<text x="${x}" y="${y}" font-family="DejaVu Sans" font-weight="bold" font-size="${s}" text-anchor="middle" fill="${c}">${t}</text>`;
const ROWS: [string, any, string][] = process.env.PROTA ? [["cabeluda", { type: "liso", length: "chao", color: "#6e3f24", full: false }, "Protagonista — cabelo até o chão"]] : [["enzo", { type: "tranca", length: "chao", color: "#3a2418", overShoulder: true }, "Enzo — trança (componente)"], ["juliaB", { type: "liso", length: "chao", color: "#24161c", full: false }, "Júlia — solto até o chão (componente)"]];
const COLS: [string, string, string | null][] = process.env.PROTA ? [["q24 · neutra", "q24", null], ["q24 · ergue (uma mão)", "q24", "pointUp"], ["lado · neutra", "side", null], ["lado · ergue (uma mão)", "side", "pointUp"]] : [["q24 · neutra", "q24", null], ["q24 · acena", "q24", "wave"], ["q24 · comemora", "q24", "cheer"], ["lado · neutra", "side", null], ["lado · acena", "side", "wave"], ["lado · comemora", "side", "cheer"]];
const characters: Record<string, ToonDoc> = {}, actors: any[] = [], script: any[] = [];
let art = "";
ROWS.forEach(([id, spec, name], r) => {
  const F = 700 + r * 800; art += `<rect x="0" y="${F}" width="${W}" height="14" fill="#dccfb4"/>` + T(W / 2, F + 100, name, 34);
  COLS.forEach(([lab, view, clip], j) => {
    const aid = `${id}${j}`, doc = addHair(buildCharacter(id as any, "D").doc as any, spec);
    characters[aid] = doc; const x = process.env.PROTA ? 300 + j * 600 : 200 + j * 400; actors.push({ id: aid, character: aid, x, y: F, scale: S });
    script.push({ actor: aid, at: 0, action: "pose", control: "view", value: view, duration: 0 }, { actor: aid, at: 0, action: "pose", control: "emotion", value: "neutral", duration: 0 });
    if (clip) script.push({ actor: aid, at: 0, action: "play", clip, layer: 1, fadeIn: 0, loop: true });
    art += T(x, F + 50, lab, 24, "#6a6478");
  });
});
const scene = { format: "toon-scene", version: 1, width: W, height: H, fps: 30, duration: 1, background: "#efe6d2",
  characters: Object.fromEntries(Object.keys(characters).map((k) => [k, `${k}.json`])),
  layers: [{ id: "floor", z: -2, parallax: 1, art }], actors, script } as unknown as SceneDoc;
console.log(await renderStill(scene, characters, 0.5, resolve(import.meta.dirname, process.env.PROTA ? "../../out/previews/ep10-protagonista.png" : "../../out/previews/ep10-hair-test.png"), W));
