/**
 * Interior sets in style D (same ink, line, cel light and finish as the square of setD/setD2):
 * one-point perspective rooms, floor line (actors' feet) at y = 1600 like the outdoor sets, so the
 * camera, the actors' scale and the episode builder work unchanged.
 *
 *   wedding(o)   a chapel / wedding hall: stained-glass arches, a flower arch over the altar, light
 *                beams, a red aisle with petals, flower stands, garlands in the foreground
 *   kitchen(o)   a lived-in family kitchen: tiles, window with curtains, fridge (magnets, photos),
 *                stove with a steaming pot, clock, calendar, shelves; optional dining table in
 *                the FOREGROUND layer (people "seated" behind it: feet hidden by the cloth)
 *
 * Layers follow setD: wall (parallax 0.85) → ground (1) → actors → front (1.25 / 1) → screen (0).
 */
import { tone } from "./sets";
import type { Panorama } from "./setD";

export const INK = "#262234";
const LW = 3.4;
const f = (n: number) => Math.round(n * 10) / 10;
const s = (fill: string, w = LW) => `fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const sB = (fill: string, w = LW) => `fill="${fill}" stroke="${tone(fill, 0.5)}" stroke-width="${w}" stroke-linejoin="round"`;

export interface InteriorOpts {
  /** Floor line (feet) and where the floor meets the back wall. */
  floor?: number;
  wallBase?: number;
  /** Vanishing point x (aisle / room centre). */
  vx?: number;
  x0?: number;
  x1?: number;
}

export const screenLayer = (warm = "#fff2c8", vig = 0.34) => `<defs>
    <radialGradient id="iSun" cx="0.5" cy="0.05" r="0.95"><stop offset="0" stop-color="${warm}" stop-opacity="0.42"/><stop offset="0.55" stop-color="${warm}" stop-opacity="0.08"/><stop offset="1" stop-color="${warm}" stop-opacity="0"/></radialGradient>
    <radialGradient id="iVig" cx="0.5" cy="0.5" r="0.78"><stop offset="0.6" stop-color="#1b1020" stop-opacity="0"/><stop offset="1" stop-color="#1b1020" stop-opacity="${vig}"/></radialGradient>
  </defs><rect x="0" y="0" width="1080" height="1920" fill="url(#iSun)"/><rect x="0" y="0" width="1080" height="1920" fill="url(#iVig)"/>`;

/** Floor in perspective: boards or checkered tiles converging to (vx, wallBase). */
export function perspectiveFloor(o: Required<InteriorOpts>, kind: "boards" | "checks", c1: string, c2: string) {
  const { wallBase: WB, vx: VX, x0, x1 } = o;
  const H = 2400, W = x1 - x0;
  let g = `<rect x="${x0 - 600}" y="${WB}" width="${W + 1200}" height="${H - WB}" fill="${c1}"/>`;
  const at = (t: number) => WB + (H - WB) * t; // depth rows, closer together far away
  const rows: number[] = [];
  for (let t = 0.02; t < 1.2; t *= 1.32) rows.push(at(t));
  if (kind === "checks") {
    const cols = 30, span = 260;
    for (let r = 0; r < rows.length - 1; r++)
      for (let c = -cols; c < cols; c++) {
        if ((r + c) % 2 === 0) continue;
        const ya = rows[r]!, yb = rows[r + 1]!;
        const xa = (x: number, y: number) => VX + (x - VX) * ((y - WB) / (H - WB));
        g += `<path d="M${f(xa(VX + c * span * 4, ya))} ${f(ya)} L${f(xa(VX + (c + 1) * span * 4, ya))} ${f(ya)} L${f(xa(VX + (c + 1) * span * 4, yb))} ${f(yb)} L${f(xa(VX + c * span * 4, yb))} ${f(yb)} Z" fill="${c2}"/>`;
      }
  } else {
    for (let i = -30; i <= 30; i++) g += `<line x1="${VX}" y1="${WB}" x2="${VX + i * 150}" y2="${H}" stroke="${c2}" stroke-width="2.6" opacity="0.6"/>`;
    for (const y of rows) g += `<line x1="${x0 - 600}" y1="${f(y)}" x2="${x1 + 600}" y2="${f(y)}" stroke="${c2}" stroke-width="1.6" opacity="0.35"/>`;
  }
  // skirting board where the floor meets the wall
  g += `<rect x="${x0 - 600}" y="${WB - 26}" width="${W + 1200}" height="30" ${sB(tone(c1, 0.7), 2.4)}/>`;
  return g;
}

// ---------------------------------------------------------------------------------------------- wedding
export interface WeddingOpts extends InteriorOpts {
  /** Petals on the aisle (true by default). */
  petals?: boolean;
}

export function wedding(o: WeddingOpts = {}): Panorama {
  const O = { floor: 1600, wallBase: 1150, vx: 540, x0: -700, x1: 1800, ...o } as Required<WeddingOpts>;
  const { wallBase: WB, vx: VX, x0, x1 } = O;
  const W = x1 - x0;
  // ---- wall (parallax 0.85)
  let wall = `<defs><linearGradient id="wWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe2cb"/><stop offset="1" stop-color="#f7eedd"/></linearGradient>
    <linearGradient id="wBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d8" stop-opacity="0.5"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></linearGradient></defs>`;
  wall += `<rect x="${x0 - 400}" y="-700" width="${W + 800}" height="${WB + 700}" fill="url(#wWall)"/>`;
  // wainscot
  wall += `<rect x="${x0 - 400}" y="${WB - 260}" width="${W + 800}" height="260" ${sB("#d9c3a0", 2.6)}/>`;
  for (let x = x0 - 380; x < x1 + 400; x += 130) wall += `<rect x="${x}" y="${WB - 236}" width="104" height="200" rx="6" fill="none" stroke="#b9a27e" stroke-width="3"/>`;
  // stained-glass arches
  const glass = ["#e8665a", "#f2c94c", "#7fc0e0", "#86b6a1", "#c9a3c8", "#f6a96b"];
  const arch = (cx: number, top: number, w: number, h: number) => {
    const p = `M${cx - w / 2} ${top + h} V${top + w / 2} A${w / 2} ${w / 2} 0 0 1 ${cx + w / 2} ${top + w / 2} V${top + h} Z`;
    let a = `<path d="${p}" ${s("#a87b4e", 10)}/><path d="${p}" fill="#2c2a40"/>`;
    const cell = 44;
    for (let y = top, r = 0; y < top + h; y += cell, r++)
      for (let x = cx - w / 2, c = 0; x < cx + w / 2; x += cell, c++)
        a += `<rect x="${x + 3}" y="${y + 3}" width="${cell - 6}" height="${cell - 6}" fill="${glass[(r * 3 + c * 5) % glass.length]}" opacity="0.92"/>`;
    a = `<g><clipPath id="wa${cx}"><path d="${p}"/></clipPath><path d="${p}" ${s("#a87b4e", 12)}/><g clip-path="url(#wa${cx})">${a}<circle cx="${cx}" cy="${top + w / 2}" r="${w * 0.28}" fill="#fff3c4" opacity="0.85"/><circle cx="${cx}" cy="${top + w / 2}" r="${w * 0.2}" fill="#f2c94c"/></g><path d="${p}" fill="none" stroke="${INK}" stroke-width="${LW}"/></g>`;
    return a;
  };
  for (const cx of [x0 + 300, 60, VX, 1020, x1 - 300]) wall += arch(cx, 220, cx === VX ? 260 : 200, cx === VX ? 600 : 520);
  // light beams from the windows down to the floor
  for (const cx of [60, VX, 1020]) wall += `<path d="M${cx - 90} 300 L${cx + 90} 300 L${cx + 330} ${WB + 400} L${cx - 150} ${WB + 400} Z" fill="url(#wBeam)" opacity="0.7"/>`;
  // flower arch over the altar
  const fa = (t: number) => [VX + Math.cos(Math.PI * t) * 300, WB - 40 - Math.sin(Math.PI * t) * 560] as const;
  let flowers = "";
  for (let i = 0; i <= 40; i++) {
    const [x, y] = fa(i / 40);
    flowers += `<circle cx="${f(x)}" cy="${f(y)}" r="${26 + (i % 3) * 6}" ${sB(i % 2 ? "#78b87e" : "#5f9e6a", 2)}/>`;
  }
  for (let i = 0; i <= 40; i += 2) {
    const [x, y] = fa(i / 40);
    flowers += `<circle cx="${f(x + 8)}" cy="${f(y - 6)}" r="16" ${sB(["#ffffff", "#f6b3c4", "#f2c94c"][i % 3]!, 2)}/><circle cx="${f(x + 8)}" cy="${f(y - 6)}" r="6" fill="#f7e27a"/>`;
  }
  wall += flowers;
  // altar table with a cloth and candles
  wall += `<rect x="${VX - 190}" y="${WB - 170}" width="380" height="170" ${s("#fbfaf6")}/><path d="M${VX - 190} ${WB - 170} h380 v40 q-95 30 -190 0 q-95 30 -190 0 Z" ${s("#f2c94c", 2.6)}/>`;
  for (const dx of [-140, 140]) wall += `<rect x="${VX + dx - 9}" y="${WB - 250}" width="18" height="80" ${s("#fff6dc", 2.4)}/><path d="M${VX + dx} ${WB - 272} q-9 12 0 22 q9 -10 0 -22 Z" fill="#f6a96b"/><circle cx="${VX + dx}" cy="${WB - 262}" r="34" fill="#ffe8a8" opacity="0.3"/>`;
  // columns
  for (const cx of [x0 + 520, -160, 1240, x1 - 520]) wall += `<rect x="${cx - 46}" y="-700" width="92" height="${WB + 700}" ${sB("#e6d3b3", 3)}/><rect x="${cx - 46}" y="-700" width="24" height="${WB + 700}" fill="#ffffff" opacity="0.3"/><rect x="${cx - 60}" y="${WB - 60}" width="120" height="60" ${sB("#d9c3a0", 3)}/>`;
  // ribbons draped between columns (a sag of fabric)
  for (const [a, b] of [[-160, 1240]] as const) wall += `<path d="M${a} 160 Q${(a + b) / 2} 330 ${b} 160" fill="none" stroke="#f6b3c4" stroke-width="16" stroke-linecap="round"/><path d="M${a} 160 Q${(a + b) / 2} 330 ${b} 160" fill="none" stroke="#ffffff" stroke-width="5" opacity="0.6"/>`;

  // ---- ground (parallax 1)
  let ground = perspectiveFloor(O, "boards", "#c9a87a", "#a8875a");
  // the aisle: a red carpet with golden edges, wider towards the camera
  const ax = (x: number, y: number) => VX + (x - VX) * ((y - WB) / (2400 - WB));
  const half = 230 * 4.2;
  ground += `<path d="M${f(ax(VX - half, WB + 6))} ${WB + 6} L${f(ax(VX + half, WB + 6))} ${WB + 6} L${f(ax(VX + half, 2400))} 2400 L${f(ax(VX - half, 2400))} 2400 Z" ${s("#b8324a", 2.6)}/>`;
  ground += `<path d="M${f(ax(VX - half * 0.9, WB + 6))} ${WB + 6} L${f(ax(VX - half * 0.9, 2400))} 2400 M${f(ax(VX + half * 0.9, WB + 6))} ${WB + 6} L${f(ax(VX + half * 0.9, 2400))} 2400" stroke="#f2c94c" stroke-width="6"/>`;
  if (O.petals !== false)
    for (let i = 0; i < 46; i++) {
      const y = WB + 40 + ((i * 97) % 1100), w = (y - WB) / (2400 - WB);
      const x = VX + (((i * 53) % 200) / 100 - 1) * half * 0.8 * w;
      ground += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(6 + 10 * w)}" ry="${f(3 + 5 * w)}" fill="${i % 3 ? "#f6b3c4" : "#ffffff"}" transform="rotate(${(i * 37) % 180} ${f(x)} ${f(y)})"/>`;
    }
  // flower stands along the aisle (two depths)
  const stand = (x: number, y: number, k: number) =>
    `<ellipse cx="${x}" cy="${y + 4}" rx="${50 * k}" ry="${10 * k}" fill="#4a3d2c" opacity="0.3"/><path d="M${x - 14 * k} ${y} L${x - 6 * k} ${y - 260 * k} h${12 * k} L${x + 14 * k} ${y} Z" ${s("#f2e7cf", LW * k)}/>` +
    `<path d="M${x - 46 * k} ${y - 270 * k} h${92 * k} l-16 ${42 * k} h${-60 * k} Z" ${s("#f2e7cf", LW * k)}/>` +
    [[-30, -300, "#ffffff"], [10, -320, "#f6b3c4"], [36, -292, "#ffffff"], [-6, -286, "#f2c94c"], [-40, -280, "#f6b3c4"]].map(([dx, dy, c]) => `<circle cx="${x + (dx as number) * k}" cy="${y + (dy as number) * k}" r="${22 * k}" ${s(c as string, 2.4 * k)}/>`).join("") +
    `<path d="M${x - 54 * k} ${y - 276 * k} q-20 ${30 * k} -10 ${54 * k} M${x + 54 * k} ${y - 276 * k} q20 ${30 * k} 10 ${54 * k}" stroke="#5f9e6a" stroke-width="${8 * k}" fill="none" stroke-linecap="round"/>`;
  ground += stand(VX - 330, WB + 120, 0.6) + stand(VX + 330, WB + 120, 0.6) + stand(VX - 560, WB + 330, 0.85) + stand(VX + 560, WB + 330, 0.85);

  // ---- front (parallax 1.25): garlands hanging into the top corners, bouquets low
  let front = "";
  for (const [x, flip] of [[-60, 1], [1140, -1]] as const) {
    front += `<path d="M${x} -40 Q${x + flip * 140} 140 ${x + flip * 40} 320" fill="none" stroke="#5f9e6a" stroke-width="18" stroke-linecap="round"/>`;
    for (let i = 0; i < 7; i++) {
      const t = i / 6, px = x + flip * (140 * 2 * t * (1 - t) + 40 * t * t), py = -40 + 360 * t;
      front += `<circle cx="${f(px)}" cy="${f(py)}" r="${30 - i * 2}" ${s(i % 2 ? "#f6b3c4" : "#ffffff", 3)}/>`;
    }
  }
  return {
    background: "#efe2cb",
    layers: [
      { id: "wall", z: -4, parallax: 0.85, art: wall },
      { id: "ground", z: -2, parallax: 1, art: ground },
      { id: "front", z: 8, parallax: 1.25, art: front },
      { id: "screen", z: 9, parallax: 0, art: screenLayer("#fff2c8", 0.3) },
    ],
  };
}

