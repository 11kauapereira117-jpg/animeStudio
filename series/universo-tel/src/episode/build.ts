/**
 * Episode builder: roteiro.json + the narration + its SRT → one engine scene per script scene (a
 * render segment), timed on the narration's clock, plus the audio plan and the captions plan.
 *
 * Everything is the approved Stage 3 material, reused as it is: the D characters (build.ts), the
 * walk with planted feet, the directed clips (acting/clips, clips3), the full-body reactions
 * (acting/emotions), the held props, the D2 square, the CameraDirector and the VFX library. The
 * builder only translates the script's beats into engine actions at the right times.
 */
import { bedroom, podium, restaurant, shop } from "../interiors2";
import { existsSync, readFileSync } from "node:fs";
import { type CompiledScene, cuesFromText, type SceneDoc, screenPoint, type ToonDoc } from "@anime-studio/core";
import { actorPlacementState } from "../../engine/core-v41/src/scene/placement";
import { decodeAudio } from "@anime-studio/cli";
import { voicedSegments } from "@anime-studio/lipsync";
import { prepareScene } from "@anime-studio/rigid";
import { buildAnimal, buildCharacter, buildFromLook } from "../build";
import { cachedBuild } from "../perf/charcache";
import { ALL_CAST_IDS, ANIMALS, CAST, type CastId, extraLook } from "../looks";
import { PROPOSALS } from "../proposals";
import { heldProp, type HeldProp } from "../props";
import { panoramaD } from "../setD";
import { panoramaD2 } from "../setD2";
import { kitchen, wedding } from "../interiors";
import { aisle, bank, gym, livingRoom } from "../interiors3";
import { park, street } from "../exteriors";
import { houseFront } from "../exteriors5";
import { cafe, classroom, market, office, oldRoom } from "../interiors4";
import { bakery, cinema, fantasy, pizzeria } from "../interiors5";
import { plantSteps } from "../acting/walk";
import { nightTint } from "../night";
import { authorClip, type ActSpec } from "../acting/author";
import { addHair } from "@anime-studio/kit";
import { ninaGasp, ninaLaugh, ninaWave, telLookUp, telNotice, telPhone, telWave } from "../acting/clips";
import { telShame, telWaveHigh } from "../acting/clips3";
import { SNEEZE_HIT, sneeze } from "../acting/sneeze";
import { coverMouth, headDown, touchMouth } from "../acting/clips4";
import { crossArms, crouchDown, handOnShoulder, hideBehind, hug, knit, shiver, wipeTears } from "../acting/clips5";
import * as C6 from "../acting/clips6";
import * as C7 from "../acting/clips7";
import { autoActing, balanceViews, phraseFaces } from "./autoact";
import { EMOTIONS, type Reaction } from "../acting/emotions";
import { COMIC, type ComicReaction, lifeClip } from "../acting/comic";
import { gagForSet, gagTimes, OBJECT_GAGS, TAKES } from "../acting/takes";
import { objectDef, OBJECT_KINDS, EXTRA_OBJECTS, type ObjectKind } from "../objects";
import { CARRY_SPEC, GRIPS, gripGrab, holdClipName, holdSpec } from "../interact/grips";
import { PROP_SCALE } from "../acting/sheets";
import { dressLayers, moodLayers } from "../cine/dressing";
import { moodOf, varyShots } from "../cine/variety";
import { CameraDirector, type CameraOut, cameraTracks, dofSpec, type FocusTarget, type PostOp, PROFILES, resolver, type ZoomKind } from "../cine/camera";
/** Pacote 1: depth of field is on by default (scene/episode `dof: false` turns it off; EP_DOF=0 for a quick draft). */
const DRESS_ON: unknown = process.env.EP_DRESS === "0" ? false : true;
const GAGS_ON: unknown = process.env.EP_GAGS === "0" ? false : true;
const FACES_ON = process.env.EP_FACES !== "0";
const VARIETY_ON = process.env.EP_VARIETY !== "0";
const DOF_ON: unknown = process.env.EP_DOF === "0" ? false : true;
import * as V from "../cine/vfx";
import * as V3 from "../cine/vfx3";
import { autoPace } from "../cine/pacing";
import { direct, sheetMarkdown } from "../cine/director";
import { gradeSet, lookLighting, pickLook } from "../cine/look";
import { perspScene, perspSky, perspRoom } from "../cine/persp";
import { mkdirSync as mkdirV4, writeFileSync as writeV4 } from "node:fs";
import { type AudioPlan, BUS_GAIN_DEFAULT, type BusClip, monoOf, speechStretches } from "./audio";
import { type Box, FONT_FAMILY as CAPTION_FONT } from "./captions";
import type { Beat, CamTarget, EpisodeScript, Issue, SceneScript } from "./script";
import { BEAT_KINDS } from "./script";
import { type Clock, type Cue, readSrt, readWords, resolveTime, type Word, wordTimes } from "./timing";
import { SAMPLE_RATE } from "@anime-studio/cli";

const p = PROPOSALS.D;
/** The series scale: Tel stands 560 scene px tall (as in the Stage 3 preview). */
export const STAND = 560;
const FLOOR = 1600;

// ---------------------------------------------------------------- registries
/** Every reaction by name: the ten emotions (acting/emotions) + the comic library (acting/comic). */
export const REACTIONS: Record<string, ComicReaction> = { ...(EMOTIONS as Record<string, Reaction>), ...COMIC, ...TAKES };
type Doc = Record<string, any>;
/** Directed clips by name (authored on whichever cast member uses them). */
export const CLIPS: Record<string, (d: Doc) => ActSpec> = {
  telPhone: () => telPhone(), telNotice: () => telNotice(), telLookUp: () => telLookUp(),
  telWave: (d) => telWaveHigh(d), telWaveLow: (d) => telWave(d), telShame: (d) => telShame(d),
  ninaWave: (d) => ninaWave(d), ninaGasp: (d) => ninaGasp(d), ninaLaugh: () => ninaLaugh(),
  sneeze: (d) => sneeze(d),
  coverMouth: (d) => coverMouth(d), touchMouth: (d) => touchMouth(d), headDown: (d) => headDown(d),
  crossArms: (d) => crossArms(d), hug: (d) => hug(d), crouchDown: (d) => crouchDown(d), handOnShoulder: (d) => handOnShoulder(d),
  wipeTears: (d) => wipeTears(d), hideBehind: (d) => hideBehind(d), knit: (d) => knit(d), shiver: (d) => shiver(d),
  // V5 body acting (acting/clips6)
  leanCounter: (d) => C6.leanCounter(d), slipFaceplant: (d) => C6.slipFaceplant(d), laughBend: (d) => C6.laughBend(d), pointLaugh: (d) => C6.pointLaugh(d),
  talkA: (d) => C6.talkA(d), talkB: (d) => C6.talkB(d), handsHips: (d) => C6.handsHips(d), scratchHead: (d) => C6.scratchHead(d), handsOnHead: (d) => C6.handsOnHead(d),
  galaLean: (d) => C6.galaLean(d), weightShift: (d) => C6.weightShift(d), lookAround: (d) => C6.lookAround(d), chatGesture: (d) => C6.chatGesture(d), offerItem: (d) => C6.offerItem(d), flinch: (d) => C6.flinch(d), bikeRide: (d) => C6.ride(d),
  push: (d) => C7.push(d), throwSplash: (d) => C7.throwSplash(d), recoil: (d) => C7.recoil(d), fallBack: (d) => C7.fallBack(d), trip: (d) => C7.trip(d), scareJump: (d) => C7.scareJump(d), crouch: (d) => C7.crouch(d), kick: (d) => C7.kick(d),
};

/** Sets by name. Options override the defaults (curbX, horizon, frontBushes…). */
export const SETS: Record<string, { floor: number; build: (o: Record<string, any>) => { background: string; layers: unknown[] } }> = {
  praca: { floor: FLOOR, build: (o) => panoramaD2({ curbX: 1100, floor: FLOOR, curbH: 40, horizon: 1010, vx: 540, x0: -700, x1: 2400, frontBushes: [140, 1790], ...o }) },
  igreja: { floor: FLOOR, build: (o) => wedding(o) },
  cozinha: { floor: FLOOR, build: (o) => kitchen(o) },
  restaurante: { floor: FLOOR, build: (o) => restaurant(o) },
  loja: { floor: FLOOR, build: (o) => shop(o) },
  quarto: { floor: FLOOR, build: (o) => bedroom(o) },
  prefeitura: { floor: FLOOR, build: (o) => podium(o) },
  academia: { floor: FLOOR, build: (o) => gym(o) },
  banco: { floor: FLOOR, build: (o) => bank(o) },
  sala: { floor: FLOOR, build: (o) => livingRoom(o) },
  mercado: { floor: FLOOR, build: (o) => aisle(o) },
  rua: { floor: FLOOR, build: (o) => street(o) },
  casa: { floor: FLOOR, build: (o) => houseFront(o) },
  ruaP: { floor: FLOOR, build: () => perspSky() },
  padariaP: { floor: FLOOR, build: () => perspRoom() },
  parque: { floor: FLOOR, build: (o) => park(o) },
  escola: { floor: FLOOR, build: (o) => classroom(o) },
  cafe: { floor: FLOOR, build: (o) => cafe(o) },
  escritorio: { floor: FLOOR, build: (o) => office(o) },
  feira: { floor: FLOOR, build: (o) => market(o) },
  casaAvo: { floor: FLOOR, build: (o) => oldRoom(o) },
  padaria: { floor: FLOOR, build: (o) => bakery(o) },
  pizzaria: { floor: FLOOR, build: (o) => pizzeria(o) },
  cinema: { floor: FLOOR, build: (o) => cinema(o) },
  fantasia: { floor: FLOOR, build: (o) => fantasy(o) },
  praca_d: { floor: FLOOR, build: (o) => panoramaD({ curbX: 1100, floor: FLOOR, curbH: 40, horizon: 1010, vx: 540, x0: -700, x1: 2400, frontBushes: [140, 1790], ...o }) },
};

