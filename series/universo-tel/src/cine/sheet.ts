/**
 * Reference sheet of the effects library on Tel (proposal D): each cell triggers one effect a few
 * frames before the still is taken.   npx tsx src/cine/sheet.ts → out/vfx-D.png
 */
import type { SceneDoc, ToonDoc } from "@anime-studio/core";
import { buildCharacter } from "../build";
import { renderStill } from "../render";
import * as V from "./vfx";

const FPS = 30, T = 1.0, AT = Math.round(T * FPS) - 7;
type Cell = { label: string; emotion?: string | Record<string, number>; fx: (id: string) => Record<string, unknown>[]; prop?: { art: string; dx: number; dy: number; scale?: number } };
const CELLS: Cell[] = [
  { label: "gota de suor", emotion: "nervous", fx: (id) => [V.sweat(AT - 10, id)] },
  { label: "interrogação", emotion: { surprised: 0.4, annoyed: 0.4 }, fx: (id) => [V.question(AT, id)] },
  { label: "exclamação", emotion: "surprised", fx: (id) => [V.exclaim(AT, id)] },
  { label: "linhas de susto", emotion: "scared", fx: (id) => [V.scareLines(AT, id)] },
  { label: "rubor + vergonha", emotion: "embarrassed", fx: (id) => [V.blush(0, id), V.shameShade(AT - 6, id)] },
  { label: "brilho nos olhos", emotion: "starry", fx: (id) => [V.eyeShine(AT, id)] },
  { label: "corações", emotion: "happy", fx: (id) => [V.hearts(AT - 6, id)] },
  { label: "confusão", emotion: "dizzy", fx: (id) => V.confusion(AT - 4, id) },
  { label: "estrela de impacto", emotion: "wince", fx: (id) => [V.impactStar(AT + 4, id, "hand", 1)] },
  { label: "poeira nos pés", emotion: "surprised", fx: (id) => [V.dust(AT + 1, id, [30, 0], 1.3)] },
  { label: "notificação", emotion: "happy", fx: () => [], prop: { art: V.NOTIFICATION_ART, dx: 70, dy: -330 } },
  { label: "pensamento", emotion: "calm", fx: () => [], prop: { art: V.thoughtBubble(`<path d="M-30 -20 C-30 -40 0 -40 0 -20 C0 -40 30 -40 30 -20 C30 0 0 20 0 30 C0 20 -30 0 -30 -20Z" fill="#e8665a"/>`), dx: 40, dy: -520, scale: 0.68 } },
];

export async function vfxSheet(file: string) {
  const COLS = 4, CW = 300, RH = 620, FLOOR = 580;
  const b = buildCharacter("tel", "D");
  const scale = Math.min(1, 470 / b.height);
  const actors: Record<string, unknown>[] = [], props: Record<string, unknown>[] = [], script: Record<string, unknown>[] = [];
  let art = "";
  CELLS.forEach((cell, i) => {
    const c = i % COLS, r = Math.floor(i / COLS), id = `a${i}`, x = CW * c + CW / 2, y = RH * r + FLOOR;
    actors.push({ id, character: "tel", x, y, z: 1, scale });
    script.push({ at: 0, actor: id, action: "pose", control: "view", value: "half", duration: 0 });
    if (cell.emotion) script.push({ at: 0, actor: id, action: "pose", control: "emotion", value: cell.emotion, duration: 0 });
    script.push(...cell.fx(id));
    if (cell.prop) props.push({ id: `p${i}`, art: cell.prop.art, x: x + cell.prop.dx * scale, y: y + cell.prop.dy * scale, z: 2, scale: (cell.prop.scale ?? 1) * scale });
    art += `<text x="${x}" y="${RH * r + 40}" font-family="DejaVu Sans, sans-serif" font-size="24" font-weight="bold" text-anchor="middle" fill="#5a4a3a">${cell.label}</text>`;
  });
  const W = CW * COLS, H = RH * Math.ceil(CELLS.length / COLS);
  const scene = {
    format: "toon-scene", version: 1, width: W, height: H, fps: FPS, duration: T + 1, background: "#f6f0e4",
    characters: { tel: "tel.toon.json" }, camera: { x: W / 2, y: H / 2, zoom: 1 },
    layers: [{ id: "labels", z: 3, art }], actors, props, script,
  } as unknown as SceneDoc;
  return renderStill(scene, { tel: b.doc as ToonDoc }, T, file, 1200);
}

if (import.meta.url === `file://${process.argv[1]}`) console.log(await vfxSheet(`${import.meta.dirname}/../../out/vfx-D.png`));
