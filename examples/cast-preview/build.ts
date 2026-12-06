/**
 * A preview of every kind of character the kit builds, one short scene each, joined in one video:
 *
 *   title      the title card
 *   cartoon    nine humans in the modern cartoon style (the promo's cast and the skills' cast)
 *   tv         anime, the modern TV register
 *   adventure  anime, the adventure register
 *   film       anime, the film register
 *   styles     one look in four styles: modern, painted, flat, anime
 *   animals    the ten animal species walking, trotting and galloping
 *   birds      the five birds
 *   creatures  a jelly blob and the five living props
 *   finale     a wave goodbye
 *
 *   npx tsx examples/cast-preview/build.ts stills [scene…]   (contact sheets → out/<scene>.png)
 *   npx tsx examples/cast-preview/build.ts video             (out/cast-preview.mp4)
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type ActionDef, type SceneDoc, type SequenceDoc, type ToonDoc, compileScene, evaluateScene, frameToSVG } from "@anime-studio/core";
import {
  ANIMAL_SPECIES, type AnimalSpecies, type BirdKind, type CartoonLook, type CartoonOptions, type LivingPropKind,
  animalCharacter, birdCharacter, blobCharacter, cartoonCharacter, clipSpeed, livingPropCharacter,
} from "@anime-studio/kit";
import { Rasterizer, renderVideo } from "../../packages/cli/src/index";
import { LOOKS as SKILL_LOOKS } from "../../skills/animestudio-characters/examples/cast";
import { LOOKS as PROMO_LOOKS } from "../promo/cast";
import { C, FONT, GROUND, H, W, rect, stage, street, studio } from "../promo/look";

const dir = import.meta.dirname;
const out = join(dir, "out");
const FPS = 24;
type Track = NonNullable<SceneDoc["tracks"]>[string];
const act = (o: Record<string, unknown>) => o as ActionDef;
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// ---------------------------------------------------------------------------
// The cast
// ---------------------------------------------------------------------------

const ANIME: Record<string, CartoonLook> = {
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
  kaiA: { ...PROMO_LOOKS.kai, hair: "animeSpiky", eyeColor: "#3f7fd0" },
};
const REGISTERS = ["tv", "adventure", "film"] as const;

const ANIMALS: Record<AnimalSpecies, Parameters<typeof animalCharacter>[0]> = {
  dog: { name: "Biscuit", species: "dog", color: "#d9a05b", collar: C.coral },
  cat: { name: "Miso", species: "cat", color: "#6d6f80" },
  fox: { name: "Rua", species: "fox", color: "#e07a32" },
  horse: { name: "Comet", species: "horse", color: "#b0703c", mane: "#3a2418", markings: ["blaze", "socks"] },
  hog: { name: "Truffle", species: "hog", color: "#f0a6a0" },
  rabbit: { name: "Clover", species: "rabbit", color: "#e9e1d6" },
  bear: { name: "Bruno", species: "bear", color: "#7a4e2e" },
  sheep: { name: "Nuvem", species: "sheep", color: "#f4f0e6" },
  mouse: { name: "Pip", species: "mouse", color: "#a9a2a8" },
  dragon: { name: "Ember", species: "dragon", color: "#4fa36a" },
} as never;
const BIRDS: Record<BirdKind, Parameters<typeof birdCharacter>[0]> = {
  songbird: { name: "Tico", kind: "songbird", color: "#4f8fd6" },
  pigeon: { name: "Pombo", kind: "pigeon", color: "#9a9fb0" },
  duck: { name: "Pato", kind: "duck", color: "#fbf6ea", beak: "#f2a33a", legs: "#f2a33a" },
  chicken: { name: "Galinha", kind: "chicken", color: "#f2e2c4" },
  owl: { name: "Coruja", kind: "owl", color: "#9a6a44" },
} as never;
const PROPS: Record<LivingPropKind, string> = { teapot: C.teal, mug: C.coral, lamp: "#f2b544", box: "#d9b26a", can: "#c84a5a" };

const characters: Record<string, ToonDoc> = {};
for (const [id, look] of Object.entries({ ...PROMO_LOOKS, ...SKILL_LOOKS })) characters[id] = cartoonCharacter(look);
for (const r of REGISTERS) for (const [id, look] of Object.entries(ANIME)) characters[`${id}_${r}`] = cartoonCharacter(look, { style: "anime", anime: r });
const STYLES: CartoonOptions["style"][] = ["modern", "painted", "flat", "anime"];
for (const s of STYLES) characters[`kai_${s}`] = cartoonCharacter(s === "anime" ? ANIME.kaiA : PROMO_LOOKS.kai, { style: s });
for (const s of ANIMAL_SPECIES) characters[s] = animalCharacter(ANIMALS[s]);
for (const [k, look] of Object.entries(BIRDS)) characters[k] = birdCharacter(look);
characters.blob = blobCharacter({ name: "Gloop", color: "#7ccf6a", antennae: true, spots: "#5aae4c" });
for (const [k, color] of Object.entries(PROPS)) characters[k] = livingPropCharacter({ name: k, kind: k as LivingPropKind, color, steam: k === "teapot" });

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const scene = (o: Partial<SceneDoc> & { duration: number }): SceneDoc => ({
  format: "toon-scene",
  version: 1,
  width: W,
  height: H,
  fps: FPS,
  background: C.sky,
  characters: Object.fromEntries(Object.keys(characters).map((id) => [id, `./${id}.toon.json`])),
  ...o,
});

/** A title chip at the top centre. */
const title = (t: string, sub: string) => ({
  id: "title",
  art: (() => {
    const w = Math.max(t.length * 40, sub.length * 19) + 100;
    return `<g font-family="${FONT}" text-anchor="middle"><rect x="${-w / 2}" y="0" width="${w}" height="140" rx="30" fill="${C.ink}" opacity="0.9"/>
  <text x="0" y="66" font-size="58" font-weight="800" fill="${C.cream}">${esc(t)}</text>
  <text x="0" y="112" font-size="32" fill="${C.sun}">${esc(sub)}</text></g>`;
  })(),
  x: W / 2,
  y: 40,
  z: 500,
  parallax: 0,
});
/** A name tag under an actor. */
const tag = (id: string, text: string, x: number, y: number) => ({
  id: `tag_${id}`,
  art: `<g font-family="${FONT}" text-anchor="middle"><rect x="${-(text.length * 11 + 24)}" y="-26" width="${text.length * 22 + 48}" height="44" rx="22" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>
  <text x="0" y="8" font-size="26" font-weight="700" fill="${C.ink}">${esc(text)}</text></g>`,
  x,
  y,
  z: 400,
  parallax: 0,
});
const pop = (at: number): Track => [[0, 0], [at, 0], [at + 0.16, 1.15, "easeOut"], [at + 0.3, 1, "sineInOut"]];

