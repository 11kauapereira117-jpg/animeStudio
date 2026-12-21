/**
 * EP06 "A Senha": episode-local objects, sets and grades (the engine stays frozen).
 * Palette: teal-petrol and black, a vignette, ONE warm light (the lamp). Smooth dark floor.
 */
const INK = "#0b1114";
const TX = (x: number, y: number, size: number, fill: string, text: string, w = 900, font = "Inter, DejaVu Sans, sans-serif") =>
  `<text x="${x}" y="${y}" font-family="${font}" font-weight="${w}" font-size="${size}" text-anchor="middle" fill="${fill}">${text}</text>`;
const st = (fill: string, w = 5) => `fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
function clock(label: string) {
  const [a, b] = (label || "23:59").split("|");
  const face = (t: string, x: number, red: boolean) => {
    const [h, m] = t.replace("!", "").split(":").map(Number) as [number, number];
    const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
    let g = `<circle cx="${x}" cy="-170" r="160" ${st(red ? "#6a2024" : "#d8e4e2", 10)}/><circle cx="${x}" cy="-170" r="138" fill="none" stroke="${red ? "#c8323a" : "#5a7a7a"}" stroke-width="6"/>`;
    for (let i = 0; i < 12; i++) { const r = (i * 30 * Math.PI) / 180; g += `<line x1="${x + 118 * Math.sin(r)}" y1="${-170 - 118 * Math.cos(r)}" x2="${x + 132 * Math.sin(r)}" y2="${-170 - 132 * Math.cos(r)}" stroke="${INK}" stroke-width="${i % 3 ? 5 : 10}"/>`; }
    g += `<line x1="${x}" y1="-170" x2="${x}" y2="-250" stroke="${INK}" stroke-width="14" stroke-linecap="round" transform="rotate(${ha} ${x} -170)"/>`;
    g += `<line x1="${x}" y1="-170" x2="${x}" y2="-290" stroke="${red ? "#c8323a" : INK}" stroke-width="8" stroke-linecap="round" transform="rotate(${ma} ${x} -170)"/><circle cx="${x}" cy="-170" r="12" fill="${INK}"/>`;
    g += `<rect x="${x - 80}" y="-74" width="160" height="58" rx="10" fill="#1a1020"/>` + TX(x, -30, 46, red ? "#ff4a4a" : "#7dff9a", t);
    return g;
  };
  return b ? face(a!, -175, true) + face(b, 175, false) + TX(0, -360, 60, "#ff4a4a", "→") : face(a!, 0, label.endsWith("!"));
}

