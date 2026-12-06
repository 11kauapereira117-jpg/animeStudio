/** Scenes 7–10: Davi, the night city, the frozen city, the end. */
import { FROZEN } from "./scenes1";
import { F, forget } from "./scenes2";
import { Shot } from "./stage";
import { GROUND, VIOLET, W, H, avenue, bus, car, cityFromAbove, clockFace, crowdTile, daviRoom, downtown, frozenDrops, hand, phone, photo, rain, rect } from "./world";

const keys = (pts: [number, number][], ease = "sineInOut") => pts.map(([t, v]) => [t, v, ease]);
const cut = (s: Shot, at: number, x: number, y: number, zoom: number) => s.cam(at, { x, y, zoom, duration: 0 });
const ROOM_LIGHT = { ambient: { color: "#1c2240", opacity: 0.25 }, lights: [{ id: "lamp", type: "point" as const, x: 300, y: 500, radius: 1000, intensity: 0.8, color: "#ffe0a8", glow: 0.15 }], vignette: { color: "#080a18", opacity: 0.45 } };

// ---------------------------------------------------------------------------------------------
// 7. Davi still remembers him: the plea, the promise, the hug.
// ---------------------------------------------------------------------------------------------
export function daviScene() {
  const L = 13.2;
  const s = new Shot("s7-davi", L, "#101424");
  s.layers = daviRoom();
  s.prop("ph", photo([F.arturKid, F.davi], 150, 110, "#3a5a6a", "#f6e6c8", "dvp"), 520, 420, { z: -8.5 });
  s.actor("artur", "artur", 120, GROUND + 20, { z: 2 });
  s.actor("davi", "davi", 860, GROUND + 30, { z: 3, flip: true });
  s.idle("artur").view(0, "artur", "half", 0).emo(0, "artur", "sad", 0);
  s.idle("davi").view(0, "davi", "half", 0).emo(0, "davi", "neutral", 0);
  s.walk(0.2, "artur", 470, 0.9);
  s.look(1.2, "davi", "artur").emo(1.4, "davi", "happy", 0.2);
  s.walk(2.0, "davi", 600, 0.9, "run");
  // the first hug: Davi runs into his waist, Artur's hand on his head
  const hugDavi = (at: number) => {
    s.a({ at, actor: "davi", action: "reach", chain: "handF", target: [445, GROUND - 330], duration: 0.3 });
    s.a({ at, actor: "davi", action: "reach", chain: "handB", target: [440, GROUND - 300], duration: 0.3 });
  };
  hugDavi(2.75);
  s.a({ at: 2.9, actor: "artur", action: "reach", chain: "handF", target: { actor: "davi", anchor: "head" }, duration: 0.4 });
  s.emo(2.9, "artur", "happy", 0.4);
  s.track("camera.x", keys([[0, 420], [2.8, 540], [4.7, 540]]));
  s.track("camera.y", keys([[0, 620], [4.7, 600]]));
  s.track("camera.zoom", keys([[0, 1.05], [4.7, 1.3]]));
  // D1: Davi looks up at him, worried
  s.look(4.6, "davi", [470, GROUND - 520]).emo(4.7, "davi", "sad", 0.3).fxFace(5.6, "davi", "teary", 0.5);
  cut(s, 4.75, 600, 560, 2.6);
  s.cam(4.8, { zoom: 2.8, duration: 2.8 });
  // A3: on Artur, looking down at him — the promise
  s.look(4.6, "artur", "davi").emo(7.6, "artur", "determined", 0.3).fxFace(7.6, "artur", null, 0.3);
  cut(s, 7.75, 470, 470, 2.6);
  // the real hug: both arms round each other; slow push on the two of them
  s.a({ at: 9.7, actor: "artur", action: "reach", chain: "handF", target: [640, GROUND - 330], duration: 0.5 });
  s.a({ at: 9.7, actor: "artur", action: "reach", chain: "handB", target: [630, GROUND - 400], duration: 0.5 });
  s.emo(9.8, "artur", "teary", 0.4).emo(9.8, "davi", "happy", 0.4).look(9.8, "davi", null).look(9.8, "artur", null);
  cut(s, 9.75, 530, 560, 1.7);
  s.cam(9.8, { zoom: 2.0, duration: 3.4 });
  s.lighting = ROOM_LIGHT;
  s.capY = 1170;
  s.say("N9", 0.3, undefined, "Artur entra no quarto; Davi corre e o abraça");
  s.say("D1", 4.85, "davi", "preocupado, olha para cima, olhos marejados");
  s.say("A3", 7.9, "artur", "olha para baixo, firme e carinhoso");
  s.sfx("room", 0, { dur: L, gain: 0.5 });
  s.sfx("steps", 0.2, { dur: 1.6, gain: 0.3 }).sfx("fabric", 2.75).sfx("fabric", 9.7, { gain: 1.2 });
  return s;
}