// ---------------------------------------------------------------------------------------------- kitchen
export interface KitchenOpts extends InteriorOpts {
  /** Wall tile colour and the accent (curtains, magnets). */
  tile?: string;
  accent?: string;
  /** A dining table in the foreground: centre x, width; people stand behind it to read as seated. */
  table?: { x: number; w: number; cloth?: string; plates?: number[] };
  /** A framed photo on the fridge (the ex-couple: a background gag), drawn as two little heads. */
  couplePhoto?: boolean;
  /** A board on the wall (a background gag): big number and a caption, e.g. "8" / "MESES SEM ESPIRRAR". */
  sign?: { big: string; text: string; x?: number; y?: number };
}

export function kitchen(o: KitchenOpts = {}): Panorama {
  const O = { floor: 1600, wallBase: 1180, vx: 540, x0: -700, x1: 1800, tile: "#cfe6df", accent: "#e8665a", ...o } as Required<KitchenOpts>;
  const { wallBase: WB, x0, x1 } = O;
  const W = x1 - x0;
  // ---- wall (parallax 0.85)
  let wall = `<rect x="${x0 - 400}" y="-700" width="${W + 800}" height="${WB + 700}" fill="#f3ead6"/>`;
  // tiles from the counter up to the cabinets
  const tTop = 480, tBot = WB - 330;
  wall += `<rect x="${x0 - 400}" y="${tTop}" width="${W + 800}" height="${tBot - tTop}" fill="${O.tile}"/>`;
  for (let y = tTop; y < tBot; y += 52) wall += `<line x1="${x0 - 400}" y1="${y}" x2="${x1 + 400}" y2="${y}" stroke="#ffffff" stroke-width="4" opacity="0.8"/>`;
  for (let x = x0 - 400; x < x1 + 400; x += 52) wall += `<line x1="${x}" y1="${tTop}" x2="${x}" y2="${tBot}" stroke="#ffffff" stroke-width="4" opacity="0.8"/>`;
  // a row of accent tiles
  for (let x = x0 - 400, i = 0; x < x1 + 400; x += 52, i++) if (i % 2) wall += `<rect x="${x + 4}" y="${tTop + 4}" width="44" height="44" fill="${tone(O.tile, 0.8)}"/>`;
  // upper cabinets
  for (let x = -520; x < 1700; x += 300) {
    if (x > 260 && x < 760) continue; // the window
    wall += `<rect x="${x}" y="40" width="280" height="400" rx="8" ${s("#f7f0de")}/><rect x="${x + 18}" y="60" width="116" height="360" rx="6" fill="none" stroke="#d9c9a6" stroke-width="4"/><rect x="${x + 146}" y="60" width="116" height="360" rx="6" fill="none" stroke="#d9c9a6" stroke-width="4"/><circle cx="${x + 126}" cy="380" r="9" ${s("#c9a24a", 2)}/><circle cx="${x + 154}" cy="380" r="9" ${s("#c9a24a", 2)}/>`;
  }
  // window with curtains
  wall += `<rect x="300" y="60" width="480" height="420" ${s("#ffffff", 6)}/><rect x="318" y="78" width="444" height="384" fill="#9cc9df"/><ellipse cx="420" cy="200" rx="90" ry="26" fill="#ffffff" opacity="0.9"/><rect x="318" y="350" width="444" height="112" fill="#86b6a1"/><circle cx="380" cy="350" r="60" fill="#5f9e6a"/><circle cx="700" cy="360" r="70" fill="#78b87e"/>`;
  wall += `<path d="M538 78 V462 M318 270 H762" stroke="#ffffff" stroke-width="12"/>`;
  wall += `<path d="M280 40 h240 v460 q-80 20 -120 -20 q-40 -200 -120 -260 Z" ${s(O.accent)}/><path d="M800 40 h-240 v460 q80 20 120 -20 q40 -200 120 -260 Z" ${s(O.accent)}/>`;
  for (let i = 0; i < 6; i++) wall += `<path d="M${300 + i * 34} 50 v${380 - i * 50}" stroke="${tone(O.accent, 1.25)}" stroke-width="5" opacity="0.6"/><path d="M${780 - i * 34} 50 v${380 - i * 50}" stroke="${tone(O.accent, 1.25)}" stroke-width="5" opacity="0.6"/>`;
  wall += `<rect x="260" y="28" width="560" height="22" rx="11" ${s("#a87b4e")}/>`;
  // a potted plant on the sill
  wall += `<rect x="580" y="430" width="70" height="56" ${s("#c98a62")}/><circle cx="600" cy="420" r="30" ${s("#5f9e6a")}/><circle cx="634" cy="410" r="26" ${s("#78b87e")}/>`;
  // counter with drawers, sink, stove + pot
  const cTop = tBot;
  wall += `<rect x="${x0 - 400}" y="${cTop}" width="${W + 800}" height="${WB - cTop}" ${s("#e9dcbd")}/><rect x="${x0 - 400}" y="${cTop - 20}" width="${W + 800}" height="30" ${s("#9a8a78")}/>`;
  for (let x = -560; x < 1700; x += 220) wall += `<rect x="${x + 10}" y="${cTop + 34}" width="200" height="${WB - cTop - 70}" rx="6" fill="none" stroke="#c9b48a" stroke-width="4"/><rect x="${x + 85}" y="${cTop + 60}" width="50" height="10" rx="5" fill="#9a8a78"/>`;
  wall += `<rect x="340" y="${cTop - 30}" width="200" height="18" ${s("#c9ced6")}/><path d="M440 ${cTop - 30} v-80 q0 -24 30 -24 h20" fill="none" stroke="#9aa3b5" stroke-width="10" stroke-linecap="round"/>`;
  wall += `<rect x="-140" y="${cTop - 40}" width="260" height="34" ${s("#3d4a5c")}/><circle cx="-80" cy="${cTop - 46}" r="20" fill="#5a6478"/><circle cx="60" cy="${cTop - 46}" r="20" fill="#5a6478"/>`;
  wall += `<path d="M-40 ${cTop - 56} h120 v-80 h-120 Z" ${s("#c8324a")}/><rect x="-50" y="${cTop - 146}" width="140" height="16" rx="8" ${s("#a8253a")}/><rect x="80" y="${cTop - 110}" width="34" height="10" rx="5" ${s("#3d4a5c", 2)}/>`;
  for (const dx of [-10, 30, 64]) wall += `<path d="M${dx} ${cTop - 156} q-14 -30 0 -60 q14 -30 0 -60" fill="none" stroke="#ffffff" stroke-width="7" opacity="0.55" stroke-linecap="round"/>`;
  // fridge with magnets and an optional couple photo
  const fx = 1000;
  wall += `<rect x="${fx}" y="${WB - 760}" width="250" height="760" rx="22" ${s("#f4f6f8")}/><path d="M${fx} ${WB - 500} h250" stroke="${INK}" stroke-width="${LW}"/><rect x="${fx + 214}" y="${WB - 700}" width="12" height="150" rx="6" ${s("#c9ced6", 2)}/><rect x="${fx + 214}" y="${WB - 460}" width="12" height="200" rx="6" ${s("#c9ced6", 2)}/>`;
  wall += `<rect x="${fx + 30}" y="${WB - 720}" width="70" height="90" ${s("#ffffff", 2.4)} transform="rotate(-6 ${fx + 65} ${WB - 675})"/><path d="M${fx + 40} ${WB - 700} h50 M${fx + 40} ${WB - 684} h40 M${fx + 40} ${WB - 668} h46" stroke="#9aa3b5" stroke-width="4" transform="rotate(-6 ${fx + 65} ${WB - 675})"/>`;
  wall += `<circle cx="${fx + 160}" cy="${WB - 690}" r="14" ${s("#f2c94c", 2)}/><circle cx="${fx + 120}" cy="${WB - 600}" r="12" ${s(O.accent, 2)}/><rect x="${fx + 150}" y="${WB - 620}" width="24" height="24" rx="4" ${s("#3d8fe0", 2)}/>`;
  if (O.couplePhoto) {
    // the ex-couple's photo, with a heart (a gag that pays off later)
    wall += `<g transform="rotate(5 ${fx + 125} ${WB - 380})"><rect x="${fx + 60}" y="${WB - 440}" width="130" height="120" ${s("#ffffff", 3)}/><rect x="${fx + 70}" y="${WB - 430}" width="110" height="84" fill="#9cc9df"/>` +
      `<circle cx="${fx + 102}" cy="${WB - 382}" r="20" fill="#e8b28a"/><path d="M${fx + 82} ${WB - 388} q20 -34 40 0 l-6 -16 -8 10 -6 -14 -8 12 Z" fill="#23212f"/><path d="M${fx + 98} ${WB - 402} l4 -16 4 16 Z" fill="#3d8fe0"/>` +
      `<circle cx="${fx + 148}" cy="${WB - 382}" r="20" fill="#f0c3a0"/><path d="M${fx + 126} ${WB - 380} q22 -44 44 0 v36 h-8 v-30 q-14 -20 -28 0 v30 h-8 Z" fill="#24161c"/><path d="M${fx + 120} ${WB - 350} h56 v4 h-56 Z" fill="#c8324a"/>` +
      `<path d="M${fx + 125} ${WB - 324} c-14 -14 -24 -2 -14 8 l14 12 14 -12 c10 -10 0 -22 -14 -8 Z" ${s("#e8665a", 2)}/></g>`;
  }
  if (O.sign) {
    const sx = O.sign.x ?? -380, sy = O.sign.y ?? 560;
    wall += `<g transform="rotate(-2 ${sx} ${sy})"><rect x="${sx - 170}" y="${sy - 120}" width="340" height="250" rx="10" ${s("#2f4c3e", 6)}/><rect x="${sx - 156}" y="${sy - 106}" width="312" height="222" rx="6" fill="#3f6a52"/>` +
      `<text x="${sx}" y="${sy + 30}" font-family="Inter, DejaVu Sans, sans-serif" font-weight="900" font-size="130" text-anchor="middle" fill="#f4f1ea">${O.sign.big}</text>` +
      `<text x="${sx}" y="${sy + 92}" font-family="Inter, DejaVu Sans, sans-serif" font-weight="900" font-size="30" text-anchor="middle" fill="#f2c94c">${O.sign.text}</text>` +
      `<circle cx="${sx}" cy="${sy - 150}" r="8" fill="${INK}"/><path d="M${sx} ${sy - 150} L${sx - 120} ${sy - 118} M${sx} ${sy - 150} L${sx + 120} ${sy - 118}" stroke="${INK}" stroke-width="4"/></g>`;
  }
  // clock and a calendar
  wall += `<circle cx="-330" cy="240" r="70" ${s("#ffffff", 5)}/><path d="M-330 240 v-46 M-330 240 h34" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><circle cx="-330" cy="240" r="8" fill="${INK}"/>`;
  wall += `<rect x="1320" y="140" width="160" height="200" ${s("#ffffff", 3)}/><rect x="1320" y="140" width="160" height="44" fill="${O.accent}"/>`;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) wall += `<rect x="${1332 + c * 29}" y="${200 + r * 33}" width="22" height="24" fill="${r === 2 && c === 3 ? "#f2c94c" : "#e6e2dc"}"/>`;
  // shelf with jars
  wall += `<rect x="-560" y="560" width="330" height="18" ${s("#a87b4e")}/>`;
  ["#e8665a", "#f2c94c", "#86b6a1", "#c98a62"].forEach((c, i) => (wall += `<rect x="${-540 + i * 78}" y="${480}" width="56" height="80" rx="8" ${s("#f4f1ea", 2.4)}/><rect x="${-540 + i * 78}" y="${520}" width="56" height="40" fill="${c}" opacity="0.85"/><rect x="${-544 + i * 78}" y="470" width="64" height="16" rx="4" ${s(tone(c, 0.7), 2)}/>`));

  // ---- ground (parallax 1)
  const ground = perspectiveFloor(O, "checks", "#efe6d2", "#c9b9a0");

  // ---- front (parallax 1): the dining table, people "seated" behind it
  let front = "";
  if (O.table) {
    const { x, w } = O.table, top = O.floor - 250, bot = O.floor + 90, cloth = O.table.cloth ?? "#f4f1ea";
    front += `<ellipse cx="${x}" cy="${bot - 10}" rx="${w * 0.6}" ry="40" fill="#4a3d2c" opacity="0.25"/>`;
    front += `<path d="M${x - w / 2 - 30} ${top + 30} L${x - w / 2 - 50} ${bot} H${x + w / 2 + 50} L${x + w / 2 + 30} ${top + 30} Z" ${s(cloth)}/>`;
    // gingham cloth
    for (let i = -6; i <= 6; i++) front += `<path d="M${x + i * (w / 12)} ${top + 30} L${x + i * (w / 12) * 1.1} ${bot}" stroke="${O.accent}" stroke-width="14" opacity="0.35"/>`;
    front += `<path d="M${x - w / 2 - 50} ${top + 30} h${w + 100} l-12 -40 h${-w - 76} Z" ${s(tone(cloth, 0.95))}/>`;
    for (const px of O.table.plates ?? [x]) {
      front += `<ellipse cx="${px}" cy="${top + 6}" rx="96" ry="24" ${s("#ffffff", 2.8)}/><ellipse cx="${px}" cy="${top + 2}" rx="60" ry="13" fill="#f2c94c"/><ellipse cx="${px - 20}" cy="${top - 2}" rx="26" ry="9" fill="#a8553f"/><ellipse cx="${px + 22}" cy="${top}" rx="20" ry="8" fill="#78b87e"/>`;
      front += `<rect x="${px + 108}" y="${top - 60}" width="34" height="62" rx="6" ${s("#bfe0ec", 2.4)}/><rect x="${px + 108}" y="${top - 30}" width="34" height="32" fill="#e7a83a" opacity="0.8"/>`;
    }
  }
  return {
    background: "#f3ead6",
    layers: [
      { id: "wall", z: -4, parallax: 0.85, art: wall },
      { id: "ground", z: -2, parallax: 1, art: ground },
      ...(front ? [{ id: "front", z: 8, parallax: 1, art: front }] : []),
      { id: "screen", z: 9, parallax: 0, art: screenLayer("#fff6dc", 0.3) },
    ],
  };
}
