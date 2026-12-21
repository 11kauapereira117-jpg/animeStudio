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
const ads: [string, string, string][] = [["#e8323a", "#fff", "PÃO DO PÃOZIN"], ["#3d6fe0", "#ffd400", "TEL CELULAR"], ["#ffd400", "#2a1a12", "MORANGO CRAVEJADO"], ["#c87a2a", "#fff", "PADARIA PÃO DE ALHO"], ["#ff7a1e", "#fff", "PIZZARIA DA ESQUINA"]];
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
  g += paozin(980, 1230, 2.2);
  // ad boards + fence
  g += R(-900, 1300, 2880, 90, "#ffffff", 6);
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
// ---- story props (scenes 02-13)
const carrinho = () => R(-170, -330, 340, 230, "#e8323a", 7, 14) + `<path d="M-170 -250 h340" stroke="#fff" stroke-width="14"/>` + R(-150, -560, 300, 230, "#e8f8ff", 6, 10) +
  Array.from({ length: 30 }, (_, i) => `<circle cx="${-130 + (i % 10) * 29}" cy="${-360 - Math.floor(i / 10) * 26 - rnd(i) * 10}" r="14" fill="#fff8e0" stroke="#e0b050" stroke-width="3"/>`).join("") +
  `<path d="M-180 -560 q180 -90 360 0 Z" ${st("#ffd400", 6)}/>` + T(0, -440, 40, "#e8323a", "PIPOCA") + `<circle cx="-110" cy="-40" r="50" ${st("#2a2a36", 6)}/><circle cx="110" cy="-40" r="50" ${st("#2a2a36", 6)}/><path d="M170 -200 l90 -60" stroke="${OL}" stroke-width="12" stroke-linecap="round"/>`;
const pipocas = () => Array.from({ length: 46 }, (_, i) => { const a = rnd(i) * Math.PI * 2, r = 40 + rnd(i + 7) * 420; return `<g transform="translate(${Math.cos(a) * r} ${Math.sin(a) * r * 0.7 - 200}) rotate(${rnd(i + 3) * 360})"><circle r="15" fill="#fff8e0" stroke="#e0b050" stroke-width="3"/><circle cx="10" cy="-6" r="10" fill="#fff8e0" stroke="#e0b050" stroke-width="3"/></g>`; }).join("");
const nuvem = (l: string) => `<path d="M-300 -60 q-60 -120 60 -150 q40 -110 180 -70 q120 -90 220 20 q130 0 110 130 q60 110 -80 130 q-80 70 -200 20 q-140 60 -210 -20 q-120 -10 -80 -60 Z" ${st("#ffffff", 7)}/><circle cx="-220" cy="140" r="30" ${st("#ffffff", 5)}/><circle cx="-270" cy="210" r="18" ${st("#ffffff", 4)}/>` + (l ? T(0, 20, 56, "#3d6fe0", l) : "");
const lambo = () => `<path d="M-420 -40 L-380 -150 L-120 -220 L200 -220 L360 -130 L430 -110 L430 -40 Z" ${st("#ffd400", 8)}/><path d="M-100 -205 L180 -205 L280 -140 L-200 -140 Z" fill="#2a3a5a"/><circle cx="-250" cy="-30" r="60" ${st("#1a1a1a", 7)}/><circle cx="260" cy="-30" r="60" ${st("#1a1a1a", 7)}/><circle cx="-250" cy="-30" r="22" fill="#c9ced8"/><circle cx="260" cy="-30" r="22" fill="#c9ced8"/>`;
const mansao = () => R(-460, -620, 920, 620, "#f4f1ea", 8) + `<path d="M-500 -620 L0 -860 L500 -620 Z" ${st("#c8623a", 8)}/>` + [-330, -110, 110, 330].map((x) => R(x - 60, -520, 120, 160, "#7ad8ff", 6)).join("") + R(-70, -260, 140, 260, "#8a4a1e", 6) +
  `<ellipse cx="0" cy="80" rx="520" ry="80" ${st("#3ab8ff", 7)}/><path d="M-300 70 q40 -20 80 0 M100 90 q40 -20 80 0" stroke="#fff" stroke-width="6" fill="none"/>`;