type FxFn = (f: number, actor: string, b: { frames?: number; offset?: [number, number]; scale?: number }) => unknown;
/** Effects by name (frame = scene-local frame). */
export const FX: Record<string, FxFn> = {
  sweat: (f, a, b) => V.sweat(f, a, b.frames), question: (f, a, b) => V.question(f, a, b.frames), exclaim: (f, a, b) => V.exclaim(f, a, b.frames),
  scare: (f, a, b) => V.scareLines(f, a, b.frames), shine: (f, a, b) => V.eyeShine(f, a, b.frames), hearts: (f, a, b) => V.hearts(f, a, b.frames),
  confusion: (f, a, b) => V.confusion(f, a, b.frames), gloom: (f, a, b) => V.shameShade(f, a, b.frames), blush: (f, a, b) => V.blush(f, a, b.frames),
  tears: (f, a) => V.tears(f, a), wideEyes: (f, a, b) => V.wideEyes(f, a, b.frames), impact: (f, a, b) => V.impactStar(f, a, "hand", b.scale),
  squash: (f, a, b) => V.squash(f, a, -0.1, b.frames ?? 10), dust: (f, a, b) => V.dust(f, a, b.offset, b.scale), speedLines: (f, _a, b) => V.speedLines(f, b.frames ?? 9, 0),
  focusLines: (f, _a, b) => V.radialLines(f, b.frames ?? 12),
  // V6 take accent: two white impact frames
  flash2: (f) => [V.radialLines(f, 3), { at: Math.round((f / 30) * 10000) / 10000, action: "fx", type: "impactFrame", style: "flash", duration: 0.084, color: "#ffffff" }] as never,
  // EP03 comic grammar (cine/vfx3)
  bgRed: (f, a, b) => V3.moodBg(f, b.frames ?? 30, "red", a || undefined), bgBlue: (f, a, b) => V3.moodBg(f, b.frames ?? 30, "blue", a || undefined),
  bgDark: (f, a, b) => V3.moodBg(f, b.frames ?? 30, "dark", a || undefined), bgGold: (f, a, b) => V3.moodBg(f, b.frames ?? 30, "gold", a || undefined),
  bgPink: (f, a, b) => V3.moodBg(f, b.frames ?? 30, "pink", a || undefined),
  rain: (f, _a, b) => V3.rain(f, b.frames ?? 90, b.scale ?? 1), teleSmoke: (f, a) => V3.teleSmoke(f, a),
  vein: (f, a) => V3.vein(f, a), cry: (f, a) => V3.cry(f, a), teary: (f, a) => V3.teary(f, a), faceSweat: (f, a) => V3.faceSweat(f, a), faceClear: (f, a) => V3.faceClear(f, a),
  bulb: (f, a, b) => V3.bulb(f, a, b.frames ?? 36), goldAura: (f, a, b) => V3.goldAura(f, a, b.frames ?? 30), shock: (f, a) => V3.shock(f, a),
  anger: (f, a, b) => V3.angerMark(f, a, b.frames ?? 30), confetti: (f, a) => V3.confetti(f, a), smear: (f, a, b) => V.smear(f, a, b.frames ?? 6), trail: (f, a, b) => V.trail(f, a, b.frames ?? 8),
};
/** Effects that need no actor. */
const SCENE_FX = new Set(["flash2", "speedLines", "focusLines", "rain", "bgRed", "bgBlue", "bgDark", "bgGold", "bgPink"]);

// ---------------------------------------------------------------- loading
export interface Episode {
  dir: string;
  script: EpisodeScript;
  fps: number;
  cues: Cue[];
  words: Word[];
  clock: Clock;
  duration: number;
  frames: number;
  narration: string;
  /** Narration samples (mono, 48 kHz) for voice detection. */
  mono: Float32Array;
  scenes: { s: SceneScript; start: number; end: number; f0: number; f1: number }[];
  issues: Issue[];
}

export async function loadEpisode(dir: string): Promise<Episode> {
  const script = JSON.parse(readFileSync(`${dir}/roteiro.json`, "utf8")) as EpisodeScript;
  // episode-local sets / objects / grades (episodes/<id>/extras.ts), registered before validation
  if (existsSync(`${dir}/extras.ts`)) {
    const { resolve } = await import("node:path");
    const X = await import(resolve(`${dir}/extras.ts`));
    Object.assign(SETS, X.sets ?? {});
    for (const [k, f] of Object.entries(X.objects ?? {})) { EXTRA_OBJECTS[k] = f as any; if (!(OBJECT_KINDS as string[]).includes(k)) (OBJECT_KINDS as string[]).push(k); }
    Object.assign(V.GRADES as any, X.grades ?? {});
    // episode-local characters ({ id: { id, role, look, detail } }), reused like the series cast
    for (const [k, c] of Object.entries(X.cast ?? {})) { (CAST as any)[k] = c; if (!(ALL_CAST_IDS as string[]).includes(k)) (ALL_CAST_IDS as string[]).push(k); }
  }
  const fps = +(process.env.EP_FPS ?? 0) || (script.fps ?? 30); // EP_FPS: the fast preset (720×1280 @ 24)
  const issues: Issue[] = [];
  const narration = `${dir}/${script.narration}`;
  if (!existsSync(narration)) throw new Error(`narration not found: ${narration}`);
  const cues = readSrt(`${dir}/${script.subtitles}`);
  const st = await decodeAudio(narration);
  const mono = monoOf(st);
  const duration = mono.length / SAMPLE_RATE;
  const voiced = voicedSegments(mono, SAMPLE_RATE, { minGap: 0.12 });
  const words = script.words && existsSync(`${dir}/${script.words}`) ? readWords(`${dir}/${script.words}`, cues) : wordTimes(cues, voiced);
  if (cues.length && cues[cues.length - 1]!.end > duration + 0.05) issues.push({ level: "warning", where: "subtitles", msg: `last subtitle ends at ${cues[cues.length - 1]!.end.toFixed(2)} s, after the narration (${duration.toFixed(2)} s)` });
  const frames = Math.round(duration * fps);
  const clock: Clock = { cues, words, scenes: {}, duration };
  const scenes: Episode["scenes"] = [];
  for (const s of script.scenes) {
    try {
      const start = resolveTime(s.start, clock), end = resolveTime(s.end, clock);
      clock.scenes![s.id] = { start, end };
      scenes.push({ s, start, end, f0: Math.round(start * fps), f1: Math.round(end * fps) });
    } catch (e) {
      issues.push({ level: "error", where: `scene ${s.id}`, msg: (e as Error).message });
    }
  }
  return { dir, script, fps, cues, words, clock, duration, frames, narration, mono, scenes, issues };
}

// ---------------------------------------------------------------- characters
let castCache: { characters: Record<string, ToonDoc>; height: number } | null = null;
/** Is this character an animal (no kit emotions, views or human clips)? */
export const isAnimal = (c: string) => c in ANIMALS;
/** Builds one character of the series on demand: the cast (looks.ts), "extraN" background people, animals. */
function buildOne(id: string): ToonDoc {
  // (cached on disk between runs: src/perf/charcache.ts)
  const m0 = id.match(/^extra(\d+)$/);
  const hair = (CAST as any)[id]?.hair; // episode cast can carry a hair component (kit addHair)
  return cachedBuild(hair ? `char-${id}-hair` : `char-${id}`, m0 ? extraLook(+m0[1]!) : hair ? { hair, look: (CAST as any)[id].look } : null, () => buildOneFresh(id));
}
function buildOneFresh(id: string): ToonDoc {
  if (isAnimal(id)) return buildAnimal(id).doc;
  const m = id.match(/^extra(\d+)$/);
  const b = m ? buildFromLook(extraLook(+m[1]!), "D") : buildCharacter(id as CastId, "D");
  const d = b.doc as Doc;
  const hair = (CAST as any)[id]?.hair;
  if (hair) addHair(d as any, hair);
  d.clips.walk = plantSteps(b.doc).clips!.walk;
  // Stage 3: looser ponytail springs (secondary motion)
  if (id === "nina") for (const ph of (d.physics ?? []) as Doc[]) if (ph.type === "spring" && ph.bones?.includes("tail")) Object.assign(ph, { stiffness: 0.2, damping: 0.14, inertia: 1.0 });
  return b.doc;
}
/**
 * The approved D cast (and every guest, extra and animal), built lazily the first time a scene
 * names it, with the planted walk. `characters` only lists what was built (for characters.json).
 */
export function cast(): { characters: Record<string, ToonDoc>; height: number } {
  if (castCache) return castCache;
  const built: Record<string, ToonDoc> = {};
  const characters = new Proxy(built, { get: (t, id: string) => (typeof id === "string" && !(id in t) && isCharacterId(id) ? (t[id] = buildOne(id)) : t[id]) });
  castCache = { characters, height: cachedBuild("height-tel", null, () => buildCharacter("tel", "D").height) };
  return castCache;
}
const isCharacterId = (id: string) => (ALL_CAST_IDS as string[]).includes(id) || isAnimal(id) || /^extra\d+$/.test(id);

/**
 * EP02 rule (director's note "mulheres com um olho"): in the near-profile views a woman's far eye
 * disappears behind the hair and she reads one-eyed, so women are never drawn in q64 / profile —
 * they turn to q50 (walking still reads, both eyes stay).
 */
function viewFor(c: string, v: string): string {
  if (v !== "q64" && v !== "profile") return v;
  const m = c.match(/^extra(\d+)$/);
  const female = m ? extraLook(+m[1]!).female : (CAST as Record<string, { look: { female?: boolean } }>)[c]?.look.female;
  return female ? "q50" : v;
}

