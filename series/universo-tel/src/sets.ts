/**
 * A street-and-square set ("a praça") drawn three ways, one per proposal, for a vertical 9:16 frame
 * (1080 × 1920). Each returns scene layers; `floor` is where the front actors stand.
 *
 *  A — flat shapes, one thin ink, no gradients: a stage flat behind the actors.
 *  B — light and finish: sky gradient, coloured lines, shaded building faces, awnings, a warm light
 *      and a vignette.
 *  C — depth: a one-point perspective square (converging paving), side façades receding to a
 *      vanishing point, haze on far planes, foreground pieces in front of the actors.
 */
import type { ProposalId } from "./proposals";

export const W = 1080, H = 1920;

export interface SetLayers {
  background: string;
  floor: number;
  /** Behind the actors. */
  back: string;
  /** In front of the actors (foreground). */
  front: string;
}

const f = (n: number) => Math.round(n * 10) / 10;

/** Darker (k < 1) or lighter (k > 1) shade of a hex colour. */
export function tone(hex: string, k: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k))));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

// ---------------------------------------------------------------------------------------------- A
function setA(): SetLayers {
  const ink = "#2a2738", lw = 4;
  const s = (fill: string) => `fill="${fill}" stroke="${ink}" stroke-width="${lw}" stroke-linejoin="round"`;
  const FLOOR = 1600, WALL = 1180;
  let back = `<rect x="0" y="0" width="${W}" height="${WALL}" fill="#cfe7ea"/>`;
  back += `<path d="M120 300 h160 a40 40 0 0 0 -40 -60 a50 50 0 0 0 -90 0 a35 35 0 0 0 -30 60 Z" ${s("#ffffff")}/>`;
  back += `<path d="M700 220 h200 a45 45 0 0 0 -50 -64 a60 60 0 0 0 -105 0 a40 40 0 0 0 -45 64 Z" ${s("#ffffff")}/>`;
  const houses = [
    { x: -20, w: 300, h: 640, c: "#f2c48d" },
    { x: 280, w: 260, h: 520, c: "#e98a6b" },
    { x: 540, w: 280, h: 700, c: "#8fbfa8" },
    { x: 820, w: 290, h: 560, c: "#f4e3b5" },
  ];
  for (const b of houses) {
    const top = WALL - b.h;
    back += `<rect x="${b.x}" y="${top}" width="${b.w}" height="${b.h}" ${s(b.c)}/>`;
    back += `<rect x="${b.x - 10}" y="${top - 26}" width="${b.w + 20}" height="30" ${s(tone(b.c, 0.8))}/>`;
    for (let r = 0; r < Math.floor((b.h - 220) / 150); r++)
      for (let c = 0; c < 2; c++)
        back += `<rect x="${f(b.x + b.w * (c ? 0.6 : 0.16))}" y="${top + 60 + r * 150}" width="${f(b.w * 0.24)}" height="90" ${s("#fbf6e8")}/>`;
    back += `<rect x="${f(b.x + b.w * 0.36)}" y="${WALL - 170}" width="${f(b.w * 0.28)}" height="170" ${s(tone(b.c, 0.7))}/>`;
  }
  back += `<rect x="0" y="${WALL}" width="${W}" height="70" ${s("#d6d0c4")}/>`;
  back += `<rect x="-10" y="${WALL + 70}" width="${W + 20}" height="${H - WALL}" ${s("#ece0c6")}/>`;
  for (let y = WALL + 150; y < H; y += 130) back += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${ink}" stroke-width="2" opacity="0.25"/>`;
  // tree and bench, flat
  back += `<rect x="905" y="900" width="34" height="${WALL + 120 - 900}" ${s("#9a6a45")}/><circle cx="922" cy="840" r="120" ${s("#6fb07a")}/>`;
  back += `<rect x="60" y="1160" width="230" height="22" rx="6" ${s("#c98a4a")}/><rect x="60" y="1110" width="230" height="22" rx="6" ${s("#c98a4a")}/><rect x="80" y="1182" width="14" height="60" ${s(ink)}/><rect x="256" y="1182" width="14" height="60" ${s(ink)}/>`;
  const front = "";
  return { background: "#cfe7ea", floor: FLOOR, back, front };
}

