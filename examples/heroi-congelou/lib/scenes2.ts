/** Scenes 3–6: Beto at the station, the rule, the rescue montage, the mother. */
import { FROZEN, NORMAL_DAY } from "./scenes1";
import { Shot } from "./stage";
import {
  DOOR, DW, type Face, GROUND, INK, PHOTO, VIOLET, avenue, bedroom, car, clockFace, crossing, door, fireStreet, flames, hand, houseFront, photo, rect, station,
} from "./world";

const keys = (pts: [number, number][], ease = "sineInOut") => pts.map(([t, v]) => [t, v, ease]);
/** A hard cut inside a shot: the camera jumps. */
const cut = (s: Shot, at: number, x: number, y: number, zoom: number) => s.cam(at, { x, y, zoom, duration: 0 });

export const F: Record<string, Face> = {
  artur: { skin: "#e8c3a2", hair: "#1d1c27", shirt: "#6a3fa6", style: "spiky" },
  arturKid: { skin: "#e8c3a2", hair: "#1d1c27", shirt: "#6a3fa6", style: "spiky", small: true },
  beto: { skin: "#c68b62", hair: "#6a4126", shirt: "#b9531f" },
  mae: { skin: "#e2b28c", hair: "#3a2a22", shirt: "#6b7536", style: "tied" },
  davi: { skin: "#e8c3a2", hair: "#6b4527", shirt: "#f0c233", small: true },
  empty: { skin: "none", hair: "none", shirt: "none" },
};
/** A photo with one person erased (the memory gone): the frame keeps the empty place. */
export const photoWithout = (faces: Face[], gone: number, w: number, h: number, frame: string, bg: string, id: string) =>
  photo(faces.map((f, i) => (i === gone ? { ...F.empty, small: f.small } : f)), w, h, frame, bg, id);

/** The memory-loss look (shared by every forgetting): a violet ring and dust over what is lost. */
export function forget(s: Shot, at: number, x: number, y: number, scale = 1) {
  s.a({ at, action: "fx", type: "shockwave", x, y, color: VIOLET, scale: 0.6 * scale, duration: 0.7, tilt: 1 });
  s.a({ at, action: "particles", preset: "sparks", x, y, burst: 30, duration: 0, lifetime: [0.5, 1.1], speed: [40, 160], direction: -90, spread: 360, gravity: -60, color: ["#e6d6ff", VIOLET], size: [4, 1], scale });
  s.sfx("memory", at - 0.9, { gain: 0.9 });
}

// ---------------------------------------------------------------------------------------------
// 3. The station: Beto does not know him.
// ---------------------------------------------------------------------------------------------
export function stationScene() {
  const s = new Shot("s3-station", 12.8);
  s.layers = station();
  s.actor("artur", "artur", 560, GROUND, { z: 2 });
  s.actor("beto", "beto", 1320, GROUND + 6, { z: 3, flip: true });
  s.idle("artur").idle("beto");
  s.view(0, "artur", "half", 0).emo(0, "artur", "happy", 0).look(0, "artur", "beto");
  s.view(0, "beto", "half", 0).emo(0, "beto", "neutral", 0);
  s.walk(0.4, "beto", 850, 1.0);
  s.play(1.3, "artur", "wave", { duration: 1.4 });
  s.look(2.5, "beto", "artur");
  s.emo(3.3, "beto", "nervous", 0.3);
  s.cam(0, { x: 760, y: 640, zoom: 1.0, duration: 0 });
  s.cam(0.5, { x: 720, y: 600, zoom: 1.15, duration: 4, ease: "sineInOut" });
  // B1: over Artur's shoulder onto Beto
  cut(s, 4.75, 790, 500, 2.2);
  s.cam(4.8, { zoom: 2.35, duration: 3, ease: "sineInOut" });
  s.a({ at: 5.6, action: "fx", type: "question", actor: "beto", duration: 1.2 });
  s.emo(5.0, "artur", "neutral", 0.6);
  // A1: on Artur — the name comes out as a plea
  cut(s, 8.2, 590, 490, 2.3);
  s.emo(8.3, "artur", "sad", 0.25).fxFace(9.2, "artur", "teary", 0.4).emo(10.2, "artur", "scared", 0.15);
  s.cam(8.3, { zoom: 2.55, duration: 2.8, ease: "sineInOut" });
  // Beto apologises with a shrug and walks off
  cut(s, 11.25, 760, 620, 1.05);
  s.play(11.3, "beto", "shrug", { duration: 0.8 });
  s.walk(11.9, "beto", 1500, 1.0);
  s.emo(11.4, "artur", "sad", 0.3);
  s.lighting = { ...NORMAL_DAY };
  s.say("N5", 0.3, undefined, "Beto chega; Artur acena feliz");
  s.say("B1", 5.0, "beto", "confuso, inclina a cabeça, ponto de interrogação");
  s.say("A1", 8.35, "artur", "triste, olhos marejados, súplica no nome");
  s.sfx("city", 0, { dur: 12.8, gain: 0.5, fade: 0.5 });
  s.sfx("steps", 0.4, { dur: 2.6, gain: 0.4 });
  s.sfx("steps", 11.9, { dur: 0.9, gain: 0.35 });
  return s;
}

