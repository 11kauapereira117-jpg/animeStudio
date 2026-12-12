/**
 * Cenários e objetos de "A máquina à prova de ladrão" (Mundo do Teo, Short vertical 1080×1920).
 *  - `calcada(noite)`: a calçada do mercadinho com a máquina de salgadinho encostada no muro de tijolo;
 *  - `raiox()`: o fundo de planta técnica (azul com grade) dos closes do mecanismo por dentro;
 *  - a máquina (`maquina`), desenhada em coordenadas de cena com todos os estados do episódio;
 *  - os mecanismos em corte (sensor de inclinação, portinha dupla, catraca, validador de moeda e de nota,
 *    feixe de luz) e os objetos (moeda, arruela, nota de brinquedo, salgadinho);
 *  - camadas de tela 1080×1920: rótulo do mecanismo, carimbo ✓/✗, alarme vermelho, noite, cartela final.
 */
import { type TelSet, INK, W, H, ln, perspectiveFloor, rect, rnd, range, thin } from "./sets";
import { TELCAM_LAYER } from "./post";
import { FLOOR } from "./sets_meianoite";

export { FLOOR };
const f = (x: number) => +x.toFixed(1);
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
type Light = TelSet["lighting"];
const txt = (x: number, y: number, s: string, size: number, fill: string, extra = "") =>
  `<text x="${f(x)}" y="${f(y)}" font-family="Arial Black,Arial" font-weight="900" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${s}</text>`;

// ------------------------------------------------------------------------------------------------
// Cenários
// ------------------------------------------------------------------------------------------------

/** Onde fica a máquina na calçada (centro e pé). */
export const MAQ = { x: 700, base: 1462 };

