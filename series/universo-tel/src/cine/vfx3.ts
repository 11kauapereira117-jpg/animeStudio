/**
 * EP03 additions to the VFX library — the "Vitinho" comic grammar as named, reusable effects
 * (all built on engine actions: focusLines with a replacing backdrop, particles, faceFx, fx):
 *
 *   MOOD BACKDROPS  moodBg(kind): the set is replaced by a flat colour with focus lines behind the
 *                   actors — red (indignation), blue (embarrassment), dark (suspense), gold (glory),
 *                   pink (tenderness). The actors stay drawn clean on top.
 *   TELEPORT        teleSmoke: a burst of coloured smoke round an actor (with the poof of `appear`)
 *   WEATHER         rain: screen-space rain for a while (with splashes on the ground)
 *   FACE            vein (anger vein), cry (streaming tears), teary, faceSweat (drop on the face)
 *   IDEA            bulb: a light bulb lighting up over the head
 *   GLORY           goldAura: a golden aura (the liar's moment of glory, just before the fall)
 *   IMPACT          shock: a shockwave ring at an actor; confetti burst
 */
type Action = Record<string, unknown>;
const FPS = 30;
const s = (f: number) => Math.round((f / FPS) * 10000) / 10000;
const INK = "#262234";

export const MOODS = {
  red: { fill: "#e8413e", color: "#ff8a6a" },
  blue: { fill: "#3b6fd1", color: "#8fb8ff" },
  dark: { fill: "#1d1a2e", color: "#4a4570" },
  gold: { fill: "#f2b52c", color: "#fff0a0" },
  pink: { fill: "#f28fb0", color: "#ffd0e0" },
} as const;
export type Mood = keyof typeof MOODS;

/** The set replaced by a flat mood colour with focus lines, behind the actors (or up to `actor`). */
export const moodBg = (at: number, frames: number, mood: Mood, actor?: string): Action =>
  ({ at: s(at), action: "fx", type: "focusLines", duration: s(frames), layer: "replace", fill: MOODS[mood].fill, color: MOODS[mood].color, ...(actor ? { actor } : {}) });

/** Coloured teleport smoke bursting round an actor's body. */
export const teleSmoke = (at: number, actor: string, palette = ["#f2c9ff", "#bfe3ff", "#ffe7a0", "#ffffff"]): Action[] => [
  { at: s(at), action: "particles", preset: "smoke", actor, anchor: "origin", offset: [0, -220], emitter: "area", width: 300, height: 460, burst: 22, duration: 0,
    lifetime: [0.35, 0.6], speed: [220, 380], spread: 360, direction: -90, gravity: [0, -80], size: [16, 30, 8], opacity: [1, 0.9, 0], palette, ink: INK, inkWidth: 3, layer: "over" },
  { at: s(at), action: "particles", preset: "sparks", actor, anchor: "head", burst: 18, duration: 0, palette: ["#fff6b0", "#ffffff", "#ffd84d"], layer: "over" },
];

/** Rain over the whole frame for `frames` (already falling when it starts). */
export const rain = (at: number, frames: number, heavy = 1): Action =>
  ({ at: s(at), action: "particles", preset: "rain", duration: s(frames), rate: 340 * heavy, x: 540, y: -100, width: 1600, prewarm: true });

const faceFx = (at: number, actor: string, value: string, frames = 4): Action => ({ at: s(at), actor, action: "pose", control: "faceFx", value, duration: s(frames) });
export const vein = (at: number, actor: string): Action => faceFx(at, actor, "vein");
export const cry = (at: number, actor: string): Action => faceFx(at, actor, "crying");
export const teary = (at: number, actor: string): Action => faceFx(at, actor, "teary");
export const faceSweat = (at: number, actor: string): Action => faceFx(at, actor, "sweat");
export const faceClear = (at: number, actor: string): Action => faceFx(at, actor, "none");

/** The idea bulb over the head. */
export const bulb = (at: number, actor: string, frames = 36): Action =>
  ({ at: s(at), action: "fx", type: "lightbulb", actor, anchor: "head", offset: [0, -150], scale: 1.6, duration: s(frames), fill: "#fff36b", color: INK });
/** A golden aura round the body. */
export const goldAura = (at: number, actor: string, frames = 30): Action =>
  ({ at: s(at), action: "fx", type: "aura", actor, duration: s(frames), fill: "#ffd23f", color: "#ffe98a" });
/** A shockwave ring at the actor's body. */
export const shock = (at: number, actor: string): Action => ({ at: s(at), action: "fx", type: "shockwave", actor, anchor: "body", scale: 1.6, duration: s(14), layer: "over" });
/** Anger puffs (the engine's cross-vein mark) at the head. */
export const angerMark = (at: number, actor: string, frames = 30): Action =>
  ({ at: s(at), action: "fx", type: "anger", actor, anchor: "head", offset: [80, -70], scale: 1.5, duration: s(frames), fill: "#e8413e", color: INK });
/** A confetti burst from an actor (a happy end, a reunion). */
export const confetti = (at: number, actor: string): Action =>
  ({ at: s(at), action: "particles", preset: "confetti", actor, anchor: "head", offset: [0, -60], burst: 70, duration: 0, layer: "over" });
