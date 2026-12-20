/**
 * Universo TEL — V6 media QA: checks the RENDERED episode (pixels and sound), complementing the
 * script-level audit (src/qa/audit.ts). Free tools only (ffmpeg filters).
 *
 *   npx tsx src/qa/media.ts episodes/<id> [--video path.mp4] [--every 0.5]
 *
 * Checks:
 *   AUDIO_CLIP     the mix peaks at or above -0.5 dBFS (distortion risk after platform re-encode)
 *   AUDIO_GAP      1.2 s+ of near silence (< -40 dB) inside the episode (a dead hole in the sound)
 *   LOUDNESS       integrated loudness outside -18…-11 LUFS (shorts are played around -14)
 *   FROZEN_PICTURE the picture does not change for 2.5 s+ (an empty or static screen)
 *   BLACK_PICTURE  a black stretch of 0.3 s+
 * Also writes the CONTACT SHEET: qa/contact-NN.png, one tile every `--every` s with its timecode,
 * 30 s per page, for the visual inspection that every render must pass before it is reported.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { FONT_FILE } from "../episode/captions";

export interface MediaFinding { t: number; code: string; level: "error" | "warn" | "info"; msg: string }

const ff = (args: string[]) => spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...args], { encoding: "utf8", maxBuffer: 64 << 20 }).stderr;
const dur = (f: string) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).trim();

export function auditMedia(video: string): MediaFinding[] {
  const out: MediaFinding[] = [];
  const D = dur(video);
  // sound
  const vol = ff(["-i", video, "-vn", "-af", "volumedetect", "-f", "null", "-"]);
  const peak = +(/max_volume: (-?[\d.]+) dB/.exec(vol)?.[1] ?? "-99");
  if (peak >= -0.5) out.push({ t: 0, code: "AUDIO_CLIP", level: "warn", msg: `mix peaks at ${peak} dBFS` });
  const sil = ff(["-i", video, "-vn", "-af", "silencedetect=n=-40dB:d=1.2", "-f", "null", "-"]);
  for (const m of sil.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)) {
    const a = +m[1]!, z = +m[2]!;
    if (a > 0.3 && z < D - 0.3) out.push({ t: a, code: "AUDIO_GAP", level: "warn", msg: `${(z - a).toFixed(1)} s of silence` });
  }
  const lu = ff(["-i", video, "-vn", "-af", "ebur128", "-f", "null", "-"]);
  const I = +(/I:\s+(-?[\d.]+) LUFS\s*\n\s*Threshold[\s\S]*?LRA/.exec(lu)?.[1] ?? /I:\s+(-?[\d.]+) LUFS/.exec(lu.slice(lu.lastIndexOf("Summary")))?.[1] ?? "0");
  if (I && (I < -18 || I > -11)) out.push({ t: 0, code: "LOUDNESS", level: "warn", msg: `integrated loudness ${I} LUFS (target about -14)` });
  else out.push({ t: 0, code: "LOUDNESS", level: "info", msg: `integrated loudness ${I} LUFS, peak ${peak} dBFS` });
  // picture
  const fr = ff(["-i", video, "-an", "-vf", "scale=270:-2,freezedetect=n=0.002:d=2.5", "-f", "null", "-"]);
  for (const m of fr.matchAll(/freeze_start: ([\d.]+)[\s\S]*?freeze_duration: ([\d.]+)/g))
    out.push({ t: +m[1]!, code: "FROZEN_PICTURE", level: "warn", msg: `picture unchanged for ${(+m[2]!).toFixed(1)} s` });
  const bl = ff(["-i", video, "-an", "-vf", "scale=270:-2,blackdetect=d=0.3:pix_th=0.06", "-f", "null", "-"]);
  for (const m of bl.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g))
    out.push({ t: +m[1]!, code: "BLACK_PICTURE", level: "warn", msg: `black for ${(+m[2]! - +m[1]!).toFixed(1)} s` });
  return out.sort((a, b) => a.t - b.t);
}

/** Contact sheets: one tile every `every` s with its timecode, 30 s per page. Returns the files. */
export function contactSheet(video: string, dir: string, every = 0.5): string[] {
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir)) if (/^contact-\d+\.png$/.test(f)) rmSync(`${dir}/${f}`);
  const D = dur(video), page = 30, cols = 10, rows = Math.ceil(page / every / cols), files: string[] = [];
  for (let p = 0; p * page < D; p++) {
    const file = `${dir}/contact-${String(p + 1).padStart(2, "0")}.png`;
    const font = FONT_FILE.replace(/:/g, "\\:");
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", String(p * page), "-t", String(page), "-i", video, "-frames:v", "1", "-vf",
      `fps=1/${every},scale=180:-2,drawtext=fontfile=${font}:text='%{pts\\:hms\\:${p * page}}':x=4:y=4:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6,tile=${cols}x${rows}:padding=2:color=white`, file]);
    files.push(file);
  }
  return files;
}

async function main() {
  const args = process.argv.slice(2);
  const folder = resolve(args[0] ?? "");
  const opt = (k: string) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : undefined; };
  const id = basename(folder);
  const out = resolve(import.meta.dirname, `../../out/episodes/${id}`);
  const video = opt("video") ?? `${out}/${id}.mp4`;
  if (!existsSync(video)) throw new Error(`no video at ${video}: render first`);
  const fs = auditMedia(video);
  const sheets = contactSheet(video, `${out}/qa`, +(opt("every") ?? "0.5"));
  writeFileSync(`${out}/qa/media.json`, JSON.stringify(fs, null, 1));
  const md = [`# Media QA — ${id}`, "", "| t (s) | level | code | finding |", "|---|---|---|---|", ...fs.map((f) => `| ${f.t.toFixed(2)} | ${f.level} | ${f.code} | ${f.msg} |`), "", ...sheets.map((s) => `contact sheet: ${s}`)].join("\n");
  writeFileSync(`${out}/qa/media.md`, md + "\n");
  console.log(md);
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) await main();
