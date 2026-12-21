/**
 * EP06 "O Presente": episode-local objects, sets and grades (the engine stays frozen).
 * Registered by loadEpisode (episode/build.ts) when this file exists.
 */
const INK = "#23212f";
const TX = (x: number, y: number, size: number, fill: string, text: string, w = 900) =>
  `<text x="${x}" y="${y}" font-family="Inter, DejaVu Sans, sans-serif" font-weight="${w}" font-size="${size}" text-anchor="middle" fill="${fill}">${text}</text>`;
const st = (fill: string, w = 5) => `fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;

/** The Presente: a red box with a bow that breathes. label = state. */
function presente(label: string) {
  const mode = label || "c";
  const bow = (tilt = 0) => `<g transform="rotate(${tilt} 0 -150)"><path d="M0 -150 C-70 -230 -110 -150 0 -150 C110 -150 70 -230 0 -150 Z" ${st("#f2c94c")}/><path d="M0 -150 L-40 -100 M0 -150 L40 -100" stroke="#f2c94c" stroke-width="16" stroke-linecap="round"/><circle cx="0" cy="-150" r="16" ${st("#e6b23a")}/></g>`;
  const box = (lidLift = 0) =>
    `<rect x="-110" y="-130" width="220" height="130" rx="8" ${st("#d8323a")}/><rect x="-14" y="-130" width="28" height="130" fill="#f2c94c"/>` +
    `<g transform="translate(0 ${-lidLift})"><rect x="-122" y="-158" width="244" height="34" rx="8" ${st("#e8454a")}/><rect x="-14" y="-158" width="28" height="34" fill="#f2c94c"/>${lidLift < 40 ? bow(mode === "awk" ? -28 : 0) : ""}</g>`;
  const eye = (x: number, y: number, r = 20, look = 0, lid = 0) =>
    `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.9}" ${st("#fff8e8", 4)}/><circle cx="${x + look}" cy="${y + 2}" r="${r * 0.45}" fill="#1a1020"/><circle cx="${x + look - 4}" cy="${y - 4}" r="${r * 0.15}" fill="#fff"/>` +
    (lid ? `<path d="M${x - r - 2} ${y - r} H${x + r + 2} V${y - r + lid * 2 * r} H${x - r - 2} Z" fill="#c42a32" stroke="${INK}" stroke-width="4"/>` : "");
  const teeth = (y: number, w: number, h: number) => {
    let t = `<path d="M${-w} ${y} Q0 ${y + h * 2.4} ${w} ${y} Q0 ${y + h * 0.6} ${-w} ${y} Z" fill="#3a0a14" stroke="${INK}" stroke-width="5"/>`;
    for (let x = -w + 12; x < w - 8; x += 22) t += `<path d="M${x} ${y + 2} l10 ${h * 0.5} l10 ${-h * 0.5} Z" fill="#fffbe8" stroke="${INK}" stroke-width="2.5"/>`;
    return t;
  };
  switch (mode) {
    case "eye": return box(6) + `<path d="M-100 -128 H100 V-120 H-100 Z" fill="#200810"/>` + eye(-46, -80, 22, 6) + eye(46, -80, 22, 6);
    case "gap": return box(18) + `<path d="M-104 -130 H104 V-112 H-104 Z" fill="#1a0610"/>` + teeth(-128, 100, 14).replace(/fill="#3a0a14"/, 'fill="none"') + eye(0, -78, 24, 8);
    case "mouth": return box(0) + eye(-50, -92, 20, 4) + eye(50, -92, 20, 4) + teeth(-50, 70, 22);
    case "open": {
      // the lid flips up: a fridge-sized mouth with teeth all around
      let t = `<rect x="-110" y="-130" width="220" height="130" rx="8" ${st("#d8323a")}/><rect x="-14" y="-130" width="28" height="130" fill="#f2c94c"/>`;
      t += `<path d="M-130 -130 Q0 -560 130 -130 Z" fill="#3a0a14" stroke="${INK}" stroke-width="6"/>`;
      for (let a = 0; a < 15; a++) { const u = a / 14, x = -120 + u * 240, y = -130 - Math.sin(u * Math.PI) * 400; t += `<path d="M${x - 12} ${y} l12 ${30 + Math.sin(u * Math.PI) * 10} l12 ${-30 - Math.sin(u * Math.PI) * 10} Z" transform="rotate(${(u - 0.5) * 160} ${x} ${y})" fill="#fffbe8" stroke="${INK}" stroke-width="3"/>`; }
      for (let x = -110; x < 110; x += 24) t += `<path d="M${x} -130 l12 -26 l12 26 Z" fill="#fffbe8" stroke="${INK}" stroke-width="3"/>`;
      t += `<path d="M-60 -190 Q0 -300 60 -190" fill="none" stroke="#ff6a7a" stroke-width="26" stroke-linecap="round"/>`;
      t += `<g transform="translate(0 -560) rotate(-20)"><rect x="-124" y="-30" width="248" height="34" rx="8" ${st("#e8454a")}/></g>` + eye(-70, -480, 26, 0) + eye(70, -480, 26, 0);
      return t;
    }
    case "yawn": return box(0) + eye(-50, -96, 18, 0, 0.7) + eye(50, -96, 18, 0, 0.7) + `<ellipse cx="0" cy="-46" rx="44" ry="34" fill="#3a0a14" stroke="${INK}" stroke-width="5"/><ellipse cx="0" cy="-34" rx="22" ry="12" fill="#ff6a7a"/>`;
    case "awk": return box(0) + eye(-50, -90, 20, -8, 0.45) + eye(50, -90, 20, -8, 0.45) + `<path d="M-40 -40 Q-10 -52 20 -40 Q34 -34 44 -44" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><ellipse cx="-78" cy="-58" rx="16" ry="8" fill="#ff8a9a" opacity="0.7"/><ellipse cx="78" cy="-58" rx="16" ry="8" fill="#ff8a9a" opacity="0.7"/>`;
    case "wink": return box(0) + eye(-50, -90, 20, 0) + `<path d="M30 -90 Q50 -104 70 -90" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` + `<path d="M-30 -48 Q0 -30 30 -48" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
    case "side": return box(0) + eye(-50, -88, 20, 12) + eye(50, -88, 20, 12);
    default: return box(0);
  }
}

function clock(label: string) {
  const [a, b] = (label || "23:59").split("|");
  const face = (t: string, x: number, red: boolean) => {
    const [h, m] = t.replace("!", "").split(":").map(Number) as [number, number];
    const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
    let g = `<circle cx="${x}" cy="-170" r="160" ${st(red ? "#ffe0d8" : "#fbf4e2", 10)}/><circle cx="${x}" cy="-170" r="138" fill="none" stroke="${red ? "#c8323a" : "#b08a50"}" stroke-width="6"/>`;
    for (let i = 0; i < 12; i++) { const r = (i * 30 * Math.PI) / 180; g += `<line x1="${x + 118 * Math.sin(r)}" y1="${-170 - 118 * Math.cos(r)}" x2="${x + 132 * Math.sin(r)}" y2="${-170 - 132 * Math.cos(r)}" stroke="${INK}" stroke-width="${i % 3 ? 5 : 10}"/>`; }
    g += `<line x1="${x}" y1="-170" x2="${x}" y2="-250" stroke="${INK}" stroke-width="14" stroke-linecap="round" transform="rotate(${ha} ${x} -170)"/>`;
    g += `<line x1="${x}" y1="-170" x2="${x}" y2="-290" stroke="${red ? "#c8323a" : INK}" stroke-width="8" stroke-linecap="round" transform="rotate(${ma} ${x} -170)"/><circle cx="${x}" cy="-170" r="12" fill="${INK}"/>`;
    g += `<rect x="${x - 80}" y="-74" width="160" height="58" rx="10" fill="#1a1020"/>` + TX(x, -30, 46, red ? "#ff4a4a" : "#7dff9a", t);
    return g;
  };
  return b ? face(a!, -175, true) + face(b, 175, false) + TX(0, -360, 60, "#ff4a4a", "→") : face(a!, 0, label.endsWith("!"));
}