// ---------------------------------------------------------------------------------------------
// 4. His room: the photos and the rule. The clock flashes; Beto vanishes from the photo.
// ---------------------------------------------------------------------------------------------
export function ruleScene() {
  const L = 7.4;
  const s = new Shot("s4-rule", L, "#12101c");
  s.layers = bedroom("bd", "#3a3550");
  const P1 = [F.artur, F.beto], P2 = [F.artur, F.mae], P3 = [F.arturKid, F.davi];
  s.prop("ph1", photo(P1, 180, 130, "#6b4a32", "#9cc7d9", "ph1"), 1010, 470, { z: 1 });
  s.prop("ph1b", photoWithout(P1, 1, 180, 130, "#6b4a32", "#9cc7d9", "ph1b"), 1010, 470, { z: 1.1, opacity: 0 });
  s.prop("ph2", photo(P2, 150, 110, "#4a3a5a", "#e6c9a8", "ph2"), 1250, 430, { z: 1 });
  s.prop("ph3", photo(P3, 150, 110, "#3a5a6a", "#f6e6c8", "ph3"), 1220, 610, { z: 1 });
  s.prop("clock", clockFace(62, "#f5efe2", "#3b2f2a"), 1130, 220, { z: 1 });
  s.prop("hh", hand(30, 7), 1130, 220, { z: 1.2, rotation: 300 });
  s.prop("mh", hand(48, 4), 1130, 220, { z: 1.3 });
  s.prop("glow", `<circle r="120" fill="${VIOLET}" fill-opacity="0.5"/>`, 1130, 220, { z: 0.9, opacity: 0, blend: "screen", filter: { blur: 30 } });
  // the minute hand runs, flashes violet and jumps back on each "time stop"
  s.track("props.mh.rotation", [[0, 0, "linear"], [2.2, 50, "hold"], [2.55, 50, "linear"], [2.6, 20, "hold"], [3.0, 20, "linear"], [L, 140]]);
  s.track("props.glow.opacity", [[0, 0, "hold"], [2.2, 1], [2.55, 0, "hold"], [2.9, 0], [3.0, 1], [3.4, 0]]);
  s.actor("artur", "artur", 820, GROUND, { z: 2 });
  s.idle("artur").view(0, "artur", "q158", 0).emo(0, "artur", "sad", 0).look(0, "artur", [1100, 470]);
  // shots: from behind him at the wall; the clock; the photo losing Beto; his face
  s.cam(0, { x: 950, y: 560, zoom: 1.05, duration: 0 });
  s.cam(0.1, { x: 1000, y: 520, zoom: 1.2, duration: 1.9, ease: "sineInOut" });
  cut(s, 2.05, 1130, 240, 3.2);
  cut(s, 3.6, 1010, 470, 2.9);
  s.cam(3.65, { zoom: 3.2, duration: 2.1, ease: "sineInOut" });
  s.track("props.ph1b.opacity", [[0, 0, "hold"], [4.45, 0], [5.1, 1]]);
  forget(s, 4.4, 1050, 470, 0.8);
  s.view(5.8, "artur", "half", 0).look(5.8, "artur", [1200, 470]);
  cut(s, 5.8, 860, 470, 2.6);
  s.fxFace(6.0, "artur", "teary", 0.5);
  s.lighting = { ambient: { color: "#1b1530", opacity: 0.35 }, lights: [{ id: "lamp", type: "point", x: 560, y: 650, radius: 900, intensity: 0.8, color: "#ffd9a0", glow: 0.2 }], vignette: { color: "#0a0814", opacity: 0.5 } };
  s.capY = 1160;
  s.say("N6", 0.4, undefined, "Artur de costas diante das fotos; relógio pisca; Beto some da foto");
  s.sfx("room", 0, { dur: L, gain: 0.6 });
  s.sfx("clock_stop", 2.2, { gain: 0.6 }).sfx("timestop", 2.25, { gain: 0.35 });
  return s;
}