// ---------------------------------------------------------------------------------------------
// 8. The city wants miracles. Sadness turns to rage; the violet wave freezes everything.
// ---------------------------------------------------------------------------------------------
export function cityScene() {
  const L = 10.6;
  const s = new Shot("s8-city", L, "#05060f");
  s.layers = [
    ...downtown(),
    { id: "crowdBack", art: crowdTile(3, 1400, 1010, 1.2, ["#141224", "#1b1830", "#221d38"]), tile: { x: 1400 }, z: -1, parallax: 0.95 },
    { id: "crowdFront", art: crowdTile(11, 1600, 1500, 2.4, ["#07060d", "#0c0a16"]), tile: { x: 1600 }, z: 25, parallax: 1.35 },
  ];
  s.actor("artur", "artur", 200, GROUND + 30, { z: 3 });
  s.idle("artur").view(0, "artur", "half", 0).emo(0, "artur", "sad", 0).look(0, "artur", [900, 250]);
  s.walk(0.2, "artur", 980, 0.7);
  s.track("camera.x", keys([[0, 320], [5.9, 1000]], "linear"));
  s.track("camera.y", keys([[0, 560], [5.9, 600]]));
  s.track("camera.zoom", keys([[0, 1.05], [5.9, 1.2]]));
  // rage: close on him; the violet aura climbs, his hand goes up — "parado!"
  s.view(6.0, "artur", "front", 0).look(6.0, "artur", null);
  cut(s, 6.0, 990, 480, 2.6);
  s.emo(6.1, "artur", "sad", 0).emo(7.2, "artur", "annoyed", 0.6).emo(8.4, "artur", "angry", 0.3);
  s.cam(6.1, { zoom: 3.0, duration: 3.3, ease: "sineIn" });
  s.a({ at: 7.6, action: "fx", type: "aura", actor: "artur", fill: VIOLET, scale: 0.8, duration: 3.0 });
  s.a({ at: 8.8, actor: "artur", action: "reach", chain: "handF", target: [990, GROUND - 640], duration: 0.4 });
  s.a({ at: 9.6, action: "fx", type: "shockwave", actor: "artur", anchor: "hand", color: VIOLET, scale: 3.0, duration: 1.0 });
  s.flash(9.6, "#e8dcff", 0.1 + 0.1);
  s.a({ at: 9.6, action: "camera", punch: 0.15 }).a({ at: 9.6, action: "shake", duration: 0.6, amount: 10 });
  s.cam(9.7, { zoom: 1.4, y: 520, duration: 0.8, ease: "easeOut" });
  s.lighting = { ambient: { color: "#0a0820", opacity: 0.35 }, lights: [{ id: "boards", type: "point", x: 900, y: 300, radius: 1200, intensity: 0.7, color: "#ff4f8b", glow: 0.2, flicker: { amount: 0.25, speed: 3 } }, { id: "power", type: "point", x: 990, y: 600, radius: 900, intensity: 0, color: VIOLET, glow: 0.5 }], vignette: { color: "#05040c", opacity: 0.55 } };
  s.light(7.6, "lights.power.intensity", 1.0, 2.0);
  s.capY = 1160;
  s.say("N10", 0.3, undefined, "Artur atravessa a multidão sob telões que pedem milagres");
  s.say("A4", 6.15, "artur", "a tristeza vira raiva; aura violeta; ergue a mão");
  s.sfx("crowd", 0, { dur: 6.2, gain: 0.7, fade: 0.6 }).sfx("city", 0, { dur: 6.0, gain: 0.3 });
  s.sfx("heart", 6.0, { dur: 3.6, gain: 0.6 }).sfx("power_rise", 8.7, { gain: 0.8 });
  return s;
}

