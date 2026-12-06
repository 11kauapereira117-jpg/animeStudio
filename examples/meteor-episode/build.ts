/**
 * "Os três amigos e o meteoro" — a 15 s experimental episode, vertical 720×1280 at 24 fps.
 *
 *   walk     0–6 s   three friends walk down a street at sunset (lateral tracking); Yuki stops,
 *                    looks up, is scared and points; the camera pushes in on her face, then tilts
 *                    up along her gaze
 *   sky      6–9 s   cut to the sky: a big meteor tears through the clouds, the camera follows it
 *   faces    9–12 s  cut to the three faces lit by the meteor: Ken recoils, Taro steps in front
 *   impact  12–15 s  wide: the meteor passes over the buildings and falls behind them; a flash
 *                    lights the street, the friends shield themselves; cut to black
 *
 * The cast (`cast()`) and the set (`street()`, `sky()`) are plain functions: another episode
 * imports them and gets the same characters and the same street.
 *
 *   npx tsx examples/meteor-episode/build.ts stills [scene…]   (contact sheets → out/<scene>.png)
 *   npx tsx examples/meteor-episode/build.ts frames t1,t2,…    (frames of the whole episode → out/frame-<t>.png)
 *   npx tsx examples/meteor-episode/build.ts video             (out/os-tres-amigos-e-o-meteoro.mp4)
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type ActionDef, type SceneDoc, type SequenceDoc, type ToonDoc, compileScene, evaluateScene, frameToSVG } from "@anime-studio/core";
import { type CartoonLook, cartoonCharacter, clipSpeed } from "@anime-studio/kit";
import { Rasterizer, loadEvaluable, renderVideo } from "../../packages/cli/src/index";

const dir = import.meta.dirname;
const out = join(dir, "out");
export const W = 720;
export const H = 1280;
const FPS = 24;
type Track = NonNullable<SceneDoc["tracks"]>[string];
type Layer = NonNullable<SceneDoc["layers"]>[number];
const act = (o: Record<string, unknown>) => o as ActionDef;

// ---------------------------------------------------------------------------
// The cast: one anime register ("tv") for everyone, the whole episode
// ---------------------------------------------------------------------------

export const LOOKS: Record<string, CartoonLook> = {
  taro: {
    name: "Taro", build: "teen", skin: "#f6d6bd", hair: "animeSpiky", hairColor: "#3550c8", eyeColor: "#e0902a", top: "jacket", topColor: "#ff6b5b",
    top2: "#2f3b52", bottom: "pants", bottomColor: "#2a2f4a", shoes: "sneakers", shoeColor: "#f4f1ea",
  },
  ken: {
    name: "Ken", build: "teen", skin: "#e8b991", hair: "animeShort", hairColor: "#2a2630", eyeColor: "#3fa070", top: "tee", topColor: "#2ec4b6",
    bottom: "pants", bottomColor: "#3b3f5c", shoes: "sneakers", shoeColor: "#e2584a",
  },
  yuki: {
    name: "Yuki", build: "teen", female: true, skin: "#fbe2cf", hair: "animeTwintails", hairColor: "#8d5bd6", eyeColor: "#d04f8a", top: "blouse", topColor: "#ffffff",
    bottom: "skirt", bottomColor: "#2d3e74", shoes: "dress", shoeColor: "#3b2a24",
  },
};
export const cast = (): Record<string, ToonDoc> =>
  Object.fromEntries(Object.entries(LOOKS).map(([id, look]) => [id, cartoonCharacter(look, { style: "anime", anime: "tv" })]));
const characters = cast();

// ---------------------------------------------------------------------------
// The set: a street at sunset, in depth layers (all drawn in one scene space, ground at y = 1000)
// ---------------------------------------------------------------------------

export const GROUND = 1000;
const INK = "#1d1830";
const rect = (x: number, y: number, w: number, h: number, fill: string, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
/*
 * Tiled layer art uses fill-opacity / stroke-opacity, never `opacity`: the rasterizer's guard against
 * resvg's off-canvas opacity panic does not reach art inside a tiled layer's <defs> (see the report).
 */
/** A deterministic pseudo-random number in [0, 1) from an integer. */
const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Buildings along one tile of `period` px: tops between `minH` and `maxH` above `base`, lit windows. */
function skyline(o: { period: number; base: number; minH: number; maxH: number; fill: string; win: string; winOn: number; seed: number; roofs?: boolean }) {
  let x = 0, k = 0, s = "";
  while (x < o.period) {
    const w = Math.min(o.period - x, 120 + rnd(o.seed + k) * 160);
    const h = o.minH + rnd(o.seed + k + 50) * (o.maxH - o.minH);
    const top = o.base - h;
    s += rect(x, top, w + 1, h + 400, o.fill);
    if (o.roofs && rnd(o.seed + k + 7) > 0.5) s += rect(x + w * 0.2, top - 26, w * 0.18, 26, o.fill) + `<path d="M${x + w * 0.6} ${top} v-60" stroke="${o.fill}" stroke-width="4"/>`;
    // windows: a grid, some lit
    const cols = Math.max(2, Math.floor(w / 34)), rows = Math.floor((h - 30) / 46);
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++)
        if (rnd(o.seed * 7 + k * 31 + r * 5 + c) < o.winOn)
          s += rect(x + 12 + c * ((w - 24) / cols), top + 22 + r * 46, (w - 24) / cols - 10, 22, o.win, `fill-opacity="${(0.55 + rnd(r + c + k) * 0.45).toFixed(2)}"`);
    x += w;
    k++;
  }
  return s;
}

