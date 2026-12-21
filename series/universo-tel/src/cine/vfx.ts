/**
 * The series' visual-effects library: named effects with a narrative intent, built on the engine's
 * own effects (`fx`, `faceFx`, `stretch`, `smear`, `afterimage`, lighting grade) plus a few series
 * props (a phone notification, a thought bubble, a tumbling phone, a spotlight / darkened set).
 *
 * Every effect is attached to what causes it (an actor's anchor, a prop) so it follows the
 * character; durations are in frames at 30 fps. Use them for meaning, sparingly — never to hide a
 * pose or a contact.
 *
 *  MOVEMENT   speedLines, dust, smear, trail (short afterimage), [directional / zoom blur: camera.ts]
 *  REACTION   sweat, question, exclaim, scareLines, blush, wideEyes, tears, shameShade, eyeShine,
 *             hearts, confusion
 *  IMPACT     impactStar, squash, radialLines, freeze (hit stop: render.ts time map), pulse and
 *             local shake (camera.ts)
 *  NARRATIVE  thought bubble, memory / flashback / fantasy grades, selective highlight (spotlight),
 *             darkened set, emotional light change, transition through an object (iris on a prop)
 */
type Action = Record<string, unknown>;
const FPS = 30;
const s = (f: number) => Math.round((f / FPS) * 10000) / 10000;
const INK = "#262234";

/** A frame-timed engine `fx` on an actor's anchor (follows it). */
const fx = (type: string, at: number, actor: string, o: Record<string, unknown> = {}): Action => ({ at: s(at), action: "fx", type, actor, ...o, ...(o.duration !== undefined ? { duration: s(o.duration as number) } : {}) });

// ---------------------------------------------------------------- MOVEMENT
/** Speed lines in the direction of travel (screen space, behind the actors). */
export const speedLines = (at: number, frames: number, angle: number, actor?: string): Action =>
  ({ at: s(at), action: "fx", type: "speedLines", angle, duration: s(frames), ...(actor ? { actor } : {}), color: "#ffffff", layer: "behind" });
/** A puff of dust at the feet (a scuff, a skid, a landing). */
export const dust = (at: number, actor: string, offset: [number, number] = [0, 0], scale = 1): Action => fx("dust", at, actor, { anchor: "origin", offset, scale, duration: 16 });
/** Smears on the actor's fast limbs for `frames`. */
export const smear = (at: number, actor: string, frames: number, amount = 0.8): Action => ({ at: s(at), actor, action: "smear", duration: s(frames), amount });
/** A short motion trail (3 fading copies). */
export const trail = (at: number, actor: string, frames: number): Action => ({ at: s(at), actor, action: "afterimage", duration: s(frames), count: 3, tint: 0.25, color: "#bcd6f2", opacity: 0.35 });

// ---------------------------------------------------------------- REACTION
export const sweat = (at: number, actor: string, frames = 40): Action => fx("sweat", at, actor, { duration: frames, scale: 0.9 });
export const question = (at: number, actor: string, frames = 30): Action => fx("question", at, actor, { anchor: "head", offset: [75, 0], scale: 1.4, duration: frames, color: INK, fill: "#ffd84d" });
export const exclaim = (at: number, actor: string, frames = 24): Action => fx("exclaim", at, actor, { anchor: "head", offset: [75, 0], scale: 1.4, duration: frames, color: INK, fill: "#ffd84d" });
/** Scare lines bursting round the head. */
export const scareLines = (at: number, actor: string, frames = 18): Action => fx("surprise", at, actor, { anchor: "head", offset: [0, -10], scale: 1.7, duration: frames, color: INK });
/** Eye shine (sparkle) — delight, admiration. */
export const eyeShine = (at: number, actor: string, frames = 30): Action => fx("sparkle", at, actor, { duration: frames, fill: "#fff6b0" });
export const hearts = (at: number, actor: string, frames = 40): Action => fx("hearts", at, actor, { anchor: "head", offset: [50, 0], scale: 1.6, duration: frames, fill: "#e8665a" });
/** Confusion: a question mark and dizzy stars. */
export const confusion = (at: number, actor: string, frames = 36): Action[] => [question(at, actor, frames), fx("stars", at + 4, actor, { anchor: "head", offset: [0, -5], duration: frames - 4, scale: 1.4 })];
/** Embarrassment shade: the gloom lines over the face. */
export const shameShade = (at: number, actor: string, frames = 30): Action => fx("gloom", at, actor, { anchor: "head", offset: [0, 10], scale: 1.2, duration: frames, color: "#5b4a7a" });
/** Face effects (engine `faceFx` pose control): blush, teary, tears, crying, sweat, vein, none. */
export const faceFx = (at: number, actor: string, value: string, frames = 0): Action => ({ at: s(at), actor, action: "pose", control: "faceFx", value, duration: s(frames) });
export const blush = (at: number, actor: string, frames = 4): Action => faceFx(at, actor, "blush", frames);
export const tears = (at: number, actor: string): Action => faceFx(at, actor, "tears", 4);
/** Wide eyes, as an emotion blend (keeps the rest of the face). */
export const wideEyes = (at: number, actor: string, frames = 2): Action => ({ at: s(at), actor, action: "pose", control: "emotion", value: { surprised: 1 }, duration: s(frames) });

