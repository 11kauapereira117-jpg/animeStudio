/**
 * EP03 sets in style D (same ink, line, cel light, floor line y = 1600):
 *
 *   classroom(o)  a school classroom: green chalkboard with the day's lesson, alphabet strip, wall
 *                 clock, windows on the right, cubbies and posters (pupils' desks are `desk` objects)
 *   cafe(o)       a café: brick wall, counter with an espresso machine, chalk menu, pendant lamps,
 *                 shelves of cups, a street window; optional small table in the FOREGROUND
 *   office(o)     a glass meeting room: city skyline windows, a big screen ("RESULTADOS" — the
 *                 chart itself is a `chart` object so it can crash), logo, plants; optional long
 *                 table in the FOREGROUND
 *   market(o)     an open-air street market (feira): bunting, striped stall awnings, fruit and
 *                 vegetable piles with price tags, a balloon seller, buildings behind; crates in front
 *   oldRoom(o)    the grandmother's living room, decades ago (flashback): floral wallpaper, a window
 *                 with curtains (`burnt`: one of them scorched, smoking), a sideboard with a radio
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
const skirting = (O: Required<InteriorOpts>, c: string, h = 70) => `<rect x="${O.x0 - 400}" y="${O.wallBase - h}" width="${O.x1 - O.x0 + 800}" height="${h}" ${s(c)}/>`;
const plant = (x: number, y: number, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-50 0 l10 -90 h80 l10 90 Z" ${s("#c8643a")}/>` +
  [-60, -25, 10, 45].map((a, i) => `<path d="M0 -90 q${a} -120 ${a * 1.6} -200 q${-a * 0.2} 90 ${-a * 1.4} 200 Z" ${s(i % 2 ? "#3fa36a" : "#2f8a5a", 2.6)}/>`).join("") + `</g>`;
const windowBox = (x: number, y: number, w: number, h: number, sky: string, inner = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" ${s("#f4f1ea", 6)}/><rect x="${x + 18}" y="${y + 18}" width="${w - 36}" height="${h - 36}" fill="${sky}"/>${inner}` +
  `<path d="M${x + w / 2} ${y + 18} V${y + h - 18} M${x + 18} ${y + h / 2} H${x + w - 18}" stroke="#f4f1ea" stroke-width="12"/><path d="M${x + 40} ${y + 40} l60 0 l-80 ${h * 0.5} l-30 0 Z" fill="#ffffff" opacity="0.35"/>`;
const layers = (bg: string, wall: string, ground: string, front: string, warm = "#fff2c8", vig = 0.3): Panorama => ({
  background: bg,
  layers: [
    { id: "wall", z: -4, parallax: 0.85, art: wall },
    { id: "ground", z: -2, parallax: 1, art: ground },
    ...(front ? [{ id: "front", z: 8, parallax: 1, art: front }] : []),
    { id: "screen", z: 9, parallax: 0, art: screenLayer(warm, vig) },
  ],
});

// ---------------------------------------------------------------------------------------------- classroom
export interface ClassroomOpts extends InteriorOpts {
  /** Chalk text on the board ("|" splits lines). */
  board?: string;
}
export function classroom(o: ClassroomOpts = {}): Panorama {
  const O = base(o), WB = O.wallBase;
  let wall = wallFill(O, "#f1e6c4");
  wall += `<rect x="${O.x0 - 400}" y="${WB - 420}" width="${O.x1 - O.x0 + 800}" height="420" fill="#a9cbb0"/>` + skirting(O, "#6b8a6e");
  // alphabet strip
  const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (let i = 0; i < 26; i++) {
    const x = -560 + i * 92, c = ["#e8665a", "#f2c94c", "#3d8fe0", "#3fa36a", "#a888c8"][i % 5]!;
    wall += `<rect x="${x}" y="-130" width="80" height="86" rx="8" ${s(c, 2.6)}/>` + T(x + 40, -64, 56, "#ffffff", ABC[i]!);
  }
  // chalkboard
  wall += `<rect x="40" y="20" width="1000" height="560" rx="10" ${s("#8a5a3c", 7)}/><rect x="64" y="44" width="952" height="512" fill="#2f5a46"/>`;
  wall += `<path d="M120 90 q200 -20 400 10" stroke="#ffffff" stroke-width="3" opacity="0.18" fill="none"/>`;
  (o.board ?? "DEVER DE CASA|pág. 42 — ex. 1 a 10|7 × 8 = 56").split("|").forEach((l, i) => (wall += T(540, 150 + i * 120, i ? 60 : 76, i ? "#f4f1ea" : "#f2e27a", l, 700)));
  wall += `<path d="M700 470 q60 -40 120 0 q-60 30 -120 0" stroke="#f4f1ea" stroke-width="4" fill="none" opacity="0.7"/>`;
  wall += `<rect x="64" y="560" width="952" height="26" ${s("#a87a50", 3)}/><rect x="200" y="548" width="60" height="16" rx="4" fill="#ffffff"/><rect x="300" y="546" width="70" height="20" rx="5" fill="#e8665a"/>`;
  // clock (left)
  wall += `<circle cx="-220" cy="140" r="88" ${s("#ffffff", 7)}/><path d="M-220 140 V80 M-220 140 l40 22" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`;
  for (let i = 0; i < 12; i++) wall += `<circle cx="${-220 + Math.sin((i / 12) * 6.283) * 68}" cy="${140 - Math.cos((i / 12) * 6.283) * 68}" r="5" fill="${INK}"/>`;
  // posters + cubbies (left)
  wall += `<rect x="-520" y="300" width="230" height="300" rx="8" ${s("#f4f1ea")}/><circle cx="-405" cy="400" r="70" ${s("#3d8fe0", 3)}/><path d="M-450 380 q40 -40 90 0 q-30 50 -90 0" fill="#3fa36a"/>` + T(-405, 560, 34, "#23212f", "O MUNDO");
  wall += `<rect x="-640" y="${WB - 400}" width="520" height="330" ${s("#c9a26a")}/>`;
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) wall += `<rect x="${-620 + c * 125}" y="${WB - 380 + r * 160}" width="110" height="140" ${s("#8a5a3c", 2.6)}/><rect x="${-610 + c * 125}" y="${WB - 330 + r * 160}" width="${50 + ((c * 17 + r * 23) % 40)}" height="90" rx="6" ${s(["#e8665a", "#3d8fe0", "#f2c94c", "#a888c8"][(c + r) % 4]!, 2.4)}/>`;
  // windows (right)
  for (const x of [1180, 1560]) wall += windowBox(x, 60, 320, 520, "#bfe3f5", `<circle cx="${x + 230}" cy="150" r="40" fill="#fff2a8"/><path d="M${x + 18} 520 q80 -90 160 -20 q60 -50 124 -10 V562 H${x + 18} Z" fill="#7cc27e"/>`);
  // star chart poster
  wall += `<rect x="1100" y="${WB - 470}" width="260" height="200" rx="8" ${s("#ffffff")}/>` + T(1230, WB - 420, 30, "#c8324a", "ESTRELINHAS");
  for (let i = 0; i < 6; i++) wall += `<path transform="translate(${1140 + (i % 3) * 80} ${WB - 370 + Math.floor(i / 3) * 60}) scale(0.9)" d="M0 -18 L5 -5 L19 -5 L8 4 L12 18 L0 9 L-12 18 L-8 4 L-19 -5 L-5 -5 Z" fill="#f2c94c" stroke="${INK}" stroke-width="2"/>`;
  const ground = perspectiveFloor(O, "boards", "#c9935e", "#b07a48");
  return layers("#f1e6c4", wall, ground, "", "#fff6dc", 0.28);
}