/** The sky: a sunset gradient tall enough for the camera to tilt up into it, and the setting sun. */
export function sky(): Layer[] {
  return [
    {
      id: "sky",
      art: `<defs><linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0e0b2c"/><stop offset="0.35" stop-color="#2b2766"/><stop offset="0.62" stop-color="#7a3a7e"/>
        <stop offset="0.8" stop-color="#d9577a"/><stop offset="0.92" stop-color="#ff9a5b"/><stop offset="1" stop-color="#ffc77a"/></linearGradient></defs>
        ${rect(-400, -2600, 1600, 3700, "url(#skyG)")}`,
      tile: { x: 1600 },
      x: 0, y: 0, z: -10, parallax: 0.12,
    },
    {
      id: "stars",
      art: Array.from({ length: 60 }, (_, i) => `<circle cx="${(rnd(i) * 1400).toFixed(0)}" cy="${(-2400 + rnd(i + 99) * 1700).toFixed(0)}" r="${(1 + rnd(i + 7) * 2).toFixed(1)}" fill="#fff" fill-opacity="${(0.3 + rnd(i + 3) * 0.6).toFixed(2)}"/>`).join(""),
      tile: { x: 1400 },
      x: 0, y: 0, z: -9.8, parallax: 0.12,
    },
    { id: "sun", art: `<circle r="150" fill="#ffd27a" opacity="0.95"/><circle r="230" fill="#ffd27a" opacity="0.18"/>`, x: 120, y: 760, z: -9.5, parallax: 0.08 },
    // clouds at three depths (the sky shot flies through them)
    { id: "cloudsFar", art: clouds(1800, -1500, 260, 0.35, "#a8578a", 11), tile: { x: 1800 }, x: 0, y: 0, z: -9, parallax: 0.25 },
    { id: "cloudsMid", art: clouds(2000, -1100, 420, 0.55, "#c86c86", 23), tile: { x: 2000 }, x: 0, y: 0, z: -8, parallax: 0.45 },
  ];
}
/** A band of soft flat clouds: `n` puffs in one tile, between y0 and y0 + spread. */
function clouds(period: number, y0: number, spread: number, opacity: number, fill: string, seed: number, n = 7) {
  return Array.from({ length: n }, (_, i) => {
    const x = (i / n) * period + rnd(seed + i) * 120, y = y0 + rnd(seed + i + 40) * spread, s = 0.7 + rnd(seed + i + 80) * 0.9;
    return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})" fill="${fill}" fill-opacity="${opacity}">
      <ellipse rx="170" ry="34"/><ellipse cx="-70" cy="-18" rx="90" ry="40"/><ellipse cx="50" cy="-26" rx="100" ry="48"/><ellipse cx="120" cy="-6" rx="70" ry="28"/>
      <path d="M-170 0 H190" stroke="#ffb38a" stroke-width="6" stroke-opacity="0.5"/></g>`;
  }).join("");
}

/** The street: far skyline, tall mid buildings, the shopfronts behind the pavement, the road, and lamp posts in front. */
export function street(): Layer[] {
  return [
    ...sky(),
    { id: "far", art: skyline({ period: 1500, base: 900, minH: 240, maxH: 520, fill: "#4a2f63", win: "#ffcf8a", winOn: 0.12, seed: 3 }), tile: { x: 1500 }, x: 0, y: 0, z: -6, parallax: 0.35 },
    { id: "mid", art: skyline({ period: 1700, base: 930, minH: 420, maxH: 900, fill: "#2c1f45", win: "#ffd98f", winOn: 0.22, seed: 17, roofs: true }), tile: { x: 1700 }, x: 0, y: 0, z: -4, parallax: 0.6 },
    {
      id: "shops",
      art: (() => {
        const p = 900;
        const fronts = [[0, 300, "#6d3f5c"], [300, 260, "#7a4a3a"], [560, 340, "#4f4570"]] as const;
        return fronts.map(([x, w, c]) => `<g>${rect(x, 520, w, 440, c)}${rect(x, 520, w, 26, "#2a1f38")}
          ${rect(x + 30, 640, w - 60, 200, "#ffcf8a", `fill-opacity="0.75"`)}<path d="M${x + 30} 640 h${w - 60}" stroke="${INK}" stroke-width="5"/>
          ${rect(x + 20, 600, w - 40, 30, "#c84a5a")}<path d="M${x + 20} 630 l${(w - 40) / 6} 22 l${(w - 40) / 6} -22 l${(w - 40) / 6} 22 l${(w - 40) / 6} -22 l${(w - 40) / 6} 22 l${(w - 40) / 6} -22" fill="#c84a5a" stroke="${INK}" stroke-width="3"/>
          ${rect(x + w - 80, 860, 50, 100, "#2a1f38")}</g>`).join("") + rect(0, 940, p, 20, "#3a2a40");
      })(),
      tile: { x: 900 },
      x: 0, y: 0, z: -2, parallax: 0.85,
    },
    {
      id: "road",
      art: `${rect(0, 955, 800, 70, "#8a6f7a")}<path d="M0 955 H800" stroke="${INK}" stroke-width="4"/>
        ${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 100} 958 v62" stroke="#6e5662" stroke-width="3"/>`).join("")}
        ${rect(0, 1025, 800, 22, "#b39aa0")}<path d="M0 1025 H800" stroke="${INK}" stroke-width="4"/>
        ${rect(0, 1047, 800, 900, "#4a3a4e")}<path d="M60 1160 h200 M460 1160 h200" stroke="#e8c98a" stroke-width="14" stroke-linecap="round" stroke-opacity="0.8"/>`,
      tile: { x: 800 },
      x: 0, y: 0, z: -1, parallax: 1,
    },
    {
      id: "lamps",
      art: `<g stroke="${INK}" stroke-width="6" stroke-linejoin="round">
        <path d="M200 1180 V430 q0 -40 40 -40 h70" fill="none" stroke-width="16"/><path d="M200 1180 V430 q0 -40 40 -40 h70" fill="none" stroke="#3a3248" stroke-width="10"/>
        <path d="M290 390 h70 l-14 34 h-42 Z" fill="#3a3248"/><ellipse cx="325" cy="428" rx="22" ry="8" fill="#ffe6a8"/>
        ${rect(180, 1140, 40, 60, "#3a3248")}</g>`,
      tile: { x: 1400 },
      x: 0, y: 0, z: 5, parallax: 1.3,
    },
  ];
}

/** The meteor, drawn travelling along +x: a white-hot head, a halo and a long fading tail. */
const meteorArt = (len = 1100, r = 54) => `<defs>
  <linearGradient id="tail" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="0.12" stop-color="#bff3ff"/><stop offset="0.45" stop-color="#7fb8ff" stop-opacity="0.65"/><stop offset="1" stop-color="#5a6cff" stop-opacity="0"/></linearGradient>
  <linearGradient id="tail2" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#ffe9a8"/><stop offset="0.5" stop-color="#ff9a5b" stop-opacity="0.5"/><stop offset="1" stop-color="#ff5b5b" stop-opacity="0"/></linearGradient>
  <radialGradient id="halo"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="0.3" stop-color="#bff3ff" stop-opacity="0.6"/><stop offset="1" stop-color="#7fb8ff" stop-opacity="0"/></radialGradient></defs>
  <circle r="${r * 4.2}" fill="url(#halo)"/>
  <path d="M${r * 0.4} ${-r * 1.05} L${-len} ${-r * 0.1} L${-len} ${r * 0.1} L${r * 0.4} ${r * 1.05} Z" fill="url(#tail)"/>
  <path d="M0 ${-r * 0.6} L${-len * 0.7} 0 L0 ${r * 0.6} Z" fill="url(#tail2)"/>
  ${[-0.75, -0.35, 0.3, 0.7].map((f, i) => `<path d="M${-r * 1.4 - i * 40} ${r * f * 1.2} L${-len * (0.55 + i * 0.1)} ${r * f * 0.3}" stroke="#ffffff" stroke-width="${4 - i * 0.6}" stroke-linecap="round" stroke-opacity="0.7"/>`).join("")}
  <circle r="${r}" fill="#ffffff"/><circle r="${r * 0.62}" cx="${r * 0.12}" fill="#fffbe6"/>
  <path d="M${-r * 0.9} ${-r * 0.55} q${r * 0.6} ${-r * 0.4} ${r * 1.5} ${-r * 0.1}" stroke="#bff3ff" stroke-width="6" fill="none" stroke-opacity="0.8"/>`;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const sunset = (extra: Partial<NonNullable<SceneDoc["lighting"]>> = {}): NonNullable<SceneDoc["lighting"]> => ({
  ambient: { color: "#2a1f5a", opacity: 0.12 },
  lights: [
    { id: "sun", type: "point", x: 120, y: 760, radius: 900, glow: 0.35, color: "#ffb36b", intensity: 1, parallax: 0.08 },
    { id: "key", type: "directional", angle: 15, glow: 0, color: "#ffb36b", intensity: 1 },
    { id: "meteor", type: "point", x: 0, y: -2000, radius: 900, glow: 0.7, color: "#bfe8ff", intensity: 0, parallax: 1 },
  ],
  // No \`shading\` (cel shadow + rim on the actors): it crashes the rasterizer on these rigs (see the report).
  grade: { color: "#ff9a5b", opacity: 0.12, blend: "soft-light" },
  vignette: { color: "#0b0820", opacity: 0.35 },
  ...extra,
}) as never;

const scene = (o: Partial<SceneDoc> & { duration: number }): SceneDoc => ({
  format: "toon-scene",
  version: 1,
  width: W,
  height: H,
  fps: FPS,
  background: "#0e0b2c",
  characters: Object.fromEntries(Object.keys(characters).map((id) => [id, `./${id}.toon.json`])),
  ...o,
});
const idle = (...ids: string[]) => ids.map((a) => act({ at: 0, actor: a, action: "play", clip: "idle", loop: true, layer: -1 }));
const emo = (at: number, actor: string, value: string, duration = 0.15) => act({ at, actor, action: "pose", control: "emotion", value, duration });
const pose = (at: number, actor: string, control: string, value: string | null, duration = 0.25) => act({ at, actor, action: "pose", control, value, duration });
const play = (at: number, actor: string, clip: string, o: Record<string, unknown> = {}) => act({ at, actor, action: "play", clip, ...o });
const look = (at: number, actor: string, target: unknown) => act({ at, actor, action: "lookAt", target });
const light = (at: number, channel: string, value: unknown, duration = 0) => act({ at, action: "light", channel, value, duration });

/** Where the friends are: Ken behind and left, Yuki in the middle, Taro in front and right. */
const ROWS = { ken: { y: GROUND - 14, scale: 0.97, z: 0 }, yuki: { y: GROUND, scale: 1, z: 1 }, taro: { y: GROUND + 14, scale: 1.03, z: 2 } } as const;
const WALK = clipSpeed(characters.yuki, "walk"); // px/s at scale 1: the feet stay planted at this speed

// ---------------------------------------------------------------------------
// Shots
// ---------------------------------------------------------------------------

/** Shot 1 + 2 (0–6 s): the walk, Yuki notices, the push-in on her face, the tilt up along her gaze. */
function walk(): SceneDoc {
  const L = 6, STOP = 3.0;
  const x0 = { ken: 520, yuki: 690, taro: 860 };
  const yStop = x0.yuki + WALK * STOP;
  // Ken and Taro walk on a few more steps before noticing she stopped.
  const kenStop = 3.45, taroStop = 3.6;
  const xs = {
    ken: x0.ken + WALK * ROWS.ken.scale * kenStop,
    taro: x0.taro + WALK * ROWS.taro.scale * taroStop,
  };
  const skyPoint: [number, number] = [yStop + 520, -700]; // where she looks: up and ahead
  return scene({
    duration: L,
    layers: street(),
    lighting: sunset(),
    actors: (["ken", "yuki", "taro"] as const).map((id) => ({ id, character: id, x: x0[id], ...ROWS[id] })),
    props: [{ id: "glint", art: `<circle r="46" fill="#bff3ff" fill-opacity="0.3"/><path d="M0 -70 Q6 -6 70 0 Q6 6 0 70 Q-6 6 -70 0 Q-6 -6 0 -70 Z" fill="#ffffff"/><circle r="12" fill="#ffffff"/>`, x: skyPoint[0] + 40, y: skyPoint[1] - 80, z: -7, parallax: 1, scale: 0, opacity: 0 }],
    tracks: {
      "props.glint.scale": [[0, 0], [4.2, 0], [4.6, 1.2, "easeOut"], [6, 3.4, "easeIn"]],
      "props.glint.opacity": [[0, 0], [4.2, 0], [4.5, 1]],
      "props.glint.rotation": [[0, 0], [6, 90]],
    },
    script: [
      ...idle("ken", "yuki", "taro"),
      emo(0, "ken", "happy", 0), emo(0, "yuki", "neutral", 0), emo(0, "taro", "happy", 0),
      // Walking along together, chatting (heads turn to each other).
      act({ at: 0, actor: "ken", action: "walkTo", x: xs.ken, speed: WALK * ROWS.ken.scale }),
      act({ at: 0, actor: "yuki", action: "walkTo", x: yStop, speed: WALK }),
      act({ at: 0, actor: "taro", action: "walkTo", x: xs.taro, speed: WALK * ROWS.taro.scale }),
      look(0.4, "taro", "yuki"), look(1.6, "taro", null),
      look(0.9, "ken", "taro"), look(2.2, "ken", null),
      // Yuki notices a light: stops, raises her head, is scared, points to the sky.
      look(2.6, "yuki", skyPoint),
      emo(2.75, "yuki", "surprised", 0.12),
      act({ at: 2.75, actor: "yuki", action: "fx", type: "surprise" }),
      emo(3.5, "yuki", "scared", 0.15),
      act({ at: 3.45, actor: "yuki", action: "fx", type: "exclaim" }),
      play(3.6, "yuki", "pointUp", { duration: 2.6, fadeIn: 0.25 }),
      // Ken and Taro stop, turn back to her, then look up too.
      act({ at: kenStop + 0.25, actor: "ken", action: "face", direction: "right" }),
      look(kenStop + 0.1, "ken", "yuki"),
      look(taroStop + 0.1, "taro", "yuki"),
      act({ at: taroStop + 0.15, actor: "taro", action: "face", direction: "left" }),
      emo(4.2, "taro", "surprised", 0.12), emo(4.3, "ken", "surprised", 0.12),
      look(4.6, "taro", skyPoint), look(4.7, "ken", skyPoint),
      // Camera: lateral tracking of the group, push in on Yuki's face, then tilt up along her gaze.
      act({ at: 0, action: "camera", x: x0.yuki + 60, y: GROUND - 330, zoom: 1, duration: 0 }),
      act({ at: 0, action: "camera", follow: "yuki", offset: [70, -330], axes: "x", lag: 0.35, lookAhead: 0.25, blend: 0.01 }),
      act({ at: 0, action: "camera", handheld: 2 }),
      act({ at: 3.0, action: "camera", follow: null }),
      act({ at: 3.05, action: "camera", x: yStop + 30, y: GROUND - 440, zoom: 3.2, duration: 0.8, ease: "sineInOut" }),
      act({ at: 4.45, action: "camera", x: skyPoint[0] - 80, y: skyPoint[1] + 150, zoom: 1.1, duration: 1.5, ease: "sineInOut" }),
      act({ at: 3.1, action: "camera", punch: 0.06, duration: 0.35 }),
    ],
  });
}

/** Shot 3 (6–9 s): the sky. The meteor tears through the clouds; the camera chases it. */
function skyShot(): SceneDoc {
  const L = 3;
  // The path in scene space (drawn at parallax 1 here): from high left to low right.
  const P0: [number, number] = [-300, -2050], P1: [number, number] = [1500, -900];
  const ang = (Math.atan2(P1[1] - P0[1], P1[0] - P0[0]) * 180) / Math.PI;
  const at = (f: number): [number, number] => [P0[0] + (P1[0] - P0[0]) * f, P0[1] + (P1[1] - P0[1]) * f];
  const keys = (i: 0 | 1, lagF = 0, ofs = 0): Track => [0, 0.25, 0.5, 0.75, 1].map((f) => [f * L, at(Math.max(0, f - lagF))[i] + ofs] as [number, number]);
  // Close clouds the meteor flies past (in front of and behind it).
  const near = (id: string, x: number, y: number, s: number, z: number, p: number, o = 0.95) => ({ id, art: clouds(1, 0, 0, o, z > 0 ? "#e7a0a8" : "#b65f8a", 5 + x, 1), x, y, z, parallax: p, scale: s });
  return scene({
    duration: L,
    layers: sky().filter((l) => l.id !== "sun"),
    lighting: sunset({ ambient: { color: "#1a1440", opacity: 0.2 } }),
    props: [
      near("c1", 120, -1720, 1.6, -3, 0.8, 0.85),
      near("c2", 700, -1250, 2.2, -3, 0.85, 0.9),
      near("c3", 420, -1450, 2.6, 3, 1.15),
      near("c4", 1250, -950, 2.4, 3, 1.2),
      near("c5", 950, -1550, 1.5, -3, 0.75, 0.8),
      { id: "meteor", art: meteorArt(1250, 62), x: P0[0], y: P0[1], rotation: ang, z: 0, parallax: 1 },
    ],
    tracks: {
      "props.meteor.x": keys(0),
      "props.meteor.y": keys(1),
      "lights.meteor.x": keys(0),
      "lights.meteor.y": keys(1),
      // The camera chases the meteor, a beat behind it, so the meteor crosses the frame.
      "camera.x": [[0, 60], [L, 1180, "sineInOut"]],
      "camera.y": [[0, -1820], [L, -1000, "sineInOut"]],
      "camera.zoom": [[0, 0.95], [L, 0.8, "sineInOut"]],
      "camera.rotation": [[0, -3], [L, 4, "sineInOut"]],
    },
    script: [
      light(0, "lights.meteor.intensity", 1.6),
      light(0, "lights.meteor.radius", 1100),
      act({ at: 0, action: "particles", preset: "sparks", prop: "meteor", rate: 70, burst: 0, duration: L, lifetime: 0.7, speed: 260, gravity: 300, scale: 1.2, space: "world" }),
      act({ at: 0.3, action: "shake", amount: 6, duration: 2.4, frequency: 18 }),
      act({ at: 0.9, action: "fx", type: "speedLines", angle: ang, duration: 1.4, layer: "over", color: "#ffffff" }),
    ],
  });
}

/** Shot 4 (9–12 s): the three faces in the meteor's light. Ken recoils, Taro steps in front of Yuki. */
function faces(): SceneDoc {
  const L = 3;
  const X = 2000;
  const pos = { ken: X - 135, yuki: X, taro: X + 135 };
  const up: [number, number] = [X + 500, GROUND - 1500];
  return scene({
    duration: L,
    layers: street(),
    lighting: sunset({
      ambient: { color: "#20184a", opacity: 0.38 },
      grade: { color: "#9fd8ff", opacity: 0.18, blend: "soft-light" },
    }),
    actors: (["ken", "yuki", "taro"] as const).map((id) => ({ id, character: id, x: pos[id], ...ROWS[id] })),
    tracks: {
      // The meteor's light sweeps over the faces from upper left to upper right as it passes.
      "lights.meteor.x": [[0, X - 600], [L, X + 600, "sineInOut"]],
      "lights.meteor.y": [[0, GROUND - 900], [L, GROUND - 700]],
      "lights.meteor.intensity": [[0, 1.0], [1.2, 1.6], [L, 2.0]],
      "lights.meteor.radius": [[0, 700], [L, 900]],
      "lighting.grade.opacity": [[0, 0.1], [L, 0.28, "sineInOut"]],
    },
    script: [
      ...idle("ken", "yuki", "taro"),
      emo(0, "ken", "scared", 0), emo(0, "yuki", "scared", 0), emo(0, "taro", "surprised", 0),
      look(0, "ken", up), look(0, "yuki", up), look(0, "taro", up),
      pose(0, "yuki", "faceFx", "sweat", 0),
      // Ken: a jolt of fear, a step back, trembling.
      act({ at: 0.5, actor: "ken", action: "fx", type: "surprise" }),
      pose(0.55, "ken", "jaw", "gape", 0.1),
      act({ at: 0.55, actor: "ken", action: "set", channel: "x", value: pos.ken - 45, duration: 0.4, ease: "easeOut" }),
      play(0.55, "ken", "scared", { duration: 2.45, loop: true, fadeIn: 0.1 }),
      pose(0.7, "ken", "faceFx", "sweat", 0.2),
      // Yuki: shrinks back.
      play(0.9, "yuki", "scared", { duration: 2.1, loop: true, fadeIn: 0.15, weight: 0.7 }),
      // Taro: determined, moves half in front of Yuki, guard up, to shield her.
      emo(1.0, "taro", "determined", 0.2),
      act({ at: 1.0, actor: "taro", action: "set", channel: "x", value: pos.yuki + 70, duration: 0.55, ease: "sineInOut" }),
      act({ at: 1.0, actor: "taro", action: "set", channel: "z", value: 3, duration: 0 }),
      play(1.1, "taro", "stance", { duration: 1.9, loop: true, fadeIn: 0.25 }),
      // Camera: a tight three-shot on the faces (chest up), pushing in slowly, handheld.
      act({ at: 0, action: "camera", x: X - 15, y: GROUND - 445, zoom: 1.55, duration: 0 }),
      act({ at: 0, action: "camera", x: X - 5, y: GROUND - 455, zoom: 1.75, duration: L, ease: "sineInOut" }),
      act({ at: 0, action: "camera", handheld: 4 }),
      act({ at: 0.55, action: "camera", punch: 0.05, duration: 0.3 }),
      act({ at: 0.05, action: "fx", type: "focusLines", duration: 0.6, color: "#ffffff" }),
    ],
  });
}

/** Shot 5 (12–15 s): wide. The meteor passes over the buildings and falls behind them; the flash; black. */
function impact(): SceneDoc {
  const L = 3, HIT = 1.55, END = 2.8;
  const X = 2000;
  const pos = { ken: X - 175, yuki: X - 20, taro: X + 50 }; // Taro still half in front of Yuki (shot 4)
  const C: [number, number] = [W / 2, H / 2];
  // The camera is keyed here (not a camera action) so the meteor can be placed against it exactly.
  const ZOOM = 0.78;
  const cam0: [number, number] = [X - 260, -420], cam1: [number, number] = [X + 40, 520], T1 = HIT + 0.1;
  const sine = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, u)));
  const camAt = (t: number): [number, number] => [cam0[0] + (cam1[0] - cam0[0]) * sine(t / T1), cam0[1] + (cam1[1] - cam0[1]) * sine(t / T1)];
  // The meteor's path on screen: in at the upper left, accelerating down behind the rooftops at right.
  const S0: [number, number] = [90, 230], S1: [number, number] = [520, 690];
  const P = 0.5; // it is far away: half parallax, behind the mid buildings (z)
  const meteorAt = (t: number): [number, number] => {
    const u = Math.pow(Math.min(1, t / HIT), 1.5);
    const sx = S0[0] + (S1[0] - S0[0]) * u, sy = S0[1] + (S1[1] - S0[1]) * Math.pow(u, 1.15);
    const c = camAt(t);
    // scene point seen at (sx, sy), moved back by the part of the camera move a far plane does not follow
    return [c[0] + (sx - C[0]) / ZOOM - (c[0] - C[0]) * (1 - P), c[1] + (sy - C[1]) / ZOOM - (c[1] - C[1]) * (1 - P)];
  };
  const ts = Array.from({ length: Math.round(HIT / 0.05) + 1 }, (_, i) => Math.min(HIT, i * 0.05));
  const mk = (i: 0 | 1): Track => ts.map((t) => [t, Math.round(meteorAt(t)[i] * 10) / 10] as [number, number]);
  const ang = (Math.atan2(S1[1] - S0[1], S1[0] - S0[0]) * 180) / Math.PI;
  const hit = meteorAt(HIT);
  // The light follows the meteor on screen (lights at parallax 1: the same screen point).
  const lightAt = (t: number): [number, number] => {
    const m = meteorAt(t), c = camAt(t);
    return [m[0] + (c[0] - C[0]) * (1 - P), m[1] + (c[1] - C[1]) * (1 - P)];
  };
  const lk = (i: 0 | 1): Track => [...ts.map((t) => [t, Math.round(lightAt(t)[i])] as [number, number]), [L, Math.round(lightAt(HIT)[i])]];
  return scene({
    duration: L,
    layers: street(),
    lighting: sunset(),
    actors: (["ken", "yuki", "taro"] as const).map((id) => ({ id, character: id, x: pos[id], ...ROWS[id], ...(id === "taro" ? { z: 3 } : {}) })),
    props: [
      { id: "meteor", art: meteorArt(900, 46), x: mk(0)[0][1] as number, y: mk(1)[0][1] as number, rotation: ang, z: -5, parallax: P },
      { id: "dome", art: `<defs><radialGradient id="dome"><stop offset="0" stop-color="#ffffff"/><stop offset="0.35" stop-color="#d8f6ff" stop-opacity="0.9"/><stop offset="0.7" stop-color="#ffb36b" stop-opacity="0.45"/><stop offset="1" stop-color="#ff7a5b" stop-opacity="0"/></radialGradient></defs><ellipse rx="700" ry="520" fill="url(#dome)"/>`, x: hit[0], y: hit[1], z: -5, parallax: P, scale: 0.01, opacity: 0 },
      { id: "white", art: rect(-2000, -2000, 4000, 4000, "#ffffff"), x: 0, y: 0, z: 50, parallax: 0, opacity: 0 },
      { id: "black", art: rect(-2000, -2000, 4000, 4000, "#000000"), x: 0, y: 0, z: 51, parallax: 0, opacity: 0 },
    ],
    tracks: {
      "camera.x": [[0, cam0[0]], [T1, cam1[0], "sineInOut"]],
      "camera.y": [[0, cam0[1]], [T1, cam1[1], "sineInOut"]],
      "camera.zoom": [[0, ZOOM]],
      "props.meteor.x": mk(0),
      "props.meteor.y": mk(1),
      "props.meteor.opacity": [[0, 1], [HIT - 0.02, 1], [HIT, 0]],
      "lights.meteor.x": lk(0),
      "lights.meteor.y": lk(1),
      "lights.meteor.intensity": [[0, 1.2], [HIT, 1.6], [HIT + 0.1, 2.4], [L, 1.6]],
      "lights.meteor.radius": [[0, 650], [HIT, 650], [HIT + 0.4, 1200]],
      "props.dome.scale": [[0, 0.01], [HIT, 0.01], [HIT + 0.45, 1.1, "easeOut"], [L, 1.35]],
      "props.dome.opacity": [[0, 0], [HIT, 0], [HIT + 0.06, 1], [L, 0.9]],
      "props.white.opacity": [[0, 0], [HIT, 0], [HIT + 0.04, 0.8], [HIT + 0.4, 0, "easeOut"], [2.4, 0], [2.72, 0.95, "easeIn"]],
      "props.black.opacity": [[0, 0], [END - 0.001, 0], [END, 1, "step"]],
      "lighting.grade.color": [[0, "#ff9a5b"], [HIT, "#ff9a5b"], [HIT + 0.1, "#dff4ff"]],
      "lighting.grade.opacity": [[0, 0.12], [HIT, 0.12], [HIT + 0.1, 0.24], [L, 0.16]],
    },
    script: [
      ...idle("ken", "yuki", "taro"),
      emo(0, "ken", "scared", 0), emo(0, "yuki", "scared", 0), emo(0, "taro", "determined", 0),
      look(0, "ken", "meteor"), look(0, "yuki", "meteor"), look(0, "taro", "meteor"),
      play(0, "ken", "scared", { duration: HIT + 0.2, loop: true, fadeIn: 0 }),
      play(0, "yuki", "scared", { duration: HIT + 0.2, loop: true, fadeIn: 0, weight: 0.7 }),
      play(0, "taro", "stance", { duration: HIT + 0.2, loop: true, fadeIn: 0 }),
      // The impact: all three shield their eyes, Ken and Yuki shrink away.
      emo(HIT, "ken", "wince", 0.08), emo(HIT, "yuki", "wince", 0.08), emo(HIT, "taro", "wince", 0.08),
      play(HIT + 0.02, "yuki", "facepalm", { fadeIn: 0.1 }),
      play(HIT + 0.02, "ken", "facepalm", { fadeIn: 0.1 }),
      play(HIT + 0.06, "taro", "facepalm", { fadeIn: 0.12 }),
      act({ at: HIT + 0.05, actor: "ken", action: "set", channel: "x", value: pos.ken - 50, duration: 0.4, ease: "easeOut" }),
      act({ at: HIT + 0.05, actor: "yuki", action: "set", channel: "x", value: pos.yuki - 30, duration: 0.4, ease: "easeOut" }),
      act({ at: HIT, action: "shake", amount: 20, duration: 1.1, frequency: 14 }),
      act({ at: HIT + 0.05, action: "particles", preset: "leaves", space: "screen", duration: 1.2 }),
      act({ at: HIT, action: "camera", punch: -0.05, duration: 0.5 }),
      // Cut to black. The light glows are drawn over every prop, so they go off with the cut; the
      // transition (which only covers while it runs) carries the black to the last frame.
      light(END, "lights.meteor.intensity", 0), light(END, "lights.sun.intensity", 0), light(END, "lighting.grade.opacity", 0),
      act({ at: END, action: "transition", type: "fade", mode: "out", duration: L - END + 0.05, color: "#000000" }),
    ],
  });
}

const shots: Record<string, () => SceneDoc> = { walk, sky: skyShot, faces, impact };

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

mkdirSync(out, { recursive: true });
for (const [id, c] of Object.entries(characters)) writeFileSync(join(out, `${id}.toon.json`), JSON.stringify(c));
const docs = Object.fromEntries(Object.entries(shots).map(([id, make]) => [id, make()]));
for (const [id, doc] of Object.entries(docs)) writeFileSync(join(out, `${id}.scene.json`), JSON.stringify(doc, null, 1));
const seq = {
  format: "toon-sequence",
  version: 1,
  width: W,
  height: H,
  fps: FPS,
  scenes: Object.fromEntries(Object.keys(docs).map((id) => [id, `${id}.scene.json`])),
  shots: Object.keys(docs).map((scene) => ({ scene })),
} as SequenceDoc;
const seqFile = join(out, "episode.sequence.json");
writeFileSync(seqFile, JSON.stringify(seq, null, 1));

const [mode = "stills", arg, ...rest] = process.argv.slice(2);
if (mode === "stills") {
  for (const name of arg ? [arg, ...rest] : Object.keys(docs)) {
    const doc = docs[name];
    const sc = compileScene(doc, { characters });
    const n = 6;
    const ts = Array.from({ length: n }, (_, i) => (doc.duration * (i + 0.5)) / n);
    const raster = new Rasterizer({ width: 360, height: 640 });
    const files = ts.map((t, i) => {
      const f = join(out, `${name}-${i}.png`);
      writeFileSync(f, raster.png(frameToSVG(evaluateScene(sc, Math.round(t * FPS) / FPS))));
      return f;
    });
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...files.flatMap((f) => ["-i", f]), "-filter_complex", `hstack=inputs=${n}`, join(out, `${name}.png`)]);
    console.log(`${name}: ${ts.map((t) => t.toFixed(2)).join(", ")} → out/${name}.png`);
  }
} else if (mode === "frames") {
  const ev = await loadEvaluable(seqFile);
  const raster = new Rasterizer({ width: W, height: H });
  for (const t of (arg ?? "1").split(",")) {
    writeFileSync(join(out, `frame-${t}.png`), raster.png(frameToSVG(ev.frameAtTime(Number(t)))));
    console.log(`out/frame-${t}.png`);
  }
} else if (mode === "video") {
  const target = join(out, "os-tres-amigos-e-o-meteoro.mp4");
  const r = await renderVideo(seqFile, { out: target, crf: 18, onProgress: (d, n) => process.stdout.write(`\r${d}/${n}`) });
  console.log(`\n${r.frames} frames (${r.duration.toFixed(2)} s) in ${r.elapsed.toFixed(1)} s → ${target}`);
} else throw new Error(`unknown mode "${mode}" (stills | frames | video)`);