interface Line { ids: string[]; names?: string[]; scale: number; y?: number; gestures?: string[]; front?: boolean }
/** Actors spread evenly across the frame, each popping in, waving or cheering, with a name tag. */
function lineup(o: { duration: number; set: string; head: [string, string]; line: Line }): SceneDoc {
  const { ids, scale, front = true } = o.line;
  const y = o.line.y ?? GROUND;
  const gap = W / (ids.length + 1);
  const gestures = o.line.gestures ?? ["wave", "cheer"];
  return scene({
    duration: o.duration,
    layers: [{ id: "set", art: o.set }],
    props: [title(...o.head), ...ids.map((id, k) => tag(id, o.line.names?.[k] ?? id, gap * (k + 1), y + 60))],
    actors: ids.map((id, k) => ({ id, character: id, x: gap * (k + 1), y, scale, z: 1 })),
    tracks: {
      "props.title.scale": pop(0.05),
      ...Object.fromEntries(ids.map((id, k) => [`props.tag_${id}.scale`, pop(0.3 + k * 0.08)])),
      "camera.zoom": [[0, 1.0], [o.duration, 1.05, "sineInOut"]],
    },
    script: [
      ...ids.map((id) => act({ at: 0, actor: id, action: "play", clip: "idle", loop: true, layer: -1 })),
      ...(front ? ids.map((id) => act({ at: 0, actor: id, action: "pose", control: "view", value: "front", duration: 0 })) : []),
      ...ids.map((id) => act({ at: 0, actor: id, action: "pose", control: "emotion", value: "happy", duration: 0 })),
      ...ids.map((id, k) => act({ at: 0.5 + k * 0.12, actor: id, action: "play", clip: gestures[k % gestures.length] })),
      act({ at: o.duration - 0.35, action: "transition", type: "fade", mode: "out", duration: 0.35, color: C.ink }),
    ],
  });
}

