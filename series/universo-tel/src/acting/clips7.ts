/**
 * V4 acting (MOTOR_UPGRADE_V4 §2.2): action poses with anticipation -> action -> overshoot -> settle,
 * playable by every cast member (key poses, author.ts), and an idle where nobody's arms hang dead.
 *
 *   life3_N     idle: breathing (chest + shoulders), a weight shift, a head drift, and both arms
 *               alive (elbows a little bent, hands drifting at different rhythms)
 *   push        a two-handed shove: lean back (anticipation), lunge, arms locked out, overshoot, settle
 *   throwSplash throwing water from the near hand: wind-up behind, the swing through, the follow-through
 *   recoil      taking a hit (water in the face): head snaps back, torso leans away, hands up in guard,
 *               then shaking it off (play with a short walk back for the step)
 *   fallBack    knocked down: a stagger back, the fall (gravity ease), the sit on the floor, arms out
 *   trip        a stumble forward: the toe catches, the torso pitches, arms windmill, recover
 *   scareJump   the fright take: a crouch, the jump straight up with arms flung open, the landing squash
 */
import type { ActSpec } from "./author";
import { bodyMeasures } from "./hands";

type Doc = Record<string, any>;
const sine = (amp: number, per: number, F: number, ph = 0, n = 9) =>
  Array.from({ length: n }, (_, i) => { const f = (i * F) / (n - 1); return [f, Math.round(amp * Math.sin((2 * Math.PI * (f + ph)) / per) * 100) / 100, "easeInOut"] as [number, number, string]; });

export function life3(doc: Doc, variant: number): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  const v = variant % 4, F = 120, ph = [0, 30, 60, 90][v]!;
  // hands drift on their own slow loops (different periods): never a straight hanging arm
  const drift = (side: number, per: number, p: number) => Array.from({ length: 5 }, (_, i) => {
    const f = (i * F) / 4, a = Math.sin((2 * Math.PI * (f + p)) / per);
    return { f, pose: "relaxed", dx: [side * T * (0.05 + 0.025 * a), -T * (0.07 + 0.03 * a), T * (0.08 + 0.04 * a)], ease: "easeInOut" };
  });
  return {
    frames: F, loop: true,
    keys: {
      "bones.head.rotation": sine(4.5, 120, F, ph) as never,
      "bones.body.rotation": sine(2.2, 120, F, ph + 40) as never,
      "bones.hips.y": sine(3.4, 60, F, ph) as never,
    },
    F: drift(1, 120, ph) as never,
    B: drift(-1, 60, ph + 20) as never,
  };
}

export function push(doc: Doc): ActSpec {
  const { sx, shy, T, reach } = bodyMeasures(doc) as any;
  const out = (s: number): [number, number, number] => [s * sx * 0.35, shy + T * 0.25, reach * 1.0];
  const chest = (s: number): [number, number, number] => [s * sx * 0.4, shy + T * 0.3, reach * 0.35];
  return {
    frames: 30,
    keys: {
      "bones.body.rotation": [[0, 0], [6, -9, "easeOut"], [10, 18, "easeIn"], [13, 14, "easeOut"], [30, 4, "easeInOut"]],
      "bones.head.rotation": [[0, 0], [6, 5], [10, -10, "easeIn"], [13, -6], [30, -2]],
      "bones.hips.y": [[0, 0], [6, T * 0.06, "easeOut"], [10, T * 0.03], [30, 0, "easeInOut"]],
    },
    F: [{ f: 0, pose: "relaxed" }, { f: 6, at: chest(-1), on: "body", hand: "open", pole: [0.4, 1, -0.3], ease: "easeOut" }, { f: 10, at: out(-1), on: "body", hand: "open", pole: [0.3, 1, 0], ease: "easeIn" }, { f: 18, at: out(-1), on: "body", hand: "open", pole: [0.3, 1, 0] }, { f: 30, pose: "relaxed", ease: "easeInOut" }],
    B: [{ f: 0, pose: "relaxed" }, { f: 6, at: chest(1), on: "body", hand: "open", pole: [0.4, 1, -0.3], ease: "easeOut" }, { f: 10, at: out(1), on: "body", hand: "open", pole: [0.3, 1, 0], ease: "easeIn" }, { f: 18, at: out(1), on: "body", hand: "open", pole: [0.3, 1, 0] }, { f: 30, pose: "relaxed", ease: "easeInOut" }],
  };
}