// ---------------------------------------------------------------------------------------------- B
function setB(): SetLayers {
  const lw = 3.6;
  const s = (fill: string) => `fill="${fill}" stroke="${tone(fill, 0.55)}" stroke-width="${lw}" stroke-linejoin="round"`;
  const FLOOR = 1610, WALL = 1170;
  let back = `<defs>
    <linearGradient id="bSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ec5e6"/><stop offset="0.7" stop-color="#f6d9b0"/><stop offset="1" stop-color="#f8e6c8"/></linearGradient>
    <linearGradient id="bGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3cfa9"/><stop offset="1" stop-color="#cdb48a"/></linearGradient>
    <radialGradient id="bSun" cx="0.18" cy="0.12" r="0.9"><stop offset="0" stop-color="#fff2c8" stop-opacity="0.55"/><stop offset="0.5" stop-color="#ffe2a8" stop-opacity="0.12"/><stop offset="1" stop-color="#ffe2a8" stop-opacity="0"/></radialGradient>
    <radialGradient id="bVig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.62" stop-color="#1b1020" stop-opacity="0"/><stop offset="1" stop-color="#1b1020" stop-opacity="0.38"/></radialGradient>
  </defs>`;
  back += `<rect x="0" y="0" width="${W}" height="${WALL}" fill="url(#bSky)"/>`;
  back += `<g opacity="0.85"><ellipse cx="230" cy="260" rx="150" ry="44" fill="#ffffff"/><ellipse cx="300" cy="230" rx="90" ry="50" fill="#ffffff"/><ellipse cx="820" cy="180" rx="170" ry="40" fill="#ffffff"/><ellipse cx="760" cy="150" rx="80" ry="44" fill="#ffffff"/></g>`;
  const houses = [
    { x: -30, w: 330, h: 720, c: "#e9b27a", roof: "#a8553f" },
    { x: 300, w: 250, h: 560, c: "#e7896c", roof: "#7c4a3a" },
    { x: 550, w: 290, h: 760, c: "#86b6a1", roof: "#4f6e64" },
    { x: 840, w: 280, h: 600, c: "#f1dca6", roof: "#a8553f" },
  ];
  for (const b of houses) {
    const top = WALL - b.h;
    back += `<rect x="${b.x}" y="${top}" width="${b.w}" height="${b.h}" ${s(b.c)}/>`;
    back += `<rect x="${b.x + b.w * 0.82}" y="${top}" width="${b.w * 0.18}" height="${b.h}" fill="${tone(b.c, 0.85)}"/>`; // shaded side
    back += `<path d="M${b.x - 18} ${top + 4} L${b.x + b.w / 2} ${top - 90} L${b.x + b.w + 18} ${top + 4} Z" ${s(b.roof)}/>`;
    back += `<rect x="${b.x - 14}" y="${top - 4}" width="${b.w + 28}" height="18" ${s(tone(b.c, 0.75))}/>`;
    for (let r = 0; r < Math.floor((b.h - 300) / 160); r++)
      for (let c = 0; c < 2; c++) {
        const wx = b.x + b.w * (c ? 0.58 : 0.16), wy = top + 70 + r * 160, ww = b.w * 0.26;
        back += `<rect x="${f(wx - 8)}" y="${wy - 8}" width="${f(ww + 16)}" height="116" ${s("#f7f0de")}/>`;
        back += `<rect x="${f(wx)}" y="${wy}" width="${f(ww)}" height="100" ${s("#9cc9df")}/><path d="M${f(wx)} ${wy + 100} L${f(wx + ww)} ${wy} V${wy + 40} L${f(wx + ww * 0.3)} ${wy + 100} Z" fill="#ffffff" opacity="0.35"/>`;
        back += `<line x1="${f(wx + ww / 2)}" y1="${wy}" x2="${f(wx + ww / 2)}" y2="${wy + 100}" stroke="${tone("#f7f0de", 0.55)}" stroke-width="3"/>`;
        back += `<rect x="${f(wx - 14)}" y="${wy + 100}" width="${f(ww + 28)}" height="22" rx="4" ${s("#7aa65a")}/><circle cx="${f(wx + 10)}" cy="${wy + 98}" r="9" fill="#e8665a"/><circle cx="${f(wx + ww - 10)}" cy="${wy + 98}" r="9" fill="#f2c94c"/>`;
      }
    // shop front with a striped awning
    const dx = b.x + b.w * 0.2, dw = b.w * 0.6;
    back += `<rect x="${f(dx)}" y="${WALL - 200}" width="${f(dw)}" height="200" ${s(tone(b.c, 0.62))}/><rect x="${f(dx + 14)}" y="${WALL - 186}" width="${f(dw - 28)}" height="110" ${s("#bfe0ec")}/>`;
    const n = 6, aw = (dw + 40) / n;
    for (let i = 0; i < n; i++) back += `<path d="M${f(dx - 20 + i * aw)} ${WALL - 260} h${f(aw)} l-4 60 h${f(-aw + 8)} Z" ${s(i % 2 ? "#f7f0de" : b.roof)}/>`;
  }
  back += `<rect x="0" y="${WALL}" width="${W}" height="80" ${s("#cfc6b6")}/>`;
  back += `<rect x="-10" y="${WALL + 80}" width="${W + 20}" height="${H - WALL}" fill="url(#bGround)"/>`;
  for (let i = 0, y = WALL + 150; y < H; i++, y += 120 + i * 18) back += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#a88f68" stroke-width="2.5" opacity="0.5"/>`;
  // tree with two-tone foliage, lamp post
  back += `<path d="M905 1250 C915 1100 900 980 925 860 L955 860 C965 990 950 1110 965 1250 Z" ${s("#8a5a3a")}/>`;
  back += `<circle cx="930" cy="800" r="130" ${s("#5f9e6a")}/><circle cx="870" cy="760" r="80" fill="#78b87e"/><circle cx="985" cy="720" r="70" fill="#78b87e"/><circle cx="960" cy="860" r="70" fill="#4f8a5c" opacity="0.7"/>`;
  back += `<ellipse cx="930" cy="1255" rx="90" ry="14" fill="#6b5a40" opacity="0.35"/>`;
  back += `<rect x="128" y="760" width="16" height="490" ${s("#3d4a5c")}/><path d="M106 760 h60 l-10 -70 h-40 Z" ${s("#3d4a5c")}/><path d="M118 750 h36 l-6 -52 h-24 Z" fill="#ffe8a8"/><circle cx="136" cy="728" r="70" fill="#ffe8a8" opacity="0.25"/>`;
  back += `<rect x="190" y="1180" width="250" height="22" rx="6" ${s("#b8763e")}/><rect x="190" y="1128" width="250" height="22" rx="6" ${s("#b8763e")}/><rect x="210" y="1202" width="14" height="62" ${s("#3d4a5c")}/><rect x="406" y="1202" width="14" height="62" ${s("#3d4a5c")}/>`;
  const front = `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#bSun)"/><rect x="0" y="0" width="${W}" height="${H}" fill="url(#bVig)"/>`;
  return { background: "#8ec5e6", floor: FLOOR, back, front };
}