/** Makes sure a named clip exists on a character (authoring directed clips and reactions on demand). */
function ensureClip(doc: Doc, name: string): boolean {
  if (doc.clips[name]) return true;
  if (CLIPS[name]) { doc.clips[name] = authorClip(doc, CLIPS[name]!(doc)); return true; }
  const m = name.match(/^react_(.+)$/);
  if (m && REACTIONS[m[1]!]) { doc.clips[name] = authorClip(doc, REACTIONS[m[1]!]!.act(doc)); return true; }
  const hc = name.match(/^hold([FB])_(\w+)$/);
  if (hc && GRIPS[hc[2] as ObjectKind]?.pose) { doc.clips[name] = authorClip(doc, holdSpec(hc[2] as ObjectKind, hc[1] as "F" | "B") as ActSpec); return true; }
  if (name === "carry") { doc.clips[name] = authorClip(doc, CARRY_SPEC as ActSpec); return true; }
  const l = name.match(/^life_(\d)$/);
  if (l) { doc.clips[name] = authorClip(doc, lifeClip(+l[1]!)); return true; }
  const l2 = name.match(/^life2_(\d)$/);
  if (l2) { doc.clips[name] = authorClip(doc, C6.life2(+l2[1]!)); return true; }
  const l3 = name.match(/^life3_(\d)$/);
  if (l3) { doc.clips[name] = authorClip(doc, C7.life3(doc, +l3[1]!)); return true; }
  return false;
}

const characterOf = (id: string, s: SceneScript): CastId | undefined => (s.actors[id]?.character ?? (isCharacterId(id) ? id : undefined)) as CastId | undefined;

// ---------------------------------------------------------------- validation
export function validate(ep: Episode): Issue[] {
  const out = [...ep.issues];
  const { characters } = cast();
  const err = (where: string, msg: string) => out.push({ level: "error", where, msg });
  const warn = (where: string, msg: string) => out.push({ level: "warning", where, msg });
  const sc = ep.scenes;
  if (!sc.length) err("scenes", "no scenes");
  for (let i = 0; i < sc.length; i++) {
    const { s, start, end } = sc[i]!;
    const W = `scene ${s.id}`;
    if (end <= start) err(W, `ends (${end.toFixed(2)}) before it starts (${start.toFixed(2)})`);
    if (i === 0 && start > 0.02) err(W, `the first scene must start at 0 (starts at ${start.toFixed(2)})`);
    if (i > 0 && Math.abs(start - sc[i - 1]!.end) > 0.02) err(W, `does not start where ${sc[i - 1]!.s.id} ends (${sc[i - 1]!.end.toFixed(2)} → ${start.toFixed(2)}): scenes must tile the narration`);
    if (i === sc.length - 1 && Math.abs(end - ep.duration) > 0.05) warn(W, `the last scene ends at ${end.toFixed(2)} s, the narration at ${ep.duration.toFixed(2)} s (use "end")`);
    if (!SETS[s.set]) err(W, `unknown set "${s.set}" (known: ${Object.keys(SETS).join(", ")})`);
    for (const [id, a] of Object.entries(s.actors)) {
      const c = characterOf(id, s);
      if (!c) err(`${W} actor ${id}`, `no character: set "character" to one of ${ALL_CAST_IDS.join(", ")}, ${Object.keys(ANIMALS).join(", ")} or extraN`);
      if (typeof a.x !== "number") err(`${W} actor ${id}`, "needs x");
      if (c && a.idle && !ensureClip(characters[c] as Doc, a.idle)) err(`${W} actor ${id}`, `unknown idle clip "${a.idle}"`);
      if (c) checkPose(characters[c] as Doc, a.emotion, a.view, `${W} actor ${id}`);
    }
    const loc = (ref: unknown, where: string): number | undefined => {
      try {
        const t = localTime(ref as string | number, ep, start);
        if (t < -0.001 || t > end - start + 0.001) warn(where, `time ${String(ref)} (${(start + t).toFixed(2)} s) is outside the scene (${start.toFixed(2)}–${end.toFixed(2)})`);
        return t;
      } catch (e) { err(where, (e as Error).message); return undefined; }
    };
    for (const [id, a] of Object.entries(s.actors)) if (a.carriedBy && !s.actors[a.carriedBy.actor]) err(`${W} actor ${id}`, `carriedBy "${a.carriedBy.actor}" is not an actor of this scene`);
    for (const [id, o] of Object.entries(s.objects ?? {})) {
      if (!OBJECT_KINDS.includes(o.kind)) err(`${W} object ${id}`, `unknown kind "${o.kind}" (known: ${OBJECT_KINDS.join(", ")})`);
      if (o.heldBy && !s.actors[o.heldBy]) err(`${W} object ${id}`, `heldBy "${o.heldBy}" is not an actor of this scene`);
      if (!o.heldBy && (o.x === undefined || o.y === undefined)) err(`${W} object ${id}`, "needs x and y (or heldBy)");
    }
    const vt = chainTimes(s.beats ?? [], (r) => loc(r, W) ?? 0);
    for (const [k, b] of (s.beats ?? []).entries()) {
      const where = `${W} beat ${k + 1} (${b.do})`;
      if (vt[k]! < -0.001 || vt[k]! > end - start + 0.001) warn(where, `chained time ${vt[k]!.toFixed(2)} s is outside the scene`);
      if (!(BEAT_KINDS as readonly string[]).includes(b.do)) { err(where, `unknown beat "${b.do}" (known: ${BEAT_KINDS.join(", ")})`); continue; }
      const needsActor = !["sfx", "grade", "freeze", "obj", "drop"].includes(b.do) && !(b.do === "fx" && SCENE_FX.has(b.fx));
      if (needsActor && (!b.actor || !s.actors[b.actor])) err(where, `needs an actor of this scene (${Object.keys(s.actors).join(", ")})`);
      const c = b.actor ? characterOf(b.actor, s) : undefined;
      if (b.do === "clip" && c && !ensureClip(characters[c] as Doc, b.clip)) err(where, `unknown clip "${b.clip}" (directed: ${Object.keys(CLIPS).join(", ")}; kit: ${Object.keys((characters[c] as Doc).clips).slice(0, 12).join(", ")}…)`);
      if (c && b.do === "emotion") checkPose(characters[c] as Doc, b.value, undefined, where);
      if (c && b.do === "view") checkPose(characters[c] as Doc, undefined, b.view, where);
      if (b.do === "react" && !REACTIONS[b.name]) err(where, `unknown reaction "${b.name}" (known: ${Object.keys(REACTIONS).join(", ")})`);
      if ((b.do === "obj" || b.do === "drop") && !s.objects?.[b.object]) err(where, `no object "${b.object}" in this scene (${Object.keys(s.objects ?? {}).join(", ") || "none"})`);
      if (b.do === "fx" && !FX[b.fx]) err(where, `unknown effect "${b.fx}" (known: ${Object.keys(FX).join(", ")})`);
      if (b.do === "sfx" && !b.sound.includes(".") && !existsSync(`${import.meta.dirname}/../../assets/sfx/${b.sound}.wav`)) err(where, `unknown sound "${b.sound}"`);
      if (b.do === "grade" && !(b.grade in V.GRADES)) err(where, `unknown grade "${b.grade}" (known: ${Object.keys(V.GRADES).join(", ")})`);
      if ((b.do === "walk" || b.do === "clip" || b.do === "talk") && "until" in b && b.until !== undefined) loc(b.until, where);
      if (b.do === "look" && typeof b.target === "string" && !s.actors[b.target] && !propIds(s).includes(b.target)) err(where, `look target "${b.target}" is not an actor or prop of this scene`);
    }
    for (const [k, cb] of (s.camera ?? []).entries()) {
      const where = `${W} camera ${k + 1}`;
      loc(cb.at, where);
      if ("move" in cb) {
        if (!(cb.move in PROFILES)) err(where, `unknown move "${cb.move}" (known: ${Object.keys(PROFILES).join(", ")})`);
        try {
          const ft = focus(cb.target, s);
          // anchors and bones named in the target exist on the character
          const check = (t: FocusTarget) => {
            if ("mix" in t) return t.mix.forEach(check);
            if (!("actor" in t)) return;
            const d = characters[characterOf(t.actor, s)!] as Doc;
            if ("bone" in t) { if (!((d.skeleton ?? []) as Doc[]).some((b) => b.id === t.bone)) err(where, `"${t.actor}" has no bone "${t.bone}"`); }
            else if (t.anchor && !(t.anchor in (d.anchors ?? {}))) err(where, `"${t.actor}" has no anchor "${t.anchor}" (anchors: ${Object.keys(d.anchors ?? {}).join(", ")})`);
          };
          check(ft);
        } catch (e) { err(where, (e as Error).message); }
        if (!(cb.zoom > 0)) err(where, "needs zoom > 0");
      }
    }
    if (!(s.camera ?? []).some((cb) => "move" in cb && Math.abs(localTimeSafe(cb.at, ep, start)) < 0.02)) warn(W, "no camera at the scene's start: an automatic two-shot is used");
  }
  function checkPose(d: Doc, emotion: unknown, view: string | undefined, where: string) {
    const names = (ctl: string) => Object.keys(d.controls?.[ctl]?.poses ?? {});
    const emo = names("emotion"), views = names("view");
    const em = typeof emotion === "string" ? [emotion] : emotion && typeof emotion === "object" ? Object.keys(emotion) : [];
    for (const e of em) if (emo.length && !emo.includes(e)) err(where, `unknown emotion "${e}" (known: ${emo.join(", ")})`);
    if (view && views.length && !views.includes(view)) err(where, `unknown view "${view}" (known: ${views.join(", ")})`);
  }
  for (const m of [...(ep.script.music ?? []), ...(ep.script.ambience ?? [])]) {
    const f = m.file.includes("/") || m.file.includes(".") ? `${ep.dir}/${m.file}` : `${import.meta.dirname}/../../assets/sfx/${m.file}.wav`;
    if (!existsSync(f)) err("audio", `file not found: ${m.file}`);
  }
  return out;
}

// ---------------------------------------------------------------- times
/** A TimeRef as seconds from the scene's start ("+1.2" counts from the scene's start). */
export function localTime(ref: string | number, ep: Episode, sceneStart: number): number {
  if (typeof ref === "string" && /^\s*\+/.test(ref)) return +ref.replace("+", "");
  return resolveTime(ref, ep.clock) - sceneStart;
}
/** Beat times in script order: "^" = the previous beat's time, "^+0.3" / "^-0.1" = offset from it. */
export function chainTimes(beats: { at: string | number }[], lt: (r: string | number) => number): number[] {
  const out: number[] = [];
  let prev = 0;
  for (const b of beats) {
    const m = typeof b.at === "string" ? b.at.match(/^\s*\^\s*([+-]\s*[\d.]+)?\s*$/) : null;
    prev = m ? prev + (m[1] ? +m[1].replace(/\s/g, "") : 0) : lt(b.at);
    out.push(prev);
  }
  return out;
}
const localTimeSafe = (ref: string | number, ep: Episode, s0: number) => { try { return localTime(ref, ep, s0); } catch { return NaN; } };

