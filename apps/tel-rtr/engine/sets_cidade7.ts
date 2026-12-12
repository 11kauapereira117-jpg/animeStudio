/**
 * Cenários e objetos de "Sobrevivendo 7 dias numa cidade abandonada" (vídeo longo, 16:9).
 * Reaproveita os cenários do Tel (bairro, quarto, cozinha, escola, praça) e acrescenta o mercado e as
 * versões de entardecer e de noite. Os objetos são SVG em coordenadas de cena (camada `under`/`over`).
 */
import { type TelSet, INK, ln, rect, rnd, range, schoolCorridor, thin } from "./sets";
import { TELCAM_LAYER } from "./post";
import { bairroManha, praca, quartoTel } from "./sets_espelhos";
import { cozinha } from "./sets_gato";
import { FLOOR } from "./sets_meianoite";

export { FLOOR };
const f = (x: number) => +x.toFixed(1);

type Light = TelSet["lighting"];
const lighting = (grade: string, gradeOp: number, vig: number, lights: Light["lights"] = [{ id: "key", type: "directional", angle: -30, glow: 0 }]): Light =>
  ({
    lights,
    shading: { light: lights[lights.length - 1].id, color: "#1c2448", opacity: 0.28, rim: "#ffe9c8", rimOpacity: 0.35, offset: 5 },
    grade: { color: grade, opacity: gradeOp },
    vignette: { color: "#05070f", opacity: vig },
  }) as Light;

/** Troca cores no SVG de todas as camadas (para fazer as versões de entardecer e noite). */
function tint(s: TelSet, id: string, map: Record<string, string>, background: string, light: Light): TelSet {
  const layers = s.layers.map((l) => {
    let art = l.art as string;
    if (typeof art === "string") for (const [a, b] of Object.entries(map)) art = art.split(a).join(b);
    return { ...l, art };
  });
  return { ...s, id, background, layers, lighting: light };
}

/** A rua de dia, vazia e um pouco fria (luz de céu nublado). */
export function ruaVazia(): TelSet {
  const s = bairroManha();
  return { ...s, id: "ruaVazia", lighting: lighting("#9fb4c8", 0.16, 0.42) };
}
/** A mesma rua no entardecer: céu laranja e roxo, sombras longas. */
export function ruaTarde(): TelSet {
  return tint(bairroManha(), "ruaTarde", { "#6fc0ee": "#6a4a8c", "#fff0d2": "#ff9a52", "#b9d3e8": "#8a6c9a", "#a9c5e0": "#7a5c8c", "#c4d8ea": "#9a7aa8", "#9fbbd8": "#6c5480" }, "#4a3260",
    lighting("#ff8a4a", 0.2, 0.5, [{ id: "sol", type: "directional", angle: 20, glow: 0 }]));
}
/** A rua à noite, sem nenhuma luz acesa. */
export function ruaNoite(): TelSet {
  return tint(bairroManha(), "ruaNoite", { "#6fc0ee": "#0a0f26", "#fff0d2": "#1a2244", "#b9d3e8": "#1c2440", "#a9c5e0": "#161d36", "#c4d8ea": "#20284a", "#9fbbd8": "#141a30", "#e8f2fa": "#2a3352", "#fff3c0": "#0a0f26", "#fff8de": "#c8d2f0" }, "#070a18",
    lighting("#2a3a8a", 0.32, 0.7, [{ id: "lua", type: "point", x: 120, y: 150, radius: 900, glow: 0.2, color: "#b8c8ff" }, { id: "key", type: "directional", angle: -20, glow: 0 }]));
}
export function quartoDia(): TelSet {
  const s = quartoTel();
  return { ...s, id: "quartoDia", lighting: lighting("#d8e6f4", 0.1, 0.36) };
}
export function cozinhaDia(): TelSet {
  const s = cozinha();
  return { ...s, id: "cozinhaDia", lighting: lighting("#c8d8e8", 0.12, 0.4) };
}
/** A cozinha da noite anterior (flashback): luz quente. */
export function cozinhaQuente(): TelSet {
  const s = cozinha();
  return { ...s, id: "cozinhaQuente", lighting: lighting("#ffb060", 0.18, 0.34) };
}
/** A casa à noite: escura, só a lanterna (a lanterna é desenhada por cima, na tela). */
export function cozinhaNoite(): TelSet {
  return tint(cozinha(), "cozinhaNoite", { "#f4e2c4": "#1a1c2c", "#aee0f4": "#0c1430", "#7aa8c8": "#1e2a3c", "#e8e2d4": "#2a2c38", "#c89a6a": "#2a2230", "#b4865a": "#221c28", "#e06a4a": "#4a2a30", "#f4f1ea": "#3a3a46", "#e8eef2": "#2a3040", "#d8a26a": "#3a2c2a", "#e0ccaa": "#24263a", "#9ac0d8": "#1e2638", "#8ab8d8": "#22303e", "#fffaf0": "#3c3e4c" }, "#0a0b14",
    lighting("#28306a", 0.3, 0.72, [{ id: "lua", type: "point", x: -70, y: 480, radius: 700, glow: 0.25, color: "#a8b8ff" }, { id: "key", type: "directional", angle: -30, glow: 0 }]));
}
export function pracaVazia(): TelSet {
  const s = praca();
  return { ...s, id: "pracaVazia", lighting: lighting("#a8bccc", 0.16, 0.44) };
}

