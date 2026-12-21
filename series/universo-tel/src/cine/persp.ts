/**
 * Perspective worlds for the 2D engine (V4/V5 notes: depth without top-down).
 *
 * A pinhole camera at (x, h, z) looking down +Z, level, horizontal FOV `fov`, with a vertical lens
 * shift (`hor`: the screen y of the horizon). A world point (X, Y up, Z) lands on screen at
 *     sx = 540 + f·(X − x)/d,   sy = hor + f·(h − Y)/d,   d = Z − z,   f = 540 / tan(fov/2).
 *
 * The world (street or bakery) is a list of primitives: flat polygons (floor, walls, windows, tiles —
 * projected exactly, clipped at the near plane) and billboards (lamps, signs, cars, breads: art that
 * faces the camera, scaled by f/d). For every frame where the camera moved, the painter projects the
 * whole world into exact screen polygons (props shown only on those frames: hidden props cost
 * nothing). Actors and world-placed objects get x/y/scale/z tracks from the same projection, so a
 * dolly (z), crane (h) or a cut to another camera is consistent everywhere, with true parallax.
 * Depth order: primitives are split into bins between the actors' depths (z between theirs).
 * The 2D camera of the scene stays at identity (target [540,960], zoom 1).
 */
type V3 = [number, number, number];
type Key = [number, number | [number, number], string?];
type Prim =
  | { t: "poly"; pts: V3[]; fill: string; op?: number; flat?: boolean }
  | { t: "line"; pts: V3[]; width: number; color: string; flat?: boolean }
  | { t: "bb"; p: V3; art: string; flat?: boolean };
export interface PerspSpec {
  world: "street" | "bakery";
  fov?: number;
  /** camera keys [t, x, z, h, hor]; a cut is two keys 0.001 s apart */
  cam: [number, number, number, number, number][];
  actors: Record<string, { scale?: number; path: [number, number, number][]; shadow?: boolean }>;
  /** world-placed objects (not held): ground/height point and base scale */
  objects?: Record<string, { X: number; Y: number; Z: number; scale?: number }>;
  /** effects in the world, scene-local seconds: a water jet in an arc, splash drops, face drips */
  effects?: Effect[];
  /** actor floor shadow: opacity and a sideways throw (light from the other side) */
  shadow?: { op?: number; dx?: number };
}
export type Effect =
  | { kind: "jet"; t0: number; t1: number; from: V3; to: V3; sag?: number }
  | { kind: "drops"; t0: number; at: V3; n?: number; floor?: number; marks?: boolean }
  | { kind: "drips"; t0: number; t1: number; at: V3; spread?: number };
const EFX_TAIL = 0.9;
function effectPrims(es: Effect[], t: number): Prim[] {
  const P: Prim[] = [];
  for (const e of es) {
    if (e.kind === "jet") {
      if (t < e.t0 || t > e.t1) continue;
      const L = e.t1 - e.t0, uh = Math.min(1, (t - e.t0) / (0.6 * L)), ut = Math.max(0, (t - e.t0 - 0.4 * L) / (0.6 * L)), sag = e.sag ?? 160;
      const pts: V3[] = [];
      for (let k = 0; k <= 12; k++) { const u = ut + ((uh - ut) * k) / 12; pts.push([e.from[0] + (e.to[0] - e.from[0]) * u, e.from[1] + (e.to[1] - e.from[1]) * u + 4 * sag * u * (1 - u), e.from[2] + (e.to[2] - e.from[2]) * u]); }
      P.push({ t: "line", pts, width: 34, color: "#8fd3ff" }, { t: "line", pts, width: 12, color: "#effaff" });
    } else if (e.kind === "drops") {
      const n = e.n ?? 14, fl = e.floor ?? 0;
      for (let k = 0; k < n; k++) {
        const vx = (rnd(k * 3 + e.t0) - 0.5) * 700, vy = 250 + rnd(k * 5 + e.t0) * 600, vz = (rnd(k * 7 + e.t0) - 0.5) * 300, g = 2600;
        const tl = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, e.at[1] - fl))) / g, dt = t - e.t0;
        const land: V3 = [e.at[0] + vx * tl, fl, e.at[2] + vz * tl];
        if (dt >= 0 && dt < tl) P.push({ t: "bb", p: [e.at[0] + vx * dt, e.at[1] + vy * dt - (g * dt * dt) / 2, e.at[2] + vz * dt], art: `<circle r="11" fill="#9fdcff" stroke="#e8f8ff" stroke-width="3"/>` });
        else if (dt >= tl && e.marks !== false) P.push({ ...ellipseY(land[0], land[2], 34 + 20 * rnd(k), 18, "#7fc4ee", 0.55), pts: (ellipseY(land[0], land[2], 34 + 20 * rnd(k), 18, "#7fc4ee", 0.55) as any).pts.map((q: V3) => [q[0], fl + 1, q[2]]), flat: fl < 1 } as Prim);
      }
    } else if (t >= e.t0 && t <= e.t1) {
      const sp = e.spread ?? 60;
      for (let k = 0; k < 6; k++) { const ph = ((t - e.t0) / 0.45 + rnd(k)) % 1; P.push({ t: "bb", p: [e.at[0] + (rnd(k + 9) - 0.5) * 2 * sp, e.at[1] - 40 - ph * 260, e.at[2] - 20], art: `<path d="M0 -16 Q9 0 0 9 Q-9 0 0 -16Z" fill="#9fdcff" stroke="#e8f8ff" stroke-width="3"/>` }); }
    }
  }
  return P;
}

