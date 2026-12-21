/** Rasterize an episode's frames with resvg: npx tsx render_frames.ts <frames module> <out dir> [ids] */
import { createRequire } from "node:module"; import { mkdirSync, writeFileSync } from "node:fs"; import { resolve } from "node:path";
const __dirname = import.meta.dirname;
const req = createRequire(resolve(__dirname, "../../../packages/cli/package.json"));
const { Resvg } = req("@resvg/resvg-js");
const [mod, out, only] = process.argv.slice(2);
(async () => {
  const m = await import(resolve(mod!)); mkdirSync(out!, { recursive: true });
  const ids = only ? only.split(",") : Object.keys(m.FRAMES);
  const bgs = Object.keys(m.FRAMES).map((k) => m.FRAMES[k][0]);
  bgs.forEach((b: string, i: number) => { if (i && b === bgs[i - 1]) throw new Error(`same background twice: ${Object.keys(m.FRAMES)[i]}`); });
  for (const id of ids) {
    const r = new Resvg(m.svgOf(id), { fitTo: { mode: "width", value: 1188 }, font: { fontDirs: ["/usr/share/fonts/opentype/inter", resolve(__dirname, "../assets/fonts")], loadSystemFonts: true, defaultFontFamily: "Inter" } });
    writeFileSync(`${out}/${id}.png`, r.render().asPng());
  }
  console.log(`rendered ${ids.length}`);
})();
