/**
 * A simple perspective street for the 2D engine (V4 note: depth without top-down).
 *
 * A pinhole camera at (x, height, z) looking down the street (+Z), level, with a horizontal FOV.
 * A world point (X, Y up, Z) lands on screen at
 *     sx = 540 + f·(X − camX)/d,   sy = HOR + f·(h − Y)/d,   scale = f/d,   d = Z − camZ,
 * so everything placed in the world (actors, lamps, signs, pillars, road dashes) shrinks as 1/d and
 * slides at its own speed when the camera moves: a dolly (camZ) or a crane (h) gives true parallax.
 *
 * The street planes (road, sidewalks, the two house fronts) are infinite along Z, so a dolly leaves
 * their outline unchanged; a crane only stretches it vertically about the horizon: the ground and
 * the walls below eye level by h/h0, the walls above eye level by (Hw − h)/(Hw − h0). Those are
 * props anchored at the vanishing point with a per-axis scale track — exact for straight planes.
 *
 * Output: props + tracks to merge into the scene doc, and a sky set. No engine change.
 */
type Key = [number, number | [number, number], string?];
export interface PerspSpec {
  fov?: number; // horizontal, degrees (default 60)
  horizon?: number; // screen y of the vanishing point (default 760)
  street?: { road?: number; wall?: number; wallH?: number; length?: number };
  /** camera keys: [t, z, height] (x stays 0) */
  cam: [number, number, number][];
  /** actors walking in the world: id → base scale and [t, X, Z] keys */
  actors: Record<string, { scale?: number; path: [number, number, number][] }>;
}

const lerpKeys = (keys: number[][], t: number, i: number) => {
  if (t <= keys[0]![0]!) return keys[0]![i]!;
  for (let k = 1; k < keys.length; k++) {
    const a = keys[k - 1]!, b = keys[k]!;
    if (t <= b[0]!) { const u = (t - a[0]!) / Math.max(1e-6, b[0]! - a[0]!), e = u * u * (3 - 2 * u); return a[i]! + (b[i]! - a[i]!) * e; }
  }
  return keys[keys.length - 1]![i]!;
};

