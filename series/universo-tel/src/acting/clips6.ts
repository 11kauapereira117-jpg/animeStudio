/**
 * V5 acting library ("animação corporal real", EP04 review): whole-body clips with anticipation,
 * action, impact and settle, written as key poses (author.ts) so every cast member can play them.
 *
 *   leanCounter    the cool lean: the near forearm flat on a counter in front, weight on it, the far
 *                  hand on the hip, chin up (hold it with `until`)
 *   slipFaceplant  from the lean: the elbow slides forward (anticipation: a tiny lift), the torso
 *                  pitches down, the face hits the counter top (impact frame + squash), arms flail,
 *                  then the head stays stuck, dazed (the comic hold)
 *   laughBend      the belly laugh: bending forward and back, a hand on the belly, the other slapping
 *                  the thigh (loop)
 *   pointLaugh     pointing at someone while laughing (loop)
 *   talkA / talkB  speaking gestures: a palm offered, then both hands explaining (the speaker's beats)
 *   handsHips      both hands on the hips (confident, or the angry baker)
 *   scratchHead    the embarrassed scratch behind the head
 *   handsOnHead    despair: both hands on the head, shoulders up
 *   weightShift    an idle weight shift with a glance (listeners, extras)
 *   lookAround     a look left and right (lost, suspicious)
 *   chatGesture    an extra chatting to a neighbour (small hand gestures, nods)
 *   offerItem      holding something out to someone (the baker gives the bread)
 *   flinch         the impact take: the head snaps back, shoulders up, then settles
 *   life2_N        the V5 idle life: breathing, a weight shift and a head drift, larger than V4's
 */
import type { ActSpec } from "./author";
import { bodyMeasures } from "./hands";

type Doc = Record<string, any>;
const sine = (amp: number, per: number, F: number, ph = 0, n = 9) =>
  Array.from({ length: n }, (_, i) => { const f = (i * F) / (n - 1); return [f, Math.round(amp * Math.sin((2 * Math.PI * (f + ph)) / per) * 100) / 100, "easeInOut"] as [number, number, string]; });

export function leanCounter(doc: Doc): ActSpec {
  const { sx, shy, T, reach } = bodyMeasures(doc) as any;
  const elbow: [number, number, number] = [sx * 0.1, shy + T * 0.3, reach * 0.9];
  return {
    frames: 14,
    keys: {
      "bones.body.rotation": [[0, 0], [10, 10, "easeOut"], [14, 9]],
      "bones.head.rotation": [[0, 0], [10, -7, "easeOut"], [14, -6]],
      "bones.hips.y": [[0, 0], [10, T * 0.06, "easeOut"], [14, T * 0.06]],
    },
    F: [{ f: 0, pose: "relaxed" }, { f: 10, at: elbow, on: "body", hand: "open", pole: [0.2, 1, 0.4], ease: "easeOut" }, { f: 14, at: elbow, on: "body", hand: "open", pole: [0.2, 1, 0.4] }],
    B: [{ f: 0, pose: "relaxed" }, { f: 12, pose: "hem", dx: [T * 0.08, -T * 0.06, -T * 0.1], hand: "fist", ease: "easeOut" }, { f: 14, pose: "hem", dx: [T * 0.08, -T * 0.06, -T * 0.1], hand: "fist" }],
  };
}

export function slipFaceplant(doc: Doc): ActSpec {
  const { sx, shy, T, reach } = bodyMeasures(doc) as any;
  const elbow: [number, number, number] = [sx * 0.1, shy + T * 0.3, reach * 0.9];
  const slid: [number, number, number] = [sx * 0.2, shy + T * 0.9, reach * 0.98];
  return {
    frames: 46,
    keys: {
      // anticipation (a tiny lift, f0-4) → the slide (f4-7) → the fall (f7-11, easeIn = gravity) →
      // the impact (f11, the face on the counter) → squash → the dazed stuck hold
      "bones.body.rotation": [[0, 9], [4, 6, "easeOut"], [7, 14], [11, 52, "easeIn"], [13, 47, "easeOut"], [16, 50], [46, 48]],
      "bones.head.rotation": [[0, -6], [4, -9], [9, 6], [11, 22, "easeIn"], [13, 14, "easeOut"], [18, 20], [46, 18]],
      "bones.hips.y": [[0, T * 0.06], [4, T * 0.02], [11, T * 0.32, "easeIn"], [14, T * 0.28, "easeOut"], [46, T * 0.3]],
    },
    F: [{ f: 0, at: elbow, on: "body", hand: "open", pole: [0.2, 1, 0.4] }, { f: 7, at: slid, on: "body", hand: "open", pole: [0.2, 1, 0.6], ease: "easeIn" },
      { f: 11, pose: "wave", dx: [0, T * 0.2, T * 0.3], ease: "easeOut" }, { f: 20, pose: "open", dx: [0, T * 0.3, 0], ease: "easeInOut" }, { f: 46, pose: "open", dx: [0, T * 0.35, 0] }],
    B: [{ f: 0, pose: "hem" }, { f: 9, pose: "wave", ease: "easeOut" }, { f: 16, pose: "open", dx: [0, -T * 0.2, -T * 0.4], ease: "easeInOut" }, { f: 46, pose: "relaxed" }],
  };
}

