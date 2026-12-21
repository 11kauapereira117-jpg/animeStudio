/**
 * CameraDirector — the series' camera language as reusable, deterministic components.
 *
 * The camera is written as a list of *moves* on frame numbers. Each move frames a FocusTarget (a
 * character's head, hand, foot bone, a prop, a point, or a mix of them) at a zoom and a screen
 * position, and gets there with a named profile measured on the references (research/EDITING.md):
 *
 *   cut        — instant (a new shot)
 *   punch      — instant scale jump on the same subject (× ≈ 1.16), a "snap cut"
 *   snap       — 4 frames in, 3 % overshoot, 3 frames settle            (SnapZoom)
 *   discovery  — 7 frames in, 2 % overshoot, 4 frames settle            (discovery zoom)
 *   scare      — 3 frames in, 7 % overshoot, 3 frames settle + shake    (scare zoom)
 *   comic      — 5 frames in, 10 % overshoot, a bounce, 5 frames settle (comic zoom)
 *   emotional  — 20 frames slow sine push, no overshoot                (emotional zoom)
 *   object     — 6 frames in, 3 % overshoot, 3 frames settle            (ObjectZoom)
 *   reaction   — 4 frames in, 5 % overshoot, 3 frames settle            (ReactionZoom)
 *   reveal     — 9 frames out (fast start), 2 % under, 4 frames settle  (revelation zoom)
 *   return     — 7 frames back, no overshoot                            (CameraReturn)
 *   whip       — 6 frames, fast in the middle, motion blur              (WhipPan)
 *   track      — follows the target with a lag (critically damped)      (CameraTracking)
 *
 * Interpolation is done between *live* framings (both ends keep following their targets while the
 * camera travels), zoom in log space. On top: CameraShake (decaying, deterministic), a pulse
 * (PunchZoom on impact), handheld drift, and per-frame post blur derived from the camera's own
 * speed on screen (MotionBlur: directional on pans/whips, radial on fast zooms) — never on holds,
 * so it cannot hide the animation.
 *
 * Usage: build the scene without camera, resolve targets on the compiled scene (`resolver`),
 * `director.evaluate(n)` → per-frame camera tracks + post ops, then add the tracks to the scene.
 */
import { actorPlacement, actorPose, anchorPosition, apply, type CompiledScene, propPlacement } from "@anime-studio/core";

export type Vec = [number, number];

/** What the camera looks at. Resolved per frame on the compiled scene (real coordinates). */
export type FocusTarget =
  | { actor: string; anchor?: string; offset?: Vec }
  | { actor: string; bone: string; offset?: Vec }
  | { prop: string; offset?: Vec }
  | { point: Vec }
  | { mix: FocusTarget[]; weights?: number[]; offset?: Vec };

export interface Framing {
  target: FocusTarget;
  /** Zoom: 1 = the whole 1080×1920 scene frame. */
  zoom: number;
  /** Where the target sits on screen (0..1, default centre [0.5, 0.5]). */
  screen?: Vec;
  /** Track: lag in frames of the smoothing (0 = locked on). */
  lag?: number;
  /** Lock the vertical position at this scene y (a level camera while the subject bobs). */
  levelY?: number;
}

export type ZoomKind = "cut" | "punch" | "snap" | "discovery" | "scare" | "comic" | "emotional" | "object" | "reaction" | "reveal" | "return" | "whip" | "track";

export interface Profile {
  /** Frames to reach the target (with the overshoot). */
  frames: number;
  /** Overshoot past the target as a fraction of the move (0.03 = 3 %); negative = falls short. */
  overshoot: number;
  /** Frames to settle from the overshoot. */
  settle: number;
  /** Shape of the approach: "out" (fast start), "inOut", "in". */
  shape: "out" | "inOut" | "in";
  /** Post motion blur strength (0..1) while moving. */
  blur: number;
  /** A bounce: one extra smaller overshoot. */
  bounce?: boolean;
  /** Shake on arrival (scene px, frames). */
  shake?: [number, number];
}

