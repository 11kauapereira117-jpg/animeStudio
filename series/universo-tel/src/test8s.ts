/**
 * The 8-second acting test (proposal D): vertical 720×1280, 30 fps, 240 frames, one continuous take
 * cut by the camera only (no animation hidden by a cut: the whole stumble plays in one static full shot).
 *
 *   0–2 s   wide, panning: Tel walks across the square reading his phone (starts from a standstill).
 *   2–2.4   medium on Nina: she steps in, stops and waves (anticipation, overshoot, three flaps).
 *   2.4–3   close-up on Tel: the head snaps up, eyes wide (held), then a forced smile and a drop of sweat.
 *   3–4.4   medium, tracking: he waves back awkwardly with his free hand while still walking, eyes on her.
 *   4.4–8   full shot, static: the toe catches the curb, the lunge, the flail, the phone flies and is
 *           caught, balance recovered, jacket tugged straight, back to the phone; Nina gasps, then
 *           holds back a laugh behind her hand.
 *
 * Built in three passes so every contact is real: (1) the walk alone, to find where a foot is in
 * the air at the trip and put the curb there; (2) the stumble choreographed in world space from that
 * state, the phone held all the time, to read where the hand is; (3) the phone thrown from the hand
 * at the release frame and caught exactly where the hand is at the catch frame.
 *
 *   npx tsx src/test8s.ts            → out/test8s/{scene,characters}.json and a few check stills
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { actorPlacement, actorPose, type CompiledScene, propPlacement, type SceneDoc, type ToonDoc } from "@anime-studio/core";
import { apply } from "@anime-studio/core";
import { prepareScene } from "@anime-studio/rigid";
import { buildCharacter } from "./build";
import { plantSteps } from "./acting/walk";
import { PROPOSALS } from "./proposals";
import { heldProp } from "./props";
import { renderStill } from "./render";
import { panoramaD } from "./setD";
import { authorClip, FPS } from "./acting/author";
import { ninaGasp, ninaLaugh, ninaWave, telLookUp, telNotice, telPhone, telWave } from "./acting/clips";
import { PROP_SCALE } from "./acting/sheets";
import { type FootMap, stumble, type StumbleOut } from "./acting/stumble";

export const N = 240, OUT = `${import.meta.dirname}/../out/test8s`;
const FLOOR = 1600, CURB_H = 40, HORIZON = 1010;
/** Nina waits this far beyond the curb; the vanishing point is to the left of the curb so its face shows. */
const NINA_GAP = 430, VP_LEFT = 560;
const TEL_VIEW = "q64";
const p = PROPOSALS.D;

const tel = buildCharacter("tel", "D"), nina = buildCharacter("nina", "D");
const TD = tel.doc as Record<string, any>, ND = nina.doc as Record<string, any>;
const S = 560 / tel.height, SN = 560 / tel.height;
const phone = heldProp("phone", p.ink, p.line, S * PROP_SCALE);

// The acting clips, installed on the rigs (series content: the engine is untouched).
TD.clips.walk = plantSteps(tel.doc).clips!.walk;
ND.clips.walk = plantSteps(nina.doc).clips!.walk;
TD.clips.telPhone = authorClip(TD, telPhone());
TD.clips.telNotice = authorClip(TD, telNotice());
TD.clips.telLookUp = authorClip(TD, telLookUp());
TD.clips.telWave = authorClip(TD, telWave(TD));
ND.clips.ninaWave = authorClip(ND, ninaWave(ND));
ND.clips.ninaGasp = authorClip(ND, ninaGasp(ND));
ND.clips.ninaLaugh = authorClip(ND, ninaLaugh());
const characters: Record<string, ToonDoc> = { tel: tel.doc, nina: nina.doc };

const t = (f: number) => Math.round((f / FPS) * 10000) / 10000;
const T_WALK = 0.1, V = 205; // px/s: a slow, distracted stroll
const TEL_X0 = 150;

interface Plan {
  curbX: number;
  trip?: number;
  st?: StumbleOut;
  flight?: { x: number[]; y: number[]; r: number[] };
  cam?: { x: number[]; y: number[]; zoom: number[] };
}

