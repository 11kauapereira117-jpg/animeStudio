/** Fotos dos três cenários, vazios e com o elenco nas marcas. Run: npx tsx apps/tel-rtr/tools/stills.ts */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { type SceneDoc, evaluateScene, frameToSVG } from "@anime-studio/core";
import { prepareScene } from "@anime-studio/rigid";
import { buildCast } from "../engine/cast";
import { ACTOR_SCALE, H, SETS, W } from "../engine/sets";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "out", "stills");
mkdirSync(OUT, { recursive: true });
const docs = buildCast();
for (const [id, make] of Object.entries(SETS)) {
  const set = make();
  const xs = Object.values(set.marks);
  const scene = {
    format: "toon-scene", version: 1, width: W, height: H, fps: 30, duration: 1, background: set.background,
    characters: { lia: "lia", davi: "davi" },
    layers: set.layers, props: set.props, lighting: set.lighting,
    camera: { x: W / 2, y: H / 2, zoom: 1, bounds: set.bounds },
    actors: [
      { id: "lia", character: "lia", x: 380, y: set.floor, scale: ACTOR_SCALE },
      { id: "davi", character: "davi", x: 760, y: set.floor, scale: ACTOR_SCALE },
    ],
    script: ["lia", "davi"].flatMap((a) => [{ at: 0, actor: a, action: "play", clip: "idle", loop: true, layer: -1 }]),
  } as unknown as SceneDoc;
  void xs;
  const s = await prepareScene(scene, { characters: docs });
  writeFileSync(join(OUT, `${id}.svg`), frameToSVG(evaluateScene(s, 0.5)));
  execFileSync("rsvg-convert", ["-w", "540", "-o", join(OUT, `${id}.png`), join(OUT, `${id}.svg`)]);
}
execFileSync("convert", [join(OUT, "corredor.png"), join(OUT, "rua.png"), join(OUT, "quarto.png"), "+append", join(OUT, "sets.png")]);
console.log("ok");
