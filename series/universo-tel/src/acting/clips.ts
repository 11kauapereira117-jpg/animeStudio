/**
 * The directed clips of the 8-second test ("o quase-tombo"): each is an `ActSpec` in frames, built
 * with the hand library and played on a layer above the walk, so the legs keep the engine's
 * stride-matched walk while the upper body acts. Comments give the acting intention of each beat.
 */
import type { ActSpec } from "./author";
import { bodyMeasures } from "./hands";

type Doc = Record<string, any>;

/** Tel reading his phone while he walks: phone hand at the chest, head bowed, eyes lowered and half closed. */
export function telPhone(): ActSpec {
  return {
    frames: 48, loop: true,
    keys: {
      "bones.head.rotation": [[0, 16], [24, 18], [48, 16]],
      "bones.head.y": [[0, 4], [48, 4]],
      "bones.pupils.y": [[0, 3], [48, 3]],
      "parts.eyes.variant": [[0, "half"]],
    },
    // A thumb scroll every second: the hand ticks up 2 frames, settles.
    F: [{ f: 0, pose: "phone" }, { f: 20, pose: "phone" }, { f: 22, pose: "phone", dx: [0, -3, 1], ease: "easeOut" }, { f: 27, pose: "phone" }, { f: 48, pose: "phone" }],
  };
}

/**
 * Tel notices Nina (starts 2.30 s): the head SNAPS up in 3 frames, eyes wide, held 7 frames (the
 * take); the phone hand jolts down; then he composes himself — the head settles, eyes back to open.
 * The forced smile and the sweat come from the emotion control (set by the scene).
 */
export function telNotice(): ActSpec {
  return {
    frames: 22,
    keys: {
      "bones.head.rotation": [[0, 16], [3, -7, "easeOut"], [10, -7, "linear"], [15, -3], [22, -3, "linear"]],
      "bones.head.y": [[0, 4], [3, -2, "easeOut"], [10, -2, "linear"], [14, 2], [22, 2, "linear"]],
      "bones.pupils.y": [[0, 3], [3, -2, "easeOut"], [12, 0]],
      "parts.eyes.variant": [[0, "half"], [3, "wide"], [11, "open"]],
    },
    F: [{ f: 0, pose: "phone" }, { f: 3, pose: "phone", dx: [2, 10, 2], ease: "easeOut" }, { f: 9, pose: "phone", dx: [2, 10, 2] }, { f: 15, pose: "phone", dx: [0, 4, 0] }, { f: 22, pose: "phone", dx: [0, 4, 0] }],
  };
}

/** Tel's head and phone hand while he greets (2.30 + 22 f → the trip): looking up at Nina, phone lowered to the hip. */
export function telLookUp(): ActSpec {
  return {
    frames: 56,
    keys: { "bones.head.rotation": [[0, -3], [56, -4]], "bones.head.y": [[0, 2], [56, 2]], "parts.eyes.variant": [[0, "open"]] },
    F: [{ f: 0, pose: "phone", dx: [0, 4, 0] }, { f: 12, pose: "phone", dx: [0, 30, -6] }, { f: 56, pose: "phone", dx: [0, 32, -6] }],
  };
}

/** Tel's awkward wave with the free (near) hand while walking: up towards her, stiff, two small flaps, held too long, then down. */
export function telWave(doc: Doc): ActSpec {
  const { sx, shy, reach } = bodyMeasures(doc);
  // Up and FORWARD, towards her (from the side a hand "beside the head" would cross the face).
  const hi: [number, number, number] = [sx * 0.6, shy - reach * 0.42, reach * 0.62];
  const pole: [number, number, number] = [0.9, 0.7, -0.2];
  return {
    frames: 46,
    F: [],
    B: [
      { f: 0, pose: "relaxed" },
      { f: 7, at: hi, hand: "open", pole, ease: "easeOut" },
      { f: 11, at: [hi[0], hi[1] - 6, hi[2] + 14], hand: "open", pole },
      { f: 15, at: [hi[0], hi[1] + 4, hi[2] - 10], hand: "open", pole },
      { f: 19, at: [hi[0], hi[1] - 6, hi[2] + 14], hand: "open", pole },
      { f: 23, at: hi, hand: "open", pole },
      // (the frozen smile: the hand stays up a beat too long)
      { f: 34, at: [hi[0], hi[1] + 8, hi[2]], hand: "open", pole, ease: "linear" },
      { f: 46, pose: "relaxed", dx: [0, -6, 6], ease: "sineInOut" },
    ],
  };
}

/**
 * Nina's wave: a dip (anticipation), the hand snaps up past the pose and settles (overshoot), three
 * flaps, a held "hi". She faces the camera three-quarters (a near-front view): the hand goes up
 * BESIDE the head, well out to the side (closer in it reads as a hand on the head; forward, it
 * covers the face).
 */
