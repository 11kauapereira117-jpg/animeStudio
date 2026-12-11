/**
 * Build do episódio "O gato com manteiga": gera a produção (cenas, sequência, planos), roda
 * o validador e escreve o pacote de sincronização (out/gato/). Com --stills desenha uma folha de
 * contato (dois quadros por plano, já com os efeitos e o acabamento de cada quadro).
 *
 *   npx tsx apps/tel-rtr/engine/build_gato.ts [--stills] [--only g1,g2]
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { compileSequence, evaluateSequence, frameToSVG } from "@anime-studio/core";
import { DURATION, GATO, GATO_CAST, MUSIC, SCENE_INFO, T, TIMINGS } from "../story/gato";
import { GATO_ANIMALS, buildMixedCast } from "./cast";
import { postFrame } from "./post";
import { buildProduction } from "./production";
import { shotKindAt } from "./look";
import { validateProduction } from "./validate";

const APP = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(APP, "out", "gato");
mkdirSync(join(OUT, "build"), { recursive: true });

const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1].split(",") : null;
const stories = only ? GATO.stories.filter((s) => only.includes(s.id)) : GATO.stories;
// cenas isoladas: a linha do tempo começa na primeira escolhida
const offset = stories[0].start;
const shifted = stories.map((s) => ({ ...s, start: s.start - offset, end: s.end - offset }));
const duration = only ? shifted[shifted.length - 1].end : DURATION;
const cast = buildMixedCast(GATO_CAST);
const prod = buildProduction(shifted, cast, TIMINGS, { duration });

for (const [id, s] of Object.entries(prod.scenes)) writeFileSync(join(OUT, "build", `${id}.scene.json`), JSON.stringify(s.doc, null, 1));
writeFileSync(join(OUT, "build", "shots.json"), JSON.stringify(prod.shots, null, 1));

const { issues, stats } = await validateProduction(prod, TIMINGS, 0, { reflections: [], animals: Object.keys(GATO_ANIMALS), noSubtitles: true });
for (const s of prod.shots) console.log(`${(s.at + offset).toFixed(2).padStart(6)}–${(s.end + offset).toFixed(2).padStart(6)}  ${s.kind.padEnd(8)} zoom ${s.zoom.toFixed(2)}  ${s.label}`);
for (const i of issues) console.log(`${i.level} [${i.check}] ${i.at !== undefined ? (i.at + offset).toFixed(2) + "s " : ""}${i.msg}`);
console.log(JSON.stringify({ shots: stats.shots, meanShot: stats.meanShot, worstCameraAccel: stats.worstCameraAccel, worstFaceAccel: stats.worstFaceAccel }));
console.log(issues.some((i) => i.level === "erro") ? "validação: COM ERROS" : "validação: sem erros");

// linha do tempo do episódio (cenas, planos, narração de referência, efeitos, trilha)
if (!only) {
  const timeline = {
    title: "O gato com manteiga",
    video: { width: prod.width, height: prod.height, fps: prod.fps, duration: prod.duration, frames: Math.round(prod.duration * prod.fps) },
    note: "Linha do tempo sincronizada com a narração enviada (60,7 s). Vídeo limpo: sem narração e sem legendas.",
    scenes: GATO.stories.map((s, i) => ({ n: i + 1, id: s.id, start: +s.start.toFixed(3), end: +s.end.toFixed(3), ...SCENE_INFO[s.id] })),
    shots: prod.shots.map((s, i) => ({ n: i + 1, start: +s.at.toFixed(3), end: +s.end.toFixed(3), kind: s.kind, label: s.label })),
    narration: TIMINGS.lines.map((l) => ({ text: l.text, start: l.start, end: l.end, words: l.words })),
    end: T.end,
    music: MUSIC,
    sfx: [...GATO.sfx].sort((a, b) => a.at - b.at),
  };
  writeFileSync(join(OUT, "timeline.json"), JSON.stringify(timeline, null, 1));
  console.log(`linha do tempo: ${join(OUT, "timeline.json")} (${timeline.sfx.length} efeitos)`);
}

if (process.argv.includes("--stills")) {
  const seq = compileSequence(prod.sequence, { scenes: prod.scenes as never });
  const dir = join(OUT, "stills");
  mkdirSync(dir, { recursive: true });
  const files: string[] = [];
  const frac = process.argv.includes("--three") ? [0.12, 0.5, 0.9] : [0.3, 0.8];
  for (const [k, s] of prod.shots.entries()) {
    for (const [j, u] of frac.entries()) {
      const t = s.at + (s.end - s.at) * u;
      const sc = Object.entries(prod.sceneTimes).find(([, v]) => t >= v.start && t < v.end)!;
      const svg = postFrame(frameToSVG(evaluateSequence(seq, t)), { fx: GATO.fx[sc[0]], t: t - sc[1].start, kind: shotKindAt(prod.shots, t), chars: prod.chars });
      const f = join(dir, `s${String(k).padStart(2, "0")}_${j}`);
      writeFileSync(f + ".svg", svg);
      execFileSync("rsvg-convert", ["-w", "216", "-o", f + ".png", f + ".svg"]);
      files.push(f + ".png");
    }
  }
  execFileSync("montage", [...files, "-tile", `${frac.length * 4}x`, "-geometry", "+2+2", "-background", "#222", join(OUT, "contact.png")]);
  console.log("folha de contato:", join(OUT, "contact.png"));
}
