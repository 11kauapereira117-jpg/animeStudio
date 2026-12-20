/**
 * EP04 sets in style D (same ink, line, cel light, floor line y = 1600):
 *
 *   bakery(o)    a neighbourhood bakery: tiled wall, bread shelves, "PADARIA" sign, price board;
 *                `vitrine` puts the glass display counter (cakes and sweets inside) in the FOREGROUND
 *   pizzeria(o)  Douglas's brand-new pizzeria: brick oven with fire, menu, checked floor, pizza sign
 *   cinema(o)    a cinema hall: red curtains, the big screen (label = the film on it), a stage in
 *                front of it; `seats` puts two rows of red seats with the audience's heads in the FOREGROUND
 *   fantasy(o)   the epic daydream: sunset sky, mountains, a castle, golden light rays (an exterior)
 */
import { tone } from "./sets";
import type { Panorama } from "./setD";
import { INK, perspectiveFloor, screenLayer, type InteriorOpts } from "./interiors";

const LW = 3.4;
const s = (fill: string, w = LW) => `fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const T = (x: number, y: number, size: number, fill: string, text: string, w = 900, anchor = "middle") =>
  `<text x="${x}" y="${y}" font-family="Inter, DejaVu Sans, sans-serif" font-weight="${w}" font-size="${size}" text-anchor="${anchor}" fill="${fill}">${text}</text>`;
const base = (o: InteriorOpts) => ({ floor: 1600, wallBase: 1180, vx: 540, x0: -700, x1: 1800, ...o }) as Required<InteriorOpts>;
const wallFill = (O: Required<InteriorOpts>, c: string) => `<rect x="${O.x0 - 400}" y="-700" width="${O.x1 - O.x0 + 800}" height="${O.wallBase + 700}" fill="${c}"/>`;
const layers = (bg: string, wall: string, ground: string, front: string, warm = "#fff2c8", vig = 0.3): Panorama => ({
  background: bg,
  layers: [
    { id: "wall", z: -4, parallax: 0.85, art: wall },
    { id: "ground", z: -2, parallax: 1, art: ground },
    ...(front ? [{ id: "front", z: 8, parallax: 1, art: front }] : []),
    { id: "screen", z: 9, parallax: 0, art: screenLayer(warm, vig) },
  ],
});
const roll = (x: number, y: number, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-40 0 Q-42 -24 -12 -28 Q22 -32 40 -14 Q48 2 26 10 Q-8 16 -34 10 Q-44 6 -40 0 Z" ${s("#e0a050", 2.4)}/><path d="M-16 -22 q8 10 2 20 M10 -24 q8 10 2 20" stroke="#f6d38a" stroke-width="4" fill="none"/></g>`;

// ---------------------------------------------------------------------------------------------- bakery
export interface BakeryOpts extends InteriorOpts {
  /** The glass display counter in the foreground (people stand behind it or lean on its top). */
  vitrine?: { x: number; w: number };
}
export function bakery(o: BakeryOpts = {}): Panorama {
  const O = base(o), WB = O.wallBase;
  let wall = wallFill(O, "#f6ead2");
  for (let y = WB - 520; y < WB; y += 60) for (let x = O.x0 - 400 + ((y / 60) % 2) * 30; x < O.x1 + 400; x += 60) wall += `<rect x="${x}" y="${y}" width="56" height="56" fill="${(x + y) % 120 ? "#ffffff" : "#e3eef6"}" stroke="#d9cfc0" stroke-width="2"/>`;
  wall += `<rect x="${O.x0 - 400}" y="-700" width="${O.x1 - O.x0 + 800}" height="840" fill="#c8643a"/><rect x="${O.x0 - 400}" y="130" width="${O.x1 - O.x0 + 800}" height="26" fill="${tone("#c8643a", 0.7)}"/>`;
  wall += T(540, 100, 120, "#fff2c8", "PADARIA PÃO DOURADO");
  // bread shelves behind the counter
  for (const y of [300, 470, 640]) {
    wall += `<rect x="-200" y="${y}" width="1480" height="24" ${s("#a87a50")}/>`;
    for (let x = -170; x < 1260; x += 92) wall += roll(x + 40, y - 4, 1);
  }
  wall += `<rect x="-600" y="220" width="300" height="420" rx="10" ${s("#3a2a24", 6)}/>` + T(-450, 300, 44, "#f2e27a", "HOJE") + T(-450, 380, 34, "#f4f1ea", "Pão francês", 700) + T(-450, 440, 46, "#f4f1ea", "R$ 0,75") + T(-450, 530, 34, "#f4f1ea", "Sonho  R$ 6", 700);
  wall += `<rect x="1400" y="200" width="320" height="520" rx="10" ${s("#f4f1ea", 6)}/><rect x="1420" y="220" width="280" height="480" fill="#cfe8f5"/><path d="M1560 220 V700" stroke="#f4f1ea" stroke-width="10"/>`;
  const ground = perspectiveFloor(O, "checks", "#f4f1ea", "#c9b08a");
  let front = "";
  if (o.vitrine) {
    const { x, w } = o.vitrine, top = O.floor - 330, bot = O.floor + 120;
    front += `<rect x="${x - w / 2}" y="${top + 180}" width="${w}" height="${bot - top - 180}" ${s("#c8643a")}/><rect x="${x - w / 2}" y="${bot - 40}" width="${w}" height="40" fill="${tone("#c8643a", 0.7)}"/>`;
    // glass box with sweets inside
    front += `<rect x="${x - w / 2 + 10}" y="${top}" width="${w - 20}" height="190" fill="#dff1fb" fill-opacity="0.35" stroke="#9cc9df" stroke-width="6"/>`;
    for (let i = 0, cx = x - w / 2 + 70; cx < x + w / 2 - 50; cx += 120, i++) {
      const c = ["#f28fb0", "#f2c94c", "#8a5a3c", "#f4f1ea"][i % 4]!;
      front += `<ellipse cx="${cx}" cy="${top + 160}" rx="46" ry="12" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/><path d="M${cx - 36} ${top + 156} v-40 q36 -22 72 0 v40 Z" ${s(c, 2.6)}/><circle cx="${cx}" cy="${top + 108}" r="8" fill="#d8332a"/>`;
    }
    front += `<path d="M${x - w / 2 + 40} ${top + 170} L${x - w / 2 + 120} ${top + 20}" stroke="#ffffff" stroke-width="12" opacity="0.6" stroke-linecap="round"/>`;
    front += `<rect x="${x - w / 2 - 10}" y="${top - 14}" width="${w + 20}" height="20" rx="6" fill="#e9f6fc" stroke="#9cc9df" stroke-width="5"/>`;
  }
  return layers("#f6ead2", wall, ground, front, "#fff2c8", 0.28);
}

