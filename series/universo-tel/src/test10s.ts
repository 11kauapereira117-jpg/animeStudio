/**
 * Stage 3 preview — "o quase-tombo", directed: vertical 720×1280, 30 fps, 300 output frames (10 s).
 * The situation of the 8-second test (Tel, his phone, Nina, the curb), now told by the camera
 * (CameraDirector), effects with intent (cine/vfx.ts) and a hit stop (freeze map), with the Stage 2
 * fixes: the phone tumbles at its held size on a path above and ahead of the face, Nina's ponytail
 * is looser, the eyes move (saccades: phone → Nina → phone in flight → Nina), a shame take at the end.
 *
 * Scene frames (S) — the output repeats 3 frames at the catch (hit stop), so output = S + 3 after it:
 *   0–23    object close-up: the phone in Tel's hand, a notification pops (buzz, card, a camera pulse)
 *   24–47   reveal: a fast zoom-back finds Tel walking across the square (depth, parallax)
 *   44      he looks up — the camera whips along his gaze to Nina, who waves (48–71)
 *   72–95   reaction close-up: brows up, nervous, a drop of sweat (reaction zoom)
 *   96–125  medium: he straightens up and waves back, smiling too hard
 *   126–    object zoom on the foot nearing the curb
 *   trip    full shot, static: the trip (speed lines, dust), the phone slips at trip+21
 *   ~176    the camera tracks the phone in the air (motion blur on the moving set)
 *   catch   snap back to Tel: the catch (impact star, squash, pulse, 3-frame freeze)
 *   +16     medium-wide, static: jacket tugs, chin up, the comic hold
 *   255     close-up of Nina hiding her laugh (a slow push)
 *   276     whip back to Tel: he sees she saw it all — blush, shame; cut to black at the end
 *
 *   npx tsx src/test10s.ts [frames to check]   → out/test10s/{scene,characters,plan}.json + stills
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { actorPlacement, actorPose, type CompiledScene, propPlacement, type SceneDoc, type ToonDoc } from "@anime-studio/core";
import { prepareScene } from "@anime-studio/rigid";
import { buildCharacter } from "./build";
import { plantSteps } from "./acting/walk";
import { PROPOSALS } from "./proposals";
import { heldProp } from "./props";
import { renderStill } from "./render";
import { panoramaD2 } from "./setD2";
import { authorClip, type ActSpec, FPS } from "./acting/author";
import { bodyMeasures } from "./acting/hands";
import { ninaGasp, ninaLaugh, ninaWave, telLookUp, telNotice, telPhone } from "./acting/clips";
import { PROP_SCALE } from "./acting/sheets";
import { stumble2, type StumbleOut } from "./acting/stumble2";
import { bonePoint, footMapFor } from "./test8s";
import { CameraDirector, type CameraOut, cameraTracks, resolver } from "./cine/camera";
import * as V from "./cine/vfx";

export const N = 300, OUT = `${import.meta.dirname}/../out/test10s`;
/** Scene frames rendered (the freeze adds the rest). */
const FREEZE = 3, NS = N - FREEZE;
const FLOOR = 1600, CURB_H = 40, HORIZON = 1010;
const NINA_GAP = 430, VP_LEFT = 560;
const TEL_VIEW = "q64";
const p = PROPOSALS.D;

const tel = buildCharacter("tel", "D"), nina = buildCharacter("nina", "D");
const TD = tel.doc as Record<string, any>, ND = nina.doc as Record<string, any>;
const S = 560 / tel.height, SN = 560 / tel.height;
const phone = heldProp("phone", p.ink, p.line, S * PROP_SCALE);
const VIEWS = V.tumbleViews(phone.art, phone.back!);

// Nina's ponytail: looser, so it trails and swings after her moves (secondary action).
for (const ph of (ND.physics ?? []) as Record<string, any>[])
  if (ph.type === "spring" && ph.bones?.includes("tail")) Object.assign(ph, { stiffness: 0.2, damping: 0.14, inertia: 1.0 });

