/**
 * EP02 interior sets in style D (same ink, line, cel light, floor line y = 1600):
 *
 *   gym(o)         a neighbourhood gym: mirror wall, "ACADEMIA" sign, dumbbell rack, rubber floor,
 *                  treadmills (deck in the ground layer under the feet, console + rails in front)
 *   bank(o)        a bank branch: teller windows, a "SENHA" ticket display, queue stanchions in front
 *   livingRoom(o)  the parents' living room: wallpaper, door (someone can stand in it), framed photos,
 *                  a floor lamp, a TV; a sofa in the FOREGROUND (people stand behind it, `seated`)
 *   aisle(o)       a supermarket aisle in perspective: shelves of products both sides, price tags,
 *                  an end-cap gondola in the FOREGROUND that someone can hide behind and peek out of
 */
import { tone } from "./sets";
import type { Panorama } from "./setD";
import { INK, perspectiveFloor, screenLayer, type InteriorOpts } from "./interiors";

const LW = 3.4;
const s = (fill: string, w = LW) => `fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const T = (x: number, y: number, size: number, fill: string, text: string, w = 900) =>
  `<text x="${x}" y="${y}" font-family="Inter, DejaVu Sans, sans-serif" font-weight="${w}" font-size="${size}" text-anchor="middle" fill="${fill}">${text}</text>`;
const base = (o: InteriorOpts) => ({ floor: 1600, wallBase: 1180, vx: 540, x0: -700, x1: 1800, ...o }) as Required<InteriorOpts>;
const wallFill = (O: Required<InteriorOpts>, c: string) => `<rect x="${O.x0 - 400}" y="-700" width="${O.x1 - O.x0 + 800}" height="${O.wallBase + 700}" fill="${c}"/>`;

/** Rows of product boxes on a shelf board (deterministic colours). */
function products(x: number, y: number, w: number, h: number, seed: number) {
  const C = ["#e8665a", "#f2c94c", "#3d8fe0", "#3fa36a", "#f08fb0", "#f4f1ea", "#e7883a", "#a888c8"];
  let g = "", px = x;
  for (let i = 0; px < x + w - 20; i++) {
    const bw = 34 + ((i * 37 + seed * 11) % 30), bh = h * (0.6 + (((i * 53 + seed) % 40) / 100));
    g += `<rect x="${px}" y="${y - bh}" width="${bw}" height="${bh}" rx="4" ${s(C[(i + seed) % C.length]!, 2.4)}/><rect x="${px + 6}" y="${y - bh * 0.62}" width="${bw - 12}" height="${bh * 0.22}" fill="#ffffff" opacity="0.7"/>`;
    px += bw + 6;
  }
  return g;
}

// ---------------------------------------------------------------------------------------------- gym
export interface GymOpts extends InteriorOpts {
  /** Treadmill centres (scene x); an actor at that x stands on the belt. */
  treadmills?: number[];
}
export function gym(o: GymOpts = {}): Panorama {
  const O = base(o), WB = O.wallBase;
  let wall = wallFill(O, "#e9eef2");
  wall += `<rect x="${O.x0 - 400}" y="-700" width="${O.x1 - O.x0 + 800}" height="220" fill="#2f3a4e"/>` + T(540, -560, 120, "#f2c94c", "ACADEMIA");
  // a mirror wall with soft reflections
  wall += `<rect x="-420" y="160" width="1920" height="${WB - 240}" ${s("#cfe3ee", 6)}/>`;
  for (let x = -400; x < 1500; x += 260) wall += `<path d="M${x} 180 l120 0 l-260 ${WB - 280} l-120 0 Z" fill="#ffffff" opacity="0.35"/>`;
  for (let x = -420; x <= 1500; x += 480) wall += `<path d="M${x} 160 V${WB - 80}" stroke="#9fb4c2" stroke-width="8"/>`;
  wall += `<rect x="${O.x0 - 400}" y="${WB - 80}" width="${O.x1 - O.x0 + 800}" height="80" ${s("#2f3a4e")}/>`;
  // motivational banner
  wall += `<rect x="300" y="40" width="480" height="90" rx="10" ${s("#e8665a")}/>` + T(540, 102, 46, "#ffffff", "FOCO • FORÇA • FÉ");
  // dumbbell rack on the left
  let ground = perspectiveFloor(O, "checks", "#3a4150", "#323846");
  ground += `<rect x="-640" y="${WB - 40}" width="420" height="40" ${s("#4a5568")}/>`;
  for (let i = 0; i < 5; i++) {
    const cx = -600 + i * 84;
    ground += `<rect x="${cx}" y="${WB - 70}" width="60" height="14" rx="5" ${s("#9aa3b5", 2.4)}/><rect x="${cx - 8}" y="${WB - 84}" width="18" height="42" rx="5" ${s("#23212f", 2.4)}/><rect x="${cx + 50}" y="${WB - 84}" width="18" height="42" rx="5" ${s("#23212f", 2.4)}/>`;
  }
  let front = "";
  for (const tx of o.treadmills ?? []) {
    // the deck under the feet (ground layer, behind the actor)
    ground += `<path d="M${tx - 190} ${O.floor - 10} h380 l30 50 h-440 Z" ${s("#3b3f4e")}/><rect x="${tx - 170}" y="${O.floor - 16}" width="340" height="16" fill="#1d1a22"/>`;
    for (let i = 0; i < 9; i++) ground += `<path d="M${tx - 160 + i * 40} ${O.floor - 14} v12" stroke="#4a5568" stroke-width="4"/>`;
    // uprights + console in front (the actor's hands reach the rail)
    front += `<path d="M${tx + 150} ${O.floor + 30} L${tx + 210} ${O.floor - 300}" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M${tx + 150} ${O.floor + 30} L${tx + 210} ${O.floor - 300}" stroke="#9aa3b5" stroke-width="14" stroke-linecap="round"/>`;
    front += `<rect x="${tx + 150}" y="${O.floor - 380}" width="130" height="90" rx="14" ${s("#2f3a4e")}/><rect x="${tx + 166}" y="${O.floor - 366}" width="98" height="46" rx="6" fill="#7ee0b0"/>` + T(tx + 215, O.floor - 332, 30, "#1d3a2a", "12.0");
  }
  return {
    background: "#e9eef2",
    layers: [
      { id: "wall", z: -4, parallax: 0.85, art: wall },
      { id: "ground", z: -2, parallax: 1, art: ground },
      ...(front ? [{ id: "front", z: 8, parallax: 1, art: front }] : []),
      { id: "screen", z: 9, parallax: 0, art: screenLayer("#eaf6ff", 0.28) },
    ],
  };
}

