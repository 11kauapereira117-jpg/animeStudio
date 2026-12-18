/**
 * The visual-humour library (Stage 3.5): full-body comic reactions that complete the ten emotional
 * ones (acting/emotions.ts). Same shape — a kit emotion + an authored clip — plus two optional
 * parts the builder applies on the actor's placement:
 *   `seq`   later emotion changes, in frames (a double take: calm → surprised)
 *   `place` whole-body moves of the actor (rotation about the feet, a hop), in frames, as deltas.
 * Every reaction is anticipation → accent → settle and ends on a held pose.
 */
import type { ActSpec } from "./author";
import { bodyMeasures } from "./hands";
import type { Reaction } from "./emotions";

type Doc = Record<string, any>;
type PK = [number, number, string?][];
export interface ComicReaction extends Reaction {
  seq?: [number, string | Record<string, number>][];
  /** A graphic effect of the FX registry ("exclaim", "question", "hearts"…) at frame `burstAt` (default 2). */
  burst?: string;
  burstAt?: number;
  /** Placement deltas in frames: rotation (degrees, + = falls forward), y (px, − = up), x (px, + = forward). */
  place?: { rotation?: PK; y?: PK; x?: PK };
}

const up = (d: Doc): [number, number, number] => { const { sx, shy, T } = bodyMeasures(d); return [sx + T * 0.18, shy - T * 0.8, T * 0.15]; };