function tree() {
  let t = `<rect x="-26" y="-90" width="52" height="90" ${st("#7a4a2a")}/>`;
  for (const [y, w] of [[-90, 230], [-250, 190], [-400, 140]] as const) t += `<path d="M${-w} ${y} L0 ${y - 210} L${w} ${y} Z" ${st("#2f8a4a")}/>`;
  const balls: [number, number, string][] = [[-120, -120, "#e8454a"], [90, -150, "#f2c94c"], [-60, -300, "#4a8aff"], [70, -280, "#e8454a"], [-30, -450, "#f2c94c"], [40, -170, "#ff7ad0"], [0, -380, "#e8454a"]];
  for (const [x, y, c] of balls) t += `<circle cx="${x}" cy="${y}" r="16" ${st(c, 3)}/><circle cx="${x - 5}" cy="${y - 5}" r="4" fill="#fff"/>`;
  t += `<path d="M-150 -140 Q0 -90 140 -170 M-110 -300 Q0 -250 100 -320" fill="none" stroke="#fff2a0" stroke-width="6" stroke-dasharray="4 18" stroke-linecap="round"/>`;
  t += `<path d="M0 -660 l14 30 32 4 -24 22 7 32 -29 -16 -29 16 7 -32 -24 -22 32 -4 Z" ${st("#ffd84a", 4)}/>`;
  return t;
}
function tower(label: string) {
  let t = `<rect x="-170" y="-1500" width="340" height="1500" ${st("#8a6a5a", 8)}/>`;
  for (let y = -1400; y < -40; y += 90) for (let x = -150; x < 150; x += 80) t += `<rect x="${x + ((y / 90) % 2 ? 0 : 40)}" y="${y}" width="76" height="42" fill="#7a5c4e" opacity="0.6"/>`;
  t += `<path d="M-210 -1500 L0 -1900 L210 -1500 Z" ${st("#5a3a4a", 8)}/><rect x="-60" y="-1760" width="120" height="140" rx="60" fill="#1a1020"/><path d="M-30 -1650 q30 -90 60 0 Z" fill="#e6b23a" stroke="${INK}" stroke-width="4"/>`;
  t += `<rect x="-60" y="-200" width="120" height="200" rx="60" ${st("#4a2a20")}/>`;
  t += `<g transform="translate(0 -1050) scale(0.95)">${clock(label || "23:51")}</g>`;
  return t;
}
const bell = () => `<path d="M0 -360 C-110 -350 -120 -160 -170 -60 H170 C120 -160 110 -350 0 -360 Z" ${st("#e6b23a", 8)}/><rect x="-190" y="-70" width="380" height="40" rx="18" ${st("#c8962a", 6)}/><circle cx="0" cy="-10" r="40" ${st("#8a6420")}/><rect x="-24" y="-410" width="48" height="56" rx="12" ${st("#6b4a2a")}/><path d="M-60 -300 Q-90 -200 -110 -110" stroke="#fff6c0" stroke-width="14" fill="none" stroke-linecap="round" opacity="0.8"/>`;
const bulb = () => `<g><circle cx="0" cy="-150" r="90" ${st("#fff36a", 7)}/><rect x="-40" y="-70" width="80" height="60" rx="10" ${st("#b0b4c0", 6)}/><path d="M-30 -150 q15 -40 30 0 q15 40 30 0" fill="none" stroke="#e6a01a" stroke-width="6"/>${[0, 45, 90, 135, 180, 225, 315].map((a) => `<line x1="0" y1="-150" x2="0" y2="-290" stroke="#ffe23a" stroke-width="10" stroke-linecap="round" stroke-dasharray="0 150 140" transform="rotate(${a} 0 -150)"/>`).join("")}</g>`;
const poster = (l: string) => { const [a, b] = (l || "MORANGO CRAVEJADO|R$ 6,70").split("|"); return `<rect x="-170" y="-260" width="340" height="260" rx="10" ${st("#fff4d8", 6)}/><path d="M0 -200 c-50 -10 -70 40 -40 80 c20 26 30 34 40 40 c10 -6 20 -14 40 -40 c30 -40 10 -90 -40 -80 Z" ${st("#e8454a", 4)}/>${[[-16, -150], [14, -130], [-6, -110], [20, -165]].map(([x, y]) => `<path d="M${x} ${y} l6 -8 6 8 -6 8 Z" fill="#bfefff" stroke="${INK}" stroke-width="2"/>`).join("")}<path d="M-20 -200 q20 -30 40 0" ${st("#4aa04a", 3)}/>${TX(0, -60, 30, "#c8323a", a!)}${TX(0, -18, 40, INK, b!)}`; };
const banner = (l: string) => `<rect x="-420" y="-110" width="840" height="110" rx="16" ${st("#7a2a1a", 6)}/><rect x="-404" y="-96" width="808" height="82" rx="10" fill="none" stroke="#f2c94c" stroke-width="4"/>${TX(0, -38, 50, "#fff2c8", l || "PADARIA PÃO DE ALHO &amp; FILHOS")}`;
const paozin = () => `<path d="M-60 0 Q-70 -50 -20 -58 Q30 -66 60 -36 Q72 -6 40 4 Q-10 12 -50 6 Z" ${st("#e0a050", 4)}/><path d="M-20 -50 q8 14 2 30 M12 -54 q8 14 2 30" fill="none" stroke="#a8642a" stroke-width="4"/><circle cx="-16" cy="-24" r="9" fill="#fff"/><circle cx="14" cy="-26" r="9" fill="#fff"/><circle cx="-14" cy="-23" r="4.5" fill="${INK}"/><circle cx="16" cy="-25" r="4.5" fill="${INK}"/>`;
const sock = () => `<path d="M-30 -220 H40 V-90 Q44 -30 100 -20 Q130 -10 120 20 Q110 40 60 34 Q-20 30 -30 -40 Z" ${st("#e8454a", 5)}/><rect x="-36" y="-240" width="82" height="40" rx="10" ${st("#fbf4e2", 5)}/><path d="M-30 -160 H40 M-30 -120 H40" stroke="#fbf4e2" stroke-width="10"/><ellipse cx="60" cy="6" rx="20" ry="16" ${st("#fff", 3)}/><circle cx="64" cy="8" r="8" fill="${INK}"/><path d="M5 -270 V-240" stroke="${INK}" stroke-width="4"/>`;
const panettone = () => `<path d="M-90 0 V-90 Q-90 -100 -80 -100 H80 Q90 -100 90 -90 V0 Z" ${st("#e8c070")}/><path d="M-96 -96 Q-90 -190 0 -196 Q90 -190 96 -96 Z" ${st("#a8582a")}/>${[[-40, -60], [10, -40], [50, -70], [-20, -20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#c8323a"/>`).join("")}<rect x="-92" y="-30" width="184" height="20" fill="#e8454a" opacity="0.8"/>`;
const garlicBread = () => `<path d="M-130 -10 Q-140 -60 -80 -70 H90 Q140 -60 130 -10 Q120 10 80 10 H-90 Q-130 10 -130 -10 Z" ${st("#e0a050")}/>${[-80, -30, 20, 70].map((x) => `<path d="M${x} -66 q14 30 0 66" stroke="#a8642a" stroke-width="5" fill="#fff4b8"/>`).join("")}<path d="M-110 -40 h220" stroke="#7ac04a" stroke-width="5" stroke-dasharray="6 14"/>`;
const bowAlone = () => `<path d="M0 0 C-80 -80 -120 0 0 0 C120 0 80 -80 0 0 Z" ${st("#f2c94c")}/><path d="M0 0 L-60 50 M0 0 L60 50" stroke="#f2c94c" stroke-width="18" stroke-linecap="round"/><circle cx="0" cy="0" r="18" ${st("#e6b23a")}/>`;
const glitter = () => { let g = ""; for (let i = 0; i < 40; i++) { const x = Math.sin(i * 7.3) * 220, y = -Math.abs(Math.cos(i * 3.1)) * 420, c = ["#ffd84a", "#ff7ad0", "#7ad8ff", "#ffffff"][i % 4]; g += `<path d="M${x} ${y - 12} l4 8 8 4 -8 4 -4 8 -4 -8 -8 -4 8 -4 Z" fill="${c}" stroke="${INK}" stroke-width="1"/>`; } return g; };
const vignette = () => `<defs><radialGradient id="vg6" cx="0.5" cy="0.5" r="0.62"><stop offset="0.55" stop-color="#050818" stop-opacity="0"/><stop offset="1" stop-color="#050818" stop-opacity="0.88"/></radialGradient></defs><rect x="-1400" y="-2400" width="2800" height="2600" fill="url(#vg6)"/>`;
const rimRed = () => `<defs><radialGradient id="rr6" cx="0.5" cy="0.6" r="0.5"><stop offset="0" stop-color="#ff2030" stop-opacity="0.55"/><stop offset="1" stop-color="#ff2030" stop-opacity="0"/></radialGradient></defs><ellipse cx="0" cy="-300" rx="520" ry="520" fill="url(#rr6)"/>`;
const ribbon = (l: string) => `<path d="M-260 -60 H260 L230 -30 L260 0 H-260 L-230 -30 Z" ${st("#c8323a", 5)}/>${TX(0, -18, 38, "#fff2c8", l || "")}`;

const wrap = (art: string) => ({ art });
export const objects = {
  presente: (_i: string, _l: number, label: string) => wrap(presente(label)),
  relogio: (_i: string, _l: number, label: string) => wrap(clock(label)),
  arvore: () => wrap(tree()),
  torre: (_i: string, _l: number, label: string) => wrap(tower(label)),
  sino: () => wrap(bell()),
  lampada: () => wrap(bulb()),
  cartaz: (_i: string, _l: number, label: string) => wrap(poster(label)),
  letreiro: (_i: string, _l: number, label: string) => wrap(banner(label)),
  paozin: () => wrap(paozin()),
  meia: () => wrap(sock()),
  panetone: () => wrap(panettone()),
  paoAlho: () => wrap(garlicBread()),
  laco: () => wrap(bowAlone()),
  glitter: () => wrap(glitter()),
  vinheta: () => wrap(vignette()),
  rimVermelho: () => wrap(rimRed()),
  faixa: (_i: string, _l: number, label: string) => wrap(ribbon(label)),
};

// ---- sets: the town square with the clock tower, and the tower stairs in perspective
function praçaTorre() {
  let stars = "";
  for (let i = 0; i < 50; i++) stars += `<circle cx="${(Math.sin(i * 12.9) * 0.5 + 0.5) * 3100 - 700}" cy="${(Math.cos(i * 7.7) * 0.5 + 0.5) * 900 - 600}" r="${2 + (i % 3)}" fill="#dae4ff" opacity="0.8"/>`;
  let far = "";
  for (let x = -700; x < 2400; x += 260) { const h = 300 + ((x * 37) % 220); far += `<rect x="${x}" y="${1180 - h}" width="240" height="${h}" fill="#1e2350"/>`; for (let wy = 1200 - h; wy < 1150; wy += 70) far += `<rect x="${x + 40}" y="${wy}" width="40" height="34" fill="#ffd878" opacity="${(x + wy) % 3 ? 0.8 : 0.15}"/><rect x="${x + 150}" y="${wy}" width="40" height="34" fill="#ffd878" opacity="${(x * wy) % 5 ? 0.15 : 0.8}"/>`; }
  let ground = `<rect x="-900" y="1180" width="3500" height="900" fill="#4a4a62"/>`;
  for (let y = 1200; y < 2000; y += 46) ground += `<line x1="-900" y1="${y}" x2="2600" y2="${y}" stroke="#3a3a52" stroke-width="3"/>`;
  for (let i = -20; i < 40; i++) ground += `<line x1="${540 + i * 60}" y1="1180" x2="${540 + i * 240}" y2="2000" stroke="#3a3a52" stroke-width="3"/>`;
  let lights = "";
  for (let x = -600; x < 2400; x += 120) lights += `<circle cx="${x}" cy="${1000 + Math.sin(x / 90) * 30}" r="9" fill="${["#ff5050", "#ffd84a", "#60d0ff", "#70ff90"][((x / 120) | 0) & 3]}"/>`;
  return {
    background: "#0d1033",
    layers: [
      { id: "sky", z: -5, parallax: 0.2, art: `<rect x="-900" y="-1200" width="3600" height="2400" fill="#0f1440"/>${stars}<circle cx="1700" cy="-300" r="120" fill="#f4f0d8"/>` },
      { id: "far", z: -4.5, parallax: 0.5, art: far + `<path d="M-700 ${1000} ${Array.from({ length: 30 }, (_, i) => `L${-700 + i * 110} ${1000 + Math.sin(i / 1.3) * 30}`).join(" ")}" fill="none" stroke="#2a2f60" stroke-width="3"/>${lights}` },
      { id: "ground", z: -2, parallax: 1, art: ground },
    ],
  };
}
function escada() {
  // the stairs inside the tower: steps converging on a vanishing point high up
  let a = `<rect x="-900" y="-1200" width="3600" height="3600" fill="#2a1e2a"/>`;
  const vx = 540, vy = -200;
  for (let i = 0; i < 26; i++) {
    const k = Math.pow(0.86, i), y = vy + (2100 - vy) * k, w = 900 * k, h = 150 * k;
    a += `<path d="M${vx - w} ${y} H${vx + w} V${y - h * 0.35} H${vx - w} Z" fill="${i % 2 ? "#8a6a5a" : "#7a5a4a"}" stroke="#23212f" stroke-width="${Math.max(1, 5 * k)}"/><rect x="${vx - w}" y="${y - h}" width="${2 * w}" height="${h * 0.65}" fill="#5a4038"/>`;
  }
  a += `<path d="M-700 -1200 L${vx - 30} ${vy} M1780 -1200 L${vx + 30} ${vy}" stroke="#3a2a30" stroke-width="40"/>`;
  a += `<circle cx="${vx}" cy="${vy - 60}" r="70" fill="#ffd878" opacity="0.6"/>`;
  return { background: "#2a1e2a", layers: [{ id: "stairs", z: -5, parallax: 0.6, art: a }] };
}
function ceu() {
  return { background: "#0d1033", layers: [{ id: "sky", z: -5, parallax: 0.2, art: `<rect x="-900" y="-1200" width="3600" height="3600" fill="#141a4a"/>` + Array.from({ length: 40 }, (_, i) => `<circle cx="${(Math.sin(i * 12.9) * 0.5 + 0.5) * 3100 - 700}" cy="${(Math.cos(i * 7.7) * 0.5 + 0.5) * 2400 - 600}" r="3" fill="#dae4ff" opacity="0.7"/>`).join("") }] };
}
export const sets = {
  pracaTorre: { floor: 1600, build: () => praçaTorre() },
  escadaTorre: { floor: 1600, build: () => escada() },
  ceuNoite: { floor: 1600, build: () => ceu() },
};
export const grades = {
  natalC: { color: "#ff6040", blend: "soft-light" },
  natalS: { color: "#26306e", blend: "multiply" },
  natalA: { color: "#ff8a2a", blend: "soft-light" },
};
