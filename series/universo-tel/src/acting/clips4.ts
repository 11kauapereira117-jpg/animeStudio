/**
 * EP02 directed clips (reusable): the hands meet the face on purpose, never through it — the hand
 * library's `mouth` / `head` poses park the palm in front of the face plane (z forward).
 *
 *   coverMouth  "it slipped out": the near hand slaps over the mouth, shoulders jump, body leans back
 *   touchMouth  surprise in silence: fingertips come slowly to the lips, head tilts
 *   headDown    the confession: head lowers, shoulders round, hands fold low
 */
import type { ActSpec } from "./author";
import { bodyMeasures } from "./hands";

export function coverMouth(doc: Record<string, any>): ActSpec {
  const { T } = bodyMeasures(doc);
  return {
    frames: 30,
    keys: {
      "bones.body.rotation": [[0, 0], [4, -6, "easeOut"], [12, -4], [30, -3]],
      "bones.hips.y": [[0, 0], [4, -6, "easeOut"], [12, 2], [30, 1]],
      "bones.head.rotation": [[0, 0], [4, -8, "easeOut"], [30, -5]],
      "parts.eyes.variant": [[0, "wide"]],
    },
    F: [{ f: 0, pose: "relaxed" }, { f: 4, pose: "mouth", dx: [0, T * 0.2, T * 0.04], hand: "open", ease: "easeOut" }, { f: 30, pose: "mouth", dx: [0, T * 0.21, T * 0.04], hand: "open" }],
    B: [{ f: 0, pose: "relaxed" }, { f: 6, pose: "chest", ease: "easeOut" }, { f: 30, pose: "chest" }],
  };
}

export function touchMouth(doc: Record<string, any>): ActSpec {
  const { T } = bodyMeasures(doc);
  return {
    frames: 36,
    keys: {
      "bones.head.rotation": [[0, 0], [14, 6, "sineInOut"], [36, 7]],
      "bones.pupils.y": [[0, 0], [14, 3], [36, 3]],
    },
    F: [{ f: 0, pose: "relaxed" }, { f: 14, pose: "mouth", dx: [0, T * 0.2, T * 0.06], hand: "point", ease: "sineInOut" }, { f: 36, pose: "mouth", dx: [0, T * 0.2, T * 0.06], hand: "point" }],
  };
}

export function headDown(doc: Record<string, any>): ActSpec {
  return {
    frames: 30,
    keys: {
      "bones.head.rotation": [[0, 0], [16, 16, "sineInOut"], [30, 17]],
      "bones.head.y": [[0, 0], [16, 9, "sineInOut"], [30, 10]],
      "bones.body.rotation": [[0, 0], [16, 5], [30, 5]],
      "bones.hips.y": [[0, 0], [16, 4], [30, 4]],
      "bones.pupils.y": [[0, 0], [12, 5], [30, 5]],
      "parts.eyes.variant": [[0, "open"], [14, "half"]],
    },
    F: [{ f: 0, pose: "relaxed" }, { f: 30, pose: "relaxed", dx: [-6, 6, 8] }],
    B: [{ f: 0, pose: "relaxed" }, { f: 30, pose: "relaxed", dx: [-6, 6, 8] }],
  };
}
