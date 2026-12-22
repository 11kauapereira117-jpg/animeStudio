/** Isolated sheet: Kevin + Kevin ursão (front, side, 3 poses). npx tsx episodes/ep10-cabelo/kevin-sheet.ts */
import { resolve } from "node:path";
import type { SceneDoc, ToonDoc } from "@anime-studio/core";
import { buildCharacter } from "../../src/build";
import { ALL_CAST_IDS, CAST } from "../../src/looks";
import { renderStill } from "../../src/render";
import { authorClip } from "../../src/acting/author";
import { handsHips, handsOnHead } from "../../src/acting/clips6";
const X = await import(resolve(import.meta.dirname, "extras.ts"));
for (const [k, c] of Object.entries(X.cast)) { (CAST as any)[k] = c; if (!(ALL_CAST_IDS as string[]).includes(k)) (ALL_CAST_IDS as string[]).push(k); }
const S = 560 / buildCharacter("tel" as any, "D").height;
const W = 2000, H = 1640;
const T = (x: number, y: number, t: string, s = 30, c = "#262234") => `<text x="${x}" y="${y}" font-family="DejaVu Sans" font-weight="bold" font-size="${s}" text-anchor="middle" fill="${c}">${t}</text>`;
// strong: hands on hips with fists, chest pushed out (body leans back), chin up
const strong = (d: any) => { const a = handsHips(d); a.keys = { "bones.body.rotation": [[0, 0], [10, -9, "easeOut"], [14, -9]], "bones.head.rotation": [[0, 0], [10, -8, "easeOut"], [14, -8]] }; return a; };
const COLS: [string, string, string, ((d: any) => any) | null][] = [["frente", "front", "neutral", null], ["lado", "side", "neutral", null], ["neutra", "q24", "neutral", null], ["assustado", "q24", "scared", handsOnHead], ["forte", "q24", "determined", strong]];
const characters: Record<string, ToonDoc> = {}, actors: any[] = [], script: any[] = [];
let labels = "", floors = "";
(["kevin", "kevinU"] as const).forEach((id, r) => {
  const F = 700 + r * 760; floors += `<rect x="0" y="${F}" width="${W}" height="14" fill="#dccfb4"/>`;
  labels += T(W / 2, F + 110, r ? "Kevin ursão (pelos como estampa: peito e barriga)" : "Kevin — calvo precoce, tufinho colado", 34);
  COLS.forEach(([lab, view, emo, clip], j) => {
    const aid = `${id}${j}`, x = 200 + j * 400, doc = buildCharacter(id as any, "D").doc as any;
    if (clip) doc.clips.pose = authorClip(doc, clip(doc));
    characters[aid] = doc; actors.push({ id: aid, character: aid, x, y: F, scale: S });
    script.push({ actor: aid, at: 0, action: "pose", control: "view", value: view, duration: 0 }, { actor: aid, at: 0, action: "pose", control: "emotion", value: emo, duration: 0 });
    if (clip) script.push({ actor: aid, at: 0, action: "play", clip: "pose", layer: 1, fadeIn: 0 });
    labels += T(x, F + 56, lab, 28, "#6a6478");
  });
});
const scene = { format: "toon-scene", version: 1, width: W, height: H, fps: 30, duration: 1, background: "#efe6d2",
  characters: Object.fromEntries(Object.keys(characters).map((k) => [k, `${k}.json`])),
  layers: [{ id: "floor", z: -2, parallax: 1, art: floors + labels }], actors, script } as unknown as SceneDoc;
console.log(await renderStill(scene, characters, 0.45, resolve(import.meta.dirname, "../../out/previews/ep10-kevin.png"), W));
