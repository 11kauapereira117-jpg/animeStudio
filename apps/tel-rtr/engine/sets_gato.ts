/**
 * Episódio "O gato com manteiga" — cenários e objetos, no desenho dos cenários do motor (tinta única,
 * cor chapada, piso em perspectiva, camadas com parallax e o marcador de câmera `telcam`):
 *  1. quintal do Tel (dia) — fundo da casa com o relógio de luz, cerca, árvore, bancada e o dínamo de
 *     madeira com a lâmpada num poste;
 *  2. cozinha — azulejos, janela, balcão com a panela de arroz, mesa;
 *  3. morro à noite — o campo de dínamos (mil gatos girando) e a cidade no horizonte;
 *  4. espaço — estrelas, a Terra embaixo, a Lua.
 * Os objetos que se mexem (pão, eixo do dínamo, lâmpada acesa, relógio de luz, janelas da cidade)
 * são funções de desenho usadas pelos efeitos de cada cena (story/gato.ts).
 */
import type { LayerDef } from "@anime-studio/core";
import { TELCAM_LAYER } from "./post";
import { INK, type TelSet, ln, perspectiveFloor, rect, range, rnd, thin } from "./sets";

export const FLOOR = 1500;
const f = (n: number) => n.toFixed(1);

// ------------------------------------------------------------------------------------------------
// objetos
// ------------------------------------------------------------------------------------------------
/** Fatia de pão de forma (centro, rotação, escala); `butter` 1 = manteiga cheia, 0 = sem manteiga; `down` mostra só o lado de baixo. */
export function toast(x: number, y: number, rot = 0, s = 1, butter = 1, down = false): string {
  const slice = "M-38 26 V-14 C-52 -18 -52 -44 -30 -46 C-20 -58 20 -58 30 -46 C52 -44 52 -18 38 -14 V26 Z";
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s})">
    <path d="${slice}" fill="#c9893e" ${thin}/>
    <path d="M-30 20 V-12 C-42 -18 -40 -38 -24 -38 C-16 -48 16 -48 24 -38 C40 -38 42 -18 30 -12 V20 Z" fill="${down ? "#e7b36a" : "#f6dfae"}"/>
    ${!down && butter > 0.02 ? `<path d="M-20 -14 q 10 -12 22 -4 q 14 -6 18 8 q -4 14 -20 12 q -18 6 -20 -16 Z" fill="#ffd84a" stroke="#e0a820" stroke-width="2" transform="scale(${(0.4 + 0.6 * butter).toFixed(2)})"/>
    <path d="M-10 -10 q 6 -4 10 0" stroke="#fff6c0" stroke-width="3" fill="none" stroke-linecap="round" transform="scale(${(0.4 + 0.6 * butter).toFixed(2)})"/>` : ""}
  </g>`;
}

/** Pão caído com a manteiga para baixo: a fatia no chão e a mancha de manteiga espirrando. */
export function toastSplat(x: number, y: number, s = 1): string {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">
    <ellipse cx="0" cy="6" rx="70" ry="14" fill="#ffd84a" opacity="0.9"/>
    ${range(5).map((i) => `<circle cx="${f(-70 + i * 35)}" cy="${f(4 - rnd(i, 9) * 14)}" r="${f(4 + rnd(i, 8) * 4)}" fill="#ffd84a"/>`).join("")}
    <path d="M-52 4 Q-50 -14 -40 -16 H40 Q50 -14 52 4 Z" fill="#c9893e" ${thin}/>
    <path d="M-44 -2 Q-42 -10 -36 -11 H36 Q42 -10 44 -2 Z" fill="#e7b36a"/>
  </g>`;
}

/** O pão preso nas costas do gato (coordenadas do personagem gato, de perfil). */
export function toastOnBack(butter = 1): string {
  return `${toast(-4, -128, 0, 0.82, butter)}
    <path d="M-30 -104 C-34 -80 -30 -60 -26 -48" stroke="#c8c8d0" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M22 -104 C26 -80 24 -62 22 -44" stroke="#c8c8d0" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M-30 -104 C-34 -80 -30 -60 -26 -48 M22 -104 C26 -80 24 -62 22 -44" stroke="${INK}" stroke-width="1.6" fill="none" opacity="0.5"/>`;
}