/** A calçada do mercadinho (dia ou noite), com a máquina encostada no muro de tijolo entre o mercadinho e a casa azul. */
export function calcada(noite = false): TelSet {
  const X0 = -1500, X1 = 3000, BASE = 1330, CURB = 1720;
  const c = noite
    ? { sky0: "#0a1030", sky1: "#28305a", merc: "#8a7440", tijolo: "#6a3a34", junta: "#4a2a28", casa: "#3a4a6a", muro: "#5a5a66", calc: "#6a6a74", calc2: "#5e5e68", rua: "#2a2a38", rua2: "#24243a", janela: "#f4d890", toldo: ["#2a6a4a", "#c8c8c0"] }
    : { sky0: "#5ab4ec", sky1: "#e8f6fc", merc: "#f2c75a", tijolo: "#c8664a", junta: "#e8b8a0", casa: "#7ab0dc", muro: "#d8d4cc", calc: "#d6d0c6", calc2: "#c4bcb0", rua: "#5e5f76", rua2: "#55566c", janela: "#cfe8f6", toldo: ["#3aa06a", "#ffffff"] };
  const sky = `<defs><linearGradient id="mqSky${noite ? "N" : "D"}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.sky0}"/><stop offset="1" stop-color="${c.sky1}"/></linearGradient></defs>
    ${rect(X0 - 600, -900, X1 - X0 + 1200, BASE + 900, `url(#mqSky${noite ? "N" : "D"})`)}
    ${noite
      ? range(40).map((i) => `<circle cx="${f(X0 - 400 + rnd(i, 3) * (X1 - X0 + 800))}" cy="${f(-800 + rnd(i, 4) * 900)}" r="${f(2 + rnd(i, 5) * 3)}" fill="#fff" opacity="${f(0.5 + 0.5 * rnd(i, 6))}"/>`).join("") + `<circle cx="1900" cy="-500" r="110" fill="#f4f0d8"/><circle cx="1950" cy="-530" r="100" fill="${c.sky0}"/>`
      : range(6).map((i) => `<path d="M${X0 + 200 + i * 750 + rnd(i, 7) * 200} ${-560 + rnd(i, 8) * 300} q 60 -50 140 -10 q 60 -40 120 10 q 60 0 70 30 z" fill="#fff" opacity="0.9"/>`).join("")}`;
  // mercadinho (x -1400..280)
  const mx0 = -1400, mx1 = 280, top = BASE - 1080;
  const prateleiras = range(4).map((r) => `${rect(-1290, 820 + r * 110, 760, 12, "#8a6a4a")}${range(11).map((k) => rect(-1280 + k * 68, 760 + r * 110, 52, 60, ["#e84a3a", "#f2c230", "#3a8ad8", "#4ab06a", "#f08a3a"][(k + r) % 5], thin)).join("")}`).join("");
  const mercadinho = `<g>${rect(mx0, top, mx1 - mx0, BASE - top, c.merc, ln)}
    ${rect(mx0 + 60, top + 60, mx1 - mx0 - 120, 150, noite ? "#3a3020" : "#fff6e6", ln)}${txt((mx0 + mx1) / 2, top + 165, "MERCADINHO", 96, noite ? "#f2c75a" : "#d8342f")}
    ${rect(-1320, 700, 820, 600, "#3a3550", ln)}${rect(-1308, 712, 796, 576, noite ? "#e8d4a0" : "#e9f4fb")}${prateleiras}
    ${range(14).map((k) => `<path d="M${-1340 + k * 64} 600 h64 v90 q-32 28 -64 0 z" fill="${k % 2 ? c.toldo[0] : c.toldo[1]}" ${thin}/>`).join("")}
    ${rect(-400, 760, 280, BASE - 760, "#6a4a3a", ln)}${rect(-375, 790, 230, 300, c.janela, thin)}<circle cx="-160" cy="1060" r="12" fill="#f2c94c"/>
    ${rect(-90, 880, 300, 220, "#fffaf0", ln)}${txt(60, 960, "PÃO", 52, "#d8342f")}${txt(60, 1030, "QUENTINHO", 40, INK)}</g>`;
  // muro de tijolo (280..1140) com a plaquinha "LANCHES 24H"
  const tx0 = 280, tx1 = 1140, tTop = BASE - 940;
  const tijolos = range(Math.ceil((BASE - tTop) / 60)).map((r) => range(Math.ceil((tx1 - tx0) / 120) + 1).map((k) => {
    const x = tx0 + k * 120 - (r % 2 ? 60 : 0);
    return `<rect x="${Math.max(tx0, x)}" y="${tTop + r * 60}" width="${Math.min(120, tx1 - Math.max(tx0, x))}" height="60" fill="${c.tijolo}" stroke="${c.junta}" stroke-width="6" opacity="${f(0.88 + 0.12 * rnd(r * 9 + k, 2))}"/>`;
  }).join("")).join("");
  const placa = `<g transform="translate(${MAQ.x} ${tTop + 130})">${rect(-210, -70, 420, 130, noite ? "#1a1a2a" : "#2b2330", ln)}${txt(0, 18, "LANCHES 24H", 58, noite ? "#ff5a7a" : "#ffd84a", noite ? `style="filter:drop-shadow(0 0 12px #ff5a7a)"` : "")}</g>`;
  const muro = `<g>${tijolos}${rect(tx0, tTop - 30, tx1 - tx0, 30, "#8a8a94", ln)}${placa}</g>`;
  // casa azul (1140..2100) com portão e janela
  const casa = `<g>${rect(1140, BASE - 1000, 960, 1000, c.casa, ln)}<path d="M1100 ${BASE - 1000} L1620 ${BASE - 1260} L2140 ${BASE - 1000} Z" fill="#b8584a" ${ln}/>
    ${rect(1260, 520, 320, 300, "#3a3550", ln)}${rect(1272, 532, 296, 276, c.janela)}<path d="M1420 532 V808 M1272 670 H1568" stroke="${INK}" stroke-width="6"/>
    ${rect(1700, 820, 320, BASE - 820, "#5a5a66", ln)}${range(8).map((k) => `<path d="M${1720 + k * 40} 830 V${BASE - 10}" stroke="#3a3a46" stroke-width="10"/>`).join("")}</g>`;
  const muro2 = `<g>${rect(2100, BASE - 700, 900, 700, c.muro, ln)}${rect(2300, 850, 300, 380, noite ? "#6a5a7a" : "#ffe08a", ln)}${txt(2450, 960, "FESTA", 54, "#d8342f")}${txt(2450, 1040, "JUNINA", 54, "#3a6ad8")}${txt(2450, 1140, "SÁB", 46, INK)}</g>`;
  const ground = `${rect(X0, BASE, X1 - X0, CURB - BASE, c.calc)}
    ${range(70).map((i) => `<path d="M${X0 + i * 70} ${BASE} L${X0 + i * 70 - 50} ${CURB}" stroke="${c.calc2}" stroke-width="3"/>`).join("")}
    <path d="M${X0} ${BASE + 130} H${X1} M${X0} ${BASE + 280} H${X1}" stroke="${c.calc2}" stroke-width="3"/>
    ${rect(X0, CURB, X1 - X0, 36, noite ? "#7a7a84" : "#b8b0a4", ln)}
    ${perspectiveFloor(X0, X1, CURB + 36, 2400, [700, 900], c.rua, c.rua2, 40, 4)}
    ${range(15).map((i) => rect(X0 + 60 + i * 320, 2000, 180, 22, "#f4e8b8", 'opacity="0.85"')).join("")}`;
  const poste = (x: number) => `<g>${rect(x - 14, 260, 28, CURB - 260, "#4a4a56", ln)}<path d="M${x} 270 Q${x} 200 ${x - 120} 200" stroke="#4a4a56" stroke-width="22" fill="none"/>
    ${rect(x - 200, 190, 130, 40, "#3a3a46", ln)}${noite ? `<path d="M${x - 190} 230 L${x - 480} ${CURB} H${x + 220} L${x - 80} 230 Z" fill="#ffe8a0" opacity="0.18"/><ellipse cx="${x - 135}" cy="232" rx="70" ry="24" fill="#fff4c0"/>` : ""}</g>`;
  const lixeira = `<g>${rect(-640, 1380, 110, 150, "#3a8a5a", ln)}${rect(-656, 1366, 142, 26, "#2a6a4a", ln)}</g>`;
  const vaso = `<g>${rect(1170, 1400, 110, 110, "#b8584a", ln)}<circle cx="1225" cy="1360" r="80" fill="#4a9a5a" ${ln}/><circle cx="1185" cy="1330" r="50" fill="#58aa68" ${thin}/></g>`;
  const fg = `<g>${range(5).map((i) => `<circle cx="${-900 + i * 900 + rnd(i, 71) * 100}" cy="${2180 + rnd(i, 72) * 40}" r="${130 + rnd(i, 73) * 50}" fill="${i % 2 ? "#3a7a4a" : "#4a8a5a"}" ${ln}/>`).join("")}</g>`;
  return {
    id: noite ? "calcadaNoite" : "calcada",
    background: c.sky1,
    floor: FLOOR,
    bounds: [X0 + 60, -700, X1 - 60, 2300],
    marks: { maquina: MAQ.x, mercadinho: -500, casa: 1500 },
    layers: [
      { id: "sky", z: -100, parallax: 0.15, art: sky },
      { id: "predios", z: -90, art: mercadinho + muro + casa + muro2 },
      { id: "chao", z: -85, art: ground },
      { id: "props", z: -80, art: poste(2060) + lixeira + vaso },
      TELCAM_LAYER,
      { id: "fg", z: 60, parallax: 1.25, art: fg },
    ] as TelSet["layers"],
    props: [],
    lighting: (noite
      ? {
        lights: [{ id: "poste", type: "point", x: 1925, y: 400, radius: 1500, glow: 0.3, color: "#ffe8a0" }, { id: "key", type: "directional", angle: -30, glow: 0 }],
        shading: { light: "key", color: "#10183a", opacity: 0.34, rim: "#9ab0ff", rimOpacity: 0.45, offset: 6 },
        grade: { color: "#2a3a8a", opacity: 0.3 },
        vignette: { color: "#03050f", opacity: 0.6 },
      }
      : {
        lights: [{ id: "sun", type: "point", x: 1200, y: -300, radius: 1700, glow: 0.22, color: "#fff2c0" }, { id: "key", type: "directional", angle: 35, glow: 0 }],
        shading: { light: "key", color: "#4a5a8a", opacity: 0.22, rim: "#fff3d6", rimOpacity: 0.5, offset: 5 },
        grade: { color: "#ffe0a0", opacity: 0.07 },
        vignette: { color: "#203048", opacity: 0.22 },
      }) as Light,
  } as TelSet;
}

/** Centro dos desenhos dos closes por dentro (planta técnica). */
export const RX = { x: 540, y: 960 };

/** Fundo de planta técnica: azul-escuro com grade fina e grossa (o "raio-x" dos mecanismos). */
export function raiox(): TelSet {
  const X0 = -1600, X1 = 2700, Y0 = -1200, Y1 = 3100;
  const grade = range(Math.ceil((X1 - X0) / 60)).map((i) => `<path d="M${X0 + i * 60} ${Y0} V${Y1}" stroke="${i % 5 ? "#1a3460" : "#25498a"}" stroke-width="${i % 5 ? 2 : 4}"/>`).join("") +
    range(Math.ceil((Y1 - Y0) / 60)).map((i) => `<path d="M${X0} ${Y0 + i * 60} H${X1}" stroke="${i % 5 ? "#1a3460" : "#25498a"}" stroke-width="${i % 5 ? 2 : 4}"/>`).join("");
  return {
    id: "raiox",
    background: "#0e1f3d",
    floor: FLOOR,
    bounds: [X0 + 60, Y0 + 60, X1 - 60, Y1 - 60],
    marks: {},
    layers: [{ id: "grade", z: -100, art: rect(X0, Y0, X1 - X0, Y1 - Y0, "#0e1f3d") + grade }, TELCAM_LAYER] as TelSet["layers"],
    props: [],
    lighting: {
      lights: [{ id: "key", type: "directional", angle: -30, glow: 0 }],
      shading: { light: "key", color: "#000", opacity: 0, rim: "#fff", rimOpacity: 0, offset: 0 },
      grade: { color: "#2a5ab0", opacity: 0.04 },
      vignette: { color: "#02060f", opacity: 0.55 },
    } as Light,
  } as TelSet;
}

// ------------------------------------------------------------------------------------------------
// Objetos pequenos (coordenadas de cena)
// ------------------------------------------------------------------------------------------------

const CORES = ["#e84a3a", "#f2c230", "#3a8ad8", "#4ab06a"];
/** Pacote de salgadinho (centro em x,y; 66×92 em s=1). */
export function salgadinho(x: number, y: number, s = 1, rot = 0, cor = CORES[0], k = 0): string {
  const zig = (y0: number) => range(7).map((i) => `l${f(66 / 7 / 2)} ${i % 2 ? 6 : -6} l${f(66 / 7 / 2)} ${i % 2 ? -6 : 6}`).join(" ");
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s})">
    <path d="M-33 -40 ${zig(-40)} Q38 0 33 40 ${range(7).map((i) => `l${f(-66 / 14)} ${i % 2 ? -6 : 6} l${f(-66 / 14)} ${i % 2 ? 6 : -6}`).join(" ")} Q-38 0 -33 -40 Z" fill="${cor}" ${thin}/>
    <ellipse cx="0" cy="2" rx="21" ry="15" fill="#fff8e8"/><path d="M-12 2 q12 ${k % 2 ? -10 : 10} 24 0" stroke="${cor}" stroke-width="5" fill="none"/>
    <path d="M-24 -28 l8 50" stroke="#fff" stroke-width="5" opacity="0.45" stroke-linecap="round"/></g>`;
}
/** Moeda dourada (de frente ou de lado: `lado` 0..1 achata). */
export function moeda(x: number, y: number, r = 30, lado = 0, rot = 0): string {
  const rx = r * (1 - 0.85 * lado);
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"><ellipse rx="${f(rx)}" ry="${r}" fill="#e8b830" ${thin}/><ellipse rx="${f(rx * 0.74)}" ry="${f(r * 0.74)}" fill="none" stroke="#c8902a" stroke-width="3"/>
    ${lado < 0.5 ? `<text y="${f(r * 0.32)}" font-family="Arial Black,Arial" font-size="${f(r * 0.9)}" fill="#a8741a" text-anchor="middle" transform="scale(${f(1 - 0.85 * lado)} 1)">1</text>` : ""}</g>`;
}
/** Arruela de metal (prateada, com o furo no meio). */
export function arruela(x: number, y: number, r = 30, lado = 0, rot = 0): string {
  const rx = r * (1 - 0.85 * lado);
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"><ellipse rx="${f(rx)}" ry="${r}" fill="#a8b0bc" ${thin}/><ellipse rx="${f(rx * 0.38)}" ry="${f(r * 0.38)}" fill="#0e1f3d" ${thin}/>
    <path d="M${f(-rx * 0.6)} ${f(-r * 0.5)} q${f(rx * 0.3)} ${f(-r * 0.3)} ${f(rx * 0.7)} ${f(-r * 0.3)}" stroke="#eef2f6" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
}
/** Nota de brinquedo (cores de brinquedo, um palhaço sorridente, "BANCO DO BRINQUEDO"). */
export function notaBrinquedo(x: number, y: number, s = 1, rot = 0): string {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s})">${rect(-150, -70, 300, 140, "#ff9ad0", ln)}${rect(-136, -56, 272, 112, "none", `stroke="#c8409a" stroke-width="4" stroke-dasharray="10 6"`)}
    <circle cx="0" cy="0" r="40" fill="#fff4c8" ${thin}/><circle cx="-13" cy="-6" r="5" fill="${INK}"/><circle cx="13" cy="-6" r="5" fill="${INK}"/><circle cx="0" cy="6" r="8" fill="#e84a3a"/><path d="M-18 16 q18 16 36 0" stroke="${INK}" stroke-width="4" fill="none"/>
    ${txt(-95, 12, "100", 34, "#c8409a")}${txt(95, 12, "100", 34, "#c8409a")}${txt(0, 62, "BANCO DO BRINQUEDO", 18, "#7a2a6a")}</g>`;
}
/** Nota de verdade (verde, com as faixas de tinta magnética escondidas: `tinta` 0..1 acende). */
export function notaReal(x: number, y: number, s = 1, rot = 0, tinta = 0): string {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s})">${rect(-150, -70, 300, 140, "#8ac8a0", ln)}<circle cx="60" cy="0" r="40" fill="#c8e8d0" ${thin}/>${txt(-80, 18, "5", 60, "#2a6a4a")}
    ${tinta > 0 ? range(4).map((k) => rect(-130 + k * 22, -60, 8, 120, "#5affc8", `opacity="${f(tinta)}"`)).join("") : ""}</g>`;
}

