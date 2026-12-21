/**
 * Universo TEL — automatic quality audit (V4.2). Runs on the BUILT episode (no pixels: it reads the
 * compiled scenes, the camera and the caption plan), so it is fast enough to run before every render:
 *
 *   npx tsx src/qa/audit.ts episodes/<id> [--only s09,s21] [--stills]
 *
 * Checks (each finding has a scene, an episode time, a code and a short reason):
 *   ACTION_HIDDEN   a beat's actor (sneeze, vanish, appear, react, talk, grab, drop…) is outside the frame
 *   PROP_DRIFT      a held object is far from the hand that holds it (floating / not following)
 *   PROP_FLOATING   a dropped object rests in the air (above the floor, not moving, still visible)
 *   PROP_ON_FACE    a held object (not a mask) covers its holder's face
 *   HAND_ON_FACE    a hand sits on the face for long outside the reactions that mean it (info)
 *   FEET_OFF_FLOOR  a standing actor's feet are off the set's floor line (unless placed on purpose)
 *   BLUR_HEAVY      camera post blur stronger than the readability limit
 *   SHORT_SHOT      two cuts closer than 9 frames (a gag cannot be read)
 *   CAPTION_FACE    a caption covers a face or a held prop
 *   CAPTION_SYNC    a caption starts well before or after the voice
 *   OFFSCREEN_PROP  a held prop the camera was told to look at is out of frame
 *   ACTOR_TINY      (V6) a visible actor is drawn under 9% of the frame height for over a second
 *                   (too far back: the V5 crowd sank behind the curb and read as cut-off heads)
 *   ACTOR_BEHIND_GROUND (V6) the script puts an actor at z <= the ground plane (build lifts it; info)
 *   EMPTY_SHOT      (V6) no actor's head is in frame for 0.8 s or more
 *   STATIC_SHOT     (V6) one shot holds over 4 s with fewer than 2 events in it
 *   CAPTION_SAFE    (V6) a caption leaves the 9:16 safe area (platform UI: top 8%, bottom 16%, sides 5%)
 * Writes out/episodes/<id>/qa/report.json + report.md; `--stills` renders the flagged moments.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { anchorPosition } from "../../engine/core-v41/src/scene/actorPose";
import { actorPlacementState } from "../../engine/core-v41/src/scene/placement";
import { propPlacement, screenPoint } from "../../engine/core-v41/src/scene/props";
import { avoidBoxes, type BuiltScene, buildScene, cast, type Episode, loadEpisode, localTime, SETS } from "../episode/build";
import { captionsFor } from "../episode/captionplan";
import { ZONES } from "../episode/captions";
import { GRIPS } from "../interact/grips";
import type { ObjectKind } from "../objects";

export interface Finding { scene: string; t: number; code: string; level: "error" | "warn" | "info"; msg: string }
type Vec = [number, number];
const W = 1080, H = 1920;
/** Readability limits (output px at 1080 wide). */
export const LIMITS = { blurMotion: 36, blurZoom: 0.05, minShot: 9, drift: 0.2, floatFor: 1.2, feet: 14 };
/** Reactions whose acting puts a hand on the face on purpose. */
/** Clips that bring the hand (and what it holds) to the mouth on purpose. */
const MOUTH_CLIPS = new Set(["drink"]);
const FACE_HANDS = new Set(["desespero", "choro", "vergonha", "susto", "abracoVazio", "disfarce", "olharCamera", "sorrisoSemGraca", "paixao"]);

const inFrame = (p: Vec, m = 40) => p[0] > -m && p[0] < W + m && p[1] > -m && p[1] < H + m;