/** Profiles at 30 fps, from the reference measurements (median zoom-in 5 f, ×1.16; 40 % overshoot ≈ 2 %; return 6 f). */
export const PROFILES: Record<ZoomKind, Profile> = {
  cut: { frames: 0, overshoot: 0, settle: 0, shape: "out", blur: 0 },
  punch: { frames: 0, overshoot: 0, settle: 0, shape: "out", blur: 0 },
  snap: { frames: 4, overshoot: 0.03, settle: 3, shape: "out", blur: 0.35 },
  discovery: { frames: 7, overshoot: 0.02, settle: 4, shape: "out", blur: 0.35 },
  scare: { frames: 3, overshoot: 0.07, settle: 3, shape: "out", blur: 0.6, shake: [14, 7] },
  comic: { frames: 5, overshoot: 0.1, settle: 5, shape: "out", blur: 0.45, bounce: true },
  emotional: { frames: 20, overshoot: 0, settle: 0, shape: "inOut", blur: 0 },
  object: { frames: 6, overshoot: 0.03, settle: 3, shape: "out", blur: 0.45 },
  reaction: { frames: 4, overshoot: 0.05, settle: 3, shape: "out", blur: 0.5 },
  reveal: { frames: 9, overshoot: -0.02, settle: 4, shape: "out", blur: 0.5 },
  return: { frames: 7, overshoot: 0, settle: 0, shape: "out", blur: 0.4 },
  whip: { frames: 6, overshoot: 0.015, settle: 3, shape: "inOut", blur: 0.55 },
  track: { frames: 0, overshoot: 0, settle: 0, shape: "out", blur: 0 },
};

export interface Move {
  /** First frame of the move. */
  at: number;
  kind: ZoomKind;
  to: Framing;
  /** Override profile values. */
  profile?: Partial<Profile>;
}

/** Post-processing of one frame, in output pixels (see post.ts). */
export interface PostOp {
  /** Directional blur: length in output px and angle in degrees. */
  motion?: { length: number; angle: number };
  /** Radial (zoom) blur: strength (fraction of the radius) and centre in 0..1 screen coordinates. */
  zoom?: { amount: number; centre: Vec };
}

export interface CameraOut {
  x: number[];
  y: number[];
  zoom: number[];
  rotation: number[];
  post: (PostOp | null)[];
  /** The move active at each frame (for QA: cuts vs continuous moves). */
  kind: ZoomKind[];
  /** Frames that start a new shot (cuts and punches). */
  cuts: number[];
}

const clamp01 = (u: number) => (u < 0 ? 0 : u > 1 ? 1 : u);
const shapeFn = (s: Profile["shape"], u: number) =>
  s === "out" ? 1 - (1 - u) ** 3 : s === "in" ? u ** 3 : 0.5 - 0.5 * Math.cos(Math.PI * u);

/** The move's progress at k frames after its start: 0 → 1 (+ overshoot) → 1. */
export function progress(p: Profile, k: number): number {
  if (p.frames <= 0) return 1;
  if (k <= 0) return 0;
  if (k < p.frames) return shapeFn(p.shape, k / p.frames) * (1 + p.overshoot);
  const s = k - p.frames;
  if (p.settle <= 0 || s >= p.settle) return 1;
  const u = s / p.settle;
  if (p.bounce) return 1 + p.overshoot * Math.cos(Math.PI * 1.5 * u) * (1 - u);
  return 1 + p.overshoot * (0.5 + 0.5 * Math.cos(Math.PI * u));
}

/** Resolves FocusTargets on a compiled scene (frame → scene point). */
export function resolver(c: CompiledScene, fps = 30) {
  const actor = (id: string) => {
    const a = c.actors.find((x) => x.id === id);
    if (!a) throw new Error(`camera: no actor ${id}`);
    return a;
  };
  const prop = (id: string) => {
    const p = c.props.find((x) => x.id === id);
    if (!p) throw new Error(`camera: no prop ${id}`);
    return p;
  };
  const at = (tg: FocusTarget, f: number): Vec => {
    const t = f / fps;
    const off = ("offset" in tg && tg.offset) || [0, 0];
    let p: Vec;
    if ("point" in tg) p = tg.point;
    else if ("mix" in tg) {
      const w = tg.weights ?? tg.mix.map(() => 1 / tg.mix.length);
      p = tg.mix.reduce<Vec>((s, m, i) => { const q = at(m, f); return [s[0] + q[0] * w[i]!, s[1] + q[1] * w[i]!]; }, [0, 0]);
    } else if ("prop" in tg) {
      const q = propPlacement(c, prop(tg.prop), t);
      p = [q.x, q.y];
    } else if ("bone" in tg) {
      const a = actor(tg.actor), pose = actorPose(c, a, t);
      const i = a.rig.bones.findIndex((b) => b.id === tg.bone);
      p = apply(actorPlacement(a, t), apply(pose.world[i]!, [0, 0])) as Vec;
    } else p = anchorPosition(c, tg.actor, tg.anchor ?? "head", t) as Vec;
    return [p[0] + off[0], p[1] + off[1]];
  };
  return at;
}

/** Deterministic decaying shake: offsets per frame k since its start. */
export function shakeAt(amp: number, frames: number, k: number, seed = 1): Vec {
  if (k < 0 || k >= frames) return [0, 0];
  const d = (1 - k / frames) ** 1.5;
  const h = (n: number) => Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453 % 1;
  return [amp * d * Math.sin(k * 2.4 + seed) * (0.7 + 0.3 * h(k)), amp * 0.7 * d * Math.cos(k * 3.1 + seed * 2) * (0.7 + 0.3 * h(k + 7))];
}