// ------------------------------------------------------------------------------------------------
// A máquina de salgadinho
// ------------------------------------------------------------------------------------------------

export interface MaqState {
  /** Inclinação (graus; + para a direita, girando no canto de baixo daquele lado). */
  tilt?: number;
  /** Alarme 0..1 (sirene em cima piscando, "TRAVADO"). */
  alarme?: number;
  t?: number;
  display?: string;
  displayCor?: string;
  /** Parafusos e cantoneiras no pé (0..1 aparecendo; >1 = já firmes). */
  parafusos?: number;
  /** Espirais vazias (0..15: 4 fileiras × 4 colunas). */
  falta?: number[];
  /** Salgadinho caindo (0..1 do espiral até o fundo). */
  cai?: { slot: number; u: number };
  /** Salgadinho preso na ponta da espiral (0..1: tombando para a frente). */
  preso?: { slot: number; u: number };
  /** Espiral girando (graus). */
  gira?: { slot: number; ang: number };
  /** Portinha de baixo (0..1 aberta para dentro). */
  portinha?: number;
  /** Salgadinho na gaveta de baixo (aparece com a portinha aberta). */
  naGaveta?: number;
  /** Moeda no troco (0..1). */
  troco?: number;
  /** Nota saindo da fenda (0..1) e de que tipo. */
  nota?: number;
  notaTipo?: "brinquedo" | "real";
  /** Destaque na fenda da moeda / da nota (0..1). */
  luzMoeda?: number;
  luzNota?: number;
  /** Janela acesa (à noite). */
  acesa?: boolean;
  /** Barbante saindo da fenda da moeda (comprimento para cima, px) e se foi cortado. */
  barbante?: number;
}

/** Posição (relativa ao pé da máquina) do centro do salgadinho de cada espiral. */
export function slotPos(slot: number): [number, number] {
  const r = Math.floor(slot / 4), c = slot % 4;
  return [-209 + c * 92, -750 + r * 150 - 50];
}
/** Pontos da máquina (relativos ao pé, sem inclinação) usados nas cenas. */
export const MQ = { fendaMoeda: [195, -610] as const, fendaNota: [195, -535] as const, troco: [200, -440] as const, portinha: [-65, -180] as const, display: [195, -852] as const, sirene: [0, -1040] as const };