export function perspStreet(spec: PerspSpec, dur: number) {
  const f = 540 / Math.tan(((spec.fov ?? 60) * Math.PI) / 360);
  const HOR = spec.horizon ?? 760;
  const ROAD = spec.street?.road ?? 330, W = spec.street?.wall ?? 760, HW = spec.street?.wallH ?? 1900, LEN = spec.street?.length ?? 9000;
  const h0 = spec.cam[0]![2];
  const camZ = (t: number) => lerpKeys(spec.cam, t, 1), camH = (t: number) => lerpKeys(spec.cam, t, 2);
  const STEP = 1 / 12, times: number[] = [];
  for (let t = 0; t < dur; t += STEP) times.push(+t.toFixed(4));
  times.push(+dur.toFixed(4));
  const props: Record<string, unknown>[] = [];
  const tracks: Record<string, Key[]> = {};
  const r = (v: number) => Math.round(v * 100) / 100;
  /** the per-frame placement of a world point (ground contact at Y) */
  const place = (id: string, kind: "props" | "actors", X: (t: number) => number, Z: (t: number) => number, base = 1, Y = 0) => {
    const kx: Key[] = [], ky: Key[] = [], ks: Key[] = [], kz: Key[] = [], ko: Key[] = [];
    for (const t of times) {
      const d = Z(t) - camZ(t), vis = d > 120;
      const dd = Math.max(d, 120);
      kx.push([t, r(540 + (f * X(t)) / dd), "linear"]);
      ky.push([t, r(HOR + (f * (camH(t) - Y)) / dd), "linear"]);
      ks.push([t, r((base * f) / dd * 1000) / 1000, "linear"]);
      kz.push([t, r(-0.4 - Math.min(4, d / 2500)), "linear"]);
      if (kind === "props") ko.push([t, vis ? 1 : 0, "hold"]);
    }
    tracks[`${kind}.${id}.x`] = kx; tracks[`${kind}.${id}.y`] = ky; tracks[`${kind}.${id}.scale`] = ks; tracks[`${kind}.${id}.z`] = kz;
    if (kind === "props") tracks[`props.${id}.opacity`] = ko;
  };
  // ---- the street planes, anchored at the vanishing point
  const B = 4000; // reach of the planes (screen units from the vanishing point)
  const ray = (X: number, y: number) => (X / h0) * y; // ground ray x at depth-row y below the horizon
  const low =
    `<rect x="${-B}" y="0" width="${2 * B}" height="${B}" fill="#2a2a3c"/>` +
    // sidewalks and curbs
    [-1, 1].map((s) => `<path d="M0 0 L${ray(s * ROAD, B)} ${B} L${ray(s * W, B)} ${B} Z" fill="#46445f"/><path d="M0 0 L${ray(s * ROAD, B)} ${B}" stroke="#77749a" stroke-width="10"/>`).join("") +
    // the walls below eye level
    [-1, 1].map((s) => `<path d="M0 0 L${ray(s * W, B)} ${B} L${s * B} ${B} L${s * B} 0 Z" fill="${s < 0 ? "#3a2f63" : "#2c2552"}"/>`).join("");
  const top = (s: number) => -(B * (HW - h0)) / W; // wall top ray y at x = ±B
  const high =
    [-1, 1].map((s) => `<path d="M0 0 L${s * B} 0 L${s * B} ${top(s)} Z" fill="${s < 0 ? "#3a2f63" : "#2c2552"}"/>` +
      // eaves and a window band (lines along the wall, toward the vanishing point)
      `<path d="M0 0 L${s * B} ${top(s)}" stroke="#14112a" stroke-width="14"/>` +
      `<path d="M0 0 L${s * B} ${(-B * (700 - h0)) / W}" stroke="#4b3f7c" stroke-width="8"/>`).join("");
  props.push({ id: "pp_low", art: low, x: 540, y: HOR, z: -4.8, scale: 1 }, { id: "pp_high", art: high, x: 540, y: HOR, z: -4.8, scale: 1 });
  const sLow: Key[] = [], sHigh: Key[] = [];
  for (const t of times) { const h = camH(t); sLow.push([t, [1, r((h / h0) * 1000) / 1000], "linear"]); sHigh.push([t, [1, r(((HW - h) / (HW - h0)) * 1000) / 1000], "linear"]); }
  tracks["props.pp_low.scale"] = sLow; tracks["props.pp_high.scale"] = sHigh;
  // ---- the street furniture (each faces the camera, ground contact at its origin)
  const add = (id: string, art: string, X: number, Z: number, Y = 0) => { props.push({ id, art, x: 540, y: HOR, z: -1, scale: 1 }); place(id, "props", () => X, () => Z, 1, Y); };
  const pillar = `<rect x="-11" y="${-HW}" width="22" height="${HW}" fill="#1a1634"/>`;
  const door = (c: string) => `<rect x="-17" y="-270" width="34" height="270" fill="${c}"/><rect x="-17" y="-270" width="34" height="270" fill="none" stroke="#14112a" stroke-width="5"/>`;
  const win = `<rect x="-13" y="-120" width="26" height="120" fill="#ffd98a"/>`;
  const lamp = (s: number) => `<rect x="-8" y="-960" width="16" height="960" fill="#1d1a33"/><path d="M0 -950 h${-s * 120}" stroke="#1d1a33" stroke-width="12"/><circle cx="${-s * 120}" cy="-935" r="18" fill="#fff2c4"/><circle cx="${-s * 120}" cy="-935" r="42" fill="#fff2c4" opacity="0.25"/>`;
  const sign = (c: string) => `<path d="M0 -920 v40" stroke="#1d1a33" stroke-width="8"/><rect x="-70" y="-880" width="140" height="150" rx="14" fill="${c}" stroke="#14112a" stroke-width="7"/><circle cx="0" cy="-805" r="34" fill="#fff4d8" opacity="0.85"/>`;
  const dash = `<ellipse cx="0" cy="0" rx="34" ry="8" fill="#cfc79c"/>`;
  const COL = ["#d1495b", "#2e86ab", "#f4a259", "#5b8e7d", "#8f5bd1"];
  let n = 0;
  for (let Z = 300; Z < LEN; Z += 520) for (const s of [-1, 1]) {
    add(`pq${n++}`, pillar, s * W, Z);
    add(`pq${n++}`, ((Z / 520) | 0) % 2 ? door("#ffcf73") : door("#55507a"), s * W, Z + 200);
    add(`pq${n++}`, win, s * W, Z + 360, 640);
  }
  for (let Z = 600; Z < LEN; Z += 1300) for (const s of [-1, 1]) add(`pq${n++}`, lamp(s), s * (ROAD + 40), Z + (s > 0 ? 650 : 0));
  for (let Z = 900; Z < LEN; Z += 1040) for (const s of [-1, 1]) add(`pq${n++}`, sign(COL[(n >> 1) % COL.length]!), s * (W - 90), Z + (s > 0 ? 520 : 0));
  for (let Z = 200; Z < LEN; Z += 460) add(`pq${n++}`, dash, 0, Z);
  // the far end of the street: a row of house fronts facing the camera
  let far = "";
  for (let x = -1600; x < 1600; x += 400) { const hh = 1500 + ((x * 7919) % 5) * 220; far += `<rect x="${x}" y="${-hh}" width="400" height="${hh}" fill="#251f47" stroke="#14112a" stroke-width="20"/><rect x="${x + 150}" y="${-hh + 300}" width="100" height="140" fill="#ffd98a"/>`; }
  add("pq_far", far, 0, LEN);
  // ---- actors
  for (const [id, a] of Object.entries(spec.actors)) place(id, "actors", (t) => lerpKeys(a.path, t, 1), (t) => lerpKeys(a.path, t, 2), a.scale ?? 1);
  return { props, tracks };
}

/** The sky behind the street (screen-fixed): night gradient, stars and the moon low over the far end. */
export function perspSky(o: { horizon?: number } = {}) {
  const HOR = o.horizon ?? 760;
  let stars = "";
  for (let i = 0; i < 40; i++) { const x = (Math.sin(i * 12.99) * 43758.5) % 1, y = (Math.sin(i * 78.23) * 12345.6) % 1; stars += `<circle cx="${Math.abs(x) * 1080}" cy="${Math.abs(y) * (HOR - 60)}" r="${2 + (i % 3)}" fill="#dae4ff" fill-opacity="0.8"/>`; }
  return {
    background: "#0d1033",
    layers: [{ id: "sky", z: -5, parallax: 0, art: `<defs><linearGradient id="psky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a2a"/><stop offset="1" stop-color="#27306e"/></linearGradient></defs><rect x="0" y="0" width="1080" height="1920" fill="url(#psky)"/>${stars}<circle cx="560" cy="${HOR - 330}" r="95" fill="#f1f0dc"/><circle cx="530" cy="${HOR - 350}" r="22" fill="#d8d6bf"/>` }],
  };
}
