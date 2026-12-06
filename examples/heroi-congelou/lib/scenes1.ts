/** Scenes 1–2: the frozen city (cold open), "48 HORAS ANTES", the train on the bridge. */
import { Shot } from "./stage";
import { GAP, GROUND, H, INK, VIOLET, W, avenue, bigWheel, bridge, bus, frozenDrops, lever, phone, rect, trainCar } from "./world";

/** The look of stopped time: colours pulled towards a cold violet, a dark violet vignette. */
export const FROZEN = { grade: { color: "#4a3ca8", opacity: 0.3, blend: "normal" as const }, vignette: { color: "#0d0820", opacity: 0.6 } };
export const NORMAL_DAY = { grade: { color: "#4a3ca8", opacity: 0, blend: "normal" as const }, vignette: { color: "#0d0820", opacity: 0.35 } };

const keys = (pts: [number, number][], ease = "sineInOut") => pts.map(([t, v]) => [t, v, ease]);

// ---------------------------------------------------------------------------------------------
// 1. Cold open: the frozen avenue. The camera glides past the bus, the falling phone, people
//    stopped mid-step, and finds Artur standing in the road; push-in to his cold face.
// ---------------------------------------------------------------------------------------------
export function coldOpen() {
  const s = new Shot("s1-frozen", 8.6);
  s.layers = [
    ...avenue(false),
    { id: "s1-drops", art: frozenDrops(5, 320, [0, -200, 2700, 1300], 7), z: 15, parallax: 1 },
    { id: "s1-dropsNear", art: frozenDrops(91, 60, [0, -300, 3200, 1400], 14), z: 30, parallax: 1.3 },
  ];
  s.prop("bus", bus(), 900, 1070, { rotation: 2, z: 2 });
  s.prop("phone", phone(), 1335, 690, { rotation: 32, z: 6, scale: 1.2 });
  s.actor("mulher", "mulher", 1240, GROUND + 10, { z: 4 });
  s.actor("pedestre", "pedestre", 1580, GROUND - 6, { z: 3 });
  s.actor("rapaz", "rapaz", 1990, GROUND + 24, { z: 5, flip: true });
  s.actor("senhora", "senhora", 1050, GROUND - 20, { z: 1, scale: 0.97 });
  s.actor("artur", "artur", 2260, GROUND + 30, { z: 8 });
  s.freeze("mulher", "scared").view(0, "mulher", "half", 0).emo(0, "mulher", "scared", 0).look(0, "mulher", [1335, 690]);
  s.freeze("pedestre", "walk").view(0, "pedestre", "profile", 0);
  s.freeze("rapaz", "run").view(0, "rapaz", "profile", 0).emo(0, "rapaz", "surprised", 0);
  s.freeze("senhora", "point").view(0, "senhora", "half", 0).emo(0, "senhora", "surprised", 0);
  // Artur alone is not frozen: he breathes, blinks, stares into the lens.
  s.idle("artur").view(0, "artur", "front", 0).emo(0, "artur", "annoyed", 0).a({ at: 0, actor: "artur", action: "lookAt", target: [2260, 300] });
  s.track("camera.x", keys([[0, 540], [2.3, 1250], [4.4, 1800], [6.4, 2260], [8.6, 2260]]));
  s.track("camera.y", keys([[0, 740], [2.3, 700], [4.4, 720], [6.4, 650], [8.6, 445]]));
  s.track("camera.zoom", keys([[0, 1.05], [2.3, 1.2], [4.4, 1.0], [6.4, 1.35], [8.6, 3.4]]));
  s.lighting = { ...FROZEN, lights: [{ id: "sky", type: "point", x: 1400, y: -200, radius: 1600, intensity: 0.5, color: "#c8d2ff", glow: 0.15 }] };
  s.say("N1", 0.9, undefined, "voz do narrador sobre a cidade congelada");
  s.sfx("frozen_amb", 0, { dur: 8.6, gain: 0.8, fade: 0.4 });
  s.sfx("heart", 5.2, { dur: 3.4, gain: 0.5 });
  return s;
}

export function card48() {
  const s = new Shot("s1-card", 2.0, "#000000");
  s.prop("t", `<text text-anchor="middle" font-family="DejaVu Sans, Arial" font-weight="bold" font-size="46" fill="#ffffff" letter-spacing="3">48 HORAS ANTES</text>`, W / 2, H / 2 + 20, { parallax: 0, opacity: 0, filter: { glow: { radius: 14, color: VIOLET, strength: 0.6 } } });
  s.track("props.t.opacity", [[0.15, 0], [0.55, 1], [1.6, 1], [1.95, 0]]);
  s.track("props.t.scale", [[0, 1.08], [2.0, 1.0]]);
  s.sfx("tick", 0.3).sfx("tick", 0.8).sfx("tick", 1.3).sfx("whoosh_rev", 1.5, { gain: 0.5 });
  return s;
}