// ---------------------------------------------------------------- IMPACT
/** A small impact star at an anchor (a catch, a bump). */
export const impactStar = (at: number, actor: string, anchor = "hand", scale = 1.2): Action => fx("impact", at, actor, { anchor, scale, duration: 10, color: INK, fill: "#ffd84d" });
/** Body compression on impact (area kept), springing back. */
export const squash = (at: number, actor: string, amount = -0.12, frames = 10, anchor = "origin"): Action => ({ at: s(at), actor, action: "stretch", amount, angle: 90, duration: s(frames), anchor });
/** Radial focus lines round the frame (screen space). */
export const radialLines = (at: number, frames: number, layer: "behind" | "over" = "behind"): Action => ({ at: s(at), action: "fx", type: "focusLines", duration: s(frames), layer, color: "#ffffff" });

// ---------------------------------------------------------------- NARRATIVE (series props / layers)
/** A phone notification popping out of a phone's screen: a rounded card with an icon and lines. */
export const NOTIFICATION_ART = `<g><rect x="-70" y="-38" width="140" height="62" rx="16" fill="#ffffff" stroke="${INK}" stroke-width="4"/><circle cx="-40" cy="-7" r="17" fill="#3fa89b"/><path d="M-49 -9 l7 7 l12 -14" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="-16" y="-20" width="70" height="10" rx="5" fill="#2e3a56"/><rect x="-16" y="-2" width="50" height="9" rx="4.5" fill="#9aa3b5"/><circle cx="62" cy="-34" r="13" fill="#e8665a" stroke="${INK}" stroke-width="3"/><text x="62" y="-29" font-family="DejaVu Sans, sans-serif" font-size="16" font-weight="bold" text-anchor="middle" fill="#ffffff">1</text></g>`;
/** Vibration arcs either side of a phone. */
export const BUZZ_ART = `<g fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"><path d="M-46 -30 q-10 18 0 36"/><path d="M-60 -38 q-14 26 0 52"/><path d="M46 -30 q10 18 0 36"/><path d="M60 -38 q14 26 0 52"/></g>`;
/** A thought bubble (content drawn inside by the caller). */
export const thoughtBubble = (inner = "") =>
  `<g><circle cx="-62" cy="96" r="10" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="-36" cy="66" r="16" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M-90 20 C-130 10 -120 -50 -80 -50 C-74 -92 -14 -100 4 -70 C30 -104 96 -92 96 -48 C140 -40 134 26 92 28 C80 60 20 60 6 36 C-16 58 -80 56 -90 20 Z" fill="#fff" stroke="${INK}" stroke-width="5"/>${inner}</g>`;

/**
 * Tumble views of a flat prop (a phone): its front and back foreshortened across the long axis, so
 * a flying phone turns over naturally at its held size. `flat(k, side)` → art; k in 0..1 (1 = square on).
 */
export function tumbleViews(front: string, back: string, steps = [1, 0.72, 0.4, 0.14]) {
  const views: { id: string; art: string; k: number; side: "front" | "back" }[] = [];
  for (const side of ["front", "back"] as const)
    for (const k of steps) views.push({ id: `${side}${Math.round(k * 100)}`, k, side, art: `<g transform="scale(${k} 1)">${side === "front" ? front : back}</g>` });
  return views;
}
/** Which tumble view to show for a flip angle (degrees about the long axis). */
export function tumbleFor(angle: number, steps = [1, 0.72, 0.4, 0.14]): string {
  const a = ((angle % 360) + 360) % 360, c = Math.cos((a * Math.PI) / 180);
  const side = c >= 0 ? "front" : "back", k = Math.abs(c);
  let best = steps[0]!;
  for (const st of steps) if (Math.abs(st - k) < Math.abs(best - k)) best = st;
  return `${side}${Math.round(best * 100)}`;
}