// ---------------------------------------------------------------- camera targets
const propIds = (s: SceneScript) => [...Object.keys(s.objects ?? {}), ...heldIds(s)];
const heldIds = (s: SceneScript) => Object.entries(s.actors).filter(([, a]) => a.holding).map(([id, a], i, all) => propId(a.holding!, id, all.findIndex(([, b]) => b.holding === a.holding) === i));
const propId = (kind: string, actor: string, first: boolean) => (first ? kind : `${kind}_${actor}`);

export function focus(t: CamTarget, s: SceneScript, offset?: [number, number]): FocusTarget {
  const off = offset ? { offset } : {};
  if (Array.isArray(t)) return { point: t as [number, number] };
  if (typeof t === "object") return { mix: t.mix.map((m) => focus(m, s)), ...(t.weights ? { weights: t.weights } : {}), ...off };
  if (t.startsWith("prop:")) {
    const id = t.slice(5);
    if (!propIds(s).includes(id)) throw new Error(`camera target "${t}": no such prop (props: ${propIds(s).join(", ") || "none"})`);
    return { prop: id, ...off };
  }
  const [actor, rest] = t.includes("@") ? t.split("@") : t.split(".");
  if (!s.actors[actor!]) throw new Error(`camera target "${t}": no actor "${actor}" in this scene`);
  if (t.includes("@")) return { actor: actor!, bone: rest!, ...off };
  return { actor: actor!, anchor: rest ?? "head", ...off };
}

// ---------------------------------------------------------------- one scene
export interface BuiltScene {
  id: string;
  doc: SceneDoc;
  /** Output frames of this segment → scene-local time (freezes repeat a time). */
  times: number[];
  post: (PostOp | null)[];
  f0: number;
  f1: number;
  cam: CameraOut;
  /** Sounds of this scene on the episode's clock. */
  sounds: BusClip[];
  captions?: SceneScript["captions"];
  compiled: CompiledScene;
}

const R = (n: number) => Math.round(n * 10000) / 10000;

/**
 * V4.2 readability limit on the camera's post blur: the approved moves keep their blur, but never so
 * strong that a gag or a face can't be read (QA: BLUR_HEAVY). Output px at 1080 wide / zoom fraction.
 */
/** Seated at a table: the body is lowered so the table top meets the belly and the cloth hides the legs. */
export const SEAT_DROP = 50;
export const BLUR_CAP = { motion: 32, zoom: 0.045 };
function capBlur(p: PostOp | null): PostOp | null {
  if (!p) return p;
  const o: PostOp = {};
  if (p.motion) o.motion = { ...p.motion, length: Math.min(p.motion.length, BLUR_CAP.motion) };
  if (p.zoom) o.zoom = { ...p.zoom, amount: Math.min(p.zoom.amount, BLUR_CAP.zoom) };
  return o;
}