export function throwSplash(doc: Doc): ActSpec {
  const { sx, shy, T, reach } = bodyMeasures(doc) as any;
  const back: [number, number, number] = [-sx * 0.6, shy + T * 0.15, -reach * 0.5];
  const fwd: [number, number, number] = [-sx * 0.1, shy + T * 0.05, reach * 1.0];
  return {
    frames: 26,
    keys: {
      "bones.body.rotation": [[0, 0], [7, -12, "easeOut"], [11, 16, "easeIn"], [14, 12, "easeOut"], [26, 3, "easeInOut"]],
      "bones.head.rotation": [[0, 0], [7, 4], [11, -8], [26, -2]],
      "bones.hips.y": [[0, 0], [7, T * 0.05], [12, T * 0.03], [26, 0]],
    },
    F: [{ f: 0, pose: "cup" }, { f: 7, at: back, on: "body", hand: "grip", pole: [0.5, 1, -0.5], ease: "easeOut" }, { f: 11, at: fwd, on: "body", hand: "grip", pole: [0.2, 1, 0.2], ease: "easeIn" }, { f: 16, at: fwd, on: "body", hand: "grip", pole: [0.2, 1, 0.2] }, { f: 26, pose: "cup", ease: "easeInOut" }],
    B: [{ f: 0, pose: "relaxed" }, { f: 7, pose: "open", dx: [T * 0.15, -T * 0.1, T * 0.2], ease: "easeOut" }, { f: 12, pose: "relaxed", dx: [-T * 0.05, 0, -T * 0.1], ease: "easeIn" }, { f: 26, pose: "relaxed" }],
  };
}

export function recoil(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  const guard = (s: number) => ({ pose: "open", dx: [s * T * 0.05, -T * 0.55, T * 0.25] });
  return {
    frames: 36,
    keys: {
      "bones.head.rotation": [[0, 0], [2, 22, "easeOut"], [6, 16], [20, 14], [24, -8, "easeInOut"], [27, 8], [30, -5], [36, 0, "easeInOut"]],
      "bones.body.rotation": [[0, 0], [2, -14, "easeOut"], [7, -10], [22, -9], [36, -2, "easeInOut"]],
      "bones.hips.y": [[0, 0], [3, T * 0.07, "easeOut"], [10, T * 0.03], [36, 0]],
    },
    F: [{ f: 0, pose: "relaxed" }, { f: 3, ...guard(-1), ease: "easeOut" }, { f: 20, ...guard(-1) }, { f: 36, pose: "relaxed", ease: "easeInOut" }] as never,
    B: [{ f: 0, pose: "relaxed" }, { f: 4, ...guard(1), ease: "easeOut" }, { f: 21, ...guard(1) }, { f: 36, pose: "relaxed", ease: "easeInOut" }] as never,
  };
}

export function fallBack(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  return {
    frames: 40,
    keys: {
      "bones.body.rotation": [[0, 0], [4, -10, "easeOut"], [8, -4], [14, -26, "easeIn"], [16, -18, "easeOut"], [22, -22], [40, -20]],
      "bones.head.rotation": [[0, 0], [4, 14], [14, 18, "easeIn"], [16, 4, "easeOut"], [22, 10], [40, 8]],
      "bones.hips.y": [[0, 0], [4, T * 0.04], [8, T * 0.02], [14, T * 0.75, "easeIn"], [16, T * 0.68, "easeOut"], [19, T * 0.72], [40, T * 0.72]],
    },
    F: [{ f: 0, pose: "relaxed" }, { f: 6, pose: "wave", ease: "easeOut" }, { f: 14, pose: "open", dx: [0, -T * 0.3, T * 0.3], ease: "easeIn" }, { f: 20, pose: "open", dx: [T * 0.2, T * 0.55, T * 0.1], ease: "easeOut" }, { f: 40, pose: "open", dx: [T * 0.2, T * 0.55, T * 0.1] }],
    B: [{ f: 0, pose: "relaxed" }, { f: 7, pose: "wave", ease: "easeOut" }, { f: 14, pose: "open", dx: [0, -T * 0.4, T * 0.2], ease: "easeIn" }, { f: 20, pose: "open", dx: [-T * 0.2, T * 0.55, T * 0.1], ease: "easeOut" }, { f: 40, pose: "open", dx: [-T * 0.2, T * 0.55, T * 0.1] }],
  };
}

export function trip(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  return {
    frames: 34,
    keys: {
      "bones.body.rotation": [[0, 0], [3, 6], [7, 30, "easeIn"], [10, 24, "easeOut"], [14, 32], [20, 12, "easeOut"], [26, -4, "easeInOut"], [34, 0]],
      "bones.head.rotation": [[0, 0], [7, -14], [12, -6], [20, -10], [34, 0]],
      "bones.hips.y": [[0, 0], [7, T * 0.12, "easeIn"], [12, T * 0.1], [20, T * 0.04], [34, 0]],
    },
    F: [{ f: 0, pose: "relaxed" }, { f: 6, pose: "wave", ease: "easeOut" }, { f: 11, pose: "open", dx: [0, T * 0.3, T * 0.4] }, { f: 16, pose: "wave" }, { f: 22, pose: "open", dx: [0, -T * 0.2, T * 0.2] }, { f: 34, pose: "relaxed", ease: "easeInOut" }],
    B: [{ f: 0, pose: "relaxed" }, { f: 8, pose: "open", dx: [0, -T * 0.3, T * 0.2], ease: "easeOut" }, { f: 13, pose: "wave" }, { f: 19, pose: "open", dx: [0, T * 0.2, T * 0.3] }, { f: 34, pose: "relaxed", ease: "easeInOut" }],
  };
}

