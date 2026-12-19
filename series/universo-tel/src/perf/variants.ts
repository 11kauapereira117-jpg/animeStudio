import { readFileSync } from "node:fs";
import { guardOpacity } from "@anime-studio/cli";
import { Resvg } from "/home/user/animeStudio/node_modules/.pnpm/@resvg+resvg-js@2.6.2/node_modules/@resvg/resvg-js/index.js";
const s = readFileSync(process.argv[2]!, "utf8"), v = process.argv[3]!, width = +(process.argv[4] ?? 720);
const x: Record<string, (q: string) => string> = {
  noguard: (q) => q,
  guard: guardOpacity,
  noclip: (q) => guardOpacity(q.replace(/\sclip-path="[^"]*"/g, "")),
  noalpha: (q) => guardOpacity(q.replace(/\sopacity="[^"]*"/g, "")),
};
const t = performance.now();
new Resvg(x[v]!(s), { fitTo: { mode: "width", value: width }, shapeRendering: 2 }).render();
console.log(v.padEnd(10), (performance.now() - t).toFixed(0), "ms");
