/**
 * Motor Tel RTR V1.1 — camada de detalhes dos cenários: mais objetos, mais planos de profundidade
 * (fundo distante, meio, primeiro plano com parallax > 1, que o desfoque de câmera desfoca nos closes).
 * Medidas a partir das mesmas linhas de base dos cenários (piso, rodapé) e da altura do elenco.
 */
import type { LayerDef } from "@anime-studio/core";

const INK = "#2b2330";
const ln = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const thin = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
const rect = (x: number, y: number, w: number, h: number, fill: string, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const rnd = (i: number, k = 1) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Mochila apoiada no chão (origem = base no chão, centro). */
const backpack = (x: number, y: number, c: string, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-62 0 C-70 -90 -60 -150 0 -158 C60 -150 70 -90 62 0 Z" fill="${c}" ${ln}/>
  <path d="M-40 -60 H40 V-8 H-40 Z" fill="#000" opacity="0.12"/>${rect(-40, -60, 80, 52, "none", thin)}
  <path d="M-30 -150 C-30 -190 30 -190 30 -150" fill="none" ${ln}/>
  <circle cx="22" cy="-34" r="6" fill="#f6c445" ${thin}/></g>`;

/** Silhueta simples de aluno ao fundo (origem = pés). */
const student = (x: number, y: number, h: number, body: string, hair: string) => `<g transform="translate(${x} ${y})">
  <ellipse cx="0" cy="${-h * 0.86}" rx="${h * 0.12}" ry="${h * 0.13}" fill="#e7c2a0"/>
  <path d="M${-h * 0.13} ${-h * 0.9} a${h * 0.13} ${h * 0.12} 0 0 1 ${h * 0.26} 0 Z" fill="${hair}"/>
  <path d="M${-h * 0.12} ${-h * 0.72} H${h * 0.12} L${h * 0.1} ${-h * 0.38} H${-h * 0.1} Z" fill="${body}"/>
  <path d="M${-h * 0.07} ${-h * 0.38} V0 M${h * 0.07} ${-h * 0.38} V0" stroke="#3a3f55" stroke-width="${h * 0.07}" stroke-linecap="round"/></g>`;

// ------------------------------------------------------------------ corredor
export function corridorDetails(BASE: number, FLOOR: number): LayerDef[] {
  // O armário 107 (x 324–448) está aberto: porta girada para a direita, interior com livros e foto.
  const lx = 324, lw = 124, top = BASE - 830;
  const openLocker = `<g>
    ${rect(lx + 6, top + 6, lw - 12, 818, "#2f3f55")}
    ${rect(lx + 12, top + 250, lw - 24, 10, "#7f8ea6")}${rect(lx + 12, top + 520, lw - 24, 10, "#7f8ea6")}
    ${range(5).map((i) => rect(lx + 18 + i * 18, top + 250 - (70 + rnd(i, 3) * 40), 16, 70 + rnd(i, 3) * 40, ["#e36a5a", "#f0c24a", "#4fa3a0", "#8f7ad0", "#fff6dc"][i], thin)).join("")}
    ${rect(lx + 30, top + 290, 60, 76, "#fff", thin)}<circle cx="${lx + 60}" cy="${top + 318}" r="14" fill="#f6c445"/><path d="M${lx + 38} ${top + 360} q22 -26 44 0" fill="#4fa3a0"/>
    <path d="M${lx + 20} ${top + 600} q40 -30 80 0 v120 h-80 z" fill="#d8574a" ${thin}/>
    <path d="M${lx + lw} ${top} L${lx + lw + 92} ${top + 40} L${lx + lw + 92} ${BASE - 30} L${lx + lw} ${BASE} Z" fill="#5d93c4" ${ln}/>
    ${range(5).map((v) => `<path d="M${lx + lw + 20} ${top + 70 + v * 18} L${lx + lw + 76} ${top + 84 + v * 17}" stroke="${INK}" stroke-width="3" opacity="0.5"/>`).join("")}
  </g>`;
  // Papéis e adesivos colados em outros armários, mochila no chão, lixeira, extintor, placa de saída.
  const stickers = [-296, -48, 572, 820, 1068].map((x, i) => `<g transform="translate(${x + 30} ${top + 470}) rotate(${-6 + rnd(i, 5) * 12})">${rect(0, 0, 58, 70, ["#ffe27a", "#ffc2d1", "#c9f0ff"][i % 3], thin)}<path d="M10 20 H48 M10 34 H44 M10 48 H38" stroke="${INK}" stroke-width="2" opacity="0.5"/></g>`).join("");
  const exitSign = `<g transform="translate(1432 330)">${rect(-70, -26, 140, 52, "#2f9e5a", ln)}<text x="0" y="12" text-anchor="middle" font-family="DejaVu Sans, Arial" font-weight="800" font-size="30" fill="#eafff0">SAÍDA</text></g>`;
  const extinguisher = `<g transform="translate(1700 ${BASE - 240})">${rect(-30, -10, 60, 150, "#d8463c", ln)}<path d="M-10 -10 v-30 h40 v14" fill="none" ${ln}/><path d="M30 -26 q30 10 20 80" fill="none" stroke="${INK}" stroke-width="7"/>${rect(-26, 40, 52, 36, "#fff6dc", thin)}</g>`;
  const bin = `<g transform="translate(1660 ${BASE + 40})"><path d="M-54 0 L-44 -170 H44 L54 0 Z" fill="#6a7a8a" ${ln}/>${rect(-60, -186, 120, 22, "#55636f", ln)}${range(4).map((i) => `<path d="M${-30 + i * 20} -150 V-20" stroke="${INK}" stroke-width="3" opacity="0.35"/>`).join("")}</g>`;
  const crowd = `<g opacity="0.9">${student(1395, 1078, 120, "#e36a5a", "#3b2a2a")}${student(1440, 1080, 112, "#4f86b8", "#1e1716")}${student(1478, 1079, 106, "#f0c24a", "#6a3a2a")}</g>`;
  const floorProps = `${backpack(-150, BASE + 30, "#7b67a6")}${backpack(980, BASE + 34, "#e3a33c", 0.9)}`;
  // Primeiro plano: canto de armário bem perto da câmera (entra no quadro nos planos à direita).
  const fgLocker = `<g>${rect(1900, -300, 260, 2400, "#3f6f9c", ln)}${range(6).map((v) => `<path d="M1940 ${200 + v * 30} H2120" stroke="${INK}" stroke-width="5" opacity="0.5"/>`).join("")}${rect(2060, 900, 26, 110, "#d9dde2", thin)}</g>`;
  return [
    { id: "d_crowd", z: -93, art: crowd },
    { id: "d_exit", z: -91, art: exitSign },
    { id: "d_openLocker", z: -78, art: openLocker },
    { id: "d_stickers", z: -78, art: stickers + extinguisher },
    { id: "d_floor", z: -77, art: floorProps + bin },
    { id: "d_fgLocker", z: 61, parallax: 1.35, art: fgLocker },
  ];
}

// ------------------------------------------------------------------ rua
export function streetDetails(BASE: number, FLOOR: number, CURB: number): LayerDef[] {
  const trees = `<g>${[-560, 520, 1640, 2300].map((x, i) => `<g transform="translate(${x} ${BASE - 80})">
    ${rect(-16, -260, 32, 260, "#6a4a3a", ln)}
    ${range(5).map((k) => `<circle cx="${-90 + k * 45 + rnd(i * 7 + k, 2) * 20}" cy="${-300 - rnd(i * 7 + k, 3) * 120}" r="${80 + rnd(i * 7 + k, 4) * 30}" fill="${k % 2 ? "#5f8f6a" : "#4f7d5c"}" ${ln}/>`).join("")}</g>`).join("")}</g>`;
  const bushes = `<g>${range(14).map((i) => {
    const x = -1100 + i * 270 + rnd(i, 8) * 60;
    return `<path d="M${x - 70} ${BASE - 6} q-6 -70 50 -76 q30 -50 80 -6 q60 -10 56 82 Z" fill="${i % 2 ? "#6a9a6a" : "#5c8a62"}" ${ln}/>`;
  }).join("")}</g>`;
  const mailbox = `<g transform="translate(1110 ${FLOOR - 160})">${rect(-8, 0, 16, 150, "#5b4a5a", thin)}<path d="M-50 0 V-60 a50 40 0 0 1 100 0 V0 Z" fill="#3f6f9c" ${ln}/>${rect(36, -90, 10, 40, "#d8463c", thin)}</g>`;
  const hydrant = `<g transform="translate(-480 ${FLOOR - 10})"><path d="M-26 0 V-90 a26 26 0 0 1 52 0 V0 Z" fill="#d8463c" ${ln}/>${rect(-40, -70, 80, 18, "#b8382f", thin)}${rect(-34, 0, 68, 12, "#b8382f", thin)}</g>`;
  const bike = `<g transform="translate(1900 ${FLOOR - 70})" fill="none" ${ln}><circle cx="-80" cy="0" r="60"/><circle cx="90" cy="0" r="60"/><path d="M-80 0 L-10 -90 L60 -90 L90 0 M-10 -90 L10 0 L-80 0 M60 -90 L70 -120 H100"/><path d="M-30 -110 h50"/></g>`;
  const car = `<g transform="translate(860 ${CURB + 150})">
    <path d="M-300 0 V-90 Q-290 -120 -230 -126 L-150 -210 Q-130 -224 -90 -224 H110 Q150 -224 170 -200 L240 -126 Q300 -120 310 -80 V0 Z" fill="#e0884a" ${ln}/>
    <path d="M-130 -126 L-80 -196 H0 V-126 Z M30 -126 V-196 H110 Q130 -196 140 -180 L180 -126 Z" fill="#bfe4f2" ${thin}/>
    <circle cx="-180" cy="0" r="56" fill="#2b2330"/><circle cx="-180" cy="0" r="24" fill="#c9c0b0"/><circle cx="190" cy="0" r="56" fill="#2b2330"/><circle cx="190" cy="0" r="24" fill="#c9c0b0"/>
    ${rect(280, -80, 26, 22, "#ffe6a8", thin)}<path d="M-300 -50 H310" stroke="${INK}" stroke-width="3" opacity="0.4"/></g>`;
  const leaves = range(40).map((i) => `<ellipse cx="${-1100 + rnd(i, 30) * 3600}" cy="${BASE + 20 + rnd(i, 31) * (CURB - BASE - 30)}" rx="10" ry="5" transform="rotate(${rnd(i, 32) * 180} ${-1100 + rnd(i, 30) * 3600} ${BASE + 20 + rnd(i, 31) * (CURB - BASE - 30)})" fill="${["#e0884a", "#c96a3a", "#f0b43c"][i % 3]}"/>`).join("");
  const fgBush = `<g>${range(6).map((i) => `<circle cx="${1250 + i * 70}" cy="${2050 - rnd(i, 40) * 120}" r="${110 + rnd(i, 41) * 50}" fill="${i % 2 ? "#3f5f4a" : "#355446"}"/>`).join("")}</g>`;
  return [
    { id: "d_trees", z: -89, parallax: 0.85, art: trees },
    { id: "d_bushes", z: -86, art: bushes },
    { id: "d_street", z: -83, art: leaves + mailbox + hydrant + bike },
    { id: "d_car", z: -82, art: car },
    { id: "d_fgBush", z: 62, parallax: 1.3, art: fgBush },
  ];
}