export function scareJump(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  const fling = (s: number) => ({ pose: "open", dx: [s * T * 0.25, -T * 0.75, T * 0.1] });
  return {
    frames: 30,
    keys: {
      "bones.hips.y": [[0, 0], [4, T * 0.12, "easeOut"], [8, -T * 0.45, "easeOut"], [13, -T * 0.4], [17, T * 0.1, "easeIn"], [20, -T * 0.02, "easeOut"], [30, 0]],
      "bones.body.rotation": [[0, 0], [4, 8], [8, -8, "easeOut"], [17, 4], [30, 0]],
      "bones.head.rotation": [[0, 0], [4, 8], [8, -16, "easeOut"], [17, -4], [30, 0]],
    },
    F: [{ f: 0, pose: "relaxed" }, { f: 4, pose: "chest", ease: "easeOut" }, { f: 8, ...fling(-1), ease: "easeOut" }, { f: 16, ...fling(-1) }, { f: 30, pose: "open", dx: [0, -T * 0.2, T * 0.2], ease: "easeInOut" }] as never,
    B: [{ f: 0, pose: "relaxed" }, { f: 4, pose: "chest", ease: "easeOut" }, { f: 8, ...fling(1), ease: "easeOut" }, { f: 16, ...fling(1) }, { f: 30, pose: "open", dx: [0, -T * 0.2, T * 0.2], ease: "easeInOut" }] as never,
  };
}

/** crouch: a squat to hide or to wind up (knees bend: the hips drop with the feet planted), hands
 *  on the knees, head up; held, then back up. Play with dur ≥ 1 s for a held hide. */
export function crouch(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  const knee = (s: number) => ({ pose: "open", dx: [s * T * 0.06, T * 0.5, T * 0.18] });
  return {
    frames: 36,
    keys: {
      "bones.hips.y": [[0, 0], [6, T * 0.5, "easeOut"], [8, T * 0.46], [28, T * 0.48], [36, 0, "easeInOut"]],
      "bones.body.rotation": [[0, 0], [6, 16, "easeOut"], [28, 14], [36, 0, "easeInOut"]],
      "bones.head.rotation": [[0, 0], [6, -10, "easeOut"], [18, -6], [28, -10], [36, 0, "easeInOut"]],
    },
    F: [{ f: 0, pose: "relaxed" }, { f: 6, ...knee(-1), ease: "easeOut" }, { f: 28, ...knee(-1) }, { f: 36, pose: "relaxed", ease: "easeInOut" }] as never,
    B: [{ f: 0, pose: "relaxed" }, { f: 6, ...knee(1), ease: "easeOut" }, { f: 28, ...knee(1) }, { f: 36, pose: "relaxed", ease: "easeInOut" }] as never,
  };
}

/** kick: a penalty kick from a standing plant: the kicking leg (near, F) swings back with the knee
 *  bent (anticipation), whips through straight (contact ~f12), follows through high, lands; the torso
 *  leans back and the far arm swings out for balance. */
export function kick(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  return {
    frames: 30,
    keys: {
      "bones.legF1.rotation": [[0, 0], [7, -38, "easeOut"], [12, 52, "easeIn"], [17, 74, "easeOut"], [24, 20, "easeInOut"], [30, 0]],
      "bones.legF2.rotation": [[0, 0], [7, 70, "easeOut"], [12, 6, "easeIn"], [17, 0], [24, 20], [30, 0]],
      "bones.body.rotation": [[0, 0], [7, 6], [12, -10, "easeIn"], [17, -16, "easeOut"], [30, 0, "easeInOut"]],
      "bones.hips.y": [[0, 0], [7, T * 0.04], [12, T * 0.02], [17, -T * 0.03], [30, 0]],
      "bones.head.rotation": [[0, 0], [7, 6], [12, 10], [20, 4], [30, 0]],
    },
    F: [{ f: 0, pose: "relaxed" }, { f: 7, pose: "open", dx: [-T * 0.1, -T * 0.2, T * 0.2], ease: "easeOut" }, { f: 14, pose: "open", dx: [T * 0.2, -T * 0.3, T * 0.1], ease: "easeIn" }, { f: 30, pose: "relaxed", ease: "easeInOut" }],
    B: [{ f: 0, pose: "relaxed" }, { f: 7, pose: "open", dx: [T * 0.2, -T * 0.3, T * 0.2], ease: "easeOut" }, { f: 14, pose: "open", dx: [-T * 0.3, -T * 0.45, T * 0.1], ease: "easeIn" }, { f: 30, pose: "relaxed", ease: "easeInOut" }],
  };
}
