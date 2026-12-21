/**
 * Episode pipeline, from the folder the director delivers:
 *
 *   episodes/<id>/roteiro.json      the script (script.ts; template in episodes/_exemplo/)
 *   episodes/<id>/narracao.mp3|wav  the external narration — the master clock
 *   episodes/<id>/narracao.srt      its subtitles (times from the narration)
 *   episodes/<id>/palavras.json     optional word timings ([{word, start, end}], e.g. Whisper)
 *   episodes/<id>/musica.mp3 …      optional music / ambience files named in the script
 *
 *   npx tsx src/episode/cli.ts <folder> check                 validate, print the timeline
 *   npx tsx src/episode/cli.ts <folder> audio                 mix → out/episodes/<id>/mix.wav (+ stems)
 *   npx tsx src/episode/cli.ts <folder> stills 1.5,7,12.2     frames with captions at those times
 *   npx tsx src/episode/cli.ts <folder> render [--width 1080] [--workers 4] [--only s01,s03] [--crf 17]
 *
 * `render` is resumable: run it again after a stop, a crash or a script change and only the frames
 * and segments that changed are redone (render.ts).
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { Rasterizer } from "@anime-studio/cli";
import { evaluateScene, frameToSVG } from "@anime-studio/core";
import { FastRasterizer } from "../perf/raster-fast";
import { type PoolSegment, drawEpisode } from "../perf/pool";
import { type FastPlan, drawFramesB, encodeSegmentAsync, fillDraftFrames, encodeSegmentB, prepareSegmentB } from "../perf/render-fast";
import { applyPost } from "../cine/render";
import { renderAudio, rmsDb, type BusClip } from "./audio";
import { audioPlan, avoidBoxes, beatSounds, type BuiltScene, buildScene, cast, type Episode, loadEpisode, localTime, validate } from "./build";
import { captionSvg, FONT_FILE, type PlacedCaption, planCaptions, type Zone } from "./captions";
import { drawFrames, encodeSegment, joinSegments, prepareSegment, sha, type SegmentPlan } from "./render";
import { resolveTime } from "./timing";
import { captionsFor } from "./captionplan";

const ROOT = resolve(import.meta.dirname, "../..");
const args = process.argv.slice(2);
const folder = resolve(args[0] ?? "");
const cmd = args[1] ?? "check";
const opt = (name: string, def: string) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1]! : def; };
const fmt = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, "0")}`;

function sceneSounds(ep: Episode): BusClip[] {
  return ep.scenes.flatMap((_, i) => beatSounds(ep, i));
}

export { captionsFor };

const capAt = (caps: PlacedCaption[], t: number, fps: number) => {
  const c = caps.find((p) => t >= p.group.start && t < p.group.end);
  return c ? captionSvg(c.group, c.layout, c.zone, t, c.style, fps) : "";
};

async function main() {
  // --mode fast: the quick-look preset, 720×1280 at 24 fps (cut timing kept: frames follow the narration clock)
  if (opt("mode", "") === "fast" && !process.env.EP_FPS) process.env.EP_FPS = "24";
  if (!existsSync(`${folder}/roteiro.json`)) throw new Error(`no roteiro.json in ${folder}`);
  const ep = await loadEpisode(folder);
  const id = ep.script.episode ?? basename(folder);
  const OUT = `${ROOT}/out/episodes/${id}${opt("tag", "") ? `-${opt("tag", "")}` : ""}`; // --tag: a separate output folder (benchmarks)
  mkdirSync(OUT, { recursive: true });
  const issues = validate(ep);
  console.log(`${id} — ${ep.script.title ?? ""}\nnarration ${fmt(ep.duration)} (${ep.frames} frames @ ${ep.fps}) · ${ep.cues.length} subtitles · ${ep.words.length} words${ep.script.words ? " (word file)" : " (estimated from the voice)"}`);
  for (const { s, start, end, f0, f1 } of ep.scenes) console.log(`  ${s.id.padEnd(6)} ${fmt(start)} → ${fmt(end)}  ${String(f1 - f0).padStart(4)} f  ${s.set}  [${Object.keys(s.actors).join(", ")}]  ${(s.beats ?? []).length} beats, ${(s.camera ?? []).length} camera`);
  for (const i of issues) console.log(`${i.level === "error" ? "ERROR" : "warn "} ${i.where}: ${i.msg}`);
  const errors = issues.filter((i) => i.level === "error").length;
  if (errors) { console.log(`${errors} error(s): fix the script first.`); process.exit(1); }
  if (cmd === "check") return;

  if (cmd === "audio" || cmd === "render") {
    const plan = audioPlan(ep, sceneSounds(ep));
    const mix = await renderAudio(plan, `${OUT}/mix.wav`, cmd === "audio" ? `${OUT}/stem` : undefined);
    if (plan.speech.length) {
      // the ducking at work: level in the first spoken stretch vs the first real pause
      const [a, b] = plan.speech[0]!;
      const gi = plan.speech.findIndex((s, i) => i > 0 && s[0] - plan.speech[i - 1]![1] > 0.9);
      const pause = gi > 0 ? ` · pause ${rmsDb(mix, plan.speech[gi - 1]![1] + 0.45, plan.speech[gi]![0] - 0.15).toFixed(1)} dBFS` : "";
      console.log(`mix → ${OUT}/mix.wav · ${plan.speech.length} spoken stretches · speech ${rmsDb(mix, a, b).toFixed(1)} dBFS${pause}`);
    }
    if (cmd === "audio") return;
  }

  // ---- build the scenes (all: the captions need every scene's faces)
  const { characters } = cast();
  const built: BuiltScene[] = [];
  for (let i = 0; i < ep.scenes.length; i++) built.push(await buildScene(ep, i));
  writeFileSync(`${OUT}/characters.json`, JSON.stringify(characters));
  // V6: a scene's frames depend only on the characters IT uses — adding an extra to one scene must not
  // invalidate every other scene's frame cache (the V5 cause of full re-renders after any edit).
  // V6: a scene's frames depend only on the characters IT uses, and of each character only on the clips
  // that scene names: the shared character docs accumulate every scene's clips (ensureClip), so a clip
  // added or dropped in one scene used to invalidate every other scene with that actor (V5 full re-renders).
  const BASE_CLIPS = new Set(["turn", "idle", "walk", "run", "sneak"]);
  const charsKeyFor = (doc: any) => {
    const used = JSON.stringify(doc);
    const ids = [...new Set<string>((doc.actors ?? []).map((a: any) => a.character ?? a.id))].sort();
    return sha(JSON.stringify(ids.map((k) => {
      const ch = (characters as any)[k];
      if (!ch) return [k, null];
      const { clips, ...rest } = ch;
      const cl = Object.keys(clips ?? {}).sort().filter((n) => BASE_CLIPS.has(n) || used.includes(`"${n}"`)).map((n) => [n, clips[n]]);
      return [k, rest, cl];
    })));
  };
  const caps = captionsFor(ep, built);
  writeFileSync(`${OUT}/captions.json`, JSON.stringify(caps.map((c) => ({ start: c.group.start, end: c.group.end, text: c.group.words.map((w) => w.text).join(" "), zone: c.zone, size: c.layout.size, lines: c.layout.lines.length }))));
  // production modes (Performance Engine V4): draft = 360 px, no camera post blur; preview = 720; final = 1080
  const mode = opt("mode", "");
  const engine = opt("engine", "fast");
  const width = +opt("width", mode === "draft" ? "360" : mode === "preview" || mode === "fast" ? "720" : mode === "final" ? "1080" : cmd === "stills" ? "540" : "1080");

  if (cmd === "stills") {
    const ras = engine === "legacy" ? new Rasterizer({ width, height: Math.round((1920 * width) / 1080), fonts: [FONT_FILE] }) : new FastRasterizer({ width, height: Math.round((1920 * width) / 1080), fonts: [FONT_FILE] });
    const dir = `${OUT}/stills`;
    mkdirSync(dir, { recursive: true });
    for (const t of (args[2] ?? "0").split(",").map(Number)) {
      const b = built.find((x) => t * ep.fps >= x.f0 && t * ep.fps < x.f1) ?? built[built.length - 1]!;
      const f = Math.min(b.times.length - 1, Math.round(t * ep.fps) - b.f0);
      const file = `${dir}/t${t.toFixed(2)}.png`;
      const svg = frameToSVG(evaluateScene(b.compiled, b.times[f]!));
      if (process.env.DUMP_SVG) writeFileSync(`${file}.svg`, svg);
      writeFileSync(file, ras.png(svg));
      const op = b.post[f];
      if (op) applyPost(file, op, width);
      const cap = capAt(caps, (b.f0 + f) / ep.fps, ep.fps);
      if (cap) { writeFileSync(`${file}.cap.png`, ras.png(cap)); execFileSync("convert", [file, `${file}.cap.png`, "-composite", file]); execFileSync("rm", [`${file}.cap.png`]); }
      console.log(file);
    }
    return;
  }

  if (cmd === "render") {
    const only = opt("only", "").split(",").filter(Boolean);
    const workers = +opt("workers", "4"), crf = +opt("crf", "17");
    const dirs: string[] = [];
    const pool = engine !== "legacy" && opt("pool", "1") !== "0";
    const poolSegs: PoolSegment[] = [];
    const tAll = performance.now();
    for (const b of built) {
      const dir = `${OUT}/seg-${b.id}`;
      dirs.push(dir);
      if (only.length && !only.includes(b.id)) continue;
      const plan: SegmentPlan = {
        id: b.id, fps: ep.fps, width, f0: b.f0, frames: b.times.length, times: b.times, post: b.post,
        captions: b.times.map((_, f) => capAt(caps, (b.f0 + f) / ep.fps, ep.fps)),
        sceneKey: sha(JSON.stringify(b.doc)), charsKey: charsKeyFor(b.doc),
      };
      if (pool) {
        // V4.1: one persistent worker pool for the whole episode (src/perf/pool.ts)
        const fp: FastPlan = { ...plan, engine: "fast", ...(mode === "draft" ? { draft: true } : {}) };
        const todo = prepareSegmentB(dir, b.doc, fp);
        console.log(`${b.id}: ${fp.frames - todo.length}/${fp.frames} frames cached, drawing ${todo.length} (engine B v4.1${fp.draft ? ", draft" : ""})`);
        poolSegs.push({ dir, plan: fp, todo, onDone: async () => { fillDraftFrames(dir, fp); const e = await encodeSegmentAsync(dir, fp, crf); console.log(`${b.id}: ${e ? "encoded" : "unchanged"} at ${((performance.now() - tAll) / 1000).toFixed(1)} s`); } });
        continue;
      }
      const t0 = performance.now();
      if (engine === "legacy") {
        const todo = prepareSegment(dir, b.doc, plan);
        console.log(`${b.id}: ${plan.frames - todo.length}/${plan.frames} frames cached, drawing ${todo.length} (engine A, legacy)`);
        await drawFrames(dir, `${OUT}/characters.json`, todo, workers);
        if (encodeSegment(dir, plan, crf)) console.log(`${b.id}: encoded`);
        else console.log(`${b.id}: unchanged`);
      } else {
        const fp: FastPlan = { ...plan, engine: "fast", ...(mode === "draft" ? { draft: true } : {}) };
        const todo = prepareSegmentB(dir, b.doc, fp);
        console.log(`${b.id}: ${fp.frames - todo.length}/${fp.frames} frames cached, drawing ${todo.length} (engine B, fast${fp.draft ? ", draft" : ""})`);
        const t1 = performance.now();
        await drawFramesB(dir, `${OUT}/characters.json`, todo, workers);
        fillDraftFrames(dir, fp);
        const t2 = performance.now();
        const enc = encodeSegmentB(dir, fp, crf);
        console.log(`${b.id}: draw ${((t2 - t1) / 1000).toFixed(1)} s (${todo.length ? ((t2 - t1) / 1000 / todo.length).toFixed(3) : "-"} s/frame), encode ${((performance.now() - t2) / 1000).toFixed(1)} s${enc ? "" : " (unchanged)"}`);
      }
      console.log(`${b.id}: ${((performance.now() - t0) / 1000).toFixed(1)} s`);
    }
    if (pool && poolSegs.length) {
      const r = await drawEpisode(poolSegs, `${OUT}/characters.json`, workers);
      const n = poolSegs.reduce((a, x) => a + x.todo.length, 0);
      console.log(`pool: ${r.drawn} frames drawn, ${r.linked} linked (same time), ${((performance.now() - tAll) / 1000).toFixed(1)} s for ${n} frames (${n ? ((performance.now() - tAll) / 1000 / n).toFixed(3) : "-"} s/frame)`);
    }
    if (dirs.every((d) => existsSync(`${d}/seg.mp4`))) {
      const out = `${OUT}/${id}.mp4`;
      joinSegments(dirs, `${OUT}/mix.wav`, out);
      console.log(out);
    } else console.log("some segments are not rendered yet (--only): not joined");
    return;
  }
  throw new Error(`unknown command "${cmd}" (check, audio, stills, render)`);
}

main().catch((e) => { console.error(String(e?.stack ?? e)); process.exit(1); });