function sceneDoc(plan: Plan): SceneDoc {
  const nx = plan.curbX + NINA_GAP, ny = FLOOR - CURB_H;
  const set = panoramaD({ curbX: plan.curbX, floor: FLOOR, curbH: CURB_H, horizon: HORIZON, vx: plan.curbX - VP_LEFT, x0: -700, x1: 2400, frontBushes: [140, plan.curbX + 690] });
  const tel: Record<string, unknown>[] = [];
  const a = (o: Record<string, unknown>) => tel.push({ actor: "tel", ...o });
  const ft = plan.trip ?? 999;
  // --- Tel
  a({ at: 0, action: "pose", control: "view", value: TEL_VIEW, duration: 0 });
  a({ at: 0, action: "pose", control: "emotion", value: "neutral", duration: 0 });
  a({ at: 0, action: "play", clip: "idle", loop: true, layer: -1 });
  a({ at: 0, action: "grab", prop: "phone", ...phone.grab });
  a({ at: 0, action: "play", clip: "telPhone", loop: true, layer: 1, fadeIn: 0 });
  a({ at: T_WALK, action: "walkTo", x: TEL_X0 + V * 7.2, duration: 7.2 + 0.3, plant: true });
  a({ at: 2.3, action: "play", clip: "telNotice", layer: 2, fadeIn: 0, fadeOut: 0 });
  a({ at: 2.3 + 22 / FPS, action: "play", clip: "telLookUp", layer: 2, fadeIn: 0, fadeOut: 0, duration: Math.max(0.05, t(ft) - (2.3 + 22 / FPS)) });
  a({ at: 2.33, action: "lookAt", target: "nina" });
  a({ at: 2.33, action: "pose", control: "emotion", value: "surprised", duration: 0.05 });
  a({ at: 2.62, action: "pose", control: "emotion", value: { nervous: 0.6, happy: 0.4 }, duration: 0.12 });
  a({ at: 2.68, action: "pose", control: "faceFx", value: "sweat", duration: 0 });
  a({ at: 3.05, action: "play", clip: "telWave", layer: 3, fadeIn: 0.12, fadeOut: 0.1, duration: Math.max(0.05, Math.min(46 / FPS, t(ft) - 3.05)) });
  a({ at: 3.05, action: "pose", control: "emotion", value: { happy: 0.7, nervous: 0.3 }, duration: 0.15 });
  if (plan.st) {
    const st = plan.st;
    a({ at: t(ft) - 0.001, action: "play", clip: "telStumble", layer: 4, fadeIn: 0, fadeOut: 0 });
    a({ at: t(ft), action: "smear", duration: 1.0, amount: 0.6 });
    a({ at: t(ft), action: "lookAt", target: null });
    a({ at: t(ft), action: "pose", control: "emotion", value: "surprised", duration: 0.04 });
    a({ at: t(ft + 4), action: "pose", control: "emotion", value: "scared", duration: 0.08 });
    a({ at: t(ft + 24), action: "pose", control: "emotion", value: "nervous", duration: 0.1 });
    a({ at: t(ft + 33), action: "pose", control: "emotion", value: "calm", duration: 0.1 });
    a({ at: t(ft + 33), action: "pose", control: "faceFx", value: "none", duration: 0 });
    a({ at: t(ft + 42), action: "lookAt", target: "nina" });
    a({ at: t(ft + 50), action: "lookAt", target: null });
    a({ at: t(ft + 52), action: "pose", control: "emotion", value: "smug", duration: 0.12 });
    a({ at: t(ft + 64), action: "pose", control: "faceFx", value: "sweat", duration: 0 });
    a({ at: t(ft + 84), action: "lookAt", target: "nina" });
    a({ at: t(ft + 84), action: "pose", control: "emotion", value: { smug: 0.5, nervous: 0.5 }, duration: 0.1 });
    // The body follows the feet: the placement is choreographed frame by frame from the trip.
    for (let f = 0; f < st.px.length && ft + f < N + 1; f++) {
      a({ at: t(ft + f - 1), action: "set", channel: "x", value: Math.round(st.px[f] * 100) / 100, duration: 1 / FPS, ease: "linear" });
      a({ at: t(ft + f - 1), action: "set", channel: "y", value: Math.round(st.py[f] * 100) / 100, duration: 1 / FPS, ease: "linear" });
    }
    if (plan.flight) {
      a({ at: t(ft + st.release) - 0.001, action: "release", prop: "phone" });
      a({ at: t(ft + st.catchAt) - 0.001, action: "grab", prop: "phone", ...phone.grab });
    }
  }
  // --- Nina
  const n: Record<string, unknown>[] = [];
  const b = (o: Record<string, unknown>) => n.push({ actor: "nina", ...o });
  b({ at: 0, action: "pose", control: "view", value: "profile", duration: 0 });
  b({ at: 0, action: "pose", control: "emotion", value: "happy", duration: 0 });
  b({ at: 0, action: "play", clip: "idle", loop: true, layer: -1 });
  b({ at: 1.0, action: "walkTo", x: nx, duration: 1.05, plant: true });
  b({ at: 2.05, action: "play", clip: "ninaWave", layer: 1, fadeIn: 0.06, fadeOut: 0.25 });
  b({ at: 2.05, action: "lookAt", target: "tel" });
  b({ at: 2.1, action: "pose", control: "emotion", value: "joy", duration: 0.1 });
  b({ at: 3.6, action: "pose", control: "emotion", value: "happy", duration: 0.3 });
  if (plan.st) {
    b({ at: t(ft + 2), action: "play", clip: "ninaGasp", layer: 2, fadeIn: 0.05, fadeOut: 0.12 });
    b({ at: t(ft + 2), action: "pose", control: "emotion", value: "surprised", duration: 0.05 });
    b({ at: t(ft + 20), action: "pose", control: "emotion", value: { surprised: 0.5, nervous: 0.5 }, duration: 0.15 });
    b({ at: t(ft + 44), action: "play", clip: "ninaLaugh", layer: 3, fadeIn: 0.1, fadeOut: 0 });
    b({ at: t(ft + 46), action: "pose", control: "emotion", value: { joy: 0.7, embarrassed: 0.3 }, duration: 0.1 });
    b({ at: t(ft + 50), action: "pose", control: "faceFx", value: "blush", duration: 0 });
    b({ at: t(ft + 60), action: "pose", control: "head", value: "q24", duration: 0.25 });
  }
  const tracks: Record<string, unknown[]> = {};
  if (plan.flight && plan.st) {
    const f0 = ft + plan.st.release;
    tracks["props.phone.x"] = plan.flight.x.map((v, i) => [t(f0 + i), v, "linear"]);
    tracks["props.phone.y"] = plan.flight.y.map((v, i) => [t(f0 + i), v, "linear"]);
    tracks["props.phone.rotation"] = plan.flight.r.map((v, i) => [t(f0 + i), v, "linear"]);
  }
  if (plan.cam) {
    tracks["camera.x"] = plan.cam.x.map((v, i) => [t(i), v, "linear"]);
    tracks["camera.y"] = plan.cam.y.map((v, i) => [t(i), v, "linear"]);
    tracks["camera.zoom"] = plan.cam.zoom.map((v, i) => [t(i), v, "linear"]);
  }
  return {
    format: "toon-scene", version: 1, width: 1080, height: 1920, fps: FPS, duration: N / FPS, background: set.background,
    characters: { tel: "tel.toon.json", nina: "nina.toon.json" },
    camera: { x: 540, y: 960, zoom: 1 },
    layers: set.layers,
    props: [{ id: "phone", art: phone.art, ...(phone.back ? { back: phone.back } : {}), x: TEL_X0, y: FLOOR - 250, z: 2, scale: phone.scale }],
    actors: [
      { id: "nina", character: "nina", x: nx + 210, y: ny, z: 0, scale: SN, flip: true },
      { id: "tel", character: "tel", x: TEL_X0, y: FLOOR, z: 1, scale: S },
    ],
    script: [...tel, ...n],
    tracks,
  } as unknown as SceneDoc;
}