export class CameraDirector {
  private moves: Move[] = [];
  private shakes: { at: number; amp: number; frames: number; seed: number }[] = [];
  private pulses: { at: number; amount: number; frames: number }[] = [];
  private tilts: { at: number; deg: number; frames: number }[] = [];
  constructor(private W = 1080, private H = 1920) {}

  /** A new shot (instant). */
  cut(at: number, to: Framing) { return this.move(at, "cut", to); }
  /** Any profiled move (SnapZoom, ReactionZoom, ObjectZoom, WhipPan, CameraReturn, …). */
  move(at: number, kind: ZoomKind, to: Framing, profile?: Partial<Profile>) {
    this.moves.push({ at, kind, to, profile });
    this.moves.sort((a, b) => a.at - b.at);
    return this;
  }
  /** CameraTracking: follow the target from `at` with a lag (frames). */
  track(at: number, to: Framing) { return this.move(at, "track", { lag: 4, ...to }); }
  /** CameraShake: a decaying shake of `amp` scene px over `frames`. */
  shake(at: number, amp: number, frames: number, seed = at) { this.shakes.push({ at, amp, frames, seed }); return this; }
  /** PunchZoom pulse: zoom × (1 + amount) at `at`, back over `frames` (an impact's camera pulse). */
  pulse(at: number, amount: number, frames = 6) { this.pulses.push({ at, amount, frames }); return this; }
  /** A small dutch tilt (degrees) eased in over `frames` and held until the next tilt. */
  tilt(at: number, deg: number, frames = 6) { this.tilts.push({ at, deg, frames }); this.tilts.sort((a, b) => a.at - b.at); return this; }

  /** Per-frame camera for frames 0..n-1. */
  evaluate(n: number, at: (t: FocusTarget, f: number) => Vec): CameraOut {
    const out: CameraOut = { x: [], y: [], zoom: [], rotation: [], post: [], kind: [], cuts: [] };
    const smooth = new Map<Move, Vec>(); // tracking state per move
    const framingAt = (m: Move, f: number): { c: Vec; z: number } => {
      let p = at(m.to.target, f);
      if (m.to.lag && m.to.lag > 0) {
        // Critically damped follow, baked forward from the move's start (deterministic).
        let s = smooth.get(m);
        if (!s) s = at(m.to.target, Math.max(0, m.at));
        const a = 1 - Math.exp(-1 / m.to.lag);
        s = [s[0] + (p[0] - s[0]) * a, s[1] + (p[1] - s[1]) * a];
        smooth.set(m, s);
        p = s;
      }
      const sc = m.to.screen ?? [0.5, 0.5], z = m.to.zoom;
      const c: Vec = [p[0] - (sc[0] - 0.5) * (this.W / z), (m.to.levelY ?? p[1]) - (sc[1] - 0.5) * (this.H / z)];
      return { c, z };
    };
    const moves = this.moves;
    if (!moves.length || moves[0]!.at > 0) throw new Error("camera: the first move must be a cut at frame 0");
    for (let f = 0; f < n; f++) {
      let i = moves.length - 1;
      while (i > 0 && moves[i]!.at > f) i--;
      const m = moves[i]!;
      const p = { ...PROFILES[m.kind], ...m.profile };
      const dst = framingAt(m, f);
      let c = dst.c, z = dst.z;
      if (i > 0 && p.frames > 0) {
        const k = f - m.at, u = progress(p, k);
        if (k < p.frames + p.settle) {
          // From where the previous move is now (still following its target).
          const prev = moves[i - 1]!, src = framingAt(prev, f);
          c = [src.c[0] + (dst.c[0] - src.c[0]) * u, src.c[1] + (dst.c[1] - src.c[1]) * u];
          z = Math.exp(Math.log(src.z) + (Math.log(dst.z) - Math.log(src.z)) * u);
        } else {
          framingAt(moves[i - 1]!, f); // keep its tracking state warm
        }
      } else if (i > 0) framingAt(moves[i - 1]!, f);
      if (m.kind === "punch" && f === m.at) out.cuts.push(f);
      if (m.kind === "cut" && f === m.at) out.cuts.push(f);
      if (p.shake && f === m.at + p.frames) this.shakes.push({ at: f, amp: p.shake[0], frames: p.shake[1], seed: f });
      // Shakes and pulses
      let sx = 0, sy = 0, zp = 1, rot = 0;
      for (const s of this.shakes) { const o = shakeAt(s.amp, s.frames, f - s.at, s.seed); sx += o[0]; sy += o[1]; }
      for (const q of this.pulses) {
        const k = f - q.at;
        if (k >= 0 && k < q.frames) zp *= 1 + q.amount * (k === 0 ? 1 : (1 - k / q.frames) ** 2);
      }
      for (const tl of this.tilts) {
        if (f < tl.at) break;
        const prevDeg = rot;
        rot = prevDeg + (tl.deg - prevDeg) * clamp01((f - tl.at) / Math.max(1, tl.frames));
      }
      out.x.push(c[0] + sx / z);
      out.y.push(c[1] + sy / z);
      out.zoom.push(z * zp);
      out.rotation.push(rot);
      out.kind.push(m.kind);
    }
    // MotionBlur from the camera's own motion on screen (output px at 720 wide), only while a move
    // with a blur strength runs, never across cuts.
    const scale = 720 / this.W;
    for (let f = 0; f < n; f++) {
      let i = moves.length - 1;
      while (i > 0 && moves[i]!.at > f) i--;
      const m = moves[i]!, p = { ...PROFILES[m.kind], ...m.profile };
      if (f === 0 || out.cuts.includes(f) || p.blur <= 0 || f > m.at + p.frames + 1) { out.post.push(null); continue; }
      const z = out.zoom[f]!, zp = out.zoom[f - 1]!;
      // Screen motion of the scene point at the frame centre.
      const dx = (out.x[f - 1]! - out.x[f]!) * z * scale, dy = (out.y[f - 1]! - out.y[f]!) * z * scale;
      const len = Math.hypot(dx, dy) * p.blur * 0.6;
      const dz = Math.abs(Math.log(z / zp)) * p.blur;
      const op: PostOp = {};
      if (len > 2) op.motion = { length: Math.min(36, len), angle: (Math.atan2(dy, dx) * 180) / Math.PI };
      if (dz > 0.015) op.zoom = { amount: Math.min(0.12, dz * 0.8), centre: m.to.screen ?? [0.5, 0.5] };
      out.post.push(op.motion || op.zoom ? op : null);
    }
    return out;
  }
}

