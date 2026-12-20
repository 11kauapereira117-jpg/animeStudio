/**
 * Universo TEL — interaction module (V4.2): how each scene object is HELD.
 *
 * A grip says, per object kind:
 *   - `fit`  the contact point of the object's art that sits in the palm (the hand anchor) and the
 *            direction the object keeps (`angle` in the actor's frame: 0 forward, −90 up; `fixed`:
 *            it stays upright/level whatever the wrist does) — engine `grab` `fit`, so the object
 *            can never float, lag or turn along the forearm;
 *   - `pose` the hand-library pose (acting/hands.ts) the holding arm rests in while nothing else
 *            is acted: an object is carried at the chest in a gripping hand, not hung on a dangling
 *            arm; directed clips play over it and the arm comes back to the hold afterwards;
 *   - `hand` the hand drawing while holding (`grip` = fingers closed round the object).
 * Objects without an entry keep their old behaviour (anchor only).
 */
import type { HandName } from "../acting/hands";
import type { ObjectKind } from "../objects";

export interface Grip {
  fit?: Record<string, unknown>[];
  /**
   * A level object with printing (a box, a sign): held at one end and pointing forward. Facing right
   * the hand takes the `[0]` end; facing left it takes the other end, so the art's x axis still runs
   * left→right on screen and the text reads upright (a fixed "forward" turns it 180° otherwise).
   */
  level?: [[number, number], [number, number]];
  pose?: HandName;
  hand?: "open" | "fist" | "point" | "grip";
  /** Body-space nudge of the pose (x outward, y down, z forward). */
  dx?: [number, number, number];
}

const upright = (grip: [number, number], top: [number, number], angle = -90) => [{ point: grip, anchor: "hand" }, { point: top, angle, fixed: true }];

export const GRIPS: Partial<Record<ObjectKind, Grip>> = {
  // the mill stands upright in the fist (grip on its waist, head up): no more "a bar along the arm"
  pepperMill: { fit: upright([0, -30], [0, -130]), pose: "cup", hand: "grip", dx: [6, 40, 4] },
  // the box pinched at its left edge, level, label to the camera
  pills: { level: [[-64, -20], [64, -20]], pose: "paper", hand: "grip" },
  // the menu held up by its bottom edge, upright
  menu: { fit: upright([0, 66], [0, -80]), pose: "paper", hand: "grip" },
  // a phone upright in the palm, screen to the eyes
  phone: { fit: upright([0, 24], [0, -40]), pose: "phone", hand: "grip" },
  // the broom held halfway down its handle, the brush down and a little forward
  broom: { fit: [{ point: [0, -110], anchor: "hand" }, { point: [0, 60], angle: 100, fixed: true }], pose: "cup", hand: "fist", dx: [4, 30, 0] },
  bouquet: { fit: upright([0, 12], [0, -60]), pose: "cup", hand: "grip" },
  fork: { fit: upright([0, 40], [0, -40], -80), pose: "cup", hand: "grip" },
  pepper: { fit: upright([0, 50], [0, -20], -70), pose: "cup", hand: "grip" },
  hanky: { pose: "open", hand: "grip" },
  // EP02
  multa: { level: [[-64, -40], [64, -40]], pose: "paper", hand: "grip" },
  glass: { fit: upright([0, -10], [0, -60]), pose: "cup", hand: "grip" },
  // the cart by its handle: hand low and forward, the basket runs ahead (no fixed angle: it rolls level)
  cart: { pose: "cup", hand: "fist", dx: [0, 60, 30] },
  // EP03
  notebook: { level: [[-90, -50], [90, -50]], pose: "paper", hand: "grip" },
  shampoo: { fit: upright([0, -20], [0, -100]), pose: "cup", hand: "grip" },
  cup: { fit: upright([0, -20], [0, -60]), pose: "cup", hand: "grip" },
  bags: { fit: [{ point: [0, -50], anchor: "hand" }, { point: [0, 60], angle: 90, fixed: true }], pose: "open", hand: "fist" },
  money: { level: [[-70, 0], [70, 0]], pose: "paper", hand: "grip" },
  knitting: { level: [[-50, 0], [50, -40]], pose: "paper", hand: "grip" },
  // the umbrella stands straight up from the fist, the canopy over the head
  umbrella: { fit: upright([0, 0], [0, -320]), pose: "cup", hand: "fist", dx: [0, -30, 10] },
  basket: { level: [[-110, -20], [110, -20]], pose: "paper", hand: "grip" },
  teddy: { fit: upright([-40, 40], [0, -10]), pose: "cup", hand: "grip" },
  match: { fit: upright([0, 0], [0, -80]), pose: "cup", hand: "grip" },
  gamepad: { level: [[-90, 0], [90, 0]], pose: "phone", hand: "grip" },
  // EP04 (V6 audit: these had no grip, so they turned with the forearm — the "buggy pizza")
  pizzaWhole: { level: [[-120, 40], [120, 40]], pose: "paper", hand: "grip" },
  pizzaBox: { level: [[-140, 30], [140, 30]], pose: "paper", hand: "grip" },
  coins: { level: [[-40, 4], [40, 4]], pose: "cup", hand: "grip" },
  bread: { level: [[-50, 6], [50, 6]], pose: "cup", hand: "grip" },
  autograph: { fit: upright([0, 60], [0, -80]), pose: "paper", hand: "grip" },
  // EP05
  bottle: { fit: upright([0, 20], [0, -100]), pose: "cup", hand: "grip" },
  ledger: { fit: upright([0, 150], [0, -150]), pose: "paper", hand: "grip" },
  test: { fit: upright([0, 180], [0, -180]), pose: "paper", hand: "grip" },
  heart: { pose: "cup", hand: "grip" },
};

