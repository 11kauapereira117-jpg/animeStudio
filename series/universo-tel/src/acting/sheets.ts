/**
 * Reference sheets of the acting library (proposal D): the hand poses (with their props held at the
 * real contact points) and the full-body emotional reactions.
 *   npx tsx src/acting/sheets.ts hands|emotions
 */
import type { SceneDoc, ToonDoc } from "@anime-studio/core";
import { buildCharacter } from "../build";
import { type CastId, CAST } from "../looks";
import { PROPOSALS } from "../proposals";
import { heldProp } from "../props";
import { renderStill } from "../render";
import { authorClip } from "./author";
import { EMOTION_NAMES, EMOTION_LABEL, EMOTIONS } from "./emotions";
import { HAND_LABEL, HAND_NAMES, type HandName } from "./hands";

const p = PROPOSALS.D;
/** D's hands are ~25% bigger than the kit's: the props they hold grow with them. */
export const PROP_SCALE = 1.25;
const label = (x: number, y: number, s: string, size = 24) => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${size}" font-weight="bold" text-anchor="middle" fill="#5a4a3a">${s}</text>`;

/** Props held for a hand pose (the kit's grips), else none. */
const PROP: Partial<Record<HandName, "phone" | "book" | "mug">> = { phone: "phone", paper: "book", cup: "mug" };

export async function handSheet(cid: CastId, file: string) {
  const COLS = 6, CW = 300, RH = 600, FLOOR = 560, T = 1.2;
  const b = buildCharacter(cid, "D");
  const doc = b.doc as Record<string, any>;
  const scale = Math.min(1, 470 / b.height);
  const actors: Record<string, unknown>[] = [], props: Record<string, unknown>[] = [], script: Record<string, unknown>[] = [];
  let art = "";
  HAND_NAMES.forEach((name, i) => {
    const both = name === "paper" || name === "hem";
    doc.clips[`hand_${name}`] = authorClip(doc, { frames: 12, F: [{ f: 0, pose: name }], B: [{ f: 0, pose: both ? name : "relaxed" }] });
    const c = i % COLS, r = Math.floor(i / COLS), id = `a${i}`, x = CW * c + CW / 2, y = RH * r + FLOOR;
    actors.push({ id, character: cid, x, y, z: 1, scale });
    script.push(
      { at: 0, actor: id, action: "pose", control: "view", value: "half", duration: 0 },
      { at: 0, actor: id, action: "pose", control: "emotion", value: "happy", duration: 0 },
      { at: 0, actor: id, action: "play", clip: `hand_${name}`, loop: true, layer: 1, fadeIn: 0 },
    );
    const kind = PROP[name];
    if (kind) {
      const hp = heldProp(kind === "phone" ? "phone" : kind === "book" ? "book" : "mug", p.ink, p.line, scale * PROP_SCALE);
      props.push({ id: `${id}-prop`, art: hp.art, ...(hp.back ? { back: hp.back } : {}), x, y: y - 200, z: 2, scale: hp.scale });
      script.push({ at: 0, action: "grab", actor: id, prop: `${id}-prop`, ...hp.grab });
    }
    art += label(x, RH * r + 40, HAND_LABEL[name]);
  });
  const W = CW * COLS, H = RH * Math.ceil(HAND_NAMES.length / COLS);
  const floor = [0, 1].map((r) => `<rect x="0" y="${RH * r + FLOOR}" width="${W}" height="${RH - FLOOR}" fill="#e6dac3"/>`).join("");
  return render(W, H, T, { [cid]: b.doc }, actors, props, script, floor + art, file, 1500);
}

export async function emotionSheet(cid: CastId, file: string) {
  const COLS = 5, CW = 320, RH = 640, FLOOR = 600;
  const b = buildCharacter(cid, "D");
  const doc = b.doc as Record<string, any>;
  const scale = Math.min(1, 470 / b.height);
  const actors: Record<string, unknown>[] = [], script: Record<string, unknown>[] = [];
  let art = "";
  // Every reaction sampled at its peak (the end of the clip, held).
  const T = 2;
  EMOTION_NAMES.forEach((name, i) => {
    const e = EMOTIONS[name];
    doc.clips[`emo_${name}`] = authorClip(doc, e.act(doc));
    const c = i % COLS, r = Math.floor(i / COLS), id = `a${i}`, x = CW * c + CW / 2, y = RH * r + FLOOR;
    actors.push({ id, character: cid, x, y, z: 1, scale });
    script.push(
      { at: 0, actor: id, action: "pose", control: "view", value: e.view ?? "half", duration: 0 },
      { at: 0, actor: id, action: "pose", control: "emotion", value: e.emotion, duration: 0 },
      ...(e.fx ? [{ at: 0, actor: id, action: "pose", control: "faceFx", value: e.fx, duration: 0 }] : []),
      { at: T - Math.min(T, doc.clips[`emo_${name}`].duration) + 0.01, actor: id, action: "play", clip: `emo_${name}`, layer: 1, fadeIn: 0, fadeOut: 0 },
    );
    art += label(x, RH * r + 40, EMOTION_LABEL[name]);
  });
  const W = CW * COLS, H = RH * Math.ceil(EMOTION_NAMES.length / COLS);
  const floor = [0, 1].map((r) => `<rect x="0" y="${RH * r + FLOOR}" width="${W}" height="${RH - FLOOR}" fill="#e6dac3"/>`).join("");
  return render(W, H, T, { [cid]: b.doc }, actors, [], script, floor + art, file, 1500);
}

async function render(W: number, H: number, T: number, characters: Record<string, ToonDoc>, actors: unknown[], props: unknown[], script: unknown[], art: string, file: string, width: number) {
  const scene = {
    format: "toon-scene", version: 1, width: W, height: H, fps: 30, duration: T + 0.5, background: "#f6f0e4",
    characters: Object.fromEntries(Object.keys(characters).map((k) => [k, `${k}.toon.json`])),
    camera: { x: W / 2, y: H / 2, zoom: 1 },
    layers: [{ id: "bg", art, z: -1 }],
    props, actors, script,
  } as unknown as SceneDoc;
  return renderStill(scene, characters, T, file, width);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const what = process.argv[2] ?? "hands", cid = (process.argv[3] ?? "tel") as CastId;
  const out = `${import.meta.dirname}/../../out/${what}-${cid}-D.png`;
  console.log(await (what === "hands" ? handSheet(cid, out) : emotionSheet(cid, out)));
  void CAST;
}
