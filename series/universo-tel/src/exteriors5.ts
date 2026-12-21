/**
 * EP05 house front (night): a two-storey family house whose door and windows are sized for the
 * episode's 1.3x cast. The door and the big window are real holes in the facade, so an actor with
 * z between the "inside" layer (-3.6) and the facade (-3) is seen INSIDE the house through them,
 * while actors at z >= 0 stand outside on the porch.
 */
import { tone } from "./sets";
import type { Panorama } from "./setD";
import { INK, screenLayer } from "./interiors";

const X0 = -900, X1 = 2600, FL = 1600, BASE = 1560;
const s = (fill: string, w = 5) => `fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const rnd = (i: number) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };

/** Door hole and the two window holes (scene px). */
export const HOUSE = { door: [150, 790, 490, BASE] as const, win: [640, 800, 1080, 1250] as const, win2: [-420, 820, -100, 1200] as const };

export interface HouseOpts { lit?: boolean }

export function houseFront(o: HouseOpts = {}): Panorama {
  const lit = o.lit !== false;
  const [dx0, dy0, dx1, dy1] = HOUSE.door, [wx0, wy0, wx1, wy1] = HOUSE.win, [vx0, vy0, vx1, vy1] = HOUSE.win2;
  // sky + moon + stars
  let sky = `<defs><linearGradient id="hfSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121735"/><stop offset="1" stop-color="#34406c"/></linearGradient></defs>`;
  sky += `<rect x="${X0 - 800}" y="-900" width="${X1 - X0 + 1600}" height="2000" fill="url(#hfSky)"/>`;
  for (let i = 0; i < 60; i++) sky += `<circle cx="${X0 - 600 + rnd(i) * (X1 - X0 + 1200)}" cy="${-850 + rnd(i + 99) * 900}" r="${2 + rnd(i + 7) * 3}" fill="#fff" opacity="${0.5 + rnd(i + 3) * 0.5}"/>`;
  // neighbours' roofs far behind
  let back = "";
  for (let x = X0 - 300, i = 0; x < X1 + 300; x += 620, i++) {
    const h = 380 + (i % 3) * 90, top = BASE - 200 - h;
    back += `<path d="M${x} ${BASE - 200} V${top + 120} L${x + 260} ${top - 40} L${x + 520} ${top + 120} V${BASE - 200} Z" fill="${tone("#2b3358", 1 + (i % 2) * 0.08)}"/>`;
    back += `<rect x="${x + 90}" y="${top + 200}" width="80" height="90" fill="${i % 2 ? "#f6cf73" : "#3a4470"}" opacity="0.9"/>`;
  }
  // the lit interior seen through the holes
  let inside = `<rect x="-520" y="700" width="1700" height="900" fill="${lit ? "#e9b86a" : "#59507a"}"/>`;
  inside += `<rect x="-520" y="1380" width="1700" height="220" fill="${lit ? "#b9814e" : "#3c355c"}"/>`; // floor
  inside += `<rect x="760" y="900" width="170" height="130" ${s("#f4f1ea", 4)}/><rect x="776" y="916" width="138" height="98" fill="#86b6a1"/>`; // picture
  inside += `<rect x="250" y="880" width="140" height="110" ${s("#f4f1ea", 4)}/><circle cx="320" cy="935" r="30" fill="#e8665a"/>`;
  inside += `<rect x="-330" y="930" width="140" height="180" ${s("#c98a62", 4)}/>`;
  if (lit) inside += `<circle cx="860" cy="860" r="260" fill="#fff3c4" opacity="0.35"/><circle cx="320" cy="860" r="200" fill="#fff3c4" opacity="0.3"/>`;
  // facade with holes (evenodd)
  const hole = (a: number, b: number, c: number, d: number) => `M${a} ${b} H${c} V${d} H${a} Z`;
  const L = -640, R = 1320, EAVE = 560;
  let facade = `<path fill-rule="evenodd" d="M${L} ${BASE} V${EAVE} H${R} V${BASE} Z ${hole(dx0, dy0, dx1, dy1)} ${hole(wx0, wy0, wx1, wy1)} ${hole(vx0, vy0, vx1, vy1)}" ${s("#f0d9b5", 6)}/>`;
  // siding lines
  for (let y = EAVE + 60; y < BASE; y += 64) facade += `<path d="M${L} ${y} H${dx0} M${dx1} ${y} H${y > wy0 && y < wy1 ? wx0 : R} ${y > wy0 && y < wy1 ? `M${wx1} ${y} H${R}` : ""}" stroke="#d9bf98" stroke-width="3"/>`;
  // roof + upper floor windows + chimney
  facade += `<path d="M${L - 90} ${EAVE + 10} L${(L + R) / 2} ${EAVE - 520} L${R + 90} ${EAVE + 10} Z" ${s("#b5473f", 7)}/>`;
  for (let y = EAVE - 420; y < EAVE; y += 70) facade += `<path d="M${L - 90 + ((EAVE + 10 - y) * 2.06)} ${y} H${R + 90 - ((EAVE + 10 - y) * 2.06)}" stroke="#93362f" stroke-width="5"/>`;
  facade += `<rect x="${R - 330}" y="${EAVE - 520}" width="110" height="300" ${s("#8a4a3a", 6)}/>`;
  facade += `<rect x="${(L + R) / 2 - 120}" y="${EAVE - 260}" width="240" height="200" rx="10" ${s(lit ? "#f6cf73" : "#3a4470", 6)}/><path d="M${(L + R) / 2} ${EAVE - 260} V${EAVE - 60} M${(L + R) / 2 - 120} ${EAVE - 160} H${(L + R) / 2 + 120}" stroke="${INK}" stroke-width="6"/>`;
  // window frames, curtains, sill
  const win = (a: number, b: number, c: number, d: number) =>
    `<rect x="${a - 16}" y="${b - 16}" width="${c - a + 32}" height="${d - b + 32}" fill="none" stroke="#f4f1ea" stroke-width="22"/><rect x="${a - 27}" y="${b - 27}" width="${c - a + 54}" height="${d - b + 54}" fill="none" stroke="${INK}" stroke-width="5"/>` +
    `<path d="M${a} ${b} q40 ${(d - b) * 0.5} 0 ${d - b} h50 q-30 ${-(d - b) * 0.5} 0 ${-(d - b)} Z" ${s("#c8324a", 3)}/><path d="M${c} ${b} q-40 ${(d - b) * 0.5} 0 ${d - b} h-50 q30 ${-(d - b) * 0.5} 0 ${-(d - b)} Z" ${s("#c8324a", 3)}/>` +
    `<rect x="${a - 40}" y="${d + 14}" width="${c - a + 80}" height="30" rx="6" ${s("#f4f1ea", 4)}/><rect x="${a - 10}" y="${d + 44}" width="${c - a + 20}" height="70" rx="8" ${s("#8a5a3a", 4)}/>` +
    [0, 1, 2, 3, 4].map((i) => `<circle cx="${a + 20 + i * ((c - a - 40) / 4)}" cy="${d + 40}" r="26" fill="${["#e8665a", "#f2c94c", "#f08fb0"][i % 3]}" stroke="${INK}" stroke-width="3"/>`).join("");
  facade += win(wx0, wy0, wx1, wy1) + win(vx0, vy0, vx1, vy1);
  // door frame, the open door leaf, lamp, number, porch, mat
  facade += `<rect x="${dx0 - 26}" y="${dy0 - 26}" width="${dx1 - dx0 + 52}" height="${dy1 - dy0 + 26}" fill="none" stroke="#f4f1ea" stroke-width="26"/><rect x="${dx0 - 40}" y="${dy0 - 40}" width="${dx1 - dx0 + 80}" height="${dy1 - dy0 + 40}" fill="none" stroke="${INK}" stroke-width="5"/>`;
  facade += `<path d="M${dx0} ${dy0} L${dx0 + 90} ${dy0 + 40} V${dy1 - 30} L${dx0} ${dy1} Z" ${s("#6b3a2e", 5)}/><circle cx="${dx0 + 70}" cy="${(dy0 + dy1) / 2 + 30}" r="10" fill="#f2c94c" stroke="${INK}" stroke-width="3"/>`;
  facade += `<rect x="${dx1 + 50}" y="${dy0 + 40}" width="56" height="80" rx="10" ${s("#ffe7a8", 4)}/><circle cx="${dx1 + 78}" cy="${dy0 + 80}" r="120" fill="#ffd98a" opacity="0.28"/>`;
  facade += `<rect x="${dx1 + 44}" y="${dy0 + 150}" width="70" height="56" rx="6" ${s("#23324e", 3)}/><text x="${dx1 + 79}" y="${dy0 + 192}" font-family="Inter, DejaVu Sans, sans-serif" font-weight="900" font-size="38" text-anchor="middle" fill="#f4f1ea">13</text>`;
  facade += `<rect x="${dx0 - 90}" y="${BASE - 10}" width="${dx1 - dx0 + 180}" height="40" ${s("#a9a39a", 5)}/>`;
  // ground: porch slab, lawn, sidewalk
  let ground = `<rect x="${X0 - 400}" y="${BASE}" width="${X1 - X0 + 800}" height="${FL + 600 - BASE}" fill="#3e6b4a"/>`;
  ground += `<rect x="${X0 - 400}" y="${BASE + 20}" width="${X1 - X0 + 800}" height="70" fill="#9a958c"/><path d="M${X0 - 400} ${BASE + 20} H${X1 + 400}" stroke="${INK}" stroke-width="4"/>`;
  for (let x = X0 - 400; x < X1 + 400; x += 180) ground += `<path d="M${x} ${BASE + 20} v70" stroke="#7d786f" stroke-width="4"/>`;
  ground += `<rect x="${dx0 - 120}" y="${BASE + 6}" width="${dx1 - dx0 + 240}" height="22" rx="4" ${s("#7a3a3a", 3)}/>`;
  ground += `<rect x="${X0 - 400}" y="${BASE + 300}" width="${X1 - X0 + 800}" height="600" fill="#57565e"/>`;
  // garden on the right, a mailbox, a tree on the left
  ground += `<rect x="1480" y="${BASE - 120}" width="20" height="160" ${s("#6b5a4a", 4)}/><rect x="1440" y="${BASE - 200}" width="100" height="80" rx="30" ${s("#3d8fe0", 4)}/>`;
  ground += `<rect x="-820" y="${BASE - 600}" width="70" height="620" ${s("#6b4a32", 5)}/><circle cx="-785" cy="${BASE - 700}" r="230" fill="#2f6e5a" stroke="${INK}" stroke-width="5"/><circle cx="-660" cy="${BASE - 600}" r="150" fill="#3fa36a" stroke="${INK}" stroke-width="5"/>`;
  // foreground: a low picket fence piece and a bush at the edges
  let front = "";
  for (let x = 1600; x < 2400; x += 60) front += `<path d="M${x} ${FL + 330} V${FL + 170} l22 -26 l22 26 V${FL + 330} Z" ${s("#f4f1ea", 4)}/>`;
  front += `<path d="M1580 ${FL + 210} H2420" stroke="${INK}" stroke-width="5"/>`;
  front += `<circle cx="-480" cy="${FL + 280}" r="170" fill="#2f6e5a" stroke="${INK}" stroke-width="5"/><circle cx="-320" cy="${FL + 320}" r="130" fill="#3fa36a" stroke="${INK}" stroke-width="5"/>`;
  return {
    background: "#121735",
    layers: [
      { id: "sky", z: -5, parallax: 0.2, art: sky },
      { id: "back", z: -4.6, parallax: 0.6, art: back },
      { id: "inside", z: -3.6, parallax: 1, art: inside },
      { id: "wall", z: -3, parallax: 1, art: facade },
      { id: "ground", z: -2, parallax: 1, art: ground },
      { id: "front", z: 8, parallax: 1.2, art: front },
      { id: "screen", z: 9, parallax: 0, art: screenLayer("#8fa0ff", 0.42) },
    ],
  };
}
