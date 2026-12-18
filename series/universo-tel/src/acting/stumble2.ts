/**
 * Stage 3 version of the trip (a copy: `stumble.ts` stays as the Stage 2 test used it). Same
 * world-space feet and root; a longer gag on top:
 *
 *  f0–f10  toe caught, pitch over, lunge over the curb (as stumble.ts)
 *  f4–f19  arms flail with the phone still in the hand; f21 it slips out at the top of a fling,
 *          ahead of the face (never across it)
 *  f21–f36 windmilling with open hands; the caught foot steps up (f29–f36, its lift eased into
 *          the landing so the knee does not snap straight)
 *  f36–f54 balance back; eyes and head follow the phone up and down; hands rise, ready
 *  f58     the catch: both hands snap to the phone, the body leans into it and the knees give
 *          (weight onto the front foot, absorbed by f64)
 *  f64–f76 phone to the chest, relief; a quick glance to see if anyone saw (head turn: scene lookAt)
 *  f80–f94 two tugs at the jacket hem, chest out, chin up
 *  f94–    the comic hold: "nothing happened"
 */
/**
 * (Stage 2 notes) The trip at a curb and the recovery, choreographed in WORLD space and converted to the rig's
 * channels — so the feet are planted exactly where they land (no sliding) and the body is carried by
 * them:
 *
 *  f0      the swinging foot's toe hits the curb face and stops; the body keeps its momentum
 *  f0–f10  the torso pitches over (easeIn: falling accelerates); the back foot pushes off and swings
 *          high over the curb into a long lunge onto the sidewalk; hips drop (knees bend)
 *  f7      arms fling up — the phone leaves the hand
 *  f10–f28 teetering over the front foot: the torso wobbles (overshoots, smaller each time), the arms
 *          windmill round the sides; f24 the phone is caught in both hands (a bobble at f26)
 *  f28–f36 the caught foot steps up beside the other; the torso swings back past upright (overcorrection)
 *  f36–f50 balance recovered: the phone clutched to the chest, the body settles
 *  f50–f62 he tugs his jacket straight twice, chest out, chin up — "nothing happened"
 *  f62–    back to the phone as if nothing happened
 */
import { normalizeTrack, sampleTrack, type Ease } from "@anime-studio/core";
import { type ActSpec, type HandKey, FPS } from "./author";
import { bodyMeasures } from "./hands";

type Doc = Record<string, any>;
type Foot = "F" | "B";
/** world_dx / scale = a × ik.x + b (the rig's view projects the foot's forward offset). */
export type FootMap = Record<Foot, { a: number; b: number }>;

export interface StumbleIn {
  doc: Doc;
  /** Actor scale and the foot mapping for its view. */
  scale: number;
  map: FootMap;
  /** Placement at the trip frame and its speed (px per frame). */
  px0: number;
  py0: number;
  v0: number;
  /** The walk's channels at the trip frame. */
  ik: Record<Foot, { x: number; y: number }>;
  hipsY: number;
  bodyRot: number;
  /** The foot in the air (it catches the curb). */
  swing: Foot;
  floor: number;
  curbH: number;
  /** Frames from the trip to the end of the scene. */
  frames: number;
}

export interface StumbleOut {
  clip: ActSpec;
  curbX: number;
  /** Placement per frame from the trip. */
  px: number[];
  py: number[];
  /** Where each foot is in the world per frame (ground contact point x, ground y, lift). */
  feet: Record<Foot, { x: number; y: number; planted: boolean }[]>;
  release: number;
  catchAt: number;
}

type KF = [number, number, Ease?][];
const curve = (keys: KF) => {
  const tr = normalizeTrack(keys.map(([f, v, e]) => (e ? [f / FPS, v, e] : [f / FPS, v])) as never);
  return (f: number) => Number(sampleTrack(tr, f / FPS));
};
const smooth = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * u));