export async function buildScene(ep: Episode, index: number): Promise<BuiltScene> {
  const { s, start, f0, f1 } = ep.scenes[index]!;
  const fps = ep.fps, n = f1 - f0, dur = n / fps;
  /** V5 acting (episode or scene `acting: "v5"`): stronger idle life + automatic gestures (episode/autoact.ts). */
  const v5 = ((s as any).acting ?? (ep.script as any).acting) === "v5";
  const { characters, height } = cast();
  const S = STAND / height;
  const set = SETS[s.set]!;
  // Pacote 1 item 4: faces react to the phrase + at most 35 % frontal views; `faces: false` turns it off
  const faces = ((s as any).faces ?? (ep.script as any).faces ?? FACES_ON) !== false;
  const person = (id: string) => !!characterOf(id, s) && !isAnimal(characterOf(id, s)!);
  if (faces) balanceViews(s, person);
  const lookOpt: string | undefined = (s as any).look ?? (ep.script as any).look;
  const look = lookOpt ? pickLook(s.set, s.setOptions ?? {}, lookOpt === "v4" ? undefined : lookOpt) : undefined;
  // Pacote 1 item 2: background people, big foreground props and a light per set (cine/dressing.ts); `dress: false` turns it off
  const built0 = set.build(s.setOptions ?? {});
  const dress = ((s as any).dress ?? (ep.script as any).dress ?? DRESS_ON) !== false;
  const setArt0 = nightTint(s.setOptions ?? {}, dress ? { ...built0, layers: [...built0.layers, ...dressLayers(s.set).filter((l) => l.id !== "dressBack" || ((s as any).crowd ?? (ep.script as any).crowd) !== false)] } : built0);
  // night look on a set without its own night re-grade: a light blue night first (cine/look.ts)
  const setArt = look ? gradeSet(look.night && !(s.setOptions as any)?.dark ? nightTint({ dark: 0.35 }, setArt0) : setArt0, look) : setArt0;
  const groundZ = ((setArt.layers as { id: string; z: number }[]).find((l) => l.id === "ground")?.z ?? -Infinity);
  const lt = (ref: string | number) => Math.max(0, Math.min(dur, localTime(ref, ep, start)));
  const fr = (t: number) => Math.round(t * fps);
  const sc: Record<string, unknown>[] = [];
  const tracks: Record<string, unknown> = {};
  const sounds: BusClip[] = [];
  const props: Record<string, unknown>[] = [];
  const held: Record<string, HeldProp & { id: string }> = {};
  const actors: Record<string, unknown>[] = [];
  const usedChars = new Set<string>();
  const ids = heldIds(s);
  let k = 0;
  const xNow: Record<string, number> = {};
  for (const [id, a] of Object.entries(s.actors)) {
    const c = characterOf(id, s)!;
    usedChars.add(c);
    const scale = S * (a.scale ?? 1) * (isAnimal(c) ? 1.3 : 1);
    // V4.2 carrying: the carried actor sits at the carrier's belly, a step in front, drawn over it
    const cb = a.carriedBy ? s.actors[a.carriedBy.actor] : undefined;
    const cbS = cb ? cb.scale ?? 1 : 1, cbDir = cb?.facing === "left" ? -1 : 1;
    const ax = cb ? cb.x + (a.carriedBy!.dx ?? 34) * cbS * cbDir : a.x;
    const ay = cb ? (cb.y ?? set.floor) - (a.carriedBy!.dy ?? 250) * cbS : a.y ?? (a.seated ? set.floor + SEAT_DROP * (a.scale ?? 1) : set.floor);
    xNow[id] = ax;
    // V6: a standing actor is never drawn behind the set's ground plane (z <= ground z hid every body
    // below the head: the V5 "cut-off crowd"). Depth order among such actors is kept, just above the ground.
    let az = a.z ?? (cb ? (cb.z ?? Object.keys(s.actors).indexOf(a.carriedBy!.actor)) + 0.5 : actors.length);
    if (!(a as any).behindGround && az <= groundZ) az = groundZ + 0.05 + (az + 10) * 0.004;
    actors.push({ id, character: c, x: ax, y: ay, z: az, scale, ...((cb ? cb.facing : a.facing) === "left" ? { flip: true } : {}) });
    if (cb) { const cc = characterOf(a.carriedBy!.actor, s)!; ensureClip(characters[cc] as Doc, "carry"); sc.push({ actor: a.carriedBy!.actor, at: 0, action: "play", clip: "carry", loop: true, layer: 1, fadeIn: 0 }); }
    if (a.hidden) sc.push({ actor: id, at: 0, action: "set", channel: "opacity", value: 0, duration: 0 });
    if (isAnimal(c)) {
      if ((characters[c] as Doc).clips.idle) sc.push({ actor: id, at: 0, action: "play", clip: "idle", loop: true, layer: -1 });
      continue;
    }
    sc.push({ actor: id, at: 0, action: "pose", control: "view", value: viewFor(c, a.view ?? "q64"), duration: 0 });
    sc.push({ actor: id, at: 0, action: "pose", control: "emotion", value: a.emotion ?? "neutral", duration: 0 });
    sc.push({ actor: id, at: 0, action: "play", clip: "idle", loop: true, layer: -1 });
    if (a.life !== false) {
      const v = [...id].reduce((h, ch) => h + ch.charCodeAt(0), 0) % 4;
      // V4 (director on): the idle with live arms (clips7.life3); V5: life2; else the V4-era life
      const ln = ((s as any).director ?? (ep.script as any).director) ? `life3_${v}` : v5 ? `life2_${v}` : `life_${v}`;
      ensureClip(characters[c] as Doc, ln);
      sc.push({ actor: id, at: 0, action: "play", clip: ln, loop: true, layer: 0 });
    }
    if (a.holding) {
      const h = heldProp(a.holding, p.ink, p.line, scale * PROP_SCALE);
      const pid = ids[k++]!;
      held[id] = { ...h, id: pid };
      props.push({ id: pid, art: h.art, ...(h.back ? { back: h.back } : {}), x: a.x, y: (a.y ?? set.floor) - 250, z: 2, scale: h.scale });
      sc.push({ actor: id, at: 0, action: "grab", prop: pid, ...h.grab });
      const base = a.idle && a.idle !== "idle" ? a.idle : h.clip;
      ensureClip(characters[c] as Doc, base);
      sc.push({ actor: id, at: 0, action: "play", clip: base, loop: true, layer: 1, fadeIn: 0 });
    } else if (a.idle && a.idle !== "idle") {
      ensureClip(characters[c] as Doc, a.idle);
      sc.push({ actor: id, at: 0, action: "play", clip: a.idle, loop: true, layer: 1, fadeIn: 0 });
    }
  }
  // ---- scene objects (objects.ts): engine props, physics when they have a body
  /** When an object is let go (its first drop / release beat), scene-local seconds. */
  const releaseAt = (oid: string) => {
    const ts = (s.beats ?? []).filter((b) => (b.do === "drop" && b.object === oid) || (b.do === "release" && b.prop === oid)).map((b) => lt(b.at));
    return ts.length ? Math.min(...ts) : undefined;
  };
  const objKeys: Record<string, Record<string, [number, number, string?][]>> = {};
  const objNow: Record<string, { x: number; y: number; rotation: number; scale: number; opacity: number }> = {};
  let physics = false;
  for (const [oid, o] of Object.entries(s.objects ?? {})) {
    const def0 = objectDef(o.kind as ObjectKind, p.ink, p.line, o.label);
    const holder = o.heldBy ? s.actors[o.heldBy] : undefined;
    // V5: an object the script moves by keyed tracks (obj beats with `to`) and never drops follows the
    // script — no physics body, or gravity would take it before its moves (the bread that never flew)
    const keyed = (s.beats ?? []).some((b: any) => b.do === "obj" && b.object === oid && b.to);
    const dropped = (s.beats ?? []).some((b: any) => (b.do === "drop" && b.object === oid) || (b.do === "release" && b.prop === oid));
    const def = keyed && !dropped && !o.heldBy ? { ...def0, body: undefined } : def0;
    const x = o.x ?? holder?.x ?? 540, y = o.y ?? (holder ? (holder.y ?? set.floor) - 250 : set.floor);
    const sc0 = (o.scale ?? 1) * S;
    if (def.body) physics = true;
    props.push({ id: oid, art: def.art, x, y, z: o.z ?? 3, scale: sc0, ...(o.rotation ? { rotation: o.rotation } : {}), ...(def.body ? { body: def.body } : {}) });
    objNow[oid] = { x, y, rotation: o.rotation ?? 0, scale: sc0, opacity: o.hidden ? 0 : 1 };
    objKeys[oid] = {};
    if (o.hidden) objKeys[oid]!.opacity = [[0, 0]];
    if (o.heldBy) {
      const anchor = o.anchor ?? (def.grab?.anchor as string) ?? "hand";
      sc.push({ actor: o.heldBy, at: 0, action: "grab", prop: oid, ...gripGrab(o.kind as ObjectKind, def.grab, anchor, s.actors[o.heldBy]!.facing === "left") });
      // V4.2: the holding arm rests in the grip's pose (until the object is let go)
      const hc = holdClipName(o.kind as ObjectKind, anchor), hc0 = characterOf(o.heldBy, s);
      if (hc && hc0 && !isAnimal(hc0) && !s.actors[o.heldBy]!.holding) {
        ensureClip(characters[hc0] as Doc, hc);
        const rel = releaseAt(oid);
        sc.push({ actor: o.heldBy, at: 0, action: "play", clip: hc, loop: true, layer: 1, fadeIn: 0, ...(rel !== undefined ? { duration: R(Math.max(0.05, rel)), fadeOut: 0.15 } : {}) });
      }
    }
  }
  const holderOf: Record<string, string | undefined> = Object.fromEntries(Object.entries(s.objects ?? {}).map(([oid, o]) => [oid, o.heldBy]));
  // ---- beats, in time order ("^" chains on the previous beat of the script)
  const bt = chainTimes(s.beats ?? [], lt);
  // the VFX library counts frames at 30 fps (cine/vfx.ts): its times stay right at any render fps
  const f30 = (t: number) => Math.round(t * 30);
  const beats = [...(s.beats ?? [])].map((b, i) => ({ b, t: Math.max(0, Math.min(dur, bt[i]!)) }));
  // V5: nobody stands still while the story goes on (episode/autoact.ts)
  if (v5) for (const x of autoActing(s, beats as any, dur, (id) => !!characterOf(id, s) && !isAnimal(characterOf(id, s)!), lt)) beats.push(x as any);
  if (faces) for (const x of phraseFaces(s, beats as any, ep.words.filter((w) => w.start >= start && w.start < start + dur).map((w) => ({ word: w.text, t: w.start - start })), dur, person, (t) => {
    const talk = beats.filter((x) => x.b.do === "talk" && x.b.actor && x.t <= t && t < ((x.b as any).until !== undefined ? lt((x.b as any).until) : x.t + 1.5)).pop();
    if (talk) return talk.b.actor as string;
    return beats.filter((x) => x.b.actor && person(x.b.actor as string) && !/^extra/.test(x.b.actor as string) && ["react", "emotion", "clip", "sneeze"].includes(x.b.do) && x.t <= t && t - x.t < 2.5).pop()?.b.actor as string | undefined;
  })) beats.push(x as any);
  beats.sort((x, y) => x.t - y.t);
  let layer = 2;
  let grade: { name: string; keys: unknown[] } | undefined;
  const freezes: [number, number][] = [];
  for (const { b, t } of beats) {
    const A = b.actor, c = A ? characterOf(A, s) : undefined;
    const act = (o: Record<string, unknown>) => sc.push({ actor: A, at: R(t), ...o });
    const untilOr = (u: string | number | undefined, d: number | undefined, def: number) => (u !== undefined ? Math.max(0.05, lt(u) - t) : d ?? def);
    switch (b.do) {
      case "walk": {
        const d = untilOr(b.until, b.dur, Math.abs(b.to - xNow[A!]!) / 205);
        const dir = b.to < xNow[A!]! ? "left" : "right";
        act({ action: "face", direction: dir });
        act({ action: "walkTo", x: b.to, duration: R(d), plant: true, ...(b.clip ? { clip: b.clip } : {}) });
        xNow[A!] = b.to;
        // carried actors ride along (no legs: a straight glide with the carrier)
        for (const [cid, ca] of Object.entries(s.actors)) if (ca.carriedBy?.actor === A) {
          const k = (ca.carriedBy!.dx ?? 34) * (s.actors[A!]!.scale ?? 1) * (dir === "left" ? -1 : 1);
          sc.push({ actor: cid, at: R(t), action: "face", direction: dir });
          sc.push({ actor: cid, at: R(t), action: "set", channel: "x", value: R(b.to + k), duration: R(d), ease: "linear" });
          xNow[cid] = b.to + k;
        }
        break;
      }
      case "place":
        act({ action: "set", channel: "x", value: b.x, duration: 1 / fps, ease: "linear" });
        if (b.y !== undefined) act({ action: "set", channel: "y", value: b.y, duration: 1 / fps, ease: "linear" });
        xNow[A!] = b.x;
        break;
      case "face": act({ action: "face", direction: b.dir }); break;
      case "view": act({ action: "pose", control: "view", value: viewFor(characterOf(A!, s)!, b.view), duration: 0.1 }); break;
      case "emotion": act({ action: "pose", control: "emotion", value: b.value, duration: b.dur ?? 0.12 }); break;
      case "look": act({ action: "lookAt", target: b.target }); break;
      case "clip": {
        ensureClip(characters[c!] as Doc, b.clip);
        const d = b.until !== undefined || b.dur !== undefined ? R(untilOr(b.until, b.dur, 1)) : undefined;
        act({ action: "play", clip: b.clip, layer: b.layer ?? layer++, fadeIn: 0.1, fadeOut: 0.12, ...(b.loop ? { loop: true } : {}), ...(d ? { duration: d } : {}) });
        break;
      }
      case "react": {
        const r = REACTIONS[b.name]!;
        ensureClip(characters[c!] as Doc, `react_${b.name}`);
        if (r.view) act({ action: "pose", control: "view", value: r.view, duration: 0.1 });
        act({ action: "pose", control: "emotion", value: r.emotion, duration: 0.08 });
        act({ action: "play", clip: `react_${b.name}`, layer: layer++, fadeIn: 0.05, fadeOut: 0.2 });
        if (r.fx) sc.push(V.faceFx(f30(t) + 2, A!, r.fx, 4) as unknown as Record<string, unknown>);
        for (const [f, e] of r.seq ?? []) sc.push({ actor: A, at: R(t + f / fps), action: "pose", control: "emotion", value: e, duration: 0.06 });
        if (r.burst && FX[r.burst]) { const x = FX[r.burst]!(f30(t) + (r.burstAt ?? 2), A!, {}); for (const y of Array.isArray(x) ? x : [x]) sc.push(y as Record<string, unknown>); }
        // whole-body moves (a faint, a hop, a stumble): deltas on the placement, "forward" = facing
        const fwd = (s.actors[A!]?.facing === "left") ? -1 : 1;
        const base: Record<string, number> = { rotation: 0, y: s.actors[A!]?.y ?? set.floor, x: xNow[A!] ?? 0 };
        for (const [ch, keys] of Object.entries(r.place ?? {})) {
          for (let i = 1; i < keys!.length; i++) {
            const [f0] = keys![i - 1]!, [f1, v, e] = keys![i]!;
            const val = ch === "y" ? base.y! + v : ch === "x" ? base.x! + v * fwd : v * fwd;
            sc.push({ actor: A, at: R(t + f0 / fps), action: "set", channel: ch, value: R(val), duration: R((f1 - f0) / fps), ease: e ?? "easeInOut" });
          }
          if (ch === "x") xNow[A!] = base.x! + keys![keys!.length - 1]![1] * fwd;
        }
        break;
      }
      case "grab": {
        const h = Object.values(held).find((x) => x.id === b.prop);
        const od = s.objects?.[b.prop] ? objectDef(s.objects[b.prop]!.kind as ObjectKind, p.ink, p.line).grab : undefined;
        const ok = s.objects?.[b.prop]?.kind as ObjectKind | undefined;
        act({ action: "grab", prop: b.prop, ...(h?.grab ?? (ok ? gripGrab(ok, od, (od?.anchor as string) ?? "hand", s.actors[A!]?.facing === "left") : { anchor: "hand" })) });
        holderOf[b.prop] = A;
        break;
      }
      case "release": act({ action: "release", prop: b.prop ?? held[A!]?.id, ...(s.objects?.[b.prop ?? ""] ? { keep: true } : {}) }); if (b.prop) holderOf[b.prop] = undefined; break;
      case "fx": {
        const r = FX[b.fx]!(f30(t), A ?? "", { frames: b.frames, offset: b.offset, scale: b.scale });
        for (const x of Array.isArray(r) ? r : [r]) sc.push(x as Record<string, unknown>);
        break;
      }
      case "sfx": break; // (sounds: beatSounds)
      case "talk": {
        // mouth on the real words of the narration in [t, until) (default: to the end of the cue)
        const g0 = start + t;
        const cue = ep.cues.find((q) => g0 >= q.start - 0.05 && g0 < q.end);
        const g1 = b.until !== undefined ? start + lt(b.until) : cue?.end ?? g0 + 1.5;
        const ws = ep.words.filter((w) => w.start >= g0 - 0.05 && w.start < g1);
        const cues = b.text || !ws.length
          ? cuesFromText(b.text ?? cue?.text ?? "…", { start: 0, duration: g1 - g0 })
          : ws.flatMap((w) => cuesFromText(w.text, { start: Math.max(0, w.start - g0), duration: Math.max(0.08, w.end - w.start) }));
        act({ action: "say", cues });
        // V4.2 secondary acting: the others in the scene turn their eyes to whoever speaks (a beat
        // late, like listeners do), unless the script directs their look around that moment
        for (const L of Object.keys(s.actors)) {
          const lc = characterOf(L, s);
          if (L === A || !lc || isAnimal(lc) || s.actors[L]!.carriedBy) continue;
          const directed = beats.some((x) => x.b.actor === L && x.b.do === "look" && Math.abs(x.t - t) < 1.2);
          if (!directed) sc.push({ actor: L, at: R(t + 0.15), action: "lookAt", target: A });
        }
        break;
      }
      case "grade": {
        const t1 = lt(b.until), op = b.opacity ?? 0.35;
        // one key per time: a grade from the first frame starts on, one held to the scene end never fades out
        const keys: unknown[] = t > 0 ? [[0, 0], [R(t), 0], [R(t + 0.2), op, "sineOut"]] : [[0, op]];
        if (t1 < dur - 0.25) keys.push([R(t1), op], [R(t1 + 0.2), 0, "sineIn"]);
        grade = { name: b.grade, keys };
        tracks["lighting.grade.opacity"] = grade.keys;
        break;
      }
      case "freeze": freezes.push([fr(t), b.frames]); break;
      case "sneeze": {
        const f0 = fr(t) - SNEEZE_HIT;
        ensureClip(characters[c!] as Doc, "sneeze");
        sc.push({ actor: A, at: R(Math.max(0, f0) / fps), action: "play", clip: "sneeze", layer: layer++, fadeIn: 0.08, fadeOut: 0.15 });
        sc.push({ actor: A, at: R(Math.max(0, f0 + 8) / fps), action: "pose", control: "emotion", value: "wince", duration: 0.15 });
        sc.push({ actor: A, at: R(t), action: "pose", control: "emotion", value: "gape", duration: 0.04 });
        sc.push({ actor: A, at: R(t + 0.5), action: "pose", control: "emotion", value: "dizzy", duration: 0.2 });
        for (const x of V.sneezeBurst(fr(t), A!)) sc.push(x as Record<string, unknown>);
        if (b.vanish) {
          for (const x of V.poof(fr(t) + 3, A!)) sc.push(x as Record<string, unknown>);
        }
        break;
      }
      case "vanish":
        for (const x of V.poof(fr(t), A!)) sc.push(x as Record<string, unknown>);
        break;
      case "fade":
        act({ action: "set", channel: "opacity", value: Math.max(0, Math.min(1, b.opacity)), duration: Math.max(1 / fps, b.dur ?? 0.5), ease: "easeInOut" });
        break;
      case "appear":
        if (b.x !== undefined) { act({ action: "set", channel: "x", value: b.x, duration: 0 }); xNow[A!] = b.x; }
        for (const x of V.poof(fr(t), A!, true)) sc.push(x as Record<string, unknown>);
        break;
      case "obj": {
        const o = objNow[b.object]!, K = objKeys[b.object]!, d = b.dur ?? 0.3, e = b.ease ?? "easeInOut";
        const key = (ch: keyof typeof o, v: number, mid?: number) => {
          const L = (K[ch] ??= [[0, o[ch]]]);
          if (L[L.length - 1]![0] < R(t)) L.push([R(t), o[ch]]);
          if (mid !== undefined) L.push([R(t + d / 2), mid, "easeOut"]);
          L.push([R(t + d), v, mid !== undefined ? "easeIn" : e]);
          o[ch] = v;
        };
        if (b.to) { key("x", b.to[0]); key("y", b.to[1], b.arc ? Math.min(o.y, b.to[1]) - b.arc : undefined); }
        if (b.rotation !== undefined) key("rotation", b.rotation);
        if (b.scale !== undefined) key("scale", b.scale * S);
        if (b.opacity !== undefined) key("opacity", b.opacity);
        break;
      }
      case "drop": {
        const h = b.actor ?? holderOf[b.object];
        if (h) { sc.push({ actor: h, at: R(t), action: "release", prop: b.object, ...(b.velocity ? { velocity: b.velocity } : {}) }); holderOf[b.object] = undefined; }
        else sc.push({ at: R(t), action: "impulse", prop: b.object, vector: b.velocity ?? [0, 0] });
        break;
      }
    }
  }
  for (const [oid, K] of Object.entries(objKeys)) for (const [ch, L] of Object.entries(K)) tracks[`props.${oid}.${ch}`] = L;
  // V4: a perspective street (cine/persp.ts): world props and actor placement from a moving camera
  if ((s as any).persp) {
    const ps = (s as any).persp, P = perspScene(ps, dur, fps, CAPTION_FONT);
    props.push(...P.props); Object.assign(tracks, P.tracks);
    // held objects follow their holder's perspective scale (position comes from the hand)
    for (const [oid, o] of Object.entries((s as any).objects ?? {}) as [string, any][]) {
      const A = o.heldBy && ps.actors[o.heldBy], st = tracks[`actors.${o.heldBy}.scale`] as any[] | undefined, pr = props.find((q: any) => q.id === oid) as any;
      if (!A || !st || !pr) continue;
      const k = (typeof pr.scale === "number" ? pr.scale : 1) / (A.scale ?? 1);
      tracks[`props.${oid}.scale`] = st.map(([t, v, e]: any) => [t, Math.round(v * k * 1000) / 1000, e]);
    }
  }
  // Pacote 1 item 3: an object-gag insert (~0.7 s, 7 % push-in) every ~8 s of the episode (acting/takes.ts); `gags: false` turns it off
  const gagWin: [number, number][] = [];
  const gagLayers: { id: string; z: number; parallax: number; x: number; y: number; opacity: number; art: string }[] = [];
  if (((s as any).gags ?? (ep.script as any).gags ?? GAGS_ON) !== false) {
    for (const g of gagTimes(ep.duration)) {
      const t0 = g - start;
      if (t0 < 0.3 || t0 > dur - 0.8) continue;
      const id = `gag${gagLayers.length}`, tt = (v: number) => R(Math.max(0, Math.min(dur, v)));
      gagWin.push([t0, t0 + 0.7]);
      gagLayers.push({ id, z: 9.6, parallax: 0, x: 540, y: 960, opacity: 0, art: OBJECT_GAGS[gagForSet(s.set)]! });
      tracks[`layers.${id}.opacity`] = [[0, 0], [tt(t0 - 0.001), 0, "linear"], [tt(t0), 1, "linear"], [tt(t0 + 0.7), 1, "linear"], [tt(t0 + 0.701), 0, "linear"]];
      tracks[`layers.${id}.scale`] = [[0, 1], [tt(t0), 1, "linear"], [tt(t0 + 0.7), 1.07, "easeOut"]];
    }
  }
  // Pacote 1 item 5/C: a palette per moment, warm on joy and cold on sadness, as light + vignette layers
  if (dress) {
    const ems = beats.filter((x) => (x.b.do === "emotion" || x.b.do === "react") && !/^extra/.test(String(x.b.actor))).map((x) => ({ t: x.t, m: moodOf(String((x.b as any).value ?? (x.b as any).name ?? "")) }));
    const base = moodOf(String(Object.values(s.actors).map((a: any) => a.emotion).find((e) => typeof e === "string") ?? ""));
    for (const mood of ["warm", "cold"] as const) {
      const id = `mood_${mood}`, keys: [number, number, string?][] = [[0, base === mood ? 1 : 0]];
      let on = base === mood;
      for (const e of ems) { if (e.m === null) continue; const want = e.m === mood; if (want !== on) { keys.push([R(e.t), on ? 1 : 0, "linear"], [R(Math.min(dur, e.t + 0.3)), want ? 1 : 0, "easeInOut"]); on = want; } }
      (setArt as any).layers = [...setArt.layers, ...moodLayers(mood)];
      tracks[`layers.${id}.opacity`] = keys as any;
    }
  }
  if (gagLayers.length) (setArt as any).layers = [...setArt.layers, ...gagLayers];
  if ((setArt.layers as { id: string }[]).some((l) => l.id === "clouds")) tracks["layers.clouds.x"] = [[0, 0], [R(dur), 46 * (dur / 10), "linear"]];
  // the object-gag insert is a sharp close: no depth blur while it is on screen
  const gagSharp = (tr: Record<string, [number, number, string][]>) => {
    if (!gagWin.length || !tr["camera.blur"]) return tr;
    tr["camera.blur"] = tr["camera.blur"].map(([t, v, e]) => [t, gagWin.some(([a, b]) => t >= a - 0.05 && t <= b + 0.05) ? 0 : v, e] as [number, number, string]);
    return tr;
  };
  const doc = (cam?: CameraOut): SceneDoc => ({
    format: "toon-scene", version: 1, width: 1080, height: 1920, fps, duration: dur, background: setArt.background,
    characters: Object.fromEntries([...usedChars].map((c) => [c, `${c}.toon.json`])),
    camera: { x: 540, y: 960, zoom: 1 },
    style: { smear: 0.5 },
    ...(physics ? { world: { gravity: [0, 2600], ground: set.floor } } : {}),
    ...(grade || look ? { lighting: { ...(look ? lookLighting(look) : {}), ...(grade ? { grade: { ...V.GRADES[grade.name as keyof typeof V.GRADES], opacity: 0 } } : {}) } } : {}),
    // resvg panics when a depth blur lands on a layer whose box is empty or flat (a lone horizon
    // line, no front bushes): every layer gets an invisible full-frame rect, so its box is real
    // (and text with an `opacity` attribute under a blur panics too → fill-opacity; missing fonts fall back to the caption font)
    layers: (setArt.layers as { art?: string }[]).map((l) => (typeof l.art === "string" ? { ...l, art: `<rect x="0" y="0" width="1080" height="1920" fill="#000" fill-opacity="0"/>${l.art.replace(/font-family="([^"]*)"/g, (_m, f: string) => `font-family="${f}, ${CAPTION_FONT}"`).replace(/<text\b[^>]*>/g, (t) => t.replace(/ opacity="/, ' fill-opacity="'))}` } : l)),
    props,
    actors,
    script: sc,
    tracks: { ...tracks, ...frontParallax(cam), ...(cam ? gagSharp(cameraTracks(cam, fps, dofSpec((s as any).dof ?? (ep.script as any).dof ?? DOF_ON))) : {}) },
  }) as unknown as SceneDoc;
  // item B: the screen-fixed foreground props slide against the camera (faster than the world: 1.35×)
  const frontParallax = (c: CameraOut | undefined): Record<string, [number, number, string][]> => {
    if (!c || !dress || !(setArt.layers as { id: string }[]).some((l) => l.id === "dressFront")) return {};
    const kx: [number, number, string][] = [], ky: [number, number, string][] = [];
    for (let f = 0; f < c.x.length; f += 2) {
      const z = c.zoom[f] ?? 1;
      kx.push([R(f / fps), Math.round(Math.max(-50, Math.min(50, -(c.x[f]! - 540) * z * 0.35))), "linear"]); // item 3: never off-frame
      ky.push([R(f / fps), Math.round(Math.max(-30, Math.min(20, -(c.y[f]! - 960) * z * 0.2))), "linear"]);
    }
    // item 2: the background people never grow past a normal far extra: they fade out in closes
    const ko: [number, number, string][] = [];
    for (let f = 0; f < c.zoom.length; f += 2) ko.push([R(f / fps), (c.zoom[f] ?? 1) > 1.9 ? 0 : (c.zoom[f] ?? 1) > 1.6 ? 0.5 : 1, "linear"]);
    return { "layers.dressFront.x": kx, "layers.dressFront.y": ky, ...((setArt.layers as { id: string }[]).some((l) => l.id === "dressBack") ? { "layers.dressBack.opacity": ko } : {}) };
  };
  // ---- camera, resolved on the compiled scene
  const chars = Object.fromEntries([...usedChars].map((c) => [c, characters[c]!]));
  let compiled = await prepareScene(doc(), { characters: chars });
  const cd = new CameraDirector();
  const cams = [...(s.camera ?? [])].map((cb) => ({ cb, f: fr(lt(cb.at)) })).sort((x, y) => x.f - y.f);
  if (!cams.some((x) => "move" in x.cb && x.f === 0)) {
    const heads = Object.keys(s.actors).map((id) => ({ actor: id, anchor: "head" }) as FocusTarget);
    cd.cut(0, { target: heads.length > 1 ? { mix: heads, offset: [0, 260] } : { ...heads[0]!, offset: [0, 220] } as FocusTarget, zoom: heads.length > 1 ? 1.35 : 1.8, lag: 6 });
  }
  // ---- EP02 automatic pacing: holds longer than maxShot get motivated cuts (cine/pacing.ts)
  const pace = s.pacing === false ? undefined : { ...(ep.script.pacing ?? {}), ...(s.pacing ?? {}) };
  if (pace && (ep.script.pacing || s.pacing)) {
    const vis = Object.entries(s.actors).filter(([, a]) => a.cam !== false).map(([id, a]) => {
      const bs = (s.beats ?? []).filter((b) => "actor" in b && b.actor === id);
      const ap = bs.find((b) => b.do === "appear"), va = bs.find((b) => b.do === "vanish" || (b.do === "sneeze" && (b as any).vanish));
      return { id, from: a.hidden ? (ap ? fr(lt(ap.at)) + 4 : n) : 0, to: va ? fr(lt(va.at)) : n };
    });
    const speech = (s.beats ?? []).filter((b) => b.do === "talk").map((b: any) => ({ actor: b.actor, f0: fr(lt(b.at)), f1: b.until ? fr(lt(b.until)) : fr(lt(b.at)) + 30 }));
    const events = (s.beats ?? []).filter((b: any) => b.actor && ["react", "clip", "appear", "sneeze"].includes(b.do) && s.actors[b.actor]?.cam !== false).map((b: any) => ({ actor: b.actor, f: fr(lt(b.at)) }));
    const maxShot = Math.round((pace.maxShot ?? 1.2) * fps), minShot = Math.round((pace.minShot ?? 0.45) * fps);
    const focusId = (s as any).focus ?? Object.keys(s.actors).find((k) => !/^extra\d+$/.test(k) && !(s.actors as any)[k].hidden && (s.actors as any)[k].cam !== false);
    // a mood backdrop (bgRed…) hides everyone but its actor: inside it, the camera stays on that actor
    const moods = (s.beats ?? []).filter((b: any) => b.do === "fx" && /^bg[A-Z]/.test(b.fx) && b.actor).map((b: any) => ({ a: b.actor as string, f0: fr(lt(b.at)), f1: fr(lt(b.at)) + (b.frames ?? 30) }));
    const auto = autoPace(cams, { n, actors: vis, speech, events, maxShot, minShot, focus: focusId, ...((pace as any).grammar === "cine" ? { grammar: "cine" as const, xOf: (id: string) => xNow[id] ?? (s.actors[id] as any)?.x ?? 540 } : {}) }).filter((c) => !moods.some((m) => c.f >= m.f0 - 2 && c.f < m.f1 && !String(c.cb.target).startsWith(`${m.a}.`)));
    for (const m of moods) {
      const inside = [...cams, ...auto].filter((c) => "move" in c.cb && c.f >= m.f0 - 2 && c.f < m.f1);
      if (!inside.some((c) => String((c.cb as any).target).startsWith(`${m.a}.`))) auto.push({ f: m.f0, cb: { move: "snap", target: `${m.a}.head`, zoom: 2.3, offset: [0, 110], lag: 2, auto: true } });
      // a hand-written move onto someone else inside the mood is retargeted too
      for (const c of inside) if (!String((c.cb as any).target).startsWith(`${m.a}.`) && !String((c.cb as any).target).startsWith("prop:") && typeof (c.cb as any).target === "string") c.cb = { ...c.cb, target: `${m.a}.head` };
    }
    cams.push(...(auto as typeof cams));
    if (process.env.PACE_DEBUG === s.id) for (const c of cams) console.error(s.id, c.f, JSON.stringify(c.cb));
    cams.sort((x, y) => x.f - y.f);
  }
  // Pacote 1 item 5: never the same type+angle twice in a row (cine/variety.ts); `variety: false` turns it off
  if (((s as any).variety ?? (ep.script as any).variety ?? VARIETY_ON) !== false) varyShots(cams);
  // ---- V4 shot director (cine/director.ts): variety rules + shot sheet, before rendering
  if ((s as any).director ?? (ep.script as any).director) {
    const STRONG = new Set(["susto", "desespero", "raiva", "indignado", "paixao", "alegria", "vergonha", "scared", "angry", "gape", "crying", "fuming", "shock", "wideEyes", "anger"]);
    const vis = Object.entries(s.actors).filter(([, a]) => a.cam !== false && ((a as any).scale ?? 1) >= 0.8).map(([id, a]) => {
      const bs = (s.beats ?? []).filter((b) => "actor" in b && b.actor === id);
      const ap = bs.find((b) => b.do === "appear"), va = bs.find((b) => b.do === "vanish");
      return { id, from: a.hidden ? (ap ? fr(lt(ap.at)) + 4 : n) : 0, to: va ? fr(lt(va.at)) : n };
    });
    const emotions = (s.beats ?? []).filter((b: any) => b.actor && ((b.do === "react" && STRONG.has(b.name)) || (b.do === "emotion" && STRONG.has(b.value)) || (b.do === "fx" && STRONG.has(b.fx)))).filter((b: any) => !/^extra\d+$/.test(b.actor)).map((b: any) => ({ actor: b.actor as string, f: fr(lt(b.at)) }))
      .filter((e, i, arr) => !arr.slice(0, i).some((x) => Math.abs(x.f - e.f) < fps));
    const views = (s.beats ?? []).filter((b: any) => b.do === "view").map((b: any) => ({ a: b.actor, f: fr(lt(b.at)), v: b.view }));
    const viewOf = (id: string, f: number) => views.filter((v) => v.a === id && v.f <= f).pop()?.v ?? (s.actors[id] as any)?.view ?? "front";
    const focusId = (s as any).focus ?? Object.keys(s.actors).find((k) => !/^extra\d+$/.test(k));
    const span = (b: any, d = 1) => [fr(lt(b.at)), b.until !== undefined ? fr(lt(b.until)) : fr(lt(b.at) + (b.dur ?? d))] as const;
    const overl = (bs: any[], f0: number, f1: number, d = 1) => bs.some((b) => { const [a, z] = span(b, d); return a < f1 && z > f0; });
    const BS = (s.beats ?? []) as any[];
    const speaking = (id: string, a: number, z: number) => overl(BS.filter((b) => b.do === "talk" && b.actor === id), a, z);
    const busy = (id: string, a: number, z: number) => overl(BS.filter((b) => b.actor === id && (b.do === "walk" || (b.do === "clip" && /ride|bike/i.test(b.clip)))), a, z, 1);
    const holds = (id: string) => Object.values((s as any).objects ?? {}).some((o: any) => o.heldBy === id && !o.hidden && o.anchor === undefined);
    const moonObj = Object.entries((s as any).objects ?? {}).find(([, o]: any) => o.kind === "moon" && !o.hidden);
    const night = !!look?.night;
    const rows = direct(cams, { n, fps, t0: start, actors: vis, focus: focusId, emotions, viewOf, speaking, busy, holds, moon: night && !!moonObj, locked: (cb) => cb.lock === true });
    // apply the chosen angles: the subject's view for the shot, back to its written view after
    for (const r of rows) {
      if (!r.view || !s.actors[r.subject]) continue;
      const c0 = characterOf(r.subject, s)!;
      const wrote = viewOf(r.subject, r.f0);
      const want = r.view === "q24" && wrote !== "front" ? wrote : r.view;
      if (viewFor(c0, want) === viewFor(c0, wrote)) continue;
      sc.push({ actor: r.subject, at: R(r.f0 / fps), action: "pose", control: "view", value: viewFor(c0, want), duration: 0.01 });
      sc.push({ actor: r.subject, at: R(Math.max(r.f0 + 1, r.f1 - 1) / fps), action: "pose", control: "view", value: viewFor(c0, viewOf(r.subject, r.f1)), duration: 0.01 });
    }
    // silhouette against the moon: a big moon disc behind the subject (shown only for the shot) and
    // the actors and props in front of the set as solid ink shapes (impactFrame style "shadow")
    // silhouette against the light behind (V4 note): never flat black — the shapes take a dark tone
    // of the set and a cool rim from the back light (impactFrame style "shadow"); no extra disc
    const mixHex = (x: string, y: string, k: number) => { const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const A = h(x), Bc = h(y); return "#" + A.map((v, i) => Math.round(v + (Bc[i]! - v) * k).toString(16).padStart(2, "0")).join(""); };
    const bg0 = /^#[0-9a-f]{6}$/i.test(setArt.background ?? "") ? setArt.background! : "#10123a";
    for (const r of rows.filter((x) => x.angle === "silhueta"))
      sc.push({ at: R(r.f0 / fps), action: "fx", type: "impactFrame", style: "shadow", duration: R((r.f1 - r.f0) / fps - 0.01), color: mixHex(bg0, "#3a3f7a", 0.55), fill: "#e8eeff" });
    const dir = `out/episodes/${(ep.script as any).episode ?? "ep"}/shots`;
    mkdirV4(dir, { recursive: true });
    writeV4(`${dir}/${s.id}.md`, sheetMarkdown(s.id, rows, fps, start));
  }
  for (let i = cams.length - 2; i >= 0; i--) if (cams[i]!.f > 0 && "move" in cams[i]!.cb && cams.slice(i + 1).some((c) => "move" in c.cb && c.f - cams[i]!.f < 4)) cams.splice(i, 1);
  // ---- EP03 director's note (Vitinho): nobody half cut by the frame edge. A single-subject shot
  // zooms in until a foreground neighbour is fully out, or out until it is fully in (the smaller
  // change); background extras (small, far behind) are scenery. The subject stays centred.
  {
    const R = resolver(compiled, fps);
    const shown = (id: string, f: number) => {
      const a = s.actors[id]!; if ((a as any).cam === false) return false;
      const bs = (s.beats ?? []).filter((b: any) => b.actor === id);
      const ap = bs.find((b) => b.do === "appear"), va = bs.find((b) => b.do === "vanish");
      return (!a.hidden || (ap && fr(lt(ap.at)) <= f)) && !(va && fr(lt(va.at)) <= f);
    };
    for (const c of cams) {
      const cb = c.cb as any;
      if (!("move" in cb) || typeof cb.target !== "string" || cb.keepZoom || (s as any).uncut === false) continue;
      const id = cb.target.split(".")[0]!;
      if (!s.actors[id] || !cb.zoom) continue;
      const f = Math.min(n - 1, c.f + 6), sx = R({ actor: id, anchor: "head" } as FocusTarget, f)[0] + (cb.offset?.[0] ?? 0);
      const ns = Object.keys(s.actors).filter((o) => o !== id && shown(o, f) && ((s.actors[o] as any).scale ?? 1) >= 0.8).map((o) => ({ d: Math.abs(R({ actor: o, anchor: "head" } as FocusTarget, f)[0] - sx), hw: 125 * ((s.actors[o] as any).scale ?? 1) }));
      let z = cb.zoom as number;
      for (let k = 0; k < 6; k++) {
        const hf = 540 / z, bad = ns.find((o) => o.d - o.hw < hf && hf < o.d + o.hw);
        if (!bad) break;
        const zin = bad.d - bad.hw - 12 > 0 ? 540 / (bad.d - bad.hw - 12) : 99, zout = 540 / (bad.d + bad.hw + 12);
        // director: several characters may share the shot, but each one whole (in or out, the smaller change)
        if (zin <= 3.4 && (zin - z < z - zout || zout < 1.5)) z = zin; else if (zout >= 1.5) z = zout; else break;
      }
      cb.zoom = z;
    }
  }
  for (const { cb, f } of cams) {
    if ("move" in cb) cd.move(f, cb.move as ZoomKind, { target: focus(cb.target, s, cb.offset), zoom: cb.zoom, ...(cb.screen ? { screen: cb.screen } : {}), lag: cb.lag ?? 3, ...(cb.level !== undefined ? { levelY: cb.level } : {}) }, cb.frames ? { frames: cb.frames } : undefined);
    else if ("pulse" in cb) cd.pulse(f, cb.pulse, cb.frames ?? 6);
    else if ("shake" in cb) cd.shake(f, cb.shake, cb.frames ?? 8);
    else if ("tilt" in cb) cd.tilt(f, cb.tilt, cb.frames ?? 6);
  }
  const cam = cd.evaluate(n, resolver(compiled, fps));
  const finalDoc = doc(cam);
  compiled = await prepareScene(finalDoc, { characters: chars });
  // ---- time map: a freeze holds the picture, the clock goes on (sync with the narration is kept)
  const times: number[] = [], post: (PostOp | null)[] = [];
  for (let f = 0; f < n; f++) {
    const fz = freezes.find(([a, m]) => f >= a && f < a + m);
    times.push(R((fz ? fz[0] : f) / fps));
    post.push(capBlur((fz && f > fz[0]) || gagWin.some(([a, b]) => f / fps >= a - 0.05 && f / fps <= b + 0.05) ? null : cam.post[f] ?? null));
  }
  sounds.push(...beatSounds(ep, index));
  return { id: s.id, doc: finalDoc, times, post, f0, f1, cam, sounds, captions: s.captions, compiled };
}