/** Linhas de giro em volta de um ponto (cena). */
export function spinLines(x: number, y: number, r: number, t: number, k = 1): string {
  return range(3).map((i) => {
    const a0 = t * 9 * k + (i * Math.PI * 2) / 3;
    const p = (a: number, rr: number) => `${f(x + Math.cos(a) * rr)} ${f(y + Math.sin(a) * rr * 0.8)}`;
    return `<path d="M${p(a0, r)} A${r} ${f(r * 0.8)} 0 0 1 ${p(a0 + 1.1, r)}" stroke="#ffffff" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.85"/>
      <path d="M${p(a0, r)} A${r} ${f(r * 0.8)} 0 0 1 ${p(a0 + 1.1, r)}" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.5"/>`;
  }).join("");
}

/** Faíscas elétricas (raiozinhos) em volta de um ponto. */
export function sparks(x: number, y: number, t: number, n = 4, r = 70): string {
  return range(n).map((i) => {
    const ph = Math.floor(t * 14 + i * 3);
    const a = rnd(ph, i + 3) * Math.PI * 2;
    const x0 = x + Math.cos(a) * r * 0.6, y0 = y + Math.sin(a) * r * 0.6;
    const x1 = x + Math.cos(a) * r * 1.3, y1 = y + Math.sin(a) * r * 1.3;
    const mx = (x0 + x1) / 2 + (rnd(ph, 7) - 0.5) * 30, my = (y0 + y1) / 2 + (rnd(ph, 8) - 0.5) * 30;
    return `<path d="M${f(x0)} ${f(y0)} L${f(mx)} ${f(my)} L${f(x1)} ${f(y1)}" stroke="#fff27a" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M${f(x0)} ${f(y0)} L${f(mx)} ${f(my)} L${f(x1)} ${f(y1)}" stroke="#ffffff" stroke-width="2" fill="none"/>`;
  }).join("");
}

/** Lâmpada pendurada (bulbo); `on` 0–1. */
export function bulb(x: number, y: number, on: number, s = 1): string {
  const glow = on > 0.01 ? `<circle cx="${x}" cy="${y}" r="${f(260 * s)}" fill="url(#gatoGlow)" opacity="${on.toFixed(2)}"/>` : "";
  return `<defs><radialGradient id="gatoGlow"><stop offset="0" stop-color="#fff6b0" stop-opacity="0.95"/><stop offset="0.35" stop-color="#ffe46a" stop-opacity="0.45"/><stop offset="1" stop-color="#ffe46a" stop-opacity="0"/></radialGradient></defs>
    ${glow}
    <g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-22 30 C-50 6 -46 -46 0 -48 C46 -46 50 6 22 30 Z" fill="${on > 0.5 ? "#fff7c2" : "#dfe8ee"}" ${ln}/>
      <path d="M-8 26 L-6 0 L0 8 L6 0 L8 26" stroke="${on > 0.5 ? "#f0a020" : "#8a8f98"}" stroke-width="3" fill="none"/>
      ${rect(-20, 30, 40, 26, "#9aa0ac", ln)}
      <path d="M-20 40 H20 M-20 48 H20" stroke="${INK}" stroke-width="2"/>
      ${on > 0.5 ? range(8).map((i) => {
        const a = (i / 8) * Math.PI * 2;
        return `<path d="M${f(Math.cos(a) * 66)} ${f(Math.sin(a) * 66 - 8)} L${f(Math.cos(a) * 92)} ${f(Math.sin(a) * 92 - 8)}" stroke="#ffd84a" stroke-width="7" stroke-linecap="round"/>`;
      }).join("") : ""}
    </g>`;
}

/** O eixo do dínamo com a roda dentada (gira com `ang`, graus). */
export function dynamoHub(x: number, y: number, ang: number, s = 1): string {
  const teeth = range(10).map((i) => `<rect x="-9" y="-62" width="18" height="18" fill="#b8bcc8" ${thin} transform="rotate(${f(ang + i * 36)})"/>`).join("");
  return `<g transform="translate(${x} ${y}) scale(${s})">${teeth}
    <circle r="48" fill="#c8ccd6" ${ln}/><circle r="20" fill="#8a8f9c" ${thin}/>
    <path d="M0 0 L${f(Math.cos((ang * Math.PI) / 180) * 40)} ${f(Math.sin((ang * Math.PI) / 180) * 40)}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/></g>`;
}