export function waveScene() {
  const L = 6.4;
  const s = new Shot("s8-wave", L, "#0a0a14");
  s.layers = cityFromAbove();
  s.prop("core", `<circle r="26" fill="#ffffff"/><circle r="60" fill="${VIOLET}" fill-opacity="0.6"/>`, 380, 700, { z: 2, filter: { glow: { radius: 30, color: VIOLET, strength: 0.9 } } });
  s.prop("ring", `<circle r="100" fill="${VIOLET}" fill-opacity="0.18" stroke="#d8c8ff" stroke-width="10"/>`, 380, 700, { z: 3, scale: 0.1, filter: { glow: { radius: 24, color: VIOLET, strength: 0.8 } } });
  s.track("props.ring.scale", [[0, 0.1], [0.3, 0.1], [4.0, 24, "sineOut"]]);
  s.track("props.ring.opacity", [[0, 1], [3.0, 1], [4.2, 0]]);
  s.lighting = { ...FROZEN, grade: { ...FROZEN.grade, opacity: 0 }, vignette: { ...FROZEN.vignette, opacity: 0.3 } };
  s.light(0.5, "lighting.grade.opacity", 0.5, 3.0).light(0.5, "lighting.vignette.opacity", 0.6, 3.0);
  s.track("camera.zoom", keys([[0, 1.3], [L, 0.75]]));
  s.track("camera.x", keys([[0, 420], [L, 460]]));
  s.track("camera.y", keys([[0, 720], [L, 760]]));
  s.track("camera.rotation", keys([[0, -4], [L, 6]]));
  s.capY = 1160;
  s.say("N11", 0.25, undefined, "plano aéreo: a onda violeta cobre a cidade");
  s.sfx("wave", 0.3, { gain: 0.75 }).sfx("frozen_amb", 3.0, { dur: L - 3, gain: 0.4 });
  return s;
}