/** The front door, flat. label: "" | "pes" (two feet shadows in the light gap) | "aberta" (ajar, a shadow coming in). */
function door(label: string) {
  let d = `<rect x="-230" y="-760" width="460" height="760" ${st("#16262a", 8)}/><rect x="-200" y="-730" width="400" height="712" ${st("#1f3438", 5)}/>`;
  d += `<rect x="-170" y="-690" width="340" height="280" rx="6" fill="none" stroke="#0e1a1d" stroke-width="8"/><rect x="-170" y="-370" width="340" height="300" rx="6" fill="none" stroke="#0e1a1d" stroke-width="8"/>`;
  d += `<rect x="-196" y="-20" width="392" height="18" fill="#ffd28a" opacity="0.85"/>`; // light under the door
  if (label === "pes") d += `<rect x="-120" y="-20" width="80" height="18" fill="#050808"/><rect x="30" y="-20" width="80" height="18" fill="#050808"/>`;
  d += `<circle cx="150" cy="-380" r="20" ${st("#9a8a5a", 4)}/><rect x="140" y="-340" width="20" height="40" rx="4" fill="#0e1a1d"/>`;
  d += `<rect x="-20" y="-600" width="40" height="14" rx="4" fill="#9a8a5a"/>`; // peephole
  if (label === "aberta") d = `<rect x="-230" y="-760" width="460" height="760" fill="#05090a"/><path d="M-200 -730 L60 -700 L60 -30 L-200 0 Z" fill="#ffd28a" opacity="0.25"/><path d="M-60 0 L-40 -560 Q-10 -640 20 -560 L40 0 Z" fill="#020404"/><path d="M60 -700 L200 -730 L200 -18 L60 -30 Z" ${st("#1f3438", 5)}/>`;
  return d;
}
/** The residents' board: photo, name, password; one blank photo. */
function board() {
  let b = `<rect x="-330" y="-520" width="660" height="520" rx="10" ${st("#2a2418", 8)}/><rect x="-306" y="-496" width="612" height="472" fill="#3a3326"/>`;
  b += TX(0, -450, 34, "#d8cfa8", "MORADORES · SENHA DA SEMANA", 800);
  const names = ["LUCAS", "MÃE", "SR. ITO", "D. NEIDE", "", "BIA"];
  names.forEach((n, i) => {
    const x = -220 + (i % 3) * 220, y = -400 + Math.floor(i / 3) * 190;
    b += `<rect x="${x - 70}" y="${y}" width="140" height="110" ${st(n ? "#c9c2b0" : "#f4f2ea", 3)}/>`;
    if (n) b += `<circle cx="${x}" cy="${y + 42}" r="24" fill="#5a6a6a"/><path d="M${x - 44} ${y + 110} q44 -60 88 0 Z" fill="#5a6a6a"/>`;
    b += TX(x, y + 140, 22, "#e8e2c8", n || "???", 800) + TX(x, y + 168, 18, "#9a8a6a", n ? "••••••" : "", 700);
  });
  b += `<circle cx="-300" cy="-500" r="10" fill="#8a2a2a"/><circle cx="300" cy="-500" r="10" fill="#8a2a2a"/>`;
  return b;
}
const frame = () => `<rect x="-90" y="-130" width="180" height="130" rx="6" ${st("#6a4a2a", 6)}/><rect x="-72" y="-112" width="144" height="94" fill="#2a3a3a"/>` +
  `<g transform="translate(0 -40) scale(0.9)"><path d="M-60 0 Q-70 -50 -20 -58 Q30 -66 60 -36 Q72 -6 40 4 Q-10 12 -50 6 Z" ${st("#c0864a", 3)}/><circle cx="-16" cy="-24" r="8" fill="#fff"/><circle cx="14" cy="-26" r="8" fill="#fff"/><circle cx="-14" cy="-23" r="4" fill="${INK}"/><circle cx="16" cy="-25" r="4" fill="${INK}"/></g>`;
const mirror = () => `<ellipse cx="0" cy="-260" rx="170" ry="250" ${st("#3a4a48", 10)}/><ellipse cx="0" cy="-260" rx="148" ry="228" fill="#1c3236"/><path d="M-90 -400 L-30 -460 M-110 -340 L-20 -430" stroke="#5a8a8a" stroke-width="8" opacity="0.5"/>` +
  TX(0, -250, 64, "#b8202a", "SENHA", 900, "Comic Sans MS, DejaVu Sans, sans-serif") + `<path d="M-110 -220 q110 30 220 0" stroke="#b8202a" stroke-width="8" fill="none"/>` + TX(0, -150, 38, "#b8202a", "só nós dois", 800);