/** A screen-space darkening of the set, between the set and the actors (z 0.95): `layers.dim.opacity`. */
export const DIM_LAYER = { id: "dim", z: 0.95, parallax: 0, art: `<rect x="-2000" y="-3000" width="6000" height="8000" fill="#1d1830"/>`, opacity: 0 };
/** A spotlight overlay (prop) centred on its placement: dark round a clear disc of radius r. */
export const spotlightArt = (r = 260, color = "#140f22") =>
  `<defs><radialGradient id="spot" r="0.5"><stop offset="${(r / 2600).toFixed(3)}" stop-color="${color}" stop-opacity="0"/><stop offset="${((r * 1.35) / 2600).toFixed(3)}" stop-color="${color}" stop-opacity="0.65"/><stop offset="1" stop-color="${color}" stop-opacity="0.75"/></radialGradient></defs><rect x="-2600" y="-2600" width="5200" height="5200" fill="url(#spot)"/>`;

/** Lighting grades (scene `lighting.grade`, animate `lighting.grade.opacity`). */
export const GRADES = {
  memory: { color: "#c9a77a", blend: "multiply" },
  flashback: { color: "#8a8f99", blend: "color" },
  fantasy: { color: "#ffb3e6", blend: "soft-light" },
  embarrassed: { color: "#ff8a8a", blend: "soft-light" },
  gloom: { color: "#4a4f8a", blend: "multiply" },
  // EP02: time of day on the outdoor sets (sunset in the square, the street at night)
  dusk: { color: "#ff9a5a", blend: "multiply" },
  night: { color: "#2a3570", blend: "multiply" },
  warm: { color: "#ffb070", blend: "soft-light" },
  rainy: { color: "#5a6a8a", blend: "multiply" },
} as const;

/** Scene `tracks` keys turning a grade on over `frames` and off later. */
export function gradeKeys(on: number, off: number, opacity = 0.35, frames = 6): Record<string, [number, number, string?][]> {
  return { "lighting.grade.opacity": [[0, 0], [s(on), 0], [s(on + frames), opacity, "sineOut"], [s(off), opacity], [s(off + frames), 0, "sineIn"]] };
}

// ---------------------------------------------------------------- THE SNEEZE (episode 1)
/**
 * A sneeze burst at the face: an impact star in front of the mouth, scare lines, a small shockwave.
 * `at` is the snap frame.
 */
export const sneezeBurst = (at: number, actor: string): Action[] => [
  // a small spray: a shaded dust puff + pale droplets (no empty white star)
  fx("splash", at, actor, { anchor: "mouth", offset: [60, 10], scale: 0.5, duration: 10 }),
  fx("sparkle", at, actor, { anchor: "mouth", offset: [90, 0], scale: 0.8, duration: 8, fill: "#bfe9ff" }),
  fx("surprise", at, actor, { anchor: "head", offset: [0, -10], scale: 1.5, duration: 10, color: INK }),
];

/**
 * POOF — a person vanishes (or appears) in a puff: a cloud of dust round the body, sparkles and a
 * flash ring, and the actor's opacity cut in 2 frames with a squash/stretch pop. `appear` reverses
 * it (the cloud clears off the new place). `at` is the frame of the cut.
 */
export function poof(at: number, actor: string, appear = false): Action[] {
  const op = appear
    ? [{ at: s(at - 1), actor, action: "set", channel: "opacity", value: 0, duration: 0 }, { at: s(at), actor, action: "set", channel: "opacity", value: 1, duration: s(2), ease: "easeOut" }]
    : [{ at: s(at), actor, action: "set", channel: "opacity", value: 0, duration: s(2), ease: "easeIn" }];
  return [
    ...op,
    // filled, shaded smoke puffs (fxlib puffCloud), smaller than the body: no empty white circles in closes
    fx("smoke", at, actor, { anchor: "origin", offset: [0, -60], scale: 1.1, duration: 18 }),
    fx("smoke", at + 1, actor, { anchor: "head", offset: [0, 40], scale: 0.8, duration: 16 }),
    fx("sparkle", at, actor, { anchor: "head", offset: [0, 120], scale: 2.2, duration: 14, fill: "#fff6b0" }),
    fx("impact", at, actor, { anchor: "head", offset: [0, 160], scale: 1.2, duration: 4, color: INK, fill: "#ffe39a" }),
    ...(appear ? [{ at: s(at), actor, action: "stretch", amount: 0.14, angle: 90, duration: s(8), anchor: "origin" }] : []),
  ];
}