// ---------------------------------------------------------------------------------------------- café
export interface CafeOpts extends InteriorOpts {
  /** Small café table in the foreground (people stand behind it with `seated`). */
  table?: { x: number; w: number };
}
export function cafe(o: CafeOpts = {}): Panorama {
  const O = base(o), WB = O.wallBase;
  let wall = wallFill(O, "#c8755a");
  for (let y = -700, r = 0; y < WB; y += 56, r++) for (let x = O.x0 - 400 + (r % 2) * 60; x < O.x1 + 400; x += 120)
    wall += `<rect x="${x}" y="${y}" width="112" height="48" rx="4" fill="${tone("#c8755a", 0.9 + ((x * 7 + y) % 13) / 100)}"/>`;
  // chalk menu
  wall += `<rect x="300" y="-40" width="480" height="380" rx="10" ${s("#5e3a26", 7)}/><rect x="320" y="-20" width="440" height="340" fill="#2a2f2e"/>` + T(540, 50, 58, "#f2e27a", "CAFÉ DA ESQUINA");
  [["Expresso", "5,00"], ["Cappuccino", "8,50"], ["Pão de queijo", "4,00"], ["Bolo do dia", "7,00"]].forEach(([a, b], i) => (wall += T(350, 120 + i * 52, 34, "#f4f1ea", a!, 600, "start") + T(730, 120 + i * 52, 34, "#f4f1ea", b!, 600, "end")));
  // pendant lamps
  for (const x of [-200, 540, 1280]) wall += `<path d="M${x} -700 V-120" stroke="${INK}" stroke-width="5"/><path d="M${x - 70} -40 q70 -110 140 0 Z" ${s("#2f3a4e")}/><ellipse cx="${x}" cy="-30" rx="40" ry="14" fill="#ffe7a0"/><circle cx="${x}" cy="40" r="170" fill="#ffd98a" opacity="0.16"/>`;
  // shelves of cups (left) + counter with espresso machine
  for (const y of [180, 330]) {
    wall += `<rect x="-640" y="${y}" width="560" height="22" ${s("#8a5a3c")}/>`;
    for (let i = 0; i < 6; i++) wall += `<path d="M${-610 + i * 90} ${y} v-50 h56 v50 Z" ${s(["#f4f1ea", "#3fa36a", "#f2c94c", "#e8665a"][(i + y) % 4]!, 2.4)}/><path d="M${-554 + i * 90} ${y - 38} q18 4 0 22" stroke="${INK}" stroke-width="3" fill="none"/>`;
  }
  wall += `<rect x="-680" y="${WB - 330}" width="760" height="330" ${s("#5e3a26")}/><rect x="-700" y="${WB - 350}" width="800" height="34" rx="6" ${s("#d9c4a0")}/>`;
  wall += `<rect x="-500" y="${WB - 560}" width="260" height="210" rx="14" ${s("#c9ccd3")}/><rect x="-470" y="${WB - 530}" width="200" height="40" rx="6" fill="#23212f"/><path d="M-430 ${WB - 470} v50 M-310 ${WB - 470} v50" stroke="${INK}" stroke-width="12"/><rect x="-450" y="${WB - 400}" width="40" height="44" rx="4" ${s("#ffffff", 2.4)}/>`;
  wall += `<path d="M-200 ${WB - 360} q20 -60 70 -70 q40 10 60 70 Z" ${s("#f2c94c", 2.6)}/>` + T(-130, WB - 380, 26, "#5e3a26", "R$ 4");
  // street window (right)
  wall += windowBox(1040, 0, 640, 760, "#cfe8f5", `<rect x="1058" y="400" width="604" height="342" fill="#e9dcc4"/><rect x="1100" y="200" width="200" height="200" fill="#e8b4a0"/><rect x="1360" y="160" width="240" height="240" fill="#a8c0d8"/><path d="M1058 600 h604" stroke="#9aa3b5" stroke-width="8"/>`) + T(1360, 820, 40, "#f4f1ea", "ABERTO ☕", 800);
  wall += plant(960, WB - 70, 1.1) + plant(1780, WB - 70, 0.9) + skirting(O, "#5e3a26", 40);
  const ground = perspectiveFloor(O, "checks", "#e8dcc4", "#3b3f4e");
  let front = "";
  if (o.table) {
    // a café table with a full wooden front (the sitters' legs hidden behind it)
    const { x, w } = o.table, top = O.floor - 240;
    front += `<ellipse cx="${x}" cy="${O.floor + 90}" rx="${w * 0.6}" ry="34" fill="#2a1c14" opacity="0.25"/><path d="M${x - w / 2 + 10} ${top + 30} L${x - w / 2 - 10} ${O.floor + 90} H${x + w / 2 + 10} L${x + w / 2 - 10} ${top + 30} Z" ${s("#8a5a3c")}/>`;
    for (let i = 1; i < 6; i++) front += `<path d="M${x - w / 2 + (w * i) / 6} ${top + 40} V${O.floor + 84}" stroke="#6e4630" stroke-width="5"/>`;
    front += `<rect x="${x - w / 2 - 24}" y="${top}" width="${w + 48}" height="40" rx="16" ${s("#d9b07a")}/><rect x="${x - w / 2 - 24}" y="${top + 26}" width="${w + 48}" height="14" rx="6" fill="#a87a50"/>`;
  }
  return layers("#c8755a", wall, ground, front, "#ffe8c0", 0.32);
}