interface Walker { id: string; clip: string; y: number; scale: number; z: number; x0: number; name: string }
/** Where a walker starts so that it is at `xMid` halfway through a parade of `duration`. */
const startAt = (id: string, clip: string, scale: number, xMid: number, duration: number) => xMid + (clipSpeed(characters[id], clip) * scale * duration) / 2;
/** A parade from right to left, each walker at its own clip's natural speed so the feet never slide. */
function parade(o: { duration: number; set: string; head: [string, string]; walkers: Walker[] }): SceneDoc {
  return scene({
    duration: o.duration,
    layers: [{ id: "set", art: o.set }],
    props: [title(...o.head)],
    actors: o.walkers.map((w) => ({ id: w.id, character: w.id, x: w.x0, y: w.y, scale: w.scale, z: w.z, flip: true })),
    tracks: { "props.title.scale": pop(0.05) },
    script: [
      ...o.walkers.map((w) => act({ at: 0, actor: w.id, action: "play", clip: "idle", loop: true, layer: -1 })),
      ...o.walkers.map((w) => act({ at: 0, actor: w.id, action: "pose", control: "emotion", value: "happy", duration: 0 })),
      ...o.walkers.map((w) => {
        const speed = clipSpeed(characters[w.id], w.clip) * w.scale;
        return act({ at: 0, actor: w.id, action: "walkTo", x: w.x0 - speed * o.duration, clip: w.clip, speed });
      }),
      act({ at: o.duration - 0.35, action: "transition", type: "fade", mode: "out", duration: 0.35, color: C.ink }),
    ],
  });
}

// ---------------------------------------------------------------------------
// Scenes
// ---------------------------------------------------------------------------

const scenes: Record<string, () => SceneDoc> = {
  title: () =>
    scene({
      duration: 2.5,
      layers: [{ id: "set", art: stage() }],
      props: [
        {
          id: "logo",
          art: `<g font-family="${FONT}" text-anchor="middle"><text x="0" y="0" font-size="170" font-weight="900" fill="${C.sun}" stroke="${C.ink}" stroke-width="10" paint-order="stroke">animeStudio</text>
  <text x="0" y="110" font-size="64" font-weight="700" fill="${C.cream}">o elenco completo</text></g>`,
          x: W / 2,
          y: 480,
          z: 10,
          parallax: 0,
        },
      ],
      tracks: { "props.logo.scale": [[0, 2.4], [0.14, 0.94, "easeIn"], [0.28, 1, "easeOut"], [2.5, 1.05]] },
      script: [
        act({ at: 0.1, action: "particles", preset: "confetti", x: W / 2, y: H, scale: 1.3 }),
        act({ at: 0.12, action: "shake", amount: 12, duration: 0.3 }),
        act({ at: 2.15, action: "transition", type: "fade", mode: "out", duration: 0.35, color: C.ink }),
      ],
    }),

  cartoon: () =>
    lineup({
      duration: 5,
      set: studio(),
      head: ["Humanos · cartoon moderno", "cartoonCharacter(look)"],
      line: {
        ids: ["maya", "kai", "otto", "nell", "pip", "rosa", "theo", "gus", "ida"],
        names: ["Maya", "Kai", "Otto", "Nell", "Pip", "Rosa", "Theo", "Gus", "Ida"],
        scale: 0.72,
        y: 900,
      },
    }),

  ...Object.fromEntries(
    REGISTERS.map((r) => [
      r,
      () =>
        lineup({
          duration: 4,
          set: r === "film" ? studio() : r === "adventure" ? street() : stage(),
          head: [`Anime · registro "${r}"`, `{ style: "anime", anime: "${r}" }`],
          line: {
            ids: Object.keys(ANIME).map((id) => `${id}_${r}`),
            names: ["Taro", "Ken", "Yuki", "Kai"],
            scale: 0.9,
            y: 920,
            gestures: ["wave", "cheer", "dance", "power"],
          },
        }),
    ]),
  ),

  styles: () =>
    lineup({
      duration: 4,
      set: studio(),
      head: ["Um look, quatro estilos", "modern · painted · flat · anime"],
      line: { ids: STYLES.map((s) => `kai_${s}`), names: STYLES as string[], scale: 0.95, y: 920, gestures: ["wave", "clap", "dance", "cheer"] },
    }),

  animals: () => {
    const back = 760, front = 960;
    const row = (ids: AnimalSpecies[], y: number, z: number, clips: string[]): Walker[] =>
      ids.map((id, k) => ({ id, clip: clips[k], y, scale: 1, z, x0: startAt(id, clips[k], 1, (W / (ids.length + 1)) * (k + 1), 9), name: id }));
    return parade({
      duration: 9,
      set: street(),
      head: ["10 espécies de animais", "animalCharacter({ species })"],
      walkers: [
        ...row(["horse", "bear", "sheep", "hog", "dragon"], back, 0, ["walk", "walk", "walk", "trot", "walk"]),
        ...row(["dog", "cat", "fox", "rabbit", "mouse"], front, 2, ["trot", "walk", "trot", "run", "run"]),
      ],
    });
  },

  birds: () =>
    parade({
      duration: 5,
      set: street(),
      head: ["Pássaros", "birdCharacter({ kind })"],
      walkers: (Object.keys(BIRDS) as BirdKind[]).map((id, k) => {
        const clip = k % 2 ? "hop" : "walk";
        return { id, clip, y: 960, scale: 2.4, z: 1, x0: startAt(id, clip, 2.4, (W / 6) * (k + 1), 5), name: id };
      }),
    }),

  creatures: () =>
    lineup({
      duration: 4.5,
      set: stage(),
      head: ["Criaturas e objetos vivos", "blobCharacter · livingPropCharacter"],
      line: {
        ids: ["blob", ...Object.keys(PROPS)],
        names: ["blob", "teapot", "mug", "lamp", "box", "can"],
        scale: 1.4,
        y: 920,
        front: false,
        gestures: ["cheer", "wave", "hop", "cheer", "wave", "jump"],
      },
    }),

  finale: () => {
    const ids = ["maya", "taro_tv", "yuki_adventure", "otto", "ken_film", "ida"];
    const gap = W / (ids.length + 1);
    return scene({
      duration: 3.5,
      layers: [{ id: "set", art: stage() }],
      props: [title("Tchau!", "feito 100% com animeStudio")],
      actors: [
        ...ids.map((id, k) => ({ id, character: id, x: gap * (k + 1), y: 860, scale: 0.75, z: 1 })),
        { id: "dog", character: "dog", x: 560, y: 980, scale: 1, z: 2 },
        { id: "blob", character: "blob", x: 1360, y: 980, scale: 1.2, z: 2 },
      ],
      tracks: { "props.title.scale": pop(0.05) },
      script: [
        ...[...ids, "dog", "blob"].map((id) => act({ at: 0, actor: id, action: "play", clip: "idle", loop: true, layer: -1 })),
        ...ids.map((id) => act({ at: 0, actor: id, action: "pose", control: "view", value: "front", duration: 0 })),
        ...[...ids, "dog", "blob"].map((id) => act({ at: 0, actor: id, action: "pose", control: "emotion", value: "happy", duration: 0 })),
        ...ids.map((id, k) => act({ at: 0.3 + k * 0.06, actor: id, action: "play", clip: k % 2 ? "cheer" : "wave", duration: 2.6 })),
        act({ at: 0.4, actor: "dog", action: "play", clip: "wag", loop: true, layer: 1 }),
        act({ at: 0.4, actor: "blob", action: "play", clip: "bounce", loop: true }),
        act({ at: 0.5, action: "particles", preset: "confetti", x: W / 2, y: GROUND, scale: 1.3 }),
        act({ at: 2.8, action: "transition", type: "fade", mode: "out", duration: 0.7, color: C.ink }),
      ],
    });
  },
};
void rect;

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