const key = () => `<circle cx="-60" cy="-20" r="30" ${st("#c9a54a", 5)}/><circle cx="-60" cy="-20" r="11" fill="#1a2426"/><rect x="-32" y="-28" width="110" height="16" ${st("#c9a54a", 4)}/><path d="M50 -12 v18 h10 v-10 h10 v12 h10 v-20" ${st("#c9a54a", 4)}/><rect x="-140" y="-34" width="60" height="28" rx="8" ${st("#8a2a3a", 3)}/>` + TX(-110, -14, 16, "#f0e0c0", "MÃE", 900);
const table = () => `<rect x="-200" y="-260" width="400" height="30" rx="6" ${st("#3a2a1c", 5)}/><rect x="-170" y="-230" width="22" height="230" fill="#2a1e14"/><rect x="148" y="-230" width="22" height="230" fill="#2a1e14"/>`;
const chair = () => `<rect x="-90" y="-520" width="180" height="40" rx="8" ${st("#2a3a3c", 5)}/><rect x="-80" y="-480" width="20" height="230" fill="#1e2c2e"/><rect x="60" y="-480" width="20" height="230" fill="#1e2c2e"/><rect x="-110" y="-270" width="220" height="40" rx="8" ${st("#2a3a3c", 5)}/><rect x="-100" y="-230" width="18" height="230" fill="#1e2c2e"/><rect x="82" y="-230" width="18" height="230" fill="#1e2c2e"/>`;
const lamp = () => `<defs><radialGradient id="lw6" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffb860" stop-opacity="0.55"/><stop offset="1" stop-color="#ffb860" stop-opacity="0"/></radialGradient></defs><ellipse cx="0" cy="-330" rx="520" ry="480" fill="url(#lw6)"/>` +
  `<rect x="-14" y="-300" width="28" height="300" fill="#2a2418"/><path d="M-110 -300 L-70 -440 H70 L110 -300 Z" ${st("#e8b070", 5)}/><ellipse cx="0" cy="0" rx="90" ry="16" fill="#2a2418"/>`;
const glow = () => `<defs><radialGradient id="gw6" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffb860" stop-opacity="0.45"/><stop offset="1" stop-color="#ffb860" stop-opacity="0"/></radialGradient></defs><ellipse cx="0" cy="-500" rx="700" ry="700" fill="url(#gw6)"/>`;
/** Lucas's forearm with MÃE written in pen. label "MÃ" while writing; "pen" adds the pen; "tear" adds a teardrop. */
function arm(label: string) {
  const txt = label.startsWith("MÃ") ? label.split("|")[0]! : "MÃE";
  let a = `<path d="M-420 -60 Q-100 -150 300 -120 Q420 -110 440 -40 Q420 30 300 30 Q-100 40 -420 60 Z" ${st("#a8744e", 7)}/><path d="M300 -120 Q380 -200 460 -150 Q500 -100 440 -40" ${st("#a8744e", 6)}/>`;
  a += `<g transform="rotate(-4)">${TX(-20, -15, 110, "#1a2a5a", txt, 900, "Comic Sans MS, DejaVu Sans, sans-serif")}</g>`;
  if (label.includes("pen")) a += `<g transform="translate(${-20 + txt.length * 50} -60) rotate(35)"><rect x="-12" y="-220" width="24" height="200" ${st("#2a4a8a", 4)}/><path d="M-12 -20 L0 10 L12 -20 Z" ${st("#d8d0b0", 3)}/></g>`;
  if (label.includes("tear")) a += `<path d="M120 -110 q-16 26 0 36 q16 -10 0 -36 Z" fill="#bfe6ff" stroke="${INK}" stroke-width="3"/>`;
  return a;
}
const knob = (label: string) => `<rect x="-400" y="-600" width="800" height="700" fill="#1f3438"/><circle cx="0" cy="-260" r="90" ${st("#9a8a5a", 7)}/><circle cx="-26" cy="-286" r="20" fill="#d8c88a" opacity="0.7"/>` +
  (label === "mao" ? `<path d="M-60 -170 Q-140 -100 -200 40 L-60 80 Q0 -40 60 -150 Q40 -220 -20 -220 Z" ${st("#a8744e", 6)}/><path d="M60 -150 Q110 -200 90 -250 M30 -180 Q90 -240 60 -290 M0 -200 Q40 -280 10 -320" stroke="${INK}" stroke-width="6" fill="none"/>` : "");