export async function auditScene(ep: Episode, i: number, b?: BuiltScene): Promise<Finding[]> {
  const sc = ep.scenes[i]!, s = sc.s;
  b ??= await buildScene(ep, i);
  const c = b.compiled as never;
  const out: Finding[] = [];
  const T0 = sc.start, n = b.times.length, fps = ep.fps;
  const add = (f: number, code: string, level: Finding["level"], msg: string) => out.push({ scene: s.id, t: Math.round((T0 + f / fps) * 100) / 100, code, level, msg });
  const { height } = cast();
  const floor = SETS[s.set]!.floor;
  const lt = (r: string | number) => localTime(r, ep, sc.start);
  const head = (id: string, t: number) => screenPoint(c, anchorPosition(c, id, "head", t) as Vec, t) as Vec;
  const opa = (id: string, t: number) => actorPlacementState((b.compiled as any).actors.find((a: any) => a.id === id), t).opacity;
  /** A scene object's opacity from its `props.<id>.opacity` track (last key at or before t). */
  const propOpa = (oid: string, t: number) => {
    const K = ((b.doc as any).tracks?.[`props.${oid}.opacity`] ?? []) as [number, number][];
    let v = 1;
    for (const [kt, kv] of K) if (kt <= t + 1e-6) v = kv;
    return v;
  };
  const zoomAt = (f: number) => b.cam.zoom[Math.min(f, b.cam.zoom.length - 1)] ?? 1;
  const scaleOf = (id: string) => ((b.doc as any).actors.find((a: any) => a.id === id)?.scale ?? 1) as number;

  // ---- beats: the action must be on screen
  const SEEN = new Set(["sneeze", "vanish", "appear", "react", "talk", "grab", "release", "clip", "walk"]);
  for (const bt of s.beats ?? []) {
    if (!bt.actor || !SEEN.has(bt.do)) continue;
    let t: number;
    try { t = lt(bt.at); } catch { continue; }
    if (t < 0 || t >= n / fps) continue;
    const probe = bt.do === "appear" ? [t + 0.15, t + 0.35] : bt.do === "vanish" || bt.do === "sneeze" ? [t - 0.05, t + 0.1] : [t + 0.1, t + 0.4];
    const seen = probe.filter((u) => u < n / fps).some((u) => inFrame(head(bt.actor!, u), 30));
    if (!seen) add(Math.round(t * fps), "ACTION_HIDDEN", bt.do === "react" || bt.do === "clip" || bt.do === "walk" ? "warn" : "error", `${bt.actor} ${bt.do}${(bt as any).name ? ` "${(bt as any).name}"` : ""} happens out of frame`);
  }

  // ---- objects
  const released = new Map<string, number>();
  for (const bt of s.beats ?? []) if ((bt.do === "drop" || bt.do === "release") && ((bt as any).object ?? (bt as any).prop)) { try { released.set((bt as any).object ?? (bt as any).prop, lt(bt.at)); } catch { /* */ } }
  const props = (b.compiled as any).props as { id: string }[];
  for (const [oid, o] of Object.entries(s.objects ?? {})) {
    const cp = props.find((p) => p.id === oid);
    if (!cp) continue;
    const rel = released.get(oid);
    let drift = 0, onFace = 0, floatRun = 0, lastY = NaN, flagged = { d: false, f: false, fl: false };
    // V6: a physics body rests with its CENTRE half its size above the floor (the V5 check flagged
    // every pizza slice lying on the stage as "floating")
    const dp = ((b.doc as any).props ?? []).find((p: any) => p.id === oid);
    const box = dp?.body?.shape?.box as [number, number] | undefined;
    const restLift = box ? (Math.max(box[0], box[1]) / 2) * (dp.scale ?? 1) : 0;
    for (let f = 0; f < n; f += 2) {
      const t = f / fps, pl = propPlacement(c, cp as never, t) as any;
      if (pl.opacity < 0.2) { floatRun = 0; continue; }
      const held = o.heldBy && (rel === undefined || t < rel);
      if (held) {
        const hand = anchorPosition(c, o.heldBy!, o.anchor ?? "hand", t) as Vec;
        // distance from the hand to the object's CONTACT point (a grip can hold an object away from its origin)
        const gp = (GRIPS[o.kind as ObjectKind]?.fit?.[0]?.point as Vec | undefined) ?? GRIPS[o.kind as ObjectKind]?.level?.[0] ?? [0, 0];
        const reachOff = Math.hypot(gp[0], gp[1]) * Math.abs(pl.scale?.[0] ?? 1);
        const d = Math.max(0, Math.hypot(pl.x - hand[0], pl.y - hand[1]) - reachOff) / (height * scaleOf(o.heldBy!));
        if (o.anchor === undefined || o.anchor.startsWith("hand")) {
          if (d > LIMITS.drift) drift++; else drift = 0;
          if (drift >= 4 && !flagged.d) { add(f, "PROP_DRIFT", "error", `${oid} (${o.kind}) is ${Math.round(d * 100)}% of a body height from ${o.heldBy}'s hand`); flagged.d = true; }
        }
        const toMouth = (s.beats ?? []).some((bt) => bt.actor === o.heldBy && bt.do === "clip" && MOUTH_CLIPS.has((bt as any).clip) && Math.abs(lt(bt.at) - t) < 1.2);
        if (o.kind !== "mask" && !toMouth && opa(o.heldBy!, t) > 0.5) {
          const hp = head(o.heldBy!, t), pp = screenPoint(c, [pl.x, pl.y], t) as Vec, r = 0.12 * height * scaleOf(o.heldBy!) * zoomAt(f);
          if (Math.hypot(pp[0] - hp[0], pp[1] - hp[1]) < r) onFace++; else onFace = 0;
          if (onFace >= 6 && !flagged.f) { add(f, "PROP_ON_FACE", "warn", `${oid} (${o.kind}) covers ${o.heldBy}'s face`); flagged.f = true; }
        }
      } else if (rel !== undefined && t > rel + LIMITS.floatFor) {
        const still = Math.abs(pl.y - lastY) < 0.5;
        // a hidden prop (faded out after it fell behind a table, say) cannot be seen floating
        if (still && pl.y < floor - 40 - restLift && propOpa(oid, t) > 0.05) floatRun++; else floatRun = 0;
        if (floatRun >= 6 && !flagged.fl) { add(f, "PROP_FLOATING", "error", `${oid} (${o.kind}) rests in the air at y ${Math.round(pl.y)} (floor ${floor})`); flagged.fl = true; }
      }
      lastY = pl.y;
    }
  }

  // ---- actors: feet on the floor, hands on the face
  for (const [id, a] of Object.entries(s.actors)) {
    const ca = (b.compiled as any).actors.find((x: any) => x.id === id);
    if (!ca) continue;
    let off = 0, face = 0, fl = { o: false, h: false };
    for (let f = 0; f < n; f += 3) {
      const t = f / fps, st = actorPlacementState(ca, t);
      if (st.opacity < 0.2) continue;
      if (a.y === undefined && !a.seated && !a.carriedBy) {
        if (Math.abs(st.y - floor) > LIMITS.feet) off++; else off = 0;
        if (off >= 10 && !fl.o) { add(f, "FEET_OFF_FLOOR", "warn", `${id} stands ${Math.round(floor - st.y)} px off the floor for over a second`); fl.o = true; }
      }
      const hp = head(id, t), r = 0.1 * height * scaleOf(id) * zoomAt(f);
      const reacting = (s.beats ?? []).some((bt) => bt.actor === id && bt.do === "react" && FACE_HANDS.has((bt as any).name) && Math.abs(lt(bt.at) - t) < 2);
      let onF = false;
      for (const an of ["hand", "handB"]) {
        try { const p = screenPoint(c, anchorPosition(c, id, an, t) as Vec, t) as Vec; if (Math.hypot(p[0] - hp[0], p[1] - hp[1]) < r) onF = true; } catch { /* animal */ }
      }
      if (onF && !reacting) face++; else face = 0;
      if (face >= 10 && !fl.h) { add(f, "HAND_ON_FACE", "info", `${id}'s hand crosses the face for over a second outside a face reaction`); fl.h = true; }
    }
  }

  // ---- V6: actors drawn too small, empty shots
  {
    const gz = ((b.doc as any).layers ?? []).find((l: any) => l.id === "ground")?.z;
    for (const [id, a] of Object.entries(s.actors)) if (gz !== undefined && (a as any).z !== undefined && (a as any).z <= gz && !(a as any).behindGround)
      add(0, "ACTOR_BEHIND_GROUND", "info", `${id} scripted at z ${(a as any).z} (ground ${gz}): would be cut off at the waist; build lifts it above the ground`);
    const heads = Object.keys(s.actors);
    let empty = 0, emptyFlag = false;
    const tiny = new Map<string, number>(), tinyFlag = new Set<string>();
    for (let f = 0; f < n; f += 3) {
      const t = f / fps;
      let anyIn = false;
      for (const id of heads) {
        const ca = (b.compiled as any).actors.find((x: any) => x.id === id);
        if (!ca) continue;
        const st = actorPlacementState(ca, t) as any;
        if (st.opacity < 0.2) continue;
        let hp: Vec, fp: Vec;
        try { hp = head(id, t); fp = screenPoint(c, [st.x, st.y] as Vec, t) as Vec; } catch { continue; }
        if (inFrame(hp, 0)) anyIn = true;
        const hgt = fp[1] - hp[1];
        if (inFrame(hp, 0) && hgt > 0 && hgt < 0.09 * H) tiny.set(id, (tiny.get(id) ?? 0) + 1); else tiny.set(id, 0);
        if ((tiny.get(id) ?? 0) >= 10 && !tinyFlag.has(id)) { add(f, "ACTOR_TINY", "warn", `${id} is only ${Math.round((hgt / H) * 100)}% of the frame tall (too far back: reads as a cut-off figure)`); tinyFlag.add(id); }
      }
      empty = anyIn ? 0 : empty + 3;
      if (empty >= Math.round(0.8 * fps) && !emptyFlag && heads.length) { add(f, "EMPTY_SHOT", "warn", `no character in frame for 0.8 s+`); emptyFlag = true; }
    }
    const cs = [0, ...[...b.cam.cuts].filter((x) => x > 0 && x < n).sort((x, y) => x - y), n];
    const evs: number[] = [];
    for (const bt of s.beats ?? []) { try { evs.push(lt(bt.at) * fps); } catch { /* */ } }
    for (let k = 1; k < cs.length; k++) {
      const a = cs[k - 1]!, z = cs[k]!;
      if (z - a > 4 * fps && evs.filter((e) => e >= a && e < z).length < 2) add(a, "STATIC_SHOT", "warn", `a ${((z - a) / fps).toFixed(1)} s shot with fewer than 2 events`);
    }
  }

  // ---- camera: blur and shot length
  let blurRun = 0;
  for (let f = 0; f < n; f++) {
    const p = b.post[f];
    const heavy = !!p && ((p.motion?.length ?? 0) > LIMITS.blurMotion || (p.zoom?.amount ?? 0) > LIMITS.blurZoom);
    blurRun = heavy ? blurRun + 1 : 0;
    if (blurRun === 4) add(f, "BLUR_HEAVY", "warn", `camera blur ${p!.motion ? `motion ${Math.round(p!.motion.length)} px` : ""}${p!.zoom ? ` zoom ${p!.zoom.amount.toFixed(3)}` : ""} for 4+ frames`);
  }
  const cuts = [...b.cam.cuts].sort((x, y) => x - y);
  for (let k = 1; k < cuts.length; k++) if (cuts[k]! - cuts[k - 1]! < LIMITS.minShot) add(cuts[k]!, "SHORT_SHOT", "warn", `shot of ${cuts[k]! - cuts[k - 1]!} frames`);
  return out;
}