// ---------------------------------------------------------------------------------------------
// 2. The train. Train = a locomotive and three coaches, front at `front(t)`, on the deck (y 1000).
// ---------------------------------------------------------------------------------------------
const COACH = 680, GAPC = 18;
function train(s: Shot, frontKeys: [number, number, string?][], z = 2, scale = 1) {
  const parts = [trainCar("loco", 1), trainCar("coach", 2), trainCar("coach", 3), trainCar("coach", 4)];
  parts.forEach((art, i) => {
    const off = -i * (COACH + GAPC) * scale;
    s.prop(`car${i}`, art, frontKeys[0][1] + off, GROUND, { z: z - i * 0.01, scale });
    s.track(`props.car${i}.x`, frontKeys.map(([t, v, e]) => [t, v + off, e ?? "linear"]));
  });
}

/** 2a. Wide over the valley: the runaway train on the bridge, the broken span ahead. */
export function bridgeWide() {
  const s = new Shot("s2-bridge", 5.0);
  s.layers = [...bridge(), { id: "s2-riverFill", art: rect(-3000, 1500, 12000, 3000, "#3f7fa8"), z: -7.5, parallax: 1 }];
  train(s, [[0, 1250], [5.0, 2150]]);
  s.actor("artur", "artur", 2480, GROUND, { z: 3, flip: true });
  s.idle("artur").view(0, "artur", "half", 0).emo(0, "artur", "determined", 0);
  s.track("camera.x", keys([[0, 1900], [5, 2150]]));
  s.track("camera.y", keys([[0, 700], [5, 760]]));
  s.track("camera.zoom", keys([[0, 0.4], [5, 0.48]]));
  s.a({ at: 0, action: "particles", preset: "sparks", prop: "car0", offset: [-120, -4], rate: 40, lifetime: 0.25, direction: 200, spread: 50, speed: [200, 500] });
  s.a({ at: 0, action: "particles", preset: "sparks", prop: "car1", offset: [-560, -4], rate: 30, lifetime: 0.25, direction: 200, spread: 50, speed: [200, 500] });
  s.lighting = { ...NORMAL_DAY };
  s.capY = 1140;
  s.say("N2", 0.3, undefined, "narração sobre a ponte");
  s.sfx("train_approach", 0, { dur: 5.0, gain: 0.9, fade: 0.3 });
  return s;
}

/** 2b. Close on a bogie: the wheel spinning, sparks off the rail, the deck rushing past. */
export function wheel() {
  const s = new Shot("s2-wheel", 3.3, "#20232c");
  const girders = Array.from({ length: 6 }, (_, i) => `<path d="M${i * 200} 300 L${i * 200 + 100} 700 L${i * 200 + 200} 300" fill="none" stroke="#7a3a2a" stroke-width="40"/>`).join("") + rect(0, 280, 1200, 40, "#7a3a2a");
  s.layers = [
    { id: "w-sky", art: `<defs><linearGradient id="w-skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fa6d8"/><stop offset="1" stop-color="#cfe6f6"/></linearGradient></defs>${rect(-200, -600, 1200, 2400, "url(#w-skyg)")}`, z: -10, parallax: 0 },
    { id: "w-girders", art: girders, tile: { x: 1200 }, scroll: [2600, 0], z: -8, parallax: 1 },
    { id: "w-rail", art: `${rect(0, 960, 600, 46, "#a7a7b2")}${rect(0, 1006, 600, 300, "#4a3f3a")}${Array.from({ length: 3 }, (_, i) => rect(i * 200 + 40, 1010, 110, 30, "#6a5a4e")).join("")}<path d="M0 960 H600" stroke="${INK}" stroke-width="5"/>`, tile: { x: 600 }, scroll: [3000, 0], z: -3, parallax: 1 },
  ];
  s.prop("body", `${rect(-500, -520, 1400, 300, "#3b6f9a", `stroke="${INK}" stroke-width="6"`)}${rect(-500, -260, 1400, 40, "#f0c233")}${rect(-500, -220, 1400, 120, "#2a2a32")}`, 360, 960, { z: 1 });
  s.prop("wheel", bigWheel(190), 360, 772, { z: 2 });
  s.prop("wheel2", bigWheel(190), -120, 772, { z: 2 });
  s.track("props.wheel.rotation", [[0, 0, "linear"], [3.3, -2400, "linear"]]);
  s.track("props.wheel2.rotation", [[0, 0, "linear"], [3.3, -2400, "linear"]]);
  s.a({ at: 0, action: "particles", preset: "sparks", x: 520, y: 958, rate: 160, lifetime: [0.15, 0.4], direction: 200, spread: 40, speed: [500, 1100], size: [5, 2] });
  s.a({ at: 0, action: "fx", type: "speedLines", angle: 180, duration: 3.3, layer: "over", color: "#ffffff" });
  s.a({ at: 0, action: "shake", duration: 3.3, amount: 6, frequency: 18 });
  s.track("camera.x", keys([[0, 380], [3.3, 360]]));
  s.track("camera.y", keys([[0, 760], [3.3, 770]]));
  s.track("camera.zoom", keys([[0, 1.0], [3.3, 1.12]]));
  s.capY = 230;
  s.say("N3", 0.1, undefined, "narração: o trem sem freios");
  s.sfx("wheels", 0, { dur: 3.3, gain: 0.5, fade: 0.1 });
  return s;
}

