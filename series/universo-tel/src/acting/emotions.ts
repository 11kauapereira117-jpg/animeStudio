/**
 * Full-body emotional reactions: every one moves the eyes and brows (the kit's emotion pose), the
 * head, the shoulders (the head sinking into them: `bones.head.y`), the arms and the torso, and the
 * whole posture (hips up or down: the knees bend, the feet stay planted by their IK). Each is an
 * anticipation → accent → settle in frames at 30 fps, ending on a held pose (the clip's last key).
 */
import type { Ease } from "@anime-studio/core";
import type { ActSpec } from "./author";
import { bodyMeasures } from "./hands";

export type EmotionName = "susto" | "alegria" | "tristeza" | "desconfianca" | "vergonha" | "paixao" | "raiva" | "confusao" | "desespero" | "alivio";
export const EMOTION_NAMES: EmotionName[] = ["susto", "alegria", "tristeza", "desconfianca", "vergonha", "paixao", "raiva", "confusao", "desespero", "alivio"];
export const EMOTION_LABEL: Record<EmotionName, string> = {
  susto: "susto", alegria: "alegria", tristeza: "tristeza", desconfianca: "desconfiança", vergonha: "vergonha",
  paixao: "paixão", raiva: "raiva", confusao: "confusão", desespero: "desespero", alivio: "alívio",
};

type Doc = Record<string, any>;
type K = [number, unknown, Ease?][];
export interface Reaction {
  /** The kit emotion (eyes, brows, mouth) — a name or a blend. */
  emotion: string | Record<string, number>;
  fx?: string;
  view?: string;
  act: (doc: Doc) => ActSpec;
}

