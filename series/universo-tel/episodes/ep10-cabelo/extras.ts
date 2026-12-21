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
export const objects = {
  tranca: () => wrap(tranca(900)), trancaLonga: () => wrap(enzoTranca()), cascata: () => wrap(cascata(700)), cascataJulia: () => wrap(cascata(760, "#24161c")), cascataEnzo: () => wrap(cascata(700, "#3a2418")),
  peruca: () => held(peruca()), perucaPres: () => wrap(peruca()), tresFios: () => wrap(tresFios()), pelos: () => wrap(pelos(200, 180)), pernaPeluda: () => wrap(pernaPeluda()), bigode: () => wrap(bigode()),
  caminhao: () => wrap(caminhao()), parede: () => wrap(parede()), paredeQuebrada: () => wrap(parede(1)), garrafa: () => held(garrafa()), ventilador: () => wrap(ventilador()), frasco: () => held(frasco()),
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
  kevin: { id: "kevin", role: "Kevin, 17 — receding hairline (big forehead 'entrada'), orange hoodie, jeans; hero",
    look: L({ name: "Kevin", build: "teen", skin: "#e8b28a", hair: "receding", hairColor: "#5a3418", top: "jacket", topColor: "#ff8a2a", top2: "#f4f1ea", bottom: "pants", bottomColor: "#3c5a86", shoeColor: "#f4f1ea" }), detail: {}, prop: "phone" },
  kevinU: { id: "kevinU", role: "Kevin shirtless at the championship — hairy body, flip-flops, bermuda",
    look: L({ name: "KevinU", build: "teen", heavy: 0.15, skin: "#e8b28a", hair: "receding", hairColor: "#5a3418", top: "tank", topColor: "#4a2a18", top2: "#4a2a18", bottom: "shorts", bottomColor: "#3fa36a", shoes: "sandals", shoeColor: "#3d6fe0" }), detail: {}, prop: "phone" },
  paiK: { id: "paiK", role: "Kevin's dad — completely bald, round, sleepy, sofa guy in a stained white tank top",
    look: L({ name: "PaiK", build: "man", heavy: 0.6, skin: "#e2a982", hair: "bald", hairColor: "#3e2414", top: "tank", topColor: "#f4f1ea", top2: "#f4f1ea", bottom: "shorts", bottomColor: "#3c5a86", shoes: "sandals", shoeColor: "#2a2a36" }), detail: {}, prop: "phone" },
  maeK: { id: "maeK", role: "Kevin's mum — huge curly volume of hair, apron", look: L({ name: "MaeK", build: "woman", female: true, skin: "#c98a62", hair: "afro", hairColor: "#2e1c14", top: "blouse", topColor: "#e8665a", bottom: "skirt", bottomColor: "#3c5a86", shoeColor: "#e8665a", earrings: true }), detail: {}, prop: "phone" },
  enzo: { id: "enzo", role: "Enzo — the bully, never cut his hair: giant braid, tall, red tracksuit", look: L({ name: "Enzo", build: "teen", tall: 1.1, heavy: 0.2, skin: "#f0c3a0", hair: "ponytail", hairColor: "#3a2418", ponytail: { high: false, side: 0 }, top: "jacket", topColor: "#e8323a", top2: "#f4f1ea", bottom: "pants", bottomColor: "#2a2a36", shoeColor: "#e8323a" }), detail: {}, prop: "phone" },
  juliaC: { id: "juliaC", role: "Júlia (school) — tight bun that hides floor-length hair, lilac uniform", look: L({ name: "JuliaC", build: "teen", female: true, skin: "#8a5a3c", hair: "bun", hairColor: "#24161c", top: "tee", topColor: "#b89aff", bottom: "skirt", bottomColor: "#2f3448", shoeColor: "#f4f1ea", earrings: true }), detail: {}, prop: "phone" },
  barbeiro: { id: "barbeiro", role: "The clandestine barber — old, completely bald, white coat, thick glasses", look: L({ name: "Barbeiro", build: "man", skin: "#f0c3a0", hair: "bald", hairColor: "#8b8780", glasses: true, moustache: true, top: "blazer", topColor: "#f4f1ea", top2: "#8a9ab4", bottom: "pants", bottomColor: "#5a5a6a", shoes: "dress", shoeColor: "#5a3418" }), detail: {}, prop: "phone" },
  presidente: { id: "presidente", role: "The president — blond wig, thick moustache, navy suit (secretly Kevin's dad)", look: L({ name: "Presidente", build: "man", heavy: 0.6, skin: "#e2a982", hair: "sidePart", hairColor: "#e8c23a", moustache: true, top: "blazer", topColor: "#1f2f54", top2: "#f4f1ea", bottom: "pants", bottomColor: "#1f2f54", shoes: "dress", shoeColor: "#1a1a1a", tie: "#e8323a" }), detail: {}, prop: "phone" },
  presCareca: { id: "presCareca", role: "The president without the wig — bald", look: L({ name: "PresCareca", build: "man", heavy: 0.6, skin: "#e2a982", hair: "bald", hairColor: "#3e2414", moustache: true, top: "blazer", topColor: "#1f2f54", top2: "#f4f1ea", bottom: "pants", bottomColor: "#1f2f54", shoes: "dress", shoeColor: "#1a1a1a", tie: "#e8323a" }), detail: {}, prop: "phone" },
  locutor: { id: "locutor", role: "The championship announcer — slick hair, headset, yellow blazer", look: L({ name: "Locutor", build: "man", skin: "#c98a62", hair: "slick", hairColor: "#1d1a22", top: "blazer", topColor: "#ffd400", top2: "#2a2a36", bottom: "pants", bottomColor: "#2a2a36", shoes: "dress", shoeColor: "#1a1a1a" }), detail: {}, prop: "phone" },
  cabeluda: { id: "cabeluda", role: "A woman with waist-long hair — gym clothes", look: L({ name: "Cabeluda", build: "woman", female: true, skin: "#e8b28a", hair: "long", hairColor: "#6e3f24", top: "tank", topColor: "#3fa89b", top2: "#3fa89b", bottom: "pants", bottomColor: "#2f3448", shoeColor: "#f4f1ea" }), detail: {}, prop: "phone" },
  cacheada: { id: "cacheada", role: "A curly-haired kid", look: L({ name: "Cacheada", build: "kid", female: true, skin: "#8a5a3c", hair: "afro", hairColor: "#2e1c14", top: "tee", topColor: "#ffd02a", bottom: "shorts", bottomColor: "#3c5a86", shoeColor: "#ff8ac8" }), detail: {}, prop: "phone" },
  calvo: { id: "calvo", role: "A weak bald man", look: L({ name: "Calvo", build: "man", skin: "#f0c3a0", hair: "bald", hairColor: "#3e2414", top: "polo", topColor: "#b8c7d9", top2: "#f4f1ea", bottom: "pants", bottomColor: "#5a5a6a", shoeColor: "#2a2a36" }), detail: {}, prop: "phone" },
};