// ---------------------------------------------------------------------------------------------
// 9. The frozen city: a car in the air, rain hanging, a dog in mid-leap, people, a stopped clock.
// ---------------------------------------------------------------------------------------------
export function frozenCity() {
  const L = 7.0;
  const s = new Shot("s9-frozen", L, "#05060f");
  s.layers = [
    ...avenue(true),
    { id: "s9-drops", art: frozenDrops(17, 420, [-200, -200, 3400, 1300], 7), z: 15, parallax: 1 },
    { id: "s9-dropsNear", art: frozenDrops(33, 70, [-200, -300, 3800, 1400], 15), z: 30, parallax: 1.3 },
  ];
  // shot A: a car stopped in mid-air over the crossing, the bus braking under it
  s.prop("bus", bus("#3f8f8a"), 900, 1080, { z: 1, rotation: 1.5 });
  s.prop("car", car("#c84a3a", 440), 600, 560, { z: 4, rotation: -16 });
  // shot B: a dog frozen mid-leap over a puddle, a phone hanging under a dropped hand
  s.actor("cao", "cao", 1500, GROUND - 120, { z: 5, scale: 1.1 });
  s.freeze("cao", "gallop");
  s.a({ at: 0, actor: "cao", action: "set", channel: "rotation", value: -10 });
  s.prop("puddle", `<ellipse rx="160" ry="22" fill="#5a6aa0" fill-opacity="0.7"/>`, 1520, GROUND + 40, { z: 0.5 });
  s.actor("mulher", "mulher", 1800, GROUND + 10, { z: 3 });
  s.freeze("mulher", "scared").view(0, "mulher", "half", 0).emo(0, "mulher", "scared", 0);
  s.prop("phone", phone(), 1870, 720, { z: 6, rotation: -24, scale: 1.2 });
  // shot C: people stopped in the street, the station clock stopped
  s.actor("pedestre", "pedestre", 2300, GROUND, { z: 3, flip: true });
  s.freeze("pedestre", "walk").view(0, "pedestre", "profile", 0).emo(0, "pedestre", "neutral", 0);
  s.actor("rapaz", "rapaz", 2520, GROUND + 20, { z: 4 });
  s.freeze("rapaz", "run").view(0, "rapaz", "profile", 0).emo(0, "rapaz", "surprised", 0);
  s.actor("senhora", "senhora", 2700, GROUND - 10, { z: 2, flip: true });
  s.freeze("senhora", "scared").view(0, "senhora", "half", 0).emo(0, "senhora", "scared", 0);
  s.prop("post", rect(-12, -560, 24, 560, "#2a2a38", `stroke="#1d1a26" stroke-width="4"`), 2420, GROUND - 10, { z: 1 });
  s.prop("clock", clockFace(80, "#f5efe2", "#2a2a38", VIOLET), 2420, GROUND - 640, { z: 1.1 });
  s.prop("hh", hand(40, 9), 2420, GROUND - 640, { z: 1.2, rotation: 300 });
  s.prop("mh", hand(64, 5), 2420, GROUND - 640, { z: 1.3, rotation: 72 });
  // camera: three still framings with slow drifts (nothing moves but the lens)
  s.cam(0, { x: 640, y: 720, zoom: 1.0, duration: 0 });
  s.cam(0.05, { x: 600, y: 700, zoom: 1.12, duration: 1.95 });
  cut(s, 2.0, 1620, 760, 1.25);
  s.cam(2.05, { x: 1700, zoom: 1.4, duration: 1.85 });
  cut(s, 3.9, 2480, 640, 1.0);
  s.cam(3.95, { x: 2440, y: 440, zoom: 2.0, duration: 3.05 });
  s.lighting = { ...FROZEN, ambient: { color: "#0a0c24", opacity: 0.3 } };
  s.capY = 1170;
  s.say("N12", 0.3, undefined, "planos da cidade congelada: carro no ar, chuva parada, cachorro no ar, relógio parado");
  s.sfx("frozen_amb", 0, { dur: L, gain: 0.45, fade: 0.4 }).sfx("heart", 3.9, { dur: 3.6, gain: 0.35 });
  return s;
}

// ---------------------------------------------------------------------------------------------
// 10. Time resumes; he runs home. "Quem é você?" The villain is born.
// ---------------------------------------------------------------------------------------------
export function resumeScene() {
  const L = 4.0;
  const s = new Shot("s10-run", L, "#05060f");
  s.layers = [...avenue(true), ...rain("s10", true)];
  for (const l of ["s10-rainFar", "s10-rainNear"]) s.a({ at: 0, action: "scroll", layer: l, speed: 0, duration: 0 }).a({ at: 0.35, action: "scroll", layer: l, speed: l.endsWith("Far") ? [-120, 1300] : [-200, 2100], duration: 0.4 });
  s.prop("car", car("#c84a3a", 440), 600, 560, { z: 4, rotation: -16 });
  s.track("props.car.y", [[0, 560, "hold"], [0.35, 560, "easeIn"], [0.85, GROUND + 70]]);
  s.track("props.car.rotation", [[0, -16, "hold"], [0.35, -16], [0.85, 0, "bounceOut"]]);
  s.a({ at: 0.85, action: "shake", duration: 0.3, amount: 9 });
  s.actor("artur", "artur", 300, GROUND + 40, { z: 6 });
  s.idle("artur").view(0, "artur", "half", 0).emo(0, "artur", "scared", 0);
  s.walk(0.6, "artur", 3400, 1.0, "run");
  s.cam(0, { x: 560, y: 680, zoom: 1.0, duration: 0 });
  s.cam(0.9, { follow: "artur", offset: [120, -320], lag: 0.25 });
  s.lighting = { ...FROZEN, ambient: { color: "#0a0c24", opacity: 0.3 } };
  s.light(0.3, "lighting.grade.opacity", 0, 0.4).light(0.3, "lighting.vignette.opacity", 0.45, 0.4);
  s.capY = 1170;
  s.say("N13", 0.35, undefined, "o tempo volta; Artur corre na chuva");
  s.sfx("resume", 0.35, { gain: 0.9 }).sfx("city", 0.4, { dur: L - 0.4, gain: 0.7, fade: 0.2 }).sfx("bus_brake", 0.5, { gain: 0.6 });
  s.sfx("thud", 0.85, { gain: 0.8 }).sfx("steps_run", 0.6, { dur: 3.4, gain: 0.45 });
  return s;
}

