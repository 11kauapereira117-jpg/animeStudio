/**
 * Episódio "A cidade que dorme à meia-noite" — os cenários do bairro, do quarto e da praça à noite
 * (os mesmos desenhos dos espelhos, com céu de noite, lua, luzes de poste e escuridão ambiente) e os
 * objetos novos: lixeiras (cinzas no Brasil, as de separar lixo na Alemanha), sorvete derretendo,
 * garrafa, "zzz", bolhas de sonho, o pote de sonhos e os olhos do gato brilhando no escuro.
 */
import type { LayerDef } from "@anime-studio/core";
import { bairroManha, praca, quartoTel } from "./sets_espelhos";
import { INK, type TelSet, ln, range, rect, rnd, thin } from "./sets";

export type Lang = "pt" | "de";
export const FLOOR = 1500;
const f = (n: number) => +n.toFixed(1);

/** Céu de noite: degradê azul-marinho, estrelas e lua cheia. */
function nightSky(id: string, x0: number, w: number, y0: number, h: number, moon: [number, number]): string {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a22"/><stop offset="0.6" stop-color="#15204a"/><stop offset="1" stop-color="#2c3a6e"/></linearGradient>
    <radialGradient id="${id}Moon"><stop offset="0" stop-color="#fff8dc" stop-opacity="0.55"/><stop offset="1" stop-color="#fff8dc" stop-opacity="0"/></radialGradient></defs>
    ${rect(x0, y0, w, h, `url(#${id})`)}
    ${range(140).map((i) => `<circle cx="${f(x0 + rnd(i, 401) * w)}" cy="${f(y0 + rnd(i, 402) * h * 0.75)}" r="${f(1.5 + rnd(i, 403) * 3.2)}" fill="#fff6d8" opacity="${(0.35 + rnd(i, 404) * 0.6).toFixed(2)}"/>`).join("")}
    <circle cx="${moon[0]}" cy="${moon[1]}" r="340" fill="url(#${id}Moon)"/>
    <circle cx="${moon[0]}" cy="${moon[1]}" r="110" fill="#fff4cc"/>
    <circle cx="${moon[0] - 30}" cy="${moon[1] - 20}" r="22" fill="#eadfb0"/><circle cx="${moon[0] + 35}" cy="${moon[1] + 30}" r="14" fill="#eadfb0"/>`;
}

/** Troca as cores de um desenho (dia → noite) por substituição simples. */
const recolor = (art: string, map: Record<string, string>) => Object.entries(map).reduce((a, [k, v]) => a.split(k).join(v), art);

const NIGHT_LIGHTING = (lights: TelSet["lighting"]["lights"]): TelSet["lighting"] => ({
  ambient: { color: "#0b1236", opacity: 0.58 },
  lights,
  shading: { light: "key", color: "#0a1030", opacity: 0.34, rim: "#a9bcff", rimOpacity: 0.65, offset: 6 },
  grade: { color: "#3a52a8", opacity: 0.16 },
  vignette: { color: "#03040e", opacity: 0.55 },
});

/** O bairro à noite (moradores, casas e postes iguais; céu, prédios do fundo e luzes trocados). */
export function bairroNoite(): TelSet {
  const s = bairroManha();
  const layers = s.layers.map((l) => {
    if (l.id === "sky") return { ...l, art: nightSky("telNightSkyB", -600, 3800, -400, 1600, [1700, 160]) };
    if (l.id === "far") return { ...l, art: recolor(l.art as string, { "#b9d3e8": "#1c2650", "#a9c5e0": "#1a2348", "#c4d8ea": "#212b58", "#9fbbd8": "#1d2752", "#e6eef6": "#ffe39a", "#e8f2fa": "#ffd97a" }) };
    return l;
  }) as LayerDef[];
  return {
    ...s, id: "bairroNoite", background: "#0b1030", layers,
    lighting: NIGHT_LIGHTING([
      { id: "moon", type: "point", x: 1700, y: 160, radius: 900, glow: 0.25, color: "#cfd8ff" },
      ...[-250, 1200, 2600].map((x, i) => ({ id: `poste${i}`, type: "point" as const, x, y: 1210, radius: 520, glow: 0.45, color: "#ffd27a" })),
      { id: "key", type: "directional", angle: 40, glow: 0 },
    ]),
  };
}

/** O quarto do Tel à noite: janela com céu estrelado e lua, abajur aceso na escrivaninha. */
export function quartoNoite(): TelSet {
  const s = quartoTel();
  const WX = -900, WY = 330, WW = 440, WH = 520;
  const layers = s.layers.map((l) => {
    if (l.id === "window") {
      let art = recolor(l.art as string, { "#7cc6f0": "#0b1236", "#fff0d2": "#2c3a6e", "#a9c5e0": "#141c40", 'fill="#ffffff" opacity="0.9"': 'fill="#ffffff" opacity="0"' });
      art = art.replace("</g>", `<circle cx="${WX + 330}" cy="${WY + 110}" r="46" fill="#fff4cc"/>` +
        range(14).map((i) => `<circle cx="${f(WX + 20 + rnd(i, 411) * (WW - 40))}" cy="${f(WY + 20 + rnd(i, 412) * 220)}" r="${f(2 + rnd(i, 413) * 2.5)}" fill="#fff6d8"/>`).join("") +
        range(6).map((i) => rect(WX + 18 + i * 70, WY + WH - 120 - rnd(i, 81) * 80, 14, 18, "#ffd97a")).join("") + "</g>");
      return { ...l, art };
    }
    return l;
  }) as LayerDef[];
  return {
    ...s, id: "quartoNoite", background: "#0b1030", layers,
    lighting: NIGHT_LIGHTING([
      { id: "lua", type: "point", x: WX + WW / 2, y: WY + WH / 2, radius: 760, glow: 0.35, color: "#c8d4ff" },
      { id: "abajur", type: "point", x: 1500, y: 980, radius: 620, glow: 0.4, color: "#ffcf7a" },
      { id: "key", type: "directional", angle: -35, glow: 0 },
    ]),
  };
}

/** A praça à noite. A torre do relógio fica no plano dos atores (parallax 1) para o Bolinho sentar no alto dela. */
export const TORRE = { x: 1110, ledge: -230, clockY: 40, top: -620 };
export function pracaNoite(): TelSet {
  const s = praca();
  const layers = s.layers.map((l) => {
    if (l.id === "sky") return { ...l, art: nightSky("telNightSkyP", -900, 3600, -900, 2100, [-260, -380]) };
    if (l.id === "tower") return { ...l, parallax: 1 };
    return l;
  }) as LayerDef[];
  return {
    ...s, id: "pracaNoite", background: "#0b1030", layers,
    lighting: NIGHT_LIGHTING([
      { id: "lua", type: "point", x: -260, y: -380, radius: 900, glow: 0.25, color: "#cfd8ff" },
      { id: "relogio", type: "point", x: TORRE.x, y: TORRE.clockY, radius: 560, glow: 0.45, color: "#fff1c0" },
      { id: "poste0", type: "point", x: -1050, y: 1000, radius: 520, glow: 0.4, color: "#ffd27a" },
      { id: "poste1", type: "point", x: 2250, y: 1000, radius: 520, glow: 0.4, color: "#ffd27a" },
      { id: "key", type: "directional", angle: 30, glow: 0 },
    ]),
  };
}

// ------------------------------------------------------------------------------------------------
// Objetos
// ------------------------------------------------------------------------------------------------

/** Lixeiras na calçada. No Brasil: duas cinzas com tampa. Na Alemanha: as quatro de separar lixo. */
export function lixeiras(x: number, base: number, lang: Lang, s = 1): string {
  const cores = lang === "de" ? ["#f2c230", "#2f6fd0", "#7a5232", "#33363c"] : ["#6c7480", "#4f7a5a"];
  const w = 150, h = 230;
  return `<g transform="translate(${x} ${base}) scale(${s})">${cores.map((c, i) => {
    const bx = i * (w + 18);
    return `<g>${rect(bx, -h, w, h, c, ln)}${rect(bx - 8, -h - 34, w + 16, 40, c, ln)}
      <path d="M${bx + 30} ${-h + 40} V-30 M${bx + w / 2} ${-h + 40} V-30 M${bx + w - 30} ${-h + 40} V-30" stroke="${INK}" stroke-width="3" opacity="0.35"/>
      <circle cx="${bx + 26}" cy="6" r="16" fill="#2b2330"/><circle cx="${bx + w - 26}" cy="6" r="16" fill="#2b2330"/></g>`;
  }).join("")}</g>`;
}
export const lixeirasLargura = (lang: Lang, s = 1) => (lang === "de" ? 4 : 2) * 168 * s - 18 * s;

/** Casquinha de sorvete (morango) derretendo: `melt` 0..1. */
export function sorvete(x: number, y: number, melt: number, rot = 0, s = 1): string {
  const drip = 20 + 120 * melt;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s})">
    <path d="M-34 0 L0 110 L34 0 Z" fill="#e0a85a" ${thin}/><path d="M-24 18 L18 18 M-16 42 L12 42 M-8 66 L6 66" stroke="#b07a3a" stroke-width="3"/>
    <path d="M-44 4 Q -50 -60 0 -66 Q 50 -60 44 4 Z" fill="#f6a6c0" ${thin}/>
    <path d="M24 0 q 6 ${f(drip * 0.6)} 0 ${f(drip)} q -6 ${f(-drip * 0.3)} -4 ${f(-drip)}" fill="#f6a6c0" ${thin}/>
    <path d="M-30 2 q 4 ${f(drip * 0.4)} -2 ${f(drip * 0.7)} q -4 ${f(-drip * 0.2)} -2 ${f(-drip * 0.7)}" fill="#f6a6c0" ${thin}/>
    <circle cx="-10" cy="-40" r="8" fill="#fff" opacity="0.6"/></g>`;
}

