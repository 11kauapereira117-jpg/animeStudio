/**
 * The world of "O herói que congelou o mundo": sets (arrays of depth layers) and props (SVG art),
 * all drawn in one illustrated language — flat fills with soft gradients, one dark ink, warm lit
 * windows against cool shadows, violet for Artur's power. Ground (where feet stand) is y = 1000.
 *
 * Rules that keep the rasterizer safe (see the meteor report): tiled art never uses `opacity`
 * (fill-opacity / stroke-opacity instead); no gradient or element ids are repeated across sets
 * (every id is prefixed by the set).
 */
import type { SceneDoc } from "@anime-studio/core";

export type Layer = NonNullable<SceneDoc["layers"]>[number];
export type Prop = Record<string, unknown>;

export const W = 720;
export const H = 1280;
export const GROUND = 1000;
export const INK = "#1d1a26";
export const VIOLET = "#9b6bff";

export const rect = (x: number, y: number, w: number, h: number, fill: string, extra = "") =>
  `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" fill="${fill}" ${extra}/>`;
const r = (v: number) => Math.round(v * 10) / 10;
/** Deterministic pseudo-random in [0, 1). */
export const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const ink = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------------------------------------------------------------------------------------------
// Building blocks
// ---------------------------------------------------------------------------------------------

/** A row of buildings (one tile of `period`), lit windows, optional neon signs. */
export function buildings(o: { period: number; base: number; minH: number; maxH: number; fill: string; fill2?: string; win: string; winOn: number; seed: number; signs?: string[]; line?: boolean }) {
  let x = 0, k = 0, s = "";
  while (x < o.period) {
    const w = Math.min(o.period - x, 140 + rnd(o.seed + k) * 170);
    const h = o.minH + rnd(o.seed + k + 50) * (o.maxH - o.minH);
    const top = o.base - h;
    const f = o.fill2 && rnd(o.seed + k + 9) > 0.5 ? o.fill2 : o.fill;
    s += rect(x, top, w + 1, h + 600, f, o.line ? ink(3) : "");
    if (rnd(o.seed + k + 7) > 0.55) s += rect(x + w * 0.15, top - 24, w * 0.22, 24, f) + `<path d="M${r(x + w * 0.7)} ${r(top)} v-50" stroke="${f}" stroke-width="5"/>`;
    const cols = Math.max(2, Math.floor(w / 36)), rows = Math.floor((h - 40) / 48);
    for (let rr = 0; rr < rows; rr++)
      for (let c = 0; c < cols; c++)
        if (rnd(o.seed * 7 + k * 31 + rr * 5 + c) < o.winOn)
          s += rect(x + 14 + c * ((w - 28) / cols), top + 26 + rr * 48, (w - 28) / cols - 10, 24, o.win, `fill-opacity="${(0.5 + rnd(rr + c + k) * 0.5).toFixed(2)}"`);
    if (o.signs && rnd(o.seed + k + 3) > 0.45) {
      const col = o.signs[k % o.signs.length];
      s += `<rect x="${r(x + 16)}" y="${r(top + 70)}" width="${r(w - 32)}" height="44" rx="8" fill="${col}" fill-opacity="0.85" ${ink(3)}/>`;
    }
    x += w;
    k++;
  }
  return s;
}

/** Soft cloud band (one tile). */
export function clouds(period: number, y0: number, spread: number, fill: string, op: number, seed: number, n = 6) {
  return Array.from({ length: n }, (_, i) => {
    const x = (i / n) * period + rnd(seed + i) * 120, y = y0 + rnd(seed + i + 40) * spread, s = 0.7 + rnd(seed + i + 80) * 0.8;
    return `<g transform="translate(${r(x)} ${r(y)}) scale(${s.toFixed(2)})" fill="${fill}" fill-opacity="${op}"><ellipse rx="170" ry="32"/><ellipse cx="-70" cy="-16" rx="90" ry="38"/><ellipse cx="50" cy="-24" rx="100" ry="46"/></g>`;
  }).join("");
}

/** Rain streaks for a tiled, scrolling layer (one 400 × 600 tile). */
export function rainTile(seed: number, n: number, len: number, w: number, color = "#cfe3ff", op = 0.55) {
  return Array.from({ length: n }, (_, i) => {
    const x = rnd(seed + i) * 400, y = rnd(seed + i + 500) * 600;
    return `<path d="M${r(x)} ${r(y)} l${r(-len * 0.12)} ${len}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-opacity="${op}"/>`;
  }).join("");
}

/** Frozen drops: short streaks turned into beads with a glint (time stopped). */
export function frozenDrops(seed: number, n: number, area: [number, number, number, number], size: number) {
  const [x0, y0, x1, y1] = area;
  return Array.from({ length: n }, (_, i) => {
    const x = x0 + rnd(seed + i) * (x1 - x0), y = y0 + rnd(seed + i + 900) * (y1 - y0), s = size * (0.6 + rnd(seed + i + 77) * 0.8);
    return `<g transform="translate(${r(x)} ${r(y)})"><path d="M0 ${r(-s * 2.2)} Q${r(s)} 0 0 ${r(s)} Q${r(-s)} 0 0 ${r(-s * 2.2)} Z" fill="#dcebff" fill-opacity="0.75" stroke="#ffffff" stroke-opacity="0.8" stroke-width="1.2"/><circle cx="${r(-s * 0.25)}" cy="${r(-s * 0.2)}" r="${r(s * 0.25)}" fill="#ffffff"/></g>`;
  }).join("");
}

// ---------------------------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------------------------

