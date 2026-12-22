/** EP10 "Cabelo é Força": props for the hair-strength city, the arena set and the cast (Kevin, Enzo, Júlia, the barber...). */
const OL = "#2a1a12";
const st = (f: string, w = 6) => `fill="${f}" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round"`;
const R = (x: number, y: number, w: number, h: number, f: string, sw = 6, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${st(f, sw)}/>`;
const C = (x: number, y: number, r: number, f: string, sw = 6) => `<circle cx="${x}" cy="${y}" r="${r}" ${st(f, sw)}/>`;
const T = (x: number, y: number, s: number, f: string, t: string) => `<text x="${x}" y="${y}" font-family="Inter" font-weight="900" font-size="${s}" text-anchor="middle" fill="${f}" stroke="${OL}" stroke-width="${s / 9}" paint-order="stroke">${t}</text>`;
const rnd = (i: number) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
const wrap = (art: string) => ({ art });
const held = (art: string) => ({ art, grab: { anchor: "hand" } });
// ---- hair
/** a braid lying on the floor, `len` px long to the right, ending in a bow */
const tranca = (len = 900, c = "#3a2418") => {
  let g = "";
  for (let x = 0; x < len; x += 46) g += `<ellipse cx="${x}" cy="${(x / 46) % 2 ? -6 : 6}" rx="30" ry="22" ${st(c, 5)}/><path d="M${x - 14} ${-12} q14 12 28 0" stroke="#5a3a28" stroke-width="4" fill="none"/>`;
  return g + `<path d="M${len} 0 l40 -30 v60 Z" ${st("#e8323a", 5)}/>`;
};
/** a waterfall of hair, from y=-h to the floor */
const cascata = (h = 700, c = "#24161c") => `<path d="M-90 ${-h} q-60 ${h * 0.5} -150 ${h} h480 q-90 ${-h * 0.5} -150 ${-h} Z" ${st(c, 6)}/>` +
  Array.from({ length: 9 }, (_, i) => `<path d="M${-60 + i * 15} ${-h + 40} q${-30 + i * 8} ${h * 0.5} ${-120 + i * 30} ${h - 30}" stroke="#4a3040" stroke-width="5" fill="none"/>`).join("");
const peruca = () => `<path d="M-120 0 q-40 -140 20 -200 q100 -70 200 0 q60 60 20 200 q40 -260 -120 -280 q-160 20 -120 280 Z" ${st("#e8c23a", 6)}/>` +
  Array.from({ length: 7 }, (_, i) => `<path d="M${-90 + i * 30} -170 q${-20 + i * 6} 90 ${-10 + i * 4} 170" stroke="#c89a2a" stroke-width="5" fill="none"/>`).join("") + `<path d="M-120 0 q-30 260 -10 520 M120 0 q30 260 10 520" stroke="#e8c23a" stroke-width="60" stroke-linecap="round"/>`;
const tresFios = () => `<path d="M-160 -70 q-30 70 0 140 q160 30 320 0 q30 -70 0 -140 q-160 -30 -320 0 Z" ${st("#f4f1ea", 6)}/>` +
  `<path d="M-40 -10 q20 -30 40 0 q20 30 40 0 M-20 20 q30 -20 50 10 M10 -30 q20 10 40 -10" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
const pelos = (w = 160, h = 160) => Array.from({ length: 70 }, (_, i) => { const x = (rnd(i) - 0.5) * w, y = (rnd(i + 99) - 0.5) * h; return `<path d="M${x} ${y} q${6 + rnd(i + 7) * 8} ${-10} ${4} ${-22}" stroke="#2a1a12" stroke-width="4" fill="none" stroke-linecap="round"/>`; }).join("");
const pernaPeluda = () => `<path d="M-70 -600 h140 l20 560 h80 q30 0 30 40 h-290 l20 -600 Z" ${st("#e8b28a", 6)}/>` + `<g transform="translate(0 -320)">${pelos(170, 560)}</g>` + `<g transform="translate(0 -320) scale(1.1)" opacity="0.7">${pelos(150, 520)}</g>` + R(-90, -700, 180, 120, "#3c5a86", 6, 10);
const bigode = () => `<path d="M-90 0 q40 -40 90 -10 q50 -30 90 10 q-30 30 -90 8 q-60 22 -90 -8 Z" ${st("#2a1a12", 4)}/>`;
// ---- city props
const caminhao = () => R(-260, -260, 340, 200, "#e8665a", 7, 10) + R(80, -220, 170, 160, "#f4c23a", 7, 14) + R(150, -200, 80, 70, "#bfe9ff", 5, 8) + C(-170, -50, 50, "#2a2a36") + C(160, -50, 50, "#2a2a36") + C(-170, -50, 20, "#c0c0c8", 4) + C(160, -50, 20, "#c0c0c8", 4) + T(-90, -150, 50, "#fff", "MUDANÇA");
const parede = (broke = 0) => Array.from({ length: 24 }, (_, i) => { const r = Math.floor(i / 4), c = i % 4; const dx = broke ? (rnd(i) - 0.5) * 160 * broke : 0, dy = broke ? -rnd(i + 3) * 120 * broke : 0; return R(-240 + c * 120 + (r % 2) * 60 + dx, -80 - r * 70 + dy, 116, 66, "#c8664a", 4, 4); }).join("");
const garrafa = () => `<path d="M-26 -170 h52 v28 q34 22 34 64 v110 q0 18 -18 18 h-84 q-18 0 -18 -18 v-110 q0 -42 34 -64 Z" ${st("#5a2418", 5)}/>${R(-46, -100, 92, 50, "#e8323a", 4, 4)}${T(0, -62, 30, "#fff", "COLA")}${R(-22, -196, 44, 28, "#e8323a", 5, 4)}`;
const ventilador = () => `<path d="M0 -400 v300" stroke="${OL}" stroke-width="10"/>${C(0, -100, 34, "#c0c0c8")}` + [0, 120, 240].map((a) => `<g transform="translate(0 -100) rotate(${a})"><path d="M30 -10 q160 -30 220 0 q-60 30 -220 20 Z" ${st("#f4f1ea", 5)}/></g>`).join("");
const frasco = () => `<path d="M-50 -220 h100 v40 q30 10 30 40 v120 q0 20 -20 20 h-120 q-20 0 -20 -20 v-120 q0 -30 30 -40 Z" ${st("#3fa36a", 5)}/>${R(-34, -250, 68, 34, "#f4f1ea", 4, 4)}${T(0, -100, 28, "#fff", "CRESCE")}${T(0, -66, 22, "#fff", "5 L")}`;
const farmacia = () => R(-420, -640, 840, 640, "#f4f1ea", 8, 0) + R(-440, -700, 880, 90, "#3fa36a", 8, 6) + T(0, -635, 64, "#fff", "FARMÁCIA") + `<path d="M330 -600 h40 v-40 h40 v40 h40 v40 h-40 v40 h-40 v-40 h-40 Z" ${st("#3ad85a", 5)}/>` +
  R(-360, -480, 200, 160, "#bfe9ff", 6, 6) + R(160, -480, 200, 160, "#bfe9ff", 6, 6) + R(-80, -300, 160, 300, "#7a5232", 6, 6);
const cela = () => R(-270, -712, 540, 24, "#3a3f4a", 4, 4) + R(-270, -12, 540, 24, "#3a3f4a", 4, 4) + Array.from({ length: 9 }, (_, i) => R(-240 + i * 58, -690, 16, 690, "#3a3f4a", 4, 6)).join("") + T(0, -720, 56, "#ffd400", "45 ANOS");
const regua = () => `<path d="M-60 -40 q60 -40 120 0" stroke="${OL}" stroke-width="14" fill="none"/><path d="M-60 -40 q60 -40 120 0" stroke="#f4f1ea" stroke-width="6" fill="none"/>`;
const cartaz = (l: string) => R(-230, -170, 460, 340, "#ffd400", 8, 14) + T(0, -40, 58, "#e8323a", "CAMPEONATO") + T(0, 30, 44, "#2a1a12", "NACIONAL DE FORÇA") + T(0, 120, 60, "#3fa36a", l || "R$ 10 MI");
const cadeira = () => R(-80, -260, 160, 30, "#c8864a", 6, 6) + R(-80, -420, 30, 190, "#c8864a", 6, 6) + `<path d="M-70 -230 v230 M70 -230 v230" stroke="${OL}" stroke-width="14"/><path d="M-70 -230 v230 M70 -230 v230" stroke="#c8864a" stroke-width="6"/>`;
const premio = () => R(-200, -260, 400, 200, "#3fa36a", 8, 12) + T(0, -140, 70, "#fff", "R$ 10 MI") + `<path d="M-60 -60 h120 l-30 60 h-60 Z" ${st("#e8c23a", 6)}/>`;
const shihtzu = () => {
  const hair = Array.from({ length: 16 }, (_, i) => `<path d="M${-90 + i * 12} -70 q${-6 + rnd(i) * 12} 40 ${-4 + rnd(i + 5) * 8} 70" stroke="#c8a070" stroke-width="7" fill="none" stroke-linecap="round"/>`).join("");
  return `<ellipse cx="0" cy="-60" rx="110" ry="62" ${st("#f2e2c4", 6)}/>${hair}${C(-90, -130, 56, "#f2e2c4")}<path d="M-140 -160 q-30 60 -10 110 M-40 -160 q30 60 10 110" stroke="#c8a070" stroke-width="26" stroke-linecap="round" fill="none"/>` +
    `<path d="M-112 -150 q22 -18 44 0" stroke="${OL}" stroke-width="6" fill="none"/><circle cx="-108" cy="-130" r="7" fill="${OL}"/><circle cx="-72" cy="-130" r="7" fill="${OL}"/><ellipse cx="-90" cy="-108" rx="12" ry="9" fill="${OL}"/><path d="M-90 -180 l-14 -24 l28 0 Z" ${st("#e8323a", 4)}/>` +
    `<path d="M-60 -170 l-30 -170 M-120 -170 l-10 -170" stroke="#f2e2c4" stroke-width="26" stroke-linecap="round"/>`;
};
const predio = () => R(-200, -900, 400, 900, "#8a9ab4", 8, 0) + Array.from({ length: 18 }, (_, i) => R(-160 + (i % 3) * 120, -860 + Math.floor(i / 3) * 140, 80, 90, "#ffe9a8", 5, 4)).join("");
const onoma = (l: string) => T(0, 0, 120, "#ffd400", l || "!");
const ringue = () => R(-540, -60, 1080, 60, "#e8323a", 8, 0) + `<path d="M-500 -60 v-420 M500 -60 v-420" stroke="${OL}" stroke-width="22"/>` + [0, 1, 2].map((k) => `<path d="M-500 ${-180 - k * 110} H500" stroke="#f4f1ea" stroke-width="12"/>`).join("");
const enzoTranca = () => tranca(1100, "#3a2418");
// ================= Pacote "cabelo": layered hair (back mass + front locks), never a triangular cape =================
/** Hair lengths in scene px below the crown (series scale: a person is ~560 px). */
export const HAIR_LEN: Record<string, number> = { ombro: 170, cintura: 330, chao: 520, m4: 900, m7: 1500, m9: 1900 };
const shade = (c: string, k: number) => { const n = parseInt(c.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))); return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join("")}`; };
/** one strand-lock: a tapered wavy ribbon from (x,0) down `len`, ending in a pointed tip */
const lock = (x: number, w: number, len: number, sway: number, c: string, seed: number) => {
  const n = Math.max(2, Math.round(len / 160)), pts: [number, number][] = [];
  for (let k = 0; k <= n; k++) { const y = (len * k) / n, wv = Math.sin(k * 1.3 + seed) * sway * (k / n); pts.push([x + wv, y]); }
  const L = pts.map(([px, py], k) => [px - (w / 2) * (1 - (0.85 * k) / n), py]), Rr = pts.map(([px, py], k) => [px + (w / 2) * (1 - (0.85 * k) / n), py]).reverse();
  const tip = pts[pts.length - 1]!; const d = `M${L.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(" L")} L${tip[0] + sway * 0.15} ${tip[1] + 40} L${Rr.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(" L")} Z`;
  return `<path d="${d}" fill="${c}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>` + `<path d="M${x + w * 0.12} ${len * 0.08} Q${x + sway * 0.4} ${len * 0.5} ${x + w * 0.05 + sway * 0.6} ${len * 0.85}" stroke="${shade(c, 1.45)}" stroke-width="${Math.max(3, w * 0.08)}" fill="none" stroke-linecap="round" opacity="0.7"/>`;
};
/** straight / wavy long hair: back mass (behind the body) of overlapping locks */
const hairBack = (len: number, c: string, width = 190, glow = false) => {
  let g = glow ? `<ellipse cx="0" cy="${len * 0.45}" rx="${width * 0.9}" ry="${len * 0.55}" fill="#fff3b0" opacity="0.35"/>` : "";
  const n = 7;
  for (let k = 0; k < n; k++) { const x = -width / 2 + (width * k) / (n - 1); g += lock(x * 1.05, width / 3.2, len * (0.92 + ((k * 37) % 9) / 100), 26 + (k % 3) * 10, k % 2 ? c : shade(c, 0.85), k); }
  return `<path d="M${-width * 0.55} 20 Q0 -70 ${width * 0.55} 20 L${width * 0.5} 90 L${-width * 0.5} 90 Z" fill="${c}" stroke="${OL}" stroke-width="5"/>` + g;
};
/** two front locks over the shoulders (drawn in front of the body) */
const hairFront = (len: number, c: string, width = 190) => lock(-width * 0.42, width / 4.5, Math.min(len, 420), 18, shade(c, 1.1), 3) + lock(width * 0.42, width / 4.5, Math.min(len, 420) * 0.95, -18, shade(c, 1.1), 5);
/** a thick braid: chain of segments, `len` long, can lie on the floor (curve = horizontal run on the floor) */
const braid = (len: number, c: string, floorRun = 0, sign = "") => {
  let g = ""; const seg = 44, n = Math.round(len / seg);
  const at = (k: number): [number, number] => { const d = k * seg; return d < 420 || !floorRun ? [Math.sin(k * 0.4) * 10, d] : [(d - 420), 420 + Math.sin(k) * 4]; };
  for (let k = 0; k < n; k++) { const [x, y] = at(k); g += `<ellipse cx="${x}" cy="${y}" rx="${30 - Math.min(10, k * 0.05)}" ry="25" fill="${k % 2 ? c : shade(c, 0.85)}" stroke="${OL}" stroke-width="5"/><path d="M${x - 16} ${y - 8} q16 14 32 0" stroke="${shade(c, 1.5)}" stroke-width="4" fill="none"/>`; }
  const [ex, ey] = at(n); g += `<path d="M${ex} ${ey} l24 30 l-48 0 Z" fill="#e8323a" stroke="${OL}" stroke-width="5"/>` + lock(ex, 26, 70, 8, c, 1).replace("<path", `<path transform="translate(0 ${30})"`);
  if (sign) g += `<g transform="translate(${ex - 40} ${ey - 130})"><path d="M0 0 v100" stroke="${OL}" stroke-width="8"/>${R(-110, -70, 220, 80, "#ffd400", 6, 8)}${T(0, -18, 34, "#e8323a", sign)}</g>`;
  return g;
};
/** big curly volume (curly kid / afro): bumpy cloud of curls with spiral marks */
const curls = (r: number, c: string) => {
  let g = ""; for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2, x = Math.cos(a) * r, y = Math.sin(a) * r * 0.8; g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r * 0.42}" fill="${k % 2 ? c : shade(c, 0.85)}" stroke="${OL}" stroke-width="5"/>`; }
  g += `<ellipse cx="0" cy="0" rx="${r}" ry="${r * 0.8}" fill="${c}"/>`;
  for (let k = 0; k < 9; k++) g += `<path d="M${(rnd(k) - 0.5) * r * 1.4} ${(rnd(k + 9) - 0.5) * r} a10 10 0 1 1 10 10" stroke="${shade(c, 1.6)}" stroke-width="4" fill="none"/>`;
  return g;
};
/** a bun on top of the head; `open` 0..1 lets it fall into a long mass (the reveal) */
const bun = (c: string) => `<circle cx="0" cy="-30" r="56" fill="${c}" stroke="${OL}" stroke-width="6"/><path d="M-40 -40 q40 -30 80 0 M-30 -10 q30 -20 60 0" stroke="${shade(c, 1.6)}" stroke-width="5" fill="none"/>`;
/** a coil of very long hair lying on the floor (9 m) */
const coil = (c: string) => { let g = ""; for (let k = 0; k < 4; k++) g += `<ellipse cx="0" cy="0" rx="${220 - k * 45}" ry="${60 - k * 11}" fill="none" stroke="${OL}" stroke-width="${46 - k * 6}"/><ellipse cx="0" cy="0" rx="${220 - k * 45}" ry="${60 - k * 11}" fill="none" stroke="${k % 2 ? c : shade(c, 0.85)}" stroke-width="${36 - k * 6}"/>`; return g; };
const HC = { liso: "#6e3f24", julia: "#24161c", enzo: "#3a2418", cache: "#2e1c14", loiro: "#e8c23a" };
// ================= props from the plan =================
/** the moving truck: side view (red cargo box + orange cab), whole wheels, windscreen, bumper, MUDANÇA */
const truckSide = (spin = 0) => {
  const wheel = (x: number) => `<g transform="translate(${x} -58) rotate(${spin})">${C(0, 0, 58, "#22222c")}${C(0, 0, 30, "#c8c8d0", 5)}<path d="M-26 0 h52 M0 -26 v52" stroke="#6a6a74" stroke-width="7"/></g>`;
  return R(-330, -380, 440, 280, "#e8323a", 8, 10) + `<path d="M-330 -330 h440" stroke="#b81e2a" stroke-width="8"/>` + T(-110, -215, 64, "#fff", "MUDANÇA") + R(-320, -110, 430, 22, "#7a1a22", 5, 4)
    + `<path d="M118 -320 h120 q60 0 90 70 l22 60 v100 h-232 Z" fill="#ff8a2a" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/><path d="M150 -300 h80 q40 0 62 56 l8 24 h-150 Z" fill="#bfe9ff" stroke="${OL}" stroke-width="6"/>`
    + R(330, -140, 40, 50, "#c8c8d0", 6, 6) + R(300, -200, 30, 22, "#ffe9a8", 5, 4) + wheel(-220) + wheel(-40) + wheel(250);
};
/** three-quarter view: the box face + side in perspective */
const truck34 = () => `<path d="M-300 -360 L60 -390 L60 -110 L-300 -100 Z" fill="#e8323a" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/>` + `<path d="M60 -390 L220 -330 L220 -120 L60 -110 Z" fill="#b81e2a" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/>`
  + T(-120, -230, 58, "#fff", "MUDANÇA") + `<path d="M220 -300 L330 -270 L350 -150 L220 -120 Z" fill="#ff8a2a" stroke="${OL}" stroke-width="8"/><path d="M232 -284 L318 -260 L330 -196 L232 -200 Z" fill="#bfe9ff" stroke="${OL}" stroke-width="6"/>`
  + [[-220, -64], [-20, -70], [270, -80]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="44" ry="56" fill="#22222c" stroke="${OL}" stroke-width="6"/><ellipse cx="${x}" cy="${y}" rx="20" ry="28" fill="#c8c8d0"/>`).join("");
/** seen from below (the hook's low close): chassis, axles, 6 wheels, bumper */
const truckBelow = () => R(-360, -150, 720, 300, "#7a1a22", 8, 14) + `<path d="M-300 -60 h600 M-300 60 h600" stroke="#3a3a44" stroke-width="18"/>` + R(-30, -150, 60, 300, "#5a5a64", 6, 6)
  + [[-260, -150], [-260, 150], [-80, -150], [-80, 150], [250, -150], [250, 150]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="64" ry="34" fill="#22222c" stroke="${OL}" stroke-width="6"/>`).join("") + R(360, -130, 40, 260, "#c8c8d0", 6, 8);