TD.clips.walk = plantSteps(tel.doc).clips!.walk;
ND.clips.walk = plantSteps(nina.doc).clips!.walk;
TD.clips.telPhone = authorClip(TD, telPhone());
TD.clips.telNotice = authorClip(TD, telNotice());
TD.clips.telLookUp = authorClip(TD, telLookUp());
TD.clips.telWave = authorClip(TD, telWaveHigh(TD));
TD.clips.telShame = authorClip(TD, telShame(TD));
ND.clips.ninaWave = authorClip(ND, ninaWave(ND));
ND.clips.ninaGasp = authorClip(ND, ninaGasp(ND));
ND.clips.ninaLaugh = authorClip(ND, ninaLaugh());
const characters: Record<string, ToonDoc> = { tel: tel.doc, nina: nina.doc };

const t = (f: number) => Math.round((f / FPS) * 10000) / 10000;
const T_WALK = 0.1, V0 = 205, TEL_X0 = 150;
/** Beats (scene frames). */
const B = { notif: 8, lookUp: 44, ninaIn: 16, ninaWave: 50, react: 72, wave: 96, footShot: 126, laugh: 246, ninaShot: 255, back: 276 };

/**
 * Tel's wave back (Stage 3): as `telWave`, but the hand goes up ABOVE the head and forward, towards
 * her — at the old height it passed across his nose in the medium shot.
 */
function telWaveHigh(doc: Record<string, any>): ActSpec {
  const { sx, shy, reach } = bodyMeasures(doc);
  const hi: [number, number, number] = [sx * 0.95, shy - reach * 0.8, reach * 0.5];
  const pole: [number, number, number] = [1, 0.6, -0.3];
  const at = (dx: number, dy: number, dz: number): [number, number, number] => [hi[0] + dx, hi[1] + dy, hi[2] + dz];
  return {
    frames: 46,
    keys: { "bones.body.rotation": [[0, 0], [4, 2, "easeIn"], [9, -4, "backOut"], [34, -3], [46, -1]] },
    F: [],
    B: [
      { f: 0, pose: "relaxed" },
      { f: 3, pose: "relaxed", dx: [0, 6, 0], ease: "easeIn" },
      { f: 10, at: at(0, -6, 0), hand: "open", pole, ease: "sineOut" },
      { f: 13, at: at(14, 4, 6), hand: "open", pole },
      { f: 17, at: at(-6, -4, -4), hand: "open", pole },
      { f: 21, at: at(14, 4, 6), hand: "open", pole },
      { f: 25, at: hi, hand: "open", pole },
      // (the frozen smile: the hand stays up a beat too long)
      { f: 36, at: at(0, 8, 0), hand: "open", pole, ease: "linear" },
      { f: 46, pose: "relaxed", dx: [0, -6, 6], ease: "sineInOut" },
    ],
  };
}

/**
 * The shame take (the last beat): the head drops and turns away, shoulders up (the torso hunches),
 * the near hand (phone and all) goes to the back of the head and scratches; the other hangs.
 */
function telShame(doc: Record<string, any>): ActSpec {
  const { T, sx, shy, reach } = bodyMeasures(doc);
  return {
    frames: 24,
    keys: {
      "bones.head.rotation": [[0, -6], [3, -9, "easeOut"], [9, 13, "easeOut"], [24, 15]],
      "bones.head.y": [[0, 0], [9, 6, "easeOut"], [24, 7]],
      "bones.body.rotation": [[0, -4], [9, 5, "easeOut"], [24, 6]],
      "bones.hips.y": [[0, 0], [9, 3], [24, 3]],
      "bones.pupils.x": [[0, 0], [9, -4], [24, -4]],
      "bones.pupils.y": [[0, 0], [9, 3], [24, 3]],
      "parts.eyes.variant": [[0, "wide"], [8, "open"], [12, "half"]],
    },
    // the near hand (still holding the phone) goes to the back of the head; the far one hangs
    F: [
      { f: 0, pose: "phone", dx: [0, 20, -4] },
      // out to the side and back first, so the hand goes up BEHIND the face, never across it
      { f: 7, at: [sx + reach * 0.5, shy - T * 0.1, -reach * 0.3], hand: "grip", pole: [1, 0.6, -0.6], ease: "sineInOut" },
      { f: 13, pose: "head", hand: "grip", ease: "sineInOut" },
      { f: 16, pose: "head", hand: "grip", dx: [0, -T * 0.05, 0] },
      { f: 18, pose: "head", hand: "grip" },
      { f: 21, pose: "head", hand: "grip", dx: [0, -T * 0.05, 0] },
      { f: 24, pose: "head", hand: "grip" },
    ],
    B: [{ f: 0, pose: "hem", dx: [-14, -10, 14], hand: "open" }, { f: 10, pose: "relaxed", ease: "sineInOut" }, { f: 24, pose: "relaxed" }],
  };
}