/** A city bus, side view, facing right, origin at the front bottom (on the road). Length 860. */
export function bus(color = "#d9563a") {
  const L = 860, Hh = 330;
  const wins = Array.from({ length: 6 }, (_, i) => rect(-L + 60 + i * 120, -Hh + 50, 100, 90, "#9cc3d8", `rx="8" ${ink(3)}`)).join("");
  const heads = Array.from({ length: 6 }, (_, i) => `<circle cx="${-L + 110 + i * 120}" cy="${-Hh + 118}" r="16" fill="#2a2a38" fill-opacity="0.55"/>`).join("");
  return `<g>
    <path d="M${-L} -40 V${-Hh + 20} Q${-L} ${-Hh} ${-L + 20} ${-Hh} H-60 Q0 ${-Hh} 0 ${-Hh + 60} V-40 Z" fill="${color}" ${ink(5)}/>
    ${rect(-L, -Hh + 170, L, 26, "#f2e6d0")}${wins}${heads}
    <path d="M-70 ${-Hh + 40} H-8 V-150 H-70 Z" fill="#aed3e6" ${ink(3)}/>
    ${rect(-L + 30, -120, 70, 110, "#2a2a38", `rx="6"`)}${rect(-L / 2 - 40, -230, 80, 200, "#2a2a38", `fill-opacity="0.85" rx="6"`)}
    <circle cx="-8" cy="-70" r="16" fill="#fff6c8" ${ink(3)}/>
    ${rect(-L - 6, -46, L + 12, 18, "#3a3a44", `rx="9"`)}
    ${[-L + 150, -170].map((x) => `<circle cx="${x}" cy="-12" r="52" fill="#25232c" ${ink(4)}/><circle cx="${x}" cy="-12" r="22" fill="#8a8a96"/>`).join("")}
    <text x="${-L + 40}" y="${-Hh + 36}" font-family="Helvetica, Arial" font-size="26" font-weight="800" fill="#fff">CENTRO 214</text>
  </g>`;
}

/** A small car, side view, facing right, origin at the front bottom. */
export function car(color = "#3f7fbf", len = 420) {
  return `<g>
    <path d="M${-len} -36 V-110 Q${-len} -130 ${-len + 30} -132 L${-len * 0.72} -138 L${-len * 0.55} -210 Q${-len * 0.5} -222 ${-len * 0.4} -222 H${-len * 0.22} Q${-len * 0.12} -222 ${-len * 0.06} -150 L-30 -140 Q0 -132 0 -100 V-36 Z" fill="${color}" ${ink(4)}/>
    <path d="M${-len * 0.66} -142 L${-len * 0.52} -204 H${-len * 0.36} V-142 Z M${-len * 0.32} -142 V-204 H${-len * 0.22} Q${-len * 0.15} -204 ${-len * 0.1} -142 Z" fill="#a8d0e6" ${ink(3)}/>
    <circle cx="-14" cy="-108" r="11" fill="#fff4c2" ${ink(2.5)}/>
    ${[-len * 0.78, -len * 0.22].map((x) => `<circle cx="${r(x)}" cy="-30" r="38" fill="#25232c" ${ink(4)}/><circle cx="${r(x)}" cy="-30" r="15" fill="#9a9aa6"/>`).join("")}
  </g>`;
}

/** A dropped phone (origin at its centre). */
export const phone = () => `<g><rect x="-17" y="-30" width="34" height="60" rx="6" fill="#22202a" ${ink(2.5)}/><rect x="-13" y="-24" width="26" height="46" rx="3" fill="#7fd3ff"/><path d="M-9 -16 h18 M-9 -8 h12" stroke="#ffffff" stroke-width="3" stroke-opacity="0.8"/></g>`;

/** A wall clock (origin at the centre). Hands are separate props for animation. */
export const clockFace = (rad = 60, face = "#f5efe2", rim = "#3b2f2a", glow = "") => `<g>${glow ? `<circle r="${rad * 1.6}" fill="${glow}" fill-opacity="0.25"/>` : ""}<circle r="${rad}" fill="${face}" stroke="${rim}" stroke-width="${rad * 0.12}"/>
  ${Array.from({ length: 12 }, (_, i) => `<path d="M0 ${r(-rad * 0.8)} V${r(-rad * (i % 3 ? 0.7 : 0.6))}" stroke="${INK}" stroke-width="${i % 3 ? 2 : 4}" transform="rotate(${i * 30})"/>`).join("")}<circle r="${r(rad * 0.08)}" fill="${INK}"/></g>`;
export const hand = (len: number, w: number, color = INK) => `<path d="M0 ${r(len * 0.15)} V${r(-len)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;

/** A framed photo of people (simplified heads), origin at the centre. */
export interface Face { skin: string; hair: string; shirt: string; small?: boolean; style?: "spiky" | "short" | "tied" }
export function photo(faces: Face[], w = 150, h = 110, frame = "#6b4a32", bg = "#9cc7d9", id = "p") {
  const step = w / (faces.length + 1);
  const heads = faces.map((f, i) => {
    if (f.skin === "none") return "";
    const x = -w / 2 + step * (i + 1), s = f.small ? 0.75 : 1, y = h / 2 - (f.small ? 22 : 30);
    const hair = f.style === "spiky" ? `<path d="M${-17 * s} ${-6 * s} l-4 -18 l9 6 l4 -16 l7 14 l7 -14 l3 16 l9 -6 l-4 18 Z" fill="${f.hair}"/>`
      : f.style === "tied" ? `<path d="M${-17 * s} -2 Q0 ${-30 * s} ${17 * s} -2 Z" fill="${f.hair}"/><circle cx="${16 * s}" cy="${-14 * s}" r="${7 * s}" fill="${f.hair}"/>`
      : `<path d="M${-17 * s} 0 Q0 ${-30 * s} ${17 * s} 0 Z" fill="${f.hair}"/>`;
    return `<g id="${id}-f${i}" transform="translate(${r(x)} ${r(y)})"><path d="M${-24 * s} ${30 * s} Q0 ${-4 * s} ${24 * s} ${30 * s} Z" fill="${f.shirt}"/><circle cy="${-12 * s}" r="${15 * s}" fill="${f.skin}"/>${hair.replace(/<path d="M/, `<path transform="translate(0 ${-12 * s})" d="M`)}<path d="M${-5 * s} ${-10 * s} h2 M${4 * s} ${-10 * s} h2" stroke="${INK}" stroke-width="2"/><path d="M${-4 * s} ${-3 * s} q4 3 8 0" stroke="${INK}" stroke-width="1.5" fill="none"/></g>`;
  }).join("");
  return `<g><rect x="${-w / 2 - 10}" y="${-h / 2 - 10}" width="${w + 20}" height="${h + 20}" rx="4" fill="${frame}" ${ink(3)}/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${bg}"/>
    <rect x="${-w / 2}" y="${h / 6}" width="${w}" height="${h / 3}" fill="#7fae6a"/>${heads}<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#fff6dc" fill-opacity="0.12"/></g>`;
}