export function stumble2(o: StumbleIn): StumbleOut {
  const { doc, scale: s, map, px0, py0, v0, floor, curbH, frames: N } = o;
  const S = o.swing, P: Foot = S === "F" ? "B" : "F";
  const { sx, shy, T, reach } = bodyMeasures(doc);
  const footX = (f: Foot, ikx: number, px: number) => px + s * (map[f].a * ikx + map[f].b);
  const ikOf = (f: Foot, X: number, px: number) => ((X - px) / s - map[f].b) / map[f].a;
  // The toe is about a foot's length ahead of the ankle (the foot bone, projected).
  const toe = 36 * s * Math.abs(map[S].a);
  const xs0 = footX(S, o.ik[S].x, px0), xp0 = footX(P, o.ik[P].x, px0);
  // (and always ahead of the planted foot's toe: no foot inside the curb)
  const curbX = Math.round(Math.max(xs0 + toe + v0 * 1.2, xp0 + toe + 6 * s));
  const sStop = curbX - toe - 2;
  const pLand = curbX + 66 * s;
  const sLand = pLand + 18 * s;
  const up = floor - curbH;

  // Root (placement) x: momentum carries it on, it settles between the feet.
  const rx = curve([
    [0, px0], [4, px0 + v0 * 3.6, "linear"], [10, (sStop + pLand) / 2 + 12 * s, "sineOut"], [15, (sStop + pLand) / 2 + 22 * s],
    [20, (sStop + pLand) / 2 + 8 * s], [25, (sStop + pLand) / 2 + 16 * s], [29, (sStop + pLand) / 2 + 10 * s],
    [36, (pLand + sLand) / 2 - 6 * s, "sineInOut"], [42, (pLand + sLand) / 2 + 2 * s], [48, (pLand + sLand) / 2],
  ]);
  // Root y: on the low ground while a foot is down there, up with the second foot.
  const ry = curve([[0, py0], [29, floor, "linear"], [36, up, "sineInOut"], [N, up, "linear"]]);

  const px: number[] = [], py: number[] = [];
  const feet: StumbleOut["feet"] = { F: [], B: [] };
  const ik: Record<string, [number, number, Ease?][]> = { "ik.footF.x": [], "ik.footF.y": [], "ik.footB.x": [], "ik.footB.y": [] };
  for (let f = 0; f <= N; f++) {
    const x = rx(f), y = ry(f);
    px.push(x);
    py.push(y);
    // The caught foot: one more frame of travel, stopped at the curb face, dropped to the ground; at
    // f29–f36 it steps up beside the other.
    let sX: number, sG: number, sLift: number;
    if (f <= 1) { sX = xs0 + (sStop - xs0) * f; sG = floor; sLift = -o.ik[S].y * s * (1 - f * 0.4); }
    else if (f < 29) { sX = sStop; sG = floor; sLift = Math.max(0, -o.ik[S].y * s * 0.6 * (1 - (f - 1) / 3)); }
    else if (f < 36) { const u = smooth((f - 29) / 7); sX = sStop + (sLand - sStop) * u; sG = floor + (up - floor) * u; sLift = Math.sin(Math.PI * smooth(Math.min(1, (f - 29) / 7))) * (curbH + 30 * s) - (up - floor) * u * 0; }
    else { sX = sLand; sG = up; sLift = 0; }
    // The back foot: planted until it pushes off at f3, a high swing over the curb, lands at f10.
    let pX: number, pG: number, pLift: number;
    if (f < 3) { pX = xp0; pG = floor; pLift = 0; }
    else if (f < 10) { const u = smooth((f - 3) / 7); pX = xp0 + (pLand - xp0) * u; pG = floor + (up - floor) * u; pLift = Math.sin(Math.PI * ((f - 3) / 7)) * (curbH * 0.6 + 34 * s); }
    else { pX = pLand; pG = up; pLift = 0; }
    const put = (ft: Foot, X: number, G: number, lift: number) => {
      ik[`ik.foot${ft}.x`].push([f, Math.round(ikOf(ft, X, x) * 100) / 100, "linear"]);
      ik[`ik.foot${ft}.y`].push([f, Math.round(((G - lift - y) / s) * 100) / 100, "linear"]);
      feet[ft].push({ x: X, y: G - lift, planted: lift < 0.5 });
    };
    put(S, sX, sG, sLift);
    put(P, pX, pG, pLift);
  }

  // Hand places (body space, x outward): flailing round the sides.
  // (Up and AHEAD of the face: seen from the side, a hand thrown up beside the head would cross it.)
  // (Stage 3: the face sits at z ≈ 0.4 reach; at face height the hand stays ≥ 0.7 reach in front of
  // it, and it rises only once it is out in front — it never sweeps across the mouth or the eyes.)
  const flingUp: [number, number, number] = [sx * 0.3, shy - reach * 0.68, reach * 0.7];
  const backLow: [number, number, number] = [sx + reach * 0.45, shy + T * 0.65, -reach * 0.42];
  const upFwd: [number, number, number] = [sx + reach * 0.2, shy - reach * 0.15, reach * 0.78];
  const outLow: [number, number, number] = [sx + reach * 0.6, shy + T * 0.45, reach * 0.05];
  const backUp: [number, number, number] = [sx + reach * 0.42, shy - reach * 0.25, -reach * 0.5];
  const high: [number, number, number] = [sx + reach * 0.3, shy - reach * 0.82, -reach * 0.42];
  const fwdLow: [number, number, number] = [sx + reach * 0.35, shy + T * 0.7, reach * 0.42];
  const catchF: [number, number, number] = [sx * 0.15, shy + T * 0.32, reach * 0.66];
  const catchB: [number, number, number] = [-sx * 0.05, shy + T * 0.46, reach * 0.62];
  const pole: [number, number, number] = [0.6, 0.8, -0.3];
  const ready: [number, number, number] = [sx * 0.2, shy - T * 0.05, reach * 0.78];
  const readyB: [number, number, number] = [-sx * 0.1, shy + T * 0.08, reach * 0.74];
  const R = 21, C = 58;
  const F: HandKey[] = [
    { f: 0, pose: "phone", dx: [0, 32, -6] },
    { f: 4, at: upFwd, hand: "grip", pole, ease: "sineIn" },
    { f: 8, at: backLow, hand: "grip", pole: [0.5, 1, -0.6], ease: "sineInOut" },
    { f: 12, at: outLow, hand: "grip", pole: [0.6, 1, -0.2] },
    { f: 16, at: upFwd, hand: "grip", pole, ease: "sineInOut" },
    { f: R - 1, at: flingUp, hand: "grip", pole, ease: "easeOut" },
    { f: R, at: flingUp, hand: "open", pole },
    { f: 25, at: backLow, hand: "open", pole: [0.5, 1, -0.6] },
    { f: 29, at: upFwd, hand: "open", pole, ease: "sineInOut" },
    { f: 33, at: outLow, hand: "open", pole: [0.6, 1, -0.2] },
    { f: 40, at: outLow, hand: "open", pole: [0.6, 1, -0.2] },
    { f: 48, at: ready, hand: "open", pole: [0.5, 1, -0.4], ease: "sineInOut" },
    { f: 54, at: [ready[0], ready[1] + 10, ready[2]], hand: "open", pole: [0.5, 1, -0.4] },
    { f: C, at: catchF, hand: "grip", pole: [0.5, 1, -0.4], ease: "easeOut" },
    { f: C + 3, at: [catchF[0], catchF[1] + 12, catchF[2] - 4], hand: "grip", pole: [0.5, 1, -0.4], ease: "easeOut" },
    { f: C + 6, at: catchF, hand: "grip", pole: [0.5, 1, -0.4] },
    { f: 66, pose: "chest", hand: "grip", ease: "sineInOut" },
    { f: 76, pose: "chest", hand: "grip" },
    { f: 80, pose: "hem", hand: "grip", ease: "easeOut" },
    { f: 83, pose: "hem", dx: [0, 14, 0], hand: "grip", ease: "easeOut" },
    { f: 86, pose: "hem", dx: [0, 2, 0], hand: "grip" },
    { f: 89, pose: "hem", dx: [0, 18, 0], hand: "grip", ease: "easeOut" },
    { f: 92, pose: "hem", dx: [0, 6, 0], hand: "grip" },
    { f: 100, pose: "phone", ease: "sineInOut" },
    { f: N, pose: "phone" },
  ];
  const B: HandKey[] = [
    { f: 0, pose: "relaxed", dx: [0, -6, 6] },
    { f: 4, at: backUp, hand: "open", pole: [0.5, 1, -0.5], ease: "sineIn" },
    { f: 8, at: high, hand: "open", pole, ease: "easeOut" },
    { f: 13, at: fwdLow, hand: "open", pole: [0.5, 1, -0.3] },
    { f: 17, at: backUp, hand: "open", pole: [0.5, 1, -0.5] },
    { f: 22, at: high, hand: "open", pole },
    { f: 27, at: fwdLow, hand: "open", pole: [0.5, 1, -0.3] },
    { f: 32, at: outLow, hand: "open", pole: [0.6, 1, -0.2] },
    { f: 40, at: outLow, hand: "open", pole: [0.6, 1, -0.2] },
    { f: 48, at: readyB, hand: "open", pole: [0.5, 1, -0.4], ease: "sineInOut" },
    { f: 54, at: [readyB[0], readyB[1] + 10, readyB[2]], hand: "open", pole: [0.5, 1, -0.4] },
    { f: C, at: catchB, hand: "open", pole: [0.5, 1, -0.4], ease: "easeOut" },
    { f: C + 6, at: catchB, hand: "open", pole: [0.5, 1, -0.4] },
    { f: 66, pose: "chest", dx: [-16, 6, 10], ease: "sineInOut" },
    { f: 76, pose: "chest", dx: [-16, 6, 10] },
    { f: 80, pose: "hem", hand: "fist", ease: "easeOut" },
    { f: 83, pose: "hem", dx: [0, 14, 0], hand: "fist", ease: "easeOut" },
    { f: 86, pose: "hem", dx: [0, 2, 0], hand: "fist" },
    { f: 89, pose: "hem", dx: [0, 18, 0], hand: "fist", ease: "easeOut" },
    { f: 92, pose: "hem", dx: [0, 6, 0], hand: "fist" },
    { f: 100, pose: "relaxed", ease: "sineInOut" },
    { f: N, pose: "relaxed" },
  ];
  // Weight: the hips drop into the lunge, rise as balance comes back, dip again into the catch
  // (knees absorbing it) and settle; the chest leans into the catch, then puffs out for the pose.
  const hips: KF = [[0, o.hipsY], [4, 8], [10, 20, "easeOut"], [14, 22], [20, 15], [25, 19], [30, 14], [36, 8], [44, 2], [52, 3], [56, 8], [C, 15, "easeOut"], [C + 4, 11], [68, 4], [80, 0], [86, -2], [92, -3], [N, -2]];
  const body: KF = [[0, o.bodyRot], [3, 10, "easeIn"], [7, 26, "easeIn"], [10, 31, "easeOut"], [12, 29], [15, 33], [19, 19], [22, 25], [26, 12], [30, 4], [33, -9, "easeOut"], [37, -3], [41, -5], [46, -2], [52, 4], [56, 13, "easeIn"], [C, 16], [C + 4, 9, "easeOut"], [68, 2], [80, 0], [84, -5, "easeOut"], [92, -7], [N, -7, "linear"]];
  // Eyes on the phone: up while it rises, down as it falls into the hands; a glance; chin up.
  const head: KF = [[0, -4], [3, -16, "easeOut"], [10, -24], [15, -26], [21, -20], [30, -26], [38, -30, "sineOut"], [46, -18], [54, -2], [C, 8, "easeOut"], [64, 4], [70, 0], [76, 2], [84, -10, "easeOut"], [N, -10, "linear"]];
  const headY: KF = [[0, 2], [4, 8, "easeOut"], [30, 6], [40, 0], [C, 4], [68, 0], [84, -3], [N, -3]];
  const pupils: KF = [[0, 0], [4, -2], [21, -4], [38, -5], [50, -1], [C, 3], [66, 0], [84, -1], [N, -1]];
  const clip: ActSpec = {
    frames: N,
    keys: {
      ...ik,
      "bones.hips.y": hips, "bones.body.rotation": body, "bones.head.rotation": head, "bones.head.y": headY, "bones.pupils.y": pupils,
      "parts.eyes.variant": [[0, "wide"], [R, "wide"], [36, "open"], [C, "squeeze"], [C + 3, "open"], [66, "half"], [72, "open"], [84, "half"], [N, "half"]],
    },
    F, B,
  };
  return { clip, curbX, px, py, feet, release: R, catchAt: C };
}
