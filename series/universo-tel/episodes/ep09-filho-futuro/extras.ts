/** EP09 "O Filho do Futuro": stadium set, match objects, Lucas (player) and Theo (kid from the future). */
import { paozin } from "../../fabrica_vitinho/chars";
const OL = "#2a1a12";
const st = (f: string, w = 6) => `fill="${f}" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round"`;
const R = (x: number, y: number, w: number, h: number, f: string, sw = 6, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${st(f, sw)}/>`;
const T = (x: number, y: number, s: number, f: string, t: string) => `<text x="${x}" y="${y}" font-family="Inter" font-weight="900" font-size="${s}" text-anchor="middle" fill="${f}" stroke="${OL}" stroke-width="${s / 9}" paint-order="stroke">${t}</text>`;
// deterministic pseudo-random
const rnd = (i: number) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
const SHIRTS = ["#3d6fe0", "#3d6fe0", "#f4f1ea", "#e8c23a", "#3d6fe0", "#e8665a", "#2a3a6a"];
const SKIN = ["#f0c3a0", "#c98a62", "#8a5a3c", "#e8b28a", "#5a3a28"];
/** far stands: rows of fans (head + shoulders), flags. */
function stands(x0: number, x1: number, yTop: number, rows: number) {
  let g = `<path d="M${x0} ${yTop - 40} L${x1} ${yTop - 40} L${x1} ${yTop + rows * 46 + 20} L${x0} ${yTop + rows * 46 + 20} Z" fill="#7a8494"/>`;
  for (let r = 0; r < rows; r++) {
    const y = yTop + r * 46;
    g += `<rect x="${x0}" y="${y + 26}" width="${x1 - x0}" height="12" fill="#5a6474"/>`;
    for (let x = x0 + 14 + (r % 2) * 18, i = 0; x < x1; x += 36, i++) {
      const k = r * 97 + i, sh = SHIRTS[Math.floor(rnd(k) * SHIRTS.length)], sk = SKIN[Math.floor(rnd(k + 5) * SKIN.length)];
      const up = rnd(k + 9) > 0.8;
      g += `<path d="M${x - 15} ${y + 30} q15 -22 30 0 Z" fill="${sh}" stroke="${OL}" stroke-width="2.5"/><circle cx="${x}" cy="${y + 4}" r="10" fill="${sk}" stroke="${OL}" stroke-width="2.5"/>`;
      if (up) g += `<path d="M${x - 12} ${y + 14} l-8 -26 M${x + 12} ${y + 14} l8 -26" stroke="${sk}" stroke-width="6" stroke-linecap="round"/>`;
    }
  }
  return g;
}
function flag(x: number, y: number, c1: string, c2: string, k: number) {
  return `<path d="M${x} ${y} v-120" stroke="${OL}" stroke-width="5"/><path d="M${x} ${y - 120} q40 ${-14 + k * 6} 80 0 q-6 34 0 60 q-40 ${-12 + k * 4} -80 0 Z" ${st(c1, 4)}/><path d="M${x} ${y - 92} q40 ${-10 + k * 4} 80 2" stroke="${c2}" stroke-width="12" fill="none"/>`;
}
function stadium(o: { goal?: boolean } = {}) {
  // sky + far city + trees (layer art is drawn on a 1080 x 1920 page, floor at y 1600)
  let g = `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4aa8f0"/><stop offset="1" stop-color="#bfe6ff"/></linearGradient>
  <linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4aa84a"/><stop offset="1" stop-color="#2e8a3a"/></linearGradient></defs>
  <rect x="-900" y="-400" width="2880" height="1500" fill="url(#sk)"/>`;
  for (let i = 0; i < 16; i++) { const x = -900 + i * 190, h = 160 + rnd(i) * 220; g += R(x, 760 - h, 150, h + 40, ["#c8d4e0", "#e0c8a8", "#a8b8c8"][i % 3], 4) + [0, 1, 2].map((r) => `<rect x="${x + 20}" y="${780 - h + 30 + r * 50}" width="110" height="18" fill="#7a98b8" opacity="0.7"/>`).join(""); }
  for (let i = 0; i < 22; i++) { const x = -900 + i * 135 + rnd(i + 3) * 40; g += `<circle cx="${x}" cy="${790}" r="${60 + rnd(i) * 26}" ${st(i % 2 ? "#3a9a4a" : "#4ab85a", 4)}/>`; }
  // floodlight towers
  for (const x of [-600, 1660]) g += `<path d="M${x} 860 L${x + 20} 260 M${x + 40} 860 L${x + 20} 260" stroke="${OL}" stroke-width="10"/>` + R(x - 70, 170, 180, 110, "#e0e4ea", 6, 10) + [0, 1, 2].map((c) => [0, 1].map((r) => `<circle cx="${x - 35 + c * 55}" cy="${200 + r * 50}" r="20" fill="#fffbd0" stroke="${OL}" stroke-width="3"/>`).join("")).join("") + `<circle cx="${x + 20}" cy="225" r="200" fill="#fff6b0" opacity="0.18"/>`;
  // stands (two tiers), crowd, flags, Pãozin hidden among the fans
  g += stands(-900, 1980, 820, 6) + R(-900, 1090, 2880, 26, "#5a6474", 4);
  g += stands(-900, 1980, 1140, 3);
  g += [[-420, "#3d6fe0", "#fff"], [-80, "#e8c23a", "#3d6fe0"], [300, "#3d6fe0", "#e8c23a"], [760, "#fff", "#3d6fe0"], [1150, "#e8665a", "#fff"], [1500, "#3d6fe0", "#fff"]].map(([x, a, b], i) => flag(x as number, 880 + (i % 2) * 300, a as string, b as string, i % 3)).join("");
  g += paozin(980, 1236, 1.3);
  // ad boards + fence
  g += R(-900, 1300, 2880, 90, "#ffffff", 6);
  const ads: [string, string, string][] = [["#e8323a", "#fff", "PÃO DO PÃOZIN"], ["#3d6fe0", "#ffd400", "TEL CELULAR"], ["#ffd400", OL, "MORANGO CRAVEJADO"], ["#2a9a4a", "#fff", "BANCO DA PRAÇA"], ["#ff7a1e", "#fff", "PIZZARIA DA ESQUINA"]];
  for (let i = 0; i < 6; i++) { const [b, f, t] = ads[i % ads.length]!; const x = -880 + i * 480; g += R(x, 1306, 460, 78, b, 4, 6) + T(x + 230, 1360, 38, f, t); }
  for (let x = -900; x < 1980; x += 30) g += `<path d="M${x} 1130 L${x + 30} 1300 M${x + 30} 1130 L${x} 1300" stroke="#8a96a6" stroke-width="2.5" opacity="0.7"/>`;
  g += `<path d="M-900 1130 H1980" stroke="#6a7686" stroke-width="8"/>`;
  // pitch: mowed stripes in perspective + lines
  g += `<rect x="-900" y="1390" width="2880" height="900" fill="url(#gr)"/>`;
  for (let i = -8; i < 12; i += 2) g += `<path d="M${540 + i * 200} 1390 L${540 + i * 200 + 200} 1390 L${540 + i * 520 + 520} 2300 L${540 + i * 520} 2300 Z" fill="#5ac25a" opacity="0.35"/>`;
  for (let i = 0; i < 260; i++) { const x = -900 + rnd(i) * 2880, y = 1400 + rnd(i + 1) * 880; g += `<path d="M${x} ${y} l4 -14 M${x + 8} ${y} l-2 -12" stroke="#2a7a32" stroke-width="3" opacity="0.6"/>`; }
  g += `<path d="M-900 1420 H1980 M60 1420 L-80 1900 M1020 1420 L1160 1900 M-80 1900 H1160" stroke="#f4fff4" stroke-width="10" fill="none" opacity="0.9"/><circle cx="540" cy="1720" r="12" fill="#f4fff4"/>`;
  if (o.goal) {
    g += `<g>${R(220, 1020, 640, 22, "#ffffff", 6)}${R(220, 1020, 22, 410, "#ffffff", 6)}${R(838, 1020, 22, 410, "#ffffff", 6)}`;
    for (let x = 250; x < 840; x += 34) g += `<path d="M${x} 1044 L${x + 10} 1420" stroke="#ffffff" stroke-width="2.5" opacity="0.8"/>`;
    for (let y = 1060; y < 1420; y += 34) g += `<path d="M242 ${y} H838" stroke="#ffffff" stroke-width="2.5" opacity="0.8"/>`;
    g += `</g>`;
  }
  return g;
}
const bola = () => `<circle cx="0" cy="-46" r="46" ${st("#ffffff", 6)}/><path d="M0 -70 l20 14 -8 24 h-24 l-8 -24 Z" fill="${OL}"/><path d="M-40 -60 l14 6 M40 -60 l-14 6 M-30 -12 l10 -10 M30 -12 l-10 -10" stroke="${OL}" stroke-width="5"/><ellipse cx="0" cy="0" rx="44" ry="9" fill="#000" opacity="0.25"/>`;
const portal = () => `<ellipse cx="0" cy="-260" rx="170" ry="260" fill="#7a3aff" opacity="0.35"/><ellipse cx="0" cy="-260" rx="140" ry="230" fill="none" stroke="#c8f0ff" stroke-width="22"/><ellipse cx="0" cy="-260" rx="110" ry="190" fill="#e8f8ff" opacity="0.85"/><ellipse cx="0" cy="-260" rx="70" ry="130" fill="#ffffff"/>` +
  Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return `<path d="M${Math.cos(a) * 160} ${-260 + Math.sin(a) * 250} l${Math.cos(a) * 60} ${Math.sin(a) * 60}" stroke="#7ae8ff" stroke-width="8" stroke-linecap="round"/>`; }).join("");
const faiscas = () => Array.from({ length: 24 }, (_, i) => { const x = (rnd(i) - 0.5) * 520, y = -rnd(i + 2) * 560; return `<path d="M${x} ${y - 14} L${x + 5} ${y} L${x} ${y + 14} L${x - 5} ${y} Z" fill="${i % 2 ? "#7ae8ff" : "#ffffff"}" stroke="#3a5aff" stroke-width="2"/>`; }).join("");
const placar = (l: string) => R(-360, -300, 720, 300, "#1a1a22", 10, 18) + R(-330, -270, 300, 120, "#2a2a36", 4, 8) + R(30, -270, 300, 120, "#2a2a36", 4, 8) + T(-180, -186, 52, "#fff", "AZUL") + T(180, -186, 52, "#fff", "VERDE") +
  T(-180, -50, 120, "#ffd400", "1") + T(0, -60, 90, "#ffd400", "x") + T(180, -50, 120, "#ffd400", "1") + T(0, -320, 44, "#fff", l || "FINAL • 90+4'");
const garrafa = () => `<path d="M-30 -150 h60 v24 q30 20 30 60 v100 q0 16 -16 16 h-88 q-16 0 -16 -16 v-100 q0 -40 30 -60 Z" ${st("#7ad8ff", 5)}/>${R(-20, -176, 40, 30, "#3d6fe0", 5, 4)}`;
const onoma = (l: string) => T(0, 0, 120, "#ffd400", l || "!");
const relogio = () => `<circle cx="0" cy="0" r="40" ${st("#2a2a36", 6)}/><circle cx="0" cy="0" r="28" fill="#7ae8ff"/><path d="M0 0 v-18 M0 0 h14" stroke="${OL}" stroke-width="5"/>`;
const wrap = (art: string) => ({ art });
export const objects = {
  bola: () => wrap(bola()), portal: () => wrap(portal()), faiscas: () => wrap(faiscas()), placar: (_i: string, _l: number, l: string) => wrap(placar(l)),
  garrafa: () => ({ art: garrafa(), grab: { anchor: "hand" } }), onomaF: (_i: string, _l: number, l: string) => wrap(onoma(l)), relogioF: () => wrap(relogio()),
};
const shift = (art: string, dy: number) => `<g transform="translate(0 ${dy})">${art}</g>`;
export const sets = {
  estadio: { floor: 1600, build: () => ({ background: "#2e8a3a", layers: [{ id: "st", z: -4, parallax: 1, art: shift(stadium(), 0) }] }) },
  estadioGol: { floor: 1600, build: () => ({ background: "#2e8a3a", layers: [{ id: "st", z: -4, parallax: 1, art: shift(stadium({ goal: true }), 0) }] }) },
};
export const grades = { sol: { color: "#ffd890", blend: "multiply" }, portal: { color: "#9a7aff", blend: "screen" } };
export const cast = {
  lucasJ: { id: "lucasJ", role: "Lucas, 18, striker — messy brown hair, blue #10 jersey, black boots",
    look: { name: "LucasJ", build: "teen", skin: "#e8b28a", hair: "tuft", hairColor: "#5a3418", top: "jersey", topColor: "#2f6fe0", top2: "#ffffff",
      bottom: "shorts", bottomColor: "#ffffff", shoes: "sneakers", shoeColor: "#1a1a1a", socks: "#2f6fe0", limbs: "normal" }, detail: {}, prop: "phone" },
  theo: { id: "theo", role: "Theo, 8, Lucas's son from the future — same messy hair, yellow tee, small backpack, futuristic watch",
    look: { name: "Theo", build: "kid", skin: "#e8b28a", hair: "tuft", hairColor: "#5a3418", top: "tee", topColor: "#ffd02a",
      bottom: "shorts", bottomColor: "#3c5a86", shoes: "sneakers", shoeColor: "#7ae8ff", limbs: "normal" }, detail: {}, prop: "phone" },
};
