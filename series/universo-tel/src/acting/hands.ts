/**
 * The hand pose library: where a hand goes for each everyday action, written against the rig's own
 * body measures (shoulder, torso, chest, mouth, ear) so the same pose fits Tel, Nina and Seu Otávio.
 * Each pose is a 3D target in body space (x: the character's left is +, its right −; y down; z
 * forward), the elbow's direction (`pole`), the hand drawing, and what carries the target (`on`):
 * a hand on the head follows the head's nod, a hand on the chest the torso's lean.
 *
 * Contact points: `phone`, `paper` and `cup` put the palm where the kit's `holdFit` grips the prop
 * (the prop is attached to the hand anchor with `grab`, so it can never float or lag); `head`,
 * `chest` and `mouth` rest the palm ON the surface (the point is pushed just outside it, never in).
 */
import { rig3dPoint, rig3dPose } from "@anime-studio/core";

export type V3 = [number, number, number];
export type HandName = "relaxed" | "open" | "closed" | "point" | "wave" | "phone" | "paper" | "cup" | "head" | "chest" | "mouth" | "hem";
export interface HandPose {
  at: V3;
  on: "world" | "body" | "head";
  pole: V3;
  hand: "open" | "fist" | "point" | "grip";
}

/** Names in the order of the reference sheet, with their pt-BR labels. */
export const HAND_NAMES: HandName[] = ["relaxed", "open", "closed", "point", "wave", "phone", "paper", "cup", "head", "chest", "mouth", "hem"];
export const HAND_LABEL: Record<HandName, string> = {
  relaxed: "relaxada", open: "aberta", closed: "fechada", point: "apontando", wave: "acenando", phone: "celular",
  paper: "papel", cup: "copo", head: "na cabeça", chest: "no peito", mouth: "na boca", hem: "ajeita a roupa",
};

type Doc = Record<string, any>;

function measures(doc: Doc) {
  const rest = rig3dPose(doc as never, {});
  const sh = rest.armF1.from;
  const l1 = Math.hypot(rest.armF1.to[0] - sh[0], rest.armF1.to[1] - sh[1], rest.armF1.to[2] - sh[2]);
  const l2 = Math.hypot(rest.armF2.to[0] - rest.armF2.from[0], rest.armF2.to[1] - rest.armF2.from[1], rest.armF2.to[2] - rest.armF2.from[2]);
  const P = (n: string) => rig3dPoint(doc as never, {}, n) as V3;
  return { sx: Math.abs(sh[0]), shy: sh[1], T: rest.hips.from[1] - sh[1], hipY: rest.hips.from[1], reach: l1 + l2, chest: P("chest"), mouth: P("mouth"), ear: P("ear"), eye: P("eye") };
}

const cache = new WeakMap<Doc, ReturnType<typeof measures>>();
/** The body measures the poses are written against (cached per rig). */
export const bodyMeasures = (doc: Doc) => m(doc);
const m = (doc: Doc) => {
  let v = cache.get(doc);
  if (!v) cache.set(doc, (v = measures(doc)));
  return v;
};

/** The library: `sd` is the side (−1 the near/front arm `F`, +1 the far arm `B`). */
export const HAND_POSES: Record<HandName, (doc: Doc, sd: number) => HandPose> = {
  // Hanging with the elbow softly bent and the hand a little forward of the thigh (never a straight tube).
  relaxed: (d, sd) => { const { sx, shy, T } = m(d); return { at: [sd * (sx + 9), shy + T * 1.17, T * 0.3], on: "body", pole: [sd * 0.3, 1, -0.8], hand: "open" }; },
  // Palm offered up and out (explaining, "here!").
  open: (d, sd) => { const { sx, shy, T } = m(d); return { at: [sd * (sx + T * 0.55), shy + T * 0.5, T * 0.8], on: "body", pole: [sd * 0.5, 1, -0.6], hand: "open" }; },
  // A tense fist by the hip.
  closed: (d, sd) => { const { sx, shy, T } = m(d); return { at: [sd * (sx + 4), shy + T * 1.08, T * 0.22], on: "body", pole: [sd * 0.4, 1, -0.7], hand: "fist" }; },
  // Index pointing straight ahead at shoulder height.
  point: (d, sd) => { const { sx, shy, T, reach } = m(d); return { at: [sd * (sx + reach * 0.5), shy + T * 0.05, reach * 0.72], on: "body", pole: [sd * 0.3, 1, -0.4], hand: "point" }; },
  // Raised beside the head (never in front of the face), elbow out to the side.
  wave: (d, sd) => { const { sx, shy, reach } = m(d); return { at: [sd * (sx + reach * 0.45), shy - reach * 0.52, reach * 0.2], on: "body", pole: [sd, 0.9, 0], hand: "open" }; },
  // Phone held in front of the lower chest, elbow down by the side (ergonomic texting hold).
  phone: (d, sd) => { const { sx, shy, T } = m(d); return { at: [sd * sx * 0.05, shy + T * 0.48, T * 0.62], on: "body", pole: [sd * 0.5, 1, -0.5], hand: "grip" }; },
  // A sheet or book pinched at its side edge, in front of the chest.
  paper: (d, sd) => { const { sx, shy, T } = m(d); return { at: [sd * sx * 0.38, shy + T * 0.42, T * 0.6], on: "body", pole: [sd * 0.5, 1, -0.3], hand: "grip" }; },
  // A cup held by its handle at chest height.
  cup: (d, sd) => { const { sx, shy, T } = m(d); return { at: [sd * sx * 0.5, shy + T * 0.62, T * 0.62], on: "body", pole: [sd * 0.5, 1, -0.4], hand: "grip" }; },
  // Palm on the back of the head behind the ear (the embarrassed scratch): the elbow up and out.
  head: (d, sd) => { const { ear } = m(d); return { at: [sd * Math.abs(ear[0]) * 0.86, ear[1] - Math.abs(ear[0]) * 0.32, -Math.abs(ear[0]) * 0.42], on: "head", pole: [sd, -0.2, 0.35], hand: "open" }; },
  // Palm flat on the chest (heart, relief, "who, me?").
  chest: (d, sd) => { const { chest, T } = m(d); return { at: [sd * Math.abs(chest[0]) * 0.7, chest[1] - T * 0.05, chest[2] + T * 0.1], on: "body", pole: [sd * 0.8, 1, -0.2], hand: "open" }; },
  // Fingers over the mouth (holding back a laugh, a gasp).
  mouth: (d, sd) => { const { mouth, T } = m(d); return { at: [sd * T * 0.04, mouth[1] + T * 0.06, mouth[2] + T * 0.2], on: "head", pole: [sd * 0.5, 1, 0.1], hand: "open" }; },
  // Gripping the jacket's hem at the side of the belly (to tug it straight).
  hem: (d, sd) => { const { sx, hipY, T } = m(d); return { at: [sd * sx * 0.95, hipY + T * 0.02, T * 0.42], on: "body", pole: [sd * 0.7, 1, -0.6], hand: "fist" }; },
};
