/**
 * The three visual proposals for Universo TEL. They differ in construction, not only colour:
 * head/body ratio, limb thickness and shape, line weight and colour, shading, eye drawing,
 * clothing detail and the way the set is built (see sets.ts).
 *
 * NONE OF THESE IS APPROVED. The choice is the director's (see STYLE_GUIDE.md).
 */
import type { CartoonAnatomy, CartoonLook, CartoonStyle } from "@anime-studio/kit";

export type ProposalId = "A" | "B" | "C" | "D";

export interface Proposal {
  id: ProposalId;
  title: string;
  subtitle: string;
  style: CartoonStyle;
  /** Use the cast's `detail` (richer clothes). */
  detail: boolean;
  /** Edits the styled anatomy in place (proportions, limbs). Called per character. */
  anatomy: (a: CartoonAnatomy, look: CartoonLook) => void;
  /** Ink and line used by the set so characters and set share one line. */
  ink: string;
  line: number;
}

/** Scales every limb thickness by `k`, the hand by `h`. */
function limbs(a: CartoonAnatomy, k: number, h: number) {
  a.limbs.arm = [a.limbs.arm[0] * k, a.limbs.arm[1] * k];
  a.limbs.leg = [a.limbs.leg[0] * k, a.limbs.leg[1] * k];
  a.limbs.hand *= h;
}

export const PROPOSALS: Record<ProposalId, Proposal> = {
  A: {
    id: "A",
    title: "Proposta A — Vetorial minimalista",
    subtitle: "Contorno fino único, cores chapadas, membros em tubo, ~4,3 cabeças",
    style: { ink: "#2a2738", line: 2.4, shade: false, limbs: "tube", hands: "open", eyes: "round", proportions: "tv", blush: false },
    detail: false,
    anatomy: (a, look) => {
      const grown = look.build === "man" || look.build === "woman";
      a.body.head *= grown ? 1.05 : 1.12;
      a.body.hip *= grown ? 0.92 : 0.86;
      a.body.shoulders *= 1.12;
      a.body.waist *= 1.08;
      a.body.hips *= 1.06;
      limbs(a, 1.35, 1.15);
    },
    ink: "#2a2738",
    line: 2.4,
  },
  B: {
    id: "B",
    title: "Proposta B — Narrativa com acabamento",
    subtitle: "Linha na cor de cada área, sombra de célula, olhos ovais com brilho, membros afunilados, ~5 cabeças",
    style: { shade: true, line: 2.2, limbs: "tapered", hands: "open", eyes: "oval", proportions: "normal", blush: true },
    detail: true,
    anatomy: (a, look) => {
      const grown = look.build === "man" || look.build === "woman";
      a.body.head *= grown ? 1.0 : 1.04;
      a.body.shoulders *= 1.06;
      a.body.waist *= 1.04;
      limbs(a, 1.2, 1.05);
    },
    ink: "#4a3a3a",
    line: 2.2,
  },
  C: {
    id: "C",
    title: "Proposta C — Jogo narrativo",
    subtitle: "Contorno grosso escuro, cabeça maior, olhos grandes, membros robustos, ~3,6 cabeças",
    style: { ink: "#1d2233", line: 3.6, shade: true, limbs: "tube", hands: "open", eyes: "big", proportions: "bigHead", blush: true },
    detail: true,
    anatomy: (a, look) => {
      const grown = look.build === "man" || look.build === "woman";
      a.body.head *= grown ? 1.14 : 1.24;
      a.body.hip *= grown ? 0.85 : 0.78;
      a.body.torso *= 0.96;
      a.body.shoulders *= 1.2;
      a.body.waist *= 1.15;
      a.body.hips *= 1.12;
      limbs(a, 1.5, 1.25);
    },
    ink: "#1d2233",
    line: 3.6,
  },
  D: {
    id: "D",
    title: "Proposta D — Híbrida (C + B)",
    subtitle: "Proporções, olhos e silhueta de C; luz, sombra e acabamento de B; mãos maiores; membros afunilados",
    // C's construction on the kit's natural ("tv") figure — its shoulders join the torso and its
    // hands are welded into the forearm — with B's cel shading and a line between B's and C's.
    style: { ink: "#262234", line: 2.9, shade: true, limbs: "tapered", hands: "open", eyes: "big", proportions: "tv", blush: true },
    detail: true,
    anatomy: (a, look) => {
      const grown = look.build === "man" || look.build === "woman";
      a.body.head *= grown ? 1.2 : 1.32;
      a.body.hip *= grown ? 0.86 : 0.8;
      a.body.torso *= 0.97;
      a.body.shoulders *= 1.16;
      a.body.waist *= 1.12;
      a.body.hips *= 1.14;
      limbs(a, 1.42, 1.25 * 1.25);
      a.body.stance = 1.9; // feet apart: no overlapping shoes at rest
    },
    ink: "#262234",
    line: 2.9,
  },
};

/** The Stage 1 proposals (kept as a backup; their pictures are in deliverables/). */
export const PROPOSAL_IDS: ProposalId[] = ["A", "B", "C"];
