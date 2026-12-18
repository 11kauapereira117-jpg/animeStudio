/**
 * The sneeze — the series' recurring gag (episode 1: every sneeze sends you back to your ex).
 * Any character (it is written from the body's own measures). Frames at 30 fps; the SNAP (the
 * "-TCHIM") is at frame `SNEEZE_HIT`, so a beat placed on the narration's "ATCHIM" starts the clip
 * `SNEEZE_HIT` frames earlier.
 *
 *   0–8    the itch: nose wrinkles, the head tips back a little, the near hand rises towards the face
 *   8–14   "ah…": a bigger lean back, chest up, eyes half shut, mouth opening, on tiptoe of the moment
 *   14–17  "ah…!": the last, deepest wind-up (a held breath: anticipation is the joke)
 *   18     -TCHIM: everything snaps forward in 2 frames — head down, torso folded, knees give, hand
 *          to the mouth — the strongest pose of the clip
 *   19–34  recoil and settle, a little dazed
 */
import type { ActSpec } from "./author";
import { bodyMeasures } from "./hands";

export const SNEEZE_HIT = 18;

export function sneeze(doc: Record<string, any>): ActSpec {
  const { sx, mouth, T } = bodyMeasures(doc);
  const nose: [number, number, number] = [sx * 0.15, mouth[1] - T * 0.05, mouth[2] + T * 0.26];
  return {
    frames: 34,
    keys: {
      "bones.head.rotation": [[0, 0], [8, -6, "sineInOut"], [11, -4], [17, -16, "easeIn"], [19, 18, "easeOut"], [22, 14], [34, 2, "sineOut"]],
      "bones.head.y": [[0, 0], [17, -4, "easeIn"], [19, 6, "easeOut"], [34, 0, "sineOut"]],
      "bones.body.rotation": [[0, 0], [8, -3], [11, -2], [17, -9, "easeIn"], [19, 14, "easeOut"], [23, 10], [34, 1, "sineOut"]],
      "bones.hips.y": [[0, 0], [17, -6, "easeIn"], [19, 12, "easeOut"], [24, 9], [34, 0, "sineOut"]],
      "parts.eyes.variant": [[0, "open"], [8, "half"], [14, "closed"], [26, "half"], [32, "open"]],
      "parts.mouth.morph.gape": [[0, 0], [8, 0.3], [11, 0.15], [17, 1, "easeIn"], [19, 0.6], [21, 0.1], [34, 0]],
    },
    F: [
      { f: 0, pose: "relaxed" },
      { f: 12, at: [nose[0] + T * 0.1, nose[1] + T * 0.25, nose[2]], ease: "sineInOut", hand: "open", pole: [0.6, 1, -0.2] },
      { f: 17, at: [nose[0] + T * 0.08, nose[1] + T * 0.2, nose[2] + T * 0.04], hand: "open", pole: [0.6, 1, -0.2] },
      { f: 19, pose: "mouth", ease: "easeOut" },
      { f: 26, pose: "mouth" },
      { f: 34, pose: "relaxed", ease: "sineInOut" },
    ],
  };
}
