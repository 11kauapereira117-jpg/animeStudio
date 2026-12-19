import { readFileSync } from "node:fs";
import { evaluateScene, type SceneDoc } from "@anime-studio/core";
import { prepareScene } from "@anime-studio/rigid";
const [dir, chars, list] = process.argv.slice(2);
const plan = JSON.parse(readFileSync(`${dir}/plan.json`, "utf8"));
const scene = JSON.parse(readFileSync(`${dir}/scene.json`, "utf8")) as SceneDoc;
const c = await prepareScene(scene, { characters: JSON.parse(readFileSync(chars!, "utf8")) });
for (const f of list!.split(",").map(Number)) { const t = performance.now(); evaluateScene(c, plan.times[f]); console.log("f", f, (performance.now() - t).toFixed(0), "ms"); }