/** Gota de sorvete no chão. */
export function pocaSorvete(x: number, y: number, k: number): string {
  return k > 0 ? `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(10 + 40 * k)}" ry="${f(4 + 12 * k)}" fill="#f6a6c0" ${thin}/>` : "";
}

/** Garrafa vazia (para separar o vidro). */
export function garrafa(x: number, y: number, rot = 0, s = 1): string {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s})">
    <path d="M-22 0 V-90 Q -22 -120 -10 -130 V-170 H10 V-130 Q 22 -120 22 -90 V0 Z" fill="#5fbf7a" fill-opacity="0.85" ${thin}/>
    ${rect(-12, -184, 24, 16, "#d8423a", thin)}<path d="M-10 -100 V-20" stroke="#fff" stroke-width="5" opacity="0.5"/></g>`;
}

/** "zzz" subindo e sumindo, a partir de (x, y) em coordenadas de cena; t em segundos. */
export function zzz(x: number, y: number, t: number, s = 1, seed = 0): string {
  return range(3).map((k) => {
    const u = ((t * 0.55 + k / 3 + seed * 0.37) % 1);
    const op = Math.sin(Math.PI * u);
    return `<text x="${f(x + 40 * s * u + 12 * Math.sin((u + k) * 6))}" y="${f(y - 160 * s * u)}" font-family="DejaVu Sans" font-weight="800" font-size="${f((34 + 26 * u) * s)}" fill="#dfe6ff" stroke="${INK}" stroke-width="${f(3 * s)}" paint-order="stroke" opacity="${op.toFixed(2)}">z</text>`;
  }).join("");
}

const DREAM_COLORS = ["#ffd66a", "#ff9ec8", "#8fe0ff", "#b6ff9e", "#d6b4ff"];
/** Bolha de sonho brilhante com um desenhinho dentro (estrela, coração, nuvem, peixe, nota). */
export function bolhaSonho(x: number, y: number, r: number, k: number, op = 1): string {
  const c = DREAM_COLORS[k % DREAM_COLORS.length];
  const icons = [
    `<path d="M0 -14 L4 -4 L15 -4 L6 3 L9 14 L0 7 L-9 14 L-6 3 L-15 -4 L-4 -4 Z" fill="${c}"/>`,
    `<path d="M0 12 C -18 0 -14 -14 -6 -14 C -2 -14 0 -10 0 -8 C 0 -10 2 -14 6 -14 C 14 -14 18 0 0 12 Z" fill="${c}"/>`,
    `<path d="M-14 6 q -6 -12 6 -14 q 4 -10 14 -4 q 12 -2 10 10 q 4 8 -6 8 Z" fill="#fff"/>`,
    `<path d="M-14 0 q 12 -12 24 0 q -12 12 -24 0 Z M10 0 L18 -8 V8 Z" fill="${c}"/>`,
    `<path d="M-4 10 V-12 L10 -16 V6" stroke="${c}" stroke-width="4" fill="none"/><circle cx="-8" cy="10" r="5" fill="${c}"/><circle cx="6" cy="6" r="5" fill="${c}"/>`,
  ];
  return `<g transform="translate(${f(x)} ${f(y)})" opacity="${op.toFixed(2)}">
    <circle r="${f(r * 2.2)}" fill="${c}" opacity="0.18"/>
    <circle r="${f(r)}" fill="${c}" fill-opacity="0.28" stroke="${c}" stroke-width="4"/>
    <g transform="scale(${f(r / 22)})">${icons[k % icons.length]}</g>
    <ellipse cx="${f(-r * 0.35)}" cy="${f(-r * 0.4)}" rx="${f(r * 0.25)}" ry="${f(r * 0.14)}" fill="#fff" opacity="0.7" transform="rotate(-30 ${f(-r * 0.35)} ${f(-r * 0.4)})"/></g>`;
}

/** O pote de sonhos (vidro com tampa), `fill` 0..1 de bolhas brilhando dentro. */
export function pote(x: number, base: number, fill: number, t: number, s = 1): string {
  const w = 120, h = 160;
  const n = Math.round(fill * 14);
  const inside = range(n).map((i) => {
    const bx = -w / 2 + 20 + rnd(i, 421) * (w - 40), by = -16 - rnd(i, 422) * (h - 50) * Math.max(0.3, fill);
    return `<circle cx="${f(bx + 4 * Math.sin(t * 2 + i))}" cy="${f(by)}" r="${f(9 + rnd(i, 423) * 7)}" fill="${DREAM_COLORS[i % 5]}" opacity="0.85"/>`;
  }).join("");
  return `<g transform="translate(${f(x)} ${f(base)}) scale(${s})">
    <circle cy="${-h / 2}" r="${f(110 + 60 * fill)}" fill="#ffe9a8" opacity="${(0.12 + 0.25 * fill).toFixed(2)}"/>
    <path d="M${-w / 2} -10 Q ${-w / 2} 0 ${-w / 2 + 14} 0 H${w / 2 - 14} Q ${w / 2} 0 ${w / 2} -10 V${-h + 20} Q ${w / 2} ${-h + 6} ${w / 2 - 16} ${-h} H${-w / 2 + 16} Q ${-w / 2} ${-h + 6} ${-w / 2} ${-h + 20} Z" fill="#cfe8ff" fill-opacity="0.35" ${ln}/>
    ${inside}
    ${rect(-w / 2 + 6, -h - 26, w - 12, 30, "#c8423a", ln)}
    <path d="M${-w / 2 + 16} ${-h + 30} V-24" stroke="#fff" stroke-width="7" opacity="0.55" stroke-linecap="round"/></g>`;
}

/** Dois olhos de gato brilhando no escuro (abertos 0..1). */
export function olhosNoEscuro(x: number, y: number, open: number, s = 1): string {
  if (open <= 0.02) return "";
  const ry = 13 * open * s;
  return `<g><circle cx="${f(x)}" cy="${f(y)}" r="${f(70 * s)}" fill="#c8ff6a" opacity="${(0.12 * open).toFixed(2)}"/>
    ${[-1, 1].map((d) => `<ellipse cx="${f(x + d * 22 * s)}" cy="${f(y)}" rx="${f(11 * s)}" ry="${f(ry)}" fill="#d8ff7a"/><ellipse cx="${f(x + d * 22 * s)}" cy="${f(y)}" rx="${f(3 * s)}" ry="${f(ry * 0.85)}" fill="#1a1a10"/>`).join("")}</g>`;
}

/** Relógio digital no criado-mudo / escrivaninha (o Tel contando os minutos). */
export function relogioDigital(x: number, y: number, hhmm: string, s = 1): string {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${rect(-110, -60, 220, 100, "#2b2330", ln)}${rect(-94, -46, 188, 72, "#100c14")}
    <text x="0" y="12" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="700" font-size="54" fill="#ff5a4a">${hhmm}</text>
    <circle cy="-10" r="120" fill="#ff5a4a" opacity="0.08"/></g>`;
}