// ------------------------------------------------------------------ quarto
export function bedroomDetails(BASE: number, FLOOR: number): LayerDef[] {
  const cork = `<g transform="translate(330 1040)">${rect(-150, -90, 300, 180, "#c98d55", ln)}${rect(-138, -78, 276, 156, "#e2b47c")}
    ${[[-110, -60, "#fff"], [-30, -66, "#ffd8e2"], [50, -58, "#d8f0ff"], [-90, 10, "#fff6c8"], [20, 6, "#fff"]].map(([x, y, c], i) => `<g transform="translate(${x} ${y}) rotate(${-8 + i * 4})">${rect(0, 0, 64, 52, c as string, thin)}<circle cx="32" cy="4" r="5" fill="#e24c4c"/></g>`).join("")}</g>`;
  const chair = `<g transform="translate(980 ${FLOOR - 40})">
    ${rect(-90, -260, 180, 24, "#c9566a", ln)}${rect(-80, -470, 160, 210, "#d8687a", ln)}
    <path d="M-80 -236 V0 M80 -236 V0" ${ln}/><path d="M-60 -470 q60 120 140 40 l0 140 q-80 40 -140 -20 Z" fill="#4f86b8" ${thin}/></g>`;
  const floorStuff = `${(() => {
    const x = 160, y = FLOOR + 40;
    return range(4).map((i) => rect(x - 60 + rnd(i, 50) * 10, y - 30 - i * 30, 130 - i * 8, 28, ["#e36a5a", "#4fa3a0", "#f0c24a", "#8f7ad0"][i], thin)).join("");
  })()}${backpack(1180, FLOOR + 60, "#e3a33c", 0.95)}
    <g transform="translate(-120 ${FLOOR + 10})"><ellipse cx="0" cy="-60" rx="58" ry="62" fill="#c9a27a" ${ln}/><circle cx="-38" cy="-118" r="22" fill="#c9a27a" ${ln}/><circle cx="38" cy="-118" r="22" fill="#c9a27a" ${ln}/><circle cx="-16" cy="-70" r="6" fill="${INK}"/><circle cx="16" cy="-70" r="6" fill="${INK}"/><ellipse cx="0" cy="-50" rx="12" ry="8" fill="#7a5a4a"/></g>
    <g transform="translate(520 ${FLOOR + 120})"><path d="M-60 0 q0 -30 50 -30 h20 q30 0 30 30 Z" fill="#f2a7b8" ${thin}/><path d="M30 10 q0 -30 50 -30 h20 q30 0 30 30 Z" fill="#f2a7b8" ${thin}/></g>`;
  const sillPlant = `<g transform="translate(200 ${890 + 4})"><path d="M-30 0 L-24 -50 H24 L30 0 Z" fill="#c25f3f" ${thin}/>${range(5).map((i) => `<path d="M0 -48 q${-40 + i * 20} -60 ${-30 + i * 15} -90" stroke="#3f8a4a" stroke-width="10" fill="none" stroke-linecap="round"/>`).join("")}</g>`;
  const fgBedpost = `<g>${rect(-520, 600, 110, 1600, "#8a6a4a", ln)}<circle cx="-465" cy="600" r="70" fill="#a67a52" ${ln}/>
    <path d="M-520 1500 C -200 1460 100 1700 -100 2100 H-700 V1500 Z" fill="#8fb6e8" ${ln}/></g>`;
  return [
    { id: "d_cork", z: -93, art: cork + sillPlant },
    { id: "d_chair", z: -79, art: chair },
    { id: "d_floor", z: -78, art: floorStuff },
    { id: "d_fgBed", z: 62, parallax: 1.3, art: fgBedpost },
  ];
}