// ---------------------------------------------------------------------------------------------- bank
export interface BankOpts extends InteriorOpts {
  /** The number on the ticket display. */
  ticket?: string;
  /** Scene x of the queue stanchions (foreground, below the waist). */
  ropes?: [number, number];
}
export function bank(o: BankOpts = {}): Panorama {
  const O = base(o), WB = O.wallBase;
  let wall = wallFill(O, "#efe4cf");
  for (let x = O.x0 - 400; x < O.x1 + 400; x += 160) wall += `<rect x="${x}" y="-700" width="6" height="${WB + 700}" fill="#e2d4b8"/>`;
  wall += `<rect x="${O.x0 - 400}" y="-200" width="${O.x1 - O.x0 + 800}" height="140" fill="#2f6e5a"/>` + T(540, -100, 90, "#f7f0de", "BANCO DA CIDADE");
  // teller windows
  for (let i = 0; i < 4; i++) {
    const x = -380 + i * 460;
    wall += `<rect x="${x}" y="260" width="380" height="${WB - 520}" rx="8" ${s("#c9dfe0", 5)}/><rect x="${x + 20}" y="280" width="340" height="${WB - 560}" fill="#dceeef"/>`;
    wall += `<path d="M${x + 60} 300 l90 0 l-140 ${WB - 620} l-30 0 Z" fill="#ffffff" opacity="0.45"/>` + T(x + 190, 240, 40, "#2f6e5a", `CAIXA ${i + 1}`);
  }
  wall += `<rect x="${O.x0 - 400}" y="${WB - 260}" width="${O.x1 - O.x0 + 800}" height="260" ${s("#8a5a3c")}/><rect x="${O.x0 - 400}" y="${WB - 280}" width="${O.x1 - O.x0 + 800}" height="30" ${s("#5e3a26")}/>`;
  // ticket display
  wall += `<rect x="380" y="60" width="320" height="130" rx="12" ${s("#1d1a22", 5)}/>` + T(540, 110, 30, "#f2c94c", "SENHA", 700) + T(540, 172, 64, "#e8665a", o.ticket ?? "047");
  const ground = perspectiveFloor(O, "checks", "#d8d2c4", "#c2baa8");
  let front = "";
  if (o.ropes) {
    const [a, b] = o.ropes, y = O.floor + 40;
    for (let x = a; x <= b; x += (b - a) / 3) front += `<rect x="${x - 10}" y="${y - 260}" width="20" height="260" rx="8" ${s("#c9a24a", 3)}/><ellipse cx="${x}" cy="${y}" rx="44" ry="14" ${s("#8a6a2a", 3)}/><circle cx="${x}" cy="${y - 268}" r="16" ${s("#e8c25a", 3)}/>`;
    front += `<path d="M${a} ${y - 240} ${Array.from({ length: 3 }, (_, i) => `Q${a + ((b - a) / 3) * (i + 0.5)} ${y - 170} ${a + ((b - a) / 3) * (i + 1)} ${y - 240}`).join(" ")}" stroke="#b8243c" stroke-width="14" fill="none" stroke-linecap="round"/>`;
  }
  return {
    background: "#efe4cf",
    layers: [
      { id: "wall", z: -4, parallax: 0.85, art: wall },
      { id: "ground", z: -2, parallax: 1, art: ground },
      ...(front ? [{ id: "front", z: 8, parallax: 1, art: front }] : []),
      { id: "screen", z: 9, parallax: 0, art: screenLayer("#fff2c8", 0.3) },
    ],
  };
}