// ---------------------------------------------------------------------------------------------
// 5. Montage: the fire, the crossing, Artur spent.
// ---------------------------------------------------------------------------------------------
export function fireScene() {
  const L = 3.2;
  const s = new Shot("s5-fire", L, "#0a0812");
  s.layers = fireStreet();
  s.prop("fl1", flames(1.1), 220, 610, { z: 0.5 });
  s.prop("fl2", flames(1.0), 480, 600, { z: 0.5 });
  s.prop("fl3", flames(1.4), 360, 260, { z: 0.5 });
  for (const f of ["fl1", "fl2", "fl3"]) s.track(`props.${f}.scale`, Array.from({ length: 17 }, (_, i) => [i * 0.2, 0.9 + ((i * 7) % 5) * 0.05]));
  s.a({ at: 0, action: "particles", preset: "smoke", x: 360, y: 280, rate: 10, prewarm: true });
  s.a({ at: 0, action: "particles", preset: "sparks", x: 360, y: 600, rate: 25, direction: -90, spread: 60, speed: [60, 180], lifetime: [0.6, 1.4], gravity: -40, prewarm: true });
  // Artur brings the old lady out of the burning house, her arm over his shoulders
  s.actor("artur", "artur", 360, GROUND, { z: 3 });
  s.actor("senhora", "senhora", 270, GROUND + 14, { z: 4 });
  s.idle("artur").idle("senhora");
  s.view(0, "artur", "half", 0).emo(0, "artur", "determined", 0).fxFace(0, "artur", "sweat", 0);
  s.view(0, "senhora", "half", 0).emo(0, "senhora", "scared", 0);
  s.walk(0.1, "artur", 820, 0.8).walk(0.1, "senhora", 730, 0.8);
  s.play(0.1, "senhora", "tired", { loop: true, layer: 1, weight: 0.5, blend: "additive" });
  s.a({ at: 0.1, actor: "artur", action: "reach", chain: "handB", target: { actor: "senhora", anchor: "hand" }, duration: 0.3 });
  s.track("camera.x", keys([[0, 520], [L, 700]]));
  s.track("camera.y", keys([[0, 640], [L, 660]]));
  s.track("camera.zoom", keys([[0, 1.0], [L, 1.12]]));
  s.lighting = { ambient: { color: "#1a0f18", opacity: 0.4 }, lights: [{ id: "fire", type: "point", x: 360, y: 500, radius: 900, intensity: 1, color: "#ff8a3a", glow: 0.35, flicker: { amount: 0.4, speed: 9 } }], vignette: { color: "#0a0406", opacity: 0.5 } };
  s.say("N7", 0.3, undefined, "Artur tira uma senhora da casa em chamas");
  s.sfx("fire", 0, { dur: L, gain: 0.4, fade: 0.2 });
  return s;
}