const coldHand = () => `<path d="M-300 120 Q-120 -10 40 -40 Q140 -60 200 -20 Q230 10 180 30 Q100 50 40 60 Q-120 150 -300 220 Z" ${st("#8aa8c8", 6)}/><path d="M60 -40 Q160 -110 220 -80 M40 -30 Q150 -140 200 -120" stroke="${INK}" stroke-width="5" fill="none"/><path d="M-200 150 q40 -20 80 -16" stroke="#cfe6ff" stroke-width="5" fill="none" opacity="0.7"/>`;
const siren = () => `<defs><radialGradient id="sr6" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ff1a1a" stop-opacity="0.8"/><stop offset="1" stop-color="#ff1a1a" stop-opacity="0"/></radialGradient></defs>` +
  `<rect x="-120" y="-1400" width="240" height="1400" ${st("#16262a", 8)}/><path d="M-150 -1400 L0 -1650 L150 -1400 Z" ${st("#0e1a1d", 8)}/><rect x="-70" y="-1520" width="140" height="90" rx="20" ${st("#8a1a1a", 6)}/><ellipse cx="0" cy="-1475" rx="520" ry="380" fill="url(#sr6)"/>` +
  `<path d="M-50 -1500 l-60 -40 M50 -1500 l60 -40 M0 -1530 v-60" stroke="#ff6a6a" stroke-width="10" stroke-linecap="round"/>`;
const poster = () => `<rect x="-150" y="-220" width="300" height="220" rx="8" ${st("#d8cfb0", 5)}/><path d="M0 -180 c-40 -8 -56 32 -32 64 c16 20 24 28 32 32 c8 -4 16 -12 32 -32 c24 -32 8 -72 -32 -64 Z" ${st("#a8202a", 3)}/>` + TX(0, -52, 24, "#8a1a1a", "MORANGO CRAVEJADO") + TX(0, -16, 32, INK, "R$ 6,70");
const vignette = () => `<defs><radialGradient id="vg7" cx="0.5" cy="0.5" r="0.62"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.9"/></radialGradient></defs><rect x="-1400" y="-2400" width="2800" height="2600" fill="url(#vg7)"/>`;
const redEyes = () => `<ellipse cx="-34" cy="0" rx="12" ry="6" fill="#ff2020"/><ellipse cx="34" cy="0" rx="12" ry="6" fill="#ff2020"/><ellipse cx="-34" cy="0" rx="28" ry="16" fill="#ff2020" opacity="0.3"/><ellipse cx="34" cy="0" rx="28" ry="16" fill="#ff2020" opacity="0.3"/>`;
const feetShadow = () => `<path d="M-160 0 L-60 0 L-40 -260 L-140 -260 Z M40 0 L140 0 L160 -260 L60 -260 Z" fill="#020404" opacity="0.85"/>`;

const wrap = (art: string) => ({ art });
export const objects = {
  relogio: (_i: string, _l: number, label: string) => wrap(clock(label)),
  porta: (_i: string, _l: number, label: string) => wrap(door(label)),
  quadro: () => wrap(board()),
  retrato: () => wrap(frame()),
  espelho: () => wrap(mirror()),
  chave: () => wrap(key()),
  mesinha: () => wrap(table()),
  cadeira: () => wrap(chair()),
  abajur: () => wrap(lamp()),
  luzQuente: () => wrap(glow()),
  braco: (_i: string, _l: number, label: string) => wrap(arm(label)),
  macaneta: (_i: string, _l: number, label: string) => wrap(knob(label)),
  maoGelada: () => wrap(coldHand()),
  sirene: () => wrap(siren()),
  cartaz: () => wrap(poster()),
  vinheta: () => wrap(vignette()),
  olhosVermelhos: () => wrap(redEyes()),
  sombraPes: () => wrap(feetShadow()),
};

