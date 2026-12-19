/**
 * EP02 outdoor sets in style D (same ink, line, cel light; floor line y = 1600), so the episodes stop
 * reusing the one square for every street beat (director's note: "cenários mais preenchidos, mais
 * diferentes"):
 *
 *   street(o)  a busy shopping street: a row of shop fronts (awnings, window displays, signs,
 *              flats with balconies above), sidewalk tiles, lamp posts, bins, plants and background
 *              passers-by; `night: true` lights the windows and lamps under a starry sky
 *   park(o)    a city park at sunset (or day): glowing sky and low sun, skyline, lake with
 *              reflections, round trees, lamp posts, flower beds, a winding path, bushes in front
 *
 * Every plane is filled edge to edge across x −700…2400 so any camera move finds detail.
 */
import { tone } from "./sets";
import type { Panorama } from "./setD";
import { INK, screenLayer } from "./interiors";

const LW = 3.4;
const s = (fill: string, w = LW) => `fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const T = (x: number, y: number, size: number, fill: string, text: string, w = 900) =>
  `<text x="${x}" y="${y}" font-family="Inter, DejaVu Sans, sans-serif" font-weight="${w}" font-size="${size}" text-anchor="middle" fill="${fill}">${text}</text>`;
const X0 = -900, X1 = 2600, FL = 1600;
/** Deterministic pseudo-random in [0, 1). */
const rnd = (i: number) => ((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1 + 1) % 1;

/** A simple background person (flat, no ink detail: they sit behind the haze). */
function walker(x: number, y: number, k: number, shirt: string, legs: string, hair: string, skin = "#e2a982", flip = false) {
  const f = flip ? -1 : 1;
  return `<g transform="translate(${x} ${y}) scale(${k * f} ${k})"><path d="M-14 0 l6 -120 h16 l6 120 h-10 l-4 -90 l-4 90 Z" fill="${legs}"/><rect x="-24" y="-230" width="48" height="118" rx="20" fill="${shirt}"/><path d="M24 -214 q22 40 10 92" stroke="${shirt}" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="0" cy="-262" r="30" fill="${skin}"/><path d="M-30 -268 q30 -46 60 0 q-30 -18 -60 0 Z" fill="${hair}"/></g>`;
}

// ---------------------------------------------------------------------------------------------- street
export interface StreetOpts { night?: boolean }
export function street(o: StreetOpts = {}): Panorama {
  const night = !!o.night;
  const dim = (c: string) => (night ? tone(c, 0.55) : c);
  // sky
  let sky = `<defs><linearGradient id="stSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? "#141a38" : "#7cc0ec"}"/><stop offset="1" stop-color="${night ? "#33406a" : "#d8eefa"}"/></linearGradient></defs>`;
  sky += `<rect x="${X0 - 800}" y="-900" width="${X1 - X0 + 1600}" height="1400" fill="url(#stSky)"/>`;
  if (night) { for (let i = 0; i < 70; i++) sky += `<circle cx="${X0 - 600 + rnd(i) * (X1 - X0 + 1200)}" cy="${-850 + rnd(i + 99) * 700}" r="${2 + rnd(i + 7) * 3}" fill="#ffffff" opacity="${0.5 + rnd(i + 3) * 0.5}"/>`; sky += `<circle cx="1500" cy="-560" r="70" fill="#f7f0de"/><circle cx="1475" cy="-575" r="62" fill="#141a38" opacity="0.15"/>`; }
  else for (let i = 0; i < 5; i++) { const cx = X0 + i * 800 + rnd(i) * 300, cy = -700 + rnd(i + 5) * 260; sky += `<ellipse cx="${cx}" cy="${cy}" rx="160" ry="36" fill="#ffffff"/><ellipse cx="${cx + 50}" cy="${cy - 26}" rx="90" ry="44" fill="#ffffff"/>`; }

  // shop fronts (back wall plane)
  const SHOPS: [string, string, string, string][] = [
    ["PADARIA", "#f2c94c", "#e8665a", "#f7e7b0"], ["BAZAR", "#7cc6b8", "#3d8fe0", "#e6f4f1"], ["SALÃO", "#f08fb0", "#a888c8", "#fbe3ec"],
    ["LANCHES", "#e7883a", "#c8324a", "#fde6c8"], ["PAPELARIA", "#9ec3dc", "#2f6e5a", "#eaf3f8"], ["SORVETES", "#b9a2d6", "#f2c94c", "#f1eafa"],
    ["ÓTICA", "#86b6a1", "#23324e", "#e6f2ec"], ["FLORES", "#f6d38a", "#3fa36a", "#fbf2de"],
  ];
  const WB = 1180; // the facades meet the sidewalk
  let wall = "";
  for (let x = X0, i = 0; x < X1; x += 440, i++) {
    const [name, c, aw, win] = SHOPS[i % SHOPS.length]!;
    const top = -500 - (i % 3) * 90;
    // building body + upper floor
    wall += `<rect x="${x}" y="${top}" width="440" height="${WB - top}" ${s(dim(c))}/>`;
    wall += `<rect x="${x - 6}" y="${top - 30}" width="452" height="40" ${s(dim(tone(c, 0.8)))}/>`;
    for (let w = 0; w < 2; w++) {
      const wx = x + 60 + w * 190, wy = top + 90;
      wall += `<rect x="${wx}" y="${wy}" width="130" height="170" rx="6" ${s(night ? (rnd(i * 3 + w) > 0.35 ? "#ffd98a" : "#2b2f55") : "#cfe3ee")}/><path d="M${wx + 65} ${wy} V${wy + 170} M${wx} ${wy + 80} H${wx + 130}" stroke="${INK}" stroke-width="3"/>`;
      wall += `<rect x="${wx - 14}" y="${wy + 170}" width="158" height="14" ${s(dim("#f4f1ea"), 2.4)}/>`;
      if ((i + w) % 3 === 0) wall += `<ellipse cx="${wx + 65}" cy="${wy + 168}" rx="60" ry="20" fill="${dim("#5f9e6a")}"/><circle cx="${wx + 30}" cy="${wy + 160}" r="8" fill="#e8665a"/><circle cx="${wx + 95}" cy="${wy + 158}" r="8" fill="#f7f5ef"/>`;
    }
    // balcony
    if (i % 2 === 0) { wall += `<rect x="${x + 40}" y="${top + 330}" width="360" height="14" ${s(dim("#5e3a26"), 2.4)}/>`; for (let b = 0; b < 12; b++) wall += `<path d="M${x + 50 + b * 30} ${top + 344} v60" stroke="${INK}" stroke-width="4"/>`; wall += `<rect x="${x + 40}" y="${top + 400}" width="360" height="10" ${s(dim("#5e3a26"), 2.4)}/>`; }
    // shop sign
    wall += `<rect x="${x + 40}" y="${WB - 560}" width="360" height="80" rx="10" ${s(night ? "#2b2440" : "#fbfaf6")}/>` + T(x + 220, WB - 504, 46, night ? "#ffd98a" : tone(aw, 0.8), name);
    // awning stripes
    let awn = `<path d="M${x + 20} ${WB - 470} h400 l30 90 h-460 Z" ${s(dim(aw))}/>`;
    for (let k = 0; k < 8; k++) awn += `<path d="M${x + 20 + k * 50} ${WB - 470} h25 l${8 + k * 0.5} 90 h-25 Z" fill="${dim("#ffffff")}" opacity="0.85"/>`;
    for (let k = 0; k < 9; k++) awn += `<path d="M${x - 10 + k * 51} ${WB - 380} q25 30 51 0" ${s(dim(aw), 2.4)}/>`;
    wall += awn;
    // window display with goods + door
    wall += `<rect x="${x + 30}" y="${WB - 340}" width="240" height="300" rx="6" ${s(night ? "#ffe7a8" : win)}/>`;
    for (let g = 0; g < 6; g++) wall += `<rect x="${x + 46 + (g % 3) * 74}" y="${WB - 300 + Math.floor(g / 3) * 120}" width="58" height="${60 + rnd(i * 6 + g) * 40}" rx="8" ${s(["#e8665a", "#f2c94c", "#3d8fe0", "#78b87e", "#f08fb0", "#a888c8"][(i + g) % 6]!, 2.4)}/>`;
    wall += `<path d="M${x + 50} ${WB - 330} l80 0 l-90 280 l-40 0 Z" fill="#ffffff" opacity="0.3"/>`;
    wall += `<rect x="${x + 300}" y="${WB - 330}" width="110" height="330" rx="6" ${s(dim(tone(aw, 0.7)))}/><rect x="${x + 314}" y="${WB - 312}" width="82" height="140" rx="4" fill="${night ? "#ffd98a" : "#cfe3ee"}"/><circle cx="${x + 392}" cy="${WB - 150}" r="7" fill="#e8c25a"/>`;
  }
  wall += `<rect x="${X0}" y="${WB - 12}" width="${X1 - X0}" height="24" ${s(dim("#9aa3b5"))}/>`;

  // background passers-by + a cyclist silhouette on the far sidewalk
  let mid = "";
  const P = ["#e8665a", "#3d8fe0", "#f2c94c", "#78b87e", "#a888c8", "#f08fb0", "#e7883a"], H = ["#2a1c14", "#5a3420", "#1d1a22", "#b0442e", "#e6e2dc"], S = ["#f0c3a0", "#c98a62", "#8d5a3b", "#e2a982"];
  for (let i = 0; i < 12; i++) mid += walker(X0 + 120 + i * 290 + rnd(i) * 80, WB + 70, 0.62 + rnd(i + 1) * 0.1, dim(P[i % P.length]!), dim(["#2e3a56", "#4a5568", "#6b4a32"][i % 3]!), H[i % H.length]!, S[i % S.length], i % 2 === 0);

  // sidewalk: big tiles in perspective toward the shop fronts
  let ground = `<rect x="${X0 - 400}" y="${WB}" width="${X1 - X0 + 800}" height="${FL + 600 - WB}" fill="${dim("#d8d2c4")}"/>`;
  for (let r = 0, y = WB + 30; y < FL + 500; r++, y += 40 + r * 22) ground += `<path d="M${X0 - 400} ${y} H${X1 + 400}" stroke="${dim("#bdb5a4")}" stroke-width="${3 + r}"/>`;
  for (let x = X0 - 400; x < X1 + 400; x += 160) ground += `<path d="M${540 + (x - 540) * 0.35} ${WB} L${540 + (x - 540) * 1.6} ${FL + 600}" stroke="${dim("#bdb5a4")}" stroke-width="4"/>`;
  // lamp posts, bins, a bench and planters along the far edge of the sidewalk
  for (let x = X0 + 200, i = 0; x < X1; x += 700, i++) {
    ground += `<rect x="${x - 9}" y="${WB - 520}" width="18" height="540" ${s("#3d4a5c")}/><path d="M${x - 34} ${WB - 520} h68 l-12 -50 h-44 Z" ${s(night ? "#ffe7a8" : "#f4f1ea")}/>`;
    if (night) ground += `<circle cx="${x}" cy="${WB - 540}" r="150" fill="#ffd98a" opacity="0.22"/><ellipse cx="${x}" cy="${WB + 60}" rx="200" ry="40" fill="#ffd98a" opacity="0.25"/>`;
    ground += i % 2 ? `<path d="M${x + 120} ${WB + 40} h70 l-8 -110 h-54 Z" ${s(dim("#3fa36a"))}/><rect x="${x + 112}" y="${WB - 80}" width="86" height="16" rx="6" ${s(dim("#2f6e5a"), 2.4)}/>`
      : `<path d="M${x + 110} ${WB + 30} h110 l-12 -70 h-86 Z" ${s(dim("#c98a62"))}/><circle cx="${x + 140}" cy="${WB - 60}" r="34" fill="${dim("#5f9e6a")}" stroke="${INK}" stroke-width="3"/><circle cx="${x + 190}" cy="${WB - 66}" r="38" fill="${dim("#78b87e")}" stroke="${INK}" stroke-width="3"/>`;
  }
  // foreground: a lamp post and a hydrant at the frame edges (parallax > 1 for depth)
  let front = `<rect x="-330" y="300" width="40" height="1700" ${s("#3d4a5c")}/><path d="M-380 300 h140 l-24 -90 h-92 Z" ${s(night ? "#ffe7a8" : "#f4f1ea")}/>`;
  if (night) front += `<circle cx="-310" cy="260" r="240" fill="#ffd98a" opacity="0.2"/>`;
  front += `<path d="M1380 1980 v-150 q0 -40 40 -40 h20 q40 0 40 40 v150 Z" ${s("#c8324a")}/><rect x="1360" y="1830" width="140" height="24" rx="8" ${s("#9a2238")}/>`;
  return {
    background: night ? "#141a38" : "#bfe0f4",
    layers: [
      { id: "sky", z: -5, parallax: 0.2, art: sky },
      { id: "wall", z: -4, parallax: 0.85, art: wall },
      { id: "mid", z: -3, parallax: 0.9, art: mid },
      { id: "ground", z: -2, parallax: 1, art: ground },
      { id: "front", z: 8, parallax: 1.2, art: front },
      { id: "screen", z: 9, parallax: 0, art: screenLayer(night ? "#8fa0ff" : "#fff6dc", night ? 0.5 : 0.26) },
    ],
  };
}