/** The `grab` options for a kind (engine action fields), merged over the object's own. */
export function gripGrab(kind: ObjectKind, own: Record<string, unknown> | undefined, anchor: string, facingLeft = false): Record<string, unknown> {
  const g = GRIPS[kind];
  const base = { ...(own ?? {}), anchor };
  if (g?.level && anchor.startsWith("hand")) {
    const [a, b] = facingLeft ? [g.level[1], g.level[0]] : g.level;
    return { ...base, fit: [{ point: a, anchor }, { point: b, angle: 0, fixed: true }] };
  }
  if (!g?.fit || !anchor.startsWith("hand")) return base;
  // the fit's first point sits on the holding anchor (hand or handB)
  return { ...base, fit: g.fit.map((p, i) => (i === 0 ? { ...p, anchor } : p)) };
}

/** The looping hold clip name for an arm ("hand" = near arm F, "handB" = far arm B). */
export const holdClipName = (kind: ObjectKind, anchor: string) => (GRIPS[kind]?.pose && anchor.startsWith("hand") ? `hold${anchor === "handB" ? "B" : "F"}_${kind}` : undefined);

/** The ActSpec of a hold clip: the arm parked in the grip's pose, gripping (a 1 s loop). */
export function holdSpec(kind: ObjectKind, arm: "F" | "B") {
  const g = GRIPS[kind]!;
  const key = (f: number) => ({ f, pose: g.pose!, hand: g.hand ?? "grip", ...(g.dx ? { dx: g.dx } : {}) });
  return { frames: 30, loop: true, [arm]: [key(0), key(29)] };
}

/** Carrying someone in both arms (a cat, a baby): both hands under them at the belly, gripping. */
export const CARRY_SPEC = {
  frames: 30, loop: true,
  F: [{ f: 0, pose: "cup" as HandName, dx: [-14, 4, 16] as [number, number, number], hand: "grip" as const }, { f: 29, pose: "cup" as HandName, dx: [-14, 4, 16] as [number, number, number], hand: "grip" as const }],
  B: [{ f: 0, pose: "cup" as HandName, dx: [-18, -8, 10] as [number, number, number], hand: "grip" as const }, { f: 29, pose: "cup" as HandName, dx: [-18, -8, 10] as [number, number, number], hand: "grip" as const }],
};
