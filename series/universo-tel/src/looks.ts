/**
 * Universo TEL — the cast. One look per character, shared by the three visual proposals: a proposal
 * changes construction (anatomy, line, shading, eyes, limbs) and may add clothing detail through
 * `detail`, but the identity below never changes between proposals.
 */
import type { CartoonLook } from "@anime-studio/kit";

export type CastId = "tel" | "nina" | "otavio";

export interface CastMember {
  id: CastId;
  /** The base look (identity: build, hair, palette, signature). */
  look: CartoonLook;
  /** Extra clothing detail used by the richer proposals (B and C). */
  detail: Partial<CartoonLook>;
  /** The blue lock in Tel's hair (any member may have one). */
  streak?: { color: string; dark: string };
  /** What the character holds in the "interaction" pose. */
  prop: "phone" | "book" | "mug";
}

export const CAST: Record<CastId, CastMember> = {
  // TEL — curious, funny teenager. Signature: dark tufted hair with ONE blue lock, mustard jacket.
  tel: {
    id: "tel",
    look: {
      name: "Tel", build: "teen", skin: "#e8b28a",
      hair: "tuft", hairColor: "#23212f",
      top: "jacket", topColor: "#f4f1ea", top2: "#e7a83a",
      bottom: "pants", bottomColor: "#2e3a56",
      shoes: "sneakers", shoeColor: "#d9493c", socks: "#f4f1ea",
      limbs: "normal",
    },
    detail: { watch: "#2e3a56" },
    streak: { color: "#3d8fe0", dark: "#2a66a8" },
    prop: "phone",
  },
  // NINA — warm, emotional, sharp. Signature: brown ponytail, teal striped tee, coral accents.
  nina: {
    id: "nina",
    look: {
      name: "Nina", build: "teen", female: true, skin: "#c98a62",
      hair: "ponytail", hairColor: "#6e3f24", accent: "#e8665a", ponytail: { high: true, side: 0.85 },
      top: "tee", topColor: "#3fa89b",
      bottom: "pants", bottomColor: "#3c5a86",
      shoes: "canvas", shoeColor: "#f1e7d4",
      earrings: true, limbs: "normal",
    },
    detail: { pattern: "stripes", stripe: "#f4f1ea", stripeWidth: 0.1, necklace: { kind: "chain", color: "#e8c25a" } },
    prop: "book",
  },
  // SEU OTÁVIO — the grown-up (neighbour / teacher / shop owner). Taller, heavier, receding grey
  // hair, moustache and glasses, wine cardigan over a pale shirt: a silhouette of his own.
  otavio: {
    id: "otavio",
    look: {
      name: "Otávio", build: "man", tall: 1.04, heavy: 0.35, skin: "#d6a07a",
      hair: "receding", hairColor: "#8b8780", moustache: true, glasses: true, jaw: "square", nose: "round",
      top: "cardigan", topColor: "#dfe7ee", top2: "#7b3b4c",
      bottom: "pants", bottomColor: "#5a4a3c",
      shoes: "dress", shoeColor: "#3b2a22",
      limbs: "normal",
    },
    detail: { tie: "#2f4c6e", wrinkles: true },
    prop: "mug",
  },
};

export const CAST_IDS: CastId[] = ["tel", "nina", "otavio"];
