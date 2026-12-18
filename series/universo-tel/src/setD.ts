/**
 * Set D — the hybrid square (C's depth + B's finish), drawn as a wide panorama in parallax planes
 * so the camera can pan and push in and the planes slide past each other (real depth, not a flat
 * backdrop):
 *
 *   sky   (parallax 0.2)  gradient sky, soft clouds, a hazy far skyline (atmospheric perspective);
 *   far   (0.55)          the row of houses across the square: B's roofs, window boxes, awnings,
 *                         shaded sides and a warm light, softened by haze;
 *   mid   (0.8)           trees, the fountain, a newsstand, a lamp and a bench in the square;
 *   ground (1)            the walking plane: paving converging to the vanishing point, the curb
 *                         (`curbX`, a perspective edge with a visible face) and the raised
 *                         sidewalk beyond it, contact shadows;
 *   front (1.25)          foreground pieces passing in front (a bush, a bollard);
 *   screen (0)            a warm light and a vignette fixed to the frame.
 *
 * Lines between B and C: a dark ink of moderate weight, coloured edges on far planes.
 */
import { tone } from "./sets";

export interface PanoramaOpts {
  /** Scene x of the curb's face at the actors' depth (the floor line). */
  curbX: number;
  /** Floor line (where the front actors' feet are) and the curb's height. */
  floor: number;
  curbH: number;
  /** Horizon (vanishing point y) and the vanishing point x. */
  horizon: number;
  vx: number;
  /** Horizontal extent to draw (scene x). */
  x0: number;
  x1: number;
  /** Scene x of foreground bushes (parallax 1.25). */
  frontBushes?: number[];
}

export interface Panorama {
  background: string;
  layers: { id: string; z: number; parallax: number; art: string }[];
}

const f = (n: number) => Math.round(n * 10) / 10;
const INK = "#262234";

