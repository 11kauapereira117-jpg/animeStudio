/**
 * Universo TEL — V6 production pipeline: one command from the director's folder to a checked video,
 * every stage timed.
 *
 *   npx tsx src/episode/produce.ts episodes/<id> [--final] [--only s03,s07] [--workers 4]
 *
 * Stages (each one's wall time goes to out/episodes/<id>/qa/timings.json):
 *   gen       run the folder's gen.py (if any) → roteiro.json
 *   check     validate the script against the narration
 *   audit     script-level QA (src/qa/audit.ts): framing, props, actors, captions, shots
 *   preview   360 px draft render into out/episodes/<id>-preview (own frame cache, never touches the
 *             final cache) + media QA + contact sheet: the fast look before any export
 *   final     (--final) 1080 render: only frames whose key changed are drawn (per-scene keys), so
 *             fixing one scene redraws that scene alone; loudness normalised; media QA + contact sheet
 * The reports stay in out/episodes/<id>[-preview]/qa/. Nothing here is "approved" by running: the
 * contact sheets must be looked at.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, resolve } from "node:path";

const args = process.argv.slice(2);
const folder = resolve(args[0] ?? "");
const has = (k: string) => args.includes(`--${k}`);
const opt = (k: string, d: string) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1]! : d; };
const ROOT = resolve(import.meta.dirname, "../..");
const readId = () => JSON.parse(execFileSync("python3", ["-c", `import json;print(json.dumps(json.load(open(${JSON.stringify(folder + "/roteiro.json")}))["episode"]))`], { encoding: "utf8" }));
let id = "";
const times: Record<string, number> = {};
const run = (stage: string, cmd: string, a: string[], cwd = ROOT) => {
  const t = performance.now();
  console.log(`\n== ${stage}`);
  execFileSync(cmd, a, { stdio: "inherit", cwd });
  times[stage] = Math.round((performance.now() - t) / 100) / 10;
  console.log(`== ${stage}: ${times[stage]} s`);
};
const tsx = (file: string, a: string[]) => ["tsx", file, ...a];
const only = opt("only", "") ? ["--only", opt("only", "")] : [];
const workers = ["--workers", opt("workers", "4")];

if (existsSync(`${folder}/gen.py`)) run("gen", "python3", ["gen.py"], folder);
id = readId();
run("check", "npx", tsx("src/episode/cli.ts", [folder, "check"]));
if (!has("skip-audit")) {
  try { run("audit", "npx", tsx("src/qa/audit.ts", [folder, ...only])); } catch { times.audit ??= -1; console.log("audit found errors (see report): continuing to the preview"); }
}
if (!has("skip-preview")) {
  run("preview", "npx", tsx("src/episode/cli.ts", [folder, "render", "--mode", "draft", "--tag", "preview", ...workers, ...only]));
  if (!only.length) run("preview-qa", "npx", tsx("src/qa/media.ts", [folder, "--video", `${ROOT}/out/episodes/${id}-preview/${id}.mp4`, "--every", "0.5"]));
}
if (has("final")) {
  run("final", "npx", tsx("src/episode/cli.ts", [folder, "render", "--mode", "final", ...workers, ...only]));
  if (existsSync(`${ROOT}/out/episodes/${id}/${id}.mp4`)) run("final-qa", "npx", tsx("src/qa/media.ts", [folder]));
}
const dir = `${ROOT}/out/episodes/${id}/qa`;
mkdirSync(dir, { recursive: true });
times.total = Math.round(Object.values(times).filter((x) => x > 0).reduce((a, b) => a + b, 0) * 10) / 10;
writeFileSync(`${dir}/timings.json`, JSON.stringify({ episode: id, folder: basename(folder), at: new Date().toISOString(), seconds: times }, null, 1));
console.log("\n" + Object.entries(times).map(([k, v]) => `${k.padEnd(11)} ${v} s`).join("\n"));