// ---------------------------------------------------------------------------------------------- pizzeria
export function pizzeria(o: InteriorOpts = {}): Panorama {
  const O = base(o), WB = O.wallBase;
  let wall = wallFill(O, "#b8553a");
  for (let y = -700, r = 0; y < WB; y += 56, r++) for (let x = O.x0 - 400 + (r % 2) * 60; x < O.x1 + 400; x += 120)
    wall += `<rect x="${x}" y="${y}" width="112" height="48" rx="4" fill="${tone("#b8553a", 0.9 + ((x * 7 + y) % 13) / 100)}"/>`;
  // brick oven with fire
  wall += `<path d="M180 ${WB} V420 Q540 60 900 420 V${WB} Z" ${s("#8a3a2a", 6)}/><path d="M360 ${WB - 120} V700 Q540 520 720 700 V${WB - 120} Z" fill="#23161a"/>`;
  wall += `<path d="M400 ${WB - 130} Q440 820 500 ${WB - 300} Q540 760 590 ${WB - 290} Q640 820 680 ${WB - 130} Z" fill="#ff9a3a" stroke="#e8463a" stroke-width="5"/><path d="M470 ${WB - 140} Q520 940 560 ${WB - 230} Q600 980 620 ${WB - 140} Z" fill="#fff2a8"/>`;
  wall += `<rect x="140" y="${WB - 120}" width="800" height="120" ${s("#6e3a2a")}/>`;
  wall += `<rect x="260" y="-180" width="560" height="200" rx="20" ${s("#2f8a5a", 6)}/>` + T(540, -50, 92, "#ffffff", "PIZZARIA") + T(540, 70, 64, "#f2c94c", "DO DOUGLAS");
  wall += `<rect x="-600" y="100" width="400" height="460" rx="10" ${s("#2a2f2e", 6)}/>` + T(-400, 180, 46, "#f2e27a", "CARDÁPIO") + ["Muçarela", "Calabresa", "Infinita ∞"].map((l, i) => T(-400, 270 + i * 80, 40, "#f4f1ea", l, 700)).join("");
  for (const x of [1200, 1560]) wall += `<circle cx="${x}" cy="300" r="120" ${s("#f6c544", 5)}/><path d="M${x - 120} 300 H${x + 120} M${x} 180 V420" stroke="#c9822f" stroke-width="4"/><circle cx="${x - 40}" cy="260" r="16" fill="#d8432a"/><circle cx="${x + 50}" cy="340" r="16" fill="#d8432a"/>`;
  const ground = perspectiveFloor(O, "checks", "#f4f1ea", "#d8432a");
  return layers("#b8553a", wall, ground, "", "#ffe2b0", 0.3);
}

