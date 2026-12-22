/**
 * A hair component that belongs to the character: parts on the rig's `hair` bone (it follows the head
 * in every pose), one per head view, the mass drawn behind the body and two locks in front of it.
 * Types: straight masses, curls, a braid, a bun. Big masses, S-curved locks with a pointed tip and a
 * shine band; a spring on the hair bone gives it a light swing when the character moves.
 */
export type HairLength = "ombro" | "cintura" | "chao" | number;
export interface HairSpec { type: "liso" | "cacheado" | "tranca" | "coque"; length?: HairLength; color: string; /** liso: also the crown volume and two front locks (default true) */ full?: boolean; /** trança: over the shoulder, in front, in front views */ overShoulder?: boolean; /** liso: the locks start hidden behind the head (no square top) */ tuck?: boolean }

const OL = "#262234";
const tone = (c: string, k: number) => { const n = parseInt(c.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k))); return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join("")}`; };
const P = (pts: [number, number][]) => pts.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(" L");
/** one S-curved lock hanging from (x0,y0), `len` long, tapering to a point; shine band down its middle */
function lock(x0: number, y0: number, topW: number, len: number, amp: number, ph: number, c: string, sw: number): string {
  const N = 20, L: [number, number][] = [], R: [number, number][] = [], M: [number, number][] = [];
  for (let k = 0; k <= N; k++) {
    const t = k / N, cx = x0 + amp * Math.sin(Math.PI * 1.5 * t + ph) * Math.min(1, t * 2.5), cy = y0 + t * len, hw = (topW / 2) * Math.pow(1 - t, 0.7) + 0.4;
    M.push([cx, cy]); L.push([cx - hw, cy]); R.unshift([cx + hw, cy]);
  }
  return `<path d="M${P(L)} L${P(R)} Z" fill="${c}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"/>`
    + `<path d="M${P(M.slice(1, 12).map(([a, b]) => [a - topW * 0.13, b]))}" stroke="${tone(c, 1.55)}" stroke-width="${(topW * 0.14).toFixed(1)}" fill="none" stroke-linecap="round" opacity="0.8"/>`;
}
/** the rope of a braid from (x0,y0) down `len`: one thick continuous cord, plait marks, a tie and a tuft */
function braid(x0: number, y0: number, w: number, len: number, c: string, sw: number): string {
  const pts: [number, number][] = []; for (let k = 0; k <= 16; k++) pts.push([x0 + Math.sin(k * 0.5) * w * 0.15, y0 + (len * k) / 16]);
  const d = `M${P(pts)}`, [ex, ey] = pts[pts.length - 1]!;
  return `<path d="${d}" stroke="${OL}" stroke-width="${w + sw * 2}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`
    + `<path d="${d}" stroke="${tone(c, 0.7)}" stroke-width="${w}" fill="none" stroke-dasharray="${(w * 0.18).toFixed(1)} ${(w * 0.5).toFixed(1)}"/><path d="${d}" stroke="${tone(c, 1.6)}" stroke-width="${(w * 0.18).toFixed(1)}" fill="none" stroke-dasharray="${(w * 0.35).toFixed(1)} ${(w * 0.33).toFixed(1)}" opacity="0.7"/>`
    + `<rect x="${ex - w * 0.6}" y="${ey - w * 0.25}" width="${w * 1.2}" height="${w * 0.5}" rx="${w * 0.15}" fill="#e8323a" stroke="${OL}" stroke-width="${sw}"/>` + lock(ex, ey + w * 0.2, w * 0.9, w * 1.6, w * 0.1, 0, c, sw);
}

export interface HeadFrame { cx: number; top: number; r: number; nape: number; shoulder: number; waist: number; floor: number }

