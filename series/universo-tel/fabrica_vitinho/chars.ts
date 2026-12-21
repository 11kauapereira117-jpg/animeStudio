/**
 * Fábrica Vitinho: reusable flat-vector characters and props (thick dark-brown outline, flat saturated
 * colours, big heads and eyes). Every function returns an SVG fragment; people stand with feet at (x, y),
 * always facing the viewer (face always drawn). Units: the 1080×1920 frame.
 */
export const OL = "#4a2614";
export const W = 7;
const s = (fill: string, w = W) => `fill="${fill}" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const TX = (x: number, y: number, size: number, fill: string, text: string, anchor = "middle", stroke = true) =>
  `<text x="${x}" y="${y}" font-family="Inter" font-weight="900" font-size="${size}" text-anchor="${anchor}" fill="${fill}"${stroke ? ` stroke="${OL}" stroke-width="${Math.max(3, size / 12)}" paint-order="stroke"` : ""}>${text}</text>`;

export type Expr = "smile" | "shock" | "sad" | "sweat" | "proud" | "bored" | "cry" | "worried" | "serious" | "sweet" | "cross" | "laugh" | "forced" | "guilty" | "relief";
/** Wooden nose: length in px (0 = a normal nose). Grain lines, sanded tip. */
export function woodNose(cx: number, cy: number, len: number, r = 22, extra = "") {
  if (len <= 0) return `<ellipse cx="${cx}" cy="${cy}" rx="${r * 0.7}" ry="${r * 0.55}" ${s("#d08858", 5)}/>`;
  const x1 = cx + len;
  let g = `<path d="M${cx - 6} ${cy - r} L${x1 - r * 0.4} ${cy - r * 0.45} Q${x1 + r * 0.35} ${cy} ${x1 - r * 0.4} ${cy + r * 0.45} L${cx - 6} ${cy + r} Z" ${s("#e0b47a", 6)}/>`;
  for (let k = 1; k < 4; k++) g += `<path d="M${cx + 10} ${cy - r + k * r * 0.5} Q${cx + len * 0.5} ${cy - r + k * r * 0.5 + 6} ${x1 - r} ${cy - r * 0.4 + k * r * 0.25}" stroke="#a8763e" stroke-width="3" fill="none"/>`;
  if (len > 300) g += `<ellipse cx="${cx + len * 0.55}" cy="${cy + 2}" rx="12" ry="7" fill="#8a5a2e"/><ellipse cx="${cx + len * 0.3}" cy="${cy - 6}" rx="8" ry="5" fill="#8a5a2e"/>`;
  return g + extra;
}
function face(cx: number, cy: number, r: number, e: Expr, nose: number, skin: string) {
  const ex = r * 0.38, ey = cy - r * 0.08, er = r * 0.2;
  const eye = (x: number, look = 0, lid = 0, pupil = 0.5) =>
    `<ellipse cx="${x}" cy="${ey}" rx="${er}" ry="${er * 1.18}" ${s("#ffffff", 5)}/><circle cx="${x + look}" cy="${ey + 3}" r="${er * pupil}" fill="${OL}"/><circle cx="${x + look - er * 0.2}" cy="${ey - er * 0.25}" r="${er * 0.18}" fill="#fff"/>` +
    (lid ? `<path d="M${x - er - 3} ${ey - er * 1.2} H${x + er + 3} V${ey - er * 1.2 + lid * er * 2.2} H${x - er - 3} Z" fill="${skin}" stroke="${OL}" stroke-width="5"/>` : "");
  const brow = (x: number, tilt: number, dy = 0) => `<path d="M${x - er} ${ey - er * 1.5 + dy - tilt} L${x + er} ${ey - er * 1.5 + dy + tilt}" stroke="${OL}" stroke-width="9" stroke-linecap="round"/>`;
  const my = cy + r * 0.48;
  let f = "", mouth = "";
  switch (e) {
    case "smile": case "proud": case "relief":
      f = e === "relief" ? `<path d="M${cx - ex - er} ${ey} q${er} ${er * 0.8} ${er * 2} 0 M${cx + ex - er} ${ey} q${er} ${er * 0.8} ${er * 2} 0" stroke="${OL}" stroke-width="8" fill="none" stroke-linecap="round"/>` : eye(cx - ex) + eye(cx + ex);
      f += brow(cx - ex, e === "proud" ? 4 : -4) + brow(cx + ex, e === "proud" ? -4 : 4);
      mouth = `<path d="M${cx - r * 0.32} ${my - 6} Q${cx} ${my + r * 0.3} ${cx + r * 0.32} ${my - 6} Z" ${s("#a8323a", 6)}/><path d="M${cx - r * 0.2} ${my + r * 0.1} Q${cx} ${my + r * 0.2} ${cx + r * 0.2} ${my + r * 0.1}" fill="#ff8a8a"/>`;
      break;
    case "laugh":
      f = `<path d="M${cx - ex - er} ${ey + 4} q${er} ${-er} ${er * 2} 0 M${cx + ex - er} ${ey + 4} q${er} ${-er} ${er * 2} 0" stroke="${OL}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
      mouth = `<path d="M${cx - r * 0.4} ${my - 12} Q${cx} ${my + r * 0.5} ${cx + r * 0.4} ${my - 12} Z" ${s("#a8323a", 6)}/><path d="M${cx - r * 0.34} ${my - 8} H${cx + r * 0.34}" stroke="#fff" stroke-width="10"/>`;
      break;
    case "shock":
      f = eye(cx - ex, 0, 0, 0.32) + eye(cx + ex, 0, 0, 0.32) + brow(cx - ex, -8, -14) + brow(cx + ex, 8, -14);
      mouth = `<ellipse cx="${cx}" cy="${my + 6}" rx="${r * 0.18}" ry="${r * 0.24}" ${s("#7a1a22", 6)}/>`;
      break;
    case "sweat": case "worried": case "guilty":
      f = eye(cx - ex, e === "guilty" ? -8 : 6) + eye(cx + ex, e === "guilty" ? -8 : 6) + brow(cx - ex, 8, -6) + brow(cx + ex, -8, -6);
      mouth = `<path d="M${cx - r * 0.26} ${my + 8} Q${cx - r * 0.13} ${my - 6} ${cx} ${my + 8} Q${cx + r * 0.13} ${my + 22} ${cx + r * 0.26} ${my + 8}" stroke="${OL}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
      if (e === "sweat" || e === "worried") f += `<path d="M${cx + r * 0.78} ${cy - r * 0.5} q-14 26 0 36 q14 -10 0 -36 Z" ${s("#8ad8ff", 4)}/>`;
      break;
    case "sad": case "cry":
      f = eye(cx - ex, 0, 0.35) + eye(cx + ex, 0, 0.35) + brow(cx - ex, 8) + brow(cx + ex, -8);
      mouth = e === "cry" ? `<path d="M${cx - r * 0.3} ${my + 4} Q${cx} ${my - r * 0.2} ${cx + r * 0.3} ${my + 4} Q${cx} ${my + r * 0.18} ${cx - r * 0.3} ${my + 4} Z" ${s("#a8323a", 6)}/>` + `<path d="M${cx - ex} ${ey + er} q-8 40 0 70 q8 -10 0 -70 M${cx + ex} ${ey + er} q-8 40 0 70 q8 -10 0 -70" fill="#8ad8ff" stroke="${OL}" stroke-width="3"/>`
        : `<path d="M${cx - r * 0.22} ${my + 10} Q${cx} ${my - 10} ${cx + r * 0.22} ${my + 10}" stroke="${OL}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
      break;
    case "bored":
      f = eye(cx - ex, 0, 0.5) + eye(cx + ex, 0, 0.5) + brow(cx - ex, 0) + brow(cx + ex, 0);
      mouth = `<path d="M${cx - r * 0.2} ${my + 6} H${cx + r * 0.2}" stroke="${OL}" stroke-width="8" stroke-linecap="round"/>`;
      break;
    case "serious":
      f = eye(cx - ex, 0, 0.2) + eye(cx + ex, 0, 0.2) + brow(cx - ex, 6, 4) + brow(cx + ex, -6, 4);
      mouth = `<path d="M${cx - r * 0.18} ${my + 6} H${cx + r * 0.18}" stroke="${OL}" stroke-width="8" stroke-linecap="round"/>`;
      break;
    case "sweet":
      f = eye(cx - ex, 0, 0.15, 0.6) + eye(cx + ex, 0, 0.15, 0.6) + brow(cx - ex, -3) + brow(cx + ex, 3);
      mouth = `<path d="M${cx - r * 0.2} ${my} Q${cx} ${my + r * 0.16} ${cx + r * 0.2} ${my}" stroke="${OL}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
      break;
    case "cross":
      f = eye(cx - ex, er * 0.45, 0, 0.42) + eye(cx + ex, -er * 0.45, 0, 0.42) + brow(cx - ex, -6, -8) + brow(cx + ex, 6, -8);
      mouth = `<path d="M${cx - r * 0.2} ${my + 4} Q${cx} ${my + 20} ${cx + r * 0.2} ${my + 4}" stroke="${OL}" stroke-width="8" fill="none"/>`;
      break;
    case "forced":
      f = eye(cx - ex, 0, 0, 0.3) + eye(cx + ex, 0, 0, 0.3) + brow(cx - ex, -6, -10) + brow(cx + ex, 6, -10) + `<path d="M${cx + r * 0.78} ${cy - r * 0.5} q-14 26 0 36 q14 -10 0 -36 Z" ${s("#8ad8ff", 4)}/>`;
      mouth = `<path d="M${cx - r * 0.45} ${my - 14} Q${cx} ${my + r * 0.28} ${cx + r * 0.45} ${my - 14} Z" ${s("#ffffff", 6)}/><path d="M${cx - r * 0.42} ${my - 6} H${cx + r * 0.42} M${cx - r * 0.2} ${my - 14} V${my + 14} M${cx} ${my - 14} V${my + 18} M${cx + r * 0.2} ${my - 14} V${my + 14}" stroke="${OL}" stroke-width="3"/>`;
      break;
  }
  const blush = `<ellipse cx="${cx - r * 0.6}" cy="${cy + r * 0.25}" rx="${r * 0.13}" ry="${r * 0.07}" fill="#ff7a7a" opacity="0.45"/><ellipse cx="${cx + r * 0.6}" cy="${cy + r * 0.25}" rx="${r * 0.13}" ry="${r * 0.07}" fill="#ff7a7a" opacity="0.45"/>`;
  return blush + f + mouth + woodNose(cx, cy + r * 0.22, nose, r * 0.14);
}

export interface Person { x: number; y: number; h: number; expr?: Expr; nose?: number; scale?: number }
/** A generic body: torso, arms down (hands at the sides, attached), legs and shoes; head on top. */
function body(x: number, y: number, h: number, o: { skin: string; shirt: string; pants: string; shoes: string; fat?: number; dress?: boolean; arm?: "up" | "chest" | "point" | "cross" | "down" | "phone" | "hold" }) {
  const head = h * 0.2, bodyTop = y - h + head * 2 - 10, hip = y - h * 0.36, sw = h * 0.17 * (o.fat ?? 1);
  let b = "";
  // legs
  b += `<rect x="${x - sw * 0.62}" y="${hip - 10}" width="${sw * 0.52}" height="${y - hip - 10}" rx="12" ${s(o.pants)}/><rect x="${x + sw * 0.1}" y="${hip - 10}" width="${sw * 0.52}" height="${y - hip - 10}" rx="12" ${s(o.pants)}/>`;
  b += `<ellipse cx="${x - sw * 0.4}" cy="${y - 8}" rx="${sw * 0.42}" ry="18" ${s(o.shoes)}/><ellipse cx="${x + sw * 0.4}" cy="${y - 8}" rx="${sw * 0.42}" ry="18" ${s(o.shoes)}/>`;
  // torso
  if (o.dress) b += `<path d="M${x - sw * 0.7} ${bodyTop + 10} L${x - sw * 1.15} ${hip + h * 0.08} H${x + sw * 1.15} L${x + sw * 0.7} ${bodyTop + 10} Q${x} ${bodyTop - 10} ${x - sw * 0.7} ${bodyTop + 10} Z" ${s(o.shirt)}/>`;
  else b += `<path d="M${x - sw} ${bodyTop + 20} Q${x - sw * 1.1} ${hip} ${x - sw * 0.9} ${hip + 8} H${x + sw * 0.9} Q${x + sw * 1.1} ${hip} ${x + sw} ${bodyTop + 20} Q${x} ${bodyTop - 14} ${x - sw} ${bodyTop + 20} Z" ${s(o.shirt)}/>`;
  // arms (hands always attached at the end of the arm)
  const sh = bodyTop + 34, aw = h * 0.07, handR = h * 0.045;
  const armL = (ang: number, len: number) => { const ex = x - sw * 0.95 - Math.sin(ang) * len, ey = sh + Math.cos(ang) * len; return `<path d="M${x - sw * 0.9} ${sh} L${ex} ${ey}" stroke="${OL}" stroke-width="${aw + W * 2}" stroke-linecap="round"/><path d="M${x - sw * 0.9} ${sh} L${ex} ${ey}" stroke="${o.shirt}" stroke-width="${aw}" stroke-linecap="round"/><circle cx="${ex}" cy="${ey}" r="${handR}" ${s(o.skin, 5)}/>`; };
  const armR = (ang: number, len: number) => { const ex = x + sw * 0.95 + Math.sin(ang) * len, ey = sh + Math.cos(ang) * len; return `<path d="M${x + sw * 0.9} ${sh} L${ex} ${ey}" stroke="${OL}" stroke-width="${aw + W * 2}" stroke-linecap="round"/><path d="M${x + sw * 0.9} ${sh} L${ex} ${ey}" stroke="${o.shirt}" stroke-width="${aw}" stroke-linecap="round"/><circle cx="${ex}" cy="${ey}" r="${handR}" ${s(o.skin, 5)}/>`; };
  const L = h * 0.3;
  switch (o.arm ?? "down") {
    case "point": b += armL(0.15, L) + armR(2.2, L); break;
    case "up": b += armL(0.15, L) + armR(2.9, L); break;
    case "chest": b += armL(0.15, L) + `<path d="M${x + sw * 0.9} ${sh} Q${x + sw * 0.9} ${sh + L * 0.7} ${x + sw * 0.15} ${sh + L * 0.45}" stroke="${OL}" stroke-width="${aw + W * 2}" fill="none" stroke-linecap="round"/><path d="M${x + sw * 0.9} ${sh} Q${x + sw * 0.9} ${sh + L * 0.7} ${x + sw * 0.15} ${sh + L * 0.45}" stroke="${o.shirt}" stroke-width="${aw}" fill="none" stroke-linecap="round"/><circle cx="${x + sw * 0.15}" cy="${sh + L * 0.45}" r="${handR}" ${s(o.skin, 5)}/>`; break;
    case "cross": b += `<rect x="${x - sw * 1.0}" y="${sh + L * 0.25}" width="${sw * 2}" height="${aw * 1.3}" rx="${aw * 0.6}" ${s(o.shirt)}/><circle cx="${x - sw * 0.95}" cy="${sh + L * 0.25 + aw * 0.65}" r="${handR}" ${s(o.skin, 5)}/><circle cx="${x + sw * 0.95}" cy="${sh + L * 0.25 + aw * 0.65}" r="${handR}" ${s(o.skin, 5)}/>`; break;
    case "phone": b += armL(0.15, L) + armR(2.6, L * 0.75) + `<rect x="${x + sw * 0.95 + Math.sin(2.6) * L * 0.75 - 18}" y="${sh + Math.cos(2.6) * L * 0.75 - 56}" width="36" height="64" rx="8" ${s("#2a2a3a", 4)}/>`; break;
    case "hold": b += armL(0.6, L) + armR(0.6, L); break;
    default: b += armL(0.15, L) + armR(0.15, L);
  }
  return { svg: b, headCx: x, headCy: bodyTop - head + 14, headR: head, hand: { l: [x - sw * 0.95 - Math.sin(0.15) * L, sh + Math.cos(0.15) * L], r: [x + sw * 0.95 + Math.sin(0.15) * L, sh + Math.cos(0.15) * L], up: [x + sw * 0.95 + Math.sin(2.9) * L, sh + Math.cos(2.9) * L], point: [x + sw * 0.95 + Math.sin(2.2) * L, sh + Math.cos(2.2) * L], hold: [x + sw * 0.95 + Math.sin(0.6) * L, sh + Math.cos(0.6) * L] } };
}
const plaid = (id: string) => `<pattern id="${id}" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#d8323a"/><rect width="44" height="12" y="16" fill="#a81e28"/><rect width="12" height="44" x="16" fill="#a81e28" opacity="0.8"/><rect width="4" height="44" x="38" fill="#ffffff" opacity="0.35"/></pattern>`;