/** O suporte de madeira do dínamo: dois postes, o eixo a `axleY`, a caixa do gerador com fio até `wireTo`. */
export function dynamoFrame(x: number, base: number, axleY: number, wireTo?: [number, number], s = 1): string {
  const w = 190 * s;
  const post = (px: number) => `${rect(px - 14 * s, axleY - 20 * s, 28 * s, base - axleY + 20 * s, "#a8743e", ln)}<path d="M${f(px - 8 * s)} ${f(axleY + 40 * s)} V${f(base - 30 * s)}" stroke="#8a5a2c" stroke-width="${f(3 * s)}"/>`;
  const box = `${rect(x + w + 10 * s, base - 120 * s, 110 * s, 120 * s, "#e0503a", ln)}${rect(x + w + 30 * s, base - 96 * s, 70 * s, 40 * s, "#fff4d8", thin)}
    <path d="M${f(x + w + 65 * s)} ${f(base - 60 * s)} L${f(x + w + 80 * s)} ${f(base - 88 * s)}" stroke="${INK}" stroke-width="${f(3 * s)}"/>
    <text x="${f(x + w + 65 * s)}" y="${f(base - 18 * s)}" text-anchor="middle" font-family="DejaVu Sans" font-weight="800" font-size="${f(22 * s)}" fill="#fff4d8">kW</text>`;
  const belt = `<path d="M${f(x + w)} ${f(axleY)} L${f(x + w + 60 * s)} ${f(base - 96 * s)}" stroke="#3a3440" stroke-width="${f(7 * s)}"/>`;
  const wire = wireTo ? `<path d="M${f(x + w + 120 * s)} ${f(base - 70 * s)} C${f(x + w + 220 * s)} ${f(base - 10 * s)}, ${f(wireTo[0] - 60)} ${f(wireTo[1] + 180)}, ${f(wireTo[0])} ${f(wireTo[1])}" stroke="#2a2a34" stroke-width="${f(6 * s)}" fill="none"/>` : "";
  return `${wire}<ellipse cx="${f(x + w / 2)}" cy="${f(base)}" rx="${f(w * 0.8)}" ry="${f(18 * s)}" fill="#000" opacity="0.16"/>${post(x - w)}${post(x + w)}${belt}${box}
    <path d="M${f(x - w)} ${f(axleY)} H${f(x + w)}" stroke="#6a6e78" stroke-width="${f(10 * s)}" stroke-linecap="round"/>`;
}

/** Relógio de luz na parede: o disco gira com `ang` (graus; negativo = ao contrário). */
export function meter(x: number, y: number, ang: number, backwards = false, s = 1): string {
  const arrows = backwards
    ? `<path d="M40 -30 A50 50 0 1 0 50 10" stroke="#e0302a" stroke-width="7" fill="none"/><path d="M50 10 l-16 -4 l12 -14 z" fill="#e0302a"/>`
    : "";
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${rect(-70, -100, 140, 200, "#d8dce4", ln)}<rect x="-56" y="-86" width="112" height="120" rx="14" fill="#f4f6f8" ${thin}/>
    <ellipse cx="0" cy="-26" rx="44" ry="12" fill="#3a3440"/>
    <path d="M${f(Math.cos((ang * Math.PI) / 180) * 42)} ${f(-26 + Math.sin((ang * Math.PI) / 180) * 11)} L0 -26" stroke="#e0302a" stroke-width="6" stroke-linecap="round"/>
    ${rect(-40, -72, 80, 24, "#2a2a34")}
    ${range(5).map((i) => `<text x="${-30 + i * 15}" y="-54" font-family="DejaVu Sans Mono" font-size="18" fill="#9ef09e">${Math.abs(Math.floor(ang / 90 + i * 3)) % 10}</text>`).join("")}
    ${rect(-26, 50, 52, 36, "#8a8f9c", thin)}
    ${arrows}</g>`;
}

/** Panela de arroz elétrica com a luzinha (`on`) e vapor. */
export function riceCooker(x: number, y: number, on: number, t: number): string {
  return `<g transform="translate(${x} ${y})">
    ${on > 0.01 ? `<circle cx="0" cy="-70" r="240" fill="url(#gatoGlow)" opacity="${(on * 0.8).toFixed(2)}"/>` : ""}
    <path d="M-80 0 V-90 Q-80 -110 -60 -112 H60 Q80 -110 80 -90 V0 Z" fill="#f2f0ea" ${ln}/>
    <path d="M-84 -112 Q0 -170 84 -112 Z" fill="#e8e4da" ${ln}/><rect x="-18" y="-160" width="36" height="16" rx="6" fill="#3a3440"/>
    <circle cx="0" cy="-50" r="12" fill="${on > 0.5 ? "#ff5a3a" : "#7a2a20"}" ${thin}/>
    ${on > 0.5 ? range(3).map((i) => {
      const ph = (t * 0.8 + i / 3) % 1;
      return `<path d="M${f(-20 + i * 20)} ${f(-170 - ph * 120)} q 14 -20 0 -40 q -14 -20 0 -40" stroke="#ffffff" stroke-width="8" fill="none" opacity="${f(0.7 * (1 - ph))}" stroke-linecap="round"/>`;
    }).join("") : ""}
  </g>`;
}

/** Conta de luz (papel) — o Tel joga fora. */
export function bill(x: number, y: number, rot: number, s = 1): string {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s})">${rect(-50, -66, 100, 132, "#fffaf0", thin)}
    <text x="0" y="-36" text-anchor="middle" font-family="DejaVu Sans" font-weight="800" font-size="18" fill="${INK}">CONTA</text>
    <text x="0" y="-16" text-anchor="middle" font-family="DejaVu Sans" font-weight="800" font-size="18" fill="${INK}">DE LUZ</text>
    ${range(3).map((i) => `<path d="M-34 ${8 + i * 14} H34" stroke="#b0b4c0" stroke-width="4"/>`).join("")}
    <text x="0" y="58" text-anchor="middle" font-family="DejaVu Sans" font-weight="800" font-size="20" fill="#d8302a">R$ 999</text></g>`;
}