/** brick wall; `k` 0 = whole, 1 = bricks flying, 2 = rubble + dust */
const wall = (k = 0) => { let g = ""; for (let i = 0; i < 30; i++) { const r = Math.floor(i / 5), c = i % 5; let x = -300 + c * 120 + (r % 2) * 60, y = -80 - r * 70, rot = 0; if (k === 1) { x += (rnd(i) - 0.3) * 420; y -= rnd(i + 3) * 300; rot = (rnd(i + 7) - 0.5) * 120; } if (k === 2) { x = -300 + rnd(i) * 600; y = -40 - rnd(i + 5) * 60 * (i % 3); rot = (rnd(i + 7) - 0.5) * 90; }
  g += `<g transform="translate(${x + 58} ${y + 33}) rotate(${rot})">${R(-58, -33, 116, 66, i % 3 ? "#c8664a" : "#b0543c", 5, 4)}<path d="M-40 -10 h30" stroke="#e8907a" stroke-width="5"/></g>`; }
  if (k) g += `<ellipse cx="0" cy="-60" rx="360" ry="120" fill="#d9cdb8" opacity="0.45"/>`; return g; };
const ceilingFan = (hang = false) => ventilador() + (hang ? `<g transform="translate(0 -40)"><path d="M0 -60 v60" stroke="${OL}" stroke-width="6"/></g>` : "");
const cocaBottle = () => `<path d="M-30 -230 h60 v40 q46 30 46 80 q-16 40 0 80 v100 q0 20 -20 20 h-112 q-20 0 -20 -20 v-100 q16 -40 0 -80 q0 -50 46 -80 Z" fill="#5a2418" stroke="${OL}" stroke-width="6"/>${R(-60, -120, 120, 64, "#e8323a", 5, 6)}${T(0, -76, 30, "#fff", "Coça-Cola")}${R(-26, -262, 52, 34, "#e8323a", 6, 4)}<path d="M-14 -210 v150" stroke="#ffffff" stroke-width="8" opacity="0.4"/>`;
const farmaciaSub = () => farmacia() + R(-220, -60, 200, 60, "#5a3418", 6, 4) + `<path d="M-200 -50 h160 M-200 -30 h160" stroke="#3a2010" stroke-width="5"/>` + T(-120, -70, 26, "#fff", "▼ SUBSOLO") + R(180, -260, 150, 70, "#ffd400", 5, 6) + T(255, -212, 30, "#e8323a", "PÃOZIN");
const wig3m = () => `<g transform="translate(0 -520)">${C(0, 0, 90, HC.loiro)}${hairBack(900, HC.loiro, 200)}</g>`;
const trofeu = () => `<path d="M-90 -320 h180 q0 150 -90 170 q-90 -20 -90 -170 Z" fill="#e8c23a" stroke="${OL}" stroke-width="7"/><path d="M-90 -290 q-70 0 -60 60 q10 40 60 40 M90 -290 q70 0 60 60 q-10 40 -60 40" stroke="${OL}" stroke-width="16" fill="none"/>` + R(-20, -150, 40, 70, "#c89a2a", 6, 4) + R(-90, -80, 180, 80, "#5a3418", 6, 8) + T(0, -26, 30, "#ffd400", "FORÇA");
const cheque = () => R(-300, -170, 600, 300, "#e8f8e8", 8, 10) + T(-60, -100, 34, "#3a6a3a", "BANCO DA CIDADE") + T(0, 0, 70, "#2a1a12", "R$ 10.000.000") + `<path d="M-250 70 h300" stroke="${OL}" stroke-width="4"/>` + T(160, 80, 26, "#2a1a12", "o Presidente");
const urso = () => `<ellipse cx="0" cy="-120" rx="110" ry="120" fill="#6a4222" stroke="${OL}" stroke-width="6"/>${C(0, -280, 80, "#6a4222")}${C(-60, -340, 28, "#6a4222")}${C(60, -340, 28, "#6a4222")}<ellipse cx="0" cy="-260" rx="34" ry="24" fill="#c89a6a"/><circle cx="-30" cy="-300" r="8" fill="${OL}"/><circle cx="30" cy="-300" r="8" fill="${OL}"/>` + R(-50, -150, 100, 70, "#f4f1ea", 5, 6) + T(0, -110, 22, "#2a1a12", "VIP 🐾");
const motoMini = () => C(-50, 0, 22, "#22222c") + C(50, 0, 22, "#22222c") + `<path d="M-50 0 L-10 -40 H40 L50 0" stroke="#e8323a" stroke-width="14" fill="none" stroke-linejoin="round"/><path d="M30 -40 l10 -30 h20" stroke="${OL}" stroke-width="7" fill="none"/>`;
const sofa = () => R(-230, -160, 460, 120, "#3d6fe0", 8, 30) + R(-250, -110, 80, 110, "#2f5ac8", 7, 20) + R(170, -110, 80, 110, "#2f5ac8", 7, 20) + R(-200, -90, 400, 70, "#5a86f0", 6, 16);
const aranha = () => `<ellipse cx="0" cy="0" rx="40" ry="30" fill="#2a2a36" stroke="${OL}" stroke-width="5"/>` + [-1, 1].map((sx) => [0, 1, 2, 3].map((k) => `<path d="M${sx * 30} ${-10 + k * 8} q${sx * 40} -30 ${sx * 70} ${10 + k * 10}" stroke="#2a2a36" stroke-width="6" fill="none"/>`).join("")).join("") + R(-50, -110, 100, 60, "#f4f1ea", 4, 6) + T(0, -68, 30, "#e8323a", "1703") + `<path d="M0 -50 v20" stroke="${OL}" stroke-width="4"/>`;
const microfone = () => R(-26, -40, 52, 220, "#2a2a36", 6, 20) + C(0, -90, 80, "#8a9ab4") + `<path d="M-60 -120 h120 M-70 -90 h140 M-60 -60 h120" stroke="#5a6474" stroke-width="6"/>`;
const shihtzuLaco = () => shihtzu();
const pelosCorpo = () => pelos(260, 300);
// ---- v2 hair: big masses (3-5 thick S-curved locks, crown volume, shine band, tapered tips) ----
const sLock = (x0: number, topW: number, len: number, amp: number, ph: number, c: string, shine = true) => {
  const N = 18, L: string[] = [], Rt: string[] = [], mid: [number, number][] = [];
  for (let k = 0; k <= N; k++) { const t = k / N, cx = x0 * (1 + 0.25 * t) + amp * Math.sin(Math.PI * 1.6 * t + ph) * Math.min(1, t * 3), cy = t * len, hw = (topW / 2) * Math.pow(1 - t, 0.75) + 1;
    mid.push([cx, cy]); L.push(`${(cx - hw).toFixed(1)} ${cy.toFixed(1)}`); Rt.unshift(`${(cx + hw).toFixed(1)} ${cy.toFixed(1)}`); }
  let g = `<path d="M${L.join(" L")} L${Rt.join(" L")} Z" fill="${c}" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>`;
  if (shine) g += `<path d="M${mid.slice(2, 10).map(([a, b]) => `${(a - topW * 0.12).toFixed(1)} ${b.toFixed(1)}`).join(" L")}" stroke="${shade(c, 1.7)}" stroke-width="${(topW * 0.16).toFixed(1)}" fill="none" stroke-linecap="round" opacity="0.75"/>`;
  return g;
};
/** behind the body: crown volume + 4 thick locks; `len` from the crown */
const hairMass = (len: number, c: string, w = 210, glow = false) => {
  const amp = Math.min(60, 18 + len * 0.04);
  let g = glow ? `<ellipse cx="0" cy="${len * 0.45}" rx="${w * 0.95}" ry="${len * 0.55}" fill="#fff3b0" opacity="0.4"/>` : "";
  g += `<ellipse cx="0" cy="${w * 0.15}" rx="${w * 0.62}" ry="${w * 0.5}" fill="${c}" stroke="${OL}" stroke-width="6"/>`;
  [-0.36, -0.12, 0.12, 0.36].forEach((f, k) => { g += sLock(f * w, w * 0.42, len * (0.94 + 0.04 * (k % 2)), amp * (k % 2 ? -1 : 1), k * 0.7, k % 2 ? shade(c, 0.85) : c); });
  return g;
};
/** in front: 2 thick locks over the shoulders */
const hairFrontMass = (len: number, c: string, w = 210) => sLock(-w * 0.43, w * 0.26, Math.min(len, 330), 14, 0.4, shade(c, 1.08)) + sLock(w * 0.43, w * 0.26, Math.min(len, 330) * 0.96, -14, 1.1, shade(c, 1.08));
/** the long rest piled on the floor in waves (local origin = where the hair touches the floor) */
const hairPool = (run: number, c: string, dir = 1) => {
  let g = ""; const layers = 3;
  for (let k = 0; k < layers; k++) { const w = run * (1 - k * 0.28), h = 46 - k * 10, y0 = -k * 26; const n = Math.max(3, Math.round(w / 70)); let d = `M${-30 * dir} ${y0 + 2}`;
    for (let j = 0; j < n; j++) { const x1 = dir * (w * (j + 0.5)) / n, x2 = dir * (w * (j + 1)) / n; d += ` Q${x1.toFixed(1)} ${(y0 - h - (j % 2) * 14).toFixed(1)} ${x2.toFixed(1)} ${y0.toFixed(1)}`; }
    d += ` L${(dir * w).toFixed(1)} 4 L${-30 * dir} 4 Z`;
    g += `<path d="${d}" fill="${k % 2 ? shade(c, 0.85) : c}" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>`;
    g += `<path d="M${dir * w * 0.15} ${y0 - h * 0.5} q${dir * w * 0.12} -12 ${dir * w * 0.3} 0" stroke="${shade(c, 1.7)}" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.7"/>`; }
  return g;
};
/** a braid as one thick continuous rope: falls `drop`, then runs `run` along the floor; tie + tuft at the end */
const braidRope = (drop: number, run: number, c: string, sign = "") => {
  const pts: [number, number][] = []; for (let k = 0; k <= 10; k++) pts.push([Math.sin(k * 0.6) * 10, (drop * k) / 10]);
  for (let k = 1; k <= Math.round(run / 60); k++) pts.push([k * 60, drop + Math.sin(k * 0.9) * 12]);
  const d = `M${pts.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(" L")}`, [ex, ey] = pts[pts.length - 1]!;
  let g = `<path d="${d}" stroke="${OL}" stroke-width="58" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="46" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${d}" stroke="${shade(c, 0.7)}" stroke-width="46" fill="none" stroke-dasharray="6 22" /><path d="${d}" stroke="${shade(c, 1.6)}" stroke-width="10" fill="none" stroke-dasharray="14 14" opacity="0.6"/>`;
  const ang = run ? 0 : 90;
  g += `<g transform="translate(${ex} ${ey}) rotate(${ang - 90})">${R(-30, -14, 28, 28, "#e8323a", 5, 4)}${sLock(0, 50, 80, 8, 0, c, false).replace("<path", '<path transform="rotate(-90) translate(0 2)"')}</g>`;
  if (sign) g += `<g transform="translate(${ex - 30} ${ey - 170})"><path d="M30 0 v150" stroke="${OL}" stroke-width="8"/>${R(-80, -60, 220, 70, "#ffd400", 6, 8)}${T(30, -14, 30, "#e8323a", sign)}</g>`;
  return g;
};
/** Kevin's last 4 hairs (on top of a bald head) */
const kevinHairs = () => [[-18, -6], [-4, -12], [10, -10], [24, -2]].map(([x, b]) => `<path d="M${x} 0 q${b} -30 ${b * 0.4 + x * 0.2} -52" stroke="${OL}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${x} 0 q${b} -30 ${b * 0.4 + x * 0.2} -52" stroke="#5a3418" stroke-width="3" fill="none" stroke-linecap="round"/>`).join("");
/** a patch of body hair: short curls inside a w×h box */
const furPatch = (w: number, h: number, n = 26) => { let g = ""; for (let k = 0; k < n; k++) { const x = (rnd(k * 3) - 0.5) * w, y = (rnd(k * 5 + 1) - 0.5) * h; g += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} q5 -8 0 -14 q-5 -6 2 -12" stroke="#3a2214" stroke-width="3.5" fill="none" stroke-linecap="round"/>`; } return g; };
const sashMedals = () => `<path d="M-60 -60 L60 70" stroke="#e8323a" stroke-width="26"/><path d="M-60 -60 L60 70" stroke="#ffd400" stroke-width="6"/>` + [[-30, 40], [-8, 52]].map(([x, y]) => `<path d="M${x} ${y - 20} v14" stroke="#3d6fe0" stroke-width="10"/>${C(x, y, 11, "#e8c23a", 4)}`).join("");
const headset = () => `<path d="M-62 0 q0 -90 62 -90 q62 0 62 90" stroke="${OL}" stroke-width="12" fill="none"/>${R(-74, -14, 24, 40, "#2a2a36", 4, 8)}${R(50, -14, 24, 40, "#2a2a36", 4, 8)}<path d="M62 20 q10 40 -40 56" stroke="${OL}" stroke-width="6" fill="none"/>${C(-24, 76, 10, "#2a2a36", 4)}`;
/** fluffy shih-tzu, side view, bow on the head */
const shihtzuSide = () => {
  let g = `<path d="M110 -80 q60 -50 40 -110 q-10 40 -50 50" fill="#f3e2c4" stroke="${OL}" stroke-width="6"/>`;
  g += `<ellipse cx="0" cy="-70" rx="120" ry="64" fill="#f6ead6" stroke="${OL}" stroke-width="6"/>`;
  for (let k = 0; k < 7; k++) g += `<path d="M${-100 + k * 32} -20 q8 22 16 0" fill="#f6ead6" stroke="${OL}" stroke-width="5"/>`;
  g += [-70, -30, 40, 80].map((x) => R(x - 12, -30, 24, 32, "#e9d8b8", 5, 8)).join("");
  g += `<circle cx="-120" cy="-130" r="64" fill="#f6ead6" stroke="${OL}" stroke-width="6"/><ellipse cx="-160" cy="-110" rx="34" ry="26" fill="#fff8ee" stroke="${OL}" stroke-width="5"/>`;
  g += `<path d="M-90 -170 q40 20 30 100 q-30 10 -40 -20 Z" fill="#c89a6a" stroke="${OL}" stroke-width="6"/>`;
  g += `<circle cx="-140" cy="-145" r="9" fill="${OL}"/><circle cx="-137" cy="-148" r="3" fill="#fff"/><ellipse cx="-186" cy="-118" rx="11" ry="8" fill="${OL}"/><path d="M-178 -100 q-10 10 -22 2" stroke="${OL}" stroke-width="4" fill="none"/>`;
  g += `<g transform="translate(-120 -198)"><path d="M0 0 l-34 -20 v40 Z M0 0 l34 -20 v40 Z" fill="#ff5fa2" stroke="${OL}" stroke-width="5"/>${C(0, 0, 10, "#ff2f86", 4)}</g>`;
  return g;
};
export const ASSETS = { hairMass, hairFrontMass, hairPool, braidRope, kevinHairs, furPatch, sashMedals, headset, shihtzuSide, hairBack, hairFront, braid, curls, bun, coil, HC, truckSide, truck34, truckBelow, wall, ceilingFan, cocaBottle, farmaciaSub, wig3m, trofeu, cheque, urso, motoMini, sofa, aranha, microfone, shihtzuLaco, pelosCorpo, pernaPeluda, frasco, travesseiro: tresFios, predio };
export const objects = {
  tranca: () => wrap(tranca(900)), trancaLonga: () => wrap(enzoTranca()), cascata: () => wrap(cascata(700)), cascataJulia: () => wrap(cascata(760, "#24161c")), cascataEnzo: () => wrap(cascata(700, "#3a2418")),
  peruca: () => held(peruca()), perucaPres: () => wrap(peruca()), tresFios: () => wrap(tresFios()), pelos: () => wrap(pelos(200, 180)), pernaPeluda: () => wrap(pernaPeluda()), bigode: () => wrap(bigode()),
  caminhao: () => wrap(caminhao()), truckP: () => wrap(truckSide()), parede: () => wrap(parede()), paredeQuebrada: () => wrap(parede(1)), garrafa: () => held(garrafa()), ventilador: () => wrap(ventilador()), frasco: () => held(frasco()),
  farmacia: () => wrap(farmacia()), cela: () => wrap(cela()), regua: () => wrap(regua()), cartaz: (_i: string, _l: number, l: string) => wrap(cartaz(l)), cadeira: () => wrap(cadeira()), premio: () => wrap(premio()),
  shihtzu: () => wrap(shihtzu()), predio: () => wrap(predio()), onomaF: (_i: string, _l: number, l: string) => wrap(onoma(l)), ringue: () => wrap(ringue()),
};
/** the arena: a big gym with stands, banners and a ring floor */
function arena() {
  let g = `<rect x="-600" y="0" width="2280" height="1300" fill="#4a3a6a"/>`;
  for (let r = 0; r < 7; r++) for (let x = -560 + (r % 2) * 18, i = 0; x < 1660; x += 38, i++) {
    const k = r * 131 + i, y = 760 + r * 50, sh = ["#e8323a", "#3d6fe0", "#ffd400", "#3fa36a", "#f4f1ea"][Math.floor(rnd(k) * 5)], sk = ["#f0c3a0", "#c98a62", "#8a5a3c"][Math.floor(rnd(k + 3) * 3)];
    const hr = rnd(k + 7), hair = hr > 0.6 ? `<path d="M${x - 11} ${y} q-6 30 -2 44 M${x + 11} ${y} q6 30 2 44" stroke="#2a1a12" stroke-width="7"/>` : "";
    g += `<path d="M${x - 16} ${y + 34} q16 -22 32 0 Z" fill="${sh}" stroke="${OL}" stroke-width="2.5"/>${hair}<circle cx="${x}" cy="${y + 6}" r="11" fill="${sk}" stroke="${OL}" stroke-width="2.5"/>`;
  }
  g += R(-600, 1100, 2280, 40, "#2a2a36", 0) + `<rect x="-600" y="1140" width="2280" height="900" fill="#c8864a"/>` + `<path d="M-600 1400 H1680 M-600 1700 H1680" stroke="#a86a3a" stroke-width="6"/>`;
  g += R(140, 320, 800, 160, "#ffd400", 8, 14) + T(540, 425, 70, "#e8323a", "CAMPEONATO DE FORÇA");
  g += [0, 1, 2, 3].map((k) => `<path d="M${-200 + k * 520} 0 l-60 300 h120 Z" fill="#fff8d0" opacity="0.18"/>`).join("");
  return g;
}
export const sets = {
  arena: { floor: 1600, build: () => ({ background: "#4a3a6a", layers: [{ id: "ar", z: -4, parallax: 1, art: arena() }] }) },
};
export const grades = { sol: { color: "#ffd890", blend: "multiply" } };
const L = (o: Record<string, unknown>) => ({ limbs: "normal", shoes: "sneakers", ...o });
export const cast = {
  kevin: { id: "kevin", role: "Kevin, 17 — thin, early bald (deep 'entradas', a few hairs), baggy tee, flip-flops",
    look: L({ name: "Kevin", build: "teen", tall: 1.12, limbs: "thin", skin: "#e8b28a", hair: "sprout", hairColor: "#5a3418", top: "tee", topColor: "#ff8a2a", bottom: "bermuda", bottomColor: "#3c5a86", shoes: "flipflops", shoeColor: "#3d6fe0" }), detail: {}, prop: "phone" },
  kevinU: { id: "kevinU", role: "Kevin shirtless at the championship ('ursão'): hairy chest, belly, arms and legs, bermuda, flip-flops",
    look: L({ name: "KevinU", build: "teen", tall: 1.12, limbs: "thin", skin: "#e8b28a", hair: "sprout", limbFur: true, hairColor: "#5a3418", top: "tank", topColor: "#e8b28a", top2: "#e8b28a", bottom: "bermuda", bottomColor: "#3fa36a", shoes: "flipflops", shoeColor: "#3d6fe0" }), detail: { pattern: "polka", stripe: "#4a2c18" }, prop: "phone" },
  paiK: { id: "paiK", role: "Kevin's dad — almost bald, moustache, dress shirt",
    look: L({ name: "PaiK", build: "man", heavy: 0.9, skin: "#e2a982", hair: "receding", hairColor: "#4a3a30", moustache: true, top: "shirt", topColor: "#dfe9f6", bottom: "pants", bottomColor: "#3a3f4a", shoes: "dress", shoeColor: "#3a2010" }), detail: { pattern: "pinstripes", stripe: "#9ab4d6", stripeWidth: 0.04 }, prop: "phone" },
  maeK: { id: "maeK", role: "Kevin's mum — short hair, apron", look: L({ name: "MaeK", build: "woman", tall: 0.86, heavy: 0.3, female: true, skin: "#c98a62", hair: "bob", hairColor: "#2e1c14", top: "blouse", topColor: "#e8665a", bottom: "skirt", bottomColor: "#3c5a86", shoeColor: "#e8665a", earrings: true }), detail: { apron: "#f4f1ea" }, prop: "phone" },
  enzo: { id: "enzo", role: "Enzo — strong bully, 4 m braid (7 m later), bully grin", look: L({ name: "Enzo", build: "teen", tall: 1.08, heavy: 0.55, limbs: "thick", skin: "#f0c3a0", hair: "slick", hairColor: "#3a2418", jaw: "square", top: "jersey", topColor: "#e8323a", top2: "#f4f1ea", bottom: "shorts", bottomColor: "#2a2a36", shoeColor: "#e8323a" }), detail: {}, hair: { type: "tranca", length: "chao", color: "#3a2418", overShoulder: true }, prop: "phone" },
  juliaC: { id: "juliaC", role: "Júlia (school) — tight bun that hides floor-length hair, lilac uniform", look: L({ name: "JuliaC", limbs: "thin", build: "teen", female: true, skin: "#8a5a3c", hair: "bun", hairColor: "#24161c", top: "tee", topColor: "#b89aff", bottom: "skirt", bottomColor: "#2f3448", shoeColor: "#f4f1ea", earrings: true }), detail: {}, prop: "phone" },
  juliaB: { id: "juliaB", role: "Júlia (school) — base for the hair component (bun released), lilac uniform", look: L({ name: "JuliaB", limbs: "thin", build: "teen", female: true, skin: "#8a5a3c", hair: "slick", hairColor: "#24161c", top: "tee", topColor: "#b89aff", bottom: "skirt", bottomColor: "#2f3448", shoeColor: "#f4f1ea", earrings: true }), detail: {}, prop: "phone" },
  juliaS: { id: "juliaS", role: "Júlia (school) — bun released: long hair, lilac uniform", look: L({ name: "JuliaS", limbs: "thin", build: "teen", female: true, skin: "#8a5a3c", hair: "floorLocks", hairColor: "#24161c", top: "tee", topColor: "#b89aff", bottom: "skirt", bottomColor: "#2f3448", shoeColor: "#f4f1ea", earrings: true }), detail: {}, prop: "phone" },
  barbeiro: { id: "barbeiro", role: "Clandestine barber — completely bald, white coat (jaleco), hairy 'Amazon' leg", look: L({ name: "Barbeiro", build: "elder", posture: "slouch", wrinkles: true, skin: "#f0c3a0", hair: "bald", hairColor: "#8b8780", glasses: true, nose: "long", top: "jacket", topColor: "#f7f5ef", top2: "#c8d6e0", bottom: "pants", bottomColor: "#5a5a6a", shoes: "dress", shoeColor: "#5a3418" }), detail: {}, prop: "phone" },
  presidente: { id: "presidente", role: "The president — suit, sash, blond wig (bald under, Kevin's dad)", look: L({ name: "Presidente", build: "man", tall: 1.14, heavy: 0.3, skin: "#e2a982", hair: "sidePart", hairColor: "#e8c23a", top: "blazer", topColor: "#1f2f54", top2: "#f4f1ea", bottom: "pants", bottomColor: "#1f2f54", shoes: "dress", shoeColor: "#1a1a1a", tie: "#e8323a" }), detail: {}, prop: "phone" },
  presCareca: { id: "presCareca", role: "The president without the wig — bald, fake moustache", look: L({ name: "PresCareca", build: "man", tall: 1.14, heavy: 0.3, skin: "#e2a982", hair: "bald", hairColor: "#3e2414", top: "blazer", topColor: "#1f2f54", top2: "#f4f1ea", bottom: "pants", bottomColor: "#1f2f54", shoes: "dress", shoeColor: "#1a1a1a", tie: "#e8323a" }), detail: {}, prop: "phone" },
  locutor: { id: "locutor", role: "Championship announcer — radio voice, huge microphone, yellow blazer", look: L({ name: "Locutor", build: "man", skin: "#c98a62", hair: "slick", hairColor: "#1d1a22", moustache: true, top: "blazer", topColor: "#ffd400", top2: "#2a2a36", bottom: "pants", bottomColor: "#2a2a36", shoes: "dress", shoeColor: "#1a1a1a" }), detail: {}, prop: "phone" },
  cabeluda: { id: "cabeluda", role: "Protagonist of the hook: floor-length hair, lifts the truck with one hand", look: L({ name: "Cabeluda", build: "woman", female: true, skin: "#e8b28a", hair: "slick", hairColor: "#6e3f24", top: "tank", topColor: "#3fa89b", top2: "#3fa89b", bottom: "pants", bottomColor: "#2f3448", shoeColor: "#f4f1ea" }), detail: {}, hair: { type: "liso", length: "chao", color: "#6e3f24", full: false, tuck: true }, prop: "phone" },
  cacheada: { id: "cacheada", role: "A curly-haired kid", look: L({ name: "Cacheada", build: "kid", female: true, skin: "#8a5a3c", hair: "afro", hairColor: "#2e1c14", top: "tee", topColor: "#ffd02a", bottom: "shorts", bottomColor: "#3c5a86", shoeColor: "#ff8ac8" }), detail: {}, prop: "phone" },
  calvo: { id: "calvo", role: "A weak bald man", look: L({ name: "Calvo", build: "man", skin: "#f0c3a0", hair: "bald", hairColor: "#3e2414", top: "polo", topColor: "#b8c7d9", top2: "#f4f1ea", bottom: "pants", bottomColor: "#5a5a6a", shoeColor: "#2a2a36" }), detail: {}, prop: "phone" },
};