/** A train car or locomotive, side view, origin at the front bottom (on the rail), facing right. */
export function trainCar(kind: "loco" | "coach", seed = 1, len = 680) {
  const Hh = 300;
  const body = kind === "loco"
    ? `<path d="M${-len} -40 V${-Hh} H-120 Q-20 ${-Hh} 0 ${-Hh + 120} V-40 Z" fill="#2f5f8a" ${ink(5)}/>${rect(-len, -Hh + 160, len, 24, "#f0c233")}
       <path d="M-150 ${-Hh + 30} H-60 Q-30 ${-Hh + 40} -20 ${-Hh + 110} H-150 Z" fill="#a9d3e8" ${ink(3)}/>
       ${rect(-260, -Hh + 40, 80, 210, "#24364a", `rx="6" ${ink(3)}`)}<circle cx="-14" cy="-90" r="18" fill="#fff4c2" ${ink(3)}/>`
    : `<path d="M${-len} -40 V${-Hh + 14} Q${-len} ${-Hh} ${-len + 14} ${-Hh} H-14 Q0 ${-Hh} 0 ${-Hh + 14} V-40 Z" fill="#3b6f9a" ${ink(5)}/>${rect(-len, -Hh + 160, len, 24, "#f0c233")}`;
  const nWin = kind === "loco" ? 2 : 6;
  const wins = Array.from({ length: nWin }, (_, i) => {
    const x = -len + 40 + i * ((kind === "loco" ? len - 340 : len - 80) / nWin);
    const ww = (kind === "loco" ? len - 340 : len - 80) / nWin - 22;
    // passengers: head-and-shoulder silhouettes in a few tones
    const pax = [0, 1].map((j) => {
      const px = x + ww * (0.3 + j * 0.42), tone = ["#4a3b52", "#5a4a3a", "#3a4a5a", "#6a5040"][Math.floor(rnd(seed * 13 + i * 3 + j) * 4)];
      return rnd(seed + i * 7 + j) > 0.25 ? `<path d="M${r(px - 22)} ${-Hh + 140} Q${r(px)} ${-Hh + 96} ${r(px + 22)} ${-Hh + 140} Z" fill="${tone}"/><circle cx="${r(px)}" cy="${-Hh + 92}" r="15" fill="${tone}"/>` : "";
    }).join("");
    return `${rect(x, -Hh + 46, ww, 96, "#bfe0ef", `rx="8"`)}${pax}${rect(x, -Hh + 46, ww, 96, "none", `rx="8" ${ink(3)}`)}`;
  }).join("");
  const bogies = [-len + 120, -140].map((x) => `${rect(x - 90, -56, 180, 26, "#2a2a32", `rx="6"`)}<g class="wheel"><circle cx="${x - 50}" cy="-22" r="26" fill="#2a2a32" ${ink(3)}/><circle cx="${x + 50}" cy="-22" r="26" fill="#2a2a32" ${ink(3)}/></g>`).join("");
  return `<g>${body}${wins}${bogies}</g>`;
}

/** A train wheel for the close-up (origin at the axle). Spokes drawn so a rotation reads. */
export const bigWheel = (rad = 200) => `<g><circle r="${rad}" fill="#3a3a44" ${ink(6)}/><circle r="${rad * 0.86}" fill="#55555f"/>
  ${Array.from({ length: 6 }, (_, i) => `<rect x="${-rad * 0.06}" y="${-rad * 0.82}" width="${rad * 0.12}" height="${rad * 0.82}" fill="#3a3a44" transform="rotate(${i * 60})"/>`).join("")}
  <circle r="${rad * 0.22}" fill="#2a2a32" ${ink(4)}/><circle r="${rad * 0.08}" fill="#8a8a96"/><circle r="${rad * 0.93}" fill="none" stroke="#8a8a96" stroke-width="6"/></g>`;

/** The emergency brake lever (origin at its pivot; handle up when rotation = 0). */
export const lever = () => `<g><rect x="-10" y="-220" width="20" height="220" rx="8" fill="#b8b8c2" ${ink(4)}/><rect x="-34" y="-252" width="68" height="40" rx="14" fill="#d9302a" ${ink(4)}/><circle r="22" fill="#4a4a54" ${ink(4)}/></g>`;