/** Prancheta (fiscal). */
export function clipboard(x: number, y: number, rot = 0, s = 1): string {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s})">${rect(-40, -54, 80, 108, "#b07a44", ln)}${rect(-32, -42, 64, 88, "#fffaf0")}
    ${rect(-16, -62, 32, 16, "#8a8f9c", thin)}${range(4).map((i) => `<path d="M-24 ${-26 + i * 18} H24" stroke="#9aa0ac" stroke-width="4"/>`).join("")}</g>`;
}

// ------------------------------------------------------------------------------------------------
// peças de cenário
// ------------------------------------------------------------------------------------------------
function sky(id: string, x0: number, x1: number, y0: number, y1: number, top: string, bottom: string, clouds = true): string {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
    ${rect(x0, y0, x1 - x0, y1 - y0, `url(#${id})`)}
    ${clouds ? range(7).map((i) => {
      const cx = x0 + 250 + i * ((x1 - x0) / 7) + rnd(i, 3) * 100, cy = y0 + 260 + rnd(i, 4) * 300;
      return `<g fill="#ffffff" opacity="0.85"><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="120" ry="44"/><ellipse cx="${f(cx - 60)}" cy="${f(cy + 6)}" rx="70" ry="34"/><ellipse cx="${f(cx + 50)}" cy="${f(cy - 22)}" rx="80" ry="46"/></g>`;
    }).join("") : ""}`;
}

function tree(x: number, base: number, s = 1): string {
  return `<path d="M${x - 26 * s} ${base} L${x - 16 * s} ${base - 300 * s} L${x + 16 * s} ${base - 300 * s} L${x + 26 * s} ${base} Z" fill="#7a5238" ${ln}/>
    ${range(8).map((i) => `<circle cx="${f(x + (rnd(i, 51) - 0.5) * 260 * s)}" cy="${f(base - 340 * s - rnd(i, 52) * 230 * s)}" r="${f((90 + rnd(i, 53) * 50) * s)}" fill="${i % 2 ? "#5aa860" : "#4a9450"}" ${ln}/>`).join("")}`;
}

function fence(x0: number, x1: number, base: number, h: number, color = "#e8d2a8"): string {
  const n = Math.ceil((x1 - x0) / 70);
  return `${rect(x0, base - h * 0.75, x1 - x0, 22, color, thin)}${rect(x0, base - h * 0.3, x1 - x0, 22, color, thin)}` +
    range(n).map((i) => `<path d="M${x0 + i * 70 + 6} ${base} V${base - h + 18} L${x0 + i * 70 + 30} ${base - h} L${x0 + i * 70 + 54} ${base - h + 18} V${base} Z" fill="${color}" ${thin}/>`).join("");
}

function grassTufts(x0: number, x1: number, y0: number, y1: number, n: number, color = "#3f8a4a"): string {
  return range(n).map((i) => {
    const x = x0 + rnd(i, 61) * (x1 - x0), y = y0 + rnd(i, 62) * (y1 - y0);
    return `<path d="M${f(x - 14)} ${f(y)} l6 -26 l6 20 l6 -30 l6 30 l6 -22 l4 28 Z" fill="${color}"/>`;
  }).join("");
}

// ------------------------------------------------------------------------------------------------
// 1. Quintal
// ------------------------------------------------------------------------------------------------
export const QUINTAL = {
  /** Dínamo: centro do eixo. */
  dynX: 700, axleY: 1180,
  /** Poste da lâmpada. */
  lampX: 1240, lampY: 830,
  /** Relógio de luz na parede da casa. */
  meterX: -440, meterY: 1060,
  /** Bancada (tampo). */
  benchX: -60, benchTop: 1250,
};

export function quintal(): TelSet {
  const X0 = -1500, X1 = 2600, BASE = 1320;
  const Q = QUINTAL;
  const back = sky("gatoSky", X0, X1, -900, BASE, "#7cc6f0", "#fff1d6") +
    `<circle cx="1900" cy="-200" r="110" fill="#fff4b0" opacity="0.9"/>` +
    range(5).map((i) => `<path d="M${-1500 + i * 900} ${BASE - 200} q 200 -${160 + rnd(i, 2) * 120} 450 0 q 250 -${100 + rnd(i, 3) * 100} 450 0 Z" fill="#9ccf8a" opacity="0.7"/>`).join("");
  // fundo da casa (à esquerda): parede, porta, janela, telhado, relógio de luz
  const house = `${rect(-1500, 560, 1300, BASE - 560, "#f2c48a", ln)}
    ${range(12).map((i) => `<path d="M-1500 ${600 + i * 60} H-200" stroke="#e6b47a" stroke-width="3"/>`).join("")}
    <path d="M-1560 580 L-850 260 L-140 580 Z" fill="#c4503a" ${ln}/>
    ${range(8).map((i) => `<path d="M${-1440 + i * 160} ${560} L${-1180 + i * 70} ${330}" stroke="#a8402e" stroke-width="4"/>`).join("")}
    ${rect(-1300, 860, 230, BASE - 860, "#7a4a2c", ln)}<circle cx="-1110" cy="1110" r="12" fill="#f2c94c" ${thin}/>
    ${rect(-960, 760, 300, 260, "#bfe4f4", ln)}<path d="M-810 760 V1020 M-960 890 H-660" stroke="${INK}" stroke-width="6"/>
    ${rect(-990, 1020, 360, 26, "#e8e2d4", ln)}
    <path d="M${Q.meterX} 950 V700 H-200" stroke="#2a2a34" stroke-width="6" fill="none"/>`;
  const yard = `${fence(-200, X1, BASE, 240)}${tree(2200, BASE - 10, 1.1)}`;
  const ground = perspectiveFloor(X0, X1, BASE, 2300, [500, -400], "#8cc46a", "#7ab45a", 26, 8) + grassTufts(X0, X1, BASE + 20, 2200, 90);
  // bancada de madeira (o gato fica em cima)
  const bench = `${rect(Q.benchX - 260, Q.benchTop, 520, 34, "#b07a44", ln)}${rect(Q.benchX - 230, Q.benchTop + 34, 30, FLOOR - Q.benchTop - 34, "#8a5a2c", ln)}${rect(Q.benchX + 200, Q.benchTop + 34, 30, FLOOR - Q.benchTop - 34, "#8a5a2c", ln)}
    ${rect(Q.benchX - 200, Q.benchTop + 140, 400, 18, "#8a5a2c", thin)}
    <g transform="translate(${Q.benchX + 160} ${Q.benchTop})"><rect x="-30" y="-50" width="60" height="50" rx="8" fill="#c8ccd6" ${thin}/><circle cx="0" cy="-25" r="14" fill="#8a8f9c"/></g>
    <g transform="translate(${Q.benchX - 170} ${Q.benchTop})"><path d="M-30 0 V-70 H30 V0 Z" fill="#6ac0e0" ${thin}/><text x="0" y="-26" text-anchor="middle" font-family="DejaVu Sans" font-weight="800" font-size="20" fill="${INK}">FITA</text></g>`;
  const lampPost = `${rect(Q.lampX - 12, Q.lampY - 40, 24, FLOOR - Q.lampY + 40, "#6a6e78", ln)}${rect(Q.lampX - 12, Q.lampY - 50, 120, 20, "#6a6e78", ln)}<path d="M${Q.lampX + 96} ${Q.lampY - 30} V${Q.lampY + 30}" stroke="#2a2a34" stroke-width="5"/>`;
  const dyn = dynamoFrame(Q.dynX, FLOOR, Q.axleY, [Q.lampX, FLOOR - 40]);
  const fg = grassTufts(X0, X1, 2050, 2250, 40, "#2f7a3a");
  return {
    id: "quintal",
    background: "#7cc6f0",
    floor: FLOOR,
    bounds: [X0 + 60, -800, X1 - 60, 2250],
    marks: { dinamo: Q.dynX, bancada: Q.benchX, lampada: Q.lampX, relogio: Q.meterX },
    layers: [
      { id: "sky", z: -100, parallax: 0.3, art: back },
      { id: "house", z: -95, art: house + `<g>${meter(Q.meterX, Q.meterY, 0)}</g>` },
      { id: "yard", z: -94, art: yard },
      { id: "ground", z: -90, art: ground },
      { id: "lamp", z: -86, art: lampPost },
      { id: "dynamo", z: -85, art: dyn },
      { id: "bench", z: -84, art: bench },
      TELCAM_LAYER,
      { id: "fg", z: 60, parallax: 1.25, art: fg },
    ] as LayerDef[],
    props: [],
    lighting: {
      lights: [{ id: "sun", type: "directional", angle: -40, glow: 0 }],
      shading: { light: "sun", color: "#3a4a7a", opacity: 0.22, rim: "#fff3d6", rimOpacity: 0.45, offset: 5 },
      grade: { color: "#ffe6b0", opacity: 0.06 },
      vignette: { color: "#1a2030", opacity: 0.25 },
    },
  } as TelSet;
}

// ------------------------------------------------------------------------------------------------
// 2. Cozinha
// ------------------------------------------------------------------------------------------------
export const COZINHA = { tableX: 420, tableTop: 1230, cookerX: 1240, counterTop: 1140 };

export function cozinha(): TelSet {
  const X0 = -1300, X1 = 2300, BASE = 1300;
  const C = COZINHA;
  const wall = `${rect(X0, -600, X1 - X0, BASE + 600, "#f4e2c4")}
    ${range(Math.ceil((X1 - X0) / 80)).map((i) => `<path d="M${X0 + i * 80} 820 V${BASE}" stroke="#e0ccaa" stroke-width="3"/>`).join("")}
    ${range(7).map((i) => `<path d="M${X0} ${820 + i * 70} H${X1}" stroke="#e0ccaa" stroke-width="3"/>`).join("")}
    ${rect(X0, 800, X1 - X0, 22, "#d8a26a", thin)}
    ${rect(-300, 280, 460, 400, "#aee0f4", ln)}<path d="M-70 280 V680 M-300 480 H160" stroke="${INK}" stroke-width="7"/>
    <path d="M-340 260 H200 L180 320 H-320 Z" fill="#e0503a" ${ln}/>
    ${range(5).map((i) => `<path d="M${-320 + i * 110} 320 q 30 30 60 0" stroke="#fff" stroke-width="6" fill="none"/>`).join("")}
    <circle cx="-760" cy="420" r="90" fill="#fffaf0" ${ln}/><path d="M-760 420 V360 M-760 420 L-720 440" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
  const counter = `${rect(900, C.counterTop, X1 - 900, BASE - C.counterTop + 60, "#7aa8c8", ln)}${rect(880, C.counterTop - 30, X1 - 860, 34, "#e8e2d4", ln)}
    ${range(3).map((i) => `${rect(940 + i * 420, C.counterTop + 40, 380, 120, "#8ab8d8", thin)}<circle cx="${1130 + i * 420}" cy="${C.counterTop + 100}" r="8" fill="${INK}"/>`).join("")}
    ${rect(-1240, 300, 380, BASE - 300 + 60, "#e8eef2", ln)}<path d="M-1240 760 H-860" stroke="${INK}" stroke-width="5"/>${rect(-900, 400, 16, 140, "#9aa0ac")}${rect(-900, 820, 16, 140, "#9aa0ac")}
    ${range(4).map((i) => `${rect(1500 + i * 150, 200, 130, 300, "#9ac0d8", thin)}`).join("")}`;
  const floor = perspectiveFloor(X0, X1, BASE, 2300, [500, -300], "#c89a6a", "#b4865a", 20, 8);
  const table = `<ellipse cx="${C.tableX}" cy="${FLOOR + 10}" rx="360" ry="40" fill="#000" opacity="0.14"/>
    ${rect(C.tableX - 360, C.tableTop, 720, 40, "#e06a4a", ln)}${rect(C.tableX - 380, C.tableTop - 18, 760, 24, "#f4f1ea", ln)}
    ${range(9).map((i) => `<rect x="${C.tableX - 380 + i * 84}" y="${C.tableTop - 18}" width="42" height="24" fill="#e06a4a" opacity="0.6"/>`).join("")}
    ${rect(C.tableX - 320, C.tableTop + 40, 30, FLOOR - C.tableTop - 40, "#8a5a2c", ln)}${rect(C.tableX + 290, C.tableTop + 40, 30, FLOOR - C.tableTop - 40, "#8a5a2c", ln)}
    <g transform="translate(${C.tableX + 220} ${C.tableTop - 18})"><rect x="-56" y="-46" width="112" height="46" rx="10" fill="#f2f0ea" ${thin}/><rect x="-40" y="-60" width="80" height="18" rx="6" fill="#ffd84a" ${thin}/></g>`;
  return {
    id: "cozinha",
    background: "#f4e2c4",
    floor: FLOOR,
    bounds: [X0 + 60, -500, X1 - 60, 2250],
    marks: { mesa: C.tableX, panela: C.cookerX },
    layers: [
      { id: "wall", z: -100, art: wall },
      { id: "counter", z: -95, art: counter },
      { id: "floor", z: -90, art: floor },
      { id: "table", z: -84, art: table },
      TELCAM_LAYER,
    ] as LayerDef[],
    props: [],
    lighting: {
      lights: [{ id: "win", type: "directional", angle: -30, glow: 0 }],
      shading: { light: "win", color: "#3a4a7a", opacity: 0.2, rim: "#fff3d6", rimOpacity: 0.4, offset: 5 },
      grade: { color: "#ffe0a8", opacity: 0.08 },
      vignette: { color: "#1a2030", opacity: 0.28 },
    },
  } as TelSet;
}

