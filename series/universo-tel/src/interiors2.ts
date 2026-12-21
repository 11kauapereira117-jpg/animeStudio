/**
 * More interior sets in style D for EP01 (same ink, line, cel light, floor line y = 1600):
 *
 *   restaurant(o)  a warm bistro at night: wine wainscot, striped wallpaper, framed pictures, pendant
 *                  lamps, a big window on the street (someone can stand "outside" it), a bar with
 *                  bottles; optional table in the FOREGROUND with candle and plates
 *   shop(o)        a pharmacy / corner shop: shelves of boxes, a counter, a green cross or a sign,
 *                  a price board (big + caption); optional glass display with ONE pepper (luxury gag)
 *   bedroom(o)     a bedroom at night: dark blue light, moon in the window, lamp glow, bed in front
 *   podium(o)      the city hall press room: flags, crest, podium with microphones, a TV lower third
 */
import { tone } from "./sets";
import type { Panorama } from "./setD";
import { INK, perspectiveFloor, screenLayer, type InteriorOpts } from "./interiors";

const LW = 3.4;
const s = (fill: string, w = LW) => `fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const T = (x: number, y: number, size: number, fill: string, text: string, w = 900) =>
  `<text x="${x}" y="${y}" font-family="Inter, DejaVu Sans, sans-serif" font-weight="${w}" font-size="${size}" text-anchor="middle" fill="${fill}">${text}</text>`;
const base = (o: InteriorOpts) => ({ floor: 1600, wallBase: 1180, vx: 540, x0: -700, x1: 1800, ...o }) as Required<InteriorOpts>;

/** A foreground table (people stand behind it to read as seated). */
function table(x: number, w: number, floor: number, cloth: string, plates: number[], extra = "") {
  const top = floor - 250, bot = floor + 90;
  let g = `<ellipse cx="${x}" cy="${bot - 10}" rx="${w * 0.6}" ry="40" fill="#2a1c14" opacity="0.25"/>`;
  g += `<path d="M${x - w / 2 - 30} ${top + 30} L${x - w / 2 - 50} ${bot} H${x + w / 2 + 50} L${x + w / 2 + 30} ${top + 30} Z" ${s(cloth)}/>`;
  for (let i = -5; i <= 5; i++) g += `<path d="M${x + i * (w / 10)} ${top + 50} q8 ${(bot - top) / 2} ${i * 4} ${bot - top - 50}" stroke="${tone(cloth, 0.85)}" stroke-width="5" fill="none" opacity="0.7"/>`;
  g += `<path d="M${x - w / 2 - 50} ${top + 30} h${w + 100} l-12 -40 h${-w - 76} Z" ${s(tone(cloth, 0.95))}/>`;
  for (const px of plates) {
    g += `<ellipse cx="${px}" cy="${top + 6}" rx="92" ry="22" ${s("#ffffff", 2.8)}/><ellipse cx="${px}" cy="${top + 2}" rx="56" ry="12" fill="#f2e2c0"/><ellipse cx="${px - 14}" cy="${top}" rx="30" ry="8" fill="#d8743a"/><ellipse cx="${px + 20}" cy="${top}" rx="16" ry="6" fill="#78b87e"/>`;
    g += `<path d="M${px + 112} ${top - 86} h40 l-6 46 q-14 14 -28 0 Z" ${s("#f4f1ea", 2.4)}/><path d="M${px + 114} ${top - 70} h36 l-4 28 q-14 12 -28 0 Z" fill="#9a2238"/><path d="M${px + 132} ${top - 40} v40 M${px + 116} ${top} h32" stroke="${INK}" stroke-width="4"/>`;
  }
  // candle
  g += `<rect x="${x - 12}" y="${top - 64}" width="24" height="60" rx="4" ${s("#f7f0de", 2.4)}/><path d="M${x} ${top - 96} q14 18 0 30 q-14 -12 0 -30 Z" fill="#f2c94c" stroke="#e7a83a" stroke-width="2"/><circle cx="${x}" cy="${top - 80}" r="60" fill="#ffd98a" opacity="0.18"/>`;
  return g + extra;
}

// ---------------------------------------------------------------------------------------------- restaurant
export interface RestaurantOpts extends InteriorOpts {
  table?: { x: number; w: number; cloth?: string; plates?: number[] };
  /** "night" (default) or "dusk" light outside the window. */
  sky?: "night" | "dusk";
}
export function restaurant(o: RestaurantOpts = {}): Panorama {
  const O = base(o), WB = O.wallBase, x0 = O.x0, x1 = O.x1, W = x1 - x0;
  const night = (o.sky ?? "night") === "night";
  let wall = `<rect x="${x0 - 400}" y="-700" width="${W + 800}" height="${WB + 700}" fill="#f1e3c6"/>`;
  for (let x = x0 - 400; x < x1 + 400; x += 64) wall += `<rect x="${x}" y="-700" width="28" height="${WB + 200}" fill="#e8d5b0" opacity="0.7"/>`;
  // wine wainscot
  const wTop = WB - 380;
  wall += `<rect x="${x0 - 400}" y="${wTop}" width="${W + 800}" height="${WB - wTop}" ${s("#8e2f3e")}/><rect x="${x0 - 400}" y="${wTop - 16}" width="${W + 800}" height="26" ${s("#5e2a1c")}/>`;
  for (let x = -640; x < 1800; x += 200) wall += `<rect x="${x + 16}" y="${wTop + 40}" width="168" height="${WB - wTop - 90}" rx="6" fill="none" stroke="#6e2230" stroke-width="5"/>`;
  // the big window on the street (x 280..800), people can stand "outside" at z behind the actors
  const wx = 270, ww = 540, wy = 120, wh = wTop - 160;
  const sky = night ? ["#1d2a4a", "#2f4170"] : ["#f2a66a", "#f6d38a"];
  wall += `<defs><linearGradient id="rSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>`;
  wall += `<rect x="${wx - 24}" y="${wy - 24}" width="${ww + 48}" height="${wh + 48}" rx="14" ${s("#5e2a1c", 5)}/><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="url(#rSky)"/>`;
  // street outside: buildings with lit windows, a lamp post
  const bl = night ? "#33406a" : "#c98a62";
  for (const [bx, bw, bh] of [[wx, 150, 300], [wx + 140, 120, 380], [wx + 250, 170, 260], [wx + 410, 130, 340]] as const) {
    wall += `<rect x="${bx}" y="${wy + wh - bh}" width="${bw}" height="${bh}" fill="${bl}"/>`;
    for (let yy = wy + wh - bh + 26; yy < wy + wh - 40; yy += 56) for (let xx = bx + 18; xx < bx + bw - 30; xx += 40) wall += `<rect x="${xx}" y="${yy}" width="20" height="26" fill="${night ? ((xx + yy) % 3 ? "#f2c94c" : "#4a5888") : "#f7e2b8"}"/>`;
  }
  if (night) wall += `<circle cx="${wx + ww - 90}" cy="${wy + 70}" r="34" fill="#f7f0de"/>` + Array.from({ length: 9 }, (_, i) => `<circle cx="${wx + 30 + i * 57}" cy="${wy + 30 + ((i * 37) % 70)}" r="3" fill="#ffffff"/>`).join("");
  wall += `<rect x="${wx}" y="${wy + wh - 30}" width="${ww}" height="30" fill="${night ? "#2a2f45" : "#9a8a78"}"/>`;
  wall += `<path d="M${wx + ww / 2} ${wy} V${wy + wh}" stroke="#5e2a1c" stroke-width="14"/><text x="${wx + ww / 2}" y="${wy + 70}" font-family="DejaVu Serif, serif" font-style="italic" font-weight="700" font-size="44" text-anchor="middle" fill="#f2c94c" opacity="0.85">Bistrô</text>`;
  // valance
  wall += `<path d="M${wx - 40} ${wy - 40} h${ww + 80} v60 q-${(ww + 80) / 6} 30 -${(ww + 80) / 3} 0 q-${(ww + 80) / 6} 30 -${(ww + 80) / 3} 0 q-${(ww + 80) / 6} 30 -${(ww + 80) / 3} 0 Z" ${s("#c8324a")}/>`;
  // framed pictures
  for (const [px, py, c] of [[-420, 260, "#86b6a1"], [-180, 320, "#e7a83a"], [1000, 240, "#9cc9df"], [1260, 320, "#e8665a"]] as const) {
    wall += `<rect x="${px}" y="${py}" width="170" height="210" ${s("#c9a24a", 5)}/><rect x="${px + 16}" y="${py + 16}" width="138" height="178" fill="${c}"/><circle cx="${px + 85}" cy="${py + 90}" r="34" fill="${tone(c, 1.25)}"/><path d="M${px + 16} ${py + 160} q60 -50 138 -10 V${py + 194} H${px + 16} Z" fill="${tone(c, 0.75)}"/>`;
  }
  // pendant lamps with warm glow
  for (const lx of [-260, 540, 1340]) {
    wall += `<path d="M${lx} -700 V40" stroke="${INK}" stroke-width="4"/><circle cx="${lx}" cy="120" r="200" fill="#ffd98a" opacity="0.16"/><path d="M${lx - 70} 100 q70 -90 140 0 Z" ${s("#3f6a52")}/><ellipse cx="${lx}" cy="104" rx="30" ry="12" fill="#fff2c8"/>`;
  }
  // a plant
  wall += `<rect x="900" y="${WB - 150}" width="90" height="120" ${s("#c98a62")}/>` + [[-40, -60, 60], [20, -110, 70], [60, -50, 50]].map(([dx, dy, r]) => `<circle cx="${945 + dx!}" cy="${WB - 150 + dy!}" r="${r}" ${s("#5f9e6a")}/>`).join("");
  const ground = perspectiveFloor(O, "boards", "#a8724a", "#6e4a2a");
  const front = o.table ? table(o.table.x, o.table.w, O.floor, o.table.cloth ?? "#f7f5ef", o.table.plates ?? [o.table.x - 200, o.table.x + 200]) : "";
  return {
    background: "#f1e3c6",
    layers: [
      { id: "wall", z: -4, parallax: 0.85, art: wall },
      { id: "ground", z: -2, parallax: 1, art: ground },
      ...(front ? [{ id: "front", z: 8, parallax: 1, art: front }] : []),
      { id: "screen", z: 9, parallax: 0, art: screenLayer("#ffd98a", 0.4) },
    ],
  };
}