export function ninaWave(doc: Doc): ActSpec {
  const { sx, shy, reach } = bodyMeasures(doc);
  const hi: [number, number, number] = [sx + reach * 0.74, shy - reach * 0.56, reach * 0.15];
  const pole: [number, number, number] = [1, 0.8, 0];
  const at = (dx: number, dy: number, dz: number): [number, number, number] => [hi[0] + dx, hi[1] + dy, hi[2] + dz];
  return {
    frames: 44,
    keys: {
      "bones.body.rotation": [[0, 0], [3, 3, "easeIn"], [8, -4, "backOut"], [20, -3], [44, -1]],
      "bones.hips.y": [[0, 0], [3, 5, "easeIn"], [8, -3, "easeOut"], [14, 0], [44, 0]],
      "bones.head.rotation": [[0, 0], [8, -6, "easeOut"], [44, -3]],
    },
    F: [
      { f: 0, pose: "relaxed" },
      { f: 3, pose: "relaxed", dx: [0, 6, 0], hand: "open", ease: "easeIn" },
      { f: 8, at: at(0, -8, 4), hand: "open", pole, ease: "backOut" },
      { f: 11, at: at(16, 4, 0), hand: "open", pole },
      { f: 14, at: at(-4, -6, 0), hand: "open", pole },
      { f: 17, at: at(16, 4, 0), hand: "open", pole },
      { f: 20, at: at(-4, -6, 0), hand: "open", pole },
      { f: 23, at: hi, hand: "open", pole },
      { f: 34, at: hi, hand: "open", pole, ease: "linear" },
      { f: 44, pose: "open", ease: "sineInOut" },
    ],
  };
}

/** Nina sees him trip (starts at the trip): a gasp — leaning back, a hand to the chin, the other to the chest — then a worried lean in. */
export function ninaGasp(doc: Doc): ActSpec {
  const { T } = bodyMeasures(doc);
  return {
    frames: 44,
    keys: {
      "bones.body.rotation": [[0, -1], [4, -6, "easeOut"], [16, -6, "linear"], [30, 5], [44, 4]],
      "bones.hips.y": [[0, 0], [4, -3, "easeOut"], [30, 3]],
      "bones.head.y": [[0, 0], [4, 6, "easeOut"], [30, 3]],
      "bones.head.rotation": [[0, -3], [4, -8, "easeOut"], [30, 4]],
    },
    F: [{ f: 0, pose: "open" }, { f: 4, pose: "mouth", dx: [0, T * 0.16, T * 0.02], ease: "easeOut" }, { f: 30, pose: "mouth", dx: [0, T * 0.18, T * 0.02] }, { f: 44, pose: "mouth", dx: [0, T * 0.18, T * 0.02] }],
    B: [{ f: 0, pose: "relaxed" }, { f: 5, pose: "chest", ease: "easeOut" }, { f: 44, pose: "chest" }],
  };
}

/**
 * Nina holding back the laugh (as Tel pretends nothing happened): fingers over the mouth, the other
 * hand on the stomach, doubled forward a little, shoulders bobbing in 2-frame snorts — bursts and
 * pauses, not a steady shake — the eyes squeezed.
 */
export function ninaLaugh(): ActSpec {
  const shake = (base: number, amp: number, from: number, to: number) => {
    const out: [number, number, ("linear" | "easeOut")?][] = [];
    // bursts of 4 snorts, a pause of 6 frames
    for (let f = from, i = 0; f <= to; f += 2, i++) {
      const inBurst = i % 7 < 4;
      out.push([f, base + (inBurst ? (i % 2 ? amp : -amp * 0.4) : 0), "easeOut"]);
    }
    return out;
  };
  return {
    frames: 54,
    keys: {
      "bones.body.rotation": [[0, 4], [5, 9, "easeOut"], ...shake(9, 2.2, 8, 54)],
      "bones.head.y": [[0, 3], [5, 7, "easeOut"], ...shake(7, 2.4, 8, 54)],
      "bones.head.rotation": [[0, 4], [5, 10, "easeOut"], ...shake(10, 2, 9, 53)],
      "bones.hips.y": [[0, 3], [5, 4], ...shake(4, 1.2, 8, 54)],
      "parts.eyes.variant": [[0, "open"], [5, "squeeze"], [30, "happy"], [36, "squeeze"]],
    },
    F: [{ f: 0, pose: "mouth", dx: [0, 18, 2] }, { f: 5, pose: "mouth", ease: "easeOut" }, { f: 54, pose: "mouth" }],
    B: [{ f: 0, pose: "chest" }, { f: 7, pose: "hem", dx: [-14, -10, 14], hand: "open", ease: "easeOut" }, { f: 54, pose: "hem", dx: [-14, -10, 14], hand: "open" }],
  };
}