/** O mercado do bairro: prateleiras cheias, freezer, caixa — e ninguém. */
export const MERCADO = { caixaX: 1500, freezerX: -700 };
export function mercado(): TelSet {
  const X0 = -1400, X1 = 2600, BASE = 1300;
  const cores = ["#e85a4a", "#f2b632", "#4aa0e0", "#58b86a", "#e07ab0", "#f08a3a", "#8a6ad0", "#f4f0e0"];
  const shelf = (x: number, w: number, seed: number) => `${rect(x, 380, w, BASE - 380, "#c8ccd4", ln)}
    ${range(5).map((r) => `${rect(x + 10, 470 + r * 170, w - 20, 14, "#8a909c")}${range(Math.floor((w - 40) / 52)).map((i) => {
      const c = cores[Math.floor(rnd(i + r * 31, seed) * cores.length)], h = 70 + rnd(i, seed + r) * 60;
      return rect(x + 22 + i * 52, 470 + r * 170 - h, 44, h, c, thin);
    }).join("")}`).join("")}`;
  const wall = `${rect(X0, -600, X1 - X0, BASE + 600, "#e8eef0")}${rect(X0, 120, X1 - X0, 120, "#d84a3a")}
    <text x="${f((X0 + X1) / 2)}" y="212" font-family="Arial Black,Arial" font-weight="900" font-size="96" fill="#fff" text-anchor="middle">MERCADINHO BOM PREÇO</text>
    ${range(9).map((i) => `<rect x="${X0 + 200 + i * 460}" y="280" width="160" height="22" rx="8" fill="#fffbe8"/>`).join("")}`;
  const shelves = `${shelf(-420, 560, 11)}${shelf(260, 560, 23)}${shelf(940, 420, 37)}`;
  const freezer = `${rect(MERCADO.freezerX - 420, 720, 640, BASE - 720 + 60, "#dfe8f0", ln)}${rect(MERCADO.freezerX - 400, 740, 600, 300, "#9ad0ec", thin)}
    ${range(8).map((i) => rect(MERCADO.freezerX - 380 + i * 72, 900, 56, 120, cores[i % cores.length], thin)).join("")}
    <path d="M${MERCADO.freezerX - 400} 760 L${MERCADO.freezerX + 190} 1030" stroke="#fff" stroke-width="10" opacity="0.5"/>`;
  const caixa = `${rect(MERCADO.caixaX - 260, 1080, 520, BASE - 1080 + 60, "#7a8a9c", ln)}${rect(MERCADO.caixaX - 280, 1060, 560, 30, "#3a4250", ln)}
    ${rect(MERCADO.caixaX + 80, 960, 150, 100, "#2a2e38", ln)}${rect(MERCADO.caixaX + 96, 976, 118, 60, "#58d08a")}
    <g transform="translate(${MERCADO.caixaX - 120} 1040)">${rect(-60, -40, 120, 40, "#6ac06a", thin)}<text x="0" y="-12" font-family="Arial" font-weight="700" font-size="22" fill="#fff" text-anchor="middle">R$ 50</text></g>`;
  const floorArt = `${rect(X0, BASE, X1 - X0, 1100, "#d4d8dc")}${range(Math.ceil((X1 - X0) / 120)).map((i) => rect(X0 + i * 120, BASE, 118, 1100, i % 2 ? "#e2e6ea" : "#c8ccd2")).join("")}`;
  return {
    id: "mercado", background: "#e8eef0", floor: FLOOR, bounds: [X0 + 60, -500, X1 - 60, 2250], marks: { caixa: MERCADO.caixaX, freezer: MERCADO.freezerX },
    layers: [
      { id: "wall", z: -100, art: wall },
      { id: "shelves", z: -95, art: shelves + freezer },
      { id: "floor", z: -90, art: floorArt },
      { id: "caixa", z: -84, art: caixa },
      TELCAM_LAYER,
    ],
    props: [],
    lighting: lighting("#d0f0e0", 0.14, 0.46),
  } as TelSet;
}