export function laughBend(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  return {
    frames: 36, loop: true,
    keys: {
      "bones.body.rotation": [[0, 2], [6, 13, "easeOut"], [12, 4], [18, 14, "easeOut"], [24, 3], [30, 11, "easeOut"], [36, 2]],
      "bones.head.rotation": [[0, -10], [6, 4], [12, -12], [18, 5], [24, -11], [30, 3], [36, -10]],
      "bones.hips.y": [[0, 0], [6, T * 0.05], [12, 0], [18, T * 0.05], [24, 0], [30, T * 0.04], [36, 0]],
    },
    F: [{ f: 0, pose: "chest", dx: [0, T * 0.42, 0] }, { f: 36, pose: "chest", dx: [0, T * 0.42, 0] }],
    B: [{ f: 0, pose: "relaxed" }, { f: 6, pose: "relaxed", dx: [T * 0.1, -T * 0.25, T * 0.15], ease: "easeOut" }, { f: 12, pose: "relaxed" }, { f: 18, pose: "relaxed", dx: [T * 0.1, -T * 0.25, T * 0.15], ease: "easeOut" }, { f: 24, pose: "relaxed" }, { f: 36, pose: "relaxed" }],
  };
}

export function pointLaugh(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  return {
    frames: 30, loop: true,
    keys: {
      "bones.body.rotation": [[0, -3], [7, 8, "easeOut"], [15, -2], [22, 9, "easeOut"], [30, -3]],
      "bones.head.rotation": [[0, -12], [7, 2], [15, -12], [22, 3], [30, -12]],
    },
    F: [{ f: 0, pose: "point" }, { f: 7, pose: "point", dx: [0, T * 0.08, 0] }, { f: 15, pose: "point" }, { f: 22, pose: "point", dx: [0, T * 0.08, 0] }, { f: 30, pose: "point" }],
    B: [{ f: 0, pose: "chest", dx: [0, T * 0.4, 0] }, { f: 30, pose: "chest", dx: [0, T * 0.4, 0] }],
  };
}

export function talkA(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  return {
    frames: 40,
    keys: { "bones.head.rotation": [[0, 0], [8, -5, "easeOut"], [16, 3], [24, -4], [40, 0]], "bones.body.rotation": [[0, 0], [8, 3, "easeOut"], [40, 1]] },
    F: [{ f: 0, pose: "relaxed" }, { f: 8, pose: "open", ease: "backOut" }, { f: 18, pose: "open", dx: [T * 0.1, -T * 0.06, 0] }, { f: 28, pose: "open", dx: [-T * 0.05, T * 0.04, 0] }, { f: 40, pose: "relaxed", ease: "easeInOut" }],
  };
}

export function talkB(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  return {
    frames: 40,
    keys: { "bones.head.rotation": [[0, 0], [6, 5], [14, -3], [24, 4], [40, 0]], "bones.body.rotation": [[0, 0], [10, -3], [40, 0]] },
    F: [{ f: 0, pose: "relaxed" }, { f: 8, pose: "open", dx: [-T * 0.1, T * 0.1, 0], ease: "easeOut" }, { f: 18, pose: "open", dx: [0, -T * 0.05, 0] }, { f: 30, pose: "open", dx: [-T * 0.1, T * 0.1, 0] }, { f: 40, pose: "relaxed" }],
    B: [{ f: 0, pose: "relaxed" }, { f: 10, pose: "open", dx: [-T * 0.1, T * 0.12, 0], ease: "easeOut" }, { f: 20, pose: "open", dx: [0, -T * 0.04, 0] }, { f: 32, pose: "open", dx: [-T * 0.1, T * 0.1, 0] }, { f: 40, pose: "relaxed" }],
  };
}

