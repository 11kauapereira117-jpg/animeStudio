/**
 * Builds a Universo TEL character for a proposal on top of the animeStudio kit (`cartoonCharacter`):
 * the kit gives the full 2.5D rig (12 views, IK legs and arms, emotions, visemes, clips, anchors),
 * this module only sets the proposal's style/anatomy and adds series details (Tel's blue lock).
 */
import type { ToonDoc } from "@anime-studio/core";
import { animalCharacter, animalInfo, type CartoonLook, cartoonCharacter, cartoonAnatomy, cartoonInfo, checkAnatomy, styledAnatomy } from "@anime-studio/kit";
import { ANIMALS, CAST, type CastId } from "./looks";
import { PROPOSALS, type ProposalId } from "./proposals";

/** Head angle (degrees) of each drawn view, as the kit turns them. */
const VIEW_ANGLE: Record<string, number> = {
  front: 0, half: 12, q24: 24, profile: 36, q50: 50, q64: 64, q77: 77, side: 90, q112: 112, away: 135, q158: 158, back: 180,
};
/** hairFront part id suffix → view. */
const SUFFIX_VIEW: Record<string, string> = {
  "": "profile", F: "front", H: "half", T: "q24", U: "q50", V: "q64", W: "q77", S: "side", X: "q112", A: "away", Y: "q158", K: "back",
};

function bbox(d: string) {
  const n = (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i + 1 < n.length; i += 2) {
    x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]);
    y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]);
  }
  return { x0, x1, y0, y1 };
}

/**
 * Paints one lock of the hair in `color`: a slanted band clipped by the hair's own fill shape and
 * slid round the head with the view's angle, drawn between the hair fill and its outline so the
 * outline stays on top. Hidden when the lock is on the far side of the head.
 */
export function addHairStreak(doc: ToonDoc, color: string, dark: string, line: number) {
  const d = doc as unknown as { parts: { id: string; art?: string }[]; art: Record<string, string> };
  const AZIMUTH = 16; // where the lock sits on the fringe, degrees from the face's centre line
  for (const p of d.parts) {
    const m = /^hairFront([A-Z]?)(~?)$/.exec(p.id);
    if (!m || !p.art) continue;
    const view = SUFFIX_VIEW[m[1]];
    const a = ((VIEW_ANGLE[view] ?? 0) - AZIMUTH) * (Math.PI / 180);
    if (Math.cos(a) < 0.2) continue; // lock turned away from the camera
    const art = d.art[p.art];
    const fill = /<path d="([^"]+)" fill="palette\(hair\)"[^>]*\/>/.exec(art);
    if (!fill) continue;
    const b = bbox(fill[1]);
    const R = (b.x1 - b.x0) / 2;
    const cx = view === "front" ? (b.x0 + b.x1) / 2 : 0;
    // The face's centre line is at R·sin(view angle); the lock sits AZIMUTH degrees to its side.
    const x = cx + Math.sin(a) * R * 0.9;
    const k = 0.5 + 0.5 * Math.cos(a); // foreshortening as the lock turns away
    const top = b.y0 + (b.y1 - b.y0) * 0.04, bottom = b.y1 + 12, h = bottom - top;
    const wt = R * 0.46 * k, wb = R * 0.12 * k; // a lock shaped like a leaf: a point at the root, full in the middle
    const lean = R * 0.34 * Math.cos(a);       // combed towards the face
    const rx = x - lean * 0.4, tx = x + lean;   // root and tip
    const band = `M${rx} ${top} C${rx + wt * 0.7} ${top + h * 0.22} ${x + wt / 2 + lean * 0.55} ${top + h * 0.55} ${tx + wb / 2} ${bottom} L${tx - wb / 2} ${bottom} C${x - wt / 2 + lean * 0.45} ${top + h * 0.6} ${rx - wt * 0.5} ${top + h * 0.25} ${rx} ${top} Z`;
    const shade = `M${rx} ${top} C${rx + wt * 0.7} ${top + h * 0.22} ${x + wt / 2 + lean * 0.55} ${top + h * 0.55} ${tx + wb / 2} ${bottom} L${tx + wb * 0.1} ${bottom} C${x + wt * 0.18 + lean * 0.5} ${top + h * 0.55} ${rx + wt * 0.25} ${top + h * 0.22} ${rx} ${top} Z`;
    const id = `telStreak-${doc.name}-${p.id.replace("~", "m")}`.replace(/[^A-Za-z0-9-]/g, "");
    const streak =
      `<clipPath id="${id}"><path d="${fill[1]}" fill-rule="evenodd"/></clipPath>` +
      `<g clip-path="url(#${id})"><path d="${band}" fill="${color}"/><path d="${shade}" fill="${dark}" opacity="0.55"/>` +
      `<path d="${band}" fill="none" stroke="${dark}" stroke-width="${line * 0.45}" stroke-linejoin="round"/></g>`;
    d.art[p.art] = art.replace(fill[0], fill[0] + streak);
  }
}

export interface BuiltCharacter {
  doc: ToonDoc;
  look: CartoonLook;
  height: number;
}

/** The character `id` drawn in proposal `pid`. Throws if the tuned anatomy breaks a kit rule. */
export function buildCharacter(id: CastId, pid: ProposalId): BuiltCharacter {
  const m = CAST[id];
  if (!m) throw new Error(`no cast member "${id}"`);
  const p = PROPOSALS[pid];
  return buildFromLook(p.detail ? { ...m.look, ...m.detail } : { ...m.look }, pid, m.streak, id);
}

/** Any look (a guest, a background extra) drawn in a proposal's construction. */
export function buildFromLook(look: CartoonLook, pid: ProposalId, streak?: { color: string; dark: string }, id = look.name): BuiltCharacter {
  const p = PROPOSALS[pid];
  const m = { streak };
  const anatomy = structuredClone(styledAnatomy(cartoonAnatomy(look), p.style, look));
  p.anatomy(anatomy, look);
  const errors = checkAnatomy(anatomy).filter((i) => i.severity === "error");
  if (errors.length) throw new Error(`${id}/${pid}: ${errors.map((e) => e.message).join("; ")}`);
  const doc = cartoonCharacter(look, { style: p.style, anatomy });
  if (m.streak) addHairStreak(doc, m.streak.color, m.streak.dark, p.line);
  const height = cartoonInfo(doc, look, { style: p.style }).height;
  return { doc, look, height };
}

/** An animal of the series (kit `animalCharacter`), and its height in rig px. */
export function buildAnimal(id: string): BuiltCharacter & { animal: true } {
  const look = ANIMALS[id];
  if (!look) throw new Error(`no animal "${id}"`);
  const doc = animalCharacter(look);
  const h = animalInfo(doc) as unknown as { height?: number };
  return { doc, look: look as unknown as CartoonLook, height: h.height ?? 150, animal: true };
}