/** Caption checks on the whole episode (zones against faces, start against the voice). */
export function auditCaptions(ep: Episode, built: BuiltScene[]): Finding[] {
  const out: Finding[] = [];
  const caps = captionsFor(ep, built);
  const SR = 48000, rms = (a: number, z: number) => { let s = 0, k = 0; for (let i = Math.max(0, Math.floor(a * SR)); i < Math.min(ep.mono.length, z * SR); i += 4) { s += ep.mono[i]! ** 2; k++; } return k ? Math.sqrt(s / k) : 0; };
  let speech = 0; for (let i = 0; i < ep.mono.length; i += 480) speech = Math.max(speech, Math.abs(ep.mono[i]!));
  const thr = speech * 0.06;
  for (const p of caps) {
    const g = p.group, b = built.find((x) => g.start >= x.f0 / ep.fps && g.start < x.f1 / ep.fps);
    if (!b) continue; // a caption past the last scene (a partial preview)
    const pad = p.layout.size * 0.3, cy = ZONES[p.zone] * H;
    const box = { x0: (W - p.layout.width) / 2 - pad, x1: (W + p.layout.width) / 2 + pad, y0: cy - p.layout.height / 2 - pad, y1: cy + p.layout.height / 2 + pad };
    const hits = [0.1, 0.5, 0.9].some((u) => avoidBoxes(b, g.start + (g.end - g.start) * u - b.f0 / ep.fps).some((o) => Math.min(box.x1, o.x1) > Math.max(box.x0, o.x0) && Math.min(box.y1, o.y1) > Math.max(box.y0, o.y0)));
    const text = g.words.map((w) => w.text).join(" ");
    if (box.x0 < 0.05 * W || box.x1 > 0.95 * W || box.y0 < 0.08 * H || box.y1 > 0.84 * H)
      out.push({ scene: b.id, t: Math.round(g.start * 100) / 100, code: "CAPTION_SAFE", level: "warn", msg: `"${text}" leaves the safe area (box y ${Math.round(box.y0)}–${Math.round(box.y1)}, x ${Math.round(box.x0)}–${Math.round(box.x1)})` });
    if (hits) out.push({ scene: b.id, t: Math.round(g.start * 100) / 100, code: "CAPTION_FACE", level: "warn", msg: `"${text}" (${p.zone}) touches a face or a held prop` });
    if (rms(g.start, g.start + 0.25) < thr && rms(g.start - 0.3, g.start) < thr && rms(g.start + 0.25, g.start + 0.55) >= thr)
      out.push({ scene: b.id, t: Math.round(g.start * 100) / 100, code: "CAPTION_SYNC", level: "warn", msg: `"${text}" appears ~0.25 s before the voice` });
  }
  return out;
}