export function crossingScene() {
  const L = 2.5;
  const s = new Shot("s5-crossing", L, "#0a0812");
  s.layers = crossing();
  s.prop("car", car("#c84a3a", 440), 470, GROUND + 70, { z: 4, rotation: -2 });
  s.track("props.car.x", [[0, -200, "linear"], [0.75, 470, "hold"], [L, 470]]);
  s.actor("rapaz", "rapaz", 640, GROUND + 40, { z: 3, flip: true });
  s.actor("artur", "artur", 900, GROUND + 50, { z: 5, flip: true });
  s.idle("rapaz").view(0, "rapaz", "half", 0).emo(0, "rapaz", "neutral", 0);
  s.play(0.55, "rapaz", "scared", { duration: 1.5 }).emo(0.55, "rapaz", "scared", 0.1);
  s.idle("artur").view(0, "artur", "half", 0).emo(0, "artur", "angry", 0);
  // he throws a hand up: the car stops dead inches from the boy (time stopped for an instant)
  s.a({ at: 0.45, actor: "artur", action: "reach", chain: "handF", target: [560, GROUND - 400], duration: 0.2 });
  s.a({ at: 0.75, action: "fx", type: "shockwave", actor: "artur", anchor: "hand", color: VIOLET, scale: 1.4, duration: 0.6 });
  s.a({ at: 0.75, action: "camera", punch: 0.12 });
  s.a({ at: 0.75, action: "shake", duration: 0.3, amount: 8 });
  s.a({ at: 1.7, actor: "artur", action: "reach", chain: "handF", target: null, duration: 0.3 });
  s.play(1.8, "artur", "tired", { duration: 0.7 }).emo(1.8, "artur", "sad", 0.3).fxFace(1.8, "artur", "sweat", 0.2);
  s.cam(0, { x: 600, y: 640, zoom: 1.0, duration: 0 });
  s.lighting = { ...FROZEN, grade: { ...FROZEN.grade, opacity: 0 }, vignette: { ...FROZEN.vignette, opacity: 0.4 } };
  s.light(0.75, "lighting.grade.opacity", 0.35, 0.05).light(1.25, "lighting.grade.opacity", 0, 0.4);
  s.say("N7", -3.2, undefined, "");
  s.sfx("tyres", 0.0, { gain: 0.6 }).sfx("timestop", 0.75, { gain: 0.5 });
  return s;
}

export function spentScene() {
  const L = 2.0;
  const s = new Shot("s5-spent", L, "#0a0812");
  s.layers = avenue(true);
  s.actor("artur", "artur", 700, GROUND + 20, { z: 3 });
  s.view(0, "artur", "half", 0).emo(0, "artur", "sad", 0).fxFace(0, "artur", "sweat", 0);
  s.play(0, "artur", "tired", { loop: true });
  s.cam(0, { x: 700, y: 560, zoom: 1.6, duration: 0 });
  s.cam(0.05, { zoom: 2.1, y: 520, duration: 1.9, ease: "sineInOut" });
  s.lighting = { ambient: { color: "#0d1030", opacity: 0.35 }, lights: [{ id: "lamp", type: "point", x: 560, y: 300, radius: 800, intensity: 0.8, color: "#ffd98f", glow: 0.15 }], vignette: { color: "#05040c", opacity: 0.6 } };
  s.sfx("heart", 0, { dur: 2.0, gain: 0.6 }).sfx("wind", 0, { dur: 2.0, gain: 0.4 });
  return s;
}

