/**
 * The vertical (9:16) test frame of a proposal: the square with the three characters acting —
 * Tel walks in (movement), Nina is caught by surprise, Seu Otávio drinks his coffee (object).
 */
import type { SceneDoc, ToonDoc } from "@anime-studio/core";
import { buildCharacter } from "./build";
import { CAST } from "./looks";
import { PROPOSALS, type ProposalId } from "./proposals";
import { heldProp } from "./props";
import { beatScript, renderStill } from "./render";
import { H, W, praca } from "./sets";

/** Depth of the adult per proposal: A is a flat stage, B a little depth, C a deep square. */
const DEPTH: Record<ProposalId, { y: number; k: number; x: number }> = {
  A: { y: 0, k: 1, x: 905 },
  B: { y: -170, k: 0.84, x: 930 },
  C: { y: -360, k: 0.66, x: 690 },
  D: { y: -360, k: 0.66, x: 690 },
};

export async function testFrame(pid: ProposalId, file: string, width = W) {
  const p = PROPOSALS[pid];
  const set = praca(pid);
  const tel = buildCharacter("tel", pid), nina = buildCharacter("nina", pid), ota = buildCharacter("otavio", pid);
  const scale = 760 / tel.height;
  const T = 3;
  const d = DEPTH[pid];
  const otaScale = scale * d.k;
  const mug = heldProp(CAST.otavio.prop, p.ink, p.line, otaScale);
  const characters: Record<string, ToonDoc> = { tel: tel.doc, nina: nina.doc, otavio: ota.doc };
  const scene = {
    format: "toon-scene", version: 1, width: W, height: H, fps: 30, duration: T + 1, background: set.background,
    characters: { tel: "tel.toon.json", nina: "nina.toon.json", otavio: "otavio.toon.json" },
    camera: { x: W / 2, y: H / 2, zoom: 1 },
    layers: [{ id: "set", z: -1, art: set.back }, { id: "fg", z: 5, art: set.front }],
    props: [{ id: "mug", art: mug.art, x: 0, y: 0, z: 2, scale: mug.scale }],
    actors: [
      { id: "otavio", character: "otavio", x: d.x, y: set.floor + d.y, z: 0, scale: otaScale, flip: true },
      { id: "tel", character: "tel", x: 210, y: set.floor, z: 1, scale },
      { id: "nina", character: "nina", x: pid === "A" ? 560 : 590, y: set.floor + 10, z: 1, scale, flip: true },
    ],
    script: [
      ...beatScript("otavio", "object", T, "calm", "mug", mug),
      ...beatScript("tel", "move", T, "happy"),
      ...beatScript("nina", "surprise", T, "happy"),
      { at: 0, actor: "tel", action: "lookAt", target: "nina" },
    ],
  } as unknown as SceneDoc;
  return renderStill(scene, characters, T, file, width);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const pid = (process.argv[2] ?? "A") as ProposalId;
  console.log(await testFrame(pid, `${import.meta.dirname}/../out/scene-${pid}.png`));
}