/** A billboard or a TV screen with a face and a caption (origin at the centre). */
export function screen(w: number, h: number, face: Face, caption: string, bg = "#2b3d6b", id = "s") {
  return `<g><rect x="${-w / 2 - 12}" y="${-h / 2 - 12}" width="${w + 24}" height="${h + 24}" rx="10" fill="#15131c" ${ink(4)}/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${bg}"/>
    <g transform="translate(${-w * 0.25} ${h * 0.08}) scale(${h / 120})"><path d="M-40 52 Q0 -8 40 52 Z" fill="${face.shirt}"/><circle cy="-6" r="28" fill="${face.skin}"/><path d="M-28 -12 Q0 -54 28 -12 Z" fill="${face.hair}"/><circle cx="-10" cy="-6" r="4" fill="${INK}"/><circle cx="10" cy="-6" r="4" fill="${INK}"/><ellipse cy="12" rx="9" ry="7" fill="#5a2028"/></g>
    <text x="${w * 0.22}" y="${-h * 0.06}" text-anchor="middle" font-family="Helvetica, Arial" font-weight="900" font-size="${h * 0.14}" fill="#ffd23f">${caption.split("|")[0]}</text>
    <text x="${w * 0.22}" y="${h * 0.16}" text-anchor="middle" font-family="Helvetica, Arial" font-weight="900" font-size="${h * 0.14}" fill="#ffffff">${caption.split("|")[1] ?? ""}</text>
    <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="url(#${id}-scan)" fill-opacity="0.15"/>
    <defs><pattern id="${id}-scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000"/></pattern></defs></g>`;
}

/** Flames (origin at the base): three tongues; a flicker is a scale track on the prop. */
export const flames = (s = 1) => `<g transform="scale(${s})"><path d="M-90 0 Q-110 -90 -50 -150 Q-60 -90 -20 -70 Q-20 -170 30 -230 Q20 -140 60 -110 Q70 -160 100 -170 Q120 -80 90 0 Z" fill="#ff7a2a" ${ink(3)}/>
  <path d="M-60 0 Q-70 -60 -30 -100 Q-30 -60 0 -50 Q0 -120 30 -160 Q30 -90 55 -70 Q80 -40 60 0 Z" fill="#ffb02e"/><path d="M-30 0 Q-30 -40 0 -70 Q10 -40 30 -30 Q40 -10 30 0 Z" fill="#fff0a0"/></g>`;

/** A door seen from outside, DW × DH (origin at the hinge, bottom); scale [k, 1] with k < 1 opens it. */
export const DW = 240, DH = 660;
export const door = (color = "#7a4a2e") => `<g><rect x="0" y="${-DH}" width="${DW}" height="${DH}" fill="${color}" ${ink(5)}/><rect x="30" y="${-DH + 40}" width="${DW - 60}" height="250" fill="none" stroke="#5a3420" stroke-width="7"/><rect x="30" y="-320" width="${DW - 60}" height="270" fill="none" stroke="#5a3420" stroke-width="7"/><circle cx="${DW - 30}" cy="-330" r="13" fill="#e8c860" ${ink(3)}/></g>`;

// ---------------------------------------------------------------------------------------------
// Sets: each returns depth layers. Parallax: sky ≈ 0.1, far 0.3–0.4, mid 0.6, set 0.85–1, fg > 1.
// ---------------------------------------------------------------------------------------------

/** A rainy evening avenue: overcast sky, towers, a shop row, the road with a zebra crossing. */
export function avenue(night = false): Layer[] {
  const sky = night ? ["#0c1024", "#1b2448", "#3a3f6a"] : ["#3c4a66", "#6a7690", "#a4aab8"];
  return [
    { id: "av-sky", art: `<defs><linearGradient id="av-skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="0.6" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient></defs>${rect(-600, -2400, 1800, 3600, "url(#av-skyg)")}`, tile: { x: 1800 }, z: -10, parallax: 0.1 },
    { id: "av-cloud", art: clouds(1800, -300, 260, night ? "#2a3050" : "#56607a", 0.7, 5), tile: { x: 1800 }, z: -9.5, parallax: 0.2 },
    { id: "av-far", art: buildings({ period: 1500, base: 860, minH: 300, maxH: 700, fill: night ? "#1c2140" : "#5a6480", win: night ? "#ffd98f" : "#d9e2ee", winOn: night ? 0.3 : 0.12, seed: 3 }), tile: { x: 1500 }, z: -8, parallax: 0.35 },
    { id: "av-mid", art: buildings({ period: 1700, base: 900, minH: 420, maxH: 980, fill: night ? "#14172c" : "#444c64", fill2: night ? "#1a1e36" : "#4d5670", win: "#ffd98f", winOn: night ? 0.35 : 0.2, seed: 17, signs: night ? ["#ff4f8b", "#4fd8ff", "#ffd23f"] : undefined }), tile: { x: 1700 }, z: -6, parallax: 0.6 },
    {
      id: "av-shops",
      art: [0, 1, 2].map((i) => {
        const x = i * 300, c = ["#6b5a7a", "#5a6a72", "#7a6252"][i];
        return `${rect(x, 560, 300, 360, c, ink(3))}${rect(x + 24, 680, 252, 170, night ? "#ffcf7a" : "#bcd4e0", `fill-opacity="0.85" ${ink(3)}`)}${rect(x + 14, 630, 272, 34, ["#c84a5a", "#3f8f8a", "#d9a23a"][i], ink(3))}`;
      }).join("") + rect(0, 900, 900, 30, "#3a3446"),
      tile: { x: 900 }, z: -4, parallax: 0.85,
    },
    {
      id: "av-road",
      art: `${rect(0, 930, 800, 70, "#8d8a96")}<path d="M0 930 H800" ${ink(4)}/>${rect(0, 1000, 800, 20, "#b7b3be")}<path d="M0 1000 H800 M0 1020 H800" ${ink(3)}/>
        ${rect(0, 1020, 800, 600, night ? "#2a2a38" : "#3d3c48")}${Array.from({ length: 5 }, (_, i) => rect(40 + i * 160, 1030, 90, 220, "#e8e6ee", `fill-opacity="0.85"`)).join("")}
        ${rect(0, 1250, 800, 400, night ? "#26263a" : "#383744")}<path d="M0 1270 h800" stroke="#ffffff" stroke-opacity="0.18" stroke-width="6"/>`,
      tile: { x: 800 }, z: -2, parallax: 1,
    },
  ];
}