mkdirSync(out, { recursive: true });
for (const [id, c] of Object.entries(characters)) writeFileSync(join(out, `${id}.toon.json`), JSON.stringify(c));
const docs = Object.fromEntries(Object.entries(scenes).map(([id, make]) => [id, make()]));
for (const [id, doc] of Object.entries(docs)) writeFileSync(join(out, `${id}.scene.json`), JSON.stringify(doc, null, 1));

function stills(name: string, doc: SceneDoc) {
  const sc = compileScene(doc, { characters });
  const ts = Array.from({ length: 4 }, (_, i) => (doc.duration * (i + 0.6)) / 4.4);
  const raster = new Rasterizer({ width: 640, height: 360 });
  const files = ts.map((t, i) => {
    const f = join(out, `${name}-${i}.png`);
    writeFileSync(f, raster.png(frameToSVG(evaluateScene(sc, Math.round(t * FPS) / FPS))));
    return f;
  });
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...files.flatMap((f) => ["-i", f]), "-filter_complex", `xstack=inputs=4:layout=0_0|640_0|0_360|640_360`, join(out, `${name}.png`)]);
  console.log(`${name} → out/${name}.png`);
}

const [mode = "stills", ...names] = process.argv.slice(2);
if (mode === "stills") {
  for (const name of names.length ? names : Object.keys(docs)) stills(name, docs[name]);
} else if (mode === "video") {
  const seq: SequenceDoc = {
    format: "toon-sequence",
    version: 1,
    width: W,
    height: H,
    fps: FPS,
    scenes: Object.fromEntries(Object.keys(docs).map((id) => [id, `${id}.scene.json`])),
    shots: Object.keys(docs).map((scene) => ({ scene })),
  } as SequenceDoc;
  const seqFile = join(out, "cast-preview.sequence.json");
  writeFileSync(seqFile, JSON.stringify(seq, null, 1));
  const target = join(out, "cast-preview.mp4");
  const r = await renderVideo(seqFile, { out: target, crf: 20, width: 1280, onProgress: (d, n) => process.stdout.write(`\r${d}/${n}`) });
  console.log(`\n${r.frames} frames (${r.duration.toFixed(2)} s) in ${r.elapsed.toFixed(1)} s → ${target}`);
} else throw new Error(`unknown mode "${mode}" (stills | video)`);