// ---------------------------------------------------------------------------------------------- office
export interface OfficeOpts extends InteriorOpts {
  /** Long meeting table in the foreground. */
  table?: { x: number; w: number };
}
export function office(o: OfficeOpts = {}): Panorama {
  const O = base(o), WB = O.wallBase;
  let wall = wallFill(O, "#dfe6ee");
  // skyline windows across the wall
  wall += `<rect x="${O.x0 - 400}" y="-300" width="${O.x1 - O.x0 + 800}" height="${WB - 180}" fill="#a9d4ef"/>`;
  for (let i = 0; i < 22; i++) {
    const x = O.x0 - 380 + i * 150, h = 260 + ((i * 137) % 420), c = ["#6f88a8", "#8aa0bc", "#5d7494"][i % 3]!;
    wall += `<rect x="${x}" y="${WB - 180 - h}" width="130" height="${h}" fill="${c}"/>`;
    for (let r = 0; r < h / 60 - 1; r++) for (let k = 0; k < 3; k++) wall += `<rect x="${x + 14 + k * 38}" y="${WB - 150 - h + r * 60}" width="24" height="30" fill="#d8ecf8" opacity="0.7"/>`;
  }
  for (let x = O.x0 - 400; x < O.x1 + 400; x += 360) wall += `<rect x="${x}" y="-300" width="22" height="${WB - 180}" fill="#3b3f4e"/>`;
  wall += `<rect x="${O.x0 - 400}" y="-330" width="${O.x1 - O.x0 + 800}" height="40" fill="#3b3f4e"/><rect x="${O.x0 - 400}" y="${WB - 200}" width="${O.x1 - O.x0 + 800}" height="200" ${s("#4a5568")}/>`;
  // the big screen
  wall += `<rect x="160" y="200" width="760" height="560" rx="14" ${s("#1d1a22", 8)}/><rect x="184" y="224" width="712" height="512" fill="#f7f9fc"/>` + T(540, 300, 52, "#1f2f54", "RESULTADOS 2026");
  wall += `<path d="M230 700 H860 M230 700 V340" stroke="#9aa3b5" stroke-width="5"/>`;
  // logo + plants
  wall += `<circle cx="-330" cy="340" r="110" ${s("#1f2f54", 6)}/><path d="M-390 370 l60 -110 l60 110 Z" fill="#e8b83a"/>` + T(-330, 510, 46, "#1f2f54", "GRUPO ÁGUIA");
  wall += plant(1250, WB - 40, 1.3) + plant(-620, WB - 40, 1.2);
  const ground = perspectiveFloor(O, "boards", "#8a6a50", "#76583f");
  let front = "";
  if (o.table) {
    const { x, w } = o.table, top = O.floor - 240;
    front += `<path d="M${x - w / 2} ${top} h${w} l40 ${O.floor + 120 - top} h${-w - 80} Z" ${s("#3b2a22")}/><rect x="${x - w / 2 - 30}" y="${top - 16}" width="${w + 60}" height="34" rx="8" ${s("#5e3a26")}/>`;
    for (let i = 0; i < 3; i++) front += `<rect x="${x - w / 2 + 60 + i * (w / 3)}" y="${top - 30}" width="120" height="14" rx="4" ${s("#f4f1ea", 2)}/>`;
  }
  return layers("#dfe6ee", wall, ground, front, "#f0f6ff", 0.26);
}

