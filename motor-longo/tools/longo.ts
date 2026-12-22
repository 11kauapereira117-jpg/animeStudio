/** Vídeo inteiro, um arquivo por capítulo, sem som (o som entra na junção).
 *  uso: tsx tools/longo.ts <pasta> <escala 1|0.5> [capítulos 0,1,..] */
import { bundle } from "@remotion/bundler"; import { renderMedia, selectComposition } from "@remotion/renderer";
import { mkdirSync, readdirSync } from "node:fs"; import { resolve } from "node:path";
import { CAPS, FIM, LISTA } from "../src/curupira/Video";
const [out, esc, sel] = process.argv.slice(2) as [string, string, string?];
const r = "/opt/pw-browsers", d = readdirSync(r).find((x) => x.startsWith("chromium_headless_shell-"))!, s = readdirSync(`${r}/${d}`).find((x) => x.startsWith("chrome"))!, browserExecutable = `${r}/${d}/${s}/${readdirSync(`${r}/${d}/${s}`).find((x) => /^(chrome-)?headless.shell$/.test(x))}`;
mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: resolve("src/index.ts"), publicDir: resolve("public") }), inputProps = { som: false }, composition = await selectComposition({ serveUrl, id: "Curupira", inputProps, browserExecutable });
const ini = CAPS.map((_, i) => LISTA.find((p) => p.cap === i)!.f0);
for (const c of sel ? sel.split(",").map(Number) : CAPS.keys()) {
  const a = ini[c]!, b = (ini[c + 1] ?? FIM) - 1, t0 = performance.now();
  await renderMedia({ composition, serveUrl, inputProps, browserExecutable, codec: "h264", crf: 18, muted: true, frameRange: [a, b], outputLocation: `${out}/cap${c}.mp4`, scale: +esc, concurrency: 4, imageFormat: "jpeg", jpegQuality: 92 });
  console.log(`CAP ${c} ${CAPS[c]}: ${b - a + 1} quadros, ${((performance.now() - t0) / (b - a + 1)).toFixed(0)} ms por quadro`);
}
process.exit(0);