/**
 * Boxes the captions must keep clear at scene-local time t (output frame px, 1080×1920): every
 * actor's head (size from its scale and the camera zoom) and every held prop.
 */
export function avoidBoxes(b: BuiltScene, t: number): Box[] {
  const f = Math.min(b.cam.zoom.length - 1, Math.max(0, Math.round(t * (b.doc.fps ?? 30))));
  const z = b.cam.zoom[f] ?? 1;
  const out: Box[] = [];
  const doc = b.doc as unknown as { actors: { id: string; scale: number }[]; props: { id: string }[] };
  const { height } = cast();
  for (const a of doc.actors) {
    if (actorPlacementState(b.compiled.actors.find((c) => c.id === a.id)!, t).opacity < 0.05) continue; // vanished
    const [x, y] = screenPoint(b.compiled, a.id, t);
    // the whole face with its hair (V4.2: 0.13 → 0.16 of the height; close-ups no longer clip a chin)
    const r = 0.16 * a.scale * height * z;
    out.push({ x0: x - r, x1: x + r, y0: y - r * 1.3, y1: y + r * 1.25 });
  }
  for (const pr of doc.props) {
    const [x, y] = screenPoint(b.compiled, pr.id, t);
    const r = 70 * z;
    // the prop and the hand holding it
    out.push({ x0: x - r, x1: x + r, y0: y - r * 1.6, y1: y + r * 1.2 });
  }
  return out;
}