// ---------------------------------------------------------------------------------------------- shop
export interface ShopOpts extends InteriorOpts {
  /** "pharmacy" (green cross, pill boxes) or "market" (spices, jars). */
  kind?: "pharmacy" | "market";
  board?: { big: string; text: string; x?: number; y?: number };
  /** A glass display with a single pepper on a velvet cushion (the luxury gag). */
  display?: { x: number; label?: string };
}
export function shop(o: ShopOpts = {}): Panorama {
  const O = base(o), WB = O.wallBase, x0 = O.x0, x1 = O.x1, W = x1 - x0;
  const pharm = (o.kind ?? "pharmacy") === "pharmacy";
  const accent = pharm ? "#3fa36a" : "#d8743a";
  let wall = `<rect x="${x0 - 400}" y="-700" width="${W + 800}" height="${WB + 700}" fill="${pharm ? "#eef6f1" : "#f6ead2"}"/>`;
  wall += `<rect x="${x0 - 400}" y="-700" width="${W + 800}" height="860" fill="${accent}"/><rect x="${x0 - 400}" y="150" width="${W + 800}" height="24" fill="${tone(accent, 0.7)}"/>`;
  wall += pharm ? `<g transform="translate(150 80) scale(0.55)"><path d="M-40 -110 h80 v70 h70 v80 h-70 v70 h-80 v-70 h-70 v-80 h70 Z" ${s("#ffffff", 5)}/></g>` + T(560, 115, 96, "#ffffff", "FARMÁCIA") : T(540, 115, 96, "#ffffff", "EMPÓRIO");
  // shelves
  const cols = pharm ? ["#e8665a", "#3d8fe0", "#f2c94c", "#ffffff", "#86b6a1", "#b48ad0"] : ["#d8332a", "#e7a83a", "#a8553f", "#78b87e", "#f2c94c"];
  for (let r = 0; r < 4; r++) {
    const y = 230 + r * 170;
    wall += `<rect x="${x0 - 400}" y="${y + 150}" width="${W + 800}" height="22" ${s("#c9b48a")}/>`;
    for (let x = x0 - 380, i = r * 7; x < x1 + 380; x += 72, i++) {
      const c = cols[(i * 5 + r) % cols.length]!, h = 90 + ((i * 37) % 50);
      wall += pharm ? `<rect x="${x}" y="${y + 150 - h}" width="60" height="${h}" rx="3" ${s(c, 2.4)}/><rect x="${x + 8}" y="${y + 160 - h}" width="44" height="16" fill="${tone(c, 0.75)}"/>`
        : `<rect x="${x + 4}" y="${y + 150 - h}" width="54" height="${h}" rx="10" ${s("#f4f1ea", 2.4)}/><rect x="${x + 4}" y="${y + 150 - h * 0.6}" width="54" height="${h * 0.6}" rx="6" fill="${c}"/><rect x="${x}" y="${y + 140 - h}" width="62" height="16" rx="4" ${s("#a87b4e", 2)}/>`;
    }
  }
  // counter
  wall += `<rect x="${x0 - 400}" y="${WB - 260}" width="${W + 800}" height="260" ${s("#f4f1ea")}/><rect x="${x0 - 400}" y="${WB - 280}" width="${W + 800}" height="30" ${s(accent)}/>`;
  wall += `<rect x="1040" y="${WB - 380}" width="150" height="100" rx="10" ${s("#3d4a5c")}/><rect x="1054" y="${WB - 366}" width="122" height="54" fill="#9fe0b0"/>` + T(1115, WB - 328, 30, "#1f3a2a", "R$", 800);
  if (o.board) {
    const bx = o.board.x ?? 300, by = o.board.y ?? 560;
    wall += `<g transform="rotate(-3 ${bx} ${by})"><rect x="${bx - 210}" y="${by - 150}" width="420" height="300" rx="12" ${s("#fff8d8", 6)}/>` + T(bx, by - 70, 44, "#c8324a", o.board.text) + T(bx, by + 70, 120, "#23212f", o.board.big) + `</g>`;
  }
  const ground = perspectiveFloor(O, "checks", "#f4f1ea", "#cfd8d0");
  let front = "";
  if (o.display) {
    const dx = o.display.x, top = O.floor - 420, bot = O.floor + 60;
    front += `<rect x="${dx - 160}" y="${top + 180}" width="320" height="${bot - top - 180}" ${s("#3d2a22")}/><rect x="${dx - 180}" y="${top + 160}" width="360" height="30" ${s("#c9a24a")}/>`;
    front += `<ellipse cx="${dx}" cy="${top + 150}" rx="110" ry="30" ${s("#8e2f3e")}/>`;
    front += `<g transform="translate(${dx} ${top + 60}) rotate(-20) scale(1.6)"><path d="M0 -10 C30 -10 34 40 4 70 C-2 76 -8 70 -4 62 C12 30 -16 10 0 -10 Z" ${s("#d8332a", 2.4)}/><path d="M0 -10 C-4 -22 4 -30 10 -34" stroke="#5f9e6a" stroke-width="8" fill="none" stroke-linecap="round"/></g>`;
    front += `<path d="M${dx - 150} ${top + 160} V${top - 40} q0 -30 30 -30 H${dx + 120} q30 0 30 30 V${top + 160}" fill="#dff1fb" fill-opacity="0.28" stroke="#9cc9df" stroke-width="6"/><path d="M${dx - 110} ${top + 120} L${dx - 60} ${top - 20}" stroke="#ffffff" stroke-width="10" opacity="0.7" stroke-linecap="round"/>`;
    front += `<g transform="rotate(8 ${dx + 120} ${top + 230})"><rect x="${dx + 40}" y="${top + 200}" width="200" height="70" rx="8" ${s("#f2c94c", 3)}/>` + T(dx + 140, top + 248, 34, "#23212f", o.display.label ?? "R$ 999") + `</g>`;
    for (const sp of [[-120, -60], [130, -90], [-40, -120]]) front += `<path d="M${dx + sp[0]!} ${top + sp[1]!} l6 -18 6 18 18 6 -18 6 -6 18 -6 -18 -18 -6 Z" fill="#fff2c8"/>`;
  }
  return {
    background: "#eef6f1",
    layers: [
      { id: "wall", z: -4, parallax: 0.85, art: wall },
      { id: "ground", z: -2, parallax: 1, art: ground },
      ...(front ? [{ id: "front", z: 8, parallax: 1, art: front }] : []),
      { id: "screen", z: 9, parallax: 0, art: screenLayer("#ffffff", 0.28) },
    ],
  };
}

