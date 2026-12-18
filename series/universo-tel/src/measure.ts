/** Prints height, head size and heads-tall of every character in every proposal (for the guides). */
import { cartoonAnatomy, styledAnatomy } from "@anime-studio/kit";
import { buildCharacter } from "./build";
import { CAST, CAST_IDS } from "./looks";
import { PROPOSAL_IDS, PROPOSALS } from "./proposals";
for (const pid of PROPOSAL_IDS) for (const id of CAST_IDS) {
  const p = PROPOSALS[pid], look = p.detail ? { ...CAST[id].look, ...CAST[id].detail } : CAST[id].look;
  const a = structuredClone(styledAnatomy(cartoonAnatomy(look), p.style, look)); p.anatomy(a, look);
  const b = buildCharacter(id, pid);
  console.log(`${pid} ${id.padEnd(6)} height ${b.height.toFixed(0)}  head Ø ${(2 * a.body.head).toFixed(0)}  heads ${(b.height / (2 * a.body.head)).toFixed(2)}  arm ${a.limbs.arm.map((v) => v.toFixed(1)).join("/")}  leg ${a.limbs.leg.map((v) => v.toFixed(1)).join("/")}  hand ${a.limbs.hand.toFixed(1)}`);
}