export function handsHips(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  const k = { pose: "hem" as const, dx: [T * 0.08, -T * 0.06, -T * 0.1] as [number, number, number], hand: "fist" as const };
  return {
    frames: 14,
    keys: { "bones.body.rotation": [[0, 0], [10, -4, "easeOut"], [14, -4]], "bones.head.rotation": [[0, 0], [10, -5, "easeOut"], [14, -5]] },
    F: [{ f: 0, pose: "relaxed" }, { f: 10, ...k, ease: "easeOut" }, { f: 14, ...k }],
    B: [{ f: 0, pose: "relaxed" }, { f: 12, ...k, ease: "easeOut" }, { f: 14, ...k }],
  };
}

export function scratchHead(_doc: Doc): ActSpec {
  return {
    frames: 40,
    keys: { "bones.head.rotation": [[0, 0], [10, 8, "easeOut"], [30, 7], [40, 0]], "bones.body.rotation": [[0, 0], [10, 3], [40, 0]] },
    F: [{ f: 0, pose: "relaxed" }, { f: 10, pose: "head", ease: "easeOut" }, { f: 16, pose: "head", dx: [0, 6, 0] }, { f: 22, pose: "head" }, { f: 28, pose: "head", dx: [0, 6, 0] }, { f: 40, pose: "relaxed", ease: "easeInOut" }],
  };
}

export function handsOnHead(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  return {
    frames: 16,
    keys: { "bones.body.rotation": [[0, 0], [6, -6, "backOut"], [16, -5]], "bones.head.rotation": [[0, 0], [6, -10, "backOut"], [16, -8]], "bones.hips.y": [[0, 0], [6, -T * 0.04], [16, 0]] },
    F: [{ f: 0, pose: "relaxed" }, { f: 6, pose: "head", dx: [0, -8, 6], ease: "easeOut" }, { f: 16, pose: "head", dx: [0, -8, 6] }],
    B: [{ f: 0, pose: "relaxed" }, { f: 7, pose: "head", dx: [0, -8, 6], ease: "easeOut" }, { f: 16, pose: "head", dx: [0, -8, 6] }],
  };
}

export function weightShift(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  return {
    frames: 48,
    keys: {
      "bones.body.rotation": [[0, 0], [14, -4, "easeInOut"], [34, 3, "easeInOut"], [48, 0, "easeInOut"]],
      "bones.head.rotation": [[0, 0], [16, 6, "easeInOut"], [36, -4, "easeInOut"], [48, 0]],
      "bones.hips.y": [[0, 0], [14, T * 0.03], [34, T * 0.01], [48, 0]],
    },
  };
}

export function lookAround(_doc: Doc): ActSpec {
  return {
    frames: 44,
    keys: { "bones.head.rotation": [[0, 0], [6, -12, "easeOut"], [18, -12], [24, 12, "easeOut"], [36, 12], [44, 0, "easeInOut"]], "bones.body.rotation": [[0, 0], [8, -2], [26, 2], [44, 0]] },
  };
}

export function chatGesture(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  return {
    frames: 48,
    keys: { "bones.head.rotation": [[0, 0], [8, 6], [16, -2], [24, 6], [32, -2], [48, 0]], "bones.body.rotation": [[0, 0], [12, 4], [48, 0]] },
    F: [{ f: 0, pose: "relaxed" }, { f: 10, pose: "open", dx: [-T * 0.15, T * 0.2, 0], ease: "easeOut" }, { f: 22, pose: "open", dx: [-T * 0.1, T * 0.12, 0] }, { f: 34, pose: "open", dx: [-T * 0.15, T * 0.2, 0] }, { f: 48, pose: "relaxed" }],
  };
}

export function offerItem(doc: Doc): ActSpec {
  const { sx, shy, T, reach } = bodyMeasures(doc) as any;
  const out: [number, number, number] = [-sx * 0.1, shy + T * 0.35, reach * 0.9];
  return {
    frames: 18,
    keys: { "bones.body.rotation": [[0, 0], [10, 7, "easeOut"], [18, 6]], "bones.head.rotation": [[0, 0], [10, 3], [18, 3]] },
    F: [{ f: 0, pose: "relaxed" }, { f: 10, at: out, on: "body", hand: "grip", pole: [0.3, 1, -0.2], ease: "easeOut" }, { f: 18, at: out, on: "body", hand: "grip", pole: [0.3, 1, -0.2] }],
  };
}

