/**
 * EP03 directed clips (reusable). Hands land ON the body or the partner, never through them: every
 * target sits in front of the body plane (z forward) or at the side.
 *
 *   crossArms   arms folded over the chest (the grandmother's "ah, no?"), a slight lean back
 *   hug         both arms reaching forward round a partner at chest height and closing, held
 *   crouchDown  bending the knees to a child's height, the torso leaning in (planted feet)
 *   handOnShoulder  the near arm forward and out, palm resting at a partner's shoulder height
 *   wipeTears   the backs of both hands rubbing under the eyes, alternately
 *   hideBehind  a held book raised in front of the face (the embarrassed hide), peeking
 *   knit        both hands busy in front of the belly, small needle strokes (loop)
 *   shiver      wet in the rain: shoulders up, little fast shakes, arms hugging the body (loop)
 */
import type { ActSpec } from "./author";
import { bodyMeasures } from "./hands";

type Doc = Record<string, any>;

export function crossArms(doc: Doc): ActSpec {
  const { sx, shy, T } = bodyMeasures(doc) as any;
  // each hand tucked at the opposite elbow, forearms stacked in front of the chest
  const y = shy + T * 0.45, z = T * 0.42;
  return {
    frames: 30,
    keys: { "bones.body.rotation": [[0, 0], [8, -4, "easeOut"], [30, -3]], "bones.head.rotation": [[0, 0], [8, -5], [30, -4]] },
    F: [{ f: 0, pose: "relaxed" }, { f: 8, at: [-sx * 0.75, y, z + 4], on: "body", hand: "fist", pole: [-0.9, 1, 0.2], ease: "easeOut" }, { f: 30, at: [-sx * 0.75, y, z + 4], on: "body", hand: "fist", pole: [-0.9, 1, 0.2] }],
    B: [{ f: 0, pose: "relaxed" }, { f: 8, at: [-sx * 0.7, y + T * 0.06, z - 2], on: "body", hand: "fist", pole: [0.9, 1, 0.2], ease: "easeOut" }, { f: 30, at: [-sx * 0.7, y + T * 0.06, z - 2], on: "body", hand: "fist", pole: [0.9, 1, 0.2] }],
  };
}

export function hug(doc: Doc): ActSpec {
  const { sx, shy, T, reach } = bodyMeasures(doc) as any;
  const open = (sd: number) => ({ at: [sd * (sx + reach * 0.45), shy + T * 0.2, reach * 0.55] as [number, number, number], on: "body" as const, hand: "open" as const, pole: [sd, 0.6, -0.3] as [number, number, number] });
  const closed = (sd: number) => ({ at: [-sd * sx * 0.2, shy + T * 0.35, reach * 0.62] as [number, number, number], on: "body" as const, hand: "open" as const, pole: [sd, 0.5, 0.1] as [number, number, number] });
  return {
    frames: 30,
    keys: { "bones.body.rotation": [[0, 0], [10, 8, "easeOut"], [30, 7]], "bones.head.rotation": [[0, 0], [10, 8], [30, 9]], "parts.eyes.variant": [[0, "open"], [12, "closed"]] },
    F: [{ f: 0, pose: "relaxed" }, { f: 5, ...open(-1), ease: "easeOut" }, { f: 12, ...closed(-1), ease: "easeIn" }, { f: 30, ...closed(-1) }],
    B: [{ f: 0, pose: "relaxed" }, { f: 6, ...open(1), ease: "easeOut" }, { f: 13, ...closed(1), ease: "easeIn" }, { f: 30, ...closed(1) }],
  };
}

export function crouchDown(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  return {
    frames: 24,
    keys: {
      "bones.hips.y": [[0, 0], [10, T * 0.55, "easeOut"], [24, T * 0.55]],
      "bones.body.rotation": [[0, 0], [10, 14, "easeOut"], [24, 12]],
      "bones.head.rotation": [[0, 0], [10, -8], [24, -6]],
    },
    F: [{ f: 0, pose: "relaxed" }, { f: 12, pose: "open", dx: [0, T * 0.3, 0], ease: "easeOut" }, { f: 24, pose: "open", dx: [0, T * 0.3, 0] }],
    B: [{ f: 0, pose: "relaxed" }, { f: 12, pose: "relaxed", dx: [0, -T * 0.1, T * 0.2] }, { f: 24, pose: "relaxed", dx: [0, -T * 0.1, T * 0.2] }],
  };
}