export function maquina(x: number, base: number, o: MaqState = {}): string {
  const t = o.t ?? 0;
  const tilt = o.tilt ?? 0;
  const piv = tilt >= 0 ? 280 : -280;
  const falta = new Set(o.falta ?? []);
  if (o.cai) falta.add(o.cai.slot);
  if (o.preso) falta.add(o.preso.slot);
  const blink = (o.alarme ?? 0) > 0 && Math.floor(t * 6) % 2 === 0;
  const coil = (cx: number, cy: number, ang: number, i: number) => {
    const ph = ((ang % 360) + 360) % 360 / 360 * 22;
    return `<path d="M${f(cx - 40 - ph)} ${cy} ${range(5).map(() => "q5.5 -16 11 0 q5.5 10 11 0").join(" ")}" stroke="#c8ccd8" stroke-width="4.5" fill="none" clip-path="url(#mqCoil${i})"/>`;
  };
  const bags = range(16).map((i) => {
    const [sx, sy] = slotPos(i);
    const r = Math.floor(i / 4), c = i % 4;
    const shelf = -750 + r * 150;
    const ang = o.gira?.slot === i ? o.gira.ang : 0;
    const bag = falta.has(i) ? "" : salgadinho(sx, sy, 1, 0, CORES[c], r);
    return `${bag}<clipPath id="mqCoil${i}"><rect x="${sx - 42}" y="${shelf - 20}" width="84" height="30"/></clipPath>${coil(sx, shelf - 4, ang, i)}${rect(sx - 46, shelf, 92, 10, "#8a8c98")}<text x="${sx}" y="${shelf + 36}" font-family="Arial" font-weight="700" font-size="18" fill="#c8ccd8" text-anchor="middle">${String.fromCharCode(65 + r)}${c + 1}</text>`;
  }).join("");
  let moving = "";
  if (o.cai) {
    const [sx, sy] = slotPos(o.cai.slot);
    const u = clamp(o.cai.u);
    const y = sy + (-200 - sy) * u * u;
    moving += salgadinho(sx + 20 * u, y, 1, 140 * u, CORES[o.cai.slot % 4]);
  }
  if (o.preso) {
    const [sx, sy] = slotPos(o.preso.slot);
    const u = clamp(o.preso.u);
    moving += salgadinho(sx + 6 * u, sy + 22 * u, 1, 28 * u + 3 * Math.sin(t * 9) * (u > 0.9 ? 1 : 0), CORES[o.preso.slot % 4]);
  }
  const win = o.acesa ? "#3a4a66" : "#2a3446";
  const display = `${rect(135, -880, 120, 56, "#0c2a1a", thin)}<text x="195" y="-844" font-family="Courier New,monospace" font-weight="900" font-size="${(o.display ?? "R$ 5,00").length > 7 ? 17 : 22}" fill="${o.displayCor ?? "#6af08a"}" text-anchor="middle">${o.display ?? "R$ 5,00"}</text>`;
  const keypad = range(12).map((k) => rect(148 + (k % 3) * 34, -800 + Math.floor(k / 3) * 34, 26, 26, "#e8e8f0", `rx="5" ${thin}`)).join("");
  const fendaM = `${rect(150, -650, 90, 72, "#b8bcc8", `rx="8" ${thin}`)}${rect(190, -640, 10, 46, "#14141a", 'rx="4"')}${o.luzMoeda ? `<rect x="185" y="-645" width="20" height="56" rx="6" fill="#ffe27a" opacity="${f(0.6 * o.luzMoeda)}"/>` : ""}<text x="195" y="-582" font-family="Arial" font-weight="700" font-size="13" fill="${INK}" text-anchor="middle">MOEDA</text>`;
  const fendaN = `${rect(145, -560, 100, 50, "#b8bcc8", `rx="8" ${thin}`)}${rect(158, -540, 74, 9, "#14141a", 'rx="4"')}<path d="M180 -522 l15 10 l15 -10" stroke="#3ab06a" stroke-width="4" fill="none"/>${o.luzNota ? `<rect x="152" y="-546" width="86" height="22" rx="6" fill="#7af0ff" opacity="${f(0.6 * o.luzNota)}"/>` : ""}`;
  const nota = o.nota ? `<g transform="translate(195 ${f(-531 + 60 * o.nota)})">${o.notaTipo === "real" ? notaReal(0, 0, 0.5, 90) : notaBrinquedo(0, 0, 0.5, 90)}</g>` : "";
  const troco = `${rect(160, -470, 80, 60, "#2a2a34", `rx="8" ${thin}`)}<text x="200" y="-398" font-family="Arial" font-weight="700" font-size="13" fill="${INK}" text-anchor="middle">TROCO</text>${o.troco ? moeda(200, -444, 18, 0.65) : ""}`;
  const pu = clamp(o.portinha ?? 0);
  const portinha = `${rect(-235, -255, 340, 150, "#14141c", `rx="10" ${ln}`)}${o.naGaveta && pu > 0.2 ? salgadinho(-65, -176, 0.95, 80, CORES[(o.naGaveta - 1) % 4]) : ""}
    ${rect(-222, -242, 314, f(124 * (1 - 0.82 * pu)), "#b8bcc8", `rx="6" ${thin}`)}${pu < 0.5 ? `<text x="-65" y="${f(-172 - 40 * pu)}" font-family="Arial Black,Arial" font-size="24" fill="${INK}" text-anchor="middle">EMPURRE</text>` : ""}`;
  const parafusos = o.parafusos ? range(2).map((k) => {
    const sx = k ? 300 : -300, a = clamp(o.parafusos!);
    return `<g opacity="${f(a)}">${rect(sx - 40, -60, 80, 60, "#9aa0ac", ln)}<circle cx="${sx - 16}" cy="-10" r="12" fill="#d8dce4" ${thin}/><circle cx="${sx + 16}" cy="-10" r="12" fill="#d8dce4" ${thin}/>
      <path d="M${sx - 24} -10 h16 M${sx + 8} -10 h16" stroke="${INK}" stroke-width="3" transform="rotate(${f(o.parafusos! > 1 ? 0 : 720 * a)} ${sx} -10)"/></g>`;
  }).join("") : "";
  const sirene = `<g transform="translate(0 -1000)">${rect(-60, -12, 120, 16, "#3a3a46", thin)}<path d="M-42 -12 A42 42 0 0 1 42 -12 Z" fill="${blink ? "#ff2a2a" : (o.alarme ?? 0) > 0 ? "#a81a1a" : "#7a2a2a"}" ${ln}/>
    ${blink ? range(7).map((k) => { const a = Math.PI * (1 + k / 6); return `<path d="M${f(60 * Math.cos(a))} ${f(-12 + 60 * Math.sin(a))} L${f(110 * Math.cos(a))} ${f(-12 + 110 * Math.sin(a))}" stroke="#ff4a4a" stroke-width="9" stroke-linecap="round"/>`; }).join("") + `<circle cx="0" cy="-20" r="90" fill="#ff2a2a" opacity="0.25"/>` : ""}</g>`;
  const barbante = o.barbante ? `<path d="M195 -620 Q${f(195 + 30 * Math.sin(t * 5))} ${f(-620 - o.barbante / 2)} 200 ${f(-620 - o.barbante)}" stroke="#f4eee0" stroke-width="5" fill="none"/>` : "";
  return `<g transform="translate(${f(x)} ${f(base)}) rotate(${f(tilt)} ${piv} 0)">
    <ellipse cx="0" cy="6" rx="330" ry="26" fill="#000" opacity="0.25"/>
    <path d="M280 -1000 L330 -970 V-20 L280 -40 Z" fill="#9a1e24" ${ln}/>
    ${rect(-280, -1000, 560, 960, "#d8343a", `rx="18" ${ln}`)}
    ${rect(-262, -988, 524, 80, "#2b2330", 'rx="10"')}${txt(-70, -928, "LANCHE+", 54, "#ffd84a")}<circle cx="190" cy="-948" r="26" fill="#ffd84a" ${thin}/><path d="M178 -948 h24 M190 -960 v24" stroke="#d8343a" stroke-width="6"/>
    ${rect(-258, -894, 376, 618, win, `rx="8" ${ln}`)}${o.acesa ? rect(-250, -886, 360, 602, "#fff6d0", 'opacity="0.12"') : ""}
    ${bags}${moving}
    <path d="M-240 -880 L-140 -880 L-250 -560 Z M-80 -880 L-40 -880 L-250 -300 L-250 -420 Z" fill="#fff" opacity="0.12"/>
    ${rect(126, -894, 140, 618, "#c42a30", `rx="8" ${thin}`)}${display}${keypad}${fendaM}${fendaN}${nota}${troco}
    ${portinha}${rect(-280, -90, 560, 50, "#2b2330", 'rx="6"')}
    ${rect(-262, -40, 60, 40, "#4a4a56", thin)}${rect(202, -40, 60, 40, "#4a4a56", thin)}${parafusos}${sirene}${barbante}</g>`;
}