/** The episode's audio plan: narration + music + ambience on their buses, plus every scene's sounds. */
export function audioPlan(ep: Episode, sceneSounds: BusClip[]): AudioPlan {
  const sc = ep.script, d = ep.frames / ep.fps;
  const file = (f: string) => (f.includes("/") || f.includes(".") ? `${ep.dir}/${f}` : f);
  const clips: BusClip[] = [];
  for (const [bus, list] of [["music", sc.music ?? []], ["ambience", sc.ambience ?? []]] as const) {
    for (const m of list) {
      const a = m.from !== undefined ? resolveTime(m.from, ep.clock) : 0, b = m.to !== undefined ? resolveTime(m.to, ep.clock) : d;
      clips.push({ bus, src: file(m.file), start: a, maxDuration: b - a, volume: m.volume ?? 1, loop: m.loop ?? bus === "ambience", fadeIn: m.fadeIn ?? (bus === "music" ? 0.5 : 1), fadeOut: m.fadeOut ?? 1, trimStart: m.trimStart, ...(m.duck !== undefined ? { duck: m.duck } : {}) });
    }
  }
  return {
    narration: ep.narration, speech: speechStretches(ep.cues, ep.mono), clips: [...clips, ...sceneSounds],
    gains: { ...BUS_GAIN_DEFAULT, ...(sc.mix ?? {}) }, duck: { music: 0.3, ambience: 0.7 }, duration: d,
  };
}