export function handSaw(x: number, y: number, k = 1, broken = false, color = "#c9ced8", handle = "#c86a2a") {
  const teeth = Array.from({ length: 12 }, (_, i) => `l9 14 l9 -14`).join(" ");
  if (broken) return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0 L120 -18 L110 40 L0 50 Z" ${s(color)}/><path d="M160 -10 L260 -40 L270 20 L170 36 Z" ${s(color)} transform="rotate(18 200 0)"/><rect x="-80" y="-10" width="90" height="70" rx="20" ${s(handle)}/><path d="M130 0 l10 -18 l6 20 l12 -16" stroke="${OL}" stroke-width="5" fill="none"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0 L230 -30 L230 18 L0 50 Z" ${s(color)}/><path d="M0 50 ${teeth}" transform="rotate(-7.5)" stroke="${OL}" stroke-width="4" fill="none"/><rect x="-80" y="-10" width="90" height="70" rx="20" ${s(handle)}/><rect x="-62" y="8" width="44" height="30" rx="10" fill="#fff6e0" opacity="0.6"/></g>`;
}

export function tadeu(p: Person & { arm?: "up" | "chest" | "point" | "cross" | "down" | "hold"; saw?: "hand" | "shoulder" | "none"; pajama?: boolean; dark?: boolean }) {
  const skin = "#a8693e";
  const b = body(p.x, p.y, p.h, { skin, shirt: p.pajama ? "#7aa8d8" : "url(#plaid)", pants: p.pajama ? "#7aa8d8" : "#3a4a6a", shoes: "#4a2a1a", arm: p.arm });
  const { headCx: cx, headCy: cy, headR: r } = b;
  let g = `<defs>${plaid("plaid")}</defs>` + b.svg;
  if (!p.pajama) g += `<path d="M${p.x - p.h * 0.13} ${cy + r + 20} H${p.x + p.h * 0.13} L${p.x + p.h * 0.15} ${p.y - p.h * 0.3} H${p.x - p.h * 0.15} Z" ${s("#8a5a2a")}/><path d="M${p.x - p.h * 0.1} ${cy + r + 22} L${p.x - p.h * 0.17} ${cy + r - 10} M${p.x + p.h * 0.1} ${cy + r + 22} L${p.x + p.h * 0.17} ${cy + r - 10}" stroke="${OL}" stroke-width="6"/><rect x="${p.x - p.h * 0.06}" y="${p.y - p.h * 0.48}" width="${p.h * 0.12}" height="${p.h * 0.07}" rx="6" fill="#6a4020"/>`;
  g += `<circle cx="${cx}" cy="${cy}" r="${r}" ${s(skin)}/><ellipse cx="${cx - r}" cy="${cy + 6}" rx="${r * 0.16}" ry="${r * 0.24}" ${s(skin, 5)}/><ellipse cx="${cx + r}" cy="${cy + 6}" rx="${r * 0.16}" ry="${r * 0.24}" ${s(skin, 5)}/>`;
  g += face(cx, cy, r, p.expr ?? "smile", p.nose ?? 0, skin);
  // thick grey moustache
  g += `<path d="M${cx - r * 0.5} ${cy + r * 0.45} Q${cx - r * 0.3} ${cy + r * 0.22} ${cx} ${cy + r * 0.36} Q${cx + r * 0.3} ${cy + r * 0.22} ${cx + r * 0.5} ${cy + r * 0.45} Q${cx + r * 0.25} ${cy + r * 0.55} ${cx} ${cy + r * 0.46} Q${cx - r * 0.25} ${cy + r * 0.55} ${cx - r * 0.5} ${cy + r * 0.45} Z" ${s("#a8a8a8", 5)}/>`;
  // felt cap
  if (!p.pajama) g += `<path d="M${cx - r * 0.95} ${cy - r * 0.35} Q${cx} ${cy - r * 1.45} ${cx + r * 0.95} ${cy - r * 0.35} Z" ${s("#7a4a2a")}/><path d="M${cx - r * 1.05} ${cy - r * 0.38} H${cx + r * 1.35} Q${cx + r * 1.3} ${cy - r * 0.2} ${cx + r * 0.9} ${cy - r * 0.24} H${cx - r * 1.05} Z" ${s("#5a3418")}/>`;
  else g += `<path d="M${cx - r * 0.9} ${cy - r * 0.45} Q${cx} ${cy - r * 1.15} ${cx + r * 0.9} ${cy - r * 0.45}" stroke="#9a9a9a" stroke-width="${r * 0.18}" fill="none" stroke-linecap="round"/>`;
  if (p.saw === "hand") { const [hx, hy] = p.arm === "hold" ? b.hand.hold : b.hand.r; g += handSaw(hx! + 20, hy! - 20, p.h / 900); }
  if (p.saw === "shoulder") g += handSaw(cx + r * 0.9, cy + r * 1.2, p.h / 900).replace(/translate\(([^ ]+) ([^)]+)\)/, "translate($1 $2) rotate(-35)");
  return g;
}
export function bia(p: Person & { arm?: "up" | "down" | "point" | "hold"; saw?: boolean; backpack?: boolean }) {
  const skin = "#c98a5a";
  const b = body(p.x, p.y, p.h, { skin, shirt: "#3a7ae8", pants: "#c98a5a", shoes: "#e83a5a", dress: true, arm: p.arm });
  const { headCx: cx, headCy: cy, headR: r } = b;
  let g = "";
  if (p.backpack !== false) g += `<rect x="${p.x - p.h * 0.2}" y="${cy + r + 10}" width="${p.h * 0.4}" height="${p.h * 0.3}" rx="24" ${s("#ffc81e")}/>`;
  g += b.svg;
  if (p.backpack !== false) g += `<path d="M${p.x - p.h * 0.1} ${cy + r + 30} V${cy + r + p.h * 0.25} M${p.x + p.h * 0.1} ${cy + r + 30} V${cy + r + p.h * 0.25}" stroke="#e0a800" stroke-width="12" stroke-linecap="round"/>`;
  // braids with yellow bows
  for (const d of [-1, 1]) g += `<path d="M${cx + d * r * 0.85} ${cy} q${d * 30} ${r * 0.8} ${d * 10} ${r * 1.4}" stroke="${OL}" stroke-width="${r * 0.32 + 10}" fill="none" stroke-linecap="round"/><path d="M${cx + d * r * 0.85} ${cy} q${d * 30} ${r * 0.8} ${d * 10} ${r * 1.4}" stroke="#3a2214" stroke-width="${r * 0.32}" fill="none" stroke-linecap="round"/><path d="M${cx + d * r * 0.95 - 26} ${cy + r * 1.4} l26 14 l26 -14 v28 l-26 -14 l-26 14 Z" ${s("#ffd400", 4)}/>`;
  g += `<circle cx="${cx}" cy="${cy}" r="${r}" ${s(skin)}/>` + face(cx, cy, r, p.expr ?? "smile", p.nose ?? 0, skin);
  g += `<path d="M${cx - r} ${cy - r * 0.1} Q${cx - r * 0.9} ${cy - r * 1.15} ${cx} ${cy - r * 1.05} Q${cx + r * 0.9} ${cy - r * 1.15} ${cx + r} ${cy - r * 0.1} Q${cx + r * 0.4} ${cy - r * 0.75} ${cx} ${cy - r * 0.5} Q${cx - r * 0.4} ${cy - r * 0.75} ${cx - r} ${cy - r * 0.1} Z" ${s("#3a2214")}/>`;
  if (p.saw) { const [hx, hy] = p.arm === "hold" ? b.hand.hold : b.hand.r; g += handSaw(hx! + 16, hy! - 18, p.h / 1100, false, "#ff8ac8", "#e83a8a"); }
  if (p.arm === "up") { const [hx, hy] = b.hand.up; g += `<rect x="${hx! - 9}" y="${hy! - 60}" width="18" height="56" rx="9" ${s(skin, 5)}/>`; }
  return g;
}
export function prefeito(p: Person & { arm?: "up" | "down" | "point" | "hold"; shades?: boolean }) {
  const skin = "#f0b48a";
  const b = body(p.x, p.y, p.h, { skin, shirt: "#1e2a5a", pants: "#1e2a5a", shoes: "#1a1a1a", fat: 1.45, arm: p.arm });
  const { headCx: cx, headCy: cy, headR: r } = b;
  let g = b.svg;
  g += `<path d="M${p.x - p.h * 0.05} ${cy + r + 14} L${p.x} ${cy + r + p.h * 0.18} L${p.x + p.h * 0.05} ${cy + r + 14} Z" fill="#fff"/><path d="M${p.x - p.h * 0.02} ${cy + r + 24} L${p.x + p.h * 0.02} ${cy + r + 24} L${p.x + p.h * 0.03} ${cy + r + p.h * 0.15} L${p.x} ${cy + r + p.h * 0.18} L${p.x - p.h * 0.03} ${cy + r + p.h * 0.15} Z" fill="#c8323a"/>`;
  g += `<path d="M${p.x - p.h * 0.24} ${cy + r + 30} L${p.x + p.h * 0.24} ${p.y - p.h * 0.38} L${p.x + p.h * 0.2} ${p.y - p.h * 0.3} L${p.x - p.h * 0.27} ${cy + r + 70} Z" ${s("#1e9a4a", 5)}/><path d="M${p.x - p.h * 0.25} ${cy + r + 50} L${p.x + p.h * 0.22} ${p.y - p.h * 0.34}" stroke="#ffd400" stroke-width="10"/>`;
  g += `<circle cx="${cx}" cy="${cy}" r="${r}" ${s(skin)}/><ellipse cx="${cx - r}" cy="${cy + 6}" rx="${r * 0.16}" ry="${r * 0.24}" ${s(skin, 5)}/><ellipse cx="${cx + r}" cy="${cy + 6}" rx="${r * 0.16}" ry="${r * 0.24}" ${s(skin, 5)}/>`;
  g += face(cx, cy, r, p.expr ?? "proud", p.nose ?? 0, skin);
  g += `<path d="M${cx - r * 0.98} ${cy - r * 0.05} Q${cx - r * 1.05} ${cy - r * 0.6} ${cx - r * 0.6} ${cy - r * 0.62} M${cx + r * 0.98} ${cy - r * 0.05} Q${cx + r * 1.05} ${cy - r * 0.6} ${cx + r * 0.6} ${cy - r * 0.62}" stroke="#7a7a7a" stroke-width="${r * 0.2}" fill="none" stroke-linecap="round"/>`;
  g += `<circle cx="${cx - r * 0.38}" cy="${cy - r * 0.08}" r="${r * 0.27}" fill="${p.shades ? "#1a1a2a" : "none"}" stroke="${OL}" stroke-width="7"/><circle cx="${cx + r * 0.38}" cy="${cy - r * 0.08}" r="${r * 0.27}" fill="${p.shades ? "#1a1a2a" : "none"}" stroke="${OL}" stroke-width="7"/><path d="M${cx - r * 0.11} ${cy - r * 0.08} H${cx + r * 0.11}" stroke="${OL}" stroke-width="6"/>`;
  if (p.shades) g += `<path d="M${cx - r * 1.05} ${cy - r * 0.55} Q${cx} ${cy - r * 1.6} ${cx + r * 1.05} ${cy - r * 0.55} Z" ${s("#2a2a2a")}/><path d="M${cx - r * 1.4} ${cy - r * 0.55} H${cx + r * 1.4}" stroke="${OL}" stroke-width="16" stroke-linecap="round"/>`;
  return g;
}
const MOR = [
  { skin: "#f0c8a0", hair: "#3a2a1a", shirt: "#2ab0a0", pants: "#3a3a5a" },
  { skin: "#7a4a2a", hair: "#1a1a1a", shirt: "#ff8a2a", pants: "#2a4a7a" },
  { skin: "#d8a070", hair: "#c8c8c8", shirt: "#a85ad8", pants: "#4a3a2a" },
  { skin: "#f4d0b0", hair: "#e8b03a", shirt: "#e84a6a", pants: "#2a2a3a" },
  { skin: "#5a3418", hair: "#2a1a0a", shirt: "#4ad85a", pants: "#5a4a8a" },
  { skin: "#e8b890", hair: "#8a3a1a", shirt: "#3a8ae8", pants: "#7a5a3a" },
];
export function morador(i: number, p: Person & { arm?: "up" | "down" | "point" | "phone" | "chest" | "cross" | "hold"; pajama?: boolean; cap?: boolean; hairLong?: boolean }) {
  const m = MOR[i % 6]!;
  const shirt = p.pajama ? "#8ab8e8" : m.shirt;
  const b = body(p.x, p.y, p.h, { skin: m.skin, shirt, pants: p.pajama ? "#8ab8e8" : m.pants, shoes: "#2a2a2a", arm: p.arm, fat: i === 2 ? 1.2 : 1 });
  const { headCx: cx, headCy: cy, headR: r } = b;
  let g = b.svg;
  if (p.pajama) g += `<path d="M${p.x - 40} ${cy + r + 60} h80 M${p.x - 40} ${cy + r + 110} h80" stroke="#fff" stroke-width="6" opacity="0.6"/>`;
  if (p.hairLong || i === 3) g += `<path d="M${cx - r * 1.05} ${cy - r * 0.3} Q${cx - r * 1.3} ${cy + r * 1.2} ${cx - r * 0.6} ${cy + r * 1.3} H${cx + r * 0.6} Q${cx + r * 1.3} ${cy + r * 1.2} ${cx + r * 1.05} ${cy - r * 0.3} Z" ${s(m.hair)}/>`;
  g += `<circle cx="${cx}" cy="${cy}" r="${r}" ${s(m.skin)}/>` + face(cx, cy, r, p.expr ?? "smile", p.nose ?? 0, m.skin);
  g += i === 2 ? `<path d="M${cx - r * 0.95} ${cy - r * 0.2} Q${cx - r} ${cy - r * 0.9} ${cx} ${cy - r * 0.95} Q${cx + r} ${cy - r * 0.9} ${cx + r * 0.95} ${cy - r * 0.2}" stroke="${m.hair}" stroke-width="${r * 0.22}" fill="none" stroke-linecap="round"/>`
    : `<path d="M${cx - r * 1.02} ${cy - r * 0.15} Q${cx - r * 0.95} ${cy - r * 1.2} ${cx} ${cy - r * 1.08} Q${cx + r * 0.95} ${cy - r * 1.2} ${cx + r * 1.02} ${cy - r * 0.15} Q${cx + r * 0.5} ${cy - r * 0.62} ${cx - r * 0.2} ${cy - r * 0.5} Q${cx - r * 0.6} ${cy - r * 0.45} ${cx - r * 1.02} ${cy - r * 0.15} Z" ${s(m.hair)}/>`;
  if (p.cap) g += `<g transform="rotate(-18 ${cx} ${cy - r})"><path d="M${cx - r * 0.9} ${cy - r * 0.4} Q${cx} ${cy - r * 1.4} ${cx + r * 0.9} ${cy - r * 0.4} Z" ${s("#e8323a")}/><path d="M${cx + r * 0.5} ${cy - r * 0.42} H${cx + r * 1.5}" stroke="${OL}" stroke-width="16" stroke-linecap="round"/></g>`;
  return g;
}
/** Pãozin: the tiny bread with two little eyes (easter egg). */
export const paozin = (x: number, y: number, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-30 0 Q-34 -24 -10 -28 Q16 -32 30 -16 Q36 0 20 4 Q-4 8 -26 4 Z" ${s("#e0a050", 3)}/><circle cx="-7" cy="-12" r="5" fill="#fff"/><circle cx="8" cy="-13" r="5" fill="#fff"/><circle cx="-6" cy="-11" r="2.6" fill="${OL}"/><circle cx="9" cy="-12" r="2.6" fill="${OL}"/></g>`;
export { s as stroke };
