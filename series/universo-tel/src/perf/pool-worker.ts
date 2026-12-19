/** A persistent V4.1 render worker: draws the chunks the pool sends (same per-frame code as V4). */
import { readFileSync } from "node:fs";
import type { SceneDoc } from "@anime-studio/core";
import { prepareScene } from "@anime-studio/rigid";
import { drawOne, type WorkerScene } from "./render-fast";

const [charsFile, k] = process.argv.slice(2);
const chars = JSON.parse(readFileSync(charsFile!, "utf8"));
const scenes = new Map<string, WorkerScene>();
process.on("message", async (m: { quit?: boolean; dir?: string; frames?: number[] }) => {
  if (m.quit) { process.disconnect!(); return; }
  const dir = m.dir!;
  let ws = scenes.get(dir);
  if (!ws) {
    const t = performance.now();
    const plan = JSON.parse(readFileSync(`${dir}/plan.json`, "utf8"));
    const scene = JSON.parse(readFileSync(`${dir}/scene.json`, "utf8")) as SceneDoc;
    ws = { dir, plan, scene, compiled: await prepareScene(scene, { characters: chars }), k: +k!, prepMs: performance.now() - t };
    scenes.set(dir, ws);
    if (scenes.size > 3) scenes.delete(scenes.keys().next().value!);
  }
  for (const f of m.frames!) drawOne(ws, f);
  process.send!({ ok: true });
});