/** Brilho forte nos olhos de um personagem (o Bolinho falando): em coordenadas de cena. */
export function brilhoOlhos(x: number, y: number, k: number, s = 1): string {
  if (k <= 0.01) return "";
  return `<g opacity="${k.toFixed(2)}"><circle cx="${f(x)}" cy="${f(y)}" r="${f(90 * s)}" fill="#e8ff8a" opacity="0.25"/>${[-1, 1].map((d) => `<circle cx="${f(x + d * 24 * s)}" cy="${f(y)}" r="${f(16 * s)}" fill="#f2ff9a"/>`).join("")}</g>`;
}

/** Escuro de tela inteira (sobre tudo, coordenadas de tela). */
export const escuro = (op: number) => (op > 0.001 ? `<rect x="-20" y="-20" width="1120" height="1960" fill="#02030a" opacity="${Math.min(1, op).toFixed(3)}"/>` : "");

/** Luzes das janelas das casas (bairro) que apagam uma a uma: `on(x)` 0..1. */
export function janelasAcesas(on: (x: number) => number): string {
  // janelas das casas do bairro (aproximadas pela fileira de casas: y 1000–1200)
  return range(16).map((i) => {
    const x = -1250 + i * 290 + rnd(i, 431) * 40;
    const k = on(x);
    return k > 0.01 ? `<g opacity="${k.toFixed(2)}"><circle cx="${f(x + 40)}" cy="1080" r="90" fill="#ffd27a" opacity="0.25"/>${rect(x, 1040, 80, 90, "#ffd27a")}</g>` : "";
  }).join("");
}

export { thin };
