/**
 * Episódio "Os espelhos mostram o amanhã" — os cenários novos, no mesmo desenho dos cenários do
 * motor Tel RTR (tinta única, cor chapada, perspectiva com ponto de fuga, camadas com parallax,
 * overscan para a câmera andar):
 *  1. bairro de manhã — casas coloridas, céu claro, e a casa do Seu Bento com a janela aberta (ele
 *     aparece lá dentro, na frente de um espelho oval: a fachada é uma camada na frente dos atores);
 *  2. rua principal — lojas com vitrines e espelhos (barbearia, loja de roupas, loja de espelhos,
 *     ótica, café, floricultura); `panico` escurece a luz para a cena da fuga;
 *  3. quarto do Tel de manhã — cama, escrivaninha, janela, armário, porta e o espelho grande;
 *  4. praça principal — torre do relógio, o espelho antigo enorme num pedestal, espelhos menores
 *     nas fachadas, luz dramática de fim de tarde.
 * Cada vidro de espelho é exportado (MIRRORS) para o sistema de espelhos (engine/mirrors.ts), que
 * desenha o vidro, o reflexo, as rachaduras e o estouro por cima do cenário.
 */
import type { LayerDef } from "@anime-studio/core";
import { TELCAM_LAYER } from "./post";
import { INK, type TelSet, ln, perspectiveFloor, poly, range, rect, rnd, thin } from "./sets";

export const FLOOR = 1500;

export interface Glass {
  x: number;
  y: number;
  w: number;
  h: number;
  shape?: "rect" | "arch" | "oval";
}

const f = (n: number) => n.toFixed(1);
const txt = (x: number, y: number, s: string, size: number, fill: string, extra = "") =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-weight="800" font-size="${size}" fill="${fill}" ${extra}>${s}</text>`;

/** Moldura em volta de um vidro (o vidro em si é do sistema de espelhos). */
function frame(g: Glass, color: string, width = 26, ornate = false): string {
  const { x, y, w, h } = g;
  const shape = g.shape ?? "rect";
  const backing = shape === "oval"
    ? `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2}" ry="${h / 2}" fill="#bcd6ee"/>`
    : shape === "arch"
      ? `<path d="M${x} ${y + h} V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V${y + h} Z" fill="#bcd6ee"/>`
      : rect(x, y, w, h, "#bcd6ee");
  let out = "";
  if (shape === "oval") {
    out += `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2 + width}" ry="${h / 2 + width}" fill="${color}" ${ln}/>`;
  } else if (shape === "arch") {
    out += `<path d="M${x - width} ${y + h + width} V${y + w / 2} A${w / 2 + width} ${w / 2 + width} 0 0 1 ${x + w + width} ${y + w / 2} V${y + h + width} Z" fill="${color}" ${ln}/>`;
  } else {
    out += rect(x - width, y - width, w + 2 * width, h + 2 * width, color, ln);
  }
  if (ornate) {
    // volutas e pedras no alto e nos cantos
    const cx = x + w / 2;
    out += `<path d="M${cx - 90} ${y - width + 6} q 45 -80 90 -90 q 45 10 90 90" fill="${color}" ${ln}/>`;
    out += `<circle cx="${cx}" cy="${y - width - 70}" r="24" fill="#8fd3e8" ${ln}/>`;
    out += range(6).map((i) => `<circle cx="${f(x - width / 2)}" cy="${f(y + w / 2 + i * ((h - w / 2) / 5))}" r="7" fill="#fff1b0" opacity="0.8"/><circle cx="${f(x + w + width / 2)}" cy="${f(y + w / 2 + i * ((h - w / 2) / 5))}" r="7" fill="#fff1b0" opacity="0.8"/>`).join("");
  }
  return out + backing;
}

// ------------------------------------------------------------------------------------------------
// Vidros de todos os espelhos (coordenadas de cena)
// ------------------------------------------------------------------------------------------------
export const MIRRORS = {
  /** Espelho oval na sala do Seu Bento (visto pela janela). */
  bento: { x: 1975, y: 930, w: 150, h: 230, shape: "oval" },
  /** Rua principal. */
  barbearia: { x: -1170, y: 700, w: 330, h: 560 },
  modas: { x: 620, y: 860, w: 190, h: 600 },
  loja1: { x: 1030, y: 760, w: 200, h: 470, shape: "arch" },
  loja2: { x: 1290, y: 780, w: 220, h: 420, shape: "oval" },
  loja3: { x: 1570, y: 760, w: 200, h: 470, shape: "arch" },
  otica: { x: 2090, y: 760, w: 260, h: 470 },
  cafe: { x: 2860, y: 760, w: 240, h: 380, shape: "oval" },
  flor: { x: 3600, y: 740, w: 230, h: 500, shape: "arch" },
  /** Quarto do Tel: o espelho grande de pé. */
  quarto: { x: 470, y: 640, w: 270, h: 800 },
  /** Praça: o espelho antigo e os menores das fachadas. */
  praca: { x: 220, y: 250, w: 620, h: 1170, shape: "arch" },
  pracaA: { x: -830, y: 640, w: 180, h: 280, shape: "oval" },
  pracaB: { x: -480, y: 620, w: 170, h: 320, shape: "arch" },
  pracaC: { x: 1330, y: 640, w: 180, h: 280, shape: "oval" },
  pracaD: { x: 1720, y: 620, w: 170, h: 320, shape: "arch" },
} satisfies Record<string, Glass>;