// ---------------------------------------------------------------------------------------------- park
export interface ParkOpts { light?: "dusk" | "day" }
export function park(o: ParkOpts = {}): Panorama {
  const dusk = (o.light ?? "dusk") === "dusk";
  const HZ = 1000;
  let sky = `<defs><linearGradient id="pkSky" x1="0" y1="0" x2="0" y2="1">${dusk ? `<stop offset="0" stop-color="#5b4a8a"/><stop offset="0.45" stop-color="#e8708a"/><stop offset="0.8" stop-color="#f6a65a"/><stop offset="1" stop-color="#f8d38a"/>` : `<stop offset="0" stop-color="#7cc0ec"/><stop offset="1" stop-color="#e2f2fb"/>`}</linearGradient>
    <radialGradient id="pkSun"><stop offset="0" stop-color="#fff4c8"/><stop offset="0.4" stop-color="#ffd27a" stop-opacity="0.8"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient></defs>`;
  sky += `<rect x="${X0 - 800}" y="-900" width="${X1 - X0 + 1600}" height="${HZ + 1000}" fill="url(#pkSky)"/>`;
  sky += `<circle cx="760" cy="${HZ - 160}" r="420" fill="url(#pkSun)"/><circle cx="760" cy="${HZ - 160}" r="110" fill="${dusk ? "#fff0b8" : "#ffffff"}" opacity="0.95"/>`;
  for (let i = 0; i < 6; i++) { const cx = X0 + i * 640 + rnd(i) * 200, cy = -520 + rnd(i + 3) * 380; sky += `<ellipse cx="${cx}" cy="${cy}" rx="${200}" ry="30" fill="${dusk ? "#f7b0a0" : "#ffffff"}" opacity="0.8"/><ellipse cx="${cx + 70}" cy="${cy - 22}" rx="110" ry="36" fill="${dusk ? "#fac6b0" : "#ffffff"}" opacity="0.8"/>`; }
  // skyline far away (no ink, hazy)
  let far = "";
  for (let x = X0 - 300, i = 0; x < X1 + 300; x += 110, i++) { const h = 120 + rnd(i) * 260; far += `<rect x="${x}" y="${HZ - 140 - h}" width="96" height="${h + 160}" fill="${dusk ? "#7a5a8a" : "#a8bccb"}" opacity="0.75"/>`; if (dusk) for (let w = 0; w < 4; w++) if (rnd(i * 4 + w) > 0.5) far += `<rect x="${x + 16 + (w % 2) * 40}" y="${HZ - 120 - h + Math.floor(w / 2) * 50}" width="20" height="24" fill="#ffd98a" opacity="0.8"/>`; }
  // lake with reflections + tree line on its far bank
  far += `<rect x="${X0 - 400}" y="${HZ - 40}" width="${X1 - X0 + 800}" height="140" fill="${dusk ? "#c86a8a" : "#7ab8d8"}"/>`;
  for (let i = 0; i < 18; i++) far += `<rect x="${600 + (rnd(i) - 0.5) * 500}" y="${HZ - 30 + i * 7}" width="${40 + rnd(i + 9) * 120}" height="4" fill="#fff0c8" opacity="0.7"/>`;
  for (let x = X0 - 300, i = 0; x < X1 + 300; x += 70, i++) far += `<circle cx="${x}" cy="${HZ - 60 - rnd(i) * 30}" r="${50 + rnd(i + 2) * 30}" fill="${dusk ? "#4a5a5a" : "#5f9e6a"}"/>`;
  // mid: big round trees, lamp posts, flower beds
  let mid = `<rect x="${X0 - 400}" y="${HZ + 90}" width="${X1 - X0 + 800}" height="400" fill="${dusk ? "#6a9a5a" : "#7cbf6a"}"/>`;
  for (let x = X0, i = 0; x < X1; x += 380, i++) {
    const tx = x + rnd(i) * 120, ty = HZ + 160;
    mid += `<path d="M${tx - 16} ${ty} l6 -200 h20 l6 200 Z" ${s("#8a5a3c")}/>`;
    for (const [dx, dy, r, c] of [[-70, -260, 110, "#4f8a52"], [60, -280, 120, "#5f9e6a"], [0, -360, 130, "#6aa874"]] as const) mid += `<circle cx="${tx + dx}" cy="${ty + dy}" r="${r}" ${s(dusk ? tone(c, 0.82) : c)}/>`;
    if (dusk) mid += `<circle cx="${tx + 40}" cy="${ty - 330}" r="80" fill="#f6a65a" opacity="0.18"/>`;
  }
  for (let x = X0 + 340, i = 0; x < X1; x += 760, i++) {
    mid += `<rect x="${x - 8}" y="${HZ - 260}" width="16" height="420" ${s("#3d4a5c")}/><circle cx="${x}" cy="${HZ - 280}" r="26" ${s(dusk ? "#ffe7a8" : "#f4f1ea")}/>`;
    if (dusk) mid += `<circle cx="${x}" cy="${HZ - 280}" r="90" fill="#ffd98a" opacity="0.3"/>`;
  }
  for (let x = X0 + 100; x < X1; x += 54) mid += `<circle cx="${x}" cy="${HZ + 200 + rnd(x) * 16}" r="16" fill="${["#e8665a", "#f2c94c", "#f7f5ef", "#f08fb0"][Math.floor(rnd(x + 1) * 4)]}"/>`;
  mid += walker(X0 + 300, HZ + 250, 0.5, "#e8665a", "#2e3a56", "#2a1c14") + walker(1900, HZ + 260, 0.48, "#3d8fe0", "#4a5568", "#5a3420", "#c98a62", true) + walker(-300, HZ + 255, 0.46, "#f2c94c", "#6b4a32", "#1d1a22", "#8d5a3b");
  // ground: lawn + a winding gravel path toward the lake
  let ground = `<rect x="${X0 - 400}" y="${HZ + 230}" width="${X1 - X0 + 800}" height="${FL + 600 - HZ}" fill="${dusk ? "#7aa862" : "#8ccf74"}"/>`;
  for (let i = 0; i < 160; i++) ground += `<path d="M${X0 - 300 + rnd(i) * (X1 - X0 + 600)} ${HZ + 260 + rnd(i + 50) * 900} l6 -18 l6 18" stroke="${dusk ? "#5f8a4a" : "#6aa858"}" stroke-width="4" fill="none"/>`;
  ground += `<path d="M${-200} ${FL + 600} C200 ${FL} 300 ${HZ + 500} 620 ${HZ + 230} L700 ${HZ + 230} C520 ${HZ + 520} 600 ${FL} ${1300} ${FL + 600} Z" fill="${dusk ? "#e0b88a" : "#e8d2a8"}" stroke="${INK}" stroke-width="${LW}"/>`;
  for (let i = 0; i < 40; i++) ground += `<circle cx="${200 + rnd(i) * 900}" cy="${HZ + 300 + rnd(i + 7) * 900}" r="${3 + rnd(i + 2) * 4}" fill="#c89a6a" opacity="0.6"/>`;
  // front: bushes with flowers at the bottom corners, a few leaves
  let front = "";
  for (const bx of [-420, 1300]) {
    front += `<circle cx="${bx}" cy="1980" r="200" ${s(dusk ? "#4f8a52" : "#5f9e6a")}/><circle cx="${bx + 170}" cy="2010" r="160" ${s(dusk ? "#5f9e6a" : "#6aa874")}/>`;
    for (let j = 0; j < 6; j++) front += `<circle cx="${bx - 80 + j * 60}" cy="${1850 + rnd(j + bx) * 60}" r="12" fill="${j % 2 ? "#e8665a" : "#f7f5ef"}"/>`;
  }
  return {
    background: dusk ? "#f6a65a" : "#bfe0f4",
    layers: [
      { id: "sky", z: -5, parallax: 0.2, art: sky },
      { id: "far", z: -4.5, parallax: 0.5, art: far },
      { id: "mid", z: -3, parallax: 0.85, art: mid },
      { id: "ground", z: -2, parallax: 1, art: ground },
      { id: "front", z: 8, parallax: 1.2, art: front },
      { id: "screen", z: 9, parallax: 0, art: screenLayer(dusk ? "#ffc89a" : "#fff6dc", dusk ? 0.42 : 0.26) },
    ],
  };
}