// ------------------------------------------------------------------------------------------------
// Objetos (coordenadas de cena). `t` = tempo da cena, para o que se mexe.
// ------------------------------------------------------------------------------------------------

/** Carro parado no meio da rua, porta aberta, pisca-alerta ligado. */
export function carro(x: number, base: number, cor: string, t: number, s = 1, pisca = true): string {
  const on = pisca && Math.floor(t * 1.6) % 2 === 0;
  const lamp = (lx: number) => `<circle cx="${lx}" cy="-110" r="18" fill="${on ? "#ffb020" : "#7a5a20"}"/>${on ? `<circle cx="${lx}" cy="-110" r="46" fill="#ffb020" opacity="0.35"/>` : ""}`;
  return `<g transform="translate(${f(x)} ${f(base)}) scale(${s})"><ellipse cx="0" cy="6" rx="330" ry="26" fill="#000" opacity="0.2"/>
    <path d="M-320 -40 V-140 Q-310 -170 -270 -175 L-170 -180 L-100 -280 Q-80 -300 -40 -300 H140 Q180 -300 200 -280 L260 -180 L300 -170 Q330 -160 330 -120 V-40 Z" fill="${cor}" ${ln}/>
    <path d="M-80 -270 L-140 -185 H40 V-270 Z M70 -270 V-185 H230 L180 -270 Z" fill="#bfe2f2" ${thin}/>
    <path d="M40 -185 L-10 -330 L-40 -320 L-6 -190" fill="${cor}" ${ln}/>
    ${lamp(-300)}${lamp(310)}<circle cx="-190" cy="-36" r="62" fill="#2b2330"/><circle cx="-190" cy="-36" r="26" fill="#9aa"/><circle cx="200" cy="-36" r="62" fill="#2b2330"/><circle cx="200" cy="-36" r="26" fill="#9aa"/></g>`;
}
/** Bicicleta caída, a roda de cima ainda girando. */
export function bicicleta(x: number, base: number, t: number, s = 1): string {
  const a = (t * 90) % 360;
  return `<g transform="translate(${f(x)} ${f(base)}) scale(${s})"><circle cx="-90" cy="-60" r="60" fill="none" stroke="${INK}" stroke-width="9"/>
    <g transform="translate(90 -70) rotate(${f(a)})"><circle r="60" fill="none" stroke="${INK}" stroke-width="9"/><path d="M-60 0 H60 M0 -60 V60" stroke="${INK}" stroke-width="3"/></g>
    <path d="M-90 -60 L0 -110 L90 -70 M0 -110 L-20 -170 M-40 -175 H10" stroke="#d84a3a" stroke-width="12" stroke-linecap="round" fill="none"/></g>`;
}
/** Semáforo piscando amarelo. */
export function semaforo(x: number, base: number, t: number, s = 1): string {
  const on = Math.floor(t * 1.4) % 2 === 0;
  return `<g transform="translate(${f(x)} ${f(base)}) scale(${s})">${rect(-10, -620, 20, 620, "#3a3e48")}${rect(-50, -800, 100, 220, "#2a2e36", ln)}
    <circle cx="0" cy="-760" r="28" fill="#4a2020"/><circle cx="0" cy="-690" r="28" fill="${on ? "#ffc020" : "#4a3a10"}"/><circle cx="0" cy="-620" r="28" fill="#1a3a20"/>
    ${on ? `<circle cx="0" cy="-690" r="70" fill="#ffc020" opacity="0.3"/>` : ""}</g>`;
}
/** Sacola plástica rolando no vento. */
export function sacola(x: number, base: number, t: number, s = 1): string {
  const r = t * 140;
  return `<g transform="translate(${f(x + t * 160)} ${f(base - 40 - 30 * Math.abs(Math.sin(t * 3)))}) rotate(${f(r)}) scale(${s})"><path d="M-40 -30 Q0 -60 40 -30 L50 30 Q0 50 -50 30 Z" fill="#f4f4f0" opacity="0.92" ${thin}/></g>`;
}
/** Balanço da praça, ainda balançando sozinho. */
export function balanco(x: number, base: number, t: number, s = 1): string {
  const a = 18 * Math.sin(t * 2.2) * Math.exp(-t * 0.05);
  return `<g transform="translate(${f(x)} ${f(base)}) scale(${s})"><path d="M-260 0 L-200 -560 L200 -560 L260 0 M-200 -560 L-150 0 M200 -560 L150 0" stroke="#c8503a" stroke-width="18" fill="none"/>
    <g transform="translate(0 -560) rotate(${f(a)})"><path d="M-60 0 V380 M60 0 V380" stroke="#555" stroke-width="5"/>${rect(-80, 380, 160, 24, "#f2b632", thin)}</g></g>`;
}
/** TV com chiado (ruído que muda a cada quadro). */
export function tvChiado(x: number, y: number, w: number, h: number, t: number): string {
  const k = Math.floor(t * 24);
  const dots = range(90).map((i) => rect(x + rnd(i, k) * (w - 8), y + rnd(i, k + 99) * (h - 8), 6 + rnd(i, k + 3) * 22, 4, rnd(i, k + 7) > 0.5 ? "#e8eef4" : "#5a6270")).join("");
  return `${rect(x - 26, y - 26, w + 52, h + 70, "#2a2c34", ln)}${rect(x, y, w, h, "#9aa2ae")}${dots}${rect(x + w / 2 - 60, y + h + 44, 120, 60, "#2a2c34")}`;
}
/** Xícara com fumaça subindo (café ainda quente). */
export function xicara(x: number, y: number, t: number, s = 1): string {
  const fum = range(3).map((i) => {
    const u = (t * 0.5 + i / 3) % 1;
    return `<path d="M${f(-14 + i * 14)} ${f(-50 - u * 120)} q 14 -20 0 -40 q -14 -20 0 -40" stroke="#fff" stroke-width="7" fill="none" opacity="${f(0.7 * (1 - u))}" stroke-linecap="round"/>`;
  }).join("");
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${fum}<ellipse cx="0" cy="4" rx="70" ry="14" fill="#e8e2d4" ${thin}/>
    <path d="M-46 -60 H46 L38 0 H-38 Z" fill="#f4f1ea" ${ln}/><path d="M44 -46 q 34 6 22 34 q -8 10 -26 4" fill="none" stroke="${INK}" stroke-width="7"/><ellipse cx="0" cy="-58" rx="44" ry="9" fill="#6a3a1a"/></g>`;
}
/** Relógio de parede parado (ponteiros em h:m). */
export function relogio(x: number, y: number, h: number, m: number, r = 70): string {
  const ang = (deg: number, len: number, w: number) => `<path d="M0 0 L${f(len * Math.sin((deg * Math.PI) / 180))} ${f(-len * Math.cos((deg * Math.PI) / 180))}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;
  return `<g transform="translate(${f(x)} ${f(y)})"><circle r="${r}" fill="#fffaf0" ${ln}/>${range(12).map((i) => `<circle cx="${f(r * 0.8 * Math.sin((i * Math.PI) / 6))}" cy="${f(-r * 0.8 * Math.cos((i * Math.PI) / 6))}" r="4" fill="${INK}"/>`).join("")}
    ${ang((h % 12) * 30 + m * 0.5, r * 0.5, 9)}${ang(m * 6, r * 0.75, 6)}<circle r="7" fill="#d84a3a"/></g>`;
}
/** Quadro verde com "PROVA AMANHÃ". */
export function quadro(x: number, y: number): string {
  return `${rect(x, y, 520, 300, "#2f5a44", ln)}${rect(x - 10, y + 300, 540, 16, "#a87a4a", thin)}
    <text x="${x + 260}" y="${y + 170}" font-family="Comic Sans MS,Chalkboard,Arial" font-size="60" fill="#f4f4ec" text-anchor="middle" opacity="0.92">PROVA AMANHÃ</text>`;
}
/** Mochila caída no chão. */
export function mochila(x: number, base: number, cor = "#4a7ae0", s = 1): string {
  return `<g transform="translate(${f(x)} ${f(base)}) scale(${s}) rotate(-12)"><path d="M-70 0 V-140 Q-70 -190 0 -190 Q70 -190 70 -140 V0 Z" fill="${cor}" ${ln}/>${rect(-48, -90, 96, 70, cor, thin)}<path d="M-30 -190 Q0 -240 30 -190" stroke="${INK}" stroke-width="8" fill="none"/></g>`;
}
/** Orelhão (telefone público) azul. */
export function orelhao(x: number, base: number, foneFora = false): string {
  return `<g transform="translate(${f(x)} ${f(base)})">${rect(-12, -520, 24, 520, "#8a909c")}
    <path d="M-170 -500 Q-170 -760 0 -760 Q170 -760 170 -500 Q120 -470 0 -470 Q-120 -470 -170 -500 Z" fill="#2a7ad0" ${ln}/>
    ${rect(-70, -640, 140, 170, "#d8dce4", ln)}${range(9).map((i) => `<circle cx="${-32 + (i % 3) * 32}" cy="${-600 + Math.floor(i / 3) * 34}" r="11" fill="#5a6270"/>`).join("")}
    ${foneFora ? "" : `<path d="M-60 -650 Q-86 -600 -60 -560" stroke="${INK}" stroke-width="22" fill="none" stroke-linecap="round"/>`}</g>`;
}
/** Coleira vermelha no chão, ainda balançando um pouco. */
export function coleira(x: number, base: number, t: number): string {
  const a = 10 * Math.sin(t * 6) * Math.exp(-t * 0.7);
  return `<g transform="translate(${f(x)} ${f(base)}) rotate(${f(a)})"><ellipse cx="0" cy="-12" rx="58" ry="20" fill="none" stroke="#d83a3a" stroke-width="13"/><circle cx="0" cy="10" r="14" fill="#f2c232" ${thin}/></g>`;
}
/** Rádio antigo do avô. `aceso` 0..1 (luz âmbar), `ponteiro` 0..1 (dial). */
export function radio(x: number, y: number, aceso: number, ponteiro: number, s = 1): string {
  const glow = aceso > 0 ? `<ellipse cx="0" cy="-90" rx="${f(260 * aceso)}" ry="${f(160 * aceso)}" fill="#ffb040" opacity="${f(0.35 * aceso)}"/>` : "";
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${glow}<path d="M-190 0 V-170 Q-190 -230 -120 -240 H120 Q190 -230 190 -170 V0 Z" fill="#7a4a24" ${ln}/>
    ${rect(-160, -210, 200, 150, "#3a2414", thin)}${range(6).map((i) => `<path d="M-150 ${-196 + i * 24} H30" stroke="#5a3a1a" stroke-width="8"/>`).join("")}
    ${rect(60, -210, 110, 64, aceso > 0 ? "#ffcf6a" : "#6a5a3a", thin)}<path d="M${f(68 + ponteiro * 94)} -206 V-150" stroke="#c82020" stroke-width="5"/>
    <circle cx="90" cy="-90" r="22" fill="#3a2414" ${thin}/><circle cx="145" cy="-90" r="22" fill="#3a2414" ${thin}/></g>`;
}
/** Calendário: `riscados` dias com X vermelho; `escrito` mostra "NÃO ABRA" no dia 7. */
export function calendario(x: number, y: number, riscados: number, escrito: boolean, s = 1): string {
  const cel = (i: number) => {
    const cx = -150 + (i % 4) * 100, cy = -10 + Math.floor(i / 4) * 100;
    const xmark = i < riscados ? `<path d="M${cx - 30} ${cy - 30} L${cx + 30} ${cy + 30} M${cx + 30} ${cy - 30} L${cx - 30} ${cy + 30}" stroke="#d81f1f" stroke-width="9" stroke-linecap="round"/>` : "";
    return `${rect(cx - 44, cy - 44, 88, 88, "#fffdf6", thin)}<text x="${cx - 30}" y="${cy - 18}" font-family="Arial" font-weight="700" font-size="22" fill="${INK}">${i + 1}</text>${xmark}`;
  };
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${rect(-220, -150, 440, 400, "#fffaf0", ln)}${rect(-220, -150, 440, 90, "#d84a3a", ln)}
    <text x="0" y="-90" font-family="Arial Black,Arial" font-weight="900" font-size="40" fill="#fff" text-anchor="middle">DEZEMBRO</text>${range(8).map(cel).join("")}
    ${escrito ? `<text x="${-150 + 2 * 100}" y="${-10 + 100 + 14}" font-family="Comic Sans MS,Arial" font-weight="700" font-size="21" fill="#d81f1f" text-anchor="middle" transform="rotate(-8 50 104)">NÃO ABRA</text>` : ""}</g>`;
}
/** Sofá empurrado contra a porta. */
export function sofa(x: number, base: number): string {
  return `<g transform="translate(${f(x)} ${f(base)})">${rect(-300, -260, 600, 140, "#6a3a5a", ln)}${rect(-320, -150, 640, 150, "#7a4a6a", ln)}${rect(-340, -230, 70, 230, "#5a2a4a", ln)}${rect(270, -230, 70, 230, "#5a2a4a", ln)}</g>`;
}
/** Porta de casa vista de dentro, com maçaneta que gira (`giro` 0..1). */
export function porta(x: number, base: number, giro: number, noite = true): string {
  const c = noite ? "#3a2a24" : "#9a6a3a";
  const a = -35 * giro;
  return `<g transform="translate(${f(x)} ${f(base)})">${rect(-200, -760, 400, 760, noite ? "#24181a" : "#6a4a2a", ln)}${rect(-180, -740, 360, 740, c, ln)}
    ${rect(-140, -700, 280, 280, noite ? "#2e2220" : "#a8784a", thin)}${rect(-140, -380, 280, 300, noite ? "#2e2220" : "#a8784a", thin)}
    <g transform="translate(130 -380) rotate(${f(a)})"><circle r="20" fill="#c8a040" ${thin}/>${rect(0, -9, 54, 18, "#c8a040", thin)}</g></g>`;
}