/** Camera tracks (scene `tracks` keys) from an evaluated camera. */
/** Depth-of-field settings for one shot: `wide` px at zoom ≤ 1.2, rising to `max` px at zoom 2.6. */
export interface DofSpec { wide: number; max: number }
export const DOF_DEFAULT: DofSpec = { wide: 1.6, max: 6 };
/** Normalises a scene's `dof` field: true → default, a number → `max` (wide scales with it), an object → as given, false/undefined → off. */
export function dofSpec(v: unknown): DofSpec | null {
  if (v === true) return DOF_DEFAULT;
  if (typeof v === "number") return v > 0 ? { wide: DOF_DEFAULT.wide * (v / DOF_DEFAULT.max), max: v } : null;
  if (v && typeof v === "object") return { ...DOF_DEFAULT, ...(v as Partial<DofSpec>) };
  return null;
}
/** Set-layer blur (px) at a camera zoom for a shot's DOF spec. */
export function dofBlur(z: number, d: DofSpec | null): number {
  if (!d) return 0;
  const k = Math.max(0, Math.min(1, (z - 1.2) / 1.4));
  return Math.round((d.wide + (d.max - d.wide) * k) * 100) / 100;
}
export function cameraTracks(cam: CameraOut, fps = 30, dof: boolean | DofSpec | null = false): Record<string, [number, number, string][]> {
  const t = (f: number) => Math.round((f / fps) * 10000) / 10000;
  const r = (v: number) => Math.round(v * 100) / 100;
  const keys = (a: number[]) => a.map((v, f) => [t(f), r(v), "linear"] as [number, number, string]);
  // EP03 (Vitinho): on close shots the set behind goes soft (depth of field on the set layers,
  // parallax ≠ 1); wide shots stay sharp. Up to 6 px from zoom 1.8 to 2.6.
  // only in scenes that ask for it (`dof: true`, e.g. the cold open): resvg blurs the whole (very
  // wide) set layer and those frames render ~5× slower
  // Pacote 1: `dof` may be a DofSpec (per-shot intensity; wide shots get a light blur too).
  const blur = cam.zoom.map((z) => (dof && typeof dof === "object" ? dofBlur(z, dof) : dof ? Math.max(0, Math.min(6, (z - 1.8) * 7.5)) : 0));
  return { "camera.x": keys(cam.x), "camera.y": keys(cam.y), "camera.zoom": keys(cam.zoom.map((z) => Math.round(z * 10000) / 10000)), "camera.rotation": keys(cam.rotation),
    "camera.blur": keys(blur), "camera.focus": [[0, 1, "linear"]], "camera.focusRange": [[0, 0.15, "linear"]] };
}
