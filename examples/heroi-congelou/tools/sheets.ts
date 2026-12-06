/**
 * Reference sheets of the cast: views and emotions of every lead, and the line-up with the extras.
 *
 *   npx tsx examples/heroi-congelou/tools/sheets.ts   → examples/heroi-congelou/refs/*.png
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type SceneDoc, type ToonDoc, compileScene, evaluateScene, frameToSVG } from "@anime-studio/core";
import { Rasterizer } from "../../../packages/cli/src/index";
import { EXTRAS, LOOKS, cast } from "../lib/cast";

const OUT = join(import.meta.dirname, "..", "refs");
mkdirSync(OUT, { recursive: true });
const docs = cast();

interface Cell { id: string; view?: string; emotion?: string; label: string }
function sheet(file: string, title: string, cells: Cell[], o: { cellW?: number; H?: number; floor?: number; scale?: number; feet?: number } = {}) {
  const cellW = o.cellW ?? 260, H = o.H ?? 760, floor = o.floor ?? 690, scale = o.scale ?? 1, feet = o.feet ?? floor;
  const W = cellW * cells.length;
  const characters: Record<string, ToonDoc> = {};
  for (const c of cells) characters[c.id] = docs[c.id];
  const doc = {
    format: "toon-scene", version: 1, width: W, height: H, fps: 24, duration: 1, background: "#f3eee6",
    characters: Object.fromEntries(Object.keys(characters).map((k) => [k, k])),
    layers: [{ id: "bg", art: `<rect width="${W}" height="${H}" fill="#f3eee6"/><rect y="${floor}" width="${W}" height="${H - floor}" fill="#e2d9cb"/>
      <text x="16" y="34" font-family="Helvetica, Arial" font-size="24" font-weight="700" fill="#2a2233">${title}</text>
      ${cells.map((c, i) => `<text x="${i * cellW + cellW / 2}" y="${H - 16}" text-anchor="middle" font-family="Helvetica, Arial" font-size="18" fill="#2a2233">${c.label}</text>`).join("")}`, parallax: 0 }],
    actors: cells.map((c, i) => ({ id: `a${i}`, character: c.id, x: i * cellW + cellW / 2, y: feet, scale, z: 1 })),
    script: cells.flatMap((c, i) => [
      ...(c.view ? [{ at: 0, actor: `a${i}`, action: "pose", control: "view", value: c.view, duration: 0 }] : []),
      ...(c.emotion ? [{ at: 0, actor: `a${i}`, action: "pose", control: "emotion", value: c.emotion, duration: 0 }] : []),
    ]),
  } as unknown as SceneDoc;
  const sc = compileScene(doc, { characters });
  writeFileSync(join(OUT, file), new Rasterizer({ width: W, height: H }).png(frameToSVG(evaluateScene(sc, 0.5))));
  console.log(`refs/${file}`);
}

const VIEWS = ["front", "half", "profile", "away", "back"];
const EMOTIONS = ["neutral", "happy", "sad", "scared", "angry", "determined"];
for (const id of Object.keys(LOOKS)) {
  sheet(`${id}-views.png`, `${LOOKS[id].name} — vistas`, VIEWS.map((v) => ({ id, view: v, label: v })));
  // Faces: zoomed on the head.
  const docH = id === "davi" ? 470 : id === "mae" ? 540 : 580;
  sheet(`${id}-emotions.png`, `${LOOKS[id].name} — expressões`, EMOTIONS.map((e) => ({ id, view: "half", emotion: e, label: e })), { cellW: 230, H: 330, floor: 400, scale: 2, feet: 60 + docH * 2 });
}
sheet("lineup.png", "Elenco — protagonistas e figurantes", [...Object.keys(LOOKS), ...Object.keys(EXTRAS)].map((id) => ({ id, view: "half", label: { ...LOOKS, ...EXTRAS }[id].name })), { cellW: 200 });