async function main() {
  const args = process.argv.slice(2);
  const folder = resolve(args[0] ?? "");
  const opt = (k: string) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : undefined; };
  const only = opt("only")?.split(",");
  const ep = await loadEpisode(folder);
  const id = ep.script.episode;
  const built: BuiltScene[] = [];
  const findings: Finding[] = [];
  for (let i = 0; i < ep.scenes.length; i++) {
    const b = await buildScene(ep, i);
    built.push(b);
    if (!only || only.includes(ep.scenes[i]!.s.id)) findings.push(...(await auditScene(ep, i, b)));
  }
  if (!only) findings.push(...auditCaptions(ep, built));
  findings.sort((a, b) => a.t - b.t);
  const dir = resolve(import.meta.dirname, `../../out/episodes/${id}/qa`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/report.json`, JSON.stringify(findings, null, 1));
  const byCode = findings.reduce<Record<string, number>>((m, f) => ((m[f.code] = (m[f.code] ?? 0) + 1), m), {});
  const md = [`# QA audit — ${id}`, "", `${findings.length} findings: ${Object.entries(byCode).map(([k, v]) => `${k} ${v}`).join(", ") || "none"}`, "", "| t (s) | scene | level | code | finding |", "|---|---|---|---|---|",
    ...findings.map((f) => `| ${f.t.toFixed(2)} | ${f.scene} | ${f.level} | ${f.code} | ${f.msg} |`)].join("\n");
  writeFileSync(`${dir}/report.md`, md + "\n");
  console.log(md);
  if (args.includes("--stills")) {
    const ts = [...new Set(findings.filter((f) => f.level !== "info").map((f) => f.t))].slice(0, 40);
    if (ts.length) execFileSync("npx", ["tsx", "src/episode/cli.ts", folder, "stills", ts.join(",")], { stdio: "inherit", cwd: resolve(import.meta.dirname, "../..") });
  }
  process.exitCode = findings.some((f) => f.level === "error") ? 2 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) await main();