const actorOf = (c: CompiledScene, id: string) => c.actors.find((x) => x.id === id)!;
const boneIndex = (A: CompiledScene["actors"][number], id: string) => A.rig.bones.findIndex((b) => b.id === id);
/** A bone's origin in scene space at time t. */
export function bonePoint(c: CompiledScene, id: string, bone: string, time: number): [number, number] {
  const A = actorOf(c, id);
  const pose = actorPose(c, A, time);
  return apply(actorPlacement(A, time), apply(pose.world[boneIndex(A, bone)], [0, 0])) as [number, number];
}

/** How the rig's view projects the feet's forward channel (measured, not assumed). */
export async function footMapFor(doc: ToonDoc, scale: number, view: string): Promise<FootMap> {
  const d = JSON.parse(JSON.stringify(doc));
  d.clips.m0 = { duration: 1, tracks: { "ik.footF.x": [[0, 0]], "ik.footF.y": [[0, 0]], "ik.footB.x": [[0, 0]], "ik.footB.y": [[0, 0]] } };
  d.clips.m1 = { duration: 1, tracks: { "ik.footF.x": [[0, 40]], "ik.footF.y": [[0, 0]], "ik.footB.x": [[0, 40]], "ik.footB.y": [[0, 0]] } };
  const sc = {
    format: "toon-scene", version: 1, width: 1080, height: 1920, fps: FPS, duration: 1, characters: { tel: "tel.toon.json" },
    actors: [{ id: "a", character: "tel", x: 0, y: 1000, scale }, { id: "b", character: "tel", x: 0, y: 1000, scale }],
    script: ["a", "b"].flatMap((id, i) => [{ at: 0, actor: id, action: "pose", control: "view", value: view, duration: 0 }, { at: 0, actor: id, action: "play", clip: `m${i}`, loop: true, layer: 2, fadeIn: 0 }]),
  } as unknown as SceneDoc;
  const c = await prepareScene(sc, { characters: { tel: d } });
  const out = {} as FootMap;
  for (const f of ["F", "B"] as const) {
    const x0 = bonePoint(c, "a", `foot${f}`, 0.5)[0], x1 = bonePoint(c, "b", `foot${f}`, 0.5)[0];
    out[f] = { a: (x1 - x0) / scale / 40, b: x0 / scale };
  }
  return out;
}
const footMap = () => footMapFor(tel.doc, S, TEL_VIEW);