/** The art for one view. `a`: the view angle in degrees (0 front, 90 profile, 180 back); `mirror` flips x. */
export function hairArt(spec: HairSpec, h: HeadFrame, a: number, mirror: boolean): { back: string; front: string } {
  const sw = h.r * 0.06, c = spec.color;
  // the length as the point where the hair ends (character space y)
  const endY = spec.length === "ombro" ? h.shoulder + h.r * 0.3 : spec.length === "cintura" ? h.waist : spec.length === "chao" ? h.floor - h.r * 0.08 : h.nape + (spec.length ?? h.shoulder - h.nape);
  const len = endY - h.nape;
  const s = Math.sin((a * Math.PI) / 180), co = Math.cos((a * Math.PI) / 180);
  const bx = h.cx - s * h.r * 0.55; // the mass hangs from the back of the head
  const W = h.r * (1.9 - 0.55 * Math.abs(s));
  let back = "", front = "";
  if (spec.type === "liso") {
    if (spec.full !== false) back += `<ellipse cx="${bx}" cy="${h.top + h.r * 0.95}" rx="${h.r * 1.02}" ry="${h.r * 0.8}" fill="${c}" stroke="${OL}" stroke-width="${sw}"/>`;
    const n = Math.abs(s) > 0.8 ? 3 : 4;
    for (let k = 0; k < n; k++) { const f = n === 1 ? 0 : -0.5 + k / (n - 1); const y0 = h.top + h.r * (spec.tuck ? 0.45 : 0.9); back += lock(bx + f * W * (spec.tuck ? 0.55 : 0.7), y0, W * 0.48, endY - y0 - (k % 2) * h.r * 0.25, h.r * 0.22 * (k % 2 ? -1 : 1), k * 0.8, k % 2 ? tone(c, 0.86) : c, sw); }
    if (co > 0.35 && spec.full !== false) { const fy = h.top + h.r * 1.25, fl = Math.min(endY - fy, h.shoulder - fy + h.r * 1.4);
      front = lock(h.cx - h.r * 1.0, fy, h.r * 0.34, fl, h.r * 0.08, 0.5, tone(c, 1.05), sw) + lock(h.cx + h.r * 1.0, fy, h.r * 0.34, fl * 0.95, -h.r * 0.08, 1.3, tone(c, 1.05), sw); }
  } else if (spec.type === "cacheado") {
    const R = h.r * (1.1 + Math.min(1.2, len / (h.r * 6)));
    for (let k = 0; k < 16; k++) { const t = (k / 16) * Math.PI * 2; back += `<circle cx="${(bx + Math.cos(t) * R).toFixed(1)}" cy="${(h.top + h.r + Math.sin(t) * R * 0.85).toFixed(1)}" r="${(R * 0.42).toFixed(1)}" fill="${k % 2 ? c : tone(c, 0.85)}" stroke="${OL}" stroke-width="${sw}"/>`; }
    back += `<ellipse cx="${bx}" cy="${h.top + h.r}" rx="${R}" ry="${R * 0.85}" fill="${c}"/>`;
  } else if (spec.type === "tranca") {
    if (spec.overShoulder && co > 0.35) front += braid(h.cx + h.r * 0.75, h.nape + h.r * 0.1, h.r * 0.42, Math.min(endY, h.waist + h.r * 0.6) - h.nape - h.r * 0.9, c, sw);
    else back += braid(h.cx - s * h.r * 0.85, h.nape - h.r * 0.2, h.r * 0.42, endY - (h.nape - h.r * 0.2) - h.r * 0.42 * 1.9, c, sw);
  } else if (spec.type === "coque") {
    back += `<circle cx="${h.cx - s * h.r * 0.7}" cy="${h.top + h.r * 0.05 + Math.abs(s) * h.r * 0.25}" r="${h.r * 0.48}" fill="${c}" stroke="${OL}" stroke-width="${sw}"/><path d="M${h.cx - s * h.r * 0.7 - h.r * 0.3} ${h.top} q${h.r * 0.3} -${h.r * 0.2} ${h.r * 0.6} 0" stroke="${tone(c, 1.6)}" stroke-width="${sw}" fill="none"/>`;
  }
  const g = (x: string) => (x && mirror ? `<g transform="translate(${2 * h.cx} 0) scale(-1 1)">${x}</g>` : x);
  return { back: g(back), front: g(front) };
}

const ANGLE: Record<string, number> = { front: 0, half: 12, q24: 24, q50: 50, q64: 64, q77: 77, profile: 90, side: 90, q112: 112, away: 135, q158: 158, back: 180 };

/** Adds the hair component to a cartoon character document (in place) and returns it. */
export function addHair<D extends { parts: any[]; art: Record<string, string>; anchors: Record<string, { bone: string; at: [number, number] }>; rig3d?: any; physics?: any[] }>(doc: D, spec: HairSpec): D {
  const top = doc.anchors.top!.at, head = doc.anchors.head!.at, b = doc.rig3d?.bones ?? {};
  const r = Math.abs(head[1] - top[1]) * 1.05;
  const h: HeadFrame = { cx: top[0], top: top[1], r, nape: b.neck?.to?.[1] ?? head[1] + r, shoulder: b.body?.to?.[1] ?? head[1] + r * 2, waist: b.hips?.from?.[1] ?? head[1] + r * 4, floor: 0 };
  const insertAfter = (pred: (p: any) => boolean, part: any) => { let i = -1; doc.parts.forEach((p, k) => { if (pred(p)) i = k; }); doc.parts.splice(i + 1, 0, part); };
  for (const p of [...doc.parts]) {
    const v = p.visibleWhen?.part === "headView" ? (p.visibleWhen.variant as string) : undefined;
    if (!v || !/^hair(Back|Front)/.test(p.id)) continue;
    const isBack = p.id.startsWith("hairBack"), mirror = v.startsWith("~"), a = ANGLE[v.replace("~", "")] ?? 0;
    const art = hairArt(spec, h, a, mirror);
    const markup = isBack ? art.back : art.front;
    if (!markup) continue;
    const id = `hc${isBack ? "B" : "F"}_${v}`;
    if (doc.parts.some((q) => q.id === id)) continue;
    doc.art[id] = markup;
    insertAfter((q) => q.id === p.id, { id, type: "rigid", bone: "hair", art: id, visibleWhen: { part: "headView", variant: v } });
  }
  // a light swing when the character moves
  (doc.physics ??= []).push({ type: "spring", bones: ["hair"], stiffness: 0.5, damping: 0.4, gravity: [0, 0], inertia: 0.45 });
  return doc;
}
