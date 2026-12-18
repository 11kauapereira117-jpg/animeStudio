/**
 * Clip authoring for directed acting: a clip is written as key poses in FRAMES (30 fps) — body,
 * head and hip channels as plain keys, the hands as targets in the character's 3D body space solved
 * to arm angles with the engine's own two-bone 3D reach (`reach3d`). Nothing here replaces the
 * engine: the result is an ordinary clip (`{ duration, tracks }`) the scene plays like any other.
 *
 * Timing vocabulary (see ANIMATION_GUIDE.md): `hold(n)` keeps a pose n frames, a key's `ease` is the
 * curve ARRIVING at it (`easeOut` = a snap into the pose, `easeIn` = an anticipation leaving slowly,
 * `backOut` = an overshoot), and `delay` offsets a body part a few frames behind the one that leads
 * (overlapping action: hips → torso → head → arms).
 */
import { type Ease, reach3d, rig3dPose, sampleTrack, normalizeTrack } from "@anime-studio/core";
import { HAND_POSES, type HandName, type V3 } from "./hands";

export const FPS = 30;
/** Seconds of n frames. */
export const fr = (n: number) => Math.round((n / FPS) * 10000) / 10000;

export type Key = [number, unknown, Ease?];
type Doc = Record<string, any>;

/** Where a hand target lives: the body at rest (`world`), or carried by the torso's lean / the head's nod. */
export type On = "world" | "body" | "head";

export interface HandKey {
  /** Frame of the key. */
  f: number;
  /**
   * A pose of the hand library, or a body-space point. `null`: the arm hanging at rest. In `at`, `dx`
   * and `pole` x is OUTWARD (away from the body's middle on that arm's side; negative crosses over).
   */
  pose?: HandName | null;
  at?: V3;
  /** Added to the pose's point (body space: x to the character's left, y down, z forward). */
  dx?: V3;
  on?: On;
  ease?: Ease;
  /** The hand drawing (defaults to the pose's). */
  hand?: "open" | "fist" | "point" | "grip";
  /** Elbow direction (defaults to the pose's). */
  pole?: V3;
}

export interface ActSpec {
  /** Length in frames. */
  frames: number;
  loop?: boolean;
  /** Plain channel keys in frames: `"bones.body.rotation": [[0, 0], [6, 12, "easeOut"]]`. */
  keys?: Record<string, [number, unknown, Ease?][]>;
  /** Hand keys of the near (`F`) and far (`B`) arm. */
  F?: HandKey[];
  B?: HandKey[];
}

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mv = (m: number[], v: V3): V3 => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const r2 = (n: number) => Math.round(n * 100) / 100;

/** A hand target as placed for a pose of the body (lean, nod) — `on` says what carries it. */
function carried(doc: Doc, p: V3, on: On, values: Record<string, Record<string, number>>, hipsY: number): V3 {
  if (on === "world") return p;
  const rest = rig3dPose(doc as never, {});
  const pose = rig3dPose(doc as never, values);
  const bone = on === "head" ? "head" : "body";
  const q = add(pose[bone].from, mv(pose[bone].rot, sub(p, rest[bone].from)));
  return [q[0], q[1] + hipsY, q[2]];
}