/** Camera per frame: the shots of the plan (cuts are a change between two frames). */
function camera(c: CompiledScene, curbX: number, nx: number) {
  const x: number[] = [], y: number[] = [], zoom: number[] = [];
  const A = actorOf(c, "tel");
  let follow = TEL_X0 + 220;
  for (let f = 0; f < N; f++) {
    const tx = actorPlacement(A, t(f))[4];
    if (f < 60) {
      // wide: a lagging pan with lead room ahead of him
      follow += (Math.max(540, tx + 230) - follow) * (f === 0 ? 1 : 0.12);
      x.push(follow); y.push(960); zoom.push(1);
    } else if (f < 72) {
      x.push(nx + 45); y.push(1150); zoom.push(2.6);
    } else if (f < 90) {
      x.push(tx + 30); y.push(1135); zoom.push(3.4);
    } else if (f < 132) {
      x.push(tx + 150); y.push(1190); zoom.push(2.4);
    } else {
      x.push(curbX + 110); y.push(1290); zoom.push(1.3);
    }
  }
  return { x, y, zoom };
}

export async function buildTest8s() {
  // Pass 1: the walk alone.
  let plan: Plan = { curbX: 1100 };
  let c = await prepareScene(sceneDoc(plan), { characters });
  const A = actorOf(c, "tel");
  const ikIdx = (id: string) => A.rig.ik.findIndex((k) => k.id === id);
  // The trip: near 4.8 s, a frame where one foot is mid-swing just past the other (the leading foot
  // catches the curb; the planted one stays behind it, clear of the curb face).
  const map = await footMap();
  const onScreen = (ft: "F" | "B", ikx: number, px: number) => px + S * (map[ft].a * ikx + map[ft].b);
  let trip = 142, swing: "F" | "B" = "F", best = Infinity;
  for (let f = 140; f <= 156; f++) {
    const st = actorPose(c, A, t(f)), px = actorPlacement(A, t(f))[4];
    for (const ft of ["F", "B"] as const) {
      const other = ft === "F" ? "B" : "F";
      const i = ikIdx(`foot${ft}`), ix = st.state.ikX[i], iy = st.state.ikY[i];
      const lead = onScreen(ft, ix, px) - onScreen(other, st.state.ikX[ikIdx(`foot${other}`)], px);
      // (still lifted, a little ahead of the planted foot on screen)
      if (iy < -6 && Math.abs(lead - 22 * S) < best) { best = Math.abs(lead - 22 * S); trip = f; swing = ft; }
    }
  }
  const st0 = actorPose(c, A, t(trip)).state;
  const pl0 = actorPlacement(A, t(trip)), pl1 = actorPlacement(A, t(trip + 1));
  const hipsI = boneIndex(A, "hips"), bodyI = boneIndex(A, "body");
  const out = stumble({
    doc: TD, scale: S, map, px0: pl0[4], py0: pl0[5], v0: pl1[4] - pl0[4],
    ik: { F: { x: st0.ikX[ikIdx("footF")], y: st0.ikY[ikIdx("footF")] }, B: { x: st0.ikX[ikIdx("footB")], y: st0.ikY[ikIdx("footB")] } },
    hipsY: st0.by[hipsI], bodyRot: st0.brot[bodyI],
    swing, floor: FLOOR, curbH: CURB_H, frames: N - trip,
  });
  TD.clips.telStumble = authorClip(TD, out.clip);
  console.log(`trip at frame ${trip} (${t(trip)} s), swing foot ${swing}, curb x ${out.curbX}, map`, map);
  // Pass 2: the stumble, the phone held throughout.
  plan = { curbX: out.curbX, trip, st: out };
  c = await prepareScene(sceneDoc(plan), { characters });
  const prop = c.props.find((q) => q.id === "phone")!;
  const r = propPlacement(c, prop, t(trip + out.release)), k = propPlacement(c, prop, t(trip + out.catchAt));
  const n = out.catchAt - out.release, spin = Math.round((r.rotation + 540 - k.rotation) / 360) * 360;
  const flight = { x: [] as number[], y: [] as number[], r: [] as number[] };
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    flight.x.push(Math.round((r.x + (k.x - r.x) * u + 70 * S * Math.sin(Math.PI * u)) * 100) / 100);
    flight.y.push(Math.round((r.y + (k.y - r.y) * u - 4 * 120 * u * (1 - u)) * 100) / 100);
    flight.r.push(Math.round((r.rotation + (k.rotation + spin - r.rotation) * u) * 100) / 100);
  }
  plan = { ...plan, flight };
  c = await prepareScene(sceneDoc(plan), { characters });
  plan.cam = camera(c, out.curbX, out.curbX + NINA_GAP);
  const doc = sceneDoc(plan);
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}/scene.json`, JSON.stringify(doc));
  writeFileSync(`${OUT}/characters.json`, JSON.stringify(characters));
  writeFileSync(`${OUT}/plan.json`, JSON.stringify({ trip, curbX: out.curbX, release: trip + out.release, catchAt: trip + out.catchAt, feet: out.feet, floor: FLOOR, curbH: CURB_H, scale: S }));
  return { doc, plan };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { doc } = await buildTest8s();
  for (const f of (process.argv[2] ?? "30,66,80,110,150,160,175,200,230").split(",").map(Number))
    await renderStill(doc, characters, t(f), `${OUT}/check-${String(f).padStart(3, "0")}.png`, 540);
  console.log("ok");
}