/** Rain as two scrolling tiled layers (far, near). Stop them with the `scroll` action (speed 0). */
export function rain(prefix: string, near = true): Layer[] {
  return [
    { id: `${prefix}-rainFar`, art: rainTile(41, 60, 34, 1.6, "#d8e6ff", 0.4), tile: { x: 400, y: 600 }, scroll: [-120, 1300], z: -1, parallax: 0.7 },
    ...(near ? [{ id: `${prefix}-rainNear`, art: rainTile(77, 22, 70, 3, "#e8f0ff", 0.5), tile: { x: 400, y: 600 }, scroll: [-200, 2100], z: 20, parallax: 1.35 } as Layer] : []),
  ];
}

/** A railway bridge over a valley in daylight. The deck (rail top) is at y = 1000; a broken span from GAP[0] to GAP[1]. */
export const GAP: [number, number] = [2600, 3050];
export function bridge(): Layer[] {
  const truss = (x0: number, x1: number) => {
    let s = "";
    for (let x = x0; x < x1; x += 160) s += `<path d="M${x} 1000 L${x + 80} 880 L${x + 160} 1000" fill="none" stroke="#7a3a2a" stroke-width="12"/>`;
    return `${s}<path d="M${x0} 880 H${x1}" stroke="#7a3a2a" stroke-width="14"/><path d="M${x0} 1000 H${x1}" stroke="#5a2a20" stroke-width="22"/>`;
  };
  const deck = (x0: number, x1: number) => `${rect(x0, 1000, x1 - x0, 44, "#6a5a52", ink(3))}${rect(x0, 992, x1 - x0, 10, "#9a9aa6")}${truss(x0, x1)}`;
  return [
    { id: "br-sky", art: `<defs><linearGradient id="br-skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f8fd8"/><stop offset="0.7" stop-color="#9fd0f0"/><stop offset="1" stop-color="#e6f4ff"/></linearGradient></defs>${rect(-600, -2400, 1800, 3800, "url(#br-skyg)")}`, tile: { x: 1800 }, z: -10, parallax: 0.1 },
    { id: "br-cloud", art: clouds(1800, 100, 300, "#ffffff", 0.85, 9), tile: { x: 1800 }, z: -9, parallax: 0.2 },
    { id: "br-hills", art: `<path d="M0 900 Q200 640 420 820 Q640 600 900 800 Q1150 620 1400 860 L1400 1600 L0 1600 Z" fill="#7fa6b8"/><path d="M0 980 Q300 820 600 960 Q900 800 1200 950 L1400 900 L1400 1600 L0 1600 Z" fill="#5f8f7a"/>`, tile: { x: 1400 }, z: -8, parallax: 0.35 },
    { id: "br-river", art: `${rect(0, 1150, 1200, 900, "#3f7fa8")}${Array.from({ length: 10 }, (_, i) => `<path d="M${(i * 137) % 1200} ${1200 + (i * 53) % 400} h${60 + (i % 3) * 30}" stroke="#bfe0f2" stroke-width="4" stroke-opacity="0.7"/>`).join("")}`, tile: { x: 1200 }, z: -7, parallax: 0.6 },
    {
      id: "br-deck",
      art: `${deck(-3000, GAP[0])}${deck(GAP[1], 7000)}
        <path d="M${GAP[0]} 1000 l30 22 l-18 12 l26 20 L${GAP[0] - 10} 1060 Z" fill="#6a5a52" ${ink(3)}/><path d="M${GAP[1]} 1000 l-24 26 l20 10 l-30 24 L${GAP[1] + 10} 1060 Z" fill="#6a5a52" ${ink(3)}/>
        <path d="M${GAP[0]} 996 q60 40 70 140" fill="none" stroke="#9a9aa6" stroke-width="8"/><path d="M${GAP[1]} 996 q-50 50 -40 160" fill="none" stroke="#9a9aa6" stroke-width="8"/>
        ${[-2400, -800, 800, 2200, 3600, 5200].map((x) => rect(x - 50, 1040, 100, 900, "#7a6a60", ink(4))).join("")}`,
      z: -3, parallax: 1,
    },
  ];
}