export function flinch(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc) as any;
  return {
    frames: 24,
    keys: { "bones.head.rotation": [[0, 0], [2, -16, "easeOut"], [8, -10], [24, 0, "easeInOut"]], "bones.body.rotation": [[0, 0], [2, -8, "easeOut"], [24, 0, "easeInOut"]], "bones.hips.y": [[0, 0], [2, -T * 0.05], [8, 0]] },
    F: [{ f: 0, pose: "relaxed" }, { f: 3, pose: "open", dx: [0, -T * 0.2, -T * 0.2], ease: "easeOut" }, { f: 24, pose: "relaxed", ease: "easeInOut" }],
    B: [{ f: 0, pose: "relaxed" }, { f: 3, pose: "open", dx: [0, -T * 0.2, -T * 0.2], ease: "easeOut" }, { f: 24, pose: "relaxed", ease: "easeInOut" }],
  };
}

/** The V5 idle life: visible breathing, a slow weight shift and a head drift (loop, layer 0). */
export function life2(variant: number): ActSpec {
  const v = variant % 4, F = 120, ph = [0, 25, 50, 75][v]!;
  return {
    frames: F, loop: true,
    keys: { "bones.head.rotation": sine(4.5, 120, F, ph) as never, "bones.body.rotation": sine(2.4, 120, F, ph + 40) as never, "bones.hips.y": sine(3.2, 60, F, ph) as never },
  };
}

/**
 * The galã turn: back to the counter (the far hand resting on its top behind him), a run of the near
 * hand through the hair, then the finger-gun at her — anticipation (a dip), turn (overshoot), hold.
 * Play it facing the person being charmed, with the counter behind.
 */
export function galaLean(doc: Doc): ActSpec {
  const { sx, shy, T, reach } = bodyMeasures(doc) as any;
  const behind: [number, number, number] = [sx * 0.5, shy + T * 0.4, -reach * 0.5];
  return {
    frames: 36,
    keys: {
      "bones.body.rotation": [[0, 0], [5, 5, "easeIn"], [12, -9, "backOut"], [36, -8]],
      "bones.head.rotation": [[0, 0], [5, 7, "easeIn"], [12, -11, "backOut"], [24, -9], [28, -13, "backOut"], [36, -11]],
      "bones.hips.y": [[0, 0], [5, T * 0.05], [12, T * 0.02], [36, T * 0.02]],
    },
    B: [{ f: 0, pose: "relaxed" }, { f: 11, at: behind, on: "body", hand: "open", pole: [0.6, 1, -0.4], ease: "easeOut" }, { f: 36, at: behind, on: "body", hand: "open", pole: [0.6, 1, -0.4] }],
    F: [{ f: 0, pose: "relaxed" }, { f: 9, pose: "head", dx: [0, -6, 14], ease: "easeOut" }, { f: 17, pose: "head", dx: [0, -14, -12], ease: "easeInOut" },
      { f: 24, pose: "point", dx: [0, T * 0.12, -T * 0.1], ease: "backOut" }, { f: 36, pose: "point", dx: [0, T * 0.12, -T * 0.1] }],
  };
}

/** EP05 bike ride: seated low (knees bent behind the bike frame), torso leaning into the speed, both
 *  hands forward on the handlebar, a pedalling bob of the hips and shoulders (hold it with `until`). */
export function ride(doc: Doc): ActSpec {
  const { sx, shy, T, reach } = bodyMeasures(doc) as any;
  const barF: [number, number, number] = [-sx * 0.2, shy + T * 0.32, reach * 0.95];
  const barB: [number, number, number] = [sx * 0.2, shy + T * 0.32, reach * 0.92];
  const bob = (amp: number) => Array.from({ length: 9 }, (_, i) => [i * 3, Math.round((T * 0.32 + amp * Math.sin(i * Math.PI / 2)) * 100) / 100, "sineInOut"] as [number, number, string]);
  return {
    frames: 24,
    keys: {
      "bones.hips.y": [[0, 0], ...bob(T * 0.025).slice(1)] as any,
      "bones.body.rotation": [[0, 0], [6, 16, "easeOut"], ...sine(2, 12, 24).slice(2).map(([f, v]) => [f, 16 + (v as number), "sineInOut"])] as any,
      "bones.head.rotation": [[0, 0], [6, -12, "easeOut"], [24, -12]],
    },
    F: [{ f: 0, pose: "relaxed" }, { f: 6, at: barF, on: "body", hand: "fist", pole: [0.3, 1, -0.2], ease: "easeOut" }, { f: 24, at: barF, on: "body", hand: "fist", pole: [0.3, 1, -0.2] }],
    B: [{ f: 0, pose: "relaxed" }, { f: 6, at: barB, on: "body", hand: "fist", pole: [0.3, 1, -0.2], ease: "easeOut" }, { f: 24, at: barB, on: "body", hand: "fist", pole: [0.3, 1, -0.2] }],
  };
}
