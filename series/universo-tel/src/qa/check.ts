/**
 * Universo TEL — ZERO BUG safety net. Run before any render; exits 1 when an error is found.
 *
 *   npx tsx src/qa/check.ts episodes/<id> [--only s01,s02]
 *   npx tsx src/qa/check.ts --relock          (rewrite library/lock.json after the director approves)
 *
 * Adds to the audit (src/qa/audit.ts: CAPTION_FACE, PROP_DRIFT, STATIC_SHOT, …):
 *   FACE_UNSAFE      a face leaves the 9:16 safe area (top 8%, bottom 16%, sides 5%)
 *   EDGE_CUT         a character's head/shoulders cross the frame edge
 *   EYES_HIDDEN      a view that does not show both eyes (side, profile, away, back…)
 *   PROP_NO_ANCHOR   an object is held in a hand without a grip (not tested)
 *   SAME_SHOT        two shots in a row with the same set, framing and zoom
 *   POSE_UNAPPROVED  a library character uses a clip that is not on its approved pose sheet
 *   LIBRARY_CHANGED  an approved library file differs from library/lock.json
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { anchorPosition } from "../../engine/core-v41/src/scene/actorPose";
import { actorPlacementState } from "../../engine/core-v41/src/scene/placement";
import { screenPoint } from "../../engine/core-v41/src/scene/props";
import { buildScene, cast, loadEpisode, type BuiltScene } from "../episode/build";
import { auditCaptions, auditScene, type Finding } from "./audit";
import { GRIPS } from "../interact/grips";

const ROOT = resolve(import.meta.dirname, "../..");
const LIB = join(ROOT, "library"), LOCK = join(LIB, "lock.json");
const W = 1080, H = 1920, SAFE = { x0: W * 0.05, x1: W * 0.95, y0: H * 0.08, y1: H * 0.84 };
const ONE_EYE = /^(side|profile|away|back|q112|q158)/;

function libFiles(dir = LIB, out: string[] = []): string[] {
  for (const f of readdirSync(dir).sort()) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) libFiles(p, out); else if (p !== LOCK) out.push(p);
  }
  return out;
}
const hashes = () => Object.fromEntries(libFiles().map((p) => [p.slice(LIB.length + 1), createHash("sha256").update(readFileSync(p)).digest("hex")]));

export function checkLibrary(): Finding[] {
  let lock: Record<string, string>;
  try { lock = JSON.parse(readFileSync(LOCK, "utf8")); } catch { return [{ scene: "library", t: 0, code: "LIBRARY_CHANGED", level: "error", msg: "no library/lock.json (run --relock once approved)" }]; }
  const now = hashes(), out: Finding[] = [];
  for (const [f, h] of Object.entries(lock)) if (now[f] !== h) out.push({ scene: "library", t: 0, code: "LIBRARY_CHANGED", level: "error", msg: now[f] ? `${f} changed` : `${f} removed` });
  return out;
}

export function checkScene(ep: any, i: number, b: BuiltScene, prev: any): Finding[] {
  const sc = ep.scenes[i], s = sc.s, out: Finding[] = [], c = b.compiled as any, fps = ep.fps;
  const add = (t: number, code: string, msg: string, level: Finding["level"] = "error") => out.push({ scene: s.id, t: Math.round((sc.start + t) * 100) / 100, code, level, msg });
  const poses = JSON.parse(readFileSync(join(LIB, "poses.json"), "utf8"));
  const { height } = cast();
  const seen = new Set<string>();
  const once = (k: string, f: () => void) => { if (!seen.has(k)) { seen.add(k); f(); } };
  for (const [id, a] of Object.entries<any>(s.actors ?? {})) {
    if (a.cam === false) continue;
    const ch = a.character ?? id;
    if (ONE_EYE.test(a.view ?? "")) add(0, "EYES_HIDDEN", `${id}: view "${a.view}" does not show both eyes`);
    for (const bt of s.beats ?? []) if (bt.actor === id && bt.do === "clip" && ch in poses && ![...poses._always, ...poses[ch]].includes(bt.clip)) once(`pose${id}${bt.clip}`, () => add(0, "POSE_UNAPPROVED", `${ch}: clip "${bt.clip}" is not on its approved pose sheet`));
    const scale = ((b.doc as any).actors.find((x: any) => x.id === id)?.scale ?? 1) as number;
    for (let f = 0; f < b.times.length; f += Math.max(1, Math.round(fps / 4))) {
      const t = f / fps, z = b.cam.zoom[f] ?? 1;
      const st = actorPlacementState(c.actors.find((x: any) => x.id === id), t);
      if (st.opacity < 0.05) continue;
      const [x, y] = screenPoint(c, anchorPosition(c, id, "head", t), t) as [number, number];
      const r = 0.16 * scale * height * z;
      if (x + r < 0 || x - r > W || y + r < 0 || y - r > H) continue; // off screen: the audit's EMPTY/ACTION checks cover it
      if (x - r * 0.8 < SAFE.x0 || x + r * 0.8 > SAFE.x1 || y - r < SAFE.y0 || y + r > SAFE.y1) once(`safe${id}`, () => add(t, "FACE_UNSAFE", `${id}: face outside the 9:16 safe area`));
      if (x - r * 1.3 < 0 || x + r * 1.3 > W || y - r * 1.3 < 0) once(`edge${id}`, () => add(t, "EDGE_CUT", `${id}: head/shoulders cut by the frame edge`));
    }
  }
  for (const [oid, o] of Object.entries<any>(s.objects ?? {})) if ((o.holder ?? o.heldBy) && !(o.kind in GRIPS)) add(0, "PROP_NO_ANCHOR", `${oid} (${o.kind}) held without a tested grip`);
  if (prev && prev.set === s.set) {
    const cut = (x: any) => (x.camera ?? []).find((m: any) => m.move === "cut") ?? {};
    const a = cut(prev), bb = cut(s), ta = a.target, tb = bb.target;
    if (Array.isArray(ta) && Array.isArray(tb) && Math.hypot(ta[0] - tb[0], ta[1] - tb[1]) < 80 && Math.abs((a.zoom ?? 1) - (bb.zoom ?? 1)) < 0.25) add(0, "SAME_SHOT", `same set, framing and zoom as ${prev.id}`);
  }
  return out;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--relock")) { writeFileSync(LOCK, JSON.stringify(hashes(), null, 1) + "\n"); console.log(`locked ${Object.keys(hashes()).length} files`); return; }
  const dir = resolve(args[0]!), oi = args.indexOf("--only"), only = oi >= 0 ? args[oi + 1]!.split(",") : null;
  const ep = await loadEpisode(dir);
  const f: Finding[] = checkLibrary(), built: BuiltScene[] = [];
  for (let i = 0; i < ep.scenes.length; i++) {
    const s = ep.scenes[i]!.s;
    if (only && !only.includes(s.id)) continue;
    const b = await buildScene(ep, i); built.push(b);
    f.push(...(await auditScene(ep, i, b)).filter((x) => x.level === "error" || ["STATIC_SHOT", "CAPTION_FACE", "CAPTION_SAFE", "PROP_DRIFT"].includes(x.code)));
    f.push(...checkScene(ep, i, b, i > 0 ? ep.scenes[i - 1]!.s : null));
  }
  if (!only) f.push(...auditCaptions(ep, built).filter((x) => x.code.startsWith("CAPTION_")));
  else for (const x of auditCaptions(ep, built)) if (x.code.startsWith("CAPTION_") && only.includes(x.scene)) f.push(x);
  for (const x of f) if (["CAPTION_FACE", "CAPTION_SAFE", "STATIC_SHOT", "PROP_DRIFT"].includes(x.code)) x.level = "error"; // ZERO BUG: these block a render
  const qa = join(ROOT, "out/episodes", ep.id ?? dir.split("/").pop()!, "qa"); mkdirSync(qa, { recursive: true });
  writeFileSync(join(qa, "check.json"), JSON.stringify(f, null, 1));
  for (const x of f) console.log(`${x.level.padEnd(5)} ${x.scene} ${x.t.toFixed(2).padStart(6)}s ${x.code.padEnd(16)} ${x.msg}`);
  const errs = f.filter((x) => x.level === "error").length;
  console.log(`${errs} error(s), ${f.length - errs} other`);
  process.exitCode = errs ? 1 : 0;
}
if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) await main();