interface Plan {
  curbX: number;
  trip?: number;
  st?: StumbleOut;
  /** Phone flight, per frame from the release (inclusive) to the catch (inclusive). */
  flight?: { x: number[]; y: number[]; r: number[]; s: number[]; view: string[] };
  /** Notification card (per frame from its pop). */
  notif?: { x: number[]; y: number[] };
  cam?: CameraOut;
}

const R = (n: number) => Math.round(n * 100) / 100;

function sceneDoc(plan: Plan): SceneDoc {
  const nx = plan.curbX + NINA_GAP, ny = FLOOR - CURB_H;
  const set = panoramaD2({ curbX: plan.curbX, floor: FLOOR, curbH: CURB_H, horizon: HORIZON, vx: plan.curbX - VP_LEFT, x0: -700, x1: 2400, frontBushes: [140, plan.curbX + 690] });
  const sc: Record<string, unknown>[] = [];
  const a = (o: Record<string, unknown>) => sc.push({ actor: "tel", ...o });
  const b = (o: Record<string, unknown>) => sc.push({ actor: "nina", ...o });
  const ft = plan.trip ?? 999, st = plan.st;
  const rel = st ? ft + st.release : 999, cat = st ? ft + st.catchAt : 999;
  // ---------------------------------------------------------------- Tel
  a({ at: 0, action: "pose", control: "view", value: TEL_VIEW, duration: 0 });
  a({ at: 0, action: "pose", control: "emotion", value: "neutral", duration: 0 });
  a({ at: 0, action: "play", clip: "idle", loop: true, layer: -1 });
  a({ at: 0, action: "grab", prop: "phone", ...phone.grab });
  a({ at: 0, action: "play", clip: "telPhone", loop: true, layer: 1, fadeIn: 0 });
  a({ at: T_WALK, action: "walkTo", x: TEL_X0 + V0 * 7.2, duration: 7.2 + 0.3, plant: true });
  // The notification: a small smile at the screen (it's from her).
  a({ at: t(B.notif + 4), action: "pose", control: "emotion", value: { happy: 0.45 }, duration: 0.15 });
  // He looks up — the take, and his gaze leads the camera to her.
  a({ at: t(B.lookUp), action: "play", clip: "telNotice", layer: 2, fadeIn: 0, fadeOut: 0 });
  a({ at: t(B.lookUp + 22), action: "play", clip: "telLookUp", layer: 2, fadeIn: 0, fadeOut: 0, duration: Math.max(0.05, t(ft) - t(B.lookUp + 22)) });
  a({ at: t(B.lookUp + 1), action: "lookAt", target: "nina" });
  a({ at: t(B.lookUp + 1), action: "pose", control: "emotion", value: "surprised", duration: 0.05 });
  // Reaction close-up: brows up, nervous, a sweat drop.
  a({ at: t(B.react), action: "pose", control: "emotion", value: { nervous: 0.75, surprised: 0.25 }, duration: 0.1 });
  sc.push(V.sweat(B.react + 6, "tel", 30));
  // He pulls himself together: chest out, a smile too wide, a wave.
  a({ at: t(B.wave), action: "pose", control: "emotion", value: { happy: 0.75, nervous: 0.25 }, duration: 0.15 });
  a({ at: t(B.wave), action: "play", clip: "telWave", layer: 3, fadeIn: 0.12, fadeOut: 0.1, duration: Math.max(0.05, Math.min(46 / FPS, t(ft - 2) - t(B.wave))) });
  if (st) {
    a({ at: t(ft) - 0.001, action: "play", clip: "telStumble", layer: 4, fadeIn: 0, fadeOut: 0 });
    a({ at: t(ft), action: "smear", duration: 1.0, amount: 0.6 });
    a({ at: t(ft), action: "lookAt", target: null });
    a({ at: t(ft), action: "pose", control: "emotion", value: "surprised", duration: 0.04 });
    a({ at: t(ft + 4), action: "pose", control: "emotion", value: "scared", duration: 0.08 });
    // eyes on the phone in the air (a saccade at the release, then smooth pursuit)
    a({ at: t(rel + 2), action: "lookAt", target: "phoneEye" });
    a({ at: t(rel + 16), action: "pose", control: "emotion", value: { scared: 0.5, nervous: 0.5 }, duration: 0.1 });
    a({ at: t(cat), action: "lookAt", target: null });
    a({ at: t(cat + 6), action: "pose", control: "emotion", value: "calm", duration: 0.1 });
    // did anyone see? a glance at her, away at once
    a({ at: t(cat + 12), action: "lookAt", target: "nina" });
    a({ at: t(cat + 12), action: "pose", control: "emotion", value: { nervous: 0.6, calm: 0.4 }, duration: 0.06 });
    a({ at: t(cat + 19), action: "lookAt", target: null });
    a({ at: t(cat + 22), action: "pose", control: "emotion", value: "smug", duration: 0.12 });
    // the realisation: she saw everything
    a({ at: t(B.back + 3), action: "lookAt", target: "nina" });
    a({ at: t(B.back + 3), action: "pose", control: "emotion", value: { surprised: 0.6, embarrassed: 0.4 }, duration: 0.05 });
    a({ at: t(B.back + 8), action: "play", clip: "telShame", layer: 5, fadeIn: 0.1, fadeOut: 0 });
    a({ at: t(B.back + 9), action: "pose", control: "emotion", value: "embarrassed", duration: 0.1 });
    a({ at: t(B.back + 14), action: "lookAt", target: null });
    sc.push(V.blush(B.back + 9, "tel", 4));
    sc.push(V.shameShade(B.back + 11, "tel", 30));
    // Trip effects: a scuff of dust at the curb, speed lines on the lunge, dust on the landing.
    sc.push(V.dust(ft, "tel", [40, 0], 0.9));
    sc.push(V.speedLines(ft + 1, 9, 0));
    sc.push(V.dust(ft + 10, "tel", [60, 0], 1.1));
    // The catch: a small impact at the hands, the body gives.
    sc.push(V.impactStar(cat, "tel", "hand", 1.0));
    sc.push(V.squash(cat, "tel", -0.06, 9));
    for (let f = 0; f < st.px.length && ft + f < NS + 1; f++) {
      a({ at: t(ft + f - 1), action: "set", channel: "x", value: R(st.px[f]!), duration: 1 / FPS, ease: "linear" });
      a({ at: t(ft + f - 1), action: "set", channel: "y", value: R(st.py[f]!), duration: 1 / FPS, ease: "linear" });
    }
    if (plan.flight) {
      a({ at: t(rel) - 0.001, action: "release", prop: "phone" });
      a({ at: t(cat) - 0.001, action: "grab", prop: "phone", ...phone.grab });
    }
  }
  // ---------------------------------------------------------------- Nina
  b({ at: 0, action: "pose", control: "view", value: "profile", duration: 0 });
  b({ at: 0, action: "pose", control: "emotion", value: "happy", duration: 0 });
  b({ at: 0, action: "play", clip: "idle", loop: true, layer: -1 });
  b({ at: t(B.ninaIn), action: "walkTo", x: nx, duration: t(B.ninaWave - B.ninaIn), plant: true });
  b({ at: t(B.ninaWave), action: "play", clip: "ninaWave", layer: 1, fadeIn: 0.06, fadeOut: 0.25 });
  b({ at: t(B.ninaWave), action: "lookAt", target: "tel" });
  b({ at: t(B.ninaWave + 2), action: "pose", control: "emotion", value: "joy", duration: 0.1 });
  b({ at: t(B.ninaWave + 46), action: "pose", control: "emotion", value: "happy", duration: 0.3 });
  if (st) {
    b({ at: t(ft + 2), action: "play", clip: "ninaGasp", layer: 2, fadeIn: 0.05, fadeOut: 0.12 });
    b({ at: t(ft + 2), action: "pose", control: "emotion", value: "surprised", duration: 0.05 });
    b({ at: t(rel + 2), action: "lookAt", target: "phoneEye" });
    b({ at: t(ft + 20), action: "pose", control: "emotion", value: { surprised: 0.5, nervous: 0.5 }, duration: 0.15 });
    b({ at: t(cat + 2), action: "lookAt", target: "tel" });
    b({ at: t(cat + 4), action: "pose", control: "emotion", value: { happy: 0.5, surprised: 0.5 }, duration: 0.15 });
    b({ at: t(B.laugh), action: "play", clip: "ninaLaugh", layer: 3, fadeIn: 0.1, fadeOut: 0 });
    b({ at: t(B.laugh + 2), action: "pose", control: "emotion", value: { joy: 0.7, embarrassed: 0.3 }, duration: 0.1 });
    sc.push(V.blush(B.laugh + 6, "nina", 4));
  }
  // ---------------------------------------------------------------- props and tracks
  const tracks: Record<string, unknown[]> = {};
  const props: Record<string, unknown>[] = [
    { id: "phone", art: phone.art, ...(phone.back ? { back: phone.back } : {}), x: TEL_X0, y: FLOOR - 250, z: 2, scale: phone.scale },
    // the tumbling phone: one prop per view, shown one at a time
    ...VIEWS.map((v) => ({ id: `ph_${v.id}`, art: v.art, x: 0, y: 0, z: 2, scale: phone.scale, opacity: 0 })),
    // an invisible point the eyes follow (the phone in flight)
    { id: "phoneEye", art: `<circle r="1" fill="none"/>`, x: 0, y: 0, z: 2, opacity: 0 },
    { id: "notif", art: V.NOTIFICATION_ART, x: 0, y: 0, z: 3, scale: 0.02, opacity: 0 },
    { id: "buzz", art: V.BUZZ_ART, x: 0, y: 0, z: 3, scale: S * 1.2, opacity: 0 },
  ];
  if (plan.flight && st) {
    const fl = plan.flight;
    const key = (f: number, v: number, e = "linear") => [t(f), v, e];
    tracks["props.phone.opacity"] = [key(0, 1), key(rel - 1, 1, "step"), key(rel, 0, "step"), key(cat - 1, 0, "step"), key(cat, 1, "step")];
    const xs: unknown[] = [], ys: unknown[] = [], rs: unknown[] = [], ss: unknown[] = [];
    for (let i = 0; i < fl.x.length; i++) {
      xs.push(key(rel + i, fl.x[i]!)); ys.push(key(rel + i, fl.y[i]!)); rs.push(key(rel + i, fl.r[i]!)); ss.push(key(rel + i, fl.s[i]!));
    }
    for (const v of VIEWS) {
      const id = `props.ph_${v.id}`;
      tracks[`${id}.x`] = xs; tracks[`${id}.y`] = ys; tracks[`${id}.rotation`] = rs; tracks[`${id}.scale`] = ss;
      const op: unknown[] = [key(0, 0, "step")];
      for (let i = 0; i < fl.view.length - 1; i++) op.push(key(rel + i, fl.view[i] === v.id ? 1 : 0, "step"));
      op.push(key(cat, 0, "step"));
      tracks[`${id}.opacity`] = op;
    }
    tracks["props.phoneEye.x"] = xs; tracks["props.phoneEye.y"] = ys;
  }
  if (plan.notif) {
    const n0 = B.notif, nt = plan.notif;
    tracks["props.notif.x"] = nt.x.map((v, i) => [t(n0 + i), v, "linear"]);
    tracks["props.notif.y"] = nt.y.map((v, i) => [t(n0 + i), v, "linear"]);
    const k = S * 0.9;
    tracks["props.notif.scale"] = [[0, 0.02], [t(n0), 0.02, "step"], [t(n0 + 3), R(k * 1.18), "easeOut"], [t(n0 + 6), R(k * 0.95)], [t(n0 + 8), R(k)], [t(n0 + 26), R(k)], [t(n0 + 32), R(k * 0.8), "easeIn"]];
    tracks["props.notif.opacity"] = [[0, 0], [t(n0), 0, "step"], [t(n0 + 1), 1], [t(n0 + 26), 1], [t(n0 + 32), 0, "easeIn"]];
    // (the buzz arcs sit round the phone itself, not round the card)
    tracks["props.buzz.x"] = nt.x.slice(0, 12).map((v, i) => [t(n0 - 2 + i), R(v - 100 * S), "linear"]);
    tracks["props.buzz.y"] = nt.y.slice(0, 12).map((v, i) => [t(n0 - 2 + i), R(v + 120 * S - 60 * S * PROP_SCALE), "linear"]);
    tracks["props.buzz.opacity"] = [[0, 0], [t(n0 - 3), 0, "step"], [t(n0 - 2), 1, "step"], [t(n0), 0, "step"], [t(n0 + 1), 1, "step"], [t(n0 + 3), 0, "step"]];
    tracks["props.buzz.rotation"] = [[t(n0 - 3), 0], [t(n0 - 2), 4], [t(n0 - 1), -4], [t(n0), 4], [t(n0 + 1), -4], [t(n0 + 3), 0]];
  }
  tracks["layers.clouds.x"] = [[0, 0], [t(NS), 46, "linear"]];
  if (plan.cam) {
    Object.assign(tracks, cameraTracks(plan.cam));
    // (No engine motionBlur here: resvg aborts on CSS blur over the large set planes. The whip into
    // the shot carries the post blur; the phone itself is drawn smeared by `style.smear`.)
  }
  return {
    format: "toon-scene", version: 1, width: 1080, height: 1920, fps: FPS, duration: NS / FPS, background: set.background,
    characters: { tel: "tel.toon.json", nina: "nina.toon.json" },
    camera: { x: 540, y: 960, zoom: 1 },
    style: { smear: 0.5 },
    layers: set.layers,
    props,
    actors: [
      { id: "nina", character: "nina", x: nx + 260, y: ny, z: 0, scale: SN, flip: true },
      { id: "tel", character: "tel", x: TEL_X0, y: FLOOR, z: 1, scale: S },
    ],
    script: sc,
    tracks,
  } as unknown as SceneDoc;
}

