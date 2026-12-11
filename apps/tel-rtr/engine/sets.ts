/**
 * Motor Tel RTR V1 — os três cenários detalhados, desenhados para a tela vertical (1080×1920).
 *
 * Cada cenário é desenhado em perspectiva (ponto de fuga, piso com linhas convergentes, luz de
 * janela) e mais largo que a tela (overscan), para a câmera poder andar, aproximar e cortar sem
 * nunca mostrar a borda. As medidas vêm do elenco: a escala dos atores é fixa por cenário
 * (`ACTOR_SCALE`) e o tamanho do plano é feito pela câmera, nunca aumentando o personagem.
 *
 * Fora do quadro de cada cenário (x ≥ INSERT_X) há um "plano detalhe" desenhado à parte: o
 * bilhete em close, para o corte de inserto.
 */
import type { LayerDef, LightingDef, PropDef } from "@anime-studio/core";
import { bedroomDetails, corridorDetails, streetDetails } from "./set_details";

export const W = 1080;
export const H = 1920;
/** Uma escala para todos os atores de todos os cenários: o tamanho do plano é da câmera. */
export const ACTOR_SCALE = 1.3;
/** Onde fica o plano detalhe do bilhete (fora do cenário, à direita). */
export const INSERT_X = 4200;

export const INK = "#2b2330";
const LINE = 4;
export const ln = `stroke="${INK}" stroke-width="${LINE}" stroke-linejoin="round" stroke-linecap="round"`;
export const thin = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
export const rect = (x: number, y: number, w: number, h: number, fill: string, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
export const poly = (pts: [number, number][], fill: string, extra = "") =>
  `<path d="M${pts.map((p) => p.join(" ")).join(" L")} Z" fill="${fill}" ${extra}/>`;
/** Pseudo-aleatório determinístico (o cenário sai igual em todo render). */
export const rnd = (i: number, k = 1) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export interface TelSet {
  id: string;
  background: string;
  /** y onde os pés pisam. */
  floor: number;
  /** Até onde a câmera pode olhar [x0, y0, x1, y1]. */
  bounds: [number, number, number, number];
  /** Marcas úteis de x para os atores. */
  marks: Record<string, number>;
  layers: LayerDef[];
  props: PropDef[];
  lighting: LightingDef;
}

/** Piso em perspectiva: linhas que fogem para `vp` e linhas transversais cada vez mais juntas. */
export function perspectiveFloor(x0: number, x1: number, top: number, bottom: number, vp: [number, number], fill: string, lineColor: string, n = 24, rows = 9) {
  const lines: string[] = [];
  for (const i of range(n + 1)) {
    const xb = x0 + ((x1 - x0) * i) / n;
    // ponto onde a linha cruza o topo do piso, indo para o ponto de fuga
    const t = (top - bottom) / (vp[1] - bottom);
    const xt = xb + (vp[0] - xb) * t;
    lines.push(`<path d="M${xb.toFixed(1)} ${bottom} L${xt.toFixed(1)} ${top}" stroke="${lineColor}" stroke-width="3"/>`);
  }
  for (const r of range(rows)) {
    const f = Math.pow((r + 1) / (rows + 1), 1.7);
    const y = top + (bottom - top) * f;
    lines.push(`<path d="M${x0} ${y.toFixed(1)} H${x1}" stroke="${lineColor}" stroke-width="${(2 + f * 3).toFixed(1)}"/>`);
  }
  return `${rect(x0, top, x1 - x0, bottom - top, fill)}${lines.join("")}`;
}

/** O plano detalhe do bilhete (inserto), desenhado em x ≥ INSERT_X. */
function noteInsert(text: string[], sign: string, table: string, tableDark: string, light: string): string {
  const cx = INSERT_X + W / 2;
  const cy = H / 2 - 230; // acima da faixa de legenda
  const lines = text
    .map((t, i) => `<text x="${cx}" y="${cy - 90 + i * 120}" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-weight="700" font-size="74" fill="#2d3a6b">${t}</text>`)
    .join("");
  return `<g>
    ${rect(INSERT_X - 200, -200, W + 400, H + 400, table)}
    ${range(14).map((i) => `<path d="M${INSERT_X - 200} ${-150 + i * 160 + rnd(i) * 40} C ${cx - 200} ${-120 + i * 160}, ${cx + 200} ${-180 + i * 160}, ${INSERT_X + W + 200} ${-140 + i * 160}" stroke="${tableDark}" stroke-width="${3 + rnd(i, 2) * 5}" fill="none" opacity="0.55"/>`).join("")}
    <ellipse cx="${cx + 40}" cy="${cy + 60}" rx="520" ry="620" fill="#000" opacity="0.18"/>
    <g transform="rotate(-4 ${cx} ${cy})">
      ${rect(cx - 430, cy - 520, 860, 1040, "#fffaf0", ln)}
      ${range(9).map((i) => `<path d="M${cx - 380} ${cy - 400 + i * 110} H${cx + 380}" stroke="#a8c6e8" stroke-width="3"/>`).join("")}
      <path d="M${cx - 330} ${cy - 520} V${cy + 520}" stroke="#ef8f8f" stroke-width="3"/>
      ${lines}
      <text x="${cx + 260}" y="${cy + 400}" text-anchor="middle" font-family="DejaVu Serif, Georgia, serif" font-style="italic" font-weight="700" font-size="120" fill="#c4403a">${sign}</text>
      <path d="M${cx + 170} ${cy + 430} q 50 30 160 -10" stroke="#c4403a" stroke-width="6" fill="none" stroke-linecap="round"/>
    </g>
    <ellipse cx="${cx - 160}" cy="${cy - 380}" rx="420" ry="300" fill="${light}" opacity="0.18"/>
  </g>`;
}

// ------------------------------------------------------------------------------------------------
// 1. Corredor da escola (manhã)
// ------------------------------------------------------------------------------------------------
export function schoolCorridor(): TelSet {
  const X0 = -900, X1 = 2000;
  const BASE = 1270; // pé dos armários
  const FLOOR = 1520; // pé dos atores
  const VP: [number, number] = [540, 820];
  const lockerW = 124, lockerH = 830;
  const lockerColors = ["#4f86b8", "#4f86b8", "#e3a33c", "#4f86b8", "#4f86b8", "#5aa39a"];

  const wall = `${rect(X0, -200, X1 - X0, BASE + 200, "#f1e6d0")}
    ${rect(X0, 250, X1 - X0, 40, "#d8c8a8")}
    ${range(30).map((i) => `<path d="M${X0 + i * 100} 290 V${BASE}" stroke="#e8dbc0" stroke-width="2"/>`).join("")}
    ${rect(X0, -200, X1 - X0, 250, "#e6dcc8")}
    ${range(12).map((i) => {
      const x = X0 + 120 + i * 260;
      return `${rect(x, 70, 190, 34, "#fffbe9", thin)}${rect(x + 10, 104, 170, 10, "#c8bba0")}`;
    }).join("")}`;

  // Fileira de armários com portas, frisos de ventilação, puxadores, números.
  const lockers = (from: number, to: number) => {
    const out: string[] = [];
    let k = 0;
    for (let x = from; x + lockerW <= to; x += lockerW, k++) {
      const c = lockerColors[k % lockerColors.length];
      const top = BASE - lockerH;
      out.push(`<g>
        ${rect(x, top, lockerW, lockerH, c, ln)}
        ${rect(x + 12, top + 14, lockerW - 24, lockerH - 60, "#000", 'opacity="0.06"')}
        ${range(5).map((v) => `<path d="M${x + 30} ${top + 40 + v * 18} H${x + lockerW - 30}" stroke="${INK}" stroke-width="3" opacity="0.55"/>`).join("")}
        ${range(5).map((v) => `<path d="M${x + 30} ${top + lockerH - 170 + v * 18} H${x + lockerW - 30}" stroke="${INK}" stroke-width="3" opacity="0.55"/>`).join("")}
        ${rect(x + lockerW - 34, top + 380, 14, 64, "#d9dde2", thin)}
        ${rect(x + 38, top + 160, 48, 30, "#fff6dc", thin)}
        <text x="${x + 62}" y="${top + 182}" text-anchor="middle" font-family="DejaVu Sans, Arial" font-size="20" font-weight="700" fill="${INK}">${101 + k}</text>
        <path d="M${x + 6} ${top + 6} V${BASE - 6}" stroke="#fff" stroke-width="4" opacity="0.25"/>
      </g>`);
    }
    return out.join("");
  };

  // Quadro de avisos e relógio acima dos armários; faixa da feira de ciências.
  const decor = `<g>
    ${rect(-520, 175, 360, 210, "#c98d55", ln)}${rect(-505, 190, 330, 180, "#e9c79a")}
    ${rect(-480, 205, 90, 70, "#fff", thin)}${rect(-375, 215, 110, 80, "#ffd8e2", thin)}${rect(-250, 200, 60, 90, "#d8f0ff", thin)}
    <circle cx="-430" cy="205" r="7" fill="#e24c4c"/><circle cx="-320" cy="215" r="7" fill="#3c8de2"/>
    <g transform="translate(980 285)"><circle r="62" fill="#fffdf6" ${ln}/><circle r="50" fill="none" stroke="#c9c0b0" stroke-width="3"/>
      ${range(12).map((i) => `<path d="M${(Math.cos((i * Math.PI) / 6) * 42).toFixed(1)} ${(Math.sin((i * Math.PI) / 6) * 42).toFixed(1)} L${(Math.cos((i * Math.PI) / 6) * 50).toFixed(1)} ${(Math.sin((i * Math.PI) / 6) * 50).toFixed(1)}" stroke="${INK}" stroke-width="3"/>`).join("")}
      <path d="M0 0 L0 -36 M0 0 L26 8" ${ln}/><circle r="5" fill="${INK}"/></g>
    <g transform="translate(330 330) rotate(-2)">
      <path d="M-260 -60 H260 L235 0 L260 60 H-260 L-235 0 Z" fill="#e8574b" ${ln}/>
      <text x="0" y="16" text-anchor="middle" font-family="DejaVu Sans, Arial" font-weight="800" font-size="46" fill="#fff8e6">FEIRA DE CIÊNCIAS</text>
    </g>
  </g>`;

  // Abertura para o corredor lateral em perspectiva (profundidade), com janela de luz no fundo.
  const opening = (() => {
    const x0 = 1255, x1 = 1610, top = 380;
    const ix0 = 1365, ix1 = 1505, itop = 600, ibase = 1080;
    return `<g>
      ${poly([[x0, top], [x1, top], [x1, BASE], [x0, BASE]], "#cdbf9f")}
      ${poly([[x0, top], [ix0, itop], [ix0, ibase], [x0, BASE]], "#d9caa6")}
      ${poly([[x1, top], [ix1, itop], [ix1, ibase], [x1, BASE]], "#c2b391")}
      ${poly([[x0, top], [x1, top], [ix1, itop], [ix0, itop]], "#e3d7bc")}
      ${poly([[x0, BASE], [x1, BASE], [ix1, ibase], [ix0, ibase]], "#b9a98a")}
      ${rect(ix0, itop, ix1 - ix0, ibase - itop, "#fff1c4")}
      ${rect(ix0 + 20, itop + 30, ix1 - ix0 - 40, 260, "#bfe6f6", thin)}
      <path d="M${(ix0 + ix1) / 2} ${itop + 30} V${itop + 290}" ${thin}/>
      ${range(4).map((i) => `${poly([[x0 + 20 + i * 4, 470 + i * 150], [x0 + 70 + i * 22, 500 + i * 130], [x0 + 70 + i * 22, 600 + i * 120], [x0 + 20 + i * 4, 600 + i * 150]], "#5aa39a", thin)}`).join("")}
      <path d="M${x0} ${top} V${BASE} M${x1} ${top} V${BASE} M${x0} ${top} H${x1}" ${ln}/>
    </g>`;
  })();

  // Janelas altas com luz da manhã entrando em feixes (lado esquerdo).
  const windows = `<g>
    ${[-860, -620].map((x) => `${rect(x, 360, 190, 560, "#cfeefa", ln)}<path d="M${x + 95} 360 V920 M${x} 640 H${x + 190}" ${thin}/>${rect(x - 10, 920, 210, 22, "#fffaf0", thin)}`).join("")}
  </g>`;
  const beams = `<g opacity="0.22">${[-860, -620].map((x) => poly([[x, 380], [x + 190, 380], [x + 760, FLOOR + 60], [x + 330, FLOOR + 60]], "#fff3c2")).join("")}</g>`;

  const floor = perspectiveFloor(X0, X1, BASE, H + 200, VP, "#cfc4b6", "#bdb1a2", 36, 10);
  // Reflexos dos armários no piso encerado.
  const reflections = `<g opacity="0.16">${range(18).map((i) => rect(-200 + i * lockerW, BASE + 4, lockerW - 30, 120 - (i % 3) * 20, lockerColors[i % lockerColors.length])).join("")}</g>`;
  const baseboard = `${rect(X0, BASE - 16, X1 - X0, 22, "#7a6a58")}<path d="M${X0} ${BASE} H${X1}" ${ln}/>`;

  // Primeiro plano: um bebedouro e uma planta, mais perto da câmera (parallax > 1).
  const fg = `<g>
    <g transform="translate(-260 ${FLOOR + 330})">
      <path d="M-90 0 L-70 -230 H70 L90 0 Z" fill="#c25f3f" ${ln}/>
      ${range(9).map((i) => `<path d="M0 -220 Q ${-160 + i * 40} ${-520 - rnd(i) * 160} ${-240 + i * 60} ${-430 - rnd(i, 3) * 180}" stroke="#3f8a4a" stroke-width="34" fill="none" stroke-linecap="round"/>`).join("")}
      ${range(9).map((i) => `<path d="M0 -220 Q ${-160 + i * 40} ${-520 - rnd(i) * 160} ${-240 + i * 60} ${-430 - rnd(i, 3) * 180}" stroke="${INK}" stroke-width="3" fill="none" opacity="0.5"/>`).join("")}
    </g>
  </g>`;

  return {
    id: "corredor",
    background: "#f1e6d0",
    floor: FLOOR,
    bounds: [X0 + 60, -180, INSERT_X + W + 150, H + 180],
    marks: { locker: 330, center: 760, davi: 1210 },
    layers: [
      { id: "wall", z: -100, art: wall },
      { id: "windows", z: -95, art: windows },
      { id: "opening", z: -94, art: opening },
      { id: "decor", z: -92, art: decor },
      { id: "floor", z: -90, art: floor + reflections },
      { id: "lockers", z: -80, art: lockers(-420, 1250) + lockers(1610, 2000) },
      { id: "baseboard", z: -79, art: baseboard },
      { id: "beams", z: -70, art: beams },
      { id: "fg", z: 60, parallax: 1.25, art: fg },
      ...corridorDetails(BASE, FLOOR),
      { id: "insert", z: -60, art: noteInsert([], "D.", "#5f86b0", "#4f749c", "#ffffff") },
    ],
    props: [],
    lighting: {
      lights: [
        { id: "win", type: "point", x: -520, y: 640, radius: 900, glow: 0.35, color: "#fff1c8" },
        { id: "key", type: "directional", angle: 35, glow: 0 },
      ],
      shading: { light: "key", color: "#5b4a7a", opacity: 0.22, rim: "#fff3d6", rimOpacity: 0.45, offset: 5 },
      grade: { color: "#ffd9a0", opacity: 0.1 },
      vignette: { color: "#2a1d30", opacity: 0.28 },
    },
  };
}

// ------------------------------------------------------------------------------------------------
// 2. Rua do bairro ao pôr do sol
// ------------------------------------------------------------------------------------------------
export function sunsetStreet(): TelSet {
  const X0 = -1200, X1 = 2600;
  const HORIZON = 1060;
  const BASE = 1320; // pé das casas e do muro
  const FLOOR = 1500; // calçada onde os atores andam
  const CURB = 1610;

  const sky = `<defs><linearGradient id="telSunsetSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3a3f86"/><stop offset="0.38" stop-color="#8a5aa6"/>
      <stop offset="0.66" stop-color="#f07a64"/><stop offset="0.86" stop-color="#ffb46a"/><stop offset="1" stop-color="#ffe0a0"/></linearGradient>
      <radialGradient id="telSun"><stop offset="0" stop-color="#fff6d8"/><stop offset="0.45" stop-color="#ffe09a"/><stop offset="1" stop-color="#ffb46a" stop-opacity="0"/></radialGradient></defs>
    ${rect(-400, -300, W + 800, HORIZON + 400, "url(#telSunsetSky)")}
    <circle cx="700" cy="${HORIZON - 70}" r="330" fill="url(#telSun)"/>
    <circle cx="700" cy="${HORIZON - 70}" r="105" fill="#fff4cf"/>
    ${range(7).map((i) => `<path d="M${-300 + i * 230 + rnd(i) * 80} ${220 + rnd(i, 2) * 420} q 60 -40 130 -6 q 50 -40 110 4 q 60 -10 80 26 z" fill="#ffc0a8" opacity="${(0.45 + rnd(i, 4) * 0.35).toFixed(2)}"/>`).join("")}
    ${range(5).map((i) => `<path d="M${120 + i * 70} ${380 + rnd(i, 9) * 80} q 10 -10 20 0 q 10 -10 20 0" stroke="#3a2a4a" stroke-width="4" fill="none"/>`).join("")}`;

  // Silhueta de cidade ao longe (parallax baixo).
  const city = `<g fill="#6a4a86" opacity="0.9">${range(26).map((i) => {
    const x = -600 + i * 95, h = 120 + rnd(i, 5) * 260;
    return rect(x, HORIZON - h, 80 + rnd(i, 6) * 30, h + 40, i % 3 ? "#6a4a86" : "#5d4079");
  }).join("")}${range(40).map((i) => rect(-560 + rnd(i, 7) * 2400, HORIZON - 40 - rnd(i, 8) * 260, 10, 14, "#ffd88a", 'opacity="0.8"')).join("")}</g>
    ${rect(-600, HORIZON - 10, 2600, 60, "#57406f")}`;

  // Fileira de casas com telhado, janelas acesas, portas, muros e grades.
  const houses = (() => {
    const palette = [["#f2b8a2", "#b85b4a"], ["#a9d3c4", "#5f8f7e"], ["#f4d88c", "#c08f3c"], ["#c9b6e4", "#7b67a6"], ["#f5c7b8", "#a6524a"], ["#b7d0ea", "#5d7ba3"]];
    const out: string[] = [];
    let x = X0 + 40;
    let i = 0;
    while (x < X1 - 300) {
      const w = 460 + rnd(i, 11) * 160;
      const h = 430 + rnd(i, 12) * 140;
      const [wallC, roofC] = palette[i % palette.length];
      const top = BASE - h;
      const winY = top + 110;
      out.push(`<g>
        ${rect(x, top, w, h, wallC, ln)}
        ${poly([[x - 30, top + 4], [x + w / 2, top - 170], [x + w + 30, top + 4]], roofC, ln)}
        ${range(6).map((r) => `<path d="M${x - 10 + r * 6} ${top - 10 - r * 26} L${x + w + 10 - r * 6} ${top - 10 - r * 26}" stroke="#000" stroke-width="2" opacity="0.12"/>`).join("")}
        ${rect(x + 50, winY, 130, 120, "#ffd98a", ln)}<path d="M${x + 115} ${winY} V${winY + 120} M${x + 50} ${winY + 60} H${x + 180}" ${thin}/>
        ${rect(x + w - 180, winY, 130, 120, rnd(i, 13) > 0.4 ? "#ffd98a" : "#7c6a9a", ln)}<path d="M${x + w - 115} ${winY} V${winY + 120} M${x + w - 180} ${winY + 60} H${x + w - 50}" ${thin}/>
        ${rect(x + w / 2 - 60, BASE - 230, 120, 230, roofC, ln)}<circle cx="${x + w / 2 + 34}" cy="${BASE - 115}" r="7" fill="#ffe7a8"/>
        ${rect(x + w / 2 - 80, BASE - 250, 160, 20, "#fff4e0", thin)}
        ${rect(x + w - 70, top - 120, 44, 90, "#8a6a5a", thin)}
      </g>`);
      x += w + 90;
      i++;
    }
    return out.join("");
  })();

  // Muro baixo com grade e postes com fiação (entre as casas e a calçada).
  const fence = `${rect(X0, BASE - 90, X1 - X0, 90, "#e7d6c0", ln)}
    ${range(80).map((i) => `<path d="M${X0 + 20 + i * 48} ${BASE - 90} V${BASE - 200}" stroke="${INK}" stroke-width="5"/>`).join("")}
    <path d="M${X0} ${BASE - 190} H${X1}" stroke="${INK}" stroke-width="6"/>`;
  const poles = [-700, 380, 1460, 2400];
  const poleArt = `${poles.map((x) => `${rect(x - 14, 240, 28, FLOOR - 230, "#5b4a5a", ln)}${rect(x - 90, 300, 180, 18, "#5b4a5a", thin)}
      <path d="M${x} 250 q 90 -10 130 30" stroke="${INK}" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M${x + 110} 272 h50 l-6 24 h-38 z" fill="#ffe6a8" ${thin}/>`).join("")}
    ${poles.slice(0, -1).map((x, k) => `<path d="M${x + 80} 308 Q ${(x + poles[k + 1]) / 2} 420 ${poles[k + 1] - 80} 308 M${x - 80} 308 Q ${(x + poles[k + 1]) / 2} 440 ${poles[k + 1] + 80} 308" stroke="#2b2330" stroke-width="3" fill="none"/>`).join("")}`;

  const ground = `${rect(X0, BASE, X1 - X0, CURB - BASE, "#d7c3b2")}
    ${range(60).map((i) => `<path d="M${X0 + i * 70} ${BASE} L${X0 + i * 70 - 40} ${CURB}" stroke="#c4ae9b" stroke-width="3"/>`).join("")}
    <path d="M${X0} ${BASE + 120} H${X1}" stroke="#c4ae9b" stroke-width="3"/>
    ${rect(X0, CURB, X1 - X0, 36, "#b49c8c", ln)}
    ${perspectiveFloor(X0, X1, CURB + 36, H + 260, [540, 900], "#5f5470", "#574c66", 28, 4)}
    ${range(14).map((i) => rect(X0 + 60 + i * 300, 1800, 170, 20, "#f4e2a8", 'opacity="0.85"')).join("")}
    <g opacity="0.25">${range(14).map((i) => rect(X0 + 60 + i * 300, CURB + 50, 220, 6, "#ffb46a")).join("")}</g>`;

  // Primeiro plano: galhos de árvore entrando pelo canto (profundidade).
  const fgTree = `<g>
    <path d="M-260 -200 C -60 200 -140 480 -330 760" stroke="#4a3040" stroke-width="70" fill="none" stroke-linecap="round"/>
    ${range(14).map((i) => `<ellipse cx="${-260 + rnd(i, 21) * 520}" cy="${-120 + rnd(i, 22) * 520}" rx="${120 + rnd(i, 23) * 90}" ry="${90 + rnd(i, 24) * 60}" fill="${i % 2 ? "#5a3f6a" : "#6f4a73"}"/>`).join("")}
  </g>`;

  return {
    id: "rua",
    background: "#f07a64",
    floor: FLOOR,
    bounds: [X0 + 60, -260, X1 - 60, H + 220],
    marks: { start: -150, end: 1250 },
    layers: [
      { id: "sky", z: -100, parallax: 0.08, art: sky },
      { id: "city", z: -95, parallax: 0.35, art: city },
      { id: "houses", z: -90, parallax: 0.85, art: houses },
      { id: "fence", z: -85, art: fence },
      { id: "ground", z: -84, art: ground },
      { id: "poles", z: -80, art: poleArt },
      { id: "fgTree", z: 60, parallax: 1.3, art: fgTree },
      ...streetDetails(BASE, FLOOR, CURB),
    ],
    props: [],
    lighting: {
      lights: [
        { id: "sun", type: "point", x: 700, y: HORIZON - 70, radius: 1100, glow: 0.42, color: "#ffb46a" },
        ...poles.map((x, k) => ({ id: `lamp${k}`, type: "point" as const, x: x + 135, y: 300, radius: 260, glow: 0.35, color: "#ffe6a8" })),
        { id: "key", type: "directional", angle: -30, glow: 0 },
      ],
      shading: { light: "key", color: "#4a2e6a", opacity: 0.3, rim: "#ffc27a", rimOpacity: 0.7, offset: 6 },
      grade: { color: "#ffb86b", opacity: 0.14 },
      vignette: { color: "#2a1238", opacity: 0.35 },
    },
  };
}

// ------------------------------------------------------------------------------------------------
// 3. Quarto da Lia à noite
// ------------------------------------------------------------------------------------------------
export function bedroomNight(): TelSet {
  const X0 = -900, X1 = 1900;
  const BASE = 1260;
  const FLOOR = 1500;
  const VP: [number, number] = [540, 860];

  const wall = `${rect(X0, -200, X1 - X0, BASE + 200, "#5d6aa8")}
    ${range(40).map((i) => `<path d="M${X0 + i * 72} -200 V${BASE}" stroke="#6774b2" stroke-width="20"/>`).join("")}
    ${range(40).map((i) => range(8).map((j) => `<circle cx="${X0 + 36 + i * 72}" cy="${40 + j * 150 + (i % 2) * 75}" r="6" fill="#7f8bc6"/>`).join("")).join("")}
    ${rect(X0, BASE - 26, X1 - X0, 30, "#3b3f6e")}<path d="M${X0} ${BASE} H${X1}" ${ln}/>`;

  // Janela com lua, estrelas e prédios ao longe; cortinas.
  const win = (() => {
    const x = 70, y = 330, w = 440, h = 560;
    return `<g>
      <defs><linearGradient id="telNightSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10163f"/><stop offset="1" stop-color="#2d3b7a"/></linearGradient></defs>
      ${rect(x, y, w, h, "url(#telNightSky)", ln)}
      <circle cx="${x + 300}" cy="${y + 140}" r="64" fill="#fff3c8"/><circle cx="${x + 326}" cy="${y + 122}" r="58" fill="#1a2356"/>
      ${range(16).map((i) => `<circle cx="${x + 20 + rnd(i, 31) * (w - 40)}" cy="${y + 20 + rnd(i, 32) * 300}" r="${2 + rnd(i, 33) * 3}" fill="#fffbe0"/>`).join("")}
      ${range(7).map((i) => rect(x + i * 64, y + h - 120 - rnd(i, 34) * 120, 56, 260, "#1d2452")).join("")}
      ${range(10).map((i) => rect(x + 14 + rnd(i, 35) * (w - 30), y + h - 90 - rnd(i, 36) * 120, 10, 14, "#ffd98a")).join("")}
      <path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" stroke="#e8e0cf" stroke-width="12"/>
      ${rect(x - 20, y + h, w + 40, 26, "#e8e0cf", thin)}
      <path d="M${x - 70} ${y - 50} C ${x - 20} ${y + 200}, ${x - 80} ${y + 420}, ${x - 30} ${y + h + 120} L${x - 130} ${y + h + 120} C ${x - 150} ${y + 300}, ${x - 110} ${y + 100}, ${x - 140} ${y - 50} Z" fill="#c9566a" ${ln}/>
      <path d="M${x + w + 70} ${y - 50} C ${x + w + 20} ${y + 200}, ${x + w + 80} ${y + 420}, ${x + w + 30} ${y + h + 120} L${x + w + 130} ${y + h + 120} C ${x + w + 150} ${y + 300}, ${x + w + 110} ${y + 100}, ${x + w + 140} ${y - 50} Z" fill="#c9566a" ${ln}/>
      ${rect(x - 170, y - 70, w + 340, 26, "#8a6a4a", thin)}
    </g>`;
  })();

  // Prateleira com livros, pôster, cordão de luzinhas.
  const shelf = `<g>
    ${rect(640, 470, 380, 22, "#a67a52", ln)}
    ${range(9).map((i) => rect(660 + i * 36, 470 - (90 + rnd(i, 41) * 50), 30, 90 + rnd(i, 41) * 50, ["#e36a5a", "#f0c24a", "#4fa3a0", "#8f7ad0", "#f2eee6"][i % 5], thin)).join("")}
    <g transform="translate(760 760) rotate(3)">${rect(-120, -150, 240, 300, "#f6e8c8", ln)}
      <circle cx="0" cy="-30" r="70" fill="#f0a040" ${thin}/><path d="M-90 30 Q 0 -60 90 30" stroke="#4fa3a0" stroke-width="10" fill="none"/>
      <text x="0" y="110" text-anchor="middle" font-family="DejaVu Sans, Arial" font-weight="800" font-size="34" fill="${INK}">ESPAÇO</text></g>
    <path d="M-300 120 Q 300 230 1500 120" stroke="#2b2330" stroke-width="3" fill="none"/>
    ${range(18).map((i) => {
      const t = i / 17, x = -300 + t * 1800, y = 120 + Math.sin(t * Math.PI) * 82;
      return `<circle cx="${x.toFixed(0)}" cy="${(y + 14).toFixed(0)}" r="11" fill="${["#ffd27a", "#ff9fb2", "#9fe0ff"][i % 3]}"/>`;
    }).join("")}
  </g>`;

  const floor = perspectiveFloor(X0, X1, BASE, H + 200, VP, "#8a5f48", "#774f3b", 30, 8);
  const rug = `<ellipse cx="560" cy="${FLOOR + 30}" rx="520" ry="120" fill="#d87a8a" ${ln}/>
    <ellipse cx="560" cy="${FLOOR + 30}" rx="430" ry="88" fill="none" stroke="#f5c0c8" stroke-width="10"/>`;

  // Escrivaninha com luminária, caneca, cadernos; cama à esquerda.
  const desk = `<g>
    ${rect(620, 900, 460, 34, "#b98557", ln)}
    ${rect(640, 934, 30, BASE - 934, "#9a6b44", ln)}${rect(1030, 934, 30, BASE - 934, "#9a6b44", ln)}
    ${rect(860, 934, 170, 170, "#a87750", ln)}<circle cx="945" cy="1020" r="8" fill="#ffe2a8"/>
    <g transform="translate(980 900)"><path d="M-40 0 H40 L30 -16 H-30 Z" fill="#3c4a7a" ${thin}/>
      <path d="M0 -16 L-50 -150 L30 -230" stroke="#3c4a7a" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="M10 -260 L90 -200 L40 -170 Z" fill="#f0c24a" ${ln}/></g>
    ${rect(680, 868, 120, 32, "#e36a5a", thin)}${rect(690, 842, 110, 26, "#4fa3a0", thin)}
    <g transform="translate(840 900)"><path d="M-22 0 V-56 H22 V0 Z" fill="#f2eee6" ${thin}/><path d="M22 -44 q 22 4 0 30" stroke="${INK}" stroke-width="4" fill="none"/></g>
  </g>`;
  const bed = `<g>
    ${rect(-820, 1000, 620, 260, "#e9e2f2", ln)}
    ${rect(-830, 900, 40, 360, "#a67a52", ln)}
    <path d="M-790 1000 Q -620 940 -420 1000 Q -320 1030 -200 1000 V1180 H-790 Z" fill="#8fb6e8" ${ln}/>
    ${rect(-780, 940, 170, 70, "#fff8f0", thin)}
  </g>`;

  return {
    id: "quarto",
    background: "#5d6aa8",
    floor: FLOOR,
    bounds: [X0 + 60, -180, INSERT_X + W + 150, H + 180],
    marks: { desk: 720, center: 540 },
    layers: [
      { id: "wall", z: -100, art: wall },
      { id: "window", z: -95, art: win },
      { id: "shelf", z: -94, art: shelf },
      { id: "floor", z: -90, art: floor + rug },
      { id: "bed", z: -85, art: bed },
      { id: "desk", z: -80, art: desk },
      ...bedroomDetails(BASE, FLOOR),
      { id: "insert", z: -60, art: noteInsert(["QUER SER MINHA", "DUPLA NA FEIRA", "DE CIÊNCIAS?"], "— D.", "#a87750", "#8f6440", "#ffd98a") },
    ],
    props: [],
    lighting: {
      ambient: { color: "#1c1f55", opacity: 0.42 },
      lights: [
        { id: "lamp", type: "point", x: 1060, y: 720, radius: 760, glow: 0.42, color: "#ffd98a" },
        { id: "moon", type: "point", x: 370, y: 470, radius: 520, glow: 0.25, color: "#bcd0ff" },
        { id: "insertLight", type: "point", x: INSERT_X + 400, y: 700, radius: 1400, glow: 0.2, color: "#ffd98a" },
        { id: "key", type: "directional", angle: 20, glow: 0 },
      ],
      shading: { light: "key", color: "#1c1f55", opacity: 0.3, rim: "#ffd98a", rimOpacity: 0.6, offset: 6 },
      grade: { color: "#7a6ad0", opacity: 0.08 },
      vignette: { color: "#0d0a24", opacity: 0.4 },
    },
  };
}

export const SETS = { corredor: schoolCorridor, rua: sunsetStreet, quarto: bedroomNight };
