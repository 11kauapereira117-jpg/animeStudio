/**
 * Build de "Como o caixa eletrônico sabe que a nota é falsa": linha do tempo + quadros PNG.
 *   npx tsx engine/build_caixa.ts                 → out/caixa/timeline.json + lista de planos
 *   npx tsx engine/build_caixa.ts --at 1,5,9      → quadros soltos em out/caixa/frames
 *   npx tsx engine/build_caixa.ts --stills        → folha de contato (2 quadros por plano)
 *   npx tsx engine/build_caixa.ts --render [--de N --ate M]  → out/caixa/png/f00000.png… (todos os quadros)
 */
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cpus } from "node:os";
const PROJ = process.env.PROJ ?? "caixa";
const { episode, quadro } = await import(`../story/${PROJ}.ts`);

const arg = (k: string) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : null);
const APP = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(APP, "out", PROJ);
mkdirSync(OUT, { recursive: true });
const EP = episode();
const FPS = 30, FRAMES = Math.round(EP.duration * FPS);

for (const p of EP.planos) console.log(`${p.a.toFixed(2).padStart(6)}–${p.b.toFixed(2).padStart(6)}  ${p.nome}`);
console.log(`duração ${EP.duration.toFixed(2)} s, ${FRAMES} quadros, ${EP.planos.length} planos`);
writeFileSync(join(OUT, "timeline.json"), JSON.stringify({
  title: EP.title ?? PROJ, video: { width: 1080, height: 1920, fps: FPS, duration: EP.duration, frames: FRAMES },
  voices: EP.voices, sfx: [...EP.sfx].sort((a, b) => a.at - b.at), music: EP.music, words: EP.palavras, planos: EP.planos.map(({ a, b, nome }) => ({ a, b, nome })),
}, null, 1));

const png = (svg: string, file: string, w = 1080) => { writeFileSync(file + ".svg", svg); execFileSync("rsvg-convert", ["-w", String(w), "-o", file + ".png", file + ".svg"]); };

if (arg("--at")) {
  const dir = join(OUT, "frames"); mkdirSync(dir, { recursive: true });
  for (const ts of arg("--at")!.split(",")) png(quadro(EP, +ts), join(dir, `f${ts}`), 540);
  console.log("quadros em", dir);
}
if (process.argv.includes("--stills")) {
  const dir = join(OUT, "stills"); mkdirSync(dir, { recursive: true });
  const files: string[] = [];
  EP.planos.forEach((p, k) => [0.25, 0.8].forEach((u, j) => { const f = join(dir, `s${String(k).padStart(2, "0")}_${j}`); png(quadro(EP, p.a + (p.b - p.a) * u), f, 270); files.push(f + ".png"); }));
  execFileSync("montage", [...files, "-tile", "8x", "-geometry", "+2+2", "-background", "#222", join(OUT, "contact.png")]);
  console.log("folha de contato:", join(OUT, "contact.png"));
}
if (process.argv.includes("--render")) {
  const dir = join(OUT, "png"); mkdirSync(dir, { recursive: true });
  const de = +(arg("--de") ?? 0), ate = Math.min(FRAMES, +(arg("--ate") ?? FRAMES));
  const N = cpus().length;
  let next = de, done = 0;
  const t0 = Date.now();
  await new Promise<void>((res, rej) => {
    const worker = () => {
      if (next >= ate) { if (--running === 0) res(); return; }
      const i = next++;
      const svg = quadro(EP, i / FPS);
      const p = spawn("rsvg-convert", ["-w", "1080", "-o", join(dir, `f${String(i).padStart(5, "0")}.png`)]);
      p.on("exit", (c) => { if (c) return rej(new Error(`rsvg ${i} saiu ${c}`)); if (++done % 150 === 0) console.log(`${done}/${ate - de} quadros (${((Date.now() - t0) / done).toFixed(0)} ms/quadro)`); worker(); });
      p.stdin.end(svg);
    };
    let running = N;
    for (let k = 0; k < N; k++) worker();
  });
  console.log(`render pronto: ${ate - de} quadros em ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
