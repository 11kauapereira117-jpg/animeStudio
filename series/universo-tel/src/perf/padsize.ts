import { readFileSync } from "node:fs";
import { guardOpacity } from "@anime-studio/cli";
import { Resvg } from "/home/user/animeStudio/node_modules/.pnpm/@resvg+resvg-js@2.6.2/node_modules/@resvg/resvg-js/index.js";
const s = guardOpacity(readFileSync(process.argv[2]!, "utf8")), n = +process.argv[3]!;
const q = n ? s.replaceAll('x="-1000000" y="-1000000" width="2000000" height="2000000"', `x="${-n / 2}" y="${-n / 2}" width="${n}" height="${n}"`) : s.replaceAll(/<rect x="-1000000"[^>]*\/>/g, "");
const t = performance.now();
new Resvg(q, { fitTo: { mode: "width", value: 720 }, shapeRendering: 2 }).render();
console.log(n, (performance.now() - t).toFixed(0), "ms");
