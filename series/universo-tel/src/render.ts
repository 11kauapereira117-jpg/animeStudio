/** Shared rendering helpers: evaluate a scene at one time and rasterize it to PNG (resvg). */
import { writeFileSync } from "node:fs";
import { type SceneDoc, type ToonDoc, evaluateScene, frameToSVG } from "@anime-studio/core";
import { Rasterizer } from "@anime-studio/cli";
import { prepareScene } from "@anime-studio/rigid";

export async function renderStill(scene: SceneDoc, characters: Record<string, ToonDoc>, t: number, file: string, width = scene.width) {
  const frame = evaluateScene(await prepareScene(scene, { characters }), t);
  const svg = frameToSVG(frame);
  writeFileSync(file.replace(/\.png$/, ".svg"), svg);
  const height = Math.round((scene.height * width) / scene.width);
  writeFileSync(file, new Rasterizer({ width, height }).png(svg));
  return file;
}

/** The four acting beats every proposal shows, per character. */
export type Beat = "natural" | "surprise" | "move" | "object";
export const BEATS: Beat[] = ["natural", "surprise", "move", "object"];
export const BEAT_LABEL: Record<Beat, string> = { natural: "natural", surprise: "surpresa", move: "movimento", object: "objeto" };

/**
 * Script actions putting one actor in a beat, sampled at scene time `T`.
 * `propId` is the prop to grab for the "object" beat.
 */
export function beatScript(actor: string, beat: Beat, T: number, natural: string, propId?: string, prop?: { clip: string; grab: Record<string, unknown> }, walkAt = 0.62, walkView = "profile"): Record<string, unknown>[] {
  const a = (o: Record<string, unknown>) => ({ actor, ...o });
  const out = [a({ at: 0, action: "play", clip: "idle", loop: true, layer: -1 })];
  if (beat === "natural") {
    out.push(a({ at: 0, action: "pose", control: "view", value: "profile", duration: 0 }), a({ at: 0, action: "pose", control: "emotion", value: natural, duration: 0 }));
  } else if (beat === "surprise") {
    out.push(
      a({ at: 0, action: "pose", control: "view", value: "half", duration: 0 }),
      a({ at: 0, action: "pose", control: "emotion", value: "surprised", duration: 0 }),
      a({ at: T - 0.45, action: "play", clip: "scared", layer: 1, fadeIn: 0.05 }),
    );
  } else if (beat === "move") {
    out.push(
      a({ at: 0, action: "pose", control: "view", value: walkView, duration: 0 }),
      a({ at: 0, action: "pose", control: "emotion", value: "happy", duration: 0 }),
      a({ at: T - walkAt, action: "play", clip: "walk", loop: true, layer: 0, fadeIn: 0 }),
    );
  } else if (prop && propId) {
    out.push(
      a({ at: 0, action: "pose", control: "view", value: "profile", duration: 0 }),
      a({ at: 0, action: "pose", control: "emotion", value: natural, duration: 0 }),
      a({ at: 0, action: "grab", prop: propId, ...prop.grab }),
      a({ at: 0, action: "play", clip: prop.clip, loop: true, layer: 1, fadeIn: 0 }),
    );
  }
  return out;
}
