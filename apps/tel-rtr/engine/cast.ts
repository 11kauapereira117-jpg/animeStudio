/**
 * Tel RTR V1.1 — the cast and its drawing style (V1.1: head ×1.18 and eyes ×0.66, down from ×1.32 and ×0.78).
 *
 * The look studied in the reference videos (vertical story-time shorts): big round heads on long thin
 * bodies, tube limbs, simple dot eyes, one dark line, flat colour with a soft shadow, rosy cheeks.
 * This is our own register of that kind of figure, built on the kit's `cartoonCharacter` (same
 * skeleton, twelve views, emotions, ~45 clips): no character, costume or mark of another creator.
 */
import { addTelClips } from "./motion";
import { type CartoonAnatomy, type CartoonLook, type CartoonStyle, cartoonAnatomy, cartoonCharacter, cartoonInfo, checkAnatomy, styledAnatomy } from "@anime-studio/kit";
import type { ToonDoc } from "@anime-studio/core";

/** The Tel RTR drawing style: one warm dark ink, tube limbs, open hands, round dot eyes, blush, a soft cel shadow. */
export const TEL_STYLE: CartoonStyle = {
  ink: "#2b2330", shade: true, line: 3.2, limbs: "tube", hands: "open", eyes: "round", posture: "upright", proportions: "tv", blush: true,
};

/**
 * Proportions of the style, applied on top of the styled anatomy: a bigger head (the face carries the
 * story in close-ups), long thin legs and arms, a slim torso. `checkAnatomy` must stay clean.
 */
export function telAnatomy(look: CartoonLook, style: CartoonStyle = TEL_STYLE): CartoonAnatomy {
  const a = structuredClone(styledAnatomy(cartoonAnatomy(look), style, look));
  a.body.head *= 1.18;
  a.body.hip *= 1.06;
  a.body.shoulders *= 0.92;
  a.limbs.arm = [a.limbs.arm[0] * 0.82, a.limbs.arm[1] * 0.82];
  a.limbs.leg = [a.limbs.leg[0] * 0.84, a.limbs.leg[1] * 0.84];
  a.face.eye = [a.face.eye[0] * 0.66, a.face.eye[1] * 0.66];
  a.face.eyeX *= 1.08;
  return a;
}

/** Original characters for the test. Silhouettes differ (hair mass, height, colour family). */
export const LOOKS: Record<string, CartoonLook> = {
  lia: {
    name: "Lia", build: "teen", female: true, tall: 1.0, skin: "#f2c9a5", hair: "bob", hairColor: "#3b2230",
    top: "cardigan", topColor: "#fbf4e6", top2: "#d8574a", bottom: "skirt", bottomColor: "#2f4f7a", shoes: "canvas", shoeColor: "#f4efe6",
    socks: "#f4efe6", accent: "#f6c445",
  },
  davi: {
    name: "Davi", build: "teen", tall: 1.06, skin: "#9a6544", hair: "afro", hairColor: "#1e1716",
    top: "polo", topColor: "#3f9e8e", top2: "#f2efe6", bottom: "pants", bottomColor: "#36394a", shoes: "sneakers", shoeColor: "#f0b43c",
    glasses: true,
  },
};

export function buildCast(styleOverride: Partial<CartoonStyle> = {}): Record<string, ToonDoc> {
  const style = { ...TEL_STYLE, ...styleOverride };
  const out: Record<string, ToonDoc> = {};
  for (const [id, look] of Object.entries(LOOKS)) {
    const anatomy = telAnatomy(look, style);
    const issues = checkAnatomy(anatomy).filter((i) => i.severity === "error");
    if (issues.length) throw new Error(`${id}: ${issues.map((i) => i.message).join("; ")}`);
    out[id] = addTelClips(cartoonCharacter(look, { style, anatomy }) as ToonDoc);
  }
  return out;
}

/** Measured height (character units at scale 1) of each cast member, for shot sizing. */
export function castHeights(docs: Record<string, ToonDoc>): Record<string, number> {
  return Object.fromEntries(Object.keys(docs).map((id) => [id, cartoonInfo(docs[id] as never, LOOKS[id], { style: TEL_STYLE }).height]));
}
