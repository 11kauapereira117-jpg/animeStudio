/** Um quadro de cada plano, em folhas de 16. uso: tsx tools/folha_planos.ts <pasta> [cap|id,id] [fração 0..1] */
import { bundle } from "@remotion/bundler"; import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process"; import { mkdirSync, readdirSync } from "node:fs"; import { resolve } from "node:path";
import { FPS, LISTA } from "../src/curupira/Video";
const [out, sel, fr = "0.62"] = process.argv.slice(2) as [string, string?, string?];
const L = LISTA.filter((p) => !sel || sel === "todos" || (/^\d+(,\d+)*$/.test(sel) ? sel.split(",").map(Number).includes(p.cap) : sel.split(",").includes(p.id)));
const r = "/opt/pw-browsers", d = readdirSync(r).find((x) => x.startsWith("chromium_headless_shell-"))!, s = readdirSync(`${r}/${d}`).find((x) => x.startsWith("chrome"))!, browserExecutable = `${r}/${d}/${s}/${readdirSync(`${r}/${d}/${s}`).find((x) => /^(chrome-)?headless.shell$/.test(x))}`;
mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: resolve("src/index.ts"), publicDir: resolve("public") }), br = await openBrowser("chrome", { browserExecutable }), inputProps = { som: false };
const composition = await selectComposition({ serveUrl, id: "Curupira", inputProps, puppeteerInstance: br });
await Promise.all([0, 1, 2, 3].map(async (w) => { for (let i = w; i < L.length; i += 4) { const p = L[i]!; await renderStill({ composition, serveUrl, inputProps, puppeteerInstance: br, frame: Math.min(p.f1 - 1, Math.round(p.f0 + (p.f1 - p.f0) * +fr)), output: `${out}/${p.id}.png`, scale: 1 / 3 }); } }));
await br.close({ silent: true });
for (let i = 0; i < L.length; i += 16) execFileSync("montage", [...L.slice(i, i + 16).flatMap((p) => ["-label", `${p.id} ${((p.f1 - p.f0) / FPS).toFixed(1)}s`, `${out}/${p.id}.png`]), "-tile", "4x", "-geometry", "600x338+4+4", "-pointsize", "20", `${out}/_folha${String(i / 16).padStart(2, "0")}.jpg`]);
console.log(L.length, "planos; mais longos:", [...L].sort((a, b) => b.f1 - b.f0 - a.f1 + a.f0).slice(0, 8).map((p) => `${p.id} ${((p.f1 - p.f0) / FPS).toFixed(1)}s`).join(", "), "| mais curtos:", [...L].sort((a, b) => a.f1 - a.f0 - b.f1 + b.f0).slice(0, 5).map((p) => `${p.id} ${((p.f1 - p.f0) / FPS).toFixed(1)}s`).join(", "));
process.exit(0);
