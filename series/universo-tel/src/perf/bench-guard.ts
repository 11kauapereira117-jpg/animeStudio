/** Times resvg on one SVG with the current guard and with the leaf-opacity folding. */
import { readFileSync, writeFileSync } from "node:fs";
import { guardOpacity } from "@anime-studio/cli";
import { Resvg } from "/home/user/animeStudio/node_modules/.pnpm/@resvg+resvg-js@2.6.2/node_modules/@resvg/resvg-js/index.js";
const svg = readFileSync(process.argv[2]!, "utf8"), width = +(process.argv[3] ?? 720);
const run = (label: string, s: string) => {
  const t = performance.now();
  const img = new Resvg(s, { fitTo: { mode: "width", value: width }, shapeRendering: 2, textRendering: 1, imageRendering: 0 }).render();
  console.log(label.padEnd(24), (performance.now() - t).toFixed(0), "ms", "pads", (s.match(/width="2000000"/g) ?? []).length);
  return img.pixels;
};
/** opacity on a self-closing shape with only a fill (or only a stroke) folds into fill-/stroke-opacity: same pixels, no layer. */
export function foldLeafOpacity(s: string) {
  return s.replace(/<(path|rect|circle|ellipse|polygon|polyline|line)(\s[^<>]*?)\s*\/>/g, (tag, name, attrs: string) => {
    const m = attrs.match(/\sopacity="([\d.]+)"/);
    if (!m || /\s(fill-opacity|stroke-opacity|clip-path|mask|filter|style)=/.test(attrs)) return tag;
    const fill = attrs.match(/\sfill="([^"]*)"/)?.[1], stroke = attrs.match(/\sstroke="([^"]*)"/)?.[1];
    const hasFill = name !== "line" && name !== "polyline" ? fill !== "none" : false; // default fill is black
    const hasStroke = !!stroke && stroke !== "none";
    if (hasFill && hasStroke) return tag;
    const a = attrs.replace(m[0], hasStroke ? ` stroke-opacity="${m[1]}"` : ` fill-opacity="${m[1]}"`);
    return `<${name}${a}/>`;
  });
}
const A = run("current guard", guardOpacity(svg));
const f = foldLeafOpacity(svg);
console.log("leaf opacities left", (f.match(/\sopacity="/g) ?? []).length);
const B = run("fold + guard", guardOpacity(f));
let diff = 0, maxd = 0;
for (let i = 0; i < A.length; i++) { const d = Math.abs(A[i]! - B[i]!); if (d > 2) diff++; if (d > maxd) maxd = d; }
console.log("bytes differing >2:", diff, "of", A.length, "max diff", maxd);
writeFileSync(process.argv[2]! + ".fold.svg", f);
if (process.env.DIFFPNG) {
  const { Resvg: R } = await import("/home/user/animeStudio/node_modules/.pnpm/@resvg+resvg-js@2.6.2/node_modules/@resvg/resvg-js/index.js");
  const o = { fitTo: { mode: "width" as const, value: width } };
  writeFileSync("/tmp/claude-0/s/955142155581/scratchpad/a.png", new R(guardOpacity(svg), o).render().asPng());
  writeFileSync("/tmp/claude-0/s/955142155581/scratchpad/b.png", new R(guardOpacity(f), o).render().asPng());
}
