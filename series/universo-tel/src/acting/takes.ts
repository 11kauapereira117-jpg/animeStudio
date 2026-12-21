/**
 * Exaggerated "takes" (V6 caras e bocas): eight cartoon reactions for jokes and turns of the
 * narration. Same shape as the comic library (kit emotion + authored clip + face/graphic effects),
 * pushed further: big head snaps, jitters and hops. Use as `{"do":"take","actor":…,"name":…}`:
 * the builder plays the reaction and adds the take's accents (2 impact frames + a pop); the shot
 * itself should be a close with a 6–8 % push-in, cut within 0.3 s of the line.
 *
 *   olhosSaltando  eyes pop: the head snaps back, a fright burst
 *   queixoCaido    jaw drop: mouth gaping, the head sinks, arms dangle
 *   suorJorrando   sweat gushing: scared face, sweat drops spraying, a gulp
 *   tremida        trembling: a fast jitter of the whole body
 *   olhosEspiral   dizzy spiral eyes: a circling head, stars
 *   veiaSaltando   popping vein: fuming face, shoulders up, a shake of rage
 *   bocaTorta      crooked mouth: a smug sneer with a head tilt
 *   sustoPulo      fright jump: crouch, jump with arms flung, land
 */
import type { ComicReaction } from "./comic";
import { bodyMeasures } from "./hands";
import { scareJump } from "./clips7";

type Doc = Record<string, any>;
const jitter = (amp: number, frames: number, per = 2) => Array.from({ length: Math.floor(frames / per) + 1 }, (_, i) => [i * per, i === 0 ? 0 : (i % 2 ? amp : -amp) * (1 - (i * per) / (frames + per)), "linear"] as [number, number, string]);

export const TAKES: Record<string, ComicReaction> = {
  olhosSaltando: {
    emotion: "surprised", burst: "wideEyes", burstAt: 1,
    act: () => ({ frames: 18, keys: { "bones.head.rotation": [[0, 0], [2, -16, "easeOut"], [5, -10], [18, -6]], "bones.head.y": [[0, 0], [2, -14, "easeOut"], [6, -6], [18, -4]], "bones.body.rotation": [[0, 0], [2, -8, "easeOut"], [18, -4]] }, F: [{ f: 0, pose: "relaxed" }, { f: 3, pose: "open", ease: "easeOut" }, { f: 18, pose: "open" }], B: [{ f: 0, pose: "relaxed" }, { f: 3, pose: "open", ease: "easeOut" }, { f: 18, pose: "open" }] }),
  },
  queixoCaido: {
    emotion: "gape",
    act: () => ({ frames: 20, keys: { "bones.head.y": [[0, 0], [4, 12, "easeOut"], [8, 8], [20, 10]], "bones.head.rotation": [[0, 0], [4, 6], [20, 4]], "bones.body.rotation": [[0, 0], [5, 6], [20, 5]] }, F: [{ f: 0, pose: "relaxed" }, { f: 20, pose: "relaxed" }], B: [{ f: 0, pose: "relaxed" }, { f: 20, pose: "relaxed" }] }),
  },
  suorJorrando: {
    emotion: "scared", fx: "sweat", burst: "sweat", burstAt: 1,
    act: () => ({ frames: 24, keys: { "bones.head.rotation": jitter(3, 24) as never, "bones.body.rotation": [[0, 0], [4, -4], [24, -3]], "bones.hips.y": [[0, 0], [4, 4], [24, 3]] }, F: [{ f: 0, pose: "relaxed" }, { f: 4, pose: "chest", ease: "easeOut" }, { f: 24, pose: "chest" }], B: [{ f: 0, pose: "relaxed" }, { f: 24, pose: "relaxed" }] }),
  },
  tremida: {
    emotion: "scared",
    act: (d: Doc) => { const { T } = bodyMeasures(d) as any; return { frames: 28, keys: { "bones.body.rotation": jitter(5, 28) as never, "bones.head.rotation": jitter(-6, 28) as never, "bones.hips.y": [[0, 0], [3, T * 0.06], [28, T * 0.05]] }, F: [{ f: 0, pose: "relaxed" }, { f: 3, pose: "chest", ease: "easeOut" }, { f: 28, pose: "chest" }], B: [{ f: 0, pose: "relaxed" }, { f: 3, pose: "chest", ease: "easeOut" }, { f: 28, pose: "chest" }] }; },
  },
  olhosEspiral: {
    emotion: "dizzy", burst: "confusion",
    act: () => ({ frames: 32, loop: false, keys: { "bones.head.rotation": [[0, 0], [6, 10], [12, -8], [18, 9], [24, -7], [32, 4]], "bones.body.rotation": [[0, 0], [8, 5], [16, -5], [24, 4], [32, 0]] }, F: [{ f: 0, pose: "relaxed" }, { f: 32, pose: "relaxed" }], B: [{ f: 0, pose: "relaxed" }, { f: 32, pose: "relaxed" }] }),
  },
  veiaSaltando: {
    emotion: { angry: 0.6, fuming: 0.4 }, fx: "vein", burst: "anger", burstAt: 2,
    act: (d: Doc) => { const { sx, shy, T } = bodyMeasures(d) as any; const fist: [number, number, number] = [sx + T * 0.1, shy + T * 0.35, T * 0.3]; return { frames: 24, keys: { "bones.head.y": [[0, 0], [4, 10, "easeOut"], [24, 8]], "bones.body.rotation": jitter(3, 24) as never, "bones.head.rotation": [[0, 0], [4, 10], [24, 8]] }, F: [{ f: 0, pose: "relaxed" }, { f: 5, at: fist, hand: "fist", ease: "easeOut" }, { f: 24, at: fist, hand: "fist" }], B: [{ f: 0, pose: "relaxed" }, { f: 5, at: fist, hand: "fist", ease: "easeOut" }, { f: 24, at: fist, hand: "fist" }] }; },
  },
  bocaTorta: {
    emotion: { annoyed: 0.5, smug: 0.5 },
    act: () => ({ frames: 16, keys: { "bones.head.rotation": [[0, 0], [4, -12, "easeOut"], [16, -10]], "bones.body.rotation": [[0, 0], [4, -4], [16, -3]] }, F: [{ f: 0, pose: "relaxed" }, { f: 16, pose: "relaxed" }], B: [{ f: 0, pose: "relaxed" }, { f: 16, pose: "relaxed" }] }),
  },
  sustoPulo: { emotion: "scared", burst: "scare", burstAt: 6, act: (d: Doc) => scareJump(d) },
};
