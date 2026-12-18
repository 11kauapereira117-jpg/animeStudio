/**
 * Stage 3 directed clips (moved out of test10s.ts so episodes can use them): Tel's high wave and
 * the shame take. Frame-keyed `ActSpec`s, installed on a rig with `authorClip`.
 */
import type { ActSpec } from "./author";
import { bodyMeasures } from "./hands";

/**
 * Tel's wave back (Stage 3): as `telWave`, but the hand goes up ABOVE the head and forward, towards
 * her — at the old height it passed across his nose in the medium shot.
 */
export function telWaveHigh(doc: Record<string, any>): ActSpec {
  const { sx, shy, reach } = bodyMeasures(doc);
  const hi: [number, number, number] = [sx * 0.95, shy - reach * 0.8, reach * 0.5];
  const pole: [number, number, number] = [1, 0.6, -0.3];
  const at = (dx: number, dy: number, dz: number): [number, number, number] => [hi[0] + dx, hi[1] + dy, hi[2] + dz];
  return {
    frames: 46,
    keys: { "bones.body.rotation": [[0, 0], [4, 2, "easeIn"], [9, -4, "backOut"], [34, -3], [46, -1]] },
    F: [],
    B: [
      { f: 0, pose: "relaxed" },
      { f: 3, pose: "relaxed", dx: [0, 6, 0], ease: "easeIn" },
      { f: 10, at: at(0, -6, 0), hand: "open", pole, ease: "sineOut" },
      { f: 13, at: at(14, 4, 6), hand: "open", pole },
      { f: 17, at: at(-6, -4, -4), hand: "open", pole },
      { f: 21, at: at(14, 4, 6), hand: "open", pole },
      { f: 25, at: hi, hand: "open", pole },
      // (the frozen smile: the hand stays up a beat too long)
      { f: 36, at: at(0, 8, 0), hand: "open", pole, ease: "linear" },
      { f: 46, pose: "relaxed", dx: [0, -6, 6], ease: "sineInOut" },
    ],
  };
}

/**
 * The shame take (the last beat): the head drops and turns away, shoulders up (the torso hunches),
 * the near hand (phone and all) goes to the back of the head and scratches; the other hangs.
 */
export function telShame(doc: Record<string, any>): ActSpec {
  const { T, sx, shy, reach } = bodyMeasures(doc);
  return {
    frames: 24,
    keys: {
      "bones.head.rotation": [[0, -6], [3, -9, "easeOut"], [9, 13, "easeOut"], [24, 15]],
      "bones.head.y": [[0, 0], [9, 6, "easeOut"], [24, 7]],
      "bones.body.rotation": [[0, -4], [9, 5, "easeOut"], [24, 6]],
      "bones.hips.y": [[0, 0], [9, 3], [24, 3]],
      "bones.pupils.x": [[0, 0], [9, -4], [24, -4]],
      "bones.pupils.y": [[0, 0], [9, 3], [24, 3]],
      "parts.eyes.variant": [[0, "wide"], [8, "open"], [12, "half"]],
    },
    // the near hand (still holding the phone) goes to the back of the head; the far one hangs
    F: [
      { f: 0, pose: "phone", dx: [0, 20, -4] },
      // out to the side and back first, so the hand goes up BEHIND the face, never across it
      { f: 7, at: [sx + reach * 0.5, shy - T * 0.1, -reach * 0.3], hand: "grip", pole: [1, 0.6, -0.6], ease: "sineInOut" },
      { f: 13, pose: "head", hand: "grip", ease: "sineInOut" },
      { f: 16, pose: "head", hand: "grip", dx: [0, -T * 0.05, 0] },
      { f: 18, pose: "head", hand: "grip" },
      { f: 21, pose: "head", hand: "grip", dx: [0, -T * 0.05, 0] },
      { f: 24, pose: "head", hand: "grip" },
    ],
    B: [{ f: 0, pose: "hem", dx: [-14, -10, 14], hand: "open" }, { f: 10, pose: "relaxed", ease: "sineInOut" }, { f: 24, pose: "relaxed" }],
  };
}