const lerpKeys = (keys: number[][], t: number, i: number) => {
  if (t <= keys[0]![0]!) return keys[0]![i]!;
  for (let k = 1; k < keys.length; k++) {
    const a = keys[k - 1]!, b = keys[k]!;
    if (t <= b[0]!) { const u = (t - a[0]!) / Math.max(1e-6, b[0]! - a[0]!), e = u * u * (3 - 2 * u); return a[i]! + (b[i]! - a[i]!) * e; }
  }
  return keys[keys.length - 1]![i]!;
};
const rnd = (i: number) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
const r1 = (v: number) => Math.round(v * 10) / 10;

// ------------------------------------------------------------------ worlds
const quadX = (X: number, z1: number, z2: number, y1: number, y2: number, fill: string, o: { op?: number; flat?: boolean } = {}): Prim => ({ t: "poly", pts: [[X, y1, z1], [X, y1, z2], [X, y2, z2], [X, y2, z1]], fill, ...o });
const quadY = (Y: number, x1: number, x2: number, z1: number, z2: number, fill: string, o: { op?: number; flat?: boolean } = {}): Prim => ({ t: "poly", pts: [[x1, Y, z1], [x2, Y, z1], [x2, Y, z2], [x1, Y, z2]], fill, ...o });
const quadZ = (Z: number, x1: number, x2: number, y1: number, y2: number, fill: string, o: { op?: number; flat?: boolean } = {}): Prim => ({ t: "poly", pts: [[x1, y1, Z], [x2, y1, Z], [x2, y2, Z], [x1, y2, Z]], fill, ...o });
const ellipseY = (X: number, Z: number, rx: number, rz: number, fill: string, op: number): Prim => ({ t: "poly", flat: true, fill, op, pts: Array.from({ length: 16 }, (_, i) => [X + rx * Math.cos((i / 16) * 2 * Math.PI), 1, Z + rz * Math.sin((i / 16) * 2 * Math.PI)] as V3) });