// ---------------------------------------------------------------------------------------------- bedroom
export function bedroom(o: InteriorOpts & { bed?: { x: number; w: number }; tone?: string; morning?: boolean; clock?: string } = {}): Panorama {
  const O = base(o), WB = O.wallBase, x0 = O.x0, x1 = O.x1, W = x1 - x0;
  const wallC = o.tone ?? (o.morning ? "#f2d8a8" : "#3a3f6e");
  let wall = `<rect x="${x0 - 400}" y="-700" width="${W + 800}" height="${WB + 700}" fill="${wallC}"/>`;
  for (let i = 0; i < 40; i++) wall += `<circle cx="${x0 - 300 + ((i * 263) % (W + 600))}" cy="${-500 + ((i * 151) % (WB + 300))}" r="5" fill="${tone(wallC, 1.25)}"/>`;
  // window with the moon
  wall += `<rect x="560" y="120" width="420" height="440" rx="10" ${s("#2a2f55", 6)}/><rect x="580" y="140" width="380" height="400" fill="${o.morning ? "#9fd4f5" : "#141a38"}"/><circle cx="860" cy="240" r="60" fill="${o.morning ? "#fff2a8" : "#f7f0de"}"/>${o.morning ? "" : `<circle cx="884" cy="226" r="56" fill="#141a38"/>`}`;
  wall += Array.from({ length: 8 }, (_, i) => `<circle cx="${600 + ((i * 97) % 340)}" cy="${170 + ((i * 61) % 330)}" r="3" fill="#ffffff"/>`).join("") + `<path d="M770 140 V540 M580 340 H960" stroke="#2a2f55" stroke-width="12"/>`;
  wall += `<path d="M540 100 h120 v500 q-60 10 -90 -20 Z M1000 100 h-120 v500 q60 10 90 -20 Z" ${s("#5a4a8a")}/>`;
  // a poster, a clock reading 3:00, a lamp with warm glow
  wall += `<rect x="-300" y="200" width="240" height="320" ${s("#e8665a")}/><circle cx="-180" cy="330" r="60" fill="#f2c94c"/>` + T(-180, 470, 40, "#23212f", "♥", 700);
  wall += `<circle cx="160" cy="260" r="70" ${s("#f4f1ea", 5)}/><path d="M160 260 v-46 M160 260 h${o.clock === "21:00" ? -34 : 40}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` + T(160, 380, 40, o.morning ? "#c8643a" : "#f2c94c", o.clock ?? (o.morning ? "07:00" : "03:00"));
  wall += `<rect x="1200" y="${WB - 300}" width="200" height="300" ${s("#6b5a4a")}/><path d="M1240 ${WB - 300} v-140 M1360 ${WB - 300} v-140" stroke="${INK}" stroke-width="0"/><rect x="1288" y="${WB - 420}" width="24" height="120" ${s("#c9a24a", 2)}/><path d="M1230 ${WB - 420} l40 -110 h60 l40 110 Z" ${s("#f2c94c")}/><circle cx="1300" cy="${WB - 440}" r="240" fill="#ffd98a" opacity="0.16"/>`;
  const ground = o.morning ? perspectiveFloor(O, "boards", "#c9935e", "#b07a48") : perspectiveFloor(O, "boards", "#4a4270", "#2e2a50");
  let front = "";
  if (o.bed) {
    const { x, w } = o.bed, top = O.floor - 210, bot = O.floor + 120;
    front += `<rect x="${x - w / 2 - 30}" y="${top - 260}" width="50" height="${bot - top + 260}" rx="10" ${s("#6b5a4a")}/>`;
    front += `<path d="M${x - w / 2} ${top} h${w} v${bot - top} h${-w} Z" ${s("#7a8ad0")}/><path d="M${x - w / 2} ${top} q${w / 2} -60 ${w} 0" ${s("#9aa8e8")}/>`;
    for (let i = 1; i < 6; i++) front += `<path d="M${x - w / 2 + (i * w) / 6} ${top + 10} v${bot - top - 10}" stroke="#6a78b8" stroke-width="5" opacity="0.6"/>`;
  }
  return {
    background: wallC,
    layers: [
      { id: "wall", z: -4, parallax: 0.85, art: wall },
      { id: "ground", z: -2, parallax: 1, art: ground },
      ...(front ? [{ id: "front", z: 8, parallax: 1, art: front }] : []),
      { id: "screen", z: 9, parallax: 0, art: o.morning ? screenLayer("#fff2c8", 0.25) : screenLayer("#8fa0ff", 0.5) },
    ],
  };
}