// ---- sets: the living room (dark teal, smooth dark floor) and the hallway to the door in one-point perspective
function sala() {
  const wall = `<defs><linearGradient id="wl7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071416"/><stop offset="1" stop-color="#123036"/></linearGradient></defs><rect x="-900" y="-1200" width="3600" height="2450" fill="url(#wl7)"/>` +
    `<rect x="-900" y="1040" width="3600" height="210" fill="#0d2226"/><rect x="-900" y="1030" width="3600" height="14" fill="#1c3a3e"/>`;
  const floor = `<defs><linearGradient id="fl7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1a1c"/><stop offset="1" stop-color="#040a0b"/></linearGradient></defs><rect x="-900" y="1250" width="3600" height="900" fill="url(#fl7)"/><rect x="-900" y="1250" width="3600" height="6" fill="#1c3236"/>`;
  return { background: "#040a0b", layers: [{ id: "wall", z: -4, parallax: 0.85, art: wall }, { id: "floor", z: -2, parallax: 1, art: floor }] };
}
function corredor() {
  const vx = 540, vy = 900;
  let a = `<rect x="-900" y="-1200" width="3600" height="3600" fill="#081416"/>`;
  a += `<path d="M-900 -1200 L${vx - 300} ${vy - 700} L${vx - 300} ${vy + 560} L-900 3000 Z" fill="#0f2428"/><path d="M1980 -1200 L${vx + 300} ${vy - 700} L${vx + 300} ${vy + 560} L1980 3000 Z" fill="#0b1e22"/>`;
  a += `<path d="M-900 3000 L${vx - 300} ${vy + 560} L${vx + 300} ${vy + 560} L1980 3000 Z" fill="#05090a"/>`;
  a += `<path d="M-900 -1200 L${vx - 300} ${vy - 700} L${vx + 300} ${vy - 700} L1980 -1200 Z" fill="#050c0d"/>`;
  for (let k = 1; k < 6; k++) { const t = k / 6; a += `<line x1="${-900 + (vx - 300 + 900) * t}" y1="${3000 + (vy + 560 - 3000) * t}" x2="${1980 + (vx + 300 - 1980) * t}" y2="${3000 + (vy + 560 - 3000) * t}" stroke="#0c1618" stroke-width="${10 * (1 - t) + 2}"/>`; }
  a += `<path d="M${vx - 290} ${vy + 548} L${vx + 290} ${vy + 548} L1980 3000 L-900 3000 Z" fill="#ffd28a" opacity="0.05"/>`;
  return { background: "#05090a", layers: [{ id: "hall", z: -5, parallax: 0.6, art: a }] };
}
function torreNoite() {
  let s = `<rect x="-900" y="-1200" width="3600" height="2500" fill="#061014"/>`;
  for (let i = 0; i < 30; i++) s += `<circle cx="${(Math.sin(i * 12.9) * 0.5 + 0.5) * 3100 - 700}" cy="${(Math.cos(i * 7.7) * 0.5 + 0.5) * 1000 - 600}" r="2.5" fill="#9ab8c0" opacity="0.6"/>`;
  for (let x = -700; x < 2400; x += 240) { const h = 260 + ((x * 37) % 200); s += `<rect x="${x}" y="${1300 - h}" width="220" height="${h}" fill="#0a1a1e"/>`; for (let wy = 1320 - h; wy < 1270; wy += 70) s += `<rect x="${x + 50}" y="${wy}" width="34" height="30" fill="#ffd28a" opacity="${(x + wy) % 4 ? 0.06 : 0.5}"/>`; }
  s += `<rect x="-900" y="1300" width="3600" height="800" fill="#05090a"/>`;
  return { background: "#05090a", layers: [{ id: "city", z: -5, parallax: 0.4, art: s }] };
}
export const sets = {
  salaEscura: { floor: 1600, build: () => sala() },
  corredor: { floor: 1600, build: () => corredor() },
  torreNoite: { floor: 1600, build: () => torreNoite() },
};
export const grades = {
  petroleo: { color: "#1a4a54", blend: "multiply" },
  sirene: { color: "#ff2a2a", blend: "multiply" },
  frio: { color: "#6aa8ff", blend: "multiply" },
};