function street(font: string): Prim[] {
  const P: Prim[] = [];
  const ROAD = 380, W = 820, LEN = 9000, flat = { flat: true };
  P.push(quadY(0, -ROAD, ROAD, -400, LEN, "#2b2a3d", flat));
  for (let z = -400, i = 0; z < LEN; z += 240, i++) if (i % 2) P.push(quadY(0.5, -ROAD, ROAD, z, z + 240, "#322f47", flat));
  for (let z = -300; z < LEN; z += 480) P.push(quadY(1, -14, 14, z, z + 170, "#d9cf9a", flat));
  for (const s of [-1, 1]) {
    P.push(quadY(0, s * ROAD, s * W, -400, LEN, "#4a4763", flat));
    for (let z = -400; z < LEN; z += 300) P.push(quadY(0.5, s * ROAD, s * W, z, z + 12, "#3c3956", flat));
    P.push(quadX(s * ROAD, -400, LEN, 0, 28, "#77739b", flat));
  }
  // buildings: side faces along the sidewalks, each with its height, colour, windows, door, balcony
  const COL = ["#3b2f5e", "#2f3a5e", "#4a2f4f", "#36324f", "#2f4a52", "#503a3a", "#41365f"];
  let eyes = 0, k = 0;
  for (const s of [-1, 1]) {
    for (let z = -300; z < LEN - 200; k++) {
      const w = 520 + Math.round(rnd(k) * 380), H = 1300 + Math.round(rnd(k + 50) * 1300), z2 = Math.min(LEN, z + w);
      const X = s * W, c = COL[k % COL.length]!;
      P.push(quadX(X, z, z2, 0, H, c, flat), quadX(X, z, z + 26, 0, H, "#1c1733", flat), quadX(X, z, z2, H - 60, H, "#1a1530", flat));
      for (let y = 520; y < H - 240; y += 360) for (let wz = z + 90; wz + 120 < z2 - 60; wz += 230) {
        const lit = rnd(k * 31 + y + wz) < 0.45;
        P.push(quadX(X - s, wz, wz + 120, y, y + 160, lit ? "#ffd98a" : "#1d1a35", flat));
        if (!lit && eyes < 6 && rnd(wz + y * 3) < 0.2 && wz > 1200) { eyes++; P.push(quadX(X - 2 * s, wz + 30, wz + 50, y + 90, y + 104, "#ff2a2a", flat), quadX(X - 2 * s, wz + 70, wz + 90, y + 90, y + 104, "#ff2a2a", flat)); }
      }
      const dz = z + w / 2 - 70, warm = rnd(k + 7) < 0.5;
      P.push(quadX(X - s, dz - 14, dz + 154, 0, 330, "#1c1733", flat), quadX(X - 2 * s, dz, dz + 140, 0, 310, warm ? "#ffcf73" : "#5a3b2a", flat));
      if (rnd(k + 90) < 0.5 && H > 1500) {
        const by = 900, bz = z + w / 2 - 150;
        P.push(quadY(by, X, X - s * 90, bz, bz + 300, "#1c1733", flat), quadX(X - s, bz + 40, bz + 260, by, by + 200, "#ffd98a", flat), quadX(X - s * 90, bz, bz + 300, by, by + 100, "#16122c", { op: 0.9, flat: true }));
      }
      z = z2;
    }
  }
  // street furniture (billboards, depth-sorted with the actors)
  const sign = (t: string, c: string, icon = "") => `<path d="M0 -40 h${-1}" /><rect x="-120" y="-150" width="240" height="120" rx="16" fill="${c}" stroke="#14112a" stroke-width="8"/>${icon}<text x="0" y="-74" font-family="${font}" font-size="40" font-weight="700" text-anchor="middle" fill="#fff6e0">${t}</text><rect x="-6" y="-30" width="12" height="30" fill="#1d1a33"/>`;
  P.push({ t: "bb", p: [-(W - 130), 760, 1500], art: sign("PADARIA", "#c8553d") });
  P.push({ t: "bb", p: [W - 130, 760, 2300], art: sign("FARMÁCIA", "#2f8f5b", `<path d="M-100 -118 h22 v-22 h16 v22 h22 v16 h-22 v22 h-16 v-22 h-22 Z" fill="#fff6e0"/>`) });
  P.push({ t: "bb", p: [-(W - 130), 760, 3600], art: sign("BAZAR", "#3d6fc8") }, { t: "bb", p: [W - 130, 760, 4700], art: sign("LANCHES", "#b8418f") });
  const lamp = (s: number) => `<path d="M${-s * 130} -935 L${-s * 130 - 150} 0 L${-s * 130 + 150} 0 Z" fill="#ffe9a8" opacity="0.13"/><rect x="-8" y="-980" width="16" height="980" fill="#1d1a33"/><path d="M0 -965 h${-s * 140}" stroke="#1d1a33" stroke-width="12"/><path d="M${-s * 130 - 34} -935 h68 l-12 -22 h-44 Z" fill="#1d1a33"/><ellipse cx="${-s * 130}" cy="-932" rx="26" ry="9" fill="#fff2c4"/>`;
  for (let z = 300, i = 0; z < LEN; z += 1400, i++) for (const s of [-1, 1]) {
    const lz = z + (s > 0 ? 700 : 0);
    P.push({ t: "bb", p: [s * (ROAD + 50), 0, lz], art: lamp(s) }, ellipseY(s * (ROAD - 80), lz, 230, 150, "#ffe7a0", 0.16));
  }
  const car = (c: string) => `<ellipse cx="0" cy="-4" rx="230" ry="18" fill="#000" opacity="0.35"/><rect x="-205" y="-70" width="58" height="70" rx="12" fill="#121019"/><rect x="147" y="-70" width="58" height="70" rx="12" fill="#121019"/><path d="M-215 -60 Q-220 -170 -170 -180 L-120 -280 Q-110 -300 -80 -300 H80 Q110 -300 120 -280 L170 -180 Q220 -170 215 -60 Z" fill="${c}" stroke="#14112a" stroke-width="8"/><path d="M-105 -270 H105 L140 -190 H-140 Z" fill="#1b2540"/><rect x="-200" y="-150" width="60" height="26" rx="8" fill="#ff3b3b"/><rect x="140" y="-150" width="60" height="26" rx="8" fill="#ff3b3b"/><rect x="-60" y="-120" width="120" height="34" rx="4" fill="#e8e4d0"/>`;
  P.push({ t: "bb", p: [ROAD - 60, 0, 1300], art: car("#c9a23a") });
  P.push({ t: "bb", p: [ROAD - 170, 0, 2700], art: car("#2c8c9c") }, { t: "bb", p: [-(ROAD - 170), 0, 4000], art: car("#b63b3b") });
  const hydrant = `<rect x="-30" y="-150" width="60" height="150" rx="10" fill="#c8323c" stroke="#14112a" stroke-width="6"/><rect x="-46" y="-110" width="92" height="22" rx="8" fill="#a3262f"/><path d="M-26 -150 Q0 -190 26 -150 Z" fill="#c8323c" stroke="#14112a" stroke-width="6"/>`;
  const bags = `<path d="M-150 0 Q-170 -120 -80 -130 Q-60 -170 -20 -130 Q40 -140 30 0 Z" fill="#20202a" stroke="#0e0d14" stroke-width="6"/><path d="M0 0 Q-10 -150 80 -150 Q170 -130 150 0 Z" fill="#2b2b38" stroke="#0e0d14" stroke-width="6"/><rect x="40" y="-260" width="150" height="260" rx="10" fill="#3f5f3f" stroke="#14112a" stroke-width="6"/>`;
  const crates = `<rect x="-130" y="-140" width="140" height="140" fill="#8a5d3b" stroke="#3a2416" stroke-width="7"/><rect x="0" y="-120" width="130" height="120" fill="#9b6a44" stroke="#3a2416" stroke-width="7"/><rect x="-70" y="-250" width="130" height="110" fill="#7c5234" stroke="#3a2416" stroke-width="7"/><path d="M-130 -140 L10 0 M0 -120 L130 0" stroke="#3a2416" stroke-width="6"/>`;
  P.push({ t: "bb", p: [-(ROAD + 70), 0, 520], art: hydrant }, { t: "bb", p: [ROAD + 110, 0, 860], art: bags }, { t: "bb", p: [-(ROAD + 150), 0, 1250], art: crates },
    { t: "bb", p: [ROAD + 90, 0, 1900], art: hydrant }, { t: "bb", p: [-(ROAD + 120), 0, 2400], art: bags });
  const fog = `<defs><linearGradient id="pfog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa6d8" stop-opacity="0"/><stop offset="1" stop-color="#9aa6d8" stop-opacity="0.34"/></linearGradient></defs><rect x="-2600" y="-280" width="5200" height="280" fill="url(#pfog)"/>`;
  for (const z of [1800, 3000, 4400, 6200, 8200]) P.push({ t: "bb", p: [0, 0, z], art: fog });
  let far = "";
  for (let x = -2400; x < 2400; x += 400) { const hh = 1400 + Math.round(rnd(x) * 1200); far += `<rect x="${x}" y="${-hh}" width="400" height="${hh}" fill="#241e45" stroke="#14112a" stroke-width="20"/><rect x="${x + 150}" y="${-hh + 300}" width="100" height="140" fill="${rnd(x + 3) < 0.5 ? "#ffd98a" : "#1d1a35"}"/>`; }
  P.push({ t: "bb", p: [0, 0, LEN], art: far, flat: true });
  const hm = (k: number, l: number, w: number) => `<path d="M0 0 L${r1(l * Math.sin((k * Math.PI) / 30))} ${r1(-l * Math.cos((k * Math.PI) / 30))}" stroke="#1a1208" stroke-width="${w}" stroke-linecap="round"/>`;
  const insert = `<rect x="-900" y="-2200" width="1800" height="2200" fill="#3b2f5e"/>${Array.from({ length: 9 }, (_, i) => `<rect x="-900" y="${-2200 + i * 250}" width="1800" height="10" fill="#2e244c"/>`).join("")}` +
    `<rect x="-560" y="-1500" width="560" height="640" fill="#14102a" stroke="#1c1733" stroke-width="40"/><path d="M-280 -1500 V-860 M-560 -1180 H0" stroke="#1c1733" stroke-width="22"/>` +
    `<ellipse cx="-360" cy="-1240" rx="44" ry="26" fill="#ff2a2a"/><ellipse cx="-200" cy="-1240" rx="44" ry="26" fill="#ff2a2a"/><circle cx="-360" cy="-1240" r="10" fill="#1a0000"/><circle cx="-200" cy="-1240" r="10" fill="#1a0000"/><ellipse cx="-280" cy="-1240" rx="190" ry="90" fill="#ff2a2a" opacity="0.18"/>` +
    `<g transform="translate(420 -1240)"><circle r="300" fill="#fffaf0" stroke="#2a1d10" stroke-width="40"/>${Array.from({ length: 12 }, (_, i) => `<rect x="-8" y="-270" width="16" height="44" fill="#2a1d10" transform="rotate(${i * 30})"/>`).join("")}${hm(44.9, 160, 30)}${hm(59, 240, 18)}<circle r="22" fill="#c8323c"/></g>` +
    `<text x="420" y="-840" font-family="${font}" font-size="110" font-weight="700" text-anchor="middle" fill="#ffd98a">20:59</text>`;
  P.push({ t: "bb", p: [6000, 0, 3000], art: insert, flat: true });
  P.push({ t: "bb", p: [0, 72000, 200000], art: `<circle cx="0" cy="0" r="20000" fill="#f1f0dc"/><circle cx="-5200" cy="-4200" r="4200" fill="#d8d6bf"/>`, flat: true });
  return P;
}

