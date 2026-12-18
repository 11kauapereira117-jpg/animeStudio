/**
 * Cast lineup in style D: every character side by side at the series scale, on a plain floor, so
 * silhouettes, heights and colours can be compared (episode cast checks).
 *
 *   npx tsx src/lineup.ts [ids=tel,julia,bia,...] [view=q24] [file]   → out/lineup.png
 */
import type { SceneDoc, ToonDoc } from "@anime-studio/core";
import { buildAnimal, buildCharacter } from "./build";
import { ALL_CAST_IDS, ANIMALS, type CastId } from "./looks";
import { renderStill } from "./render";

export async function lineup(ids: string[], view: string, file: string, emotion = "happy") {
  const tel = buildCharacter("tel", "D");
  const S = 560 / tel.height;
  const characters: Record<string, ToonDoc> = {};
  const actors: Record<string, unknown>[] = [];
  const script: Record<string, unknown>[] = [];
  const gap = 300, W = Math.max(1080, gap * ids.length + 20), FLOOR = 760;
  const labels: string[] = [];
  ids.forEach((id, i) => {
    const animal = id in ANIMALS;
    const b = animal ? buildAnimal(id) : buildCharacter(id as CastId, "D");
    characters[id] = b.doc;
    const x = 160 + i * gap;
    actors.push({ id, character: id, x, y: FLOOR, scale: animal ? S * 1.3 : S });
    if (!animal) {
      script.push({ actor: id, at: 0, action: "pose", control: "view", value: view, duration: 0 });
      script.push({ actor: id, at: 0, action: "pose", control: "emotion", value: emotion, duration: 0 });
    }
    labels.push(`<text x="${x}" y="${FLOOR + 90}" font-family="DejaVu Sans" font-weight="bold" font-size="40" text-anchor="middle" fill="#262234">${b.look.name}</text>`);
  });
  const scene = {
    format: "toon-scene", version: 1, width: W, height: 880, fps: 30, duration: 1, background: "#efe6d2",
    characters: Object.fromEntries(ids.map((id) => [id, `${id}.json`])),
    layers: [{ id: "floor", z: -1, parallax: 1, art: `<rect x="0" y="${FLOOR}" width="${W}" height="400" fill="#dccfb4"/>${labels.join("")}` }],
    actors, script,
  } as unknown as SceneDoc;
  return renderStill(scene, characters, 0.5, file, Math.min(W, 2400));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const ids = (process.argv[2] ?? [...ALL_CAST_IDS, ...Object.keys(ANIMALS)].join(",")).split(",");
  console.log(await lineup(ids, process.argv[3] ?? "q24", process.argv[4] ?? `${import.meta.dirname}/../out/lineup.png`));
}
