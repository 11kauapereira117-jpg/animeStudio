/** Isolated sheet: Kevin + Kevin ursão (front, side, 3 poses). npx tsx episodes/ep10-cabelo/kevin-sheet.ts */
import { resolve } from "node:path";
import type { SceneDoc, ToonDoc } from "@anime-studio/core";
import { buildCharacter } from "../../src/build";
import { ALL_CAST_IDS, CAST } from "../../src/looks";
import { renderStill } from "../../src/render";
import { authorClip } from "../../src/acting/author";
import { limbFurDefs } from "@anime-studio/kit";
import { bodyMeasures } from "../../src/acting/hands";
const X = await import(resolve(import.meta.dirname, "extras.ts"));
for (const [k, c] of Object.entries(X.cast)) { (CAST as any)[k] = c; if (!(ALL_CAST_IDS as string[]).includes(k)) (ALL_CAST_IDS as string[]).push(k); }
const S = 560 / buildCharacter("tel" as any, "D").height;
const W = 2000, H = 1640;
const T = (x: number, y: number, t: string, s = 30, c = "#262234") => `<text x="${x}" y="${y}" font-family="DejaVu Sans" font-weight="bold" font-size="${s}" text-anchor="middle" fill="${c}">${t}</text>`;
// strong: hands on hips with fists, chest pushed out (body leans back), chin up
const strong = (d: any) => { const { T } = bodyMeasures(d) as any; const k = { pose: "relaxed" as const, dx: [T * 0.22, -T * 0.05, T * 0.05] as [number, number, number], hand: "fist" as const };
  return { frames: 12, keys: { "bones.body.rotation": [[0, 0], [10, -7, "easeOut"], [12, -7]], "bones.head.rotation": [[0, 0], [10, -6], [12, -6]], "bones.legF1.rotation": [[0, 0], [10, 9], [12, 9]], "bones.legB1.rotation": [[0, 0], [10, -9], [12, -9]] },
    F: [{ f: 0, pose: "relaxed" }, { f: 10, ...k, ease: "easeOut" }, { f: 12, ...k }], B: [{ f: 0, pose: "relaxed" }, { f: 10, ...k, ease: "easeOut" }, { f: 12, ...k }] } as any; };
const scared = (d: any) => { const k = { pose: "mouth" as const, dx: [0, 10, 14] as [number, number, number], hand: "open" as const };
  return { frames: 12, keys: { "bones.body.rotation": [[0, 0], [8, 5], [12, 5]], "bones.head.rotation": [[0, 0], [8, 6], [12, 6]] },
    F: [{ f: 0, pose: "relaxed" }, { f: 8, ...k, ease: "easeOut" }, { f: 12, ...k }], B: [{ f: 0, pose: "relaxed" }, { f: 9, pose: "chest" as const, hand: "open" as const, ease: "easeOut" }, { f: 12, pose: "chest" as const, hand: "open" as const }] } as any; };
const COLS: [string, string, string, ((d: any) => any) | null][] = [["frente", "front", "neutral", null], ["lado", "side", "neutral", null], ["neutra", "q24", "neutral", null], ["assustado", "q24", "scared", scared], ["forte", "q24", "determined", strong]];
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
  layers: [{ id: "floor", z: -2, parallax: 1, art: `<defs>${limbFurDefs("#e8b28a", "#3a2214", "#c98a6a")}</defs>` + floors + labels }], actors, script } as unknown as SceneDoc;
console.log(await renderStill(scene, characters, 0.36, resolve(process.env.OUT ?? resolve(import.meta.dirname, "../../out/previews/ep10-kevin.png")), W));