/** The station platform in daylight: canopy, pillars, a sign, a waiting train behind. */
export function station(): Layer[] {
  return [
    { id: "st-sky", art: `<defs><linearGradient id="st-skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6aa6e0"/><stop offset="1" stop-color="#d8ecf8"/></linearGradient></defs>${rect(-600, -2400, 1800, 3600, "url(#st-skyg)")}`, tile: { x: 1800 }, z: -10, parallax: 0.1 },
    { id: "st-far", art: buildings({ period: 1500, base: 760, minH: 200, maxH: 500, fill: "#9aaabb", win: "#e8f0f6", winOn: 0.15, seed: 31 }), tile: { x: 1500 }, z: -8, parallax: 0.35 },
    { id: "st-train", art: `<g transform="translate(700 860)">${trainCar("coach", 5)}</g><g transform="translate(1400 860)">${trainCar("coach", 9)}</g><g transform="translate(2100 860)">${trainCar("coach", 3)}</g>${rect(0, 860, 2100, 20, "#4a4a52")}`, tile: { x: 2100 }, z: -6, parallax: 0.75 },
    {
      id: "st-canopy",
      art: `${rect(0, 280, 900, 60, "#3d4a5a", ink(4))}${rect(0, 340, 900, 18, "#2a3440")}${[100, 550].map((x) => rect(x, 340, 34, 660, "#4a5a6a", ink(3))).join("")}
        <g transform="translate(330 420)"><rect x="-130" y="-30" width="260" height="60" rx="8" fill="#1f3d6b" ${ink(3)}/><text y="12" text-anchor="middle" font-family="Helvetica, Arial" font-size="30" font-weight="800" fill="#ffffff">ESTAÇÃO CENTRAL</text></g>`,
      tile: { x: 900 }, z: -4, parallax: 0.92,
    },
    { id: "st-floor", art: `${rect(0, 990, 800, 30, "#e0c84a")}${rect(0, 1020, 800, 700, "#b9b2a8")}<path d="M0 990 H800 M0 1020 H800" ${ink(3)}/>${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 100} 1020 l-40 300" stroke="#a39c92" stroke-width="3"/>`).join("")}`, tile: { x: 800 }, z: -2, parallax: 1 },
  ];
}

/** Artur's bedroom at night: a wall with photos and a clock, a window on the city, a bed and a lamp. */
export function bedroom(id = "bd", wall = "#3a3550", lamp = true): Layer[] {
  return [
    { id: `${id}-wall`, art: `${rect(-1200, -600, 3200, 1700, wall)}${Array.from({ length: 30 }, (_, i) => `<path d="M${-1200 + i * 110} -600 V1000" stroke="#000000" stroke-opacity="0.08" stroke-width="40"/>`).join("")}${rect(-1200, 960, 3200, 40, "#2a2638")}`, z: -10, parallax: 1 },
    {
      id: `${id}-window`,
      art: `<g transform="translate(-80 260)"><rect x="-150" y="-180" width="300" height="360" fill="#101a3a" ${ink(6)}/>${buildings({ period: 300, base: 180, minH: 120, maxH: 300, fill: "#1c2648", win: "#ffd98f", winOn: 0.3, seed: 11 }).replace(/<rect x="/g, '<rect x="').replace(/^/, '<g transform="translate(-150 0)">') + "</g>"}<path d="M0 -180 V180 M-150 0 H150" ${ink(8)}/><rect x="-170" y="180" width="340" height="24" fill="#5a4a3a" ${ink(4)}/></g>`,
      z: -9, parallax: 1,
    },
    { id: `${id}-floor`, art: `${rect(-1200, 1000, 3200, 800, "#5a4636")}${Array.from({ length: 24 }, (_, i) => `<path d="M${-1200 + i * 140} 1000 l-60 600" stroke="#4a382a" stroke-width="4"/>`).join("")}<path d="M-1200 1000 H2000" ${ink(4)}/>`, z: -8, parallax: 1 },
    ...(lamp ? [{ id: `${id}-lamp`, art: `<g transform="translate(560 1000)"><rect x="-60" y="-200" width="120" height="200" fill="#6a4a36" ${ink(4)}/><path d="M-10 -200 V-300" stroke="${INK}" stroke-width="8"/><path d="M-50 -360 H40 L60 -300 H-70 Z" fill="#f2d28a" ${ink(4)}/></g>`, z: -7, parallax: 1 } as Layer] : []),
  ];
}

/** Davi's room: brighter, posters, a small bed, toys, a wall clock. */
export function daviRoom(): Layer[] {
  return [
    { id: "dv-wall", art: `${rect(-1400, -600, 3600, 1700, "#4f6f8f")}${Array.from({ length: 40 }, (_, i) => `<circle cx="${-1400 + (i * 97) % 3600}" cy="${-400 + ((i * 61) % 1300)}" r="5" fill="#ffffff" fill-opacity="0.18"/>`).join("")}${rect(-1400, 960, 3600, 40, "#2f4a64")}`, z: -10, parallax: 1 },
    {
      id: "dv-deco",
      art: `<g transform="translate(-260 360)"><rect x="-90" y="-120" width="180" height="240" fill="#f2c233" ${ink(4)}/><circle cy="-20" r="56" fill="#e2584a"/><path d="M-50 70 H50" stroke="${INK}" stroke-width="10"/><text y="100" text-anchor="middle" font-family="Helvetica, Arial" font-weight="900" font-size="28" fill="${INK}">HERÓI</text></g>
        <g transform="translate(980 340)"><rect x="-100" y="-80" width="200" height="160" fill="#a8d8f0" ${ink(4)}/><path d="M-100 40 Q-40 -30 0 20 Q40 -20 100 30 V80 H-100 Z" fill="#6aa86a"/></g>
        <g transform="translate(980 800)"><rect x="-180" y="0" width="360" height="180" fill="#3a6aa8" ${ink(4)}/><rect x="-180" y="-60" width="80" height="60" fill="#e9e4da" ${ink(3)}/><rect x="-200" y="-10" width="400" height="30" fill="#ffffff" ${ink(4)}/></g>
        <g transform="translate(230 960)"><rect x="-60" y="-80" width="120" height="80" fill="#e2584a" ${ink(4)}/><circle cx="-30" cy="-100" r="22" fill="#f2c233" ${ink(3)}/></g>`,
      z: -9, parallax: 1,
    },
    { id: "dv-floor", art: `${rect(-1400, 1000, 3600, 800, "#8a6a4c")}${Array.from({ length: 26 }, (_, i) => `<path d="M${-1400 + i * 140} 1000 l-60 600" stroke="#7a5c40" stroke-width="4"/>`).join("")}<ellipse cx="500" cy="1090" rx="300" ry="40" fill="#c84a5a" fill-opacity="0.6"/><path d="M-1400 1000 H2200" ${ink(4)}/>`, z: -8, parallax: 1 },
  ];
}

/** The family house at dusk, seen from the street: facade, a lit window, the door frame. The
 *  hallway behind the door is drawn inside the doorway (the childhood photo is a prop, see PHOTO).
 *  Door hinge at DOOR, doorway DW × DH. */
