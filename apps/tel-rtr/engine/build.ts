/**
 * Motor Tel RTR V1 — build da produção: gera as cenas, a sequência, as legendas e a lista de planos,
 * copia a narração para public/ e roda o validador. Com --stills, desenha também uma folha de contato
 * (um quadro do meio de cada plano) para conferir no olho.
 *
 *   npx tsx apps/tel-rtr/engine/build.ts [--stills]
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { evaluateSequence, frameToSVG, compileSequence } from "@anime-studio/core";
import { fixFrameSvg } from "./svgfix";
import { gradeFrameSvg, shotKindAt } from "./look";
import { prepareScene } from "@anime-studio/rigid";
import { bilheteStory, DURATION } from "../story/bilhete";
import { buildCast } from "./cast";
import { buildProduction, type Timings } from "./production";
import { validateProduction } from "./validate";

const APP = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(APP, "out", "build");
mkdirSync(OUT, { recursive: true });
mkdirSync(join(APP, "public"), { recursive: true });

const timings = JSON.parse(readFileSync(join(APP, "out", "audio", "timings.json"), "utf8")) as Timings;
const cast = buildCast();
const prod = buildProduction(bilheteStory(timings), cast, timings, { duration: DURATION });

for (const [id, s] of Object.entries(prod.scenes)) writeFileSync(join(OUT, `${id}.scene.json`), JSON.stringify(s.doc, null, 1));
for (const [id, d] of Object.entries(cast)) writeFileSync(join(OUT, `${id}.toon.json`), JSON.stringify(d));
writeFileSync(join(OUT, "bilhete.sequence.json"), JSON.stringify(prod.sequence, null, 1));
writeFileSync(join(OUT, "subtitles.json"), JSON.stringify(prod.subtitles, null, 1));
writeFileSync(join(OUT, "shots.json"), JSON.stringify(prod.shots, null, 1));
copyFileSync(join(APP, "out", "audio", "narration.wav"), join(APP, "public", "narration.wav"));
copyFileSync(join(APP, "out", "audio", "timings.json"), join(APP, "public", "timings.json"));

// Pacote de sincronização para edição externa (V1.1): a versão limpa não tem narração, legendas nem
// cartelas — aqui estão os tempos para montar tudo isso em outro editor, quadro a quadro.
const SYNC = join(APP, "out", "sync");
mkdirSync(SYNC, { recursive: true });
const srtTime = (t: number) => {
  const ms = Math.round(t * 1000);
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
const srt = (items: { text: string; start: number; end: number }[]) => items.map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.text}\n`).join("\n");
writeFileSync(join(SYNC, "legendas.srt"), srt(prod.subtitles));
writeFileSync(join(SYNC, "narracao_frases.srt"), srt(timings.lines.map((l) => ({ text: l.text, start: l.start, end: l.end }))));
writeFileSync(join(SYNC, "sync.json"), JSON.stringify({
  video: { file: "tel-rtr-bilhete-v1.2-limpo.mp4", width: prod.width, height: prod.height, fps: prod.fps, duration: prod.duration, audio: false, subtitles: false },
  note: "Tempos em segundos a partir do início do vídeo. frame = round(t * fps). Narração de referência: as falas e palavras abaixo (os planos foram cortados nesses tempos).",
  narration: timings.lines.map((l) => ({ text: l.text, start: l.start, end: l.end, words: l.words.map((w) => ({ w: w.w, start: w.start, end: w.end })) })),
  subtitles: prod.subtitles,
  cards: prod.cards,
  shots: prod.shots.map((s) => ({ start: s.at, end: s.end, startFrame: Math.round(s.at * prod.fps), endFrame: Math.round(s.end * prod.fps), scene: s.scene, kind: s.kind, label: s.label })),
}, null, 1));

const audioDuration = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", join(APP, "public", "narration.wav")]).toString().trim());
const { issues, stats } = await validateProduction(prod, timings, audioDuration);
writeFileSync(join(OUT, "validation.json"), JSON.stringify({ stats, issues }, null, 1));
console.log(JSON.stringify({ ...stats, fills: undefined }, null, 0));
for (const s of prod.shots) console.log(`  ${s.at.toFixed(2).padStart(6)}–${s.end.toFixed(2).padStart(6)}  ${s.kind.padEnd(8)} zoom ${s.zoom.toFixed(2)}  ${s.label}`);
for (const i of issues) console.log(`${i.level === "erro" ? "ERRO " : "aviso"} [${i.check}]${i.at !== undefined ? ` ${i.at}s` : ""} ${i.msg}`);
const errors = issues.filter((i) => i.level === "erro").length;
console.log(errors ? `${errors} erro(s) na validação` : "validação: sem erros");

if (process.argv.includes("--stills")) {
  const seq = compileSequence(prod.sequence, { scenes: prod.scenes as never });
  const dir = join(OUT, "stills");
  mkdirSync(dir, { recursive: true });
  const files: string[] = [];
  prod.shots.forEach((s, i) => {
    const t = s.at + Math.min(0.6, (s.end - s.at) / 2);
    const f = join(dir, `shot${String(i).padStart(2, "0")}`);
    writeFileSync(`${f}.svg`, gradeFrameSvg(fixFrameSvg(frameToSVG(evaluateSequence(seq, t))), shotKindAt(prod.shots, t)));
    execFileSync("rsvg-convert", ["-w", "360", "-o", `${f}.png`, `${f}.svg`]);
    files.push(`${f}.png`);
  });
  execFileSync("montage", [...files, "-tile", "8x", "-geometry", "+4+4", "-background", "#222", join(OUT, "contact.png")]);
  console.log("folha de contato:", join(OUT, "contact.png"));
}
process.exit(errors ? 1 : 0);