// ------------------------------------------------------------------------------------------------
// Peças comuns
// ------------------------------------------------------------------------------------------------
function daySky(id: string, x0: number, x1: number, y0: number, y1: number, top = "#7cc6f0", bottom = "#fff1d6"): string {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
    ${rect(x0, y0, x1 - x0, y1 - y0, `url(#${id})`)}
    ${range(8).map((i) => {
      const cx = x0 + 200 + i * ((x1 - x0) / 8) + rnd(i, 3) * 120, cy = y0 + 220 + rnd(i, 4) * 380;
      return `<g fill="#ffffff" opacity="${(0.75 + rnd(i, 5) * 0.25).toFixed(2)}"><ellipse cx="${cx}" cy="${cy}" rx="120" ry="44"/><ellipse cx="${cx - 60}" cy="${cy + 6}" rx="70" ry="34"/><ellipse cx="${cx + 50}" cy="${cy - 22}" rx="80" ry="46"/></g>`;
    }).join("")}`;
}

function tree(x: number, base: number, s = 1, leaf = "#4f9a5a", leaf2 = "#3f8a4a"): string {
  return `<g>
    <path d="M${x - 22 * s} ${base} L${x - 14 * s} ${base - 260 * s} L${x + 14 * s} ${base - 260 * s} L${x + 22 * s} ${base} Z" fill="#7a5238" ${ln}/>
    ${range(7).map((i) => `<circle cx="${f(x + (rnd(i, 51) - 0.5) * 220 * s)}" cy="${f(base - 300 * s - rnd(i, 52) * 200 * s)}" r="${f((80 + rnd(i, 53) * 50) * s)}" fill="${i % 2 ? leaf : leaf2}" ${ln}/>`).join("")}
  </g>`;
}

function lamp(x: number, base: number, top: number, color = "#3b3550"): string {
  return `${rect(x - 12, top, 24, base - top, color, ln)}${rect(x - 24, base - 30, 48, 30, color, ln)}
    <path d="M${x - 40} ${top} L${x - 28} ${top - 70} H${x + 28} L${x + 40} ${top} Z" fill="#ffe7a0" ${ln}/>
    <path d="M${x - 46} ${top - 70} H${x + 46} L${x} ${top - 110} Z" fill="${color}" ${ln}/>`;
}

function pigeon(x: number, y: number, k = 1): string {
  return `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="0" rx="26" ry="16" fill="#9aa0b4" ${thin}/><circle cx="20" cy="-14" r="11" fill="#9aa0b4" ${thin}/><path d="M30 -14 l10 3 l-10 3 z" fill="#e8a040"/><circle cx="23" cy="-16" r="2.4" fill="${INK}"/><path d="M-6 14 v12 M6 14 v12" stroke="#e8a040" stroke-width="3"/></g>`;
}

// ------------------------------------------------------------------------------------------------
// 1. Bairro de manhã (gancho)
// ------------------------------------------------------------------------------------------------
export function bairroManha(): TelSet {
  const X0 = -1400, X1 = 3400;
  const BASE = 1330;
  const CURB = 1620;
  const sky = daySky("telMorningSky", -600, W2(), -400, 1200, "#6fc0ee", "#fff0d2") +
    `<circle cx="120" cy="150" r="150" fill="#fff3c0" opacity="0.6"/><circle cx="120" cy="150" r="86" fill="#fff8de"/>`;
  const far = `<g>${range(30).map((i) => {
    const x = -800 + i * 110, h = 180 + rnd(i, 6) * 300;
    return rect(x, 1060 - h, 96, h + 60, ["#b9d3e8", "#a9c5e0", "#c4d8ea"][i % 3]);
  }).join("")}
    ${rect(1180, 520, 120, 560, "#9fbbd8")}<path d="M1160 520 L1240 380 L1320 520 Z" fill="#9fbbd8"/><circle cx="1240" cy="600" r="40" fill="#e6eef6"/>
    ${range(40).map((i) => rect(-760 + rnd(i, 7) * 3200, 820 + rnd(i, 8) * 200, 12, 16, "#e8f2fa")).join("")}</g>`;

  // Fileira de casas coloridas; a casa do Bento (1500..2350) é desenhada à parte (fachada na frente).
  const palette = [["#f6b9a6", "#c0564a"], ["#a6dccb", "#4f8f7e"], ["#f7dd8a", "#c48f36"], ["#cdb8ea", "#7a64a8"], ["#b4d4f0", "#4f73a6"], ["#f8c6d8", "#b0507a"]];
  const house = (x: number, w: number, h: number, i: number) => {
    const [wallC, roofC] = palette[i % palette.length];
    const top = BASE - h;
    const winY = top + 100;
    return `<g>
      ${rect(x, top, w, h, wallC, ln)}
      ${poly([[x - 34, top + 4], [x + w / 2, top - 180], [x + w + 34, top + 4]], roofC, ln)}
      ${range(6).map((r) => `<path d="M${x - 14 + r * 6} ${top - 12 - r * 27} L${x + w + 14 - r * 6} ${top - 12 - r * 27}" stroke="#000" stroke-width="2" opacity="0.12"/>`).join("")}
      ${rect(x + 50, winY, 130, 130, "#dff3ff", ln)}<path d="M${x + 115} ${winY} V${winY + 130} M${x + 50} ${winY + 65} H${x + 180}" ${thin}/>
      ${rect(x + 40, winY + 130, 150, 34, "#e86a5a", thin)}${range(5).map((k) => `<circle cx="${x + 58 + k * 28}" cy="${winY + 128}" r="12" fill="${["#ffd84a", "#ff8fb0", "#ffffff"][k % 3]}" ${thin}/>`).join("")}
      ${rect(x + w - 180, winY, 130, 130, "#dff3ff", ln)}<path d="M${x + w - 115} ${winY} V${winY + 130} M${x + w - 180} ${winY + 65} H${x + w - 50}" ${thin}/>
      ${rect(x + w / 2 - 65, BASE - 250, 130, 250, roofC, ln)}<circle cx="${x + w / 2 + 38}" cy="${BASE - 125}" r="8" fill="#ffe7a8"/>
      ${rect(x + w / 2 - 85, BASE - 270, 170, 20, "#fff4e0", thin)}
      ${rect(x + w - 80, top - 130, 46, 96, "#8a6a5a", thin)}
    </g>`;
  };
  const houses = [house(-1360, 520, 520, 0), house(-760, 560, 470, 1), house(-110, 500, 540, 2), house(480, 560, 500, 3), house(2440, 540, 520, 4), house(3060, 500, 470, 5)].join("");

  // Casa do Bento: interior (atrás dos atores) e fachada com a janela vazada (na frente).
  const HX = 1500, HW = 850, HTOP = BASE - 640;
  const WIN = { x: 1700, y: 880, w: 480, h: 380 };
  const interior = `<g>
    ${rect(WIN.x - 40, WIN.y - 40, WIN.w + 80, WIN.h + 300, "#f6d9a8")}
    ${range(12).map((i) => `<path d="M${WIN.x - 40 + i * 48} ${WIN.y - 40} V${WIN.y + WIN.h + 260}" stroke="#eec890" stroke-width="16"/>`).join("")}
    ${rect(WIN.x + 40, WIN.y + 40, 120, 90, "#fff6e0", thin)}<path d="M${WIN.x + 60} ${WIN.y + 110} l30 -40 l25 25 l20 -15 l25 30" stroke="#5aa06a" stroke-width="5" fill="none"/>
    ${frame(MIRRORS.bento, "#c9973f", 18)}
    <path d="M${WIN.x + 230} ${WIN.y - 40} V${WIN.y + 60}" stroke="${INK}" stroke-width="3"/><path d="M${WIN.x + 200} ${WIN.y + 60} H${WIN.x + 260} L${WIN.x + 245} ${WIN.y + 100} H${WIN.x + 215} Z" fill="#ffd77a" ${thin}/>
  </g>`;
  const facade = (() => {
    const outer = `M${HX} ${HTOP} H${HX + HW} V${BASE} H${HX} Z`;
    const hole = `M${WIN.x} ${WIN.y} V${WIN.y + WIN.h} H${WIN.x + WIN.w} V${WIN.y} Z`;
    return `<g>
      <path d="${outer} ${hole}" fill="#8fd0c4" fill-rule="evenodd" ${ln}/>
      ${poly([[HX - 40, HTOP + 4], [HX + HW / 2, HTOP - 230], [HX + HW + 40, HTOP + 4]], "#3f7f9a", ln)}
      ${range(7).map((r) => `<path d="M${HX - 18 + r * 6} ${HTOP - 14 - r * 30} L${HX + HW + 18 - r * 6} ${HTOP - 14 - r * 30}" stroke="#000" stroke-width="2" opacity="0.12"/>`).join("")}
      ${rect(HX + 60, HTOP + 70, 160, 150, "#dff3ff", ln)}<path d="M${HX + 140} ${HTOP + 70} V${HTOP + 220}" ${thin}/>
      ${rect(HX + HW - 220, HTOP + 70, 160, 150, "#dff3ff", ln)}<path d="M${HX + HW - 140} ${HTOP + 70} V${HTOP + 220}" ${thin}/>
      ${rect(HX + 60, BASE - 250, 120, 250, "#3f7f9a", ln)}<circle cx="${HX + 155}" cy="${BASE - 125}" r="8" fill="#ffe7a8"/>
      <path d="M${WIN.x} ${WIN.y} V${WIN.y + WIN.h} H${WIN.x + WIN.w} V${WIN.y} Z" fill="none" stroke="#fffaf0" stroke-width="18"/>
      <path d="M${WIN.x} ${WIN.y} V${WIN.y + WIN.h} H${WIN.x + WIN.w} V${WIN.y} Z" fill="none" ${ln}/>
      ${rect(WIN.x - 30, WIN.y + WIN.h, WIN.w + 60, 26, "#fffaf0", ln)}
      ${rect(WIN.x - 10, WIN.y + WIN.h + 26, WIN.w + 20, 46, "#e86a5a", thin)}${range(9).map((k) => `<circle cx="${WIN.x + 20 + k * 55}" cy="${WIN.y + WIN.h + 22}" r="16" fill="${["#ffd84a", "#ff8fb0", "#ffffff"][k % 3]}" ${thin}/>`).join("")}
      <path d="M${WIN.x - 60} ${WIN.y - 30} C ${WIN.x - 20} ${WIN.y + 120}, ${WIN.x - 70} ${WIN.y + 260}, ${WIN.x - 20} ${WIN.y + WIN.h} L${WIN.x - 90} ${WIN.y + WIN.h} C ${WIN.x - 110} ${WIN.y + 200}, ${WIN.x - 80} ${WIN.y + 80}, ${WIN.x - 110} ${WIN.y - 30} Z" fill="#f2b34a" ${ln}/>
      <path d="M${WIN.x + WIN.w + 60} ${WIN.y - 30} C ${WIN.x + WIN.w + 20} ${WIN.y + 120}, ${WIN.x + WIN.w + 70} ${WIN.y + 260}, ${WIN.x + WIN.w + 20} ${WIN.y + WIN.h} L${WIN.x + WIN.w + 90} ${WIN.y + WIN.h} C ${WIN.x + WIN.w + 110} ${WIN.y + 200}, ${WIN.x + WIN.w + 80} ${WIN.y + 80}, ${WIN.x + WIN.w + 110} ${WIN.y - 30} Z" fill="#f2b34a" ${ln}/>
      ${rect(HX - 20, BASE - 10, HW + 40, 20, "#d8c6b0", thin)}
    </g>`;
  })();

  const fence = `${range(70).map((i) => `<path d="M${X0 + 20 + i * 70} ${BASE + 40} V${BASE - 70}" stroke="#fffaf0" stroke-width="14"/><path d="M${X0 + 20 + i * 70} ${BASE + 40} V${BASE - 70}" stroke="${INK}" stroke-width="2" opacity="0.4"/>`).join("")}<path d="M${X0} ${BASE - 50} H${HX - 20} M${HX + HW + 20} ${BASE - 50} H${X1}" stroke="#fffaf0" stroke-width="12"/>`;
  const ground = `${rect(X0, BASE, X1 - X0, CURB - BASE, "#e6d6c2")}
    ${range(70).map((i) => `<path d="M${X0 + i * 70} ${BASE} L${X0 + i * 70 - 40} ${CURB}" stroke="#d4c2ac" stroke-width="3"/>`).join("")}
    ${rect(X0, CURB, X1 - X0, 36, "#c4ae9b", ln)}
    ${perspectiveFloor(X0, X1, CURB + 36, 2300, [540, 900], "#6f7088", "#64657c", 30, 4)}
    ${range(16).map((i) => rect(X0 + 60 + i * 300, 1860, 170, 20, "#f4e8b8", 'opacity="0.85"')).join("")}`;
  const trees = [tree(-820, BASE + 10, 1, "#5fae68", "#4c9a58"), tree(330, BASE + 10, 1.1), tree(2850, BASE + 10, 1.05, "#6ab872", "#55a060")].join("");
  const lamps = [-250, 1200, 2600].map((x) => lamp(x, CURB, 420)).join("");
  const birds = range(5).map((i) => `<path d="M${300 + i * 90} ${300 + rnd(i, 9) * 60} q 12 -12 24 0 q 12 -12 24 0" stroke="#3a3550" stroke-width="4" fill="none"/>`).join("");
  const fg = `<g>${range(9).map((i) => `<circle cx="${-500 + i * 520 + rnd(i, 61) * 100}" cy="${2080 + rnd(i, 62) * 60}" r="${150 + rnd(i, 63) * 70}" fill="${i % 2 ? "#4f9a5a" : "#5aa864"}" ${ln}/>`).join("")}</g>`;

  return {
    id: "bairro",
    background: "#cfeaf8",
    floor: FLOOR,
    bounds: [X0 + 60, -380, X1 - 60, 2240],
    marks: { bento: 1860, rua: 700 },
    layers: [
      { id: "sky", z: -100, parallax: 0.08, art: sky + birds },
      { id: "far", z: -96, parallax: 0.35, art: far },
      { id: "interior", z: -92, art: interior },
      { id: "houses", z: -90, art: houses },
      { id: "fence", z: -86, art: fence },
      { id: "ground", z: -85, art: ground },
      { id: "trees", z: -80, art: trees + lamps },
      TELCAM_LAYER,
      { id: "facade", z: 5, art: facade },
      { id: "fg", z: 60, parallax: 1.3, art: fg },
    ] as LayerDef[],
    props: [],
    lighting: {
      lights: [
        { id: "sun", type: "point", x: 120, y: 150, radius: 1400, glow: 0.35, color: "#fff2c0" },
        { id: "key", type: "directional", angle: 40, glow: 0 },
      ],
      shading: { light: "key", color: "#4a5a8a", opacity: 0.22, rim: "#fff3d6", rimOpacity: 0.5, offset: 5 },
      grade: { color: "#ffe0a0", opacity: 0.08 },
      vignette: { color: "#203048", opacity: 0.22 },
    },
  };
}

/** Largura útil do céu (overscan). */
function W2(): number {
  return 3800;
}

// ------------------------------------------------------------------------------------------------
// 2. Rua principal (lojas com espelhos)
// ------------------------------------------------------------------------------------------------
export function ruaVitrines(mood: "dia" | "panico" = "dia"): TelSet {
  const X0 = -1500, X1 = 4500;
  const BASE = 1320; // pé das lojas
  const CURB = 1640;
  const panic = mood === "panico";
  const sky = daySky(panic ? "telPanicSky" : "telShopSky", -800, 2600, -500, 700, panic ? "#6a6fa8" : "#79c4ee", panic ? "#e8c6b0" : "#fff0d6");

  const shop = (x: number, w: number, name: string, wallC: string, awning: [string, string], glass: Glass | null, i: number, extra = "") => {
    const top = BASE - 1000;
    const winTop = 700, winBot = 1290;
    const door = `${rect(x + w - 190, 880, 150, BASE - 880, "#6a4a3a", ln)}${rect(x + w - 170, 910, 110, 220, "#cfe8f6", thin)}<circle cx="${x + w - 70}" cy="${1110}" r="8" fill="#f2c94c"/>`;
    const win = rect(x + 40, winTop - 20, w - 260, winBot - winTop + 40, "#3a3550", ln) + rect(x + 52, winTop - 8, w - 284, winBot - winTop + 16, "#e9f4fb");
    const aw = range(Math.floor((w - 40) / 60)).map((k) => `<path d="M${x + 20 + k * 60} 560 h60 v80 q-30 26 -60 0 z" fill="${k % 2 ? awning[0] : awning[1]}" ${thin}/>`).join("");
    return `<g>
      ${rect(x, top, w, BASE - top, wallC, ln)}
      ${range(3).map((k) => `${rect(x + 50 + k * ((w - 100) / 3), top + 70, (w - 100) / 3 - 40, 150, "#d6ecf8", ln)}<path d="M${x + 50 + k * ((w - 100) / 3) + ((w - 100) / 3 - 40) / 2} ${top + 70} v150" ${thin}/>`).join("")}
      ${rect(x + 30, 420, w - 60, 110, "#fff6e6", ln)}${txt(x + w / 2, 495, name, Math.min(64, (w - 100) / (name.replace("&amp;", "&").length * 0.62)), INK)}
      ${win}${door}${aw}
      ${glass ? frame(glass, ["#b8873a", "#8a5a3a", "#d0a040", "#6a6a7a"][i % 4], 16) : ""}
      ${extra}
      ${rect(x - 6, BASE - 18, w + 12, 18, "#a89480", thin)}
    </g>`;
  };
  const M = MIRRORS;
  const barberPole = `<g>${rect(-650 - 26, 760, 52, 260, "#ffffff", ln)}${range(6).map((k) => `<path d="M-676 ${790 + k * 40} L-624 ${760 + k * 40}" stroke="#e04a4a" stroke-width="12"/>`).join("")}<circle cx="-650" cy="752" r="22" fill="#d8d8e0" ${ln}/></g>`;
  const barberChair = `<g>${rect(-800, 1110, 120, 90, "#c04a4a", ln)}${rect(-790, 1020, 100, 100, "#c04a4a", ln)}${rect(-750, 1200, 20, 80, "#8a8a9a", thin)}</g>`;
  const bread = `${range(6).map((k) => `<ellipse cx="${-440 + k * 80}" cy="1200" rx="34" ry="20" fill="#e0a050" ${thin}/>`).join("")}${range(4).map((k) => `<ellipse cx="${-400 + k * 90}" cy="1060" rx="40" ry="24" fill="#c98a40" ${thin}/>`).join("")}${rect(-500, 1220, 520, 20, "#a07050", thin)}${rect(-500, 1090, 520, 18, "#a07050", thin)}`;
  const mannequin = `<g>${rect(260, 900, 120, 230, "#e86a8a", ln)}<circle cx="320" cy="860" r="40" fill="#f0e6dc" ${ln}/>${rect(300, 1130, 40, 150, "#d0c4b8", thin)}</g>
    <g>${rect(440, 920, 110, 210, "#4aa0c8", ln)}<circle cx="495" cy="880" r="38" fill="#f0e6dc" ${ln}/>${rect(475, 1130, 40, 150, "#d0c4b8", thin)}</g>`;
  const standMirrorFeet = `<path d="M${M.modas.x - 30} ${M.modas.y + M.modas.h + 20} l-30 30 M${M.modas.x + M.modas.w + 30} ${M.modas.y + M.modas.h + 20} l30 30" ${ln}/>`;
  const glasses = `${range(5).map((k) => `<g transform="translate(${2410 + (k % 2) * 60} ${880 + k * 70})"><circle cx="-18" cy="0" r="16" fill="#d8f0ff" ${thin}/><circle cx="18" cy="0" r="16" fill="#d8f0ff" ${thin}/><path d="M-2 0 h4" ${thin}/></g>`).join("")}`;
  const cafe = `${range(3).map((k) => `<g transform="translate(${2720 + k * 140} 1200)"><path d="M-30 0 h60 l-8 50 h-44 z" fill="#f2eee6" ${thin}/><path d="M-20 -14 q6 -14 0 -26 M0 -14 q6 -14 0 -26" stroke="#a09080" stroke-width="3" fill="none"/></g>`).join("")}`;
  const flowers = `${range(9).map((k) => `<g transform="translate(${3420 + (k % 5) * 70} ${1150 + Math.floor(k / 5) * 90})"><path d="M0 0 v60" stroke="#4f9a5a" stroke-width="5"/><circle r="22" fill="${["#ff6f91", "#ffd84a", "#ff9a5a", "#c88aff"][k % 4]}" ${thin}/><circle r="8" fill="#fff6c0"/></g>`).join("")}`;

  const shops = [
    shop(-1400, 760, "BARBEARIA", "#e8d6c0", ["#e04a4a", "#ffffff"], M.barbearia, 0, barberChair),
    shop(-620, 700, "PADARIA", "#f6d9a6", ["#c98a40", "#fff6e0"], null, 1, bread),
    shop(100, 840, "MODAS", "#f4c6d6", ["#e86a8a", "#ffffff"], null, 2, mannequin),
    shop(960, 1000, "ESPELHOS &amp; CIA", "#c9d8f0", ["#4a6ab0", "#ffffff"], null, 3,
      frame(M.loja1, "#d0a040", 16, false) + frame(M.loja2, "#b07a3a", 18) + frame(M.loja3, "#d0a040", 16)),
    shop(1980, 640, "ÓTICA", "#d8eee4", ["#3aa08a", "#ffffff"], M.otica, 4, glasses),
    shop(2640, 700, "CAFÉ", "#e8c8a8", ["#8a5a3a", "#fff0d8"], M.cafe, 5, cafe),
    shop(3360, 900, "FLORES", "#f8e0c8", ["#4f9a5a", "#ffffff"], M.flor, 6, flowers),
  ].join("");
  const modasMirror = frame(M.modas, "#8a5a3a", 18) + standMirrorFeet;

  const ground = `${rect(X0, BASE, X1 - X0, CURB - BASE, "#e0d2c0")}
    ${range(90).map((i) => `<path d="M${X0 + i * 70} ${BASE} L${X0 + i * 70 - 40} ${CURB}" stroke="#cdbda8" stroke-width="3"/>`).join("")}
    <path d="M${X0} ${BASE + 150} H${X1}" stroke="#cdbda8" stroke-width="3"/>
    ${rect(X0, CURB, X1 - X0, 36, "#b8a490", ln)}
    ${perspectiveFloor(X0, X1, CURB + 36, 2300, [540, 900], "#5e5f76", "#55566c", 40, 4)}
    ${range(20).map((i) => rect(X0 + 60 + i * 300, 1880, 170, 20, "#f4e8b8", 'opacity="0.85"')).join("")}`;
  const props = `${[-60, 1900, 3300].map((x) => lamp(x, CURB, 400)).join("")}
    <g>${rect(2560, 1500, 60, 120, "#3a6a9a", ln)}<path d="M2550 1500 h80 l-10 -30 h-60 z" fill="#3a6a9a" ${ln}/></g>
    ${pigeon(1450, 1560)}${pigeon(1520, 1575, 0.9)}`;
  const fg = `<g>${rect(-200, 1700, 40, 600, "#4a4560", ln)}<circle cx="-180" cy="1690" r="50" fill="#e04a4a" ${ln}/>${txt(-180, 1706, "P", 52, "#fff")}
    ${range(6).map((i) => `<circle cx="${800 + i * 700 + rnd(i, 71) * 100}" cy="${2120 + rnd(i, 72) * 50}" r="${140 + rnd(i, 73) * 60}" fill="${i % 2 ? "#4f9a5a" : "#5aa864"}" ${ln}/>`).join("")}</g>`;

  return {
    id: panic ? "ruaPanico" : "rua2",
    background: panic ? "#b8a8c8" : "#d8eef8",
    floor: FLOOR,
    bounds: [X0 + 60, -480, X1 - 60, 2240],
    marks: { barbearia: -1000, modas: 720, loja: 1400, fim: 4000 },
    layers: [
      { id: "sky", z: -100, parallax: 0.1, art: sky },
      { id: "shops", z: -90, art: shops + barberPole },
      { id: "ground", z: -85, art: ground },
      { id: "modas", z: -82, art: modasMirror },
      { id: "props", z: -80, art: props },
      TELCAM_LAYER,
      { id: "fg", z: 60, parallax: 1.3, art: fg },
    ] as LayerDef[],
    props: [],
    lighting: panic
      ? {
        ambient: { color: "#2a2050", opacity: 0.22 },
        lights: [{ id: "key", type: "directional", angle: -30, glow: 0 }],
        shading: { light: "key", color: "#2a2050", opacity: 0.32, rim: "#ffb0a0", rimOpacity: 0.5, offset: 6 },
        grade: { color: "#8a6ab0", opacity: 0.16 },
        vignette: { color: "#120820", opacity: 0.45 },
      }
      : {
        lights: [{ id: "sun", type: "point", x: 1200, y: -200, radius: 1600, glow: 0.25, color: "#fff2c0" }, { id: "key", type: "directional", angle: 35, glow: 0 }],
        shading: { light: "key", color: "#4a5a8a", opacity: 0.22, rim: "#fff3d6", rimOpacity: 0.5, offset: 5 },
        grade: { color: "#ffe0a0", opacity: 0.07 },
        vignette: { color: "#203048", opacity: 0.22 },
      },
  };
}

// ------------------------------------------------------------------------------------------------
// 3. Quarto do Tel (manhã)
// ------------------------------------------------------------------------------------------------
export const QUARTO_DOOR = { x: -260, y: 700, w: 330, h: 560 };

export function quartoTel(): TelSet {
  const X0 = -1100, X1 = 2300;
  const BASE = 1250;
  const VP: [number, number] = [540, 860];
  const wall = `${rect(X0, -300, X1 - X0, BASE + 300, "#8cc4d4")}
    ${range(50).map((i) => `<path d="M${X0 + i * 70} -300 V${BASE}" stroke="#9acfdd" stroke-width="22"/>`).join("")}
    ${rect(X0, 180, X1 - X0, 26, "#f6f0e2", thin)}
    ${rect(X0, BASE - 30, X1 - X0, 34, "#f6f0e2")}<path d="M${X0} ${BASE} H${X1}" ${ln}/>`;
  // Janela da manhã sobre a cama, com cortina e feixes de luz.
  const WX = -900, WY = 330, WW = 440, WH = 520;
  const win = `<g>
    <defs><linearGradient id="telRoomSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc6f0"/><stop offset="1" stop-color="#fff0d2"/></linearGradient></defs>
    ${rect(WX, WY, WW, WH, "url(#telRoomSky)", ln)}
    <g fill="#ffffff" opacity="0.9"><ellipse cx="${WX + 140}" cy="${WY + 120}" rx="80" ry="30"/><ellipse cx="${WX + 300}" cy="${WY + 200}" rx="90" ry="32"/></g>
    ${range(6).map((i) => rect(WX + i * 74, WY + WH - 140 - rnd(i, 81) * 120, 64, 300, "#a9c5e0")).join("")}
    <path d="M${WX + WW / 2} ${WY} V${WY + WH} M${WX} ${WY + WH / 2} H${WX + WW}" stroke="#f6f0e2" stroke-width="14"/>
    ${rect(WX - 20, WY + WH, WW + 40, 26, "#f6f0e2", thin)}
    <path d="M${WX - 70} ${WY - 50} C ${WX - 20} ${WY + 200}, ${WX - 80} ${WY + 400}, ${WX - 30} ${WY + WH + 100} L${WX - 130} ${WY + WH + 100} C ${WX - 150} ${WY + 300}, ${WX - 110} ${WY + 100}, ${WX - 140} ${WY - 50} Z" fill="#f2c24a" ${ln}/>
    <path d="M${WX + WW + 70} ${WY - 50} C ${WX + WW + 20} ${WY + 200}, ${WX + WW + 80} ${WY + 400}, ${WX + WW + 30} ${WY + WH + 100} L${WX + WW + 130} ${WY + WH + 100} C ${WX + WW + 150} ${WY + 300}, ${WX + WW + 110} ${WY + 100}, ${WX + WW + 140} ${WY - 50} Z" fill="#f2c24a" ${ln}/>
    ${rect(WX - 170, WY - 70, WW + 340, 24, "#8a6a4a", thin)}
  </g>`;
  const beams = `<g opacity="0.2">${poly([[WX, WY], [WX + WW, WY], [WX + WW + 900, FLOOR + 120], [WX + 400, FLOOR + 120]], "#fff3c2")}</g>`;
  const bed = `<g>
    ${rect(-1060, 930, 50, 330, "#8a5a3a", ln)}
    ${rect(-1010, 1040, 640, 220, "#e8eef6", ln)}
    <path d="M-1010 1040 Q -820 990 -620 1040 Q -500 1070 -370 1040 V1210 H-1010 Z" fill="#3c6fb5" ${ln}/>
    ${range(4).map((k) => `<path d="M${-960 + k * 150} 1050 L${-990 + k * 150} 1205" stroke="#e04a4a" stroke-width="12"/>`).join("")}
    ${rect(-990, 975, 180, 70, "#fffaf0", thin)}
    <g transform="translate(-560 1010) rotate(-12)"><ellipse rx="44" ry="30" fill="#c98a50" ${thin}/><circle cx="-26" cy="-24" r="12" fill="#c98a50" ${thin}/><circle cx="26" cy="-24" r="12" fill="#c98a50" ${thin}/></g>
  </g>`;
  // Porta do quarto (o batente; a folha é desenhada pela cena, para abrir e fechar).
  const D = QUARTO_DOOR;
  const door = `<g>
    ${rect(D.x - 26, D.y - 26, D.w + 52, D.h + 26, "#f6f0e2", ln)}
    ${rect(D.x, D.y, D.w, D.h, "#5a4a6a")}
    ${poly([[D.x, D.y], [D.x + D.w, D.y], [D.x + D.w - 60, D.y + 60], [D.x + 60, D.y + 60]], "#6a5a7a")}
    ${rect(D.x + 60, D.y + 60, D.w - 120, D.h - 60, "#e8d8b8")}
    ${rect(D.x + 110, D.y + 140, 90, 120, "#fff6e0", thin)}
  </g>`;
  const posters = `<g>
    <g transform="translate(140 470) rotate(-3)">${rect(-120, -160, 240, 320, "#2d3b7a", ln)}<path d="M0 -110 C 40 -60 40 10 20 60 H-20 C -40 10 -40 -60 0 -110 Z" fill="#f2f2f2" ${thin}/><circle cx="0" cy="-40" r="16" fill="#7cc6f0" ${thin}/><path d="M-20 60 L-40 100 M20 60 L40 100" stroke="#f2c24a" stroke-width="10"/>${range(10).map((k) => `<circle cx="${-100 + rnd(k, 91) * 200}" cy="${-140 + rnd(k, 92) * 280}" r="3" fill="#fff"/>`).join("")}</g>
    <g transform="translate(1380 430) rotate(2)">${rect(-150, -110, 300, 220, "#c98d55", ln)}${rect(-136, -96, 272, 192, "#e9c79a")}${rect(-120, -80, 90, 70, "#fff", thin)}${rect(-10, -70, 110, 80, "#ffd8e2", thin)}${rect(-100, 10, 70, 70, "#d8f0ff", thin)}${rect(0, 20, 110, 60, "#fff6c0", thin)}</g>
    <g transform="translate(1000 330)"><circle r="56" fill="#fffdf6" ${ln}/>${range(12).map((i) => `<path d="M${f(Math.cos((i * Math.PI) / 6) * 38)} ${f(Math.sin((i * Math.PI) / 6) * 38)} L${f(Math.cos((i * Math.PI) / 6) * 46)} ${f(Math.sin((i * Math.PI) / 6) * 46)}" stroke="${INK}" stroke-width="3"/>`).join("")}<path d="M0 0 L0 -32 M0 0 L22 6" ${ln}/></g>
  </g>`;
  const mirror = `<g>
    ${frame(MIRRORS.quarto, "#9a6a3a", 30)}
    <path d="M${MIRRORS.quarto.x - 30} ${MIRRORS.quarto.y + MIRRORS.quarto.h + 30} l-50 ${FLOOR - MIRRORS.quarto.y - MIRRORS.quarto.h - 20} M${MIRRORS.quarto.x + MIRRORS.quarto.w + 30} ${MIRRORS.quarto.y + MIRRORS.quarto.h + 30} l50 ${FLOOR - MIRRORS.quarto.y - MIRRORS.quarto.h - 20}" stroke="#9a6a3a" stroke-width="22" stroke-linecap="round"/>
  </g>`;
  const desk = `<g>
    ${rect(1150, 930, 520, 34, "#b98557", ln)}
    ${rect(1170, 964, 30, BASE - 964, "#9a6b44", ln)}${rect(1620, 964, 30, BASE - 964, "#9a6b44", ln)}
    ${rect(1420, 964, 170, 170, "#a87750", ln)}<circle cx="1505" cy="1050" r="8" fill="#ffe2a8"/>
    <g transform="translate(1310 930)">${rect(-110, -150, 220, 140, "#3a3550", ln)}${rect(-96, -138, 192, 116, "#7cc6f0")}<path d="M-40 -10 h80 l20 10 h-120 z" fill="#3a3550" ${thin}/></g>
    ${rect(1480, 896, 120, 34, "#e36a5a", thin)}${rect(1490, 866, 110, 30, "#4fa3a0", thin)}
    <g transform="translate(1560 930)"><path d="M-40 0 H40 L30 -16 H-30 Z" fill="#3c4a7a" ${thin}/><path d="M0 -16 L-40 -140 L20 -210" stroke="#3c4a7a" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M10 -236 L80 -180 L36 -156 Z" fill="#f0c24a" ${ln}/></g>
    <g>${rect(1250, 1040, 150, 26, "#e04a4a", ln)}${rect(1260, 1066, 20, 190, "#5a5a6a", thin)}${rect(1370, 1066, 20, 190, "#5a5a6a", thin)}${rect(1260, 900, 130, 150, "#e04a4a", ln)}</g>
  </g>`;
  const wardrobe = `<g>
    ${rect(1760, 470, 440, BASE - 470, "#c98d55", ln)}
    ${rect(1780, 490, 195, BASE - 520, "#d9a06a", ln)}${rect(1985, 490, 195, BASE - 520, "#d9a06a", ln)}
    <circle cx="1955" cy="860" r="10" fill="#f2c94c" ${thin}/><circle cx="2005" cy="860" r="10" fill="#f2c94c" ${thin}/>
    ${rect(1740, 440, 480, 34, "#a87750", ln)}
    ${rect(1800, 380, 120, 60, "#e86a5a", thin)}${rect(1950, 390, 90, 50, "#4fa3a0", thin)}
  </g>`;
  const floor = perspectiveFloor(X0, X1, BASE, 2300, VP, "#b98a5e", "#a47a50", 34, 8);
  const rug = `<ellipse cx="560" cy="${FLOOR + 60}" rx="560" ry="130" fill="#4fa3a0" ${ln}/><ellipse cx="560" cy="${FLOOR + 60}" rx="470" ry="96" fill="none" stroke="#a8e0d8" stroke-width="12"/>`;
  const clutter = `<g>${rect(820, 1460, 120, 50, "#e04a4a", thin)}<path d="M840 1460 q 40 -40 80 0" stroke="${INK}" stroke-width="3" fill="none"/>
    <g transform="translate(-160 1560) rotate(-14)"><circle r="46" fill="#f2f2f2" ${ln}/><path d="M-46 0 H46 M0 -46 V46" stroke="${INK}" stroke-width="3"/></g></g>`;
  const fg = `<g><g transform="translate(-700 ${FLOOR + 400})">${rect(-140, -260, 280, 260, "#e8eef6", ln)}<path d="M-140 -200 H140" stroke="#3c6fb5" stroke-width="16"/></g></g>`;

  return {
    id: "quartoTel",
    background: "#8cc4d4",
    floor: FLOOR,
    bounds: [X0 + 60, -260, X1 - 60, 2200],
    marks: { espelho: 600, porta: -95, cama: -700, mesa: 1400 },
    layers: [
      { id: "wall", z: -100, art: wall },
      { id: "window", z: -96, art: win },
      { id: "door", z: -95, art: door },
      { id: "posters", z: -94, art: posters },
      { id: "floor", z: -90, art: floor + rug },
      { id: "bed", z: -86, art: bed },
      { id: "desk", z: -85, art: desk },
      { id: "wardrobe", z: -84, art: wardrobe },
      { id: "mirror", z: -83, art: mirror },
      { id: "clutter", z: -82, art: clutter },
      { id: "beams", z: -70, art: beams },
      TELCAM_LAYER,
      { id: "fg", z: 60, parallax: 1.3, art: fg },
    ] as LayerDef[],
    props: [],
    lighting: {
      lights: [
        { id: "win", type: "point", x: WX + WW / 2, y: WY + WH / 2, radius: 1100, glow: 0.35, color: "#fff1c8" },
        { id: "key", type: "directional", angle: -35, glow: 0 },
      ],
      shading: { light: "key", color: "#3a4a7a", opacity: 0.24, rim: "#fff3d6", rimOpacity: 0.5, offset: 5 },
      grade: { color: "#ffe0a8", opacity: 0.08 },
      vignette: { color: "#1a2030", opacity: 0.3 },
    },
  };
}

/** A folha da porta do quarto, aberta `open` (0 fechada … 1 aberta para dentro do quarto). */
export function quartoDoorLeaf(open: number): string {
  const D = QUARTO_DOOR;
  const k = Math.max(0, Math.min(1, open));
  // a folha gira no batente esquerdo: fica mais estreita e "sai" para a frente (trapézio)
  const w = D.w * (1 - 0.82 * k);
  const bulge = 70 * Math.sin(k * Math.PI / 2);
  const pts: [number, number][] = [[D.x, D.y], [D.x + w, D.y - bulge * 0.35], [D.x + w, D.y + D.h + bulge * 0.35], [D.x, D.y + D.h]];
  const knobX = D.x + w - 40 * (1 - k * 0.6);
  return `<g>${poly(pts, "#e0a86a", ln)}
    ${k < 0.85 ? `${poly([[D.x + 30, D.y + 40], [D.x + w - 30, D.y + 40 - bulge * 0.3], [D.x + w - 30, D.y + 260 - bulge * 0.2], [D.x + 30, D.y + 260]], "#d49a5a", thin)}` : ""}
    <circle cx="${f(knobX)}" cy="${D.y + D.h / 2}" r="12" fill="#f2c94c" ${thin}/></g>`;
}

// ------------------------------------------------------------------------------------------------
// 4. Praça principal (torre do relógio, espelho antigo)
// ------------------------------------------------------------------------------------------------
export function praca(): TelSet {
  const X0 = -1300, X1 = 2500;
  const BASE = 1080; // pé dos prédios do fundo
  const sky = `<defs><linearGradient id="telDuskSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2a2458"/><stop offset="0.45" stop-color="#6a3f7a"/><stop offset="0.75" stop-color="#d86a5a"/><stop offset="1" stop-color="#f6b46a"/></linearGradient></defs>
    ${rect(-900, -700, 3600, 1900, "url(#telDuskSky)")}
    ${range(9).map((i) => `<path d="M${-800 + i * 400 + rnd(i, 101) * 100} ${-200 + rnd(i, 102) * 700} q 90 -60 200 -10 q 80 -50 160 10 q 90 -10 110 40 z" fill="#3a2a5a" opacity="${(0.45 + rnd(i, 103) * 0.35).toFixed(2)}"/>`).join("")}`;
  // Torre do relógio (atrás do espelho, parallax menor).
  const tower = `<g>
    ${rect(900, -200, 420, 1400, "#7a6a8a", ln)}
    ${range(14).map((k) => `<path d="M900 ${-150 + k * 90} H1320" stroke="#6a5a7a" stroke-width="4"/>`).join("")}
    ${poly([[870, -200], [1110, -620], [1350, -200]], "#4a3a5a", ln)}
    ${rect(860, -230, 500, 40, "#5a4a6a", ln)}
    <circle cx="1110" cy="40" r="170" fill="#fff1c0" ${ln}/><circle cx="1110" cy="40" r="148" fill="none" stroke="#c9a65a" stroke-width="8"/>
    ${range(12).map((i) => `<path d="M${f(1110 + Math.cos((i * Math.PI) / 6) * 120)} ${f(40 + Math.sin((i * Math.PI) / 6) * 120)} L${f(1110 + Math.cos((i * Math.PI) / 6) * 140)} ${f(40 + Math.sin((i * Math.PI) / 6) * 140)}" stroke="${INK}" stroke-width="6"/>`).join("")}
    <path d="M1110 40 L1110 -70 M1110 40 L1180 70" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><circle cx="1110" cy="40" r="12" fill="${INK}"/>
    ${rect(1020, 300, 180, 260, "#3a2a4a", ln)}<path d="M1020 300 q 90 -90 180 0" fill="#3a2a4a" ${ln}/>
    ${range(3).map((k) => rect(940 + k * 130, 700, 80, 140, "#ffd98a", ln)).join("")}
  </g>`;
  // Prédios em volta da praça, com os espelhos menores nas fachadas.
  const M = MIRRORS;
  const bldg = (x: number, w: number, h: number, c: string, roof: string, glass: Glass | null) => `<g>
    ${rect(x, BASE - h, w, h, c, ln)}${rect(x - 20, BASE - h - 30, w + 40, 34, roof, ln)}
    ${range(2).map((k) => rect(x + 40 + k * (w / 2), BASE - h + 60, w / 2 - 80, 120, "#ffd98a", ln)).join("")}
    ${glass ? frame(glass, "#c9a03a", 14, false) : ""}
    ${rect(x + w / 2 - 60, BASE - 200, 120, 200, "#4a3a3a", ln)}
  </g>`;
  const buildings = bldg(-1260, 560, 760, "#a87a8a", "#6a4a5a", M.pracaA) + bldg(-640, 460, 820, "#8a8aa8", "#5a5a7a", M.pracaB) + bldg(1250, 420, 780, "#9a8a7a", "#6a5a4a", M.pracaC) + bldg(1640, 560, 840, "#a8908a", "#7a5a5a", M.pracaD);
  // O espelho antigo: moldura dourada em arco, sobre um pedestal de pedra com degraus.
  const G = M.praca;
  const bigMirror = `<g>
    ${rect(G.x - 120, G.y + G.h + 20, G.w + 240, 70, "#9a8a7a", ln)}${rect(G.x - 180, G.y + G.h + 90, G.w + 360, 40, "#8a7a6a", ln)}
    ${frame(G, "#d4a640", 46, true)}
    <path d="M${G.x - 46} ${G.y + G.h + 46} H${G.x + G.w + 46}" stroke="#a87a2a" stroke-width="10"/>
    ${txt(G.x + G.w / 2, G.y + G.h + 74, "1872", 40, "#f6e6b0")}
  </g>`;
  const ground = `${rect(X0, BASE, X1 - X0, 1400, "#8a7a8a")}
    ${perspectiveFloor(X0, X1, BASE, 2400, [540, 820], "#9a8a96", "#857586", 44, 12)}
    ${range(120).map((i) => `<ellipse cx="${X0 + rnd(i, 111) * (X1 - X0)}" cy="${BASE + 30 + rnd(i, 112) * 1100}" rx="${18 + rnd(i, 113) * 20}" ry="${8 + rnd(i, 114) * 8}" fill="#7a6a7a" opacity="0.5"/>`).join("")}`;
  const benches = `${[[-820, 1380], [1900, 1400]].map(([x, y]) => `<g>${rect(x - 160, y - 90, 320, 26, "#8a5a3a", ln)}${rect(x - 160, y - 40, 320, 30, "#8a5a3a", ln)}${rect(x - 140, y - 10, 20, 70, "#3a3550", thin)}${rect(x + 120, y - 10, 20, 70, "#3a3550", thin)}</g>`).join("")}
    ${[-1050, 2250].map((x) => lamp(x, 1520, 520, "#2a2540")).join("")}
    ${tree(-420, 1180, 1.05, "#3f6a5a", "#355a4c")}${tree(1550, 1190, 1.1, "#3f6a5a", "#355a4c")}`;
  const fg = `<g>${range(8).map((i) => `<circle cx="${-700 + i * 520 + rnd(i, 121) * 100}" cy="${2140 + rnd(i, 122) * 60}" r="${150 + rnd(i, 123) * 60}" fill="${i % 2 ? "#3a4a5a" : "#44566a"}" ${ln}/>`).join("")}</g>`;

  return {
    id: "praca",
    background: "#6a3f7a",
    floor: FLOOR,
    bounds: [X0 + 60, -680, X1 - 60, 2300],
    marks: { espelho: 530, tel: 980, mae: 1420 },
    layers: [
      { id: "sky", z: -100, parallax: 0.1, art: sky },
      { id: "tower", z: -96, parallax: 0.7, art: tower },
      { id: "buildings", z: -92, art: buildings },
      { id: "ground", z: -90, art: ground },
      { id: "benches", z: -86, art: benches },
      { id: "mirror", z: -84, art: bigMirror },
      TELCAM_LAYER,
      { id: "fg", z: 60, parallax: 1.3, art: fg },
    ] as LayerDef[],
    props: [],
    lighting: {
      ambient: { color: "#2a1a4a", opacity: 0.18 },
      lights: [
        { id: "dusk", type: "point", x: 540, y: 900, radius: 1500, glow: 0.3, color: "#ffb070" },
        { id: "clock", type: "point", x: 1110, y: 40, radius: 500, glow: 0.3, color: "#fff1c0" },
        { id: "key", type: "directional", angle: 30, glow: 0 },
      ],
      shading: { light: "key", color: "#2a1a4a", opacity: 0.34, rim: "#ffb070", rimOpacity: 0.7, offset: 6 },
      grade: { color: "#c06a7a", opacity: 0.12 },
      vignette: { color: "#100818", opacity: 0.48 },
    },
  };
}

export const ESPELHOS_SETS = { bairro: bairroManha, rua: () => ruaVitrines("dia"), ruaPanico: () => ruaVitrines("panico"), quarto: quartoTel, praca };