export const DOOR: [number, number] = [900, 1000];
export const PHOTO: [number, number] = [DOOR[0] + 70, DOOR[1] - 430];
export function houseFront(): Layer[] {
  const [dx, dy] = DOOR;
  return [
    { id: "hf-sky", art: `<defs><linearGradient id="hf-skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e2a5a"/><stop offset="0.55" stop-color="#b8567a"/><stop offset="1" stop-color="#f2a25a"/></linearGradient></defs>${rect(-600, -2400, 1800, 3600, "url(#hf-skyg)")}`, tile: { x: 1800 }, z: -10, parallax: 0.1 },
    { id: "hf-far", art: `<path d="M0 760 Q300 640 600 740 Q900 660 1200 760 V1600 H0 Z" fill="#3a2e52"/>`, tile: { x: 1200 }, z: -8, parallax: 0.35 },
    {
      id: "hf-hall",
      art: `${rect(dx, dy - DH, DW, DH, "#f2c98a")}${rect(dx, dy - 90, DW, 90, "#b88a5a")}<path d="M${dx + DW} ${dy - DH} l-50 50 V${dy - 80} l50 80 Z" fill="#d9a86a"/>${rect(dx + 20, dy - 360, 110, 12, "#8a5a3a")}`,
      z: -5, parallax: 1,
    },
    {
      id: "hf-house",
      art: `<path fill-rule="evenodd" d="M${dx - 900} ${dy} V${dy - 900} L${dx + 120} ${dy - 1300} L${dx + 1140} ${dy - 900} V${dy} Z M${dx} ${dy} V${dy - DH} H${dx + DW} V${dy} Z" fill="#c9a27a" ${ink(5)}/>
        <path d="M${dx - 980} ${dy - 870} L${dx + 120} ${dy - 1330} L${dx + 1220} ${dy - 870}" fill="none" stroke="#6a3a2a" stroke-width="44" stroke-linejoin="round"/>
        <g transform="translate(${dx - 450} ${dy - 520})"><rect x="-170" y="-150" width="340" height="300" fill="#ffd88a" ${ink(5)}/><path d="M0 -150 V150 M-170 0 H170" ${ink(7)}/><rect x="-190" y="150" width="380" height="26" fill="#8a5a3a" ${ink(3)}/></g>
        <rect x="${dx - 20}" y="${dy - DH - 26}" width="${DW + 40}" height="26" fill="#8a5a3a" ${ink(3)}/>
        ${rect(dx - 60, dy - 20, DW + 120, 20, "#9a9088", ink(3))}
        <g transform="translate(${dx + 560} ${dy})"><path d="M-60 0 Q-90 -150 0 -200 Q90 -150 60 0 Z" fill="#4f7a3a" ${ink(3)}/>${rect(-54, -46, 108, 46, "#a8643a", ink(3))}</g>`,
      z: -3, parallax: 1,
    },
    { id: "hf-ground", art: `${rect(0, 1000, 1000, 800, "#6a6270")}<path d="M0 1000 H1000" ${ink(4)}/>${rect(0, 1100, 1000, 30, "#7a7280")}`, tile: { x: 1000 }, z: -2, parallax: 1 },
  ];
}

/** The burning house at night (stage of the montage). */
export function fireStreet(): Layer[] {
  return [
    { id: "fs-sky", art: `<defs><linearGradient id="fs-skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0a1c"/><stop offset="1" stop-color="#5a2a2a"/></linearGradient></defs>${rect(-600, -2400, 1800, 3600, "url(#fs-skyg)")}`, tile: { x: 1800 }, z: -10, parallax: 0.1 },
    { id: "fs-far", art: buildings({ period: 1500, base: 860, minH: 240, maxH: 560, fill: "#1a1428", win: "#ff9a5a", winOn: 0.1, seed: 51 }), tile: { x: 1500 }, z: -8, parallax: 0.35 },
    {
      id: "fs-house",
      art: `<g transform="translate(360 1000)"><path fill-rule="evenodd" d="M-300 0 V-560 L0 -760 L300 -560 V0 Z M-200 -440 h140 v150 h-140 Z M60 -440 h140 v150 h-140 Z M-60 0 v-220 h120 v220 Z" fill="#5a4a5a" ${ink(5)}/>
        <path d="M-200 -440 h140 v150 h-140 Z M60 -440 h140 v150 h-140 Z" fill="#ff8a3a" fill-opacity="0.9"/><path d="M-60 0 v-220 h120 v220 Z" fill="#3a2020"/>
        <path d="M-330 -540 L0 -780 L330 -540" fill="none" stroke="#2a1a1a" stroke-width="30"/></g>`,
      z: -4, parallax: 1,
    },
    { id: "fs-ground", art: `${rect(0, 1000, 1000, 800, "#2a2630")}<path d="M0 1000 H1000" ${ink(4)}/>`, tile: { x: 1000 }, z: -2, parallax: 1 },
  ];
}

/** A crossing at dusk for the car near-miss. */
export function crossing(): Layer[] {
  return [
    { id: "cr-sky", art: `<defs><linearGradient id="cr-skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a6a"/><stop offset="1" stop-color="#e08a5a"/></linearGradient></defs>${rect(-600, -2400, 1800, 3600, "url(#cr-skyg)")}`, tile: { x: 1800 }, z: -10, parallax: 0.1 },
    { id: "cr-mid", art: buildings({ period: 1600, base: 930, minH: 300, maxH: 800, fill: "#2c2a44", win: "#ffcf8a", winOn: 0.25, seed: 61 }), tile: { x: 1600 }, z: -6, parallax: 0.55 },
    { id: "cr-road", art: `${rect(0, 930, 800, 70, "#8d8a96")}${rect(0, 1000, 800, 600, "#34323e")}${Array.from({ length: 5 }, (_, i) => rect(40 + i * 160, 1010, 90, 200, "#e8e6ee", `fill-opacity="0.8"`)).join("")}<path d="M0 930 H800 M0 1000 H800" ${ink(4)}/>`, tile: { x: 800 }, z: -2, parallax: 1 },
  ];
}

