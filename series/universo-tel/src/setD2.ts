/**
 * Set D2 — the approved square (setD.ts, kept as it was) with the Stage 3 finish: the same planes and
 * palette, more life and more depth.
 *
 *   clouds  (parallax 0.3, drifting)  a separate cloud plane that slides slowly (wind), blurred
 *   sky     (0.2)   unchanged, softly blurred (atmosphere)
 *   far     (0.55)  the houses: balconies and lit windows added; softened by the haze (an SVG blur
 *                   on this plane crashes resvg, the rasterizer)
 *   mid     (0.8)   + people living in the square (a reader on the bench, a passer-by with a dog,
 *                   a customer at the newsstand), a flower hedge along the far edge, a second
 *                   lamp; contact shadows under everything that stands
 *   ground  (1)     + flower pots on the sidewalk and a lamp on the near plaza; sharp
 *   front   (1.25)  the bushes, a little flowering added
 *   screen  (0)     unchanged (sun and vignette)
 *
 * Secondary people are deliberately simple and muted (low contrast, no faces drawn in detail) so
 * they read as "a living square" and never compete with Tel and Nina.
 */
import { tone } from "./sets";
import { panoramaD, type Panorama, type PanoramaOpts } from "./setD";

const INK = "#262234";
const f = (n: number) => Math.round(n * 10) / 10;

/** A muted background person (standing, walking or sitting), feet at (x, y), height ~ 300 k. */
function person(x: number, y: number, k: number, o: { shirt: string; legs: string; hair: string; skin?: string; pose?: "stand" | "walk" | "sit"; flip?: boolean; prop?: "paper" | "bag" }) {
  const ink = tone(INK, 1.6), sw = 3 / Math.max(0.4, k);
  const skin = o.skin ?? "#e9b993";
  const st = (c: string) => `fill="${c}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"`;
  let g = `<g transform="translate(${f(x)} ${f(y)}) scale(${o.flip ? -k : k} ${k})">`;
  g += `<ellipse cx="0" cy="2" rx="62" ry="10" fill="#4a3d2c" opacity="0.28"/>`; // contact shadow
  if (o.pose === "sit") {
    g += `<path d="M-30 -120 h50 v20 h40 v100 h-20 v-80 h-70 Z" ${st(o.legs)}/>`;
    g += `<rect x="-38" y="-250" width="64" height="140" rx="26" ${st(o.shirt)}/>`;
    if (o.prop === "paper") g += `<rect x="6" y="-220" width="70" height="90" rx="4" ${st("#f4f1ea")}/><path d="M16 -200 h48 M16 -186 h40 M16 -172 h48" stroke="#9aa3b5" stroke-width="5"/>`;
    g += `<circle cx="-6" cy="-284" r="34" ${st(skin)}/><path d="M-40 -290 C-40 -330 30 -330 28 -292 C10 -306 -20 -306 -40 -290 Z" ${st(o.hair)}/>`;
  } else {
    const sp = o.pose === "walk" ? 26 : 8;
    g += `<path d="M-14 -140 L${-sp - 14} 0 h26 L0 -100 Z" ${st(o.legs)}/><path d="M14 -140 L${sp + 14} 0 h-26 L0 -100 Z" ${st(tone(o.legs, 0.85))}/>`;
    g += `<rect x="-36" y="-290" width="72" height="160" rx="28" ${st(o.shirt)}/>`;
    if (o.prop === "bag") g += `<rect x="30" y="-200" width="46" height="56" rx="8" ${st("#c98a62")}/><path d="M36 -200 C40 -230 66 -230 70 -200" fill="none" stroke="${ink}" stroke-width="${sw}"/>`;
    g += `<circle cx="0" cy="-326" r="36" ${st(skin)}/><path d="M-36 -330 C-38 -374 38 -374 36 -330 C20 -348 -16 -348 -36 -330 Z" ${st(o.hair)}/>`;
  }
  return `${g}</g>`;
}

