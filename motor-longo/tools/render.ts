/** uso: tsx tools/render.ts still <Comp> <f1,f2,..> <pasta> | video <Comp> <saida.mp4> [escala] [dof 0|1] [f0-f1] */
import { bundle } from "@remotion/bundler";
import { ensureBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
const [cmd, id, a, b, dof = "1", range] = process.argv.slice(2) as [string, string, string, string, string?, string?];
const root = "/opt/pw-browsers", d = existsSync(root) ? readdirSync(root).find((x) => x.startsWith("chromium_headless_shell-")) : undefined;
const cand = d ? readdirSync(`${root}/${d}`).map((x) => [`${root}/${d}/${x}/headless_shell`, `${root}/${d}/${x}/chrome-headless-shell`]).flat().find(existsSync) : undefined;
const browserExecutable = cand ?? null;
if (!browserExecutable) await ensureBrowser();
const serveUrl = await bundle({ entryPoint: resolve("src/index.ts"), publicDir: resolve("public") });
if (cmd === "folhas") { // folhas <Comp1,Comp2> <pasta>
  mkdirSync(a, { recursive: true });
  await Promise.all(id.split(",").map(async (c) => { const composition = await selectComposition({ serveUrl, id: c, browserExecutable }); await renderStill({ composition, serveUrl, browserExecutable, output: `${a}/${c}.png` }); }));
  process.exit(0);
}
const inputProps = { dof: dof === "1" };
const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable });
if (cmd === "still") {
  mkdirSync(b, { recursive: true });
  const fs = a.split(",").map(Number);
  await Promise.all([0, 1, 2].map(async (w) => { for (let i = w; i < fs.length; i += 3) await renderStill({ composition, serveUrl, inputProps, browserExecutable, frame: fs[i]!, output: `${b}/f${String(fs[i]).padStart(3, "0")}.png`, scale: 0.5 }); }));
} else {
  const t0 = performance.now(), fr = range ? (range.split("-").map(Number) as [number, number]) : null;
  const r = await renderMedia({ composition, serveUrl, inputProps, browserExecutable, codec: "h264", crf: 18, frameRange: fr, outputLocation: a, scale: +(b ?? 0.5), concurrency: 4, imageFormat: "jpeg", jpegQuality: 92 });
  const n = fr ? fr[1] - fr[0] + 1 : composition.durationInFrames, s = (performance.now() - t0) / 1000;
  console.log(`${n} quadros em ${s.toFixed(1)} s = ${((s / n) * 1000).toFixed(0)} ms por quadro (4 em paralelo)`);
  console.log("mais lentos:", r.slowestFrames.slice(0, 4).map((x) => `${x.frame}:${x.time.toFixed(0)}ms`).join(" "));
}