/** 2c–d. On the deck at the gap: Artur raises his hand, time stops; he runs back to the cab. */
export const FREEZE_AT = 2.62;
export function freezeTrain() {
  const T = FREEZE_AT, L = 5.6;
  const s = new Shot("s2-freeze", L);
  s.layers = [...bridge(), { id: "s2c-riverFill", art: rect(-3000, 1500, 12000, 3000, "#3f7fa8"), z: -7.5, parallax: 1 }];
  const f0 = 1480, v = 300;
  train(s, [[0, f0], [T, f0 + v * T, "hold"], [L, f0 + v * T]]);
  const front = f0 + v * T; // 2266
  s.actor("artur", "artur", 2540, GROUND, { z: 5, flip: true });
  s.idle("artur").view(0, "artur", "half", 0).emo(0, "artur", "determined", 0).look(0, "artur", "car0");
  // the gesture: the hand up towards the train, palm out — and time stops
  s.a({ at: 1.9, actor: "artur", action: "reach", chain: "handF", target: [2540 - 300, GROUND - 440], duration: 0.35 });
  s.a({ at: T + 0.9, actor: "artur", action: "reach", chain: "handF", target: null, duration: 0.3 });
  s.flash(T, "#e8dcff", 0.12 + 0.1);
  s.a({ at: T, action: "fx", type: "shockwave", actor: "artur", anchor: "hand", color: VIOLET, scale: 2.2, duration: 0.9 });
  s.a({ at: T - 0.35, action: "fx", type: "aura", actor: "artur", fill: VIOLET, scale: 0.8, duration: 1.0 });
  s.light(T, "lighting.grade.opacity", FROZEN.grade.opacity, 0.25).light(T, "lighting.vignette.opacity", FROZEN.vignette.opacity, 0.25);
  // sparks run until the stop; the ones in the air stay hanging (a still drawing of them)
  s.a({ at: 0, action: "particles", preset: "sparks", prop: "car0", offset: [-120, -4], rate: 60, lifetime: 0.12, direction: 200, spread: 50, speed: [300, 600], duration: T });
  s.prop("sparksFrozen", Array.from({ length: 16 }, (_, i) => `<circle cx="${-40 - (i * 37) % 160}" cy="${-8 - (i * 23) % 70}" r="${3 + (i % 3)}" fill="#ffd27a"/>`).join(""), front - 120, GROUND, { z: 6, opacity: 0 });
  s.track("props.sparksFrozen.opacity", [[0, 0, "hold"], [T, 1, "hold"]]);
  s.a({ at: 0, action: "fx", type: "speedLines", angle: 0, duration: T, layer: "behind", color: "#ffffff" });
  // then the run along the stopped locomotive to the cab door
  s.emo(T + 0.5, "artur", "determined", 0.2);
  s.walk(T + 0.9, "artur", front - 210, 1, "run");
  s.a({ at: L - 0.35, actor: "artur", action: "set", channel: "opacity", value: 0, duration: 0.25 });
  s.track("camera.x", keys([[0, 2280], [T, 2380], [T + 0.9, 2380], [L, front - 120]]));
  s.track("camera.y", keys([[0, 720], [T, 700], [L, 720]]));
  s.track("camera.zoom", keys([[0, 0.95], [T - 0.1, 1.08], [T + 0.15, 1.16], [L, 1.0]]));
  s.a({ at: T, action: "camera", punch: 0.12 });
  s.lighting = { ...NORMAL_DAY };
  s.capY = 1150;
  s.say("N3", 0.1 - 3.3, undefined, "");
  s.say("N4", 3.75, undefined, "narração: correu até a cabine");
  s.sfx("train_approach", 0, { dur: T, gain: 0.55 });
  s.sfx("wheels", 0, { dur: T, gain: 0.35 });
  s.sfx("power_rise", T - 0.9, { gain: 0.7 });
  s.sfx("timestop", T, { gain: 1.0 });
  s.sfx("clock_stop", T + 0.05, { gain: 0.8 });
  s.sfx("frozen_amb", T, { dur: L - T, gain: 0.4, fade: 0.3 });
  s.sfx("steps_run", T + 0.9, { dur: L - T - 0.9, gain: 0.3 });
  return s;
}