/** A small dog on a lead (muted), feet at (x, y). */
const dog = (x: number, y: number, k: number) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="2" rx="60" ry="9" fill="#4a3d2c" opacity="0.28"/><path d="M-50 -14 v-46 C-50 -84 40 -84 40 -60 v46 h-14 v-30 h-62 v30 Z" fill="#c9a26a" stroke="${tone(INK, 1.6)}" stroke-width="5"/><circle cx="52" cy="-80" r="24" fill="#c9a26a" stroke="${tone(INK, 1.6)}" stroke-width="5"/><path d="M40 -96 l-8 -24 l18 12 Z" fill="#8a6a42"/><path d="M-50 -60 C-70 -70 -74 -90 -66 -100" fill="none" stroke="#c9a26a" stroke-width="10" stroke-linecap="round"/></g>`;

const flower = (x: number, y: number, r: number, c: string) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${c}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.38)}" fill="#f7e27a"/>`;

export function panoramaD2(o: PanoramaOpts): Panorama {
  const base = panoramaD(o);
  const { curbX, floor: FL, curbH, horizon: VY, x0, x1 } = o;
  const midY = VY + 200;
  const L = Object.fromEntries(base.layers.map((l) => [l.id, l])) as Record<string, Panorama["layers"][number] & { filter?: Record<string, number> }>;

  // ---------------------------------------------------------------- clouds: a drifting plane
  let clouds = `<g opacity="0.85">`;
  for (const [cx, cy, k] of [[x0 + 420, 160, 0.8], [x0 + 1180, 300, 1.15], [x0 + 1900, 140, 0.9], [x0 + 2600, 260, 1]] as const)
    clouds += `<ellipse cx="${cx}" cy="${cy}" rx="${170 * k}" ry="${34 * k}" fill="#ffffff"/><ellipse cx="${cx + 50 * k}" cy="${cy - 26 * k}" rx="${90 * k}" ry="${44 * k}" fill="#ffffff"/><ellipse cx="${cx - 80 * k}" cy="${cy - 8 * k}" rx="${64 * k}" ry="${28 * k}" fill="#f1f6fa"/>`;
  clouds += `</g>`;

  // ---------------------------------------------------------------- far: balconies, lit windows
  let farAdd = "";
  for (let x = x0 - 120, i = 0; x < x1 + 200; x += 520, i++) {
    const y = VY - 300 - (i % 3) * 40;
    farAdd += `<rect x="${x}" y="${y}" width="120" height="12" fill="${tone("#7c4a3a", 0.9)}"/>`;
    for (let b = 0; b < 7; b++) farAdd += `<rect x="${x + 6 + b * 17}" y="${y - 30}" width="4" height="30" fill="${tone("#7c4a3a", 0.9)}"/>`;
    farAdd += `<rect x="${x}" y="${y - 32}" width="120" height="5" fill="${tone("#7c4a3a", 0.9)}"/>`;
    farAdd += `<rect x="${x + 260}" y="${VY - 220 - (i % 2) * 120}" width="40" height="52" fill="#fff0b8" opacity="0.75"/>`;
  }

  // ---------------------------------------------------------------- mid: people, hedge, a lamp
  let midAdd = "";
  // flower hedge along the far edge of the square (behind the fountain line)
  for (let x = x0 - 200; x < x1 + 300; x += 46) {
    const y = midY - 40 - ((x * 7) % 11);
    midAdd += `<ellipse cx="${x}" cy="${y}" rx="34" ry="22" fill="${(x / 46) % 2 ? "#5f9e6a" : "#6aa874"}"/>`;
    if ((x / 46) % 3 < 1.5) midAdd += flower(x - 8, y - 10, 7, ["#e8665a", "#f2c94c", "#ffffff", "#e7a1c8"][Math.abs(Math.round(x / 46)) % 4]!);
  }
  midAdd += `<rect x="${x0 - 200}" y="${midY - 34}" width="${x1 - x0 + 500}" height="8" fill="#4a3d2c" opacity="0.12"/>`;
  // a reader on the bench, a customer at the newsstand, a passer-by with a dog
  const lx = x0 + 560, nx = x0 + 1280;
  midAdd += person(lx + 190, midY - 50, 0.52, { shirt: "#9ec3dc", legs: "#55627a", hair: "#3a2d26", pose: "sit", prop: "paper" });
  midAdd += person(nx + 260, midY - 2, 0.55, { shirt: "#e7a1c8", legs: "#4f5d78", hair: "#6b3e2e", skin: "#c98f6a", prop: "bag", flip: true });
  midAdd += person(x0 + 1980, midY + 6, 0.56, { shirt: "#f1dca6", legs: "#6d4a3a", hair: "#2a2622", skin: "#a8714f", pose: "walk" });
  midAdd += dog(x0 + 2080, midY + 6, 0.34);
  midAdd += `<path d="M${x0 + 2000} ${midY - 120} C${x0 + 2040} ${midY - 60} ${x0 + 2060} ${midY - 40} ${x0 + 2094} ${midY - 30}" fill="none" stroke="${INK}" stroke-width="2.5" opacity="0.7"/>`;
  // a second lamp across the square
  const l2 = x0 + 2250;
  midAdd += `<circle cx="${l2}" cy="${midY - 470}" r="70" fill="#ffe8a8" opacity="0.18"/><rect x="${l2 - 8}" y="${midY - 460}" width="16" height="460" fill="#3d4a5c" stroke="${INK}" stroke-width="3.4"/><path d="M${l2 - 28} ${midY - 460} h56 l-10 -62 h-36 Z" fill="#3d4a5c" stroke="${INK}" stroke-width="3.4"/><path d="M${l2 - 18} ${midY - 468} h36 l-6 -46 h-24 Z" fill="#ffe8a8"/><ellipse cx="${l2}" cy="${midY + 2}" rx="40" ry="8" fill="#4a3d2c" opacity="0.25"/>`;

  // ---------------------------------------------------------------- ground: pots, a lamp, details
  let gAdd = "";
  const top = FL - curbH;
  // flower pots on the sidewalk, far side (clear of the actors' silhouettes)
  const pot = (x: number, y: number, k: number, c: string) => {
    let g = `<ellipse cx="${x}" cy="${y + 2}" rx="${62 * k}" ry="${11 * k}" fill="#4a3d2c" opacity="0.25"/>`;
    g += `<path d="M${x - 44 * k} ${y - 80 * k} h${88 * k} l${-10 * k} ${80 * k} h${-68 * k} Z" fill="#c98a62" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`;
    g += `<circle cx="${x - 22 * k}" cy="${y - 104 * k}" r="${30 * k}" fill="#5f9e6a" stroke="${INK}" stroke-width="3"/><circle cx="${x + 20 * k}" cy="${y - 112 * k}" r="${34 * k}" fill="#78b87e" stroke="${INK}" stroke-width="3"/>`;
    for (let j = 0; j < 5; j++) g += flower(x - 34 * k + j * 17 * k, y - 120 * k - ((j * 13) % 20) * k, 8 * k, c);
    return g;
  };
  gAdd += pot(curbX + 980, top - 250, 1, "#e8665a") + pot(curbX + 1180, top - 250, 0.9, "#f2c94c");
  // a lamp on the near plaza at the start of the walk (left, never behind a head in the close shots)
  const lp = x0 + 520;
  gAdd += `<circle cx="${lp}" cy="${FL - 900}" r="90" fill="#ffe8a8" opacity="0.2"/><rect x="${lp - 11}" y="${FL - 880}" width="22" height="760" fill="#3d4a5c" stroke="${INK}" stroke-width="3.4"/><path d="M${lp - 38} ${FL - 880} h76 l-14 -84 h-48 Z" fill="#3d4a5c" stroke="${INK}" stroke-width="3.4"/><path d="M${lp - 24} ${FL - 890} h48 l-8 -62 h-32 Z" fill="#ffe8a8"/><ellipse cx="${lp}" cy="${FL - 118}" rx="70" ry="12" fill="#4a3d2c" opacity="0.3"/><rect x="${lp - 24}" y="${FL - 150}" width="48" height="34" fill="#3d4a5c" stroke="${INK}" stroke-width="3.4"/>`;

  // ---------------------------------------------------------------- front: flowers in the bushes
  let frAdd = "";
  for (const bx of o.frontBushes ?? []) for (let j = 0; j < 4; j++) frAdd += flower(bx + 70 + j * 62, 1832 + ((j * 23) % 30), 11, j % 2 ? "#e8665a" : "#ffffff");

  const add = (id: string, extra: string) => ({ ...L[id]!, art: L[id]!.art + extra });
  return {
    background: base.background,
    layers: [
      { ...L.sky!, filter: { blur: 2 } },
      { id: "clouds", z: -4.5, parallax: 0.3, art: clouds, filter: { blur: 1.5 } },
      // (far / mid: softened by the haze — an SVG blur on these planes crashes the rasterizer, resvg)
      add("far", farAdd),
      add("mid", midAdd),
      add("ground", gAdd),
      add("front", frAdd),
      L.screen!,
    ] as Panorama["layers"],
  };
}
