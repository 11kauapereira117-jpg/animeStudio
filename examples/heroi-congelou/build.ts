/**
 * "O HERÓI QUE CONGELOU O MUNDO" — the whole episode, from the same code for the preview and the
 * final render.
 *
 *   npx tsx examples/heroi-congelou/build.ts stills [shot ...]   contact sheets of shots (out/<shot>.png)
 *   npx tsx examples/heroi-congelou/build.ts frames 4.4,13.2      frames of the cut (out/frame-<t>.png)
 *   npx tsx examples/heroi-congelou/build.ts video [from to]      picture + mixed sound → out/*.mp4
 *   npx tsx examples/heroi-congelou/build.ts mix                 remix the sound onto the rendered picture
 *
 * The voices are the actors' recordings, never sped up: every shot is timed to them. The sound
 * (effects, music, mix) is made by tools/sound.py from out/timeline.json, written here.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type SequenceDoc, compileScene, evaluateScene, frameToSVG } from "@anime-studio/core";
import { Rasterizer, loadEvaluable, renderVideo } from "../../packages/cli/src/index";
import { crossingScene, fireScene, motherScene, ruleScene, spentScene, stationScene } from "./lib/scenes2";
import { cityScene, daviScene, endScene, frozenCity, resumeScene, waveScene } from "./lib/scenes3";
import { bridgeWide, cab, card48, coldOpen, freezeTrain, trainStops, wheel } from "./lib/scenes1";
import { FPS, LINES, ROOT, type Shot, characters } from "./lib/stage";
import { H, W } from "./lib/world";

const out = join(ROOT, "out");
mkdirSync(out, { recursive: true });

/** The cut, in order. Music sections are named on the shot that starts them. */
const CUT: [() => Shot, string?][] = [
  [coldOpen, "suspense"],
  [card48],
  [bridgeWide, "train"],
  [wheel],
  [freezeTrain],
  [cab],
  [trainStops, "relief"],
  [stationScene, "mystery"],
  [ruleScene],
  [fireScene, "montage"],
  [crossingScene],
  [spentScene],
  [motherScene, "sad"],
  [daviScene, "tender"],
  [cityScene, "anger"],
  [waveScene],
  [frozenCity, "freeze"],
  [resumeScene, "run"],
  [endScene],
];

const shots = CUT.map(([make]) => make());
let t = 0;
const timeline = { fps: FPS, duration: 0, shots: [] as unknown[], lines: [] as unknown[], cues: [] as unknown[], music: [] as unknown[] };
shots.forEach((s, i) => {
  const music = CUT[i][1];
  timeline.shots.push({ id: s.id, start: +t.toFixed(3), duration: s.duration });
  if (music) timeline.music.push({ section: music, start: +t.toFixed(3) });
  for (const m of s.musicCues) timeline.music.push({ section: m.section, start: +(t + m.at).toFixed(3) });
  for (const l of s.lines) timeline.lines.push({ ...l, ...LINES[l.id], words: undefined, shot: s.id, start: +(t + l.at).toFixed(3), end: +(t + l.at + LINES[l.id].duration).toFixed(3) });
  for (const c of s.cues) timeline.cues.push({ ...c, at: +(t + c.at).toFixed(3) });
  t += s.duration;
});
timeline.duration = +t.toFixed(3);
writeFileSync(join(out, "timeline.json"), JSON.stringify(timeline, null, 1));

for (const [id, c] of Object.entries(characters)) writeFileSync(join(out, `${id}.toon.json`), JSON.stringify(c));
const docs = Object.fromEntries(shots.map((s) => [s.id, s.doc()]));
for (const [id, doc] of Object.entries(docs)) writeFileSync(join(out, `${id}.scene.json`), JSON.stringify(doc));
const seq = {
  format: "toon-sequence",
  version: 1,
  width: W,
  height: H,
  fps: FPS,
  scenes: Object.fromEntries(Object.keys(docs).map((id) => [id, `${id}.scene.json`])),
  shots: Object.keys(docs).map((scene) => ({ scene })),
} as SequenceDoc;
const seqFile = join(out, "episode.sequence.json");
writeFileSync(seqFile, JSON.stringify(seq, null, 1));

const [mode = "stills", arg, ...rest] = process.argv.slice(2);
if (mode === "stills") {
  for (const name of arg ? [arg, ...rest] : Object.keys(docs)) {
    const doc = docs[name];
    if (!doc) throw new Error(`no shot ${name}: ${Object.keys(docs).join(" ")}`);
    const sc = compileScene(doc, { characters });
    const n = 6;
    const ts = Array.from({ length: n }, (_, i) => (doc.duration * (i + 0.5)) / n);
    const raster = new Rasterizer({ width: 360, height: 640 });
    const files = ts.map((tt, i) => {
      const f = join(out, `${name}-${i}.png`);
      writeFileSync(f, raster.png(frameToSVG(evaluateScene(sc, Math.round(tt * FPS) / FPS))));
      return f;
    });
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...files.flatMap((f) => ["-i", f]), "-filter_complex", `hstack=inputs=${n}`, join(out, `${name}.png`)]);
    console.log(`${name}: ${ts.map((x) => x.toFixed(2)).join(", ")} → out/${name}.png`);
  }
} else if (mode === "frames") {
  const ev = await loadEvaluable(seqFile);
  const raster = new Rasterizer({ width: W, height: H });
  for (const x of (arg ?? "1").split(",")) {
    writeFileSync(join(out, `frame-${x}.png`), raster.png(frameToSVG(ev.frameAtTime(Number(x)))));
    console.log(`out/frame-${x}.png`);
  }
} else if (mode === "video") {
  const from = arg ? Number(arg) : 0, to = rest[0] ? Number(rest[0]) : timeline.duration;
  const name = from === 0 && to >= timeline.duration ? "o-heroi-que-congelou-o-mundo" : `previa-${from}-${to}`;
  const picture = join(out, `${name}.picture.mp4`);
  const r = await renderVideo(seqFile, { out: picture, crf: 18, mute: true, from, to, onProgress: (d, n) => process.stdout.write(`\r${d}/${n}`) });
  console.log(`\n${r.frames} frames in ${r.elapsed.toFixed(1)} s`);
  const wav = join(out, `${name}.wav`);
  execFileSync("python3", [join(ROOT, "tools", "sound.py"), join(out, "timeline.json"), wav, String(from), String(to)], { stdio: "inherit" });
  const target = join(out, `${name}.mp4`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", picture, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", target]);
  console.log(`→ ${target}`);
} else if (mode === "mix") {
  // sound only, on the picture already rendered (cue times and gains changed, shots did not)
  const name = "o-heroi-que-congelou-o-mundo";
  const wav = join(out, `${name}.wav`);
  execFileSync("python3", [join(ROOT, "tools", "sound.py"), join(out, "timeline.json"), wav], { stdio: "inherit" });
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", join(out, `${name}.picture.mp4`), "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", join(out, `${name}.mp4`)]);
  console.log(`→ out/${name}.mp4`);
} else throw new Error(`unknown mode "${mode}" (stills | frames | video | mix)`);