const linhaTempo = () => `<path d="M-460 0 H-60" stroke="${OL}" stroke-width="14"/><path d="M-60 0 L420 -260 M-60 0 L420 260" stroke="${OL}" stroke-width="14"/>` + `<circle cx="-60" cy="0" r="40" ${st("#ffd400", 6)}/>` + T(-60, 90, 40, "#fff", "PÊNALTI") +
  `<g transform="translate(420 -260)">${R(-150, -110, 300, 180, "#e8323a", 6, 16)}${T(0, -40, 40, "#fff", "GOL")}${T(0, 20, 30, "#fff", "Espanha + outra")}</g>` +
  `<g transform="translate(420 260)">${R(-150, -110, 300, 180, "#2a9a4a", 6, 16)}${T(0, -40, 40, "#fff", "ERROU")}${T(0, 20, 30, "#fff", "mãe + Theo ♥")}</g>`;
const contrato = () => R(-200, -520, 400, 520, "#fffdf2", 6, 8) + T(0, -440, 46, OL, "CONTRATO") + [0, 1, 2, 3, 4].map((i) => `<path d="M-150 ${-360 + i * 50} h300" stroke="#9a9aa8" stroke-width="8"/>`).join("") + T(0, -80, 60, "#2a9a4a", "€ 5.000.000") + `<path d="M-140 -20 q60 -40 100 0 t100 0" stroke="#3d6fe0" stroke-width="6" fill="none"/>`;
const passagem = () => R(-260, -170, 520, 170, "#ffffff", 6, 12) + R(-260, -170, 520, 50, "#3d6fe0", 6, 12) + T(0, -132, 32, "#fff", "✈ PASSAGEM") + T(-90, -60, 44, OL, "BRA → ESP") + `<path d="M140 -120 v120" stroke="${OL}" stroke-width="4" stroke-dasharray="10 8"/>` + T(200, -50, 26, OL, "1ª CLASSE");
const cartaz = (l: string) => `<path d="M-14 0 v-260" stroke="#8a4a1e" stroke-width="16"/>` + R(-230, -480, 460, 240, "#ffffff", 7, 8) + T(0, -380, 50, "#3d6fe0", "LUCAS É") + T(0, -310, 60, "#e8323a", l || "CRAQUE");
const cartazRasgado = () => `<g transform="rotate(-14) translate(-60 0)">${R(-230, -480, 210, 240, "#ffffff", 7, 4)}${T(-125, -380, 50, "#3d6fe0", "LUCAS")}</g><g transform="rotate(16) translate(60 0)">${R(10, -480, 210, 240, "#ffffff", 7, 4)}${T(115, -310, 50, "#e8323a", "RAQUE")}</g>`;
const travesseiro = () => `<path d="M-160 -70 q-30 70 0 140 q160 30 320 0 q30 -70 0 -140 q-160 -30 -320 0 Z" ${st("#ff9ac8", 6)}/>` + T(0, 14, 40, "#c8326a", "JULIANA ♥");
const prancheta = () => R(-60, -170, 120, 170, "#c8925a", 5, 6) + R(-48, -150, 96, 140, "#ffffff", 3) + R(-24, -180, 48, 24, "#9aa8b8", 4, 4) + [0, 1, 2].map((i) => `<path d="M-36 ${-120 + i * 30} h72" stroke="#9a9aa8" stroke-width="5"/>`).join("");
const maquina = () => R(-30, -150, 60, 150, "#2a2a36", 5, 18) + R(-38, -170, 76, 30, "#c9ced8", 5, 4) + `<path d="M-34 -172 v-10 M-20 -172 v-10 M-6 -172 v-10 M8 -172 v-10 M22 -172 v-10" stroke="${OL}" stroke-width="4"/>`;
const tatuagem = () => R(-40, -40, 120, 40, "#c9ced8", 5, 10) + `<path d="M80 -20 l60 0" stroke="${OL}" stroke-width="8"/><path d="M-40 -20 h-60" stroke="#2a2a36" stroke-width="8"/>`;
const espelho = () => `<ellipse cx="0" cy="-420" rx="230" ry="320" ${st("#c8925a", 14)}/><ellipse cx="0" cy="-420" rx="200" ry="290" fill="#cfeaf4"/><path d="M-120 -560 l80 -80 M-60 -460 l60 -60" stroke="#fff" stroke-width="12" opacity="0.7"/>`;
const grafico = () => R(-260, -360, 520, 360, "#ffffff", 7, 12) + `<path d="M-210 -60 L-120 -110 L-40 -90 L60 -200 L200 -300" stroke="#2a9a4a" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M200 -300 l-50 5 M200 -300 l-10 48" stroke="#2a9a4a" stroke-width="16" stroke-linecap="round"/>` + T(0, 50, 46, "#2a9a4a", "+9000%");
const grilo = () => `<ellipse cx="0" cy="-30" rx="44" ry="22" ${st("#6a8a2a", 5)}/><circle cx="44" cy="-40" r="16" ${st("#6a8a2a", 4)}/><path d="M-20 -48 l-40 -50 M10 -46 l-10 -60 M50 -54 q30 -60 70 -70 M54 -54 q10 -60 40 -90" stroke="${OL}" stroke-width="4" fill="none"/>`;
// front-row ad boards as a prop: fans stand behind it (legs hidden), so the stands look full of real people
const placas = () => { let g = ""; for (let i = 0; i < 7; i++) { const [b, f, tx] = ads[i % ads.length]!; const x = -1440 + i * 480; g += R(x, -86, 460, 78, b, 4, 6) + T(x + 230, -32, 38, f, tx); } return R(-1460, -92, 3400, 92, "#ffffff", 6) + g; };
export const objects = {
  placas: () => wrap(placas()),
  carrinho: () => wrap(carrinho()), pipocas: () => wrap(pipocas()), nuvem: (_i: string, _l: number, l: string) => wrap(nuvem(l)), lambo: () => wrap(lambo()), mansao: () => wrap(mansao()),
  linhaTempo: () => wrap(linhaTempo()), contrato: () => wrap(contrato()), passagem: () => wrap(passagem()), cartaz: (_i: string, _l: number, l: string) => wrap(cartaz(l)), cartazRasgado: () => wrap(cartazRasgado()),
  travesseiro: () => wrap(travesseiro()), prancheta: () => ({ art: prancheta(), grab: { anchor: "hand" } }), maquina: () => ({ art: maquina(), grab: { anchor: "hand" } }), tatuagem: () => ({ art: tatuagem(), grab: { anchor: "hand" } }),
  espelho: () => wrap(espelho()), grafico: () => wrap(grafico()), grilo: () => wrap(grilo()),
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
  manu: { id: "manu", role: "Manu, 8, Theo's twin from the future — brown hair in two small buns, lilac tee, denim overalls, backpack",
    look: { name: "Manu", build: "kid", female: true, skin: "#e8b28a", hair: "puffs", hairColor: "#5a3418", top: "tee", topColor: "#b89aff",
      bottom: "shorts", bottomColor: "#3c6aa8", shoes: "sneakers", shoeColor: "#ff8ac8", limbs: "normal" }, detail: {}, prop: "phone" },
  juliaP: { id: "juliaP", role: "Júlia, 18, popcorn seller, Manu and Theo's future mom — long dark ponytail, red apron over a white tee",
    look: { name: "JuliaP", build: "teen", female: true, skin: "#c98a62", hair: "ponytail", hairColor: "#24161c", top: "tank", topColor: "#e8323a", top2: "#ffffff",
      bottom: "pants", bottomColor: "#2f3448", shoes: "sneakers", shoeColor: "#ffffff", earrings: true, limbs: "normal" }, detail: {}, prop: "phone" },
  arbitro: { id: "arbitro", role: "The referee — buzz cut, all-black kit, whistle", look: { name: "Arbitro", build: "man", skin: "#c98a62", hair: "buzz", hairColor: "#1a1410",
      top: "polo", topColor: "#1a1a1a", top2: "#ffd400", bottom: "shorts", bottomColor: "#1a1a1a", shoes: "sneakers", shoeColor: "#1a1a1a", moustache: true, limbs: "normal" }, detail: {}, prop: "phone" },
  goleiro: { id: "goleiro", role: "The goalkeeper — huge, shaved head, neon green kit", look: { name: "Goleiro", build: "man", tall: 1.12, heavy: 0.3, skin: "#8a5a3c", hair: "bald", hairColor: "#1a1410",
      top: "jersey", topColor: "#3ad85a", top2: "#1a1a1a", bottom: "shorts", bottomColor: "#1a1a1a", shoes: "sneakers", shoeColor: "#3ad85a", limbs: "normal" }, detail: {}, prop: "phone" },
  treinador: { id: "treinador", role: "The coach — chubby, receding hair, blue tracksuit, very nervous", look: { name: "Treinador", build: "man", heavy: 0.6, skin: "#e2a982", hair: "receding", hairColor: "#6a5a4a",
      top: "jacket", topColor: "#2f6fe0", top2: "#ffffff", bottom: "pants", bottomColor: "#2f6fe0", shoes: "sneakers", shoeColor: "#ffffff", moustache: true, limbs: "normal" }, detail: {}, prop: "phone" },
  empresarioS: { id: "empresarioS", role: "European agent — slick hair, sunglasses, white suit", look: { name: "EmpresarioS", build: "man", tall: 1.04, skin: "#f0c3a0", hair: "slick", hairColor: "#2a2630", glasses: "sun",
      top: "blazer", topColor: "#f7f5ef", top2: "#1f2f54", bottom: "pants", bottomColor: "#f7f5ef", shoes: "dress", shoeColor: "#8a4a1e", tie: "#e8323a", limbs: "normal" }, detail: { watch: "#e8c25a" }, prop: "phone" },
  amigo: { id: "amigo", role: "Lucas's friend who got rich — curly afro, green hoodie", look: { name: "Amigo", build: "teen", skin: "#8a5a3c", hair: "afro", hairColor: "#1a1410",
      top: "jacket", topColor: "#3fa36a", top2: "#f4f1ea", bottom: "pants", bottomColor: "#3c5a86", shoes: "sneakers", shoeColor: "#ffffff", limbs: "normal" }, detail: {}, prop: "phone" },
  careca: { id: "careca", role: "The other friend, now bald from an 'American cut'", look: { name: "Careca", build: "teen", skin: "#e8b28a", hair: "bald", hairColor: "#3e2414",
      top: "tee", topColor: "#e8665a", bottom: "pants", bottomColor: "#2f3448", shoes: "sneakers", shoeColor: "#1a1a1a", limbs: "normal" }, detail: {}, prop: "phone" },
  theo: { id: "theo", role: "Theo, 8, Lucas's son from the future — same messy hair, yellow tee, small backpack, futuristic watch",
    look: { name: "Theo", build: "kid", skin: "#e8b28a", hair: "tuft", hairColor: "#5a3418", top: "tee", topColor: "#ffd02a",
      bottom: "shorts", bottomColor: "#3c5a86", shoes: "sneakers", shoeColor: "#7ae8ff", limbs: "normal" }, detail: {}, prop: "phone" },
};