// ---------------------------------------------------------------------------------------------
// 6. The mother does not know him either.
// ---------------------------------------------------------------------------------------------
export function motherScene() {
  const L = 15.3;
  const s = new Shot("s6-mother", L, "#120c18");
  s.layers = houseFront();
  const [dx] = DOOR;
  const kid = [F.arturKid, F.mae];
  s.prop("photo", photo(kid, 150, 110, "#6b4a32", "#f6e6c8", "pk"), PHOTO[0], PHOTO[1], { z: -4.6 });
  s.prop("photoB", photoWithout(kid, 0, 150, 110, "#6b4a32", "#f6e6c8", "pkb"), PHOTO[0], PHOTO[1], { z: -4.5, opacity: 0 });
  s.prop("door", door(), dx, GROUND, { z: -2.5 });
  s.actor("mae", "mae", dx + 165, GROUND - 10, { z: -4 });
  s.actor("artur", "artur", 120, GROUND + 30, { z: 1 });
  s.idle("mae").view(0, "mae", "half", 0).emo(0, "mae", "neutral", 0).a({ at: 0, actor: "mae", action: "face", direction: "left" });
  s.idle("artur").view(0, "artur", "half", 0).emo(0, "artur", "sad", 0);
  // he walks up to the door and knocks
  s.walk(0.3, "artur", dx - 150, 0.9);
  s.a({ at: 4.3, actor: "artur", action: "reach", chain: "handF", target: [dx + 20, GROUND - 400], duration: 0.15 });
  s.a({ at: 5.0, actor: "artur", action: "reach", chain: "handF", target: null, duration: 0.3 });
  s.track("props.door.scale", [[0, [1, 1], "hold"], [5.1, [1, 1]], [5.55, [0.18, 1], "sineOut"], [12.9, [0.18, 1], "hold"], [13.0, [0.18, 1]], [13.3, [1, 1], "easeIn"]]);
  s.emo(5.5, "mae", "nervous", 0.3);
  s.track("camera.x", keys([[0, 380], [3.9, dx - 40], [5.3, dx - 10]]));
  s.track("camera.y", keys([[0, 640], [5.3, 600]]));
  s.track("camera.zoom", keys([[0, 1.0], [5.3, 1.15]]));
  // M1 over his shoulder, A2 on him, M2 on her
  s.view(5.75, "artur", "q158", 0);
  cut(s, 5.75, dx + 60, 520, 1.9);
  s.view(8.8, "artur", "half", 0);
  cut(s, 8.8, dx - 150, 470, 2.4);
  s.fxFace(9.4, "artur", "teary", 0.4);
  cut(s, 10.9, dx + 150, 500, 2.4);
  s.emo(11.15, "mae", "scared", 0.15);
  s.a({ at: 11.5, actor: "mae", action: "set", channel: "x", value: dx + 200, duration: 0.5 });
  // silence: the photo in the hall behind her, the boy in it fades; the door closes
  cut(s, 12.5, PHOTO[0], PHOTO[1] + 10, 4.2);
  s.track("props.photoB.opacity", [[0, 0, "hold"], [12.75, 0], [13.25, 1]]);
  s.track("props.photo.opacity", [[0, 1, "hold"], [12.75, 1], [13.25, 0]]);
  forget(s, 12.7, PHOTO[0] - 30, PHOTO[1], 0.4);
  cut(s, 13.95, dx - 60, 560, 1.4);
  s.track("props.door.scale", [[0, [1, 1], "hold"], [5.1, [1, 1]], [5.55, [0.18, 1], "sineOut"], [14.1, [0.18, 1]], [14.45, [1, 1], "easeIn"]]);
  s.view(13.95, "artur", "q158", 0);
  s.cam(14.0, { zoom: 1.25, duration: 1.3 });
  s.lighting = { ambient: { color: "#2a1a3a", opacity: 0.25 }, lights: [{ id: "hall", type: "point", x: dx + 120, y: 650, radius: 700, intensity: 0.8, color: "#ffcf8a", glow: 0.25 }], vignette: { color: "#0a0612", opacity: 0.45 } };
  s.say("N8", 0.3, undefined, "Artur caminha até a porta de casa");
  s.say("M1", 5.85, "mae", "desconfiada, mão na porta, por cima do ombro de Artur");
  s.say("A2", 9.0, "artur", "olhos marejados, voz quebrada");
  s.say("M2", 11.0, "mae", "assustada, recua para dentro");
  s.sfx("steps", 0.3, { dur: 3.4, gain: 0.35 });
  s.sfx("knock", 4.3, { gain: 1.0 });
  s.sfx("door", 4.95, { gain: 0.7 });
  s.sfx("room", 5.2, { dur: 9.0, gain: 0.5 });
  s.sfx("door", 13.85, { gain: 0.9 });
  s.sfx("heart", 12.4, { dur: 3.4, gain: 0.45 });
  return s;
}
