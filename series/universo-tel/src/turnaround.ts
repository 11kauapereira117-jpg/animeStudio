/** Turnaround of one character in a proposal across views (checks the hair, the lock, the clothes). */
import type { SceneDoc } from "@anime-studio/core";
import { buildCharacter } from "./build";
import type { CastId } from "./looks";
import type { ProposalId } from "./proposals";
import { renderStill } from "./render";

export async function turnaround(id: CastId, pid: ProposalId, file: string, views = ["front", "half", "profile", "q64", "side", "away", "back"], zoom = 1) {
  const b = buildCharacter(id, pid);
  const CW = 240, H = 640, FLOOR = 600;
  const W = CW * views.length;
  const focus = zoom === 1 ? H / 2 : FLOOR - b.height * 0.85;
  const step = CW / zoom;
  const scene = {
    format: "toon-scene", version: 1, width: W, height: H, fps: 30, duration: 2, background: "#f6f0e4",
    characters: { c: "c.toon.json" }, camera: { x: W / 2, y: focus, zoom },
    layers: [{ id: "floor", art: `<rect x="-${W}" y="${FLOOR}" width="${W * 3}" height="400" fill="#e6dac3"/>` }],
    actors: views.map((_, i) => ({ id: `a${i}`, character: "c", x: W / 2 + (i - (views.length - 1) / 2) * step, y: FLOOR, z: 1 })),
    script: views.flatMap((v, i) => [
      { at: 0, actor: `a${i}`, action: "play", clip: "idle", loop: true, layer: -1 },
      { at: 0, actor: `a${i}`, action: "pose", control: "view", value: v, duration: 0 },
    ]),
  } as unknown as SceneDoc;
  return renderStill(scene, { c: b.doc }, 0.5, file);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [id = "tel", pid = "A", zoom = "1"] = process.argv.slice(2);
  console.log(await turnaround(id as CastId, pid as ProposalId, `${import.meta.dirname}/../out/turn-${id}-${pid}${zoom === "1" ? "" : "-face"}.png`, undefined, Number(zoom)));
}