/** A máquina carregada nas costas/por cima da cabeça (deitada), para o gancho. Em coordenadas do personagem. */
export function maquinaDeitada(t: number): string {
  const s = 0.56, bob = 8 * Math.sin(t * 16);
  return `<g transform="translate(0 ${f(-850 + bob)}) rotate(-84) scale(${s}) translate(0 500)">${maquina(0, 0, { t, falta: [2, 5, 11], display: "SOCORRO", displayCor: "#ff6a6a" })}</g>`;
}

// ------------------------------------------------------------------------------------------------
// Mecanismos em corte (fundo de planta técnica, em volta de RX)
// ------------------------------------------------------------------------------------------------

const AZUL = "#7ad8ff", OK = "#5af08a", NAO = "#ff4a5a", COBRE = "#e8904a";
/** Silhueta da máquina com um círculo onde fica a peça (o "onde está isso?"), canto de cima. */
export function ondeFica(x: number, y: number, px: number, py: number, op = 1): string {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(0.22)" opacity="${f(op)}">${rect(-280, -1000, 560, 1000, "none", `rx="18" stroke="${AZUL}" stroke-width="14"`)}${rect(-258, -894, 376, 618, "none", `stroke="${AZUL}" stroke-width="8"`)}
    <circle cx="${px}" cy="${py}" r="110" fill="none" stroke="#ffd84a" stroke-width="18"/><circle cx="${px}" cy="${py}" r="26" fill="#ffd84a"/></g>`;
}

/** Sensor de inclinação: cápsula com uma bolinha de metal que rola para o lado mais baixo; ao encostar nos contatos, faísca e o LED do alarme acende. */
export function sensorInclinacao(cx: number, cy: number, ang: number, t: number): string {
  const L = 520, R = 70;
  const pos = clamp(ang / 9, -1, 1);
  const bx = pos * (L / 2 - R - 6);
  const toca = Math.abs(pos) > 0.92;
  const lado = pos >= 0 ? 1 : -1;
  const faisca = toca ? range(6).map((k) => { const a = (k / 6) * Math.PI * 2 + t * 13; return `<path d="M${f(lado * (L / 2 - 20))} 0 l${f(46 * Math.cos(a))} ${f(46 * Math.sin(a))}" stroke="#ffe27a" stroke-width="6" stroke-linecap="round"/>`; }).join("") : "";
  return `<g transform="translate(${cx} ${cy})">
    ${rect(-380, 120, 760, 200, "#1f6a3a", `rx="16" stroke="${AZUL}" stroke-width="4"`)}${range(6).map((k) => `<path d="M${-340 + k * 130} 150 v60 h60" stroke="#e8c060" stroke-width="5" fill="none"/>`).join("")}
    <circle cx="260" cy="230" r="34" fill="${toca && Math.floor(t * 8) % 2 ? "#ff3030" : "#5a1a1a"}" stroke="#fff" stroke-width="4"/>${toca ? `<circle cx="260" cy="230" r="80" fill="#ff3030" opacity="0.3"/>` : ""}
    <text x="260" y="300" font-family="Arial Black,Arial" font-size="22" fill="#fff" text-anchor="middle">ALARME</text>
    <g transform="rotate(${f(ang)})">
      <rect x="${-L / 2}" y="${-R - 10}" width="${L}" height="${2 * R + 20}" rx="${R + 10}" fill="#bfe8ff" fill-opacity="0.18" stroke="${AZUL}" stroke-width="6"/>
      ${[-1, 1].map((sd) => `${rect(sd * (L / 2 - 30) - 12, -40, 24, 80, COBRE, thin)}`).join("")}
      <circle cx="${f(bx)}" cy="${R - 60}" r="${R - 14}" fill="#c8ccd8" stroke="${INK}" stroke-width="4"/><circle cx="${f(bx - 18)}" cy="${R - 78}" r="14" fill="#fff" opacity="0.8"/>
      ${faisca}
    </g></g>`;
}

/** Portinha dupla em corte (de lado): a de fora abre para dentro e, presa pela haste, a de dentro fecha. `braco` 0..1 entrando (para na de dentro). */
export function portinhaDupla(cx: number, cy: number, u: number, braco: number, t: number): string {
  const a1 = 72 * clamp(u), a2 = 90 - 90 * clamp(u);
  const hx1 = -200, hy = -180, hx2 = 120;
  const r1 = (deg: number) => [hx1 + 230 * Math.sin((deg * Math.PI) / 180), hy + 230 * Math.cos((deg * Math.PI) / 180)];
  const p1 = r1(a1);
  const p2 = [hx2 + 230 * Math.sin(((a2) * Math.PI) / 180), hy + 230 * Math.cos(((a2) * Math.PI) / 180)];
  const mx1 = r1(a1 * 0.5), mx2 = [hx2 + 120 * Math.sin((a2 * Math.PI) / 180), hy + 120 * Math.cos((a2 * Math.PI) / 180)];
  const bx = -620 + clamp(braco) * 600;
  const bonk = braco >= 0.99;
  return `<g transform="translate(${cx} ${cy})">
    ${rect(-260, -560, 40, 380, "#3a5a8a", `stroke="${AZUL}" stroke-width="5"`)}${rect(-260, 60, 40, 300, "#3a5a8a", `stroke="${AZUL}" stroke-width="5"`)}
    ${rect(-220, 330, 700, 30, "#3a5a8a", `stroke="${AZUL}" stroke-width="5"`)}${rect(380, -560, 30, 890, "#3a5a8a", `stroke="${AZUL}" stroke-width="5"`)}
    ${salgadinho(300, 270, 1.3, 75, "#e84a3a")}
    <text x="-380" y="-260" font-family="Arial Black,Arial" font-size="30" fill="${AZUL}" text-anchor="middle">FORA</text><text x="260" y="-260" font-family="Arial Black,Arial" font-size="30" fill="${AZUL}" text-anchor="middle">DENTRO</text>
    <path d="M${f(mx1[0])} ${f(mx1[1])} L${f(mx2[0])} ${f(mx2[1])}" stroke="#ffd84a" stroke-width="10" stroke-linecap="round"/>
    <path d="M${hx1} ${hy} L${f(p1[0])} ${f(p1[1])}" stroke="#d8dce4" stroke-width="22" stroke-linecap="round"/><circle cx="${hx1}" cy="${hy}" r="16" fill="#ffd84a" stroke="${INK}" stroke-width="4"/>
    <path d="M${hx2} ${hy} L${f(p2[0])} ${f(p2[1])}" stroke="#d8dce4" stroke-width="22" stroke-linecap="round"/><circle cx="${hx2}" cy="${hy}" r="16" fill="#ffd84a" stroke="${INK}" stroke-width="4"/>
    ${braco > 0 ? `<g transform="translate(${f(bx + (bonk ? 6 * Math.sin(t * 40) : 0))} 80)">${range(8).map((k) => rect(-520 + k * 60, -38, 60, 76, k % 2 ? "#24212a" : "#f4f1ea", thin)).join("")}<ellipse cx="0" cy="0" rx="66" ry="46" fill="#e7b48c" ${ln}/>${range(4).map((k) => `<path d="M30 ${-30 + k * 20} h46" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M30 ${-30 + k * 20} h44" stroke="#e7b48c" stroke-width="11" stroke-linecap="round"/>`).join("")}</g>` : ""}
    ${bonk ? `<text x="${f(bx + 140)}" y="0" font-family="Arial Black,Arial" font-size="64" fill="#ffd84a" stroke="${INK}" stroke-width="8" paint-order="stroke" transform="rotate(-12 ${f(bx + 140)} 0)">TÓIM!</text>` : ""}
  </g>`;
}

/** O caminho da moeda por dentro (tubo vertical), com a catraca (roda dentada que só gira para um lado), a trava e a lâmina.
 * `my` = altura da moeda no tubo (px a partir da fenda); `ang` = giro da catraca; `trava` = a lingueta segurando;
 * `fio` = comprimento do barbante acima da moeda (0 = sem barbante); `corte` 0..1 a lâmina fechando (1 = cortou). */
export function caminhoMoeda(cx: number, cy: number, o: { my: number; ang?: number; catraca?: boolean; fio?: boolean; corte?: number; puxa?: number; t?: number; arruela?: boolean }): string {
  const t = o.t ?? 0;
  const top = -720, bot = 640;
  const tubo = `${rect(-70, top, 20, bot - top, "#3a5a8a", `stroke="${AZUL}" stroke-width="5"`)}${rect(50, top, 20, bot - top, "#3a5a8a", `stroke="${AZUL}" stroke-width="5"`)}
    ${rect(-200, top - 60, 400, 60, "#c42a30", `stroke="${AZUL}" stroke-width="5"`)}${rect(-8, top - 60, 16, 60, "#0e1f3d")}<text x="0" y="${top - 80}" font-family="Arial Black,Arial" font-size="30" fill="${AZUL}" text-anchor="middle">FENDA DA MOEDA</text>
    ${rect(-180, bot, 360, 140, "#3a5a8a", `stroke="${AZUL}" stroke-width="5"`)}<text x="0" y="${bot + 85}" font-family="Arial Black,Arial" font-size="40" fill="#ffd84a" text-anchor="middle">COFRE</text>`;
  const my = top + o.my;
  const coin = o.arruela ? arruela(0, my, 44, 0.8) : moeda(0, my, 44, 0.8);
  const corte = clamp(o.corte ?? 0);
  const fioTop = top - 200 - (o.puxa ?? 0);
  const fio = o.fio ? (corte < 1
    ? `<path d="M0 ${f(my - 40)} Q${f(14 * Math.sin(t * 6))} ${f((my + fioTop) / 2)} 0 ${f(fioTop)}" stroke="#f4eee0" stroke-width="6" fill="none"/>`
    : `<path d="M0 ${f(my - 40)} V${f(my - 120)}" stroke="#f4eee0" stroke-width="6" fill="none"/><path d="M0 ${f(Math.min(130, my) - 200 - (o.puxa ?? 0) * 1.5)} Q16 ${f(fioTop)} 0 ${f(fioTop - 300)}" stroke="#f4eee0" stroke-width="6" fill="none"/>`) : "";
  let catraca = "";
  if (o.catraca) {
    const cyR = 130, ang = o.ang ?? 0;
    const dentes = range(8).map((k) => {
      const a = (k / 8) * Math.PI * 2 + (ang * Math.PI) / 180;
      const a2 = a + 0.32;
      return `L${f(70 * Math.cos(a))} ${f(cyR + 70 * Math.sin(a))} L${f(128 * Math.cos(a + 0.12))} ${f(cyR + 128 * Math.sin(a + 0.12))} L${f(70 * Math.cos(a2))} ${f(cyR + 70 * Math.sin(a2))}`;
    }).join(" ");
    catraca = `<g transform="translate(150 0)"><path d="M${f(70)} ${cyR} ${dentes} Z" fill="#d8dce4" stroke="${INK}" stroke-width="4"/><circle cx="0" cy="${cyR}" r="26" fill="#ffd84a" stroke="${INK}" stroke-width="4"/>
      <path d="M120 ${cyR - 170} L60 ${cyR - 96}" stroke="#ffd84a" stroke-width="16" stroke-linecap="round"/><circle cx="120" cy="${cyR - 170}" r="12" fill="${INK}"/>
      <text x="190" y="${cyR + 10}" font-family="Arial Black,Arial" font-size="28" fill="${AZUL}">TRAVA</text>
      <path d="M-40 ${cyR + 170} a60 60 0 1 1 80 0" stroke="${OK}" stroke-width="8" fill="none" marker-end="url(#none)"/><path d="M40 ${cyR + 170} l18 -24 l6 30 z" fill="${OK}"/></g>`;
  }
  const lamina = o.corte !== undefined ? `<g transform="translate(-60 ${top + 60})"><g transform="rotate(${f(-50 + 50 * corte)})"><path d="M0 0 L-160 -20 L-160 20 Z" fill="#e8eef4" stroke="${INK}" stroke-width="4"/></g><circle r="14" fill="#ffd84a" stroke="${INK}" stroke-width="4"/>
    <text x="-170" y="70" font-family="Arial Black,Arial" font-size="28" fill="${AZUL}" text-anchor="middle">LÂMINA</text></g>` : "";
  return `<g transform="translate(${cx} ${cy})">${tubo}${catraca}${fio}${coin}${lamina}</g>`;
}

/** Validador de moeda: a moeda (ou a arruela) rola na rampa e passa pelo ímã, pela bobina e pela balança; no fim, a comporta manda para o COFRE ou para o TROCO. */
export function validadorMoeda(cx: number, cy: number, u: number, arr: boolean, t: number): string {
  const x0 = -440, y0 = -520, x1 = 300, y1 = 160;
  const along = (k: number) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
  const k = clamp(u / 0.8);
  const [px, py] = along(k);
  const sens = [0.25, 0.5, 0.72];
  const passou = (i: number) => k >= sens[i];
  const fail = arr && passou(2);
  // depois da rampa: cai para a direita (cofre) ou a comporta vira e vai para a esquerda (troco)
  const v = clamp((u - 0.8) / 0.2);
  const item = (x: number, y: number, rot: number) => (arr ? arruela(x, y, 40, 0, rot) : moeda(x, y, 40, 0, rot));
  const pos = u <= 0.8 ? item(px, py - 44, -k * 900) : arr ? item(x1 - 160 * v, y1 - 44 + 420 * v * v, -900 - v * 300) : item(x1 + 120 * v, y1 - 44 + 420 * v * v, -900 - v * 300);
  const campo = (x: number, y: number, on: boolean) => on ? range(3).map((i) => `<ellipse cx="${x}" cy="${y}" rx="${70 + i * 34 + 8 * Math.sin(t * 9 + i)}" ry="${40 + i * 20}" fill="none" stroke="${COBRE}" stroke-width="4" opacity="${f(0.7 - i * 0.2)}"/>`).join("") : "";
  const [mx, my] = along(sens[0]), [bx, by] = along(sens[1]), [wx, wy] = along(sens[2]);
  const comporta = fail ? -35 : 35;
  return `<g transform="translate(${cx} ${cy})">
    <path d="M${x0 - 40} ${y0 + 10} L${x1 + 20} ${y1 + 10}" stroke="#d8dce4" stroke-width="18" stroke-linecap="round"/>
    <g transform="translate(${f(mx)} ${f(my - 150)})"><path d="M-60 0 V-70 A60 60 0 0 1 60 -70 V0 H30 V-70 A30 30 0 0 0 -30 -70 V0 Z" fill="#e84a3a" stroke="${INK}" stroke-width="4"/>${rect(-60, -8, 30, 24, "#3a6ad8", thin)}${rect(30, -8, 30, 24, "#3a6ad8", thin)}<text y="-150" font-family="Arial Black,Arial" font-size="28" fill="${AZUL}" text-anchor="middle">ÍMÃ</text></g>
    <g transform="translate(${f(bx)} ${f(by - 120)})">${range(9).map((i) => `<ellipse cx="${-60 + i * 15}" cy="0" rx="9" ry="46" fill="none" stroke="${COBRE}" stroke-width="7"/>`).join("")}${campo(0, 0, Math.abs(k - sens[1]) < 0.12)}<text y="-80" font-family="Arial Black,Arial" font-size="28" fill="${AZUL}" text-anchor="middle">BOBINA</text></g>
    <g transform="translate(${f(wx)} ${f(wy + 70)})">${rect(-70, 0, 140, 40, "#3a5a8a", `stroke="${AZUL}" stroke-width="4"`)}<path d="M-50 40 L-70 90 H70 L50 40" fill="#2a4a7a" stroke="${AZUL}" stroke-width="4"/><text y="140" font-family="Arial Black,Arial" font-size="28" fill="${AZUL}" text-anchor="middle">BALANÇA</text></g>
    <g transform="translate(${x1} ${y1 + 40})"><path d="M0 0 L${f(150 * Math.sin((comporta * Math.PI) / 180))} ${f(150 * Math.cos((comporta * Math.PI) / 180))}" stroke="#ffd84a" stroke-width="16" stroke-linecap="round"/><circle r="14" fill="${INK}"/></g>
    ${rect(x1 + 40, y1 + 360, 220, 120, "#3a5a8a", `stroke="${AZUL}" stroke-width="4"`)}<text x="${x1 + 150}" y="${y1 + 435}" font-family="Arial Black,Arial" font-size="34" fill="#ffd84a" text-anchor="middle">COFRE</text>
    ${rect(x1 - 300, y1 + 360, 220, 120, "#3a5a8a", `stroke="${AZUL}" stroke-width="4"`)}<text x="${x1 - 190}" y="${y1 + 435}" font-family="Arial Black,Arial" font-size="34" fill="#ffd84a" text-anchor="middle">TROCO</text>
    ${pos}
    <g transform="translate(-440 300)">${rect(-60, -50, 420, 300, "#0a1730", `rx="16" stroke="${AZUL}" stroke-width="5"`)}
      ${["TAMANHO", "PESO", "METAL"].map((nm, i) => {
        const ok = !(arr && i === 2);
        const show = passou(i);
        return `<text x="-30" y="${20 + i * 80}" font-family="Arial Black,Arial" font-size="40" fill="#e8f4ff">${nm}</text>${show ? `<text x="320" y="${22 + i * 80}" font-family="Arial Black,Arial" font-size="58" fill="${ok ? OK : NAO}" text-anchor="middle">${ok ? "✓" : "✗"}</text>` : ""}`;
      }).join("")}</g>
  </g>`;
}

/** Validador de nota: os roletes puxam a nota, o LED ilumina por baixo e a cabeça magnética lê a tinta escondida.
 * `u` 0..1 entrando; `volta` 0..1 cuspida de volta; nota de brinquedo = nenhuma faixa acende. */
export function validadorNota(cx: number, cy: number, u: number, volta: number, real: boolean, t: number): string {
  const nx = -700 + 640 * ease(clamp(u)) - 1300 * (volta * volta);
  const lendo = u > 0.55 && volta <= 0;
  const rol = (x: number, y: number) => `<g transform="translate(${x} ${y}) rotate(${f((volta > 0 ? -1 : 1) * t * 400)})"><circle r="56" fill="#3a3a46" stroke="${AZUL}" stroke-width="5"/>${range(4).map((k) => `<path d="M0 0 L${f(50 * Math.cos(k * 1.57))} ${f(50 * Math.sin(k * 1.57))}" stroke="#6a6a78" stroke-width="6"/>`).join("")}</g>`;
  return `<g transform="translate(${cx} ${cy})">
    ${rol(-260, -80)}${rol(-260, 80)}${rol(260, -80)}${rol(260, 80)}
    <g transform="translate(${f(nx)} 0)">${real ? notaReal(0, 0, 1.1, 0, lendo ? 1 : 0) : notaBrinquedo(0, 0, 1.1)}</g>
    <g transform="translate(0 -300)">${rect(-60, -40, 120, 70, "#3a5a8a", `stroke="${AZUL}" stroke-width="5"`)}<circle cy="30" r="22" fill="#e8f8ff"/>${lendo ? `<path d="M-24 40 L-140 290 H140 L24 40 Z" fill="#c8f4ff" opacity="${f(0.35 + 0.1 * Math.sin(t * 20))}"/>` : ""}<text y="-60" font-family="Arial Black,Arial" font-size="28" fill="${AZUL}" text-anchor="middle">LUZ</text></g>
    <g transform="translate(0 170)">${rect(-70, 0, 140, 70, "#24242e", `stroke="${AZUL}" stroke-width="5"`)}<text y="48" font-family="Arial Black,Arial" font-size="30" fill="#ffd84a" text-anchor="middle">MAG</text><text y="130" font-family="Arial Black,Arial" font-size="28" fill="${AZUL}" text-anchor="middle">LEITOR DE TINTA</text>
      ${lendo ? range(3).map((i) => `<path d="M${-90 - i * 30} ${-10 - i * 14} Q0 ${-50 - i * 24} ${90 + i * 30} ${-10 - i * 14}" stroke="${real ? OK : "#ffd84a"}" stroke-width="4" fill="none" opacity="${f(0.8 - i * 0.2)}"/>`).join("") : ""}</g>
  </g>`;
}

/** Fundo da máquina em corte: a espiral com o salgadinho, a queda e o feixe de luz (emissor → receptor).
 * `estado`: "preso" (o pacote tomba na ponta, o feixe inteiro: NÃO CAIU), "gira" (a espiral gira de novo), "caiu" (passou pelo feixe). */
export function feixeLuz(cx: number, cy: number, o: { ang: number; preso: number; queda: number; t: number }): string {
  const by = 380;
  const sx = 40 + 50 * clamp(o.queda > 0 ? 1 : o.preso), sy = -360 + 760 * (o.queda * o.queda);
  const rot = 30 * clamp(o.preso) + 260 * o.queda;
  const cortado = o.queda > 0 && Math.abs(sy - by) < 110;
  const ph = ((o.ang % 360) + 360) % 360 / 360 * 80;
  const espiral = `<clipPath id="mqEsp"><rect x="-520" y="-460" width="560" height="140"/></clipPath><path d="M${f(-560 - ph)} -380 ${range(9).map(() => "q20 -60 40 0 q20 40 40 0").join(" ")}" stroke="#d8dce4" stroke-width="12" fill="none" clip-path="url(#mqEsp)"/>`;
  const beam = cortado
    ? `<path d="M-420 ${by} H${f(sx - 70)}" stroke="#ff3a4a" stroke-width="10" stroke-dasharray="26 14"/><circle cx="${f(sx - 70)}" cy="${by}" r="20" fill="#ff8a8a"/>`
    : `<path d="M-420 ${by} H420" stroke="#ff3a4a" stroke-width="10" stroke-dasharray="26 14" opacity="${f(0.75 + 0.25 * Math.sin(o.t * 12))}"/>`;
  return `<g transform="translate(${cx} ${cy})">
    ${rect(-560, -320, 620, 26, "#3a5a8a", `stroke="${AZUL}" stroke-width="5"`)}${espiral}
    <g transform="translate(-520 -450)">${rect(-60, -40, 120, 120, "#3a5a8a", `stroke="${AZUL}" stroke-width="5"`)}<circle r="30" fill="#24242e" stroke="#ffd84a" stroke-width="6"/><path d="M0 0 L${f(26 * Math.cos(o.ang * 0.05))} ${f(26 * Math.sin(o.ang * 0.05))}" stroke="#ffd84a" stroke-width="6"/><text y="130" font-family="Arial Black,Arial" font-size="28" fill="${AZUL}" text-anchor="middle">MOTOR</text></g>
    ${o.queda < 1 ? salgadinho(sx, sy, 1.6, rot, "#f2c230") : ""}
    ${rect(-480, by - 50, 60, 100, "#3a5a8a", `stroke="${AZUL}" stroke-width="5"`)}${rect(420, by - 50, 60, 100, "#3a5a8a", `stroke="${AZUL}" stroke-width="5"`)}
    ${beam}
    <text x="-450" y="${by + 110}" font-family="Arial Black,Arial" font-size="26" fill="${AZUL}" text-anchor="middle">EMISSOR</text><text x="450" y="${by + 110}" font-family="Arial Black,Arial" font-size="26" fill="${AZUL}" text-anchor="middle">RECEPTOR</text>
    ${rect(-480, 560, 960, 40, "#3a5a8a", `stroke="${AZUL}" stroke-width="5"`)}${o.queda >= 1 ? salgadinho(60, 500, 1.6, 80, "#f2c230") : ""}
  </g>`;
}

// ------------------------------------------------------------------------------------------------
// Efeitos e camadas de tela (1080×1920)
// ------------------------------------------------------------------------------------------------

/** Rótulo do mecanismo no alto da tela (pílula escura com texto amarelo), entra deslizando. `k` 0..1. */
export function rotulo(s: string, k: number, y = 300): string {
  if (k <= 0.001) return "";
  const w = Math.max(360, s.length * 34 + 80);
  const dx = (1 - ease(k)) * -W;
  return `<g transform="translate(${f(W / 2 + dx)} ${y})" opacity="${f(Math.min(1, k * 2))}">${rect(-w / 2, -54, w, 108, "#0a1730", `rx="54" stroke="#ffd84a" stroke-width="6"`)}${txt(0, 20, s, 56, "#ffd84a")}</g>`;
}
/** Carimbo grande ✓ (verde) ou ✗ (vermelho), com batida (escala). `u` = tempo desde a batida. */
export function carimbo(ok: boolean, u: number, x = W / 2, y = 760, s0 = 1): string {
  if (u < 0 || u > 1.4) return "";
  const s = s0 * (u < 0.12 ? 1.6 - 5 * u : 1) , op = u > 1.1 ? 1 - (u - 1.1) / 0.3 : 1;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)}) rotate(-8)" opacity="${f(op)}"><circle r="150" fill="${ok ? "#1a8a4a" : "#c81e2e"}" stroke="#fff" stroke-width="14"/>${txt(0, ok ? 62 : 58, ok ? "✓" : "✗", 190, "#fff")}</g>`;
}
/** Tela pulsando em vermelho (alarme). */
export function alarmeTela(t: number, k: number): string {
  if (k <= 0.001) return "";
  const p = 0.5 + 0.5 * Math.sin(t * 22);
  return `<rect x="0" y="0" width="${W}" height="${H}" fill="#ff1a2a" opacity="${f(0.22 * k * p)}"/><rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="#ff1a2a" stroke-width="${f(40 * k)}" opacity="${f(0.8 * p)}"/>`;
}
/** Texto de onomatopeia na tela (BRRRR, WIUU-WIUU, TIC TIC...). */
export function onoma(s: string, u: number, x: number, y: number, cor = "#ffd84a", size = 92, rot = -8): string {
  if (u < 0 || u > 1) return "";
  const sc = u < 0.1 ? 0.6 + 4 * u : 1, op = u > 0.75 ? 1 - (u - 0.75) / 0.25 : 1;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${f(sc)})" opacity="${f(op)}">${txt(0, 0, s, size, cor, `stroke="${INK}" stroke-width="12" paint-order="stroke"`)}</g>`;
}
/** Estrelinhas de tontura em volta de (x, y) (cena). */
export function tontura(x: number, y: number, t: number, op = 1): string {
  return `<g opacity="${f(op)}">${range(4).map((k) => {
    const a = t * 5 + (k * Math.PI) / 2;
    const px = x + 90 * Math.cos(a), py = y + 26 * Math.sin(a);
    return `<path d="M${f(px)} ${f(py - 16)} L${f(px + 5)} ${f(py - 5)} L${f(px + 16)} ${f(py)} L${f(px + 5)} ${f(py + 5)} L${f(px)} ${f(py + 16)} L${f(px - 5)} ${f(py + 5)} L${f(px - 16)} ${f(py)} L${f(px - 5)} ${f(py - 5)} Z" fill="#ffd84a" stroke="${INK}" stroke-width="2"/>`;
  }).join("")}</g>`;
}
/** Poeira/fumacinha no chão (x, y), `u` 0..1. */
export function poeira(x: number, y: number, u: number, n = 6): string {
  if (u <= 0 || u >= 1) return "";
  return range(n).map((k) => {
    const dx = (k - (n - 1) / 2) * 34 * (0.4 + u), r = 12 + 26 * u * (0.6 + rnd(k, 3) * 0.6);
    return `<circle cx="${f(x + dx)}" cy="${f(y - 20 - 40 * u * rnd(k, 4))}" r="${f(r)}" fill="#e8e0d0" opacity="${f(0.7 * (1 - u))}"/>`;
  }).join("");
}
/** Clarão branco. */
export function flash(op: number): string {
  return op > 0.001 ? `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" opacity="${f(Math.min(1, op))}"/>` : "";
}
/** Preto. */
export function preto(op: number): string {
  return op > 0.001 ? `<rect x="0" y="0" width="${W}" height="${H}" fill="#000" opacity="${f(Math.min(1, op))}"/>` : "";
}
/** Cartela final: "E AGORA... O QUE A GENTE DESMONTA?" com pontos de interrogação pulando. */
export function cartelaFinal(t: number, k: number, fundo = 0.78): string {
  if (k <= 0.001) return "";
  return `<g opacity="${f(k)}">${rect(0, 0, W, H, "#0e1f3d", `opacity="${f(fundo)}"`)}
    ${txt(W / 2, 700, "E AGORA...", 96, "#fff", `stroke="${INK}" stroke-width="12" paint-order="stroke"`)}${txt(W / 2, 860, "O QUE A GENTE", 96, "#ffd84a", `stroke="${INK}" stroke-width="12" paint-order="stroke"`)}${txt(W / 2, 980, "DESMONTA?", 120, "#ffd84a", `stroke="${INK}" stroke-width="14" paint-order="stroke"`)}
    ${range(3).map((i) => txt(300 + i * 240, f(1260 - 30 * Math.abs(Math.sin(t * 4 + i))), "?", 150, ["#ff6a8a", "#7ad8ff", "#5af08a"][i], `stroke="${INK}" stroke-width="12" paint-order="stroke"`)).join("")}
    ${txt(W / 2, 1660, "COMENTA AÍ 👇", 64, "#fff", `stroke="${INK}" stroke-width="10" paint-order="stroke"`)}</g>`;
}