// ---------------------------------------------------------------------------------------------- cinema
export interface CinemaOpts extends InteriorOpts {
  /** The film on the big screen ("|" splits lines). Empty = a dark screen. */
  screen?: string;
  /** Two rows of red seats with the audience's heads in the foreground. */
  seats?: boolean;
  /** The house lights: "on" (warm) or "off" (dark, only the screen glows). */
  lights?: "on" | "off";
}
export function cinema(o: CinemaOpts = {}): Panorama {
  const O = base(o), WB = O.wallBase, dark = o.lights === "off";
  let wall = wallFill(O, dark ? "#2a1a24" : "#5a2a3a");
  // the screen
  wall += `<rect x="40" y="-260" width="1000" height="700" rx="8" ${s("#141218", 6)}/><rect x="60" y="-240" width="960" height="660" fill="${o.screen ? "#f4f1ea" : "#2a2f3e"}"/>`;
  if (o.screen) o.screen.split("|").forEach((l, i, a) => (wall += T(540, 90 + i * 130 - (a.length - 1) * 60, i ? 110 : 96, i ? "#c8324a" : "#23212f", l)));
  // curtains
  for (const [x, d] of [[-640, 1], [1720, -1]] as const) {
    wall += `<path d="M${x} -700 H${x + d * 640} Q${x + d * 600} 300 ${x + d * 680} ${WB} H${x} Z" ${s("#b8243c", 5)}/>`;
    for (let i = 1; i < 6; i++) wall += `<path d="M${x + d * i * 110} -700 Q${x + d * (i * 110 - 20)} 300 ${x + d * (i * 115)} ${WB}" stroke="#8a1a2c" stroke-width="10" fill="none"/>`;
  }
  wall += `<path d="M-640 -700 H1720 V-340 Q540 -200 -640 -340 Z" ${s("#c8324a", 5)}/><path d="M-640 -360 Q540 -220 1720 -360" stroke="#e8c25a" stroke-width="14" fill="none"/>`;
  // stage
  wall += `<rect x="-200" y="${WB - 140}" width="1480" height="140" ${s("#6e3a2a")}/><rect x="-200" y="${WB - 150}" width="1480" height="24" fill="#e8c25a"/>`;
  for (const x of [-120, 1200]) wall += `<circle cx="${x}" cy="${WB - 40}" r="20" fill="#fff2a8"/>`;
  const ground = perspectiveFloor(O, "boards", "#8a4a3a", "#6e3a2a");
  let front = "";
  if (o.seats) {
    const heads = ["#24161c", "#3a2a24", "#c8a070", "#6b4430", "#1e1614", "#8a5a3c", "#e8c060"];
    for (const [y, k] of [[O.floor + 120, 1], [O.floor + 300, 1.25]] as const) {
      for (let x = -700, i = 0; x < 1800; x += 170 * k, i++) {
        const sk = ["#f0c3a0", "#8d5a3b", "#e8b28a", "#6b4430"][(i + Math.round(y)) % 4]!;
        front += `<circle cx="${x + 85 * k}" cy="${y - 150 * k}" r="${58 * k}" fill="${heads[(i * 3 + Math.round(y)) % heads.length]}" stroke="${INK}" stroke-width="${LW}"/><path d="M${x + 40 * k} ${y - 120 * k} q${45 * k} ${30 * k} ${90 * k} 0" fill="${sk}"/>`;
        front += `<path d="M${x + 10 * k} ${y} V${y - 110 * k} q0 -26 26 -26 h${98 * k} q26 0 26 26 V${y} Z" ${s("#c8324a")}/>`;
      }
    }
  }
  return layers(dark ? "#1a1018" : "#5a2a3a", wall, ground, front, dark ? "#a8c8ff" : "#ffe2b0", dark ? 0.55 : 0.32);
}

// ---------------------------------------------------------------------------------------------- fantasy
export function fantasy(o: InteriorOpts = {}): Panorama {
  const O = base(o), H = 1180;
  let sky = `<defs><linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3a9a"/><stop offset="0.55" stop-color="#f28a5a"/><stop offset="1" stop-color="#ffd27a"/></linearGradient></defs>`;
  sky += `<rect x="${O.x0 - 400}" y="-700" width="${O.x1 - O.x0 + 800}" height="${H + 700}" fill="url(#fsky)"/><circle cx="540" cy="${H - 180}" r="200" fill="#fff2a8" opacity="0.9"/>`;
  for (let i = 0; i < 9; i++) sky += `<path d="M540 ${H - 180} L${-600 + i * 300} -700 L${-480 + i * 300} -700 Z" fill="#fff6c8" opacity="0.13"/>`;
  sky += `<path d="M${O.x0 - 400} ${H} L-300 500 L100 900 L420 420 L780 880 L1100 480 L1500 900 L1800 560 L${O.x1 + 400} ${H} Z" ${s("#6a4a8a")}/>`;
  sky += `<path d="M1180 ${H - 60} V700 h40 v-40 h30 v40 h40 v-80 l40 -60 l40 60 v80 h40 v-40 h30 v40 h40 V${H - 60} Z" ${s("#3a2a5a")}/><path d="M1320 640 l40 -120 l40 120" ${s("#e8463a")}/>`;
  const ground = perspectiveFloor(O, "checks", "#7ab86a", "#6aa85a");
  return { background: "#5a3a9a", layers: [{ id: "wall", z: -4, parallax: 0.6, art: sky }, { id: "ground", z: -2, parallax: 1, art: ground }, { id: "screen", z: 9, parallax: 0, art: screenLayer("#ffe8a0", 0.35) }] };
}
