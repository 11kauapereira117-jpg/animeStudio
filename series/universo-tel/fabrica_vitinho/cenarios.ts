/** Fábrica Vitinho: reusable backgrounds (flat, saturated, thick outline), each a full 1080×1920 frame. */
import { OL, stroke as s, TX } from "./chars";

const rect = (x: number, y: number, w: number, h: number, fill: string, sw = 7, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${s(fill, sw)}/>`;
const sky = (a: string, b: string) => `<defs><linearGradient id="sky${a.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#sky${a.slice(1)})"/>`;
const stars = () => Array.from({ length: 28 }, (_, i) => `<path d="M${(i * 397) % 1040 + 20} ${(i * 173) % 700 + 40} l5 12 12 5 -12 5 -5 12 -5 -12 -12 -5 12 -5 Z" fill="#fff6c0"/>`).join("");
export const moon = (x: number, y: number, r = 90) => `<circle cx="${x}" cy="${y}" r="${r}" ${s("#fff4c0")}/><circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="${r * 0.15}" fill="#e8dca0"/><circle cx="${x + r * 0.3}" cy="${y + r * 0.3}" r="${r * 0.1}" fill="#e8dca0"/>`;

export function oficina(o: { night?: boolean; cold?: boolean; cobweb?: boolean; bench?: boolean } = {}) {
  const wall = o.cold ? "#6a7a8a" : o.night ? "#5a3a5a" : "#f0a860", plank = o.cold ? "#5a6a7a" : o.night ? "#4a2a4a" : "#e09048";
  let g = `<rect width="1080" height="1920" fill="${wall}"/>`;
  for (let x = 0; x < 1080; x += 120) g += `<rect x="${x}" y="0" width="12" height="1420" fill="${plank}"/>`;
  // pegboard with tools
  g += rect(120, 260, 840, 420, o.cold ? "#8a9aaa" : "#ffd08a", 7, 16);
  for (let x = 150; x < 940; x += 40) for (let y = 290; y < 660; y += 40) g += `<circle cx="${x}" cy="${y}" r="5" fill="${OL}" opacity="0.25"/>`;
  g += `<g>${rect(180, 320, 30, 200, "#c86a2a", 6, 8)}${rect(160, 300, 70, 40, "#9aa8b8", 6, 6)}</g>`; // hammer
  g += `<path d="M300 320 L470 300 L470 340 L300 380 Z" ${s("#c9ced8", 6)}/>${rect(250, 310, 60, 60, "#c86a2a", 6, 14)}`; // saw
  g += `<path d="M560 320 v220 M600 320 v180 M640 320 v240" stroke="${OL}" stroke-width="16" stroke-linecap="round"/><path d="M560 320 v220 M600 320 v180 M640 320 v240" stroke="#ffd400" stroke-width="7" stroke-linecap="round"/>`;
  g += `<circle cx="800" cy="420" r="70" ${s("#e84a4a", 7)}/><circle cx="800" cy="420" r="24" ${s("#ffffff", 5)}/>`; // tape
  // floor + sawdust
  g += `<rect x="0" y="1420" width="1080" height="500" ${s(o.cold ? "#4a5a6a" : "#b86a30", 7)}/>`;
  for (let i = 0; i < 40; i++) g += `<ellipse cx="${(i * 233) % 1080}" cy="${1460 + ((i * 97) % 420)}" rx="${10 + (i % 4) * 4}" ry="5" fill="${o.cold ? "#6a7a8a" : "#ffd08a"}"/>`;
  if (o.bench !== false) g += rect(-40, 1120, 330, 60, "#8a4a1e") + rect(0, 1180, 30, 260, "#6a3a18") + rect(240, 1180, 30, 260, "#6a3a18");
  if (o.cobweb) g += `<path d="M1080 0 L900 0 M1080 0 L1080 180 M1080 0 L940 140 M1000 0 Q1030 60 1080 70 M940 0 Q1000 100 1080 120" stroke="#ffffff" stroke-width="4" fill="none" opacity="0.8"/>`;
  return g;
}
export function rua(o: { night?: boolean; signs?: string } = {}) {
  let g = o.night ? sky("#1a1e5a", "#4a3a8a") + stars() + moon(860, 220) : sky("#5ad0ff", "#bff0ff");
  const cols = o.night ? ["#5a4a8a", "#3a5a8a", "#7a4a6a", "#3a6a6a"] : ["#ff8a5a", "#ffd04a", "#5ad08a", "#e86ac8"];
  for (let i = 0; i < 4; i++) { const x = -40 + i * 290, h = 620 + (i % 2) * 140; g += rect(x, 1300 - h, 280, h, cols[i]!); for (let r = 0; r < 3; r++) g += rect(x + 50, 1300 - h + 80 + r * 170, 70, 90, o.night ? "#ffd86a" : "#bfeaff", 6) + rect(x + 160, 1300 - h + 80 + r * 170, 70, 90, o.night ? "#3a3a6a" : "#bfeaff", 6); }
  g += `<rect x="0" y="1300" width="1080" height="160" ${s("#c8c0b8")}/><rect x="0" y="1460" width="1080" height="460" ${s(o.night ? "#3a3a4a" : "#6a6a7a")}/>`;
  for (let x = 40; x < 1080; x += 220) g += `<rect x="${x}" y="1680" width="120" height="20" fill="#fff" opacity="0.8"/>`;
  return g;
}
export function praca(o: { sunset?: boolean; night?: boolean } = {}) {
  let g = o.sunset ? sky("#ff7a4a", "#ffd07a") : o.night ? sky("#1a1e5a", "#4a3a8a") + stars() : sky("#4ac8ff", "#bff0ff");
  if (o.sunset) g += `<circle cx="540" cy="900" r="160" fill="#fff0a0" opacity="0.9"/>`;
  for (const [x, k] of [[120, 1], [960, 1.1], [330, 0.8], [760, 0.85]] as const) g += `<rect x="${x - 20 * k}" y="${1180 - 200 * k}" width="${40 * k}" height="${220 * k}" ${s("#8a5a2a")}/><circle cx="${x}" cy="${1000 - 220 * k}" r="${150 * k}" ${s(o.sunset ? "#e8a03a" : "#3ab04a")}/>`;
  g += `<rect x="0" y="1180" width="1080" height="740" ${s(o.sunset ? "#c8a050" : "#6ad05a")}/>`;
  g += `<path d="M0 1500 Q540 1380 1080 1500 V1600 Q540 1480 0 1600 Z" ${s("#e8d0a0")}/>`;
  return g;
}
export function prefeitura(o: { crack?: boolean; door?: boolean } = {}) {
  let g = sky("#4ac8ff", "#c8f0ff");
  g += rect(60, 560, 960, 900, "#f4efe4") + `<path d="M30 570 L540 300 L1050 570 Z" ${s("#e8e0d0")}/>` + TX(540, 520, 64, "#2a3a8a", "PREFEITURA", "middle", false);
  for (const x of [140, 300, 780, 940]) g += rect(x - 30, 640, 60, 760, "#ffffff", 6);
  if (o.door !== false) g += rect(380, 820, 320, 580, "#8a4a1e") + `<path d="M540 820 V1400" stroke="${OL}" stroke-width="7"/>`;
  if (o.crack) g += `<path d="M380 860 L430 900 L400 960 L460 1010 L420 1080 M700 900 L650 960 L690 1020 L640 1090" stroke="${OL}" stroke-width="8" fill="none"/>` + [[360, 850], [720, 880], [420, 1100], [680, 1110]].map(([x, y]) => `<path d="M${x} ${y! - 24} l7 17 17 7 -17 7 -7 17 -7 -17 -17 -7 17 -7 Z" fill="#ffd400" stroke="${OL}" stroke-width="3"/>`).join("");
  g += rect(0, 1400, 1080, 60, "#d8d0c0") + `<rect x="0" y="1460" width="1080" height="460" ${s("#a8a090")}/>`;
  g += `<path d="M900 300 V140" stroke="${OL}" stroke-width="8"/><path d="M900 140 h120 v80 h-120 Z" ${s("#1e9a4a", 5)}/><path d="M960 160 l40 20 -40 20 -40 -20 Z" fill="#ffd400"/>`;
  return g;
}
export function sala(o: { night?: boolean; clock?: string; sofa?: boolean } = {}) {
  let g = `<rect width="1080" height="1920" fill="${o.night ? "#3a3a6a" : "#ffb8a0"}"/>`;
  for (let x = 0; x < 1080; x += 90) g += `<rect x="${x}" y="0" width="40" height="1360" fill="${o.night ? "#34345e" : "#ffc8b4"}"/>`;
  g += rect(640, 260, 320, 360, o.night ? "#1a1e5a" : "#9ae4ff") + `<path d="M800 260 V620 M640 440 H960" stroke="${OL}" stroke-width="7"/>`;
  if (o.clock) g += `<circle cx="250" cy="380" r="120" ${s("#fff8e8")}/><path d="M250 380 V300 M250 380 H310" stroke="${OL}" stroke-width="10" stroke-linecap="round"/>` + rect(160, 520, 180, 60, "#2a2a3a", 5, 10) + TX(250, 566, 44, "#7dff9a", o.clock, "middle", false);
  g += `<rect x="0" y="1360" width="1080" height="560" ${s(o.night ? "#4a3a5a" : "#c87a4a")}/>`;
  if (o.sofa !== false) g += rect(80, 1060, 920, 300, "#3a8ae8", 7, 40) + rect(40, 1160, 120, 260, "#2a6ac8", 7, 30) + rect(920, 1160, 120, 260, "#2a6ac8", 7, 30) + rect(100, 1300, 880, 120, "#2a6ac8", 7, 20);
  return g;
}
export function bar() {
  let g = `<rect width="1080" height="1920" fill="#8a3a5a"/>`;
  for (const y of [300, 520]) { g += rect(60, y, 960, 24, "#5a2a1a"); for (let x = 100; x < 1000; x += 90) g += `<rect x="${x}" y="${y - 130}" width="44" height="130" rx="10" ${s(["#3ad08a", "#ffb43a", "#e84a4a", "#4a8ae8"][(x / 90) % 4 | 0]!, 5)}/>`; }
  g += TX(540, 140, 70, "#ffd400", "BAR DO ZÉ");
  g += `<rect x="0" y="1300" width="1080" height="620" ${s("#3a1a2a")}/>` + rect(-20, 1200, 1120, 120, "#b86a30");
  return g;
}
export function banheiro() {
  let g = `<rect width="1080" height="1920" fill="#bfeaff"/>`;
  for (let x = 0; x < 1080; x += 90) for (let y = 0; y < 1400; y += 90) g += `<rect x="${x + 4}" y="${y + 4}" width="82" height="82" fill="#d8f4ff" stroke="#9ad0e8" stroke-width="3"/>`;
  g += rect(820, 420, 260, 1000, "#c86a2a") + `<circle cx="850" cy="940" r="16" ${s("#ffd400", 4)}/>` + TX(950, 400, 40, "#ffffff", "SAÍDA");
  g += `<rect x="0" y="1400" width="1080" height="520" ${s("#e8e0f0")}/>`;
  return g;
}
export function janelaNoite(o: { warm?: boolean } = {}) {
  let g = sky("#141a4a", "#3a2a6a") + stars() + moon(200, 260, 70);
  g += rect(0, 700, 1080, 1220, "#7a4a3a");
  for (let y = 740; y < 1920; y += 70) g += `<path d="M0 ${y} H1080" stroke="#6a3a2a" stroke-width="6"/>`;
  g += rect(190, 820, 700, 760, o.warm ? "#ffd86a" : "#ffe8a0", 12, 8) + `<path d="M540 820 V1580 M190 1200 H890" stroke="${OL}" stroke-width="14"/>`;
  return g;
}
export { rect, sky, stars };
