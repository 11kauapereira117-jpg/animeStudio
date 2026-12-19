import { readFileSync } from "node:fs";
import { guardOpacity } from "@anime-studio/cli";
import { Resvg } from "/home/user/animeStudio/node_modules/.pnpm/@resvg+resvg-js@2.6.2/node_modules/@resvg/resvg-js/index.js";
const s = readFileSync(process.argv[2]!, "utf8"), re = new RegExp(`\\sclip-path="url\\(#${process.argv[3]}[^"]*\\)"`, "g");
const q = guardOpacity(s.replace(re, ""));
const t = performance.now();
new Resvg(q, { fitTo: { mode: "width", value: 720 }, shapeRendering: 2 }).render();
console.log(process.argv[3], "removed:", (performance.now() - t).toFixed(0), "ms");