const actorOf = (c: CompiledScene, id: string) => c.actors.find((x) => x.id === id)!;
const boneIndex = (A: CompiledScene["actors"][number], id: string) => A.rig.bones.findIndex((bb) => bb.id === id);

/** The shots (scene frames). Targets are real coordinates resolved on the compiled scene. */
function direct(c: CompiledScene, plan: Required<Pick<Plan, "trip" | "st" | "curbX">>): CameraOut {
  const { trip: ft, st, curbX } = plan;
  const rel = ft + st.release, cat = ft + st.catchAt;
  const telHead = { actor: "tel", anchor: "head" } as const;
  const ninaHead = { actor: "nina", anchor: "head" } as const;
  const cam = new CameraDirector();
  // 1 · ObjectZoom shot: the phone in his hand (follows the walk).
  cam.cut(0, { target: { prop: "phone", offset: [70, -70] }, zoom: 3.7, screen: [0.5, 0.52], lag: 2 });
  cam.pulse(B.notif + 1, 0.05, 6);
  // 2 · Reveal: a fast zoom-back on Tel walking, lead room ahead of him.
  cam.move(24, "reveal", { target: { actor: "tel", anchor: "head", offset: [140, 260] }, zoom: 1.45, screen: [0.5, 0.5], lag: 6, levelY: 1180 }, { shape: "inOut", frames: 10 });
  // 3 · WhipPan along his gaze to Nina (she arrives, waves).
  cam.move(B.lookUp + 4, "whip", { target: { ...ninaHead, offset: [-30, 150] }, zoom: 2.5, lag: 3 });
  // 4 · Reaction close-up on Tel: a cut, then a reaction zoom on the brows.
  cam.cut(B.react, { target: { ...telHead, offset: [10, 40] }, zoom: 2.9, lag: 2 });
  cam.move(B.react + 2, "reaction", { target: { ...telHead, offset: [10, 30] }, zoom: 3.5, lag: 2 });
  // 5 · Medium: he straightens and waves (tracking, with room towards her).
  cam.cut(B.wave, { target: { ...telHead, offset: [120, 170] }, zoom: 2.05, lag: 5, levelY: 1190 });
  // 6 · ObjectZoom on the foot nearing the curb.
  cam.move(B.footShot, "object", { target: { mix: [{ actor: "tel", bone: "footF" }, { point: [curbX, FLOOR - 30] }], weights: [0.55, 0.45], offset: [0, -40] }, zoom: 3.0, lag: 3 });
  // 7 · Full shot, static, for the whole trip (no cut inside the action).
  cam.cut(ft - 2, { target: { point: [curbX + 110, 1290] }, zoom: 1.3 });
  cam.shake(ft + 1, 6, 8);
  // 8 · The phone in the air: a whip onto it, then tracking.
  cam.move(rel + 6, "whip", { target: { prop: "phoneEye", offset: [0, 40] }, zoom: 2.15, lag: 2 }, { frames: 5 });
  // 9 · Snap back to him for the catch (both hands and the phone in frame).
  cam.move(cat - 3, "snap", { target: { ...telHead, offset: [20, 190] }, zoom: 2.0, lag: 4 });
  cam.pulse(cat, 0.06, 7);
  // 10 · Medium-wide, static: the jacket tugs and the comic hold.
  cam.cut(cat + 16, { target: { mix: [telHead, ninaHead], weights: [0.62, 0.38], offset: [0, 250] }, zoom: 1.5, lag: 10, levelY: 1300 });
  // 11 · Nina's close-up: she hides the laugh (a slow emotional push).
  cam.cut(B.ninaShot, { target: { ...ninaHead, offset: [0, 70] }, zoom: 2.9, lag: 3 });
  cam.move(B.ninaShot + 2, "emotional", { target: { ...ninaHead, offset: [0, 55] }, zoom: 3.25, lag: 3 });
  // 12 · Whip back to Tel: the realisation, a comic push on the shame.
  cam.move(B.back, "whip", { target: { ...telHead, offset: [0, 70] }, zoom: 3.0, lag: 2 });
  cam.move(B.back + 10, "comic", { target: { ...telHead, offset: [0, 55] }, zoom: 3.45, lag: 2 });
  return cam.evaluate(NS, resolver(c, FPS));
}