// ---------------------------------------------------------------------------------------------- market (feira)
export function market(o: InteriorOpts & { rain?: boolean } = {}): Panorama {
  const O = { ...base(o), wallBase: 1250 };
  const WB = O.wallBase;
  let wall = `<rect x="${O.x0 - 400}" y="-700" width="${O.x1 - O.x0 + 800}" height="${WB + 700}" fill="${o.rain ? "#9fb2c4" : "#9fd6f2"}"/>`;
  // buildings behind
  for (let i = 0; i < 14; i++) {
    const x = O.x0 - 380 + i * 240, h = 600 + ((i * 211) % 400), c = ["#f2c9a0", "#e8b4a0", "#c9dfe0", "#f6e7b0", "#d8c4e8"][i % 5]!;
    wall += `<rect x="${x}" y="${WB - 260 - h}" width="230" height="${h}" ${s(c)}/>`;
    for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) wall += `<rect x="${x + 40 + k * 90}" y="${WB - 220 - h + 60 + r * 140}" width="60" height="80" rx="6" ${s("#6f88a8", 2.4)}/>`;
  }
  // bunting
  for (let k = 0; k < 2; k++) {
    const y0 = -120 + k * 120;
    wall += `<path d="M${O.x0 - 300} ${y0} Q540 ${y0 + 140} ${O.x1 + 300} ${y0}" stroke="${INK}" stroke-width="3" fill="none"/>`;
    for (let i = 0; i < 34; i++) {
      const t = i / 33, x = O.x0 - 300 + t * (O.x1 - O.x0 + 600), y = y0 + Math.sin(t * Math.PI) * 70;
      wall += `<path d="M${x - 22} ${y} h44 l-22 44 Z" ${s(["#e8665a", "#f2c94c", "#3d8fe0", "#3fa36a", "#f08fb0"][(i + k) % 5]!, 2)}/>`;
    }
  }
  // stalls
  const goods = [["#e7883a", "LARANJA R$ 5"], ["#e8665a", "TOMATE R$ 6"], ["#f2c94c", "BANANA R$ 4"], ["#3fa36a", "VERDURAS"], ["#c8324a", "MORANGO R$ 8"], ["#a888c8", "UVA R$ 9"]];
  for (let i = 0; i < 6; i++) {
    const x = O.x0 - 260 + i * 470, top = WB - 560, [c, label] = goods[i]!;
    wall += `<rect x="${x}" y="${top}" width="16" height="560" fill="#6b7a8a"/><rect x="${x + 404}" y="${top}" width="16" height="560" fill="#6b7a8a"/>`;
    for (let k = 0; k < 6; k++) wall += `<path d="M${x - 20 + k * 77} ${top - 120} h77 v120 q-38 30 -77 0 Z" ${s(k % 2 ? "#ffffff" : ["#e8665a", "#3d8fe0", "#3fa36a", "#f2c94c", "#a888c8", "#e7883a"][i]!, 2.6)}/>`;
    wall += `<rect x="${x - 10}" y="${WB - 230}" width="440" height="230" ${s("#a87a50")}/>`;
    for (let r = 0; r < 3; r++) for (let k = 0; k < 9 - r; k++) wall += `<circle cx="${x + 30 + r * 22 + k * 46}" cy="${WB - 250 - r * 38}" r="24" ${s(c!, 2.4)}/>`;
    wall += `<rect x="${x + 120}" y="${WB - 180}" width="200" height="70" rx="8" ${s("#fff6dc", 2.6)}/>` + T(x + 220, WB - 133, 28, "#23212f", label!);
  }
  // balloon seller's bunch
  for (let i = 0; i < 7; i++) {
    const bx = 1500 + ((i * 47) % 160) - 60, by = 140 + ((i * 73) % 220);
    wall += `<path d="M1520 ${WB - 300} Q${bx} ${by + 200} ${bx} ${by + 60}" stroke="${INK}" stroke-width="2" fill="none"/><ellipse cx="${bx}" cy="${by}" rx="48" ry="58" ${s(["#e8665a", "#f2c94c", "#3d8fe0", "#3fa36a", "#f08fb0"][i % 5]!, 2.6)}/><ellipse cx="${bx - 14}" cy="${by - 20}" rx="10" ry="16" fill="#ffffff" opacity="0.6"/>`;
  }
  let ground = `<rect x="${O.x0 - 600}" y="${WB}" width="${O.x1 - O.x0 + 1200}" height="1400" fill="#b8b0a4"/>`;
  for (let y = WB + 30, r = 0; y < 2400; y += 46 + r * 6, r++) for (let x = O.x0 - 600 + (r % 2) * 40; x < O.x1 + 600; x += 80 + r * 4)
    ground += `<rect x="${x}" y="${y}" width="${70 + r * 4}" height="${36 + r * 5}" rx="8" fill="${tone("#b8b0a4", 0.92 + ((x + y) % 9) / 100)}"/>`;
  if (o.rain) for (let i = 0; i < 18; i++) ground += `<ellipse cx="${O.x0 + i * 160}" cy="${WB + 140 + ((i * 97) % 500)}" rx="${70 + (i % 3) * 30}" ry="14" fill="#d8e6f2" opacity="0.5"/>`;
  // crates at the edges in front
  let front = "";
  for (const [x, c] of [[-60, "#e7883a"], [1130, "#e8665a"]] as const) {
    front += `<rect x="${x - 150}" y="${O.floor - 40}" width="300" height="200" ${s("#c9935e")}/><path d="M${x - 150} ${O.floor + 30} h300 M${x - 150} ${O.floor + 90} h300" stroke="#8a5a3c" stroke-width="6"/>`;
    for (let k = 0; k < 6; k++) front += `<circle cx="${x - 120 + k * 48}" cy="${O.floor - 50}" r="26" ${s(c, 2.4)}/>`;
  }
  return layers(o.rain ? "#9fb2c4" : "#9fd6f2", wall, ground, front, o.rain ? "#dfe8f2" : "#fff2c8", 0.26);
}