export const EMOTIONS: Record<EmotionName, Reaction> = {
  // A jolt: thrown back and up in 3 frames, shoulders to the ears, palms up in front, then a crouch.
  susto: {
    emotion: "scared", fx: "sweat",
    act: (d) => {
      const { sx, shy, T } = bodyMeasures(d);
      const up: [number, number, number] = [sx + T * 0.25, shy + T * 0.1, T * 0.55];
      return {
        frames: 20,
        keys: { "bones.body.rotation": [[0, 0], [3, -12, "easeOut"], [10, -7], [20, -7, "linear"]], "bones.hips.y": [[0, 0], [3, -4, "easeOut"], [10, 9], [20, 9, "linear"]], "bones.head.y": [[0, 0], [3, 9, "easeOut"], [20, 8]], "bones.head.rotation": [[0, 0], [3, -9, "easeOut"], [12, -4]] },
        F: [{ f: 0, pose: "relaxed" }, { f: 3, at: up, ease: "easeOut", hand: "open", pole: [0.8, 1, -0.2] }, { f: 20, at: [up[0], up[1] + 6, up[2]], hand: "open", pole: [0.8, 1, -0.2] }],
        B: [{ f: 0, pose: "relaxed" }, { f: 4, at: up, ease: "easeOut", hand: "open", pole: [0.8, 1, -0.2] }, { f: 20, at: [up[0], up[1] + 6, up[2]], hand: "open", pole: [0.8, 1, -0.2] }],
      };
    },
  },
  // A dip (anticipation) and a spring up: chest open, fists pumped at chest height.
  alegria: {
    emotion: "joy",
    act: (d) => {
      const { sx, shy, T } = bodyMeasures(d);
      const fist: [number, number, number] = [sx + T * 0.12, shy - T * 0.05, T * 0.45];
      return {
        frames: 20,
        keys: { "bones.body.rotation": [[0, 0], [5, 5, "easeIn"], [10, -7, "backOut"], [20, -5]], "bones.hips.y": [[0, 0], [5, 10, "easeIn"], [10, -5, "easeOut"], [16, 0]], "bones.head.rotation": [[0, 0], [6, 6], [11, -10, "backOut"], [20, -8]] },
        F: [{ f: 0, pose: "relaxed" }, { f: 5, pose: "closed", ease: "easeIn" }, { f: 10, at: fist, hand: "fist", ease: "backOut", pole: [0.7, 1, -0.3] }, { f: 20, at: fist, hand: "fist", pole: [0.7, 1, -0.3] }],
        B: [{ f: 0, pose: "relaxed" }, { f: 6, pose: "closed", ease: "easeIn" }, { f: 11, at: fist, hand: "fist", ease: "backOut", pole: [0.7, 1, -0.3] }, { f: 20, at: fist, hand: "fist", pole: [0.7, 1, -0.3] }],
      };
    },
  },
  // Slow (no snap): the chest caves, the head drops, the arms hang heavy and a little behind.
  tristeza: {
    emotion: "sad",
    act: () => ({
      frames: 30,
      keys: { "bones.body.rotation": [[0, 0], [24, 11]], "bones.hips.y": [[0, 0], [24, 7]], "bones.head.rotation": [[0, 0], [6, 0], [30, 18]], "bones.head.y": [[0, 0], [24, 5]], "bones.pupils.y": [[0, 0], [30, 4]] },
      F: [{ f: 0, pose: "relaxed" }, { f: 26, pose: "relaxed", dx: [-4, 10, -18] }],
      B: [{ f: 0, pose: "relaxed" }, { f: 28, pose: "relaxed", dx: [-4, 10, -18] }],
    }),
  },
  // Leaning back, chin down, eyes narrowed: one hand at the chin, the other arm across the body under the elbow.
  desconfianca: {
    emotion: "annoyed", view: "half",
    act: (d) => {
      const { sx, shy, T } = bodyMeasures(d);
      return {
        frames: 22,
        keys: { "bones.body.rotation": [[0, 0], [10, -6]], "bones.head.rotation": [[0, 0], [10, 7], [22, 9]], "parts.eyes.variant": [[0, "half"]], "bones.hips.y": [[0, 0], [10, 3]] },
        F: [{ f: 0, pose: "relaxed" }, { f: 10, pose: "mouth", dx: [0, T * 0.2, -T * 0.06], hand: "fist", ease: "easeOut" }, { f: 22, pose: "mouth", dx: [0, T * 0.22, -T * 0.06], hand: "fist" }],
        B: [{ f: 0, pose: "relaxed" }, { f: 9, at: [-sx * 0.2, shy + T * 0.72, T * 0.5], hand: "open", ease: "easeOut", pole: [0.6, 1, -0.4] }, { f: 22, at: [-sx * 0.2, shy + T * 0.72, T * 0.5], hand: "open", pole: [0.6, 1, -0.4] }],
      };
    },
  },
  // Head down, blushing, scratching the back of the head; the other hand fiddles at the hip.
  vergonha: {
    emotion: "embarrassed", fx: "blush",
    act: () => ({
      frames: 24,
      keys: { "bones.body.rotation": [[0, 0], [8, 5]], "bones.head.rotation": [[0, 0], [8, 14], [24, 16]], "bones.head.y": [[0, 0], [8, 6]], "bones.hips.y": [[0, 0], [8, 3]] },
      F: [{ f: 0, pose: "relaxed" }, { f: 8, pose: "head", ease: "easeOut" }, { f: 12, pose: "head", dx: [0, -6, 4] }, { f: 16, pose: "head" }, { f: 20, pose: "head", dx: [0, -6, 4] }, { f: 24, pose: "head" }],
      B: [{ f: 0, pose: "relaxed" }, { f: 10, pose: "closed", dx: [-10, -4, 10] }, { f: 24, pose: "closed", dx: [-10, -4, 10] }],
    }),
  },
  // Melting: both hands over the heart, rising a little, swaying, the head tilted back dreamily.
  paixao: {
    emotion: "starry", fx: "blush",
    act: () => ({
      frames: 26,
      keys: { "bones.body.rotation": [[0, 0], [10, -7, "easeOut"], [18, -3], [26, -6]], "bones.hips.y": [[0, 0], [10, -4], [26, -2]], "bones.head.rotation": [[0, 0], [10, -9], [26, -7]] },
      F: [{ f: 0, pose: "relaxed" }, { f: 9, pose: "chest", ease: "easeOut" }, { f: 26, pose: "chest" }],
      B: [{ f: 0, pose: "relaxed" }, { f: 11, pose: "chest", dx: [-14, 4, 8], ease: "easeOut" }, { f: 26, pose: "chest", dx: [-14, 4, 8] }],
    }),
  },
  // Rearing back (anticipation) then lunging forward into a planted crouch: fists clenched, elbows out, shoulders up.
  raiva: {
    emotion: "angry", fx: "vein",
    act: (d) => {
      const { T } = bodyMeasures(d);
      return {
        frames: 20,
        keys: { "bones.body.rotation": [[0, 0], [5, -5, "easeIn"], [9, 11, "easeOut"], [20, 9]], "bones.hips.y": [[0, 0], [5, -2], [9, 9, "easeOut"], [20, 9]], "bones.head.y": [[0, 0], [9, 9, "easeOut"]], "bones.head.rotation": [[0, 0], [5, -6], [9, 8, "easeOut"]] },
        F: [{ f: 0, pose: "relaxed" }, { f: 5, pose: "closed", ease: "easeIn" }, { f: 9, pose: "closed", dx: [T * 0.28, -T * 0.22, T * 0.05], ease: "easeOut" }, { f: 20, pose: "closed", dx: [T * 0.28, -T * 0.2, T * 0.05] }],
        B: [{ f: 0, pose: "relaxed" }, { f: 5, pose: "closed", ease: "easeIn" }, { f: 10, pose: "closed", dx: [T * 0.28, -T * 0.22, T * 0.05], ease: "easeOut" }, { f: 20, pose: "closed", dx: [T * 0.28, -T * 0.2, T * 0.05] }],
      };
    },
  },
  // Blank eyes, a hand scratching the head, the other palm up (a shrug), the body tipped aside.
  confusao: {
    emotion: "blank", fx: "sweat",
    act: () => ({
      frames: 24,
      keys: { "bones.body.rotation": [[0, 0], [8, -4]], "bones.head.rotation": [[0, 0], [8, -6], [24, -4]], "bones.head.y": [[0, 0], [8, 4]] },
      F: [{ f: 0, pose: "relaxed" }, { f: 8, pose: "head", dx: [0, -10, 10], ease: "easeOut" }, { f: 12, pose: "head", dx: [0, -16, 12] }, { f: 16, pose: "head", dx: [0, -10, 10] }, { f: 20, pose: "head", dx: [0, -16, 12] }, { f: 24, pose: "head", dx: [0, -10, 10] }],
      B: [{ f: 0, pose: "relaxed" }, { f: 9, pose: "open", ease: "backOut" }, { f: 24, pose: "open" }],
    }),
  },
  // Collapsing: knees give, the body folds forward, both hands clutching the head, tears.
  desespero: {
    emotion: "crying", fx: "tears",
    act: (d) => {
      const { T } = bodyMeasures(d);
      return {
        frames: 22,
        keys: { "bones.body.rotation": [[0, 0], [4, -4, "easeIn"], [10, 15, "easeOut"], [22, 13]], "bones.hips.y": [[0, 0], [4, -3], [10, 16, "easeOut"], [22, 15]], "bones.head.rotation": [[0, 0], [10, 12]], "bones.head.y": [[0, 0], [10, 7]] },
        F: [{ f: 0, pose: "relaxed" }, { f: 9, pose: "head", dx: [0, T * 0.05, T * 0.22], ease: "easeOut" }, { f: 22, pose: "head", dx: [0, T * 0.06, T * 0.22] }],
        B: [{ f: 0, pose: "relaxed" }, { f: 10, pose: "head", dx: [0, T * 0.05, T * 0.22], ease: "easeOut" }, { f: 22, pose: "head", dx: [0, T * 0.06, T * 0.22] }],
      };
    },
  },
  // A breath in (chest up, head back), then the long exhale: shoulders drop, knees soften, eyes close, hand on chest.
  alivio: {
    emotion: "calm",
    act: () => ({
      frames: 30,
      keys: { "bones.body.rotation": [[0, 0], [8, -5, "easeOut"], [26, 6]], "bones.hips.y": [[0, 0], [8, -4, "easeOut"], [26, 7]], "bones.head.rotation": [[0, 0], [8, -10, "easeOut"], [26, 9]], "bones.head.y": [[0, 0], [8, 5], [26, -2]], "parts.eyes.variant": [[0, "open"], [12, "closed"]] },
      F: [{ f: 0, pose: "relaxed" }, { f: 8, pose: "chest", ease: "easeOut" }, { f: 30, pose: "chest", dx: [0, 4, 0] }],
      B: [{ f: 0, pose: "relaxed" }, { f: 26, pose: "relaxed", dx: [-2, 6, -4] }],
    }),
  },
};

export type { K };