// ---------------------------------------------------------------------------------------------- podium
export function podium(o: InteriorOpts & { headline?: string; podiumX?: number } = {}): Panorama {
  const O = base(o), WB = O.wallBase, x0 = O.x0, x1 = O.x1, W = x1 - x0;
  let wall = `<rect x="${x0 - 400}" y="-700" width="${W + 800}" height="${WB + 700}" fill="#2f4c6e"/>`;
  for (let x = x0 - 400; x < x1 + 400; x += 120) wall += `<rect x="${x}" y="-700" width="60" height="${WB + 700}" fill="#34557a"/>`;
  // crest
  wall += `<path d="M540 160 l150 50 v150 q0 130 -150 190 q-150 -60 -150 -190 v-150 Z" ${s("#f2c94c", 6)}/><path d="M540 220 l90 30 v100 q0 80 -90 120 q-90 -40 -90 -120 v-100 Z" fill="#3fa36a"/>` + T(540, 380, 70, "#ffffff", "★");
  wall += T(540, 640, 50, "#f2c94c", "PREFEITURA");
  // flags
  for (const [fx, c1, c2] of [[120, "#3fa36a", "#f2c94c"], [960, "#3d8fe0", "#ffffff"]] as const) {
    wall += `<path d="M${fx} 200 V${WB}" stroke="#c9a24a" stroke-width="12"/><circle cx="${fx}" cy="190" r="16" ${s("#f2c94c", 2)}/><path d="M${fx + 6} 220 q60 -20 120 10 q60 30 110 0 v220 q-50 30 -110 0 q-60 -30 -120 -10 Z" ${s(c1)}/><circle cx="${fx + 120}" cy="340" r="44" fill="${c2}"/>`;
  }
  const ground = perspectiveFloor(O, "boards", "#5e2a1c", "#3e1a10");
  const px = o.podiumX ?? 540, top = O.floor - 330;
  let front = `<path d="M${px - 170} ${top} h340 l-30 ${O.floor + 100 - top} h-280 Z" ${s("#6b4a32")}/><rect x="${px - 190}" y="${top - 26}" width="380" height="36" rx="6" ${s("#8a5a3c")}/>`;
  front += `<path d="M${px - 70} ${top + 70} l70 -24 l70 24 v70 q0 50 -70 80 q-70 -30 -70 -80 Z" ${s("#f2c94c", 3)}/>`;
  for (const [mx, c] of [[-60, "#23212f"], [0, "#c8324a"], [60, "#3d8fe0"]] as const) front += `<path d="M${px + mx} ${top - 20} L${px + mx * 1.4} ${top - 150}" stroke="${INK}" stroke-width="8"/><ellipse cx="${px + mx * 1.4}" cy="${top - 162}" rx="16" ry="22" ${s(c, 3)}/>`;
  // TV lower third (screen layer, fixed to the frame)
  const hl = o.headline ?? "PREFEITO PROÍBE A VENDA DE PIMENTA";
  const screen = screenLayer("#ffffff", 0.3) + `<rect x="0" y="1500" width="1080" height="170" fill="#c8324a"/><rect x="0" y="1500" width="240" height="60" fill="#f2c94c"/>` + T(120, 1543, 36, "#23212f", "URGENTE") +
    T(540, 1630, 46, "#ffffff", hl) + `<rect x="0" y="1670" width="1080" height="50" fill="#23212f"/>` + T(540, 1706, 28, "#f2c94c", "AO VIVO • TV CIDADE", 700);
  return {
    background: "#2f4c6e",
    layers: [
      { id: "wall", z: -4, parallax: 0.85, art: wall },
      { id: "ground", z: -2, parallax: 1, art: ground },
      { id: "front", z: 8, parallax: 1, art: front },
      { id: "screen", z: 9, parallax: 0, art: screen },
    ],
  };
}