/** Builds the clip of an acting spec for one rig. */
export function authorClip(doc: Doc, spec: ActSpec): { duration: number; loop?: boolean; tracks: Record<string, Key[]> } {
  const tracks: Record<string, Key[]> = {};
  for (const [k, keys] of Object.entries(spec.keys ?? {})) tracks[k] = keys.map(([f, v, e]) => (e ? [fr(f), v, e] : [fr(f), v]));
  const duration = fr(spec.frames);
  // The body's own lean and nod at a frame (its tracks), for solving the arms in that pose.
  const own = Object.entries(tracks).flatMap(([k, keys]) => {
    const m = /^bones\.([^.]+)\.(rotation|turn|spread)$/.exec(k);
    return m && doc.rig3d.bones[m[1]] && !/^arm/.test(m[1]) ? [{ bone: m[1], ch: m[2], track: normalizeTrack(keys as never) }] : [];
  });
  const hipsTrack = tracks["bones.hips.y"] ? normalizeTrack(tracks["bones.hips.y"] as never) : null;
  const poseAt = (f: number) => {
    const v: Record<string, Record<string, number>> = {};
    for (const { bone, ch, track } of own) {
      const x = sampleTrack(track, fr(f));
      if (typeof x === "number") (v[bone] ??= {})[ch] = x;
    }
    return v;
  };
  for (const side of ["F", "B"] as const) {
    const keys = spec[side];
    if (!keys?.length) continue;
    const sd = side === "F" ? -1 : 1;
    const upper = `arm${side}1`, lower = `arm${side}2`;
    const ch: Record<string, Key[]> = {};
    const last: Record<string, number> = {};
    const hands: Key[] = [];
    let guess: Record<string, Record<string, number>> | undefined;
    for (const k of keys) {
      const values = poseAt(k.f);
      const hipsY = hipsTrack ? Number(sampleTrack(hipsTrack, fr(k.f)) ?? 0) : 0;
      let solved: Record<string, Record<string, number>>;
      if (k.pose === null && !k.at) {
        solved = { [upper]: { rotation: 0, spread: 0, turn: 0 }, [lower]: { rotation: 0, turn: 0, spread: 0 } };
      } else {
        const lib = k.pose ? HAND_POSES[k.pose](doc, sd) : undefined;
        const base = k.at ? ([sd * k.at[0], k.at[1], k.at[2]] as V3) : lib!.at;
        const d = k.dx ? ([sd * k.dx[0], k.dx[1], k.dx[2]] as V3) : ([0, 0, 0] as V3);
        const on = k.on ?? lib?.on ?? "body";
        const target = carried(doc, add(base, d), on, values, hipsY);
        const pole = k.pole ? ([sd * k.pole[0], k.pole[1], k.pole[2]] as V3) : lib?.pole ?? ([sd * 0.5, 1, -0.5] as V3);
        solved = reach3d(doc as never, upper, lower, target, values, pole, guess) as Record<string, Record<string, number>>;
        guess = solved;
      }
      for (const [b, vals] of Object.entries(solved)) for (const [c, x0] of Object.entries(vals)) {
        const key = `bones.${b}.${c}`;
        // The short way round from the previous key.
        const x = last[key] === undefined ? x0 : x0 + 360 * Math.round((last[key] - x0) / 360);
        last[key] = x;
        (ch[key] ??= []).push(k.ease ? [fr(k.f), r2(x), k.ease] : [fr(k.f), r2(x)]);
      }
      const hand = k.hand ?? (k.pose ? HAND_POSES[k.pose](doc, sd).hand : "open");
      if (!hands.length || hands[hands.length - 1][1] !== hand) hands.push([fr(k.f), hand]);
    }
    Object.assign(tracks, ch);
    tracks[`parts.hand${side}.variant`] = hands;
  }
  return { duration, ...(spec.loop ? { loop: true } : {}), tracks };
}

/**
 * Keys holding each pose `hold` frames after it is reached: `poses` are [frame reached, value, ease];
 * the hold key repeats the value so the next move starts from a still pose (a held drawing, not a drift).
 */
export function holds(poses: [number, unknown, Ease?][], hold: number): [number, unknown, Ease?][] {
  const out: [number, unknown, Ease?][] = [];
  poses.forEach(([f, v, e], i) => {
    out.push(e ? [f, v, e] : [f, v]);
    const next = poses[i + 1]?.[0] ?? Infinity;
    if (f + hold < next) out.push([f + hold, v, "linear"]);
  });
  return out;
}

/** Offsets a key list by `d` frames (overlap: a part following the one that leads). */
export const delay = (keys: [number, unknown, Ease?][], d: number): [number, unknown, Ease?][] => keys.map(([f, v, e]) => (e ? [f + d, v, e] : [f + d, v]));
