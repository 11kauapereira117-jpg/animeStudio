/** Hand props for the interaction poses, drawn in each proposal's line. */
import { HOLD, holdBoth, holdFit } from "@anime-studio/kit";
import type { CastMember } from "./looks";

export interface HeldProp {
  art: string;
  back?: string;
  scale: number;
  clip: string;
  grab: Record<string, unknown>;
}

export function heldProp(kind: CastMember["prop"], ink: string, line: number, actorScale: number): HeldProp {
  const s = `stroke="${ink}" stroke-width="${line * 2}" stroke-linejoin="round"`;
  if (kind === "phone") {
    return {
      art: `<rect x="-27" y="-112" width="54" height="124" rx="10" fill="#2b2f3f" ${s}/><rect x="-20" y="-102" width="40" height="98" rx="4" fill="#8fd3f0"/><rect x="-14" y="-92" width="28" height="8" rx="3" fill="#ffffff" opacity="0.8"/><rect x="-14" y="-78" width="20" height="6" rx="3" fill="#ffffff" opacity="0.6"/>`,
      back: `<rect x="-27" y="-112" width="54" height="124" rx="10" fill="#e8665a" ${s}/><circle cx="-10" cy="-94" r="7" fill="#2b2f3f"/>`,
      scale: HOLD.phone.scale * actorScale,
      clip: HOLD.phone.clip,
      grab: { anchor: "hand", fit: holdFit("phone", [0, 0], [0, -100]) },
    };
  }
  if (kind === "book") {
    return {
      art: `<rect x="-60" y="-120" width="120" height="150" rx="6" fill="#f4f1ea" ${s}/><path d="M0 -118 V28" stroke="${ink}" stroke-width="${line}"/><path d="M-48 -95 H-12 M-48 -78 H-12 M-48 -61 H-18 M12 -95 H48 M12 -78 H48 M12 -61 H40" stroke="#9aa3b5" stroke-width="5" stroke-linecap="round"/>`,
      back: `<rect x="-60" y="-120" width="120" height="150" rx="6" fill="#e7a83a" ${s}/><rect x="-36" y="-80" width="72" height="22" rx="4" fill="#f4f1ea"/>`,
      scale: HOLD.book.scale * actorScale,
      clip: HOLD.book.clip,
      grab: { anchor: "hand", fit: holdFit("book", [0, 0], [0, -100]), also: holdBoth },
    };
  }
  // A mug held by the handle: the handle at [0, 0], the mug body to the right of it.
  return {
    art: `<path d="M10 -26 C-14 -26 -14 18 10 18" fill="none" stroke="${ink}" stroke-width="${line * 2 + 8}" stroke-linecap="round"/><path d="M10 -26 C-14 -26 -14 18 10 18" fill="none" stroke="#f4f1ea" stroke-width="8" stroke-linecap="round"/><rect x="8" y="-44" width="70" height="84" rx="12" fill="#f4f1ea" ${s}/><rect x="8" y="-6" width="70" height="16" fill="#e7a83a"/><path d="M28 -60 C22 -72 36 -80 30 -92 M52 -60 C46 -72 60 -80 54 -92" fill="none" stroke="#c9c2b6" stroke-width="5" stroke-linecap="round"/>`,
    scale: 0.55 * actorScale,
    clip: "drink",
    grab: { anchor: "hand" },
  };
}