// ---------------------------------------------------------------------------------------------- C
function setC(): SetLayers {
  const ink = "#1d2233", lw = 5.5;
  const s = (fill: string) => `fill="${fill}" stroke="${ink}" stroke-width="${lw}" stroke-linejoin="round"`;
  const VX = 540, VY = 930; // vanishing point (horizon)
  const FLOOR = 1660;
  let back = `<defs>
    <linearGradient id="cSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb2e0"/><stop offset="1" stop-color="#cfe6ef"/></linearGradient>
    <linearGradient id="cHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcebf0" stop-opacity="0"/><stop offset="1" stop-color="#dcebf0" stop-opacity="0.75"/></linearGradient>
    <linearGradient id="cGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfc3a6"/><stop offset="1" stop-color="#e8dcbf"/></linearGradient>
  </defs>`;
  back += `<rect x="0" y="0" width="${W}" height="${VY}" fill="url(#cSky)"/>`;
  // far skyline: small, low contrast (atmospheric perspective)
  const far = [[300, 120, "#a9bccb"], [380, 170, "#b7c7d3"], [470, 100, "#a9bccb"], [560, 150, "#b7c7d3"], [640, 130, "#a9bccb"], [720, 90, "#b7c7d3"]] as const;
  for (const [x, h, c] of far) back += `<rect x="${x}" y="${VY - h}" width="86" height="${h}" fill="${c}" stroke="#8fa3b4" stroke-width="2"/>`;
  back += `<rect x="0" y="${VY - 200}" width="${W}" height="200" fill="url(#cHaze)"/>`;
  // ground plane with converging paving
  back += `<rect x="0" y="${VY}" width="${W}" height="${H - VY}" fill="url(#cGround)"/>`;
  for (let i = -10; i <= 10; i++) back += `<line x1="${VX}" y1="${VY}" x2="${VX + i * 260}" y2="${H + 200}" stroke="#a7977a" stroke-width="2.5" opacity="0.55"/>`;
  for (let t = 0.06; t < 1.2; t *= 1.45) back += `<line x1="0" y1="${f(VY + (H - VY) * t)}" x2="${W}" y2="${f(VY + (H - VY) * t)}" stroke="#a7977a" stroke-width="2.5" opacity="0.55"/>`;
  // side façades receding to the vanishing point
  const facade = (side: -1 | 1, xNear: number, xFar: number, topNear: number, c: string) => {
    const k = (x: number) => (x - VX) / (xNear - VX); // 1 at near edge, smaller further
    const yTop = (x: number) => VY + (topNear - VY) * k(x);
    const yBot = (x: number) => VY + (H + 60 - VY) * k(x);
    let o = `<path d="M${xNear} ${f(yTop(xNear))} L${xFar} ${f(yTop(xFar))} L${xFar} ${f(yBot(xFar))} L${xNear} ${f(yBot(xNear))} Z" ${s(c)}/>`;
    // windows as perspective quads
    for (let i = 0; i < 4; i++) {
      const xa = xNear + (xFar - xNear) * (0.08 + i * 0.24), xb = xa + (xFar - xNear) * 0.12;
      for (const v of [0.18, 0.45]) {
        const ya = (x: number) => yTop(x) + (yBot(x) - yTop(x)) * v, yb = (x: number) => yTop(x) + (yBot(x) - yTop(x)) * (v + 0.14);
        o += `<path d="M${f(xa)} ${f(ya(xa))} L${f(xb)} ${f(ya(xb))} L${f(xb)} ${f(yb(xb))} L${f(xa)} ${f(yb(xa))} Z" fill="#a9d3e6" stroke="${ink}" stroke-width="${lw * 0.6}"/>`;
      }
    }
    o += `<path d="M${xNear} ${f(yTop(xNear))} L${xFar} ${f(yTop(xFar))} L${xFar + side * 30} ${f(yTop(xFar) - 20)} L${xNear + side * 60} ${f(yTop(xNear) - 50)} Z" ${s(tone(c, 0.7))}/>`;
    return o;
  };
  back += facade(-1, -40, 300, 120, "#e9a66b");
  back += facade(1, 1120, 780, 200, "#7fb59c");
  back += `<rect x="0" y="${VY - 30}" width="${W}" height="${H - VY + 30}" fill="url(#cHaze)" opacity="0.35"/>`;
  // mid-ground fountain
  back += `<ellipse cx="560" cy="1130" rx="170" ry="40" ${s("#c9c1b3")}/><ellipse cx="560" cy="1120" rx="140" ry="28" fill="#7fc0e0"/><rect x="545" y="1010" width="30" height="110" ${s("#c9c1b3")}/><ellipse cx="560" cy="1010" rx="60" ry="14" ${s("#c9c1b3")}/>`;
  back += `<path d="M560 1000 C540 960 520 980 515 1010 M560 1000 C580 960 600 980 605 1010" fill="none" stroke="#bfe6f5" stroke-width="6" stroke-linecap="round"/>`;
  // a mid tree on the right
  back += `<rect x="770" y="1000" width="24" height="200" ${s("#8a5a3a")}/><circle cx="782" cy="950" r="90" ${s("#5f9e6a")}/><circle cx="752" cy="920" r="40" fill="#78b87e"/>`;
  // foreground (in front of the actors): a lamp post cropped by the frame edge and a bush
  let front = `<rect x="34" y="300" width="34" height="${H}" ${s("#2f3a4d")}/><path d="M-10 300 h130 l-20 -120 h-90 Z" ${s("#2f3a4d")}/><path d="M18 290 h66 l-12 -90 h-42 Z" fill="#ffe8a8"/>`;
  front += `<path d="M760 ${H + 20} C760 1780 830 1740 880 1760 C900 1700 990 1700 1010 1750 C1060 1730 1110 1780 1100 ${H + 20} Z" ${s("#4f8a5c")}/><path d="M820 1800 C840 1770 880 1770 900 1790" fill="none" stroke="#78b87e" stroke-width="10" stroke-linecap="round"/>`;
  return { background: "#6fb2e0", floor: FLOOR, back, front };
}

export function praca(pid: ProposalId): SetLayers {
  return pid === "A" ? setA() : pid === "B" ? setB() : setC();
}