export const COMIC: Record<string, ComicReaction> = {
  // Arms crossed, chin up, weight back, eyes half shut: the judging look.
  julgamento: {
    emotion: { annoyed: 0.7, smug: 0.3 },
    act: (d): ActSpec => {
      const { sx, shy, T } = bodyMeasures(d);
      const cross: [number, number, number] = [-sx * 0.25, shy + T * 0.42, T * 0.42];
      return {
        frames: 18,
        keys: { "bones.body.rotation": [[0, 0], [8, -5, "easeOut"], [18, -4]], "bones.head.rotation": [[0, 0], [6, -9, "easeOut"], [18, -7]], "bones.hips.y": [[0, 0], [8, 3], [18, 2]] },
        F: [{ f: 0, pose: "relaxed" }, { f: 7, at: cross, hand: "fist", ease: "easeOut", pole: [0.9, 1, 0] }, { f: 18, at: cross, hand: "fist", pole: [0.9, 1, 0] }],
        B: [{ f: 0, pose: "relaxed" }, { f: 9, at: [cross[0], cross[1] + 6, cross[2] - 6], hand: "fist", ease: "easeOut", pole: [0.9, 1, 0] }, { f: 18, at: [cross[0], cross[1] + 6, cross[2] - 6], hand: "fist", pole: [0.9, 1, 0] }],
      };
    },
  },
  // Turns to us, blank: "are you seeing this?"
  olharCamera: {
    emotion: "blank", view: "front",
    act: () => ({ frames: 16, keys: { "bones.head.rotation": [[0, 0], [5, 4, "easeOut"], [16, 3]], "bones.head.y": [[0, 0], [4, 3], [16, 2]] }, F: [{ f: 0, pose: "relaxed" }, { f: 16, pose: "relaxed" }], B: [{ f: 0, pose: "relaxed" }, { f: 16, pose: "relaxed" }] }),
  },
  // A stiff smile, shoulders up, a hand scratching the back of the head.
  sorrisoSemGraca: {
    emotion: { happy: 0.45, nervous: 0.55 }, fx: "sweat",
    act: () => ({
      frames: 24,
      keys: { "bones.head.y": [[0, 0], [5, 8, "easeOut"], [24, 7]], "bones.head.rotation": [[0, 0], [6, 6], [12, 3], [18, 6], [24, 4]], "bones.body.rotation": [[0, 0], [6, 3], [24, 2]] },
      F: [{ f: 0, pose: "relaxed" }, { f: 7, pose: "head", ease: "easeOut" }, { f: 11, pose: "head", dx: [0, -5, 3] }, { f: 15, pose: "head" }, { f: 19, pose: "head", dx: [0, -5, 3] }, { f: 24, pose: "head" }],
      B: [{ f: 0, pose: "relaxed" }, { f: 24, pose: "relaxed", dx: [0, -4, 6] }],
    }),
  },
  // Eyes roll, a wobble, then falls back stiff as a plank (about the feet) and bounces once.
  desmaio: {
    emotion: "dizzy", seq: [[10, "dead"]],
    place: { rotation: [[0, 0], [8, 6, "easeOut"], [12, 4], [22, -86, "easeIn"], [25, -80, "easeOut"], [28, -86, "easeIn"]], y: [[0, 0], [22, 0], [25, -14, "easeOut"], [28, 0, "easeIn"]] },
    act: (d) => {
      const u = up(d);
      return {
        frames: 30,
        keys: { "bones.head.rotation": [[0, 0], [8, 12], [12, -6], [22, -14, "easeIn"]], "bones.body.rotation": [[0, 0], [10, 4], [22, -4]] },
        F: [{ f: 0, pose: "relaxed" }, { f: 12, pose: "chest" }, { f: 22, at: u, hand: "open", ease: "easeIn", pole: [0.8, 1, -0.2] }, { f: 30, at: [u[0] + 10, u[1] + 20, u[2]], hand: "open", pole: [0.8, 1, -0.2] }],
        B: [{ f: 0, pose: "relaxed" }, { f: 22, at: [u[0], u[1] + 30, u[2] - 10], hand: "open", ease: "easeIn", pole: [0.8, 1, -0.2] }, { f: 30, at: [u[0] + 6, u[1] + 40, u[2] - 10], hand: "open", pole: [0.8, 1, -0.2] }],
      };
    },
  },
  // A crouch, a jump with both fists up, land and pump twice.
  comemoracao: {
    emotion: "excited", burst: "exclaim",
    place: { y: [[0, 0], [5, 0], [11, -110, "easeOut"], [17, 0, "easeIn"], [22, -40, "easeOut"], [27, 0, "easeIn"]] },
    act: (d) => {
      const u = up(d);
      return {
        frames: 30,
        keys: { "bones.hips.y": [[0, 0], [5, 16, "easeIn"], [9, -4, "easeOut"], [17, 12, "easeIn"], [20, 0], [27, 8], [30, 0]], "bones.head.rotation": [[0, 0], [5, 6], [11, -10, "backOut"], [30, -6]], "bones.body.rotation": [[0, 0], [5, 6], [11, -6], [30, -3]] },
        F: [{ f: 0, pose: "relaxed" }, { f: 5, pose: "closed", ease: "easeIn" }, { f: 10, at: u, hand: "fist", ease: "backOut", pole: [0.8, 1, -0.2] }, { f: 20, at: [u[0], u[1] + 40, u[2]], hand: "fist", pole: [0.8, 1, -0.2] }, { f: 24, at: u, hand: "fist", ease: "easeOut", pole: [0.8, 1, -0.2] }, { f: 30, at: u, hand: "fist", pole: [0.8, 1, -0.2] }],
        B: [{ f: 0, pose: "relaxed" }, { f: 5, pose: "closed", ease: "easeIn" }, { f: 11, at: u, hand: "fist", ease: "backOut", pole: [0.8, 1, -0.2] }, { f: 21, at: [u[0], u[1] + 40, u[2]], hand: "fist", pole: [0.8, 1, -0.2] }, { f: 25, at: u, hand: "fist", ease: "easeOut", pole: [0.8, 1, -0.2] }, { f: 30, at: u, hand: "fist", pole: [0.8, 1, -0.2] }],
      };
    },
  },
  // The double take: a calm glance away… then the snap back, eyes wide.
  duplaReacao: {
    emotion: "calm", seq: [[13, "surprised"]], burst: "exclaim", burstAt: 13,
    act: () => ({
      frames: 26,
      keys: { "bones.head.rotation": [[0, 0], [6, -8, "easeOut"], [11, -8], [14, 12, "easeOut"], [18, 6], [26, 7]], "bones.body.rotation": [[0, 0], [11, 0], [14, -8, "easeOut"], [26, -5]], "bones.head.y": [[0, 0], [12, 0], [14, -8, "easeOut"], [26, -4]] },
      F: [{ f: 0, pose: "relaxed" }, { f: 12, pose: "relaxed" }, { f: 15, pose: "open", ease: "easeOut" }, { f: 26, pose: "open" }],
      B: [{ f: 0, pose: "relaxed" }, { f: 26, pose: "relaxed" }],
    }),
  },
  // Pretending nothing happened: hands behind the back, eyes up, a little sway (whistling).
  disfarce: {
    emotion: { calm: 0.6, nervous: 0.4 },
    act: (d) => {
      const { sx, shy, T } = bodyMeasures(d);
      const back: [number, number, number] = [sx * 0.35, shy + T * 1.0, -T * 0.32];
      return {
        frames: 40, loop: false,
        keys: { "bones.head.rotation": [[0, 0], [8, -10, "easeOut"], [20, -6], [32, -10], [40, -8]], "bones.body.rotation": [[0, 0], [10, 3], [20, -3], [30, 3], [40, 0]], "bones.pupils.y": [[0, 0], [8, -6], [40, -6]] },
        F: [{ f: 0, pose: "relaxed" }, { f: 9, at: back, hand: "fist", ease: "easeOut" }, { f: 40, at: back, hand: "fist" }],
        B: [{ f: 0, pose: "relaxed" }, { f: 10, at: back, hand: "fist", ease: "easeOut" }, { f: 40, at: back, hand: "fist" }],
      };
    },
  },
  // Arms open to hug someone who is not there any more: closes on air, leans, stumbles forward.
  abracoVazio: {
    emotion: "happy", seq: [[14, "gape"]],
    place: { rotation: [[0, 0], [8, 6], [14, 16, "easeIn"], [20, 26, "easeOut"], [30, 4, "easeInOut"], [38, 0]], x: [[0, 0], [14, 30, "easeIn"], [22, 70, "easeOut"], [38, 80]] },
    act: (d) => {
      const { sx, shy, T } = bodyMeasures(d);
      const wide: [number, number, number] = [sx + T * 0.55, shy + T * 0.15, T * 0.75];
      const shut: [number, number, number] = [-sx * 0.35, shy + T * 0.25, T * 0.55];
      return {
        frames: 38,
        keys: { "bones.head.rotation": [[0, 0], [8, -4], [16, 8], [38, 2]], "bones.hips.y": [[0, 0], [16, 6], [24, 12], [38, 2]] },
        F: [{ f: 0, pose: "relaxed" }, { f: 8, at: wide, hand: "open", ease: "easeOut", pole: [0.8, 1, -0.2] }, { f: 14, at: shut, hand: "open", ease: "easeIn", pole: [0.8, 1, -0.2] }, { f: 24, at: wide, hand: "open", ease: "easeOut", pole: [0.8, 1, -0.2] }, { f: 38, pose: "relaxed" }],
        B: [{ f: 0, pose: "relaxed" }, { f: 9, at: wide, hand: "open", ease: "easeOut", pole: [0.8, 1, -0.2] }, { f: 15, at: shut, hand: "open", ease: "easeIn", pole: [0.8, 1, -0.2] }, { f: 25, at: wide, hand: "open", ease: "easeOut", pole: [0.8, 1, -0.2] }, { f: 38, pose: "relaxed" }],
      };
    },
  },
  // A spit-take: the head jerks forward with the mouth open, then recoils.
  cuspida: {
    emotion: "gape",
    act: () => ({
      frames: 18,
      keys: { "bones.head.rotation": [[0, 0], [3, -6, "easeIn"], [6, 14, "easeOut"], [12, 4], [18, 2]], "bones.body.rotation": [[0, 0], [3, -4], [6, 10, "easeOut"], [18, 3]], "bones.head.y": [[0, 0], [6, 4], [18, 0]] },
      F: [{ f: 0, pose: "relaxed" }, { f: 6, pose: "open", ease: "easeOut" }, { f: 18, pose: "open" }],
      B: [{ f: 0, pose: "relaxed" }, { f: 18, pose: "relaxed" }],
    }),
  },
  // Outraged: fists down, shoulders up, a forward lean and a stamp.
  indignado: {
    emotion: { angry: 0.7, fuming: 0.3 }, fx: "vein",
    act: (d) => {
      const { sx, shy, T } = bodyMeasures(d);
      const down: [number, number, number] = [sx + T * 0.12, shy + T * 1.0, T * 0.12];
      return {
        frames: 22,
        keys: { "bones.body.rotation": [[0, 0], [4, -4], [8, 10, "easeOut"], [22, 7]], "bones.head.y": [[0, 0], [8, 9, "easeOut"], [22, 8]], "bones.hips.y": [[0, 0], [6, -4], [9, 8, "easeIn"], [13, 4], [22, 5]], "bones.head.rotation": [[0, 0], [8, 8], [22, 6]] },
        F: [{ f: 0, pose: "relaxed" }, { f: 8, at: down, hand: "fist", ease: "easeOut" }, { f: 22, at: down, hand: "fist" }],
        B: [{ f: 0, pose: "relaxed" }, { f: 9, at: down, hand: "fist", ease: "easeOut" }, { f: 22, at: down, hand: "fist" }],
      };
    },
  },
  // Exaggerated crying: hands at the face, shoulders shaking.
  choro: {
    emotion: "crying", fx: "tears",
    act: (d) => {
      const { sx, shy, T } = bodyMeasures(d);
      const face: [number, number, number] = [sx * 0.15, shy - T * 0.42, T * 0.5];
      const k: [number, number, string?][] = [[0, 0]];
      for (let f = 6; f <= 36; f += 3) k.push([f, f % 6 ? 3 : -3]);
      return {
        frames: 36,
        keys: { "bones.head.y": [[0, 0], ...k.slice(1).map(([f, v]) => [f, 6 + v] as [number, number])], "bones.body.rotation": [[0, 0], [8, 8], [36, 8]], "bones.head.rotation": [[0, 0], [8, 10], [36, 10]] },
        F: [{ f: 0, pose: "relaxed" }, { f: 7, at: face, hand: "open", ease: "easeOut", on: "head" }, { f: 36, at: face, hand: "open", on: "head" }],
        B: [{ f: 0, pose: "relaxed" }, { f: 8, at: [face[0], face[1] + 4, face[2] - 4], hand: "open", ease: "easeOut", on: "head" }, { f: 36, at: [face[0], face[1] + 4, face[2] - 4], hand: "open", on: "head" }],
      };
    },
  },
  // The delayed reaction: nothing for half a second… then the jolt.
  reacaoAtrasada: {
    emotion: "blank", seq: [[14, "scared"]], fx: "sweat",
    act: (d) => {
      const { sx, shy, T } = bodyMeasures(d);
      const u: [number, number, number] = [sx + T * 0.25, shy + T * 0.1, T * 0.55];
      return {
        frames: 30,
        keys: { "bones.body.rotation": [[0, 0], [14, 0], [17, -12, "easeOut"], [30, -7]], "bones.hips.y": [[0, 0], [14, 0], [17, -4, "easeOut"], [30, 8]], "bones.head.y": [[0, 0], [14, 0], [17, 9, "easeOut"], [30, 8]] },
        F: [{ f: 0, pose: "relaxed" }, { f: 14, pose: "relaxed" }, { f: 17, at: u, hand: "open", ease: "easeOut", pole: [0.8, 1, -0.2] }, { f: 30, at: u, hand: "open", pole: [0.8, 1, -0.2] }],
        B: [{ f: 0, pose: "relaxed" }, { f: 14, pose: "relaxed" }, { f: 18, at: u, hand: "open", ease: "easeOut", pole: [0.8, 1, -0.2] }, { f: 30, at: u, hand: "open", pole: [0.8, 1, -0.2] }],
      };
    },
  },
  // The priest/the photographer noticing danger: a lean in, eyes wide, a finger up.
  alerta: {
    emotion: "surprised", burst: "exclaim",
    act: () => ({
      frames: 16,
      keys: { "bones.body.rotation": [[0, 0], [4, 7, "easeOut"], [16, 5]], "bones.head.y": [[0, 0], [4, -6, "easeOut"], [16, -4]] },
      F: [{ f: 0, pose: "relaxed" }, { f: 5, pose: "point", ease: "easeOut" }, { f: 16, pose: "point" }],
      B: [{ f: 0, pose: "relaxed" }, { f: 16, pose: "relaxed" }],
    }),
  },
};

/** Life: a breathing, swaying loop so nobody stands frozen between beats (4 variants by seed). */
export function lifeClip(variant: number): ActSpec {
  const v = variant % 4;
  const a = [2.4, 1.6, 3.0, 2.0][v]!, b = [1.2, 1.8, 0.8, 1.5][v]!, p = [0, 20, 40, 60][v]!;
  const F = 120;
  const k = (amp: number, ph: number, per: number) => Array.from({ length: 9 }, (_, i) => { const f = (i * F) / 8; return [f, Math.round(amp * Math.sin((2 * Math.PI * (f + ph)) / per) * 100) / 100, "easeInOut"] as [number, number, string]; });
  return {
    frames: F, loop: true,
    keys: { "bones.head.rotation": k(a, p, 120) as never, "bones.body.rotation": k(b, p + 30, 120) as never, "bones.hips.y": k(1.6, p, 60) as never },
  };
}