// ------------------------------------------------------------------------------------------------
// 3. Morro à noite: o campo de dínamos e a cidade
// ------------------------------------------------------------------------------------------------
/** Eixos do campo: fileiras de dínamos (x, y do eixo, escala). A primeira fileira é a da frente. */
export const CAMPO_DYNAMOS: { x: number; y: number; s: number }[] = (() => {
  const out: { x: number; y: number; s: number }[] = [];
  const rows = [
    { y: 1250, s: 1.0, n: 5, x0: -700, dx: 560 },
    { y: 1020, s: 0.7, n: 7, x0: -900, dx: 420 },
    { y: 860, s: 0.5, n: 9, x0: -1000, dx: 320 },
    { y: 760, s: 0.36, n: 12, x0: -1100, dx: 240 },
  ];
  for (const r of rows) for (const i of range(r.n)) out.push({ x: r.x0 + i * r.dx + (rnd(i, r.n) - 0.5) * 40, y: r.y, s: r.s });
  return out.reverse(); // de trás para a frente
})();
export const CITY = { x0: -1300, x1: 2300, base: 640 };

/** Prédios da cidade (fixos) — as janelas acendem por `on(x)` 0–1. */
export function cityWindows(on: (x: number) => number): string {
  let out = "";
  for (const i of range(26)) {
    const bx = CITY.x0 + i * 140 + rnd(i, 21) * 30, bw = 100 + rnd(i, 22) * 40, bh = 140 + rnd(i, 23) * 260;
    const v = on(bx);
    out += rect(bx, CITY.base - bh, bw, bh, v > 0.5 ? "#2a2850" : "#1a1830", thin);
    for (const r of range(Math.floor(bh / 46))) for (const c of range(Math.floor(bw / 34))) {
      const lit = v > 0.5 && rnd(i * 31 + r, c + 5) > 0.25;
      out += `<rect x="${f(bx + 10 + c * 32)}" y="${f(CITY.base - bh + 14 + r * 46)}" width="18" height="24" fill="${lit ? "#ffe27a" : "#2e2c48"}"/>`;
    }
  }
  const glow = on(CITY.x0 + 1800);
  return (glow > 0.5 ? `<ellipse cx="500" cy="${CITY.base - 60}" rx="1900" ry="260" fill="#ffd66a" opacity="0.18"/>` : "") + out;
}