// ---------------------------------------------------------------------------------------------- old room (flashback)
export function oldRoom(o: InteriorOpts & { burnt?: boolean } = {}): Panorama {
  const O = base(o), WB = O.wallBase;
  let wall = wallFill(O, "#e9d6b0");
  for (let x = O.x0 - 380, i = 0; x < O.x1 + 400; x += 110, i++) for (let y = -660 + (i % 2) * 70; y < WB; y += 140)
    wall += `<g transform="translate(${x} ${y})"><circle r="12" fill="#c98a8a"/><circle cx="-16" cy="6" r="8" fill="#9ab88a"/><circle cx="16" cy="6" r="8" fill="#9ab88a"/></g>`;
  wall += skirting(O, "#7a5236", 90);
  // window with two curtains (the right one burnt)
  const wx = 300, wy = 260, ww = 480, wh = 600;
  wall += windowBox(wx, wy, ww, wh, "#bfe3f5", `<path d="M${wx + 18} ${wy + wh - 120} q120 -80 240 -20 q120 -60 204 -10 V${wy + wh - 18} H${wx + 18} Z" fill="#9fcf8a"/>`);
  wall += `<rect x="${wx - 80}" y="${wy - 50}" width="${ww + 160}" height="24" rx="10" ${s("#8a5a3c")}/>`;
  const curtain = (x: number, flip: number) => `<path d="M${x} ${wy - 30} h${150 * flip} q${-30 * flip} ${wh / 2} ${10 * flip} ${wh + 60} h${-170 * flip} q${30 * flip} ${-wh / 2} ${10 * flip} ${-wh - 60} Z" ${s("#c8546a")}/>` +
    [0.3, 0.55, 0.8].map((k) => `<path d="M${x + 150 * flip * k} ${wy - 20} q${-10 * flip} ${wh / 2} ${4 * flip} ${wh + 40}" stroke="${tone("#c8546a", 0.8)}" stroke-width="6" fill="none"/>`).join("");
  wall += curtain(wx - 70, 1);
  if (o.burnt) {
    // the right curtain: top half intact, the bottom eaten into black ragged holes, a wisp of smoke
    const x = wx + ww + 70;
    wall += `<path d="M${x} ${wy - 30} h-150 q30 ${wh * 0.25} 0 ${wh * 0.42} l20 30 l-14 24 l30 10 l10 30 l26 -16 l22 26 l18 -30 l24 18 l14 -34 Z" ${s("#c8546a")}/>`;
    wall += `<path d="M${x - 150} ${wy + wh * 0.4} l20 30 l-14 24 l30 10 l10 30 l26 -16 l22 26 l18 -30 l24 18 l14 -34" stroke="#1d1a22" stroke-width="14" fill="none" stroke-linejoin="round"/>`;
    for (let i = 0; i < 3; i++) wall += `<path d="M${x - 90 + i * 30} ${wy + wh * 0.38} q-30 -60 0 -120 q30 -60 -10 -120" stroke="#6b6b6b" stroke-width="${16 - i * 3}" fill="none" opacity="${0.5 - i * 0.1}" stroke-linecap="round"/>`;
  } else wall += curtain(wx + ww + 70, -1);
  // sideboard + radio, a framed portrait
  wall += `<rect x="-560" y="${WB - 360}" width="560" height="290" ${s("#8a5a3c")}/><rect x="-540" y="${WB - 330}" width="250" height="230" ${s("#a87a50", 2.6)}/><rect x="-270" y="${WB - 330}" width="250" height="230" ${s("#a87a50", 2.6)}/>`;
  wall += `<rect x="-470" y="${WB - 520}" width="260" height="160" rx="30" ${s("#c9935e")}/><circle cx="-400" cy="${WB - 440}" r="42" ${s("#e9d6b0", 2.6)}/><rect x="-330" y="${WB - 480}" width="90" height="70" rx="6" ${s("#f2e2c0", 2.4)}/>`;
  wall += `<rect x="-480" y="60" width="240" height="300" rx="10" ${s("#c9a24a", 7)}/><rect x="-460" y="80" width="200" height="260" fill="#d9c4a0"/><circle cx="-360" cy="180" r="50" fill="#a88a6a"/><path d="M-430 340 q70 -110 140 0 Z" fill="#a88a6a"/>`;
  wall += `<rect x="1080" y="${WB - 600}" width="330" height="530" ${s("#8a5a3c")}/><circle cx="1245" cy="${WB - 450}" r="90" ${s("#f4f1ea", 5)}/><path d="M1245 ${WB - 450} V${WB - 510} M1245 ${WB - 450} l40 20" stroke="${INK}" stroke-width="7"/><path d="M1245 ${WB - 360} V${WB - 200}" stroke="#c9a24a" stroke-width="8"/><circle cx="1245" cy="${WB - 190}" r="30" ${s("#c9a24a", 3)}/>`;
  let ground = perspectiveFloor(O, "boards", "#a8784e", "#946640");
  ground += `<ellipse cx="540" cy="${O.floor + 60}" rx="700" ry="150" ${s("#8e2f3e", 4)}/><ellipse cx="540" cy="${O.floor + 60}" rx="560" ry="110" fill="none" stroke="#e8c25a" stroke-width="8"/>`;
  return layers("#e9d6b0", wall, ground, "", "#ffe2b0", 0.4);
}