export const CLOCKS: [number, number, number][] = [[260, 300, 54], [420, 180, 40], [660, 250, 48]];
export function endScene() {
  const L = 19.8, STOP = 17.25, BLACK = 18.35;
  const s = new Shot("s10-end", L, "#000000");
  s.layers = daviRoom();
  // the clocks behind Artur: they run until the very end, then stop with a violet flash
  CLOCKS.forEach(([x, y, r], i) => {
    s.prop(`ck${i}`, clockFace(r, "#f5efe2", "#3b2f2a"), x, y, { z: -7 });
    s.prop(`ckg${i}`, `<circle r="${r * 1.7}" fill="${VIOLET}" fill-opacity="0.55"/>`, x, y, { z: -7.1, opacity: 0, blend: "screen", filter: { blur: 18 } });
    s.prop(`ckh${i}`, hand(r * 0.55, r * 0.11), x, y, { z: -6.9, rotation: 40 + i * 90 });
    s.prop(`ckm${i}`, hand(r * 0.8, r * 0.07), x, y, { z: -6.8 });
    s.track(`props.ckm${i}.rotation`, [[0, i * 70, "linear"], [STOP, i * 70 + STOP * 6, "hold"], [L, i * 70 + STOP * 6]]);
    s.track(`props.ckg${i}.opacity`, [[0, 0, "hold"], [STOP, 1], [STOP + 0.8, 0.5]]);
  });
  s.actor("artur", "artur", 110, GROUND + 20, { z: 2 });
  s.actor("davi", "davi", 860, GROUND + 30, { z: 3 });
  s.idle("artur").view(0, "artur", "half", 0).emo(0, "artur", "scared", 0);
  s.idle("davi").view(0, "davi", "back", 0).emo(0, "davi", "neutral", 0);
  s.walk(0.1, "artur", 480, 1.0, "run");
  // A5: hope against hope
  s.emo(0.9, "artur", "teary", 0.3);
  cut(s, 0.75, 560, 600, 1.35);
  s.cam(0.8, { x: 620, zoom: 1.5, duration: 2.3 });
  // Davi turns round slowly and looks at him; "Quem é você?" — the silence
  s.view(2.9, "davi", "q112", 0.25).view(3.3, "davi", "half", 0.3).a({ at: 2.9, actor: "davi", action: "face", direction: "left" });
  s.look(3.4, "davi", "artur").emo(3.6, "davi", "nervous", 0.4);
  cut(s, 3.8, 820, 560, 2.6);
  s.emo(4.3, "davi", "scared", 0.2);
  s.a({ at: 4.9, actor: "davi", action: "set", channel: "x", value: 930, duration: 0.6 });
  // his face: disbelief → grief → cold
  s.look(3.6, "artur", "davi");
  cut(s, 5.6, 480, 470, 2.6);
  s.emo(5.65, "artur", "surprised", 0.15).emo(6.6, "artur", "crying", 0.6).emo(7.6, "artur", "blank", 0.7).fxFace(7.6, "artur", null, 0.5);
  s.cam(5.7, { zoom: 3.1, duration: 2.4, ease: "sineInOut" });
  forget(s, 4.55, 860, 470, 0.7);
  // N14 over him turning away from the boy; the clocks behind him
  s.view(8.2, "artur", "front", 0).look(8.2, "artur", null).emo(8.2, "artur", "annoyed", 0);
  cut(s, 8.2, 420, 520, 1.25);
  s.cam(8.25, { x: 360, y: 420, zoom: 1.6, duration: 5.6, ease: "sineInOut" });
  s.a({ at: 8.2, actor: "davi", action: "set", channel: "opacity", value: 0, duration: 0 });
  // A6: the face, cold; violet in the eyes; the clocks stop; black
  cut(s, 14.15, 350, 470, 2.7);
  s.cam(14.2, { zoom: 3.3, duration: 3.0, ease: "sineIn" });
  s.a({ at: 13.9, actor: "artur", action: "set", channel: "x", value: 350, duration: 0 });
  s.a({ at: 14.2, action: "fx", type: "aura", actor: "artur", fill: VIOLET, scale: 0.7, duration: 4.2 });
  s.flash(STOP, "#e8dcff", 0.08 + 0.1);
  s.lighting = { ...ROOM_LIGHT, lights: [...ROOM_LIGHT.lights, { id: "violet", type: "point", x: 350, y: 450, radius: 900, intensity: 0, color: VIOLET, glow: 0.4 }], grade: { color: "#1a0828", opacity: 0, blend: "normal" } };
  s.light(8.2, "lighting.grade.opacity", 0.45, 6.0).light(14.2, "lights.violet.intensity", 1.0, 3.0);
  s.light(BLACK, "lights.lamp.intensity", 0, 0).light(BLACK, "lights.violet.intensity", 0, 0).light(BLACK, "lighting.vignette.opacity", 0, 0);
  s.a({ at: BLACK, action: "transition", type: "fade", mode: "out", duration: L - BLACK + 0.05, color: "#000000" });
  s.prop("black", rect(-100, -100, W + 200, H + 200, "#000000"), 0, 0, { parallax: 0, z: 150, opacity: 0 });
  s.track("props.black.opacity", [[0, 0, "hold"], [BLACK, 1, "hold"]]);
  s.prop("fim", `<text text-anchor="middle" font-family="DejaVu Sans, Arial" font-weight="bold" font-size="40" fill="#cfc4ff" letter-spacing="8">FIM</text>`, W / 2, H / 2, { parallax: 0, z: 160, opacity: 0 });
  s.track("props.fim.opacity", [[0, 0, "hold"], [BLACK + 0.6, 0], [BLACK + 1.2, 1], [L - 0.4, 1], [L, 0]]);
  s.lighting.ambient = ROOM_LIGHT.ambient;
  s.capY = 1170;
  s.say("A5", 0.9, "artur", "esperança quebrada, olhos marejados");
  s.say("D2", 4.0, "davi", "assustado, recua: não o reconhece");
  s.say("N14", 8.3, undefined, "Artur se vira; o rosto esfria; relógios atrás dele");
  s.say("A6", 14.35, "artur", "frio, olhar violeta, voz baixa");
  s.sfx("room", 0, { dur: 4.0, gain: 0.4 }).sfx("steps_run", 0.1, { dur: 0.8, gain: 0.5 });
  s.sfx("impact_emo", 5.1, { gain: 1.0 });
  s.music("silence", 4.0).music("dark", 8.1);
  s.sfx("tick", 9.0, { gain: 0.25 }).sfx("tick", 10.0, { gain: 0.25 }).sfx("tick", 11.0, { gain: 0.25 }).sfx("tick", 12.0, { gain: 0.25 }).sfx("tick", 13.0, { gain: 0.3 }).sfx("tick", 14.0, { gain: 0.3 });
  s.sfx("tick", 15.0, { gain: 0.35 }).sfx("tick", 16.0, { gain: 0.4 }).sfx("tick", 17.0, { gain: 0.45 });
  s.sfx("clock_stop", STOP - 1.0, { gain: 0.9 }).sfx("timestop", STOP, { gain: 0.8 });
  return s;
}