export function campo(): TelSet {
  const X0 = -1400, X1 = 2400;
  const back = sky("gatoNight", X0, X1, -900, 700, "#0e1238", "#3a3a7a", false) +
    range(70).map((i) => `<circle cx="${f(X0 + rnd(i, 71) * (X1 - X0))}" cy="${f(-880 + rnd(i, 72) * 1400)}" r="${f(1.5 + rnd(i, 73) * 3)}" fill="#fff8d0" opacity="${f(0.5 + rnd(i, 74) * 0.5)}"/>`).join("") +
    `<circle cx="1700" cy="-420" r="90" fill="#f4f0d8"/><circle cx="1735" cy="-445" r="80" fill="#0e1238" opacity="0.9"/>`;
  const hill = `<path d="M${X0} 700 Q 500 600 ${X1} 700 V2300 H${X0} Z" fill="#2c5a3a"/>` +
    perspectiveFloor(X0, X1, 700, 2300, [500, -100], "#2f6a40", "#2a5e38", 22, 9) + grassTufts(X0, X1, 720, 2200, 110, "#245030");
  const frames = CAMPO_DYNAMOS.map((d) => {
    const w = 120 * d.s, base = d.y + 230 * d.s;
    return `${rect(d.x - w - 9 * d.s, d.y - 10 * d.s, 18 * d.s, base - d.y + 10 * d.s, "#8a5a2c", thin)}${rect(d.x + w - 9 * d.s, d.y - 10 * d.s, 18 * d.s, base - d.y + 10 * d.s, "#8a5a2c", thin)}
      <path d="M${f(d.x - w)} ${f(d.y)} H${f(d.x + w)}" stroke="#6a6e78" stroke-width="${f(8 * d.s)}"/>
      <path d="M${f(d.x + w)} ${f(base - 10)} C${f(d.x + w + 100)} ${f(base)}, ${f(d.x + 100)} 700, ${f(d.x * 0.6 + 200)} ${CITY.base - 20}" stroke="#14142a" stroke-width="${f(3 + 3 * d.s)}" fill="none" opacity="0.8"/>`;
  }).join("");
  return {
    id: "campo",
    background: "#0e1238",
    floor: FLOOR,
    bounds: [X0 + 60, -800, X1 - 60, 2250],
    marks: {},
    layers: [
      { id: "sky", z: -100, art: back },
      { id: "hill", z: -95, art: hill },
      { id: "frames", z: -90, art: frames },
      TELCAM_LAYER,
    ] as LayerDef[],
    props: [],
    lighting: {
      lights: [{ id: "moon", type: "directional", angle: -50, glow: 0 }],
      shading: { light: "moon", color: "#10143a", opacity: 0.32, rim: "#b8c8ff", rimOpacity: 0.5, offset: 5 },
      grade: { color: "#3a4aa8", opacity: 0.12 },
      vignette: { color: "#05060f", opacity: 0.4 },
    },
  } as TelSet;
}