function bakery(font: string): Prim[] {
  const P: Prim[] = [];
  const RW = 760, D = 1900, CH = 1500, T = 190, flat = { flat: true };
  for (let z = -600, i = 0; z < D; z += T, i++) for (let x = -RW, j = 0; x < RW; x += T, j++) P.push(quadY(0, x, x + T, z, z + T, (i + j) % 2 ? "#e9dcc4" : "#6b4a3a", flat));
  for (const s of [-1, 1]) {
    P.push(quadX(s * RW, -600, D, 0, CH, "#e8c48f", flat), quadX(s * RW - s, -600, D, 0, 420, "#7a4e33", flat), quadX(s * RW - 2 * s, -600, D, 410, 440, "#5a3523", flat));
    for (let z = -400; z < D; z += 500) P.push(quadX(s * RW - s, z, z + 300, 700, 1150, "#fff0cf", flat), quadX(s * RW - 2 * s, z + 145, z + 155, 700, 1150, "#b78b5b", flat));
  }
  P.push(quadY(CH, -RW, RW, -600, D, "#c9a676", flat), quadZ(D, -RW, RW, 0, CH, "#f0cf98", flat), quadZ(D - 1, -RW, RW, 0, 420, "#7a4e33", flat));
  // shelf of breads on the back wall
  const bread = (k: number) => [`<ellipse cx="0" cy="-34" rx="70" ry="34" fill="#d99a4e" stroke="#6b3d1a" stroke-width="5"/><path d="M-40 -48 l14 18 M-10 -56 l14 18 M20 -52 l14 18" stroke="#a8692e" stroke-width="5"/>`, `<rect x="-90" y="-34" width="180" height="30" rx="15" fill="#e0a75a" stroke="#6b3d1a" stroke-width="5"/>`, `<circle cx="0" cy="-36" r="36" fill="#c98a42" stroke="#6b3d1a" stroke-width="5"/>`][k % 3]!;
  for (const y of [760, 1040]) {
    P.push(quadY(y, -600, 600, D - 120, D, "#8a5a3a", flat), quadZ(D - 120, -600, 600, y - 22, y, "#5a3523", flat));
    for (let x = -540, k = 0; x <= 540; x += 135, k++) P.push({ t: "bb", p: [x, y, D - 60], art: bread(k + y), flat: true });
  }
  const clock = `<circle cx="0" cy="0" r="110" fill="#fffaf0" stroke="#3a2416" stroke-width="14"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${r1(86 * Math.sin((i * Math.PI) / 6))}" cy="${r1(-86 * Math.cos((i * Math.PI) / 6))}" r="7" fill="#3a2416"/>`).join("")}<path d="M0 0 L-62 0" stroke="#1a1208" stroke-width="12" stroke-linecap="round"/><path d="M0 0 L0 -82" stroke="#1a1208" stroke-width="8" stroke-linecap="round"/><circle r="10" fill="#c8323c"/>`;
  P.push({ t: "bb", p: [420, 1290, D - 2], art: clock, flat: true });
  P.push({ t: "bb", p: [-280, 1250, D - 2], art: `<rect x="-230" y="-60" width="460" height="120" rx="20" fill="#c8553d" stroke="#3a2416" stroke-width="8"/><text x="0" y="20" font-family="${font}" font-size="64" font-weight="700" text-anchor="middle" fill="#fff6e0">PADARIA</text>`, flat: true });
  const hang = `<path d="M0 -400 V-120" stroke="#3a2416" stroke-width="6"/><path d="M-70 -40 Q0 -150 70 -40 Z" fill="#3f6f5f" stroke="#1d332b" stroke-width="6"/><ellipse cx="0" cy="-40" rx="40" ry="10" fill="#fff2c4"/><path d="M-40 -40 L-190 330 L190 330 L40 -40 Z" fill="#fff2c4" opacity="0.12"/>`;
  for (const [x, z] of [[-350, 500], [350, 500], [0, 1300]] as const) P.push({ t: "bb", p: [x, CH - 330, z], art: hang });
  // the counter: front, top, glass case with breads (an object: drawn by depth, in front of the baker)
  const C1 = 1100, C2 = 1320, CHT = 360;
  P.push(quadZ(C1, -520, 520, 0, CHT, "#8a5a3a"), quadZ(C1 - 1, -520, 520, CHT - 30, CHT, "#5a3523"), quadZ(C1 - 1, -520, 520, 0, 24, "#5a3523"));
  for (let x = -440; x < 520; x += 240) P.push(quadZ(C1 - 2, x, x + 180, 70, CHT - 70, "#9c6a46"));
  P.push(quadY(CHT, -520, 520, C1, C2, "#d8b27a"));
  for (let x = -400, k = 0; x <= 400; x += 160, k++) P.push({ t: "bb", p: [x, CHT + 6, C1 + 110], art: bread(k) });
  // foreground: a basket of baguettes and a chair near the door (fill the lower third of wide shots)
  const basket = `<path d="M-170 -150 L-130 0 H130 L170 -150 Z" fill="#a8743f" stroke="#4a2c14" stroke-width="8"/><path d="M-160 -110 H160 M-150 -60 H150" stroke="#7a4e26" stroke-width="7"/>${[-90, -30, 30, 90].map((x, i) => `<rect x="${x - 18}" y="-330" width="36" height="220" rx="18" fill="#e0a75a" stroke="#6b3d1a" stroke-width="6" transform="rotate(${(i - 1.5) * 8} ${x} -150)"/>`).join("")}`;
  const chair = `<rect x="-110" y="-230" width="220" height="30" rx="8" fill="#6b4226" stroke="#2e1a0c" stroke-width="6"/><rect x="-100" y="-200" width="18" height="200" fill="#4a2c16"/><rect x="82" y="-200" width="18" height="200" fill="#4a2c16"/><rect x="-100" y="-520" width="200" height="40" rx="10" fill="#6b4226" stroke="#2e1a0c" stroke-width="6"/><rect x="-100" y="-500" width="18" height="290" fill="#4a2c16"/><rect x="82" y="-500" width="18" height="290" fill="#4a2c16"/>`;
  P.push({ t: "bb", p: [500, 0, 260], art: basket }, { t: "bb", p: [-560, 0, 340], art: chair });
  return P;
}

// ------------------------------------------------------------------ the painter
export function perspScene(spec: PerspSpec, dur: number, fps: number, font = "sans-serif") {
  const f = 540 / Math.tan(((spec.fov ?? 60) * Math.PI) / 360);
  const world = spec.world === "bakery" ? bakery(font) : street(font);
  const N = Math.round(dur * fps), NEAR = 60;
  const camAt = (t: number) => [1, 2, 3, 4].map((i) => lerpKeys(spec.cam, t, i)) as [number, number, number, number];
  const actorAt = (id: string, t: number) => { const p = spec.actors[id]!.path; return [lerpKeys(p, t, 1), lerpKeys(p, t, 2)] as [number, number]; };
  const zOf = (d: number) => -0.4 - Math.min(4, Math.max(0, d) / 2500);
  const props: Record<string, unknown>[] = [];
  const tracks: Record<string, Key[]> = {};
  // variants: one per frame while the camera moves, one per still stretch
  const vars: { f0: number; f1: number; c: [number, number, number, number] }[] = [];
  for (let i = 0; i <= N; i++) {
    const c = camAt(i / fps), v = vars[vars.length - 1];
    const live = (spec.effects ?? []).some((e) => i / fps >= e.t0 - 0.05 && i / fps <= ("t1" in e ? e.t1 : e.t0) + EFX_TAIL);
    if (v && !live && !(v as any).live && v.c.every((x, j) => Math.abs(x - c[j]!) < 0.05)) v.f1 = i + 1;
    else if (live) vars.push({ f0: i, f1: i + 1, c, live: true } as any); else vars.push({ f0: i, f1: i + 1, c });
  }
  vars.forEach((v, vi) => {
    const [cx, cz, h, hor] = v.c, tm = (v.f0 + v.f1 - 1) / 2 / fps;
    const proj = (p: V3) => { const d = p[2] - cz; return [540 + (f * (p[0] - cx)) / d, hor + (f * (h - p[1])) / d] as [number, number]; };
    const ad = Object.keys(spec.actors).map((id) => actorAt(id, tm)[1] - cz).sort((a, b) => a - b);
    const bins: { d: number; s: string }[][] = Array.from({ length: ad.length + 1 }, () => []);
    for (const pr of [...world, ...effectPrims(spec.effects ?? [], tm)]) {
      let d: number, svg = "";
      if (pr.t === "poly") {
        // clip at the near plane (Sutherland–Hodgman on z)
        const out: V3[] = [];
        for (let i = 0; i < pr.pts.length; i++) {
          const a = pr.pts[i]!, b = pr.pts[(i + 1) % pr.pts.length]!, da = a[2] - cz - NEAR, db = b[2] - cz - NEAR;
          if (da >= 0) out.push(a);
          if ((da >= 0) !== (db >= 0)) { const u = da / (da - db); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]); }
        }
        if (out.length < 3) continue;
        const sp = out.map(proj), xs = sp.map((p) => p[0]), ys = sp.map((p) => p[1]);
        if (Math.max(...xs) < -50 || Math.min(...xs) > 1130 || Math.max(...ys) < -50 || Math.min(...ys) > 1970) continue;
        d = out.reduce((s, p) => s + p[2], 0) / out.length - cz;
        svg = `<path d="M${sp.map((p) => `${r1(p[0])} ${r1(p[1])}`).join("L")}Z" fill="${pr.fill}"${pr.op !== undefined ? ` fill-opacity="${pr.op}"` : ""}/>`;
      } else if (pr.t === "line") {
        const q = pr.pts.filter((p) => p[2] - cz > NEAR);
        if (q.length < 2) continue;
        d = q.reduce((s2, p) => s2 + p[2], 0) / q.length - cz;
        svg = `<path d="M${q.map(proj).map((p) => `${r1(p[0])} ${r1(p[1])}`).join("L")}" fill="none" stroke="${pr.color}" stroke-width="${r1((pr.width * f) / d)}" stroke-linecap="round" stroke-linejoin="round"/>`;
      } else {
        d = pr.p[2] - cz;
        if (d < NEAR) continue;
        const [x, y] = proj(pr.p), s = f / d;
        if (x < -1600 * s - 200 || x > 1080 + 1600 * s + 200 || y < -200 || y - 3000 * s > 2100) continue;
        svg = `<g transform="translate(${r1(x)} ${r1(y)}) scale(${(Math.round(s * 10000) / 10000)})">${pr.art}</g>`;
      }
      // n = how many actors are nearer than this primitive (flat ground/walls: behind them all)
      bins[pr.flat ? ad.length : ad.filter((x) => x < d).length]!.push({ d, s: svg });
    }
    bins.forEach((list, n) => {
      if (!list.length) return;
      list.sort((a, b) => b.d - a.d);
      const zFar = n < ad.length ? zOf(ad[n]!) : -4.95, zNear = n > 0 ? zOf(ad[n - 1]!) : -0.05;
      const id = `pw_${vi}_${n}`;
      props.push({ id, art: list.map((x) => x.s).join(""), x: 0, y: 0, z: Math.round(((zFar + zNear) / 2) * 10000) / 10000, scale: 1 });
      const t0 = v.f0 / fps - 0.0005, t1 = v.f1 / fps - 0.0005;
      tracks[`props.${id}.opacity`] = v.f0 === 0 ? [[0, 1, "hold"], [t1, 0, "hold"]] : [[0, 0, "hold"], [t0, 1, "hold"], [t1, 0, "hold"]];
    });
  });
  // actors (and their soft shadow on the ground) and world-placed objects: tracks per frame
  const place = (key: string, X: (t: number) => number, Y: number, Z: (t: number) => number, base: number, shadow = false) => {
    const kx: Key[] = [], ky: Key[] = [], ks: Key[] = [], kz: Key[] = [], ko: Key[] = [];
    for (let i = 0; i <= N; i++) {
      const t = i / fps, [cx, cz, h, hor] = camAt(t), d = Math.max(NEAR, Z(t) - cz), s = f / d;
      kx.push([t, r1(540 + f * (X(t) - cx) / d), "linear"]);
      ky.push([t, r1(hor + f * (h - Y) / d), "linear"]);
      ks.push([t, shadow ? [Math.round(base * s * 1000) / 1000, Math.round(base * s * Math.max(0.12, Math.min(0.6, h / d)) * 1000) / 1000] : Math.round(base * s * 1000) / 1000, "linear"]);
      kz.push([t, Math.round((zOf(d) + (shadow ? -0.001 : 0)) * 10000) / 10000, "linear"]);
      // behind (or nearly at) the camera: hidden, never a giant off-frame drawing (resvg panics on those)
      const vis = Z(t) - cz > 150 && Math.abs(540 + (f * (X(t) - cx)) / d - 540) < 3000 ? 1 : 0;
      if (!ko.length || ko[ko.length - 1]![1] !== vis) ko.push([t, vis, "hold"]);
    }
    tracks[`${key}.x`] = kx; tracks[`${key}.y`] = ky; tracks[`${key}.scale`] = ks; tracks[`${key}.z`] = kz;
    if (ko.some((k) => k[1] === 0) && !key.startsWith("props.splash")) tracks[`${key}.opacity`] = ko;
  };
  for (const [id, a] of Object.entries(spec.actors)) {
    place(`actors.${id}`, (t) => actorAt(id, t)[0], 0, (t) => actorAt(id, t)[1], a.scale ?? 1);
    if (a.shadow !== false) {
      const sid = `psh_${id}`;
      const so = spec.shadow ?? {};
      props.push({ id: sid, art: `<ellipse cx="0" cy="0" rx="150" ry="150" fill="#05040c" fill-opacity="${so.op ?? 0.3}"/>`, x: 0, y: 0, z: -1, scale: 1 });
      place(`props.${sid}`, (t) => actorAt(id, t)[0] + (so.dx ?? 0), 0, (t) => actorAt(id, t)[1] + 1, 1, true);
    }
  }
  for (const [oid, o] of Object.entries(spec.objects ?? {})) place(`props.${oid}`, () => o.X, o.Y, () => o.Z, o.scale ?? 1);
  return { props, tracks };
}

/** Screen-fixed backdrops behind the worlds (the moon is a world billboard). */
export function perspSky() {
  let stars = "";
  for (let i = 0; i < 40; i++) stars += `<circle cx="${r1(rnd(i) * 1080)}" cy="${r1(rnd(i + 99) * 900)}" r="${2 + (i % 3)}" fill="#dae4ff" fill-opacity="0.8"/>`;
  return { background: "#0d1033", layers: [{ id: "sky", z: -5, parallax: 0, art: `<defs><linearGradient id="psky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a2a"/><stop offset="1" stop-color="#2a3372"/></linearGradient></defs><rect x="0" y="0" width="1080" height="1920" fill="url(#psky)"/>${stars}` }] };
}
export function perspRoom() {
  return { background: "#f0cf98", layers: [{ id: "room", z: -5, parallax: 0, art: `<rect x="0" y="0" width="1080" height="1920" fill="#e8c48f"/>` }] };
}