export function panoramaD(o: PanoramaOpts): Panorama {
  const { curbX, floor: FL, curbH, horizon: VY, vx: VX, x0, x1 } = o;
  const W = x1 - x0, H = 1920;
  const lw = 3.4;
  const s = (fill: string, w = lw) => `fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
  const sB = (fill: string, w = lw) => `fill="${fill}" stroke="${tone(fill, 0.5)}" stroke-width="${w}" stroke-linejoin="round"`;

  // ---------------------------------------------------------------- sky (parallax 0.2)
  // (A slow plane covers less: its art spans the frame plus a fifth of the pan.)
  let sky = `<defs>
    <linearGradient id="dSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7bb8e3"/><stop offset="0.62" stop-color="#cfe3ec"/><stop offset="1" stop-color="#f7e2bd"/></linearGradient>
    <linearGradient id="dHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e6cf" stop-opacity="0"/><stop offset="1" stop-color="#f3e6cf" stop-opacity="0.8"/></linearGradient>
  </defs>`;
  sky += `<rect x="${x0 - 600}" y="-400" width="${W + 1200}" height="${VY + 500}" fill="url(#dSky)"/>`;
  sky += `<g opacity="0.9">`;
  for (const [cx, cy, k] of [[x0 + 120, 330, 1], [x0 + 760, 220, 1.3], [x0 + 1500, 300, 0.9], [x0 + 2100, 200, 1.1]] as const)
    sky += `<ellipse cx="${cx}" cy="${cy}" rx="${150 * k}" ry="${40 * k}" fill="#ffffff"/><ellipse cx="${cx + 60 * k}" cy="${cy - 28 * k}" rx="${85 * k}" ry="${48 * k}" fill="#ffffff"/><ellipse cx="${cx - 70 * k}" cy="${cy - 12 * k}" rx="${60 * k}" ry="${32 * k}" fill="#f4f8fb"/>`;
  sky += `</g>`;
  // hazy far skyline: low contrast, no ink
  for (let x = x0 - 500, i = 0; x < x1 + 500; x += 92, i++) {
    const h = 90 + ((i * 53) % 120);
    sky += `<rect x="${x}" y="${VY - 120 - h}" width="86" height="${h + 140}" fill="${i % 2 ? "#b9c9d4" : "#aebfcc"}"/>`;
  }
  sky += `<rect x="${x0 - 600}" y="${VY - 360}" width="${W + 1200}" height="380" fill="url(#dHaze)"/>`;

  // ---------------------------------------------------------------- far houses (parallax 0.55)
  const base = VY + 20; // where the houses meet the square, far away
  let far = `<defs><linearGradient id="dWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0.18"/><stop offset="1" stop-color="#000000" stop-opacity="0.12"/></linearGradient></defs>`;
  const palette = [
    { c: "#e9b27a", roof: "#a8553f" }, { c: "#e7896c", roof: "#7c4a3a" }, { c: "#86b6a1", roof: "#4f6e64" },
    { c: "#f1dca6", roof: "#a8553f" }, { c: "#c9a3c8", roof: "#6d4a6a" }, { c: "#9ec3dc", roof: "#4c6a86" },
  ];
  for (let x = x0 - 260, i = 0; x < x1 + 200; i++) {
    const p = palette[i % palette.length], w = 240 + ((i * 71) % 90), h = 430 + ((i * 97) % 190), top = base - h;
    far += `<rect x="${x}" y="${top}" width="${w}" height="${h}" ${sB(p.c)}/><rect x="${x}" y="${top}" width="${w}" height="${h}" fill="url(#dWall)"/>`;
    far += `<rect x="${f(x + w * 0.84)}" y="${top}" width="${f(w * 0.16)}" height="${h}" fill="${tone(p.c, 0.84)}"/>`;
    far += `<path d="M${x - 14} ${top + 4} L${f(x + w / 2)} ${top - 70} L${x + w + 14} ${top + 4} Z" ${sB(p.roof)}/>`;
    far += `<rect x="${x - 10}" y="${top - 3}" width="${w + 20}" height="14" ${sB(tone(p.c, 0.74))}/>`;
    for (let r = 0; r < Math.floor((h - 210) / 120); r++)
      for (let c = 0; c < 2; c++) {
        const wx = x + w * (c ? 0.58 : 0.16), wy = top + 50 + r * 120, ww = w * 0.26;
        far += `<rect x="${f(wx - 6)}" y="${wy - 6}" width="${f(ww + 12)}" height="88" ${sB("#f7f0de", 2.4)}/><rect x="${f(wx)}" y="${wy}" width="${f(ww)}" height="76" fill="#9cc9df"/>`;
        far += `<path d="M${f(wx)} ${wy + 76} L${f(wx + ww)} ${wy} V${wy + 28} L${f(wx + ww * 0.3)} ${wy + 76} Z" fill="#ffffff" opacity="0.35"/>`;
        far += `<rect x="${f(wx - 10)}" y="${wy + 76}" width="${f(ww + 20)}" height="16" rx="3" ${sB("#7aa65a", 2.4)}/><circle cx="${f(wx + 8)}" cy="${wy + 74}" r="7" fill="#e8665a"/><circle cx="${f(wx + ww - 8)}" cy="${wy + 74}" r="7" fill="#f2c94c"/>`;
      }
    // shop front with a striped awning
    const dx = x + w * 0.18, dw = w * 0.64, n = 6, aw = (dw + 30) / n;
    far += `<rect x="${f(dx)}" y="${base - 150}" width="${f(dw)}" height="150" ${sB(tone(p.c, 0.62))}/><rect x="${f(dx + 12)}" y="${base - 138}" width="${f(dw - 24)}" height="80" fill="#bfe0ec"/>`;
    for (let k = 0; k < n; k++) far += `<path d="M${f(dx - 15 + k * aw)} ${base - 196} h${f(aw)} l-3 46 h${f(-aw + 6)} Z" ${sB(k % 2 ? "#f7f0de" : p.roof, 2.4)}/>`;
    x += w;
  }
  far += `<rect x="${x0 - 400}" y="${base - 260}" width="${W + 800}" height="280" fill="url(#dHaze)" opacity="0.55"/>`;

  // ---------------------------------------------------------------- mid (parallax 0.8)
  let mid = "";
  const tree = (x: number, y: number, k: number) => {
    let t = `<path d="M${x - 14 * k} ${y} C${x - 8 * k} ${y - 120 * k} ${x - 18 * k} ${y - 220 * k} ${x - 4 * k} ${y - 320 * k} L${x + 16 * k} ${y - 320 * k} C${x + 22 * k} ${y - 210 * k} ${x + 10 * k} ${y - 110 * k} ${x + 18 * k} ${y} Z" ${s("#8a5a3a")}/>`;
    t += `<circle cx="${x}" cy="${y - 380 * k}" r="${130 * k}" ${s("#5f9e6a")}/><circle cx="${x - 60 * k}" cy="${y - 420 * k}" r="${74 * k}" fill="#78b87e"/><circle cx="${x + 56 * k}" cy="${y - 455 * k}" r="${62 * k}" fill="#78b87e"/><circle cx="${x + 30 * k}" cy="${y - 330 * k}" r="${68 * k}" fill="#4f8a5c" opacity="0.7"/>`;
    t += `<ellipse cx="${x}" cy="${y + 4}" rx="${90 * k}" ry="${13 * k}" fill="#6b5a40" opacity="0.3"/>`;
    return t;
  };
  const midY = VY + 200;
  mid += tree(x0 + 220, midY, 0.85) + tree(x0 + 1650, midY + 10, 0.9);
  // fountain
  const fx = x0 + 930;
  mid += `<ellipse cx="${fx}" cy="${midY - 10}" rx="190" ry="40" ${s("#c9c1b3")}/><ellipse cx="${fx}" cy="${midY - 20}" rx="158" ry="26" fill="#7fc0e0"/><rect x="${fx - 16}" y="${midY - 140}" width="32" height="122" ${s("#c9c1b3")}/><ellipse cx="${fx}" cy="${midY - 140}" rx="64" ry="14" ${s("#c9c1b3")}/>`;
  mid += `<path d="M${fx} ${midY - 150} C${fx - 22} ${midY - 196} ${fx - 44} ${midY - 176} ${fx - 50} ${midY - 140} M${fx} ${midY - 150} C${fx + 22} ${midY - 196} ${fx + 44} ${midY - 176} ${fx + 50} ${midY - 140}" fill="none" stroke="#bfe6f5" stroke-width="6" stroke-linecap="round"/>`;
  // newsstand (banca)
  const nx = x0 + 1280;
  mid += `<rect x="${nx}" y="${midY - 230}" width="220" height="220" ${s("#3f7f6a")}/><path d="M${nx - 20} ${midY - 230} h260 l-20 -40 h-220 Z" ${s("#e8665a")}/>`;
  mid += `<rect x="${nx + 20}" y="${midY - 205}" width="180" height="110" ${s("#f4f1ea", 2.6)}/>`;
  for (let k = 0; k < 5; k++) mid += `<rect x="${nx + 30 + k * 34}" y="${midY - 196}" width="26" height="36" fill="${["#e7a83a", "#3d8fe0", "#e8665a", "#86b6a1", "#c9a3c8"][k]}"/><rect x="${nx + 30 + k * 34}" y="${midY - 150}" width="26" height="36" fill="${["#86b6a1", "#e8665a", "#e7a83a", "#c9a3c8", "#3d8fe0"][k]}"/>`;
  mid += `<ellipse cx="${nx + 110}" cy="${midY - 6}" rx="130" ry="12" fill="#6b5a40" opacity="0.3"/>`;
  // lamp with glow + bench
  const lx = x0 + 560;
  mid += `<circle cx="${lx}" cy="${midY - 470}" r="80" fill="#ffe8a8" opacity="0.22"/><rect x="${lx - 8}" y="${midY - 460}" width="16" height="460" ${s("#3d4a5c")}/><path d="M${lx - 28} ${midY - 460} h56 l-10 -62 h-36 Z" ${s("#3d4a5c")}/><path d="M${lx - 18} ${midY - 468} h36 l-6 -46 h-24 Z" fill="#ffe8a8"/>`;
  mid += `<rect x="${lx + 60}" y="${midY - 70}" width="230" height="20" rx="6" ${s("#b8763e")}/><rect x="${lx + 60}" y="${midY - 118}" width="230" height="20" rx="6" ${s("#b8763e")}/><rect x="${lx + 78}" y="${midY - 50}" width="13" height="52" ${s("#3d4a5c")}/><rect x="${lx + 258}" y="${midY - 50}" width="13" height="52" ${s("#3d4a5c")}/>`;

  // ---------------------------------------------------------------- ground (parallax 1)
  let ground = `<defs><linearGradient id="dGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6c7a6"/><stop offset="1" stop-color="#e9dcbd"/></linearGradient>
    <linearGradient id="dWalk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2ddd2"/><stop offset="1" stop-color="#f2eee6"/></linearGradient></defs>`;
  ground += `<rect x="${x0 - 400}" y="${VY}" width="${W + 800}" height="${H - VY + 600}" fill="url(#dGround)"/>`;
  // paving: lines converging to the vanishing point, rows closer together far away
  for (let i = -26; i <= 26; i++) ground += `<line x1="${VX}" y1="${VY}" x2="${VX + i * 210}" y2="${H + 600}" stroke="#a7977a" stroke-width="2.4" opacity="0.5"/>`;
  for (let t = 0.04; t < 2; t *= 1.38) ground += `<line x1="${x0 - 400}" y1="${f(VY + (H - VY) * t)}" x2="${x1 + 400}" y2="${f(VY + (H - VY) * t)}" stroke="#a7977a" stroke-width="2.4" opacity="0.5"/>`;
  // the raised sidewalk beyond the curb: its edge is a line in depth through (curbX, floor) to the VP
  const edgeX = (y: number) => VX + (curbX - VX) * ((y - VY) / (FL - VY));
  const yb = H + 600;
  ground += `<path d="M${f(edgeX(VY + 60))} ${VY + 60 - curbH * 0.06} L${x1 + 400} ${VY + 60 - curbH * 0.06} L${x1 + 400} ${yb} L${f(edgeX(yb))} ${yb - curbH * ((yb - VY) / (FL - VY))} Z" fill="url(#dWalk)"/>`;
  // sidewalk tiles (square slabs)
  for (let t = 0.1; t < 2; t *= 1.3) {
    const y = VY + (H - VY) * t;
    ground += `<line x1="${f(edgeX(y))}" y1="${f(y - curbH * ((y - VY) / (FL - VY)))}" x2="${x1 + 400}" y2="${f(y - curbH * ((y - VY) / (FL - VY)))}" stroke="#bdb5a5" stroke-width="2" opacity="0.7"/>`;
  }
  // the curb: a top edge and a lit vertical face, in perspective (its height shrinks with depth)
  const face = (y: number) => curbH * ((y - VY) / (FL - VY));
  const ya = VY + 60, yz = yb;
  ground += `<path d="M${f(edgeX(ya))} ${f(ya - face(ya))} L${f(edgeX(yz))} ${f(yz - face(yz))} L${f(edgeX(yz) - 8)} ${yz} L${f(edgeX(ya) - 1)} ${ya} Z" fill="#9c9486" stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"/>`;
  ground += `<path d="M${f(edgeX(ya))} ${f(ya - face(ya))} L${f(edgeX(yz))} ${f(yz - face(yz))} L${f(edgeX(yz) + 26)} ${f(yz - face(yz))} L${f(edgeX(ya) + 2)} ${f(ya - face(ya))} Z" fill="#f2c94c" stroke="${INK}" stroke-width="${lw * 0.7}" stroke-linejoin="round"/>`;
  // a soft shadow at the foot of the curb
  ground += `<path d="M${f(edgeX(ya) - 1)} ${ya} L${f(edgeX(yz) - 8)} ${yz} L${f(edgeX(yz) - 40)} ${yz} L${f(edgeX(ya) - 3)} ${ya} Z" fill="#6b5a40" opacity="0.18"/>`;
  // a planter on the far side of the walk
  ground += `<rect x="${curbX + 640}" y="${FL - curbH - 260}" width="150" height="120" ${s("#c98a62")}/><circle cx="${curbX + 675}" cy="${FL - curbH - 270}" r="46" ${s("#5f9e6a")}/><circle cx="${curbX + 750}" cy="${FL - curbH - 282}" r="52" ${s("#78b87e")}/><circle cx="${curbX + 720}" cy="${FL - curbH - 300}" r="14" fill="#e8665a"/>`;

  // ---------------------------------------------------------------- front (parallax 1.25)
  let front = "";
  const bush = (x: number) => `<path d="M${x} ${H + 300} C${x} 1860 ${x + 70} 1810 ${x + 120} 1830 C${x + 140} 1760 ${x + 240} 1760 ${x + 260} 1815 C${x + 310} 1790 ${x + 370} 1840 ${x + 360} ${H + 300} Z" ${s("#4f8a5c", 5)}/><path d="M${x + 60} 1880 C${x + 80} 1846 ${x + 120} 1846 ${x + 140} 1866" fill="none" stroke="#78b87e" stroke-width="10" stroke-linecap="round"/>`;
  for (const x of o.frontBushes ?? []) front += bush(x);

  // ---------------------------------------------------------------- screen (parallax 0)
  const screen = `<defs>
    <radialGradient id="dSun" cx="0.15" cy="0.1" r="0.95"><stop offset="0" stop-color="#fff2c8" stop-opacity="0.45"/><stop offset="0.5" stop-color="#ffe2a8" stop-opacity="0.1"/><stop offset="1" stop-color="#ffe2a8" stop-opacity="0"/></radialGradient>
    <radialGradient id="dVig" cx="0.5" cy="0.5" r="0.78"><stop offset="0.6" stop-color="#1b1020" stop-opacity="0"/><stop offset="1" stop-color="#1b1020" stop-opacity="0.34"/></radialGradient>
  </defs><rect x="0" y="0" width="1080" height="1920" fill="url(#dSun)"/><rect x="0" y="0" width="1080" height="1920" fill="url(#dVig)"/>`;

  return {
    background: "#7bb8e3",
    layers: [
      { id: "sky", z: -5, parallax: 0.2, art: sky },
      { id: "far", z: -4, parallax: 0.55, art: far },
      { id: "mid", z: -3, parallax: 0.8, art: mid },
      { id: "ground", z: -2, parallax: 1, art: ground },
      { id: "front", z: 8, parallax: 1.25, art: front },
      { id: "screen", z: 9, parallax: 0, art: screen },
    ],
  };
}