/** Every sound the beats of scene `index` make, on the episode's clock (sfx beats, sneezes, poofs). */
export function beatSounds(ep: Episode, index: number): BusClip[] {
  const { s, start, end } = ep.scenes[index]!;
  const out: BusClip[] = [];
  for (const b of s.beats ?? []) {
    const t = start + Math.max(0, Math.min(end - start, localTime(b.at, ep, start)));
    if (b.do === "sfx") out.push({ bus: b.bus ?? "sfx", src: b.sound, start: t, volume: b.volume ?? 1 });
    else if (b.do === "sneeze" && b.sound !== false) {
      out.push({ bus: "sfx", src: "whoosh_short", start: t, volume: 0.7 });
      if (b.vanish) out.push({ bus: "sfx", src: "pop", start: t + 0.1, volume: 0.9 });
    } else if ((b.do === "vanish" || b.do === "appear") && b.sound !== false) out.push({ bus: "sfx", src: "pop", start: t, volume: 0.9 });
  }
  if (((s as any).gags ?? (ep.script as any).gags ?? GAGS_ON) !== false)
    for (const g of gagTimes(ep.duration)) if (g - start >= 0.3 && g - start <= end - start - 0.8) out.push({ bus: "sfx", src: "syn_pop", start: g, volume: 0.6 });
  return out;
}