// ------------------------------------------------------------------------------------------------
// 4. Espaço
// ------------------------------------------------------------------------------------------------
export function espaco(): TelSet {
  const X0 = -1300, X1 = 2400;
  const stars = rect(X0, -1500, X1 - X0, 4200, "#070a1e") +
    range(160).map((i) => `<circle cx="${f(X0 + rnd(i, 81) * (X1 - X0))}" cy="${f(-1500 + rnd(i, 82) * 4200)}" r="${f(1.5 + rnd(i, 83) * 3.5)}" fill="#ffffff" opacity="${f(0.4 + rnd(i, 84) * 0.6)}"/>`).join("") +
    `<circle cx="1700" cy="-300" r="160" fill="#d8d4cc" ${ln}/><circle cx="1650" cy="-340" r="30" fill="#bab4aa"/><circle cx="1760" cy="-240" r="44" fill="#bab4aa"/>`;
  const earth = `<circle cx="500" cy="4100" r="2600" fill="#9ad0ff" opacity="0.35"/>
    <circle cx="500" cy="4100" r="2520" fill="#3a7ad8" ${ln}/>
    <path d="M-900 1700 q 300 -120 600 -40 q 200 80 400 -20 q 120 120 -100 260 q -400 140 -900 -200 Z" fill="#5ab06a" ${ln}/>
    <path d="M900 1640 q 300 -60 700 30 q 200 140 -60 220 q -300 40 -640 -250 Z" fill="#5ab06a" ${ln}/>
    ${range(6).map((i) => `<ellipse cx="${f(-800 + i * 520)}" cy="${f(1660 + rnd(i, 91) * 160)}" rx="${f(160 + rnd(i, 92) * 120)}" ry="34" fill="#ffffff" opacity="0.75"/>`).join("")}`;
  return {
    id: "espaco",
    background: "#070a1e",
    floor: FLOOR,
    bounds: [X0 + 60, -1400, X1 - 60, 2600],
    marks: {},
    layers: [
      { id: "stars", z: -100, parallax: 0.5, art: stars },
      { id: "earth", z: -95, art: earth },
      TELCAM_LAYER,
    ] as LayerDef[],
    props: [],
    lighting: {
      lights: [{ id: "sun", type: "directional", angle: -30, glow: 0 }],
      shading: { light: "sun", color: "#10143a", opacity: 0.3, rim: "#ffffff", rimOpacity: 0.5, offset: 5 },
      grade: { color: "#3a4aa8", opacity: 0.06 },
      vignette: { color: "#000000", opacity: 0.4 },
    },
  } as TelSet;
}