/** Downtown at night: towers with billboards, a shop row with TVs, the crowd's pavement. */
export function downtown(): Layer[] {
  const boards = [
    screen(420, 240, { skin: "#e8c3a2", hair: "#1d1c27", shirt: "#6a3fa6" }, "HERÓI|SALVE-NOS!", "#2b2d6b", "dt-b1"),
    screen(380, 220, { skin: "#c68b62", hair: "#2a1a1a", shirt: "#c84a5a" }, "MAIS UM|MILAGRE?", "#5a1f3a", "dt-b2"),
    screen(400, 230, { skin: "#f0cfb4", hair: "#8a3a2a", shirt: "#2f6f78" }, "#ARTUR|HERÓI", "#1f4a5a", "dt-b3"),
  ];
  return [
    { id: "dt-sky", art: `<defs><linearGradient id="dt-skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05060f"/><stop offset="1" stop-color="#2a1f4a"/></linearGradient></defs>${rect(-600, -2400, 1800, 3600, "url(#dt-skyg)")}`, tile: { x: 1800 }, z: -10, parallax: 0.1 },
    { id: "dt-far", art: buildings({ period: 1500, base: 860, minH: 400, maxH: 900, fill: "#141428", win: "#8fb8ff", winOn: 0.3, seed: 71 }), tile: { x: 1500 }, z: -8, parallax: 0.35 },
    {
      id: "dt-boards",
      art: `${buildings({ period: 1800, base: 900, minH: 700, maxH: 1100, fill: "#1b1a30", win: "#ffd98f", winOn: 0.18, seed: 81, signs: ["#ff4f8b", "#4fd8ff"] })}
        <g transform="translate(300 260)">${boards[0]}</g><g transform="translate(1000 180)">${boards[1]}</g><g transform="translate(1550 300)">${boards[2]}</g>`,
      tile: { x: 1800 }, z: -6, parallax: 0.6,
    },
    {
      id: "dt-shops",
      art: [0, 1, 2].map((i) => `${rect(i * 320, 560, 320, 380, ["#2a2440", "#24304a", "#3a2438"][i], ink(3))}<g transform="translate(${i * 320 + 160} 720)">${screen(200, 130, [{ skin: "#e8c3a2", hair: "#1d1c27", shirt: "#6a3fa6" }, { skin: "#e8c3a2", hair: "#1d1c27", shirt: "#6a3fa6" }, { skin: "#d9a47e", hair: "#333", shirt: "#3a6a9a" }][i], ["HERÓI|SALVA 300", "AO VIVO|ELE VOLTA?", "QUEREMOS|MAIS!"][i], "#1a2a4a", `dt-tv${i}`)}</g>`).join("") + rect(0, 930, 960, 70, "#1e1c2a"),
      tile: { x: 960 }, z: -4, parallax: 0.88,
    },
    { id: "dt-ground", art: `${rect(0, 1000, 800, 800, "#2a2836")}${Array.from({ length: 6 }, (_, i) => `<ellipse cx="${i * 140 + 60}" cy="${1100 + (i % 2) * 90}" rx="60" ry="10" fill="#ff4f8b" fill-opacity="0.18"/>`).join("")}<path d="M0 1000 H800" ${ink(4)}/>`, tile: { x: 800 }, z: -2, parallax: 1 },
  ];
}

/** Crowd silhouettes for a layer: rows of head-and-shoulders in dark tones (one tile). */
export function crowdTile(seed: number, period: number, base: number, scale: number, tones: string[]) {
  return Array.from({ length: Math.floor(period / (70 * scale)) }, (_, i) => {
    const x = i * 70 * scale + rnd(seed + i) * 30, h = (130 + rnd(seed + i + 9) * 60) * scale, tone = tones[i % tones.length];
    return `<path d="M${r(x - 34 * scale)} ${base} V${r(base - h + 50 * scale)} Q${r(x)} ${r(base - h + 10 * scale)} ${r(x + 34 * scale)} ${r(base - h + 50 * scale)} V${base} Z" fill="${tone}"/><circle cx="${r(x)}" cy="${r(base - h)}" r="${r(22 * scale)}" fill="${tone}"/>`;
  }).join("");
}

/** The city from above (the aerial of the freeze): blocks, streets, a river. */
export function cityFromAbove(): Layer[] {
  let blocks = "";
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 13; j++) {
      const x = -400 + i * 190, y = -300 + j * 190, f = ["#3a3a52", "#44445e", "#32324a", "#4a3e58"][(i * 3 + j) % 4];
      blocks += rect(x + 20, y + 20, 150, 150, f, `rx="6"`);
      for (let k = 0; k < 4; k++) if (rnd(i * 31 + j * 7 + k) > 0.5) blocks += rect(x + 30 + (k % 2) * 70, y + 30 + Math.floor(k / 2) * 70, 60, 60, "#ffd98f", `fill-opacity="${(0.15 + rnd(k + i + j) * 0.3).toFixed(2)}"`);
    }
  return [
    { id: "ca-ground", art: `${rect(-800, -800, 2400, 3200, "#1c1c2a")}${blocks}<path d="M-800 900 Q0 820 400 1000 T1600 900" stroke="#1f3a5a" stroke-width="90" fill="none"/>
      ${Array.from({ length: 10 }, (_, i) => `<path d="M${-400 + i * 190 + 10} -300 V2200" stroke="#ffcf8a" stroke-opacity="0.25" stroke-width="4"/>`).join("")}`, z: -10, parallax: 1 },
  ];
}