// ---------------------------------------------------------------------------------------------- living room
export interface LivingOpts extends InteriorOpts {
  /** The sofa in the foreground (people stand behind it with `seated`). */
  sofa?: { x: number; w: number; color?: string };
  /** Scene x of the front door (an actor stands in its frame). */
  doorX?: number;
  /** "evening" (default: warm lamp light) or "day". */
  light?: "evening" | "day";
}
export function livingRoom(o: LivingOpts = {}): Panorama {
  const O = base(o), WB = O.wallBase, eve = (o.light ?? "evening") === "evening";
  const paper = eve ? "#e9c99a" : "#f3e2bf";
  let wall = wallFill(O, paper);
  for (let x = O.x0 - 400; x < O.x1 + 400; x += 90) wall += `<path d="M${x} -700 V${WB}" stroke="${tone(paper, 0.93)}" stroke-width="22"/>` + Array.from({ length: 12 }, (_, i) => `<circle cx="${x + 45}" cy="${-640 + i * 160}" r="7" fill="${tone(paper, 0.88)}"/>`).join("");
  wall += `<rect x="${O.x0 - 400}" y="${WB - 120}" width="${O.x1 - O.x0 + 800}" height="120" ${s("#8a5a3c")}/>`;
  // door (left), framed photos, a TV on a rack (right), a floor lamp
  const dx = o.doorX ?? 120;
  wall += `<rect x="${dx - 150}" y="${WB - 760}" width="300" height="760" ${s("#5e3a26", 6)}/><rect x="${dx - 126}" y="${WB - 736}" width="252" height="736" fill="${eve ? "#2b2440" : "#cfe3ee"}"/><circle cx="${dx + 100}" cy="${WB - 360}" r="10" fill="#e8c25a"/>`;
  for (const [fx, fy, w, h, c] of [[420, 260, 180, 140, "#a888c8"], [640, 220, 140, 180, "#3d8fe0"], [820, 280, 160, 120, "#e8665a"]] as const)
    wall += `<rect x="${fx}" y="${fy}" width="${w}" height="${h}" ${s("#c9a24a", 5)}/><rect x="${fx + 14}" y="${fy + 14}" width="${w - 28}" height="${h - 28}" fill="${c}" opacity="0.75"/><circle cx="${fx + w / 2}" cy="${fy + h / 2 - 6}" r="${Math.min(w, h) / 6}" fill="#f0c3a0"/>`;
  wall += `<rect x="1180" y="${WB - 420}" width="360" height="220" rx="12" ${s("#1d1a22", 6)}/><rect x="1196" y="${WB - 404}" width="328" height="188" fill="${eve ? "#5b6fd8" : "#7a8ad0"}" opacity="0.8"/><rect x="1150" y="${WB - 190}" width="420" height="70" ${s("#6b4a32")}/>`;
  wall += `<path d="M1040 ${WB} V${WB - 520}" stroke="${INK}" stroke-width="10"/><path d="M970 ${WB - 520} h140 l-30 -110 h-80 Z" ${s("#f7e7b0")}/>${eve ? `<circle cx="1040" cy="${WB - 560}" r="190" fill="#ffd98a" opacity="0.22"/>` : ""}`;
  let ground = perspectiveFloor(O, "boards", "#b0784a", "#9a6640");
  let front = "";
  if (o.sofa) {
    // the sofa BEHIND the seated actors (ground layer): backrest and arms frame their shoulders;
    // a coffee table in the FOREGROUND hides the legs, so standing-seated rigs read as sitting
    const { x, w } = o.sofa, c = o.sofa.color ?? "#5d6f8f", back = O.floor - 470, seat = O.floor - 200;
    ground += `<rect x="${x - w / 2}" y="${back}" width="${w}" height="${O.floor - back}" rx="46" ${s(c)}/>`;
    for (const k of [-1, 1]) ground += `<rect x="${x + k * (w / 2 + 10) - 60}" y="${seat - 120}" width="120" height="${O.floor - seat + 120}" rx="40" ${s(tone(c, 0.88))}/>`;
    ground += `<path d="M${x} ${back + 30} V${seat}" stroke="${tone(c, 0.8)}" stroke-width="6"/><rect x="${x - w / 2 + 10}" y="${seat}" width="${w - 20}" height="${O.floor - seat}" rx="20" ${s(tone(c, 0.92))}/>`;
    const tw = w * 0.9, top = O.floor - 230, bot = O.floor + 110;
    front += `<ellipse cx="${x}" cy="${bot}" rx="${tw * 0.6}" ry="30" fill="#2a1c14" opacity="0.25"/>`;
    front += `<path d="M${x - tw / 2} ${top + 30} L${x - tw / 2 + 30} ${bot} H${x + tw / 2 - 30} L${x + tw / 2} ${top + 30} Z" ${s("#8a5a3c")}/><path d="M${x - tw / 2 - 30} ${top + 30} h${tw + 60} l-20 -40 h${-tw - 20} Z" ${s("#b0784a")}/>`;
    front += `<rect x="${x - 150}" y="${top - 40}" width="110" height="34" rx="6" ${s("#e8665a", 2.4)}/><circle cx="${x + 120}" cy="${top - 22}" r="30" ${s("#f4f1ea", 2.4)}/><path d="M${x + 90} ${top - 28} q30 -60 60 0" fill="#78b87e" stroke="${INK}" stroke-width="2.4"/>`;
  }
  return {
    background: paper,
    layers: [
      { id: "wall", z: -4, parallax: 0.85, art: wall },
      { id: "ground", z: -2, parallax: 1, art: ground },
      ...(front ? [{ id: "front", z: 8, parallax: 1, art: front }] : []),
      { id: "screen", z: 9, parallax: 0, art: screenLayer(eve ? "#ffd9a0" : "#fff2c8", eve ? 0.4 : 0.28) },
    ],
  };
}