export function handOnShoulder(doc: Doc): ActSpec {
  const { sx, shy, T, reach } = bodyMeasures(doc) as any;
  const at: [number, number, number] = [-(sx + reach * 0.15), shy + T * 0.02, reach * 0.62];
  return {
    frames: 24,
    keys: { "bones.head.rotation": [[0, 0], [12, 5, "sineInOut"], [24, 6]] },
    F: [{ f: 0, pose: "relaxed" }, { f: 12, at, on: "body", hand: "open", pole: [-0.5, 1, -0.2], ease: "sineInOut" }, { f: 24, at, on: "body", hand: "open", pole: [-0.5, 1, -0.2] }],
  };
}

export function wipeTears(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  const eyeF = { pose: "mouth" as const, dx: [-T * 0.12, -T * 0.16, T * 0.02] as [number, number, number], hand: "fist" as const };
  const eyeB = { pose: "mouth" as const, dx: [-T * 0.12, -T * 0.16, T * 0.02] as [number, number, number], hand: "fist" as const };
  return {
    frames: 36,
    keys: { "bones.head.rotation": [[0, 0], [8, 8], [36, 6]], "parts.eyes.variant": [[0, "half"]] },
    F: [{ f: 0, pose: "relaxed" }, { f: 8, ...eyeF, ease: "easeOut" }, { f: 16, ...eyeF, dx: [-T * 0.16, -T * 0.13, T * 0.02] }, { f: 24, ...eyeF }, { f: 36, pose: "relaxed" }],
    B: [{ f: 0, pose: "relaxed" }, { f: 10, ...eyeB, ease: "easeOut" }, { f: 20, ...eyeB, dx: [-T * 0.16, -T * 0.13, T * 0.02] }, { f: 28, ...eyeB }, { f: 36, pose: "relaxed" }],
  };
}

export function hideBehind(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  return {
    frames: 30,
    keys: { "bones.head.rotation": [[0, 0], [6, 10, "easeOut"], [30, 12]], "bones.body.rotation": [[0, 0], [6, 6], [30, 6]], "bones.hips.y": [[0, 0], [6, 6], [30, 6]] },
    F: [{ f: 0, pose: "paper" }, { f: 6, pose: "mouth", dx: [0, -T * 0.05, T * 0.3], hand: "grip", ease: "easeOut" }, { f: 30, pose: "mouth", dx: [0, -T * 0.05, T * 0.3], hand: "grip" }],
    B: [{ f: 0, pose: "relaxed" }, { f: 7, pose: "mouth", dx: [T * 0.1, -T * 0.05, T * 0.28], hand: "grip", ease: "easeOut" }, { f: 30, pose: "mouth", dx: [T * 0.1, -T * 0.05, T * 0.28], hand: "grip" }],
  };
}

export function knit(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  const k = (f: number, d: number) => ({ f, pose: "paper" as const, dx: [d, T * 0.15, 0] as [number, number, number], hand: "grip" as const });
  return {
    frames: 20, loop: true,
    keys: { "bones.head.rotation": [[0, 7], [20, 7]], "bones.pupils.y": [[0, 4], [20, 4]] },
    F: [k(0, 0), k(5, 8), k(10, 0), k(15, 8), k(19, 0)],
    B: [k(0, 6), k(5, 0), k(10, 6), k(15, 0), k(19, 6)],
  };
}

export function shiver(doc: Doc): ActSpec {
  const { sx, shy, T } = bodyMeasures(doc) as any;
  const arm = (sd: number) => ({ at: [-sd * sx * 0.6, shy + T * 0.4, T * 0.45] as [number, number, number], on: "body" as const, hand: "fist" as const, pole: [sd * 0.9, 1, 0] as [number, number, number] });
  return {
    frames: 12, loop: true,
    keys: { "bones.body.rotation": [[0, -1.5], [3, 1.5], [6, -1.5], [9, 1.5], [12, -1.5]], "bones.hips.y": [[0, 2], [12, 2]] },
    F: [{ f: 0, ...arm(-1) }, { f: 11, ...arm(-1) }],
    B: [{ f: 0, ...arm(1) }, { f: 11, ...arm(1) }],
  };
}