export async function buildTest10s() {
  // Pass 1: the walk alone — find the trip and the curb (as in the 8-second test).
  let plan: Plan = { curbX: 1100 };
  let c = await prepareScene(sceneDoc(plan), { characters });
  const A = actorOf(c, "tel");
  const ikIdx = (id: string) => A.rig.ik.findIndex((k) => k.id === id);
  const map = await footMapFor(tel.doc, S, TEL_VIEW);
  const onScreen = (ft: "F" | "B", ikx: number, px: number) => px + S * (map[ft].a * ikx + map[ft].b);
  let trip = 144, swing: "F" | "B" = "F", best = Infinity;
  for (let f = 140; f <= 152; f++) {
    const s0 = actorPose(c, A, t(f)), px = actorPlacement(A, t(f))[4];
    for (const ft of ["F", "B"] as const) {
      const other = ft === "F" ? "B" : "F";
      const i = ikIdx(`foot${ft}`), ix = s0.state.ikX[i]!, iy = s0.state.ikY[i]!;
      const lead = onScreen(ft, ix, px) - onScreen(other, s0.state.ikX[ikIdx(`foot${other}`)]!, px);
      if (iy < -6 && Math.abs(lead - 22 * S) < best) { best = Math.abs(lead - 22 * S); trip = f; swing = ft; }
    }
  }
  const st0 = actorPose(c, A, t(trip)).state;
  const pl0 = actorPlacement(A, t(trip)), pl1 = actorPlacement(A, t(trip + 1));
  const out = stumble2({
    doc: TD, scale: S, map, px0: pl0[4], py0: pl0[5], v0: pl1[4] - pl0[4],
    ik: { F: { x: st0.ikX[ikIdx("footF")]!, y: st0.ikY[ikIdx("footF")]! }, B: { x: st0.ikX[ikIdx("footB")]!, y: st0.ikY[ikIdx("footB")]! } },
    hipsY: st0.by[boneIndex(A, "hips")]!, bodyRot: st0.brot[boneIndex(A, "body")]!,
    swing, floor: FLOOR, curbH: CURB_H, frames: NS - trip,
  });
  TD.clips.telStumble = authorClip(TD, out.clip);
  console.log(`trip ${trip} (${t(trip)} s) swing ${swing} curb ${out.curbX} release ${trip + out.release} catch ${trip + out.catchAt}`);
  // Pass 2: the stumble with the phone held throughout → where the hand is at release and catch.
  plan = { curbX: out.curbX, trip, st: out };
  c = await prepareScene(sceneDoc(plan), { characters });
  const prop = c.props.find((q) => q.id === "phone")!;
  const rel = trip + out.release, cat = trip + out.catchAt;
  const r = propPlacement(c, prop, t(rel)), k = propPlacement(c, prop, t(cat));
  // The flight: a ballistic arc ABOVE and AHEAD of the face (constant gravity: a lerp plus a parabola),
  // at the size it had in the hand; it turns over 1½ times about its long axis and once in the plane.
  const n = cat - rel;
  const kr = (pl: typeof r) => Math.min(1, Math.abs(pl.scale[0] / pl.scale[1]));
  const flipOf = (pl: typeof r) => { const a = (Math.acos(kr(pl)) * 180) / Math.PI; return pl.side === "back" ? 180 - a : a; };
  const f0 = flipOf(r), f1 = flipOf(k) + 360 * Math.round((540 - (flipOf(k) - f0)) / 360);
  const spin = Math.round((r.rotation + 360 - k.rotation) / 360) * 360;
  const rise = 210 * S * 1.9, ahead = 55 * S * 1.9;
  const flight = { x: [] as number[], y: [] as number[], r: [] as number[], s: [] as number[], view: [] as string[] };
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    flight.x.push(R(r.x + (k.x - r.x) * u + ahead * Math.sin(Math.PI * u)));
    flight.y.push(R(r.y + (k.y - r.y) * u - 4 * rise * u * (1 - u)));
    // in-plane spin slows near the catch (the hands cushion it)
    const ue = 1 - (1 - u) ** 1.4;
    flight.r.push(R(r.rotation + (k.rotation + spin - r.rotation) * ue));
    flight.s.push(Math.round(Math.abs(r.scale[1] + (k.scale[1] - r.scale[1]) * u) * 10000) / 10000);
    flight.view.push(V.tumbleFor(f0 + (f1 - f0) * ue));
  }
  plan = { ...plan, flight };
  // Pass 3: the notification follows the phone on screen (above it), then the camera.
  c = await prepareScene(sceneDoc(plan), { characters });
  const notif = { x: [] as number[], y: [] as number[] };
  for (let f = B.notif; f < B.notif + 34; f++) {
    const q = propPlacement(c, c.props.find((pp) => pp.id === "phone")!, t(f));
    notif.x.push(R(q.x + 100 * S)); notif.y.push(R(q.y - 120 * S));
  }
  plan.notif = notif;
  c = await prepareScene(sceneDoc(plan), { characters });
  plan.cam = direct(c, { trip, st: out, curbX: out.curbX });
  const doc = sceneDoc(plan);
  // Output frames → scene time: a 3-frame hit stop on the catch.
  const times: number[] = [];
  for (let f = 0; f < N; f++) times.push(t(f <= cat ? f : f <= cat + FREEZE ? cat : f - FREEZE));
  const post: unknown[] = [];
  for (let f = 0; f < N; f++) { const sf = f <= cat ? f : f <= cat + FREEZE ? -1 : f - FREEZE; post.push(sf < 0 ? null : plan.cam.post[sf] ?? null); }
  const outOf = (sf: number) => (sf <= cat ? sf : sf + FREEZE);
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}/scene.json`, JSON.stringify(doc));
  writeFileSync(`${OUT}/characters.json`, JSON.stringify(characters));
  const beats = {
    notif: B.notif, lookUp: B.lookUp, whip1: B.lookUp + 4, ninaWave: B.ninaWave, react: B.react, wave: B.wave, footShot: B.footShot,
    trip, release: rel, whip2: rel + 6, catch: cat, tugs: trip + 80, laugh: B.laugh, ninaShot: B.ninaShot, back: B.back, shame: B.back + 8,
    walkStart: Math.round(T_WALK * FPS), ninaIn: B.ninaIn,
  };
  writeFileSync(`${OUT}/plan.json`, JSON.stringify({
    frames: N, fps: FPS, output: "teste-10s-D.mp4", audio: "mix.wav", times, post,
    scene: { trip, curbX: out.curbX, release: rel, catchAt: cat, freeze: FREEZE, floor: FLOOR, curbH: CURB_H, scale: S, feet: out.feet, cuts: plan.cam.cuts, kind: plan.cam.kind },
    beats, beatsOut: Object.fromEntries(Object.entries(beats).map(([kk, v]) => [kk, outOf(v)])),
  }));
  return { doc, plan, times };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { doc, times } = await buildTest10s();
  for (const f of (process.argv[2] ?? "4,14,30,58,80,110,135,150,170,190,205,215,240,265,290").split(",").map(Number))
    await renderStill(doc, characters, times[f]!, `${OUT}/check-${String(f).padStart(3, "0")}.png`, 360);
  console.log("ok");
}