// ---------------------------------------------------------------------------------------------- aisle
export interface AisleOpts extends InteriorOpts {
  /** An end-cap gondola in the foreground at this scene x (someone hides behind it). */
  endCap?: number;
}
export function aisle(o: AisleOpts = {}): Panorama {
  const O = base(o), WB = O.wallBase;
  let wall = wallFill(O, "#f4f1ea");
  wall += `<rect x="${O.x0 - 400}" y="-700" width="${O.x1 - O.x0 + 800}" height="300" fill="#3fa36a"/>` + T(540, -500, 110, "#ffffff", "SUPERMERCADO");
  // the back wall shelves, 4 boards
  wall += `<rect x="-600" y="80" width="2280" height="${WB - 80}" ${s("#d8d2c4")}/>`;
  for (let r = 0; r < 4; r++) {
    const y = 300 + r * 230;
    wall += products(-580, y, 2240, 170, r * 3) + `<rect x="-600" y="${y}" width="2280" height="22" ${s("#9aa3b5", 2.4)}/>`;
    for (let x = -540; x < 1660; x += 320) wall += `<rect x="${x}" y="${y + 4}" width="70" height="18" fill="#f2c94c"/>`;
  }
  wall += `<rect x="220" y="140" width="640" height="90" rx="10" ${s("#e8665a")}/>` + T(540, 202, 52, "#ffffff", "OFERTA DO DIA");
  const ground = perspectiveFloor(O, "checks", "#e6e2dc", "#d4cfc6");
  let front = "";
  if (o.endCap !== undefined) {
    const x = o.endCap, top = O.floor - 520, bot = O.floor + 120;
    front += `<rect x="${x - 170}" y="${top}" width="340" height="${bot - top}" rx="10" ${s("#c9c2b4")}/>`;
    for (let r = 0; r < 3; r++) {
      const y = top + 150 + r * 180;
      front += products(x - 156, y, 312, 120, r + 5) + `<rect x="${x - 170}" y="${y}" width="340" height="20" ${s("#9aa3b5", 2.4)}/>`;
    }
    front += `<rect x="${x - 170}" y="${top - 70}" width="340" height="80" rx="10" ${s("#f2c94c")}/>` + T(x, top - 14, 46, "#23212f", "R$ 4,99");
  }
  return {
    background: "#f4f1ea",
    layers: [
      { id: "wall", z: -4, parallax: 0.85, art: wall },
      { id: "ground", z: -2, parallax: 1, art: ground },
      ...(front ? [{ id: "front", z: 8, parallax: 1, art: front }] : []),
      { id: "screen", z: 9, parallax: 0, art: screenLayer("#ffffff", 0.24) },
    ],
  };
}
