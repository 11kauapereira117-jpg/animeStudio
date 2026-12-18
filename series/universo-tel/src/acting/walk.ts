/**
 * Walk-cycle finishing for the D characters (a series-side copy: the kit's clip is left as it is).
 *
 * The kit walk eases each swinging foot to rest *relative to the body* as it lands, so in the scene
 * the foot still travels at the body's speed when it touches down and stops dead a frame later: a
 * small skid at every step. Here the swing reaches a little past its contact mark and is pulled back
 * over its last frames at exactly the planted rate, so the foot is still in the world while it sets
 * down (a real step: reach, then plant).
 */
import type { ToonDoc } from "@anime-studio/core";

type Key = [number, number, string?];

/** Seconds before contact over which the landing foot is already still in the world. */
const SET_DOWN = 0.04;

export function plantSteps(doc: ToonDoc, clipName = "walk"): ToonDoc {
  const clip = doc.clips?.[clipName];
  if (!clip) return doc;
  const tracks = { ...clip.tracks } as Record<string, Key[]>;
  for (const ch of Object.keys(tracks).filter((k) => /^ik\.foot[FB]\.x$/.test(k))) {
    const keys = tracks[ch]!;
    // The planted stretch: the one linear key run (the foot moving back at the body's speed).
    const li = keys.findIndex((k, i) => i > 0 && k[2] === "linear");
    if (li < 1) continue;
    const [t0, x0] = keys[li - 1]!, [t1, x1] = keys[li]!;
    const rate = (x1 - x0) / (t1 - t0); // < 0: the foot slides back under the body
    // The contact key: where the planted stretch starts (wrapping round the loop).
    const ci = li - 1;
    const tc = ci === 0 ? clip.duration : t0;
    const reach: Key = [+(tc - SET_DOWN).toFixed(4), +(x0 - rate * SET_DOWN).toFixed(3)];
    const out = keys.map((k) => [...k] as Key);
    if (ci === 0) {
      // contact at 0 (= the loop's end): the last key is the contact again.
      const last = out[out.length - 1]!;
      out.splice(out.length - 1, 0, reach);
      last[2] = "linear";
    } else {
      out.splice(ci, 0, reach);
      out[ci + 1]![2] = "linear";
    }
    tracks[ch] = out;
  }
  return { ...doc, clips: { ...doc.clips, [clipName]: { ...clip, tracks } } } as ToonDoc;
}