/** 2e. In the cab: his hand pulls the emergency brake (time still stopped). */
export function cab() {
  const s = new Shot("s2-cab", 1.6, "#1a1d26");
  s.layers = [
    { id: "cab-wall", art: `${rect(-400, -200, 1600, 1600, "#2b3442")}<g transform="translate(470 520)"><rect x="-240" y="-200" width="480" height="300" rx="20" fill="#9fd0f0" stroke="${INK}" stroke-width="10"/><path d="M-240 40 H-60 L-40 100 H-240 Z" fill="#6a5a52"/><path d="M60 40 H240 V100 H40 Z" fill="#6a5a52"/></g>${rect(-400, 900, 1600, 600, "#3a4250")}${rect(100, 820, 700, 90, "#4d5866", `stroke="${INK}" stroke-width="6"`)}`, z: -10, parallax: 1 },
  ];
  s.actor("artur", "artur", 215, GROUND + 60, { z: 2, scale: 1.25 });
  s.prop("lever", lever(), 400, 960, { z: 3, scale: 1.2 });
  s.track("props.lever.rotation", [[0, 15], [0.55, 15], [0.85, -30, "backOut"], [1.6, -30]]);
  s.idle("artur").view(0, "artur", "half", 0).emo(0, "artur", "determined", 0).look(0, "artur", [470, 700]);
  s.a({ at: 0, actor: "artur", action: "reach", chain: "handF", target: [472, 691], duration: 0.3 });
  s.a({ at: 0.6, actor: "artur", action: "reach", chain: "handF", target: [400, 682], duration: 0.1 });
  s.a({ at: 0.72, actor: "artur", action: "reach", chain: "handF", target: [328, 691], duration: 0.07 });
  s.a({ at: 0.85, actor: "artur", action: "reach", chain: "handF", target: [261, 719], duration: 0.06 });
  s.cam(0, { x: 380, y: 640, zoom: 1.35, duration: 0 });
  s.cam(0, { zoom: 1.5, duration: 1.6, ease: "sineInOut" });
  s.a({ at: 0.85, action: "camera", punch: 0.1 });
  s.lighting = { ...FROZEN };
  s.capY = 1150;
  s.say("N4", -1.75, undefined, "");
  s.sfx("frozen_amb", 0, { dur: 1.6, gain: 0.7 });
  s.sfx("lever", 0.8, { gain: 1.0 });
  return s;
}

/** 2f. Time resumes: the train brakes hard and stops at the very edge of the gap. */
export function trainStops() {
  const L = 4.2, front = 2266, stop = GAP[0] - 30;
  const s = new Shot("s2-stop", L);
  s.layers = [...bridge(), { id: "s2f-riverFill", art: rect(-3000, 1500, 12000, 3000, "#3f7fa8"), z: -7.5, parallax: 1 }];
  train(s, [[0, front, "linear"], [0.2, front + 60, [0.2, 0.6, 0.35, 1] as unknown as string], [2.3, stop, "hold"], [L, stop]]);
  s.a({ at: 0.2, action: "particles", preset: "sparks", prop: "car0", offset: [-120, -4], rate: 120, lifetime: 0.3, direction: 200, spread: 60, speed: [300, 800], duration: 2.0 });
  s.a({ at: 0.2, action: "particles", preset: "sparks", prop: "car2", offset: [-120, -4], rate: 80, lifetime: 0.3, direction: 200, spread: 60, speed: [300, 700], duration: 2.0 });
  s.a({ at: 2.3, action: "particles", preset: "dustTrail", x: stop - 40, y: GROUND, burst: 26, duration: 0 });
  s.a({ at: 0.2, action: "shake", duration: 2.1, amount: 7, frequency: 14 });
  s.a({ at: 2.3, action: "shake", duration: 0.4, amount: 12 });
  s.track("camera.x", keys([[0, 2250], [2.3, stop - 200], [L, stop - 130]]));
  s.track("camera.y", keys([[0, 640], [L, 700]]));
  s.track("camera.zoom", keys([[0, 0.62], [2.3, 0.72], [L, 0.92]]));
  s.lighting = { ...FROZEN };
  s.light(0.05, "lighting.grade.opacity", 0, 0.35).light(0.05, "lighting.vignette.opacity", NORMAL_DAY.vignette.opacity, 0.35);
  s.capY = 1150;
  s.say("N4", -3.35, undefined, "");
  s.sfx("resume", 0.0, { gain: 0.9 });
  s.sfx("brakes", 0.15, { dur: 2.3, gain: 0.6 });
  s.sfx("thud", 2.3, { gain: 0.8 });
  return s;
}
