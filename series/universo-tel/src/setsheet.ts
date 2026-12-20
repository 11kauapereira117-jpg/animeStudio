/** Set contact sheet: npx tsx src/setsheet.ts padaria,quarto@{"x":1} out.png ['{"dark":1}'] */
import { writeFileSync } from "node:fs";
import { Rasterizer } from "@anime-studio/cli";
import { SETS } from "./episode/build";
import { nightTint } from "./night";
const [ids, out, opt] = [process.argv[2]!.split(","), process.argv[3]!, JSON.parse(process.argv[4] ?? "{}")];
const W = 360, H = 640;
let g = "";
ids.forEach((id, i) => {
  const [name, extra] = id.split("@");
  const o = { ...opt, ...(extra ? JSON.parse(extra) : {}) };
  const a = nightTint(o, SETS[name!]!.build(o)) as any;
  const ls = [...a.layers].sort((p: any, q: any) => p.z - q.z).map((l: any) => (typeof l.art === "string" ? l.art : "")).join("");
  g += `<g transform="translate(${i * W} 0) scale(${W / 1080})"><rect width="1080" height="1920" fill="${a.background}"/><svg width="1080" height="1920" viewBox="0 0 1080 1920" overflow="hidden">${ls}</svg></g>`;
});
const ras = new Rasterizer({ width: W * ids.length, height: H });
writeFileSync(out, ras.png(`<svg xmlns="http://www.w3.org/2000/svg" width="${W * ids.length}" height="${H}" viewBox="0 0 ${W * ids.length} ${H}">${g}</svg>`));