// ------------------------------------------------------------------------------------------------
// Camadas de tela (16:9, 1920×1080)
// ------------------------------------------------------------------------------------------------

/** Escuro com o facho da lanterna: círculo de luz em (lx, ly) na tela. */
export function lanterna(lx: number, ly: number, r: number, escuro = 0.86, W = 1920, H = 1080): string {
  return `<defs><radialGradient id="lant" cx="${f(lx)}" cy="${f(ly)}" r="${f(r)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="0.55" stop-color="#000" stop-opacity="${f(escuro * 0.35)}"/><stop offset="1" stop-color="#000" stop-opacity="${escuro}"/></radialGradient></defs>
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#lant)"/>`;
}
/** Tela de celular grande no meio do quadro (`linhas` = textos). */
export function celular(linhas: { txt: string; cor?: string; size?: number }[], t: number, vibra = false, W = 1920, H = 1080): string {
  const dx = vibra ? 6 * Math.sin(t * 60) : 0;
  return `<rect x="0" y="0" width="${W}" height="${H}" fill="#05070f" opacity="0.55"/><g transform="translate(${f(W / 2 + dx)} ${H / 2})">
    <rect x="-230" y="-430" width="460" height="860" rx="56" fill="#16181f" stroke="#3a3e4a" stroke-width="8"/><rect x="-205" y="-385" width="410" height="770" rx="22" fill="#0e1830"/>
    ${linhas.map((l, i) => `<text x="0" y="${-170 + i * 96}" font-family="Arial" font-weight="700" font-size="${l.size ?? 42}" fill="${l.cor ?? "#fff"}" text-anchor="middle">${l.txt}</text>`).join("")}</g>`;
}
/** Preto total (corte para o preto) com opacidade. */
export function preto(op: number, W = 1920, H = 1080): string {
  return op > 0 ? `<rect x="0" y="0" width="${W}" height="${H}" fill="#000" opacity="${f(Math.min(1, op))}"/>` : "";
}
/** Cartela de texto no centro (título, "DIA 1 de 7"). */
export function cartela(txt: string, op: number, size = 120, cor = "#fff", y = 540, W = 1920): string {
  return op > 0 ? `<text x="${W / 2}" y="${y}" font-family="Arial Black,Arial" font-weight="900" font-size="${size}" fill="${cor}" text-anchor="middle" dominant-baseline="middle" opacity="${f(Math.min(1, op))}" stroke="#000" stroke-width="6" paint-order="stroke">${txt}</text>` : "";
}

/** O corredor da escola, com a marca de câmera (para os objetos em coordenadas de cena). */
export function escola(): TelSet {
  const s = schoolCorridor();
  return { ...s, id: "escola", layers: [...s.layers, TELCAM_LAYER] as TelSet["layers"], lighting: lighting("#c8d8e8", 0.12, 0.42) };
}
