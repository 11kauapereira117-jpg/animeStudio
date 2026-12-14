/**
 * Teste de estilo "desenho simples" (6 s, com a narração N01): contorno escuro fino, cor chapada com granulado,
 * pessoas magras de proporção adulta e rosto mínimo, cômodo em perspectiva, legenda branca com palavra amarela.
 */
import { DEFS, H, W, cam, clamp, ease, f, lerp } from "../engine/arte_caixa";
import { DEFS_IMA, ima } from "../engine/arte_ima";
import { adulto, type PoseA } from "../engine/arte_adulto";
import VOZES from "./ima.vozes.json";

const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const TINTA = "#3a2a22";
const DEFS_S = `<defs>
<filter id="desenho" x="-10%" y="-10%" width="120%" height="120%">
  <feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d"/><feFlood flood-color="${TINTA}"/><feComposite in2="d" operator="in" result="borda"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.16 0" result="g"/>
  <feComposite in="g" in2="SourceAlpha" operator="in" result="gr"/><feMerge><feMergeNode in="borda"/><feMergeNode in="SourceGraphic"/><feMergeNode in="gr"/></feMerge></filter>
<filter id="grao"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="9"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.10 0"/><feComposite in2="SourceGraphic" operator="in" result="g"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g"/></feMerge></filter>
<linearGradient id="sJan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe9f6"/><stop offset="1" stop-color="#eef6f8"/></linearGradient>
<linearGradient id="sLuz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffbe9" stop-opacity="0.65"/><stop offset="1" stop-color="#fffbe9" stop-opacity="0"/></linearGradient>
<filter id="sB" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10"/></filter></defs>`;

/** Saguão em perspectiva (ponto de fuga no centro, horizonte em y = -900). Chão em y = 0 na frente. */
function saguao(t: number): string {
  const VX = 0, VY = -1150;
  const piso = `<path d="M-3000 -650 H3000 V2500 H-3000 Z" fill="#c99a68"/>` +
    Array.from({ length: 26 }, (_, i) => { const x = -3000 + i * 240; return `<path d="M${f(VX + (x - VX) * 0.18)} -650 L${x} 2500" stroke="#a87a4c" stroke-width="5"/>`; }).join("") +
    Array.from({ length: 12 }, (_, i) => { const y = -650 + (i * i) * 22; return `<path d="M-3000 ${y} H3000" stroke="#b5855a" stroke-width="3" opacity="0.6"/>`; }).join("") +
    Array.from({ length: 60 }, (_, i) => { const x = -2800 + ((i * 397) % 5600), y = -600 + ((i * 251) % 3000); return `<path d="M${x} ${y} q40 -6 90 0" stroke="#b07f50" stroke-width="3" fill="none" opacity="0.7"/>`; }).join("");
  const parede = `<rect x="-3000" y="-3200" width="6000" height="2550" fill="#efe4d0"/><rect x="-3000" y="-720" width="6000" height="70" fill="#d8c6a8" stroke="${TINTA}" stroke-width="4"/>`;
  const janela = `<g><rect x="-2300" y="-2700" width="1200" height="1600" fill="url(#sJan)" stroke="${TINTA}" stroke-width="7"/><path d="M-1700 -2700 V-1100 M-2300 -1900 H-1100" stroke="${TINTA}" stroke-width="7"/>
    <path d="M-2250 -1500 q120 -160 240 -40 q90 -150 220 -20 q80 -110 200 0 V-1150 H-2250 Z" fill="#a9c99a" opacity="0.8"/></g>`;
  const luz = `<path d="M-2300 -1100 L-1100 -1100 L400 600 L-1200 600 Z" fill="url(#sLuz)" opacity="${f(0.75 + 0.05 * Math.sin(t))}"/>`;
  const placa = `<g transform="translate(1450 -2250)"><rect x="-340" y="-200" width="680" height="400" rx="14" fill="#ff7a1a" stroke="${TINTA}" stroke-width="7"/><text x="0" y="-25" font-family="Inter" font-weight="900" font-size="130" fill="#fff" text-anchor="middle">EXPLICA</text><text x="0" y="125" font-family="Inter" font-weight="900" font-size="130" fill="#fff" text-anchor="middle">AÍ!</text></g>`;
  const planta = `<g filter="url(#desenho)" transform="translate(-1500 -560)"><path d="M-130 0 L-100 -300 H100 L130 0 Z" fill="#c0693f"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 -290 Q${-240 + i * 65} ${-560 - (i % 3) * 120} ${-260 + i * 75} ${-780 - (i % 2) * 150}" stroke="${i % 2 ? "#5f9a4e" : "#4c8540"}" stroke-width="34" fill="none" stroke-linecap="round"/>`).join("")}</g>`;
  return `<g filter="url(#grao)">${parede}${janela}${placa}${piso}</g>${luz}${planta}`;
}
/** Caixa eletrônico desenhado (frente), base em (x, y). */
function caixaS(x: number, y: number, o: { tela?: string } = {}): string {
  return `<g transform="translate(${x} ${y})" filter="url(#desenho)"><rect x="-300" y="-1560" width="600" height="1560" rx="14" fill="#8d979f"/><rect x="190" y="-1560" width="110" height="1560" fill="#77818a"/>
    <rect x="-315" y="-1660" width="630" height="130" rx="12" fill="#2b3035"/><rect x="-315" y="-1530" width="630" height="16" fill="#ff7a1a"/>
    <rect x="-210" y="-1440" width="420" height="300" rx="14" fill="#2b3035"/><rect x="-185" y="-1415" width="370" height="250" rx="8" fill="#9ee3ee"/>
    <text x="0" y="-1280" font-family="Inter" font-weight="800" font-size="44" fill="#1f6b78" text-anchor="middle">${o.tela ?? "BEM-VINDO"}</text>
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${-95 + (i % 3) * 66}" y="${-1060 + Math.floor(i / 3) * 52}" width="54" height="38" rx="7" fill="#eef0f2"/>`).join("")}
    <rect x="-170" y="-790" width="340" height="48" rx="8" fill="#22262a"/><rect x="-200" y="-1110" width="110" height="18" rx="6" fill="#22262a"/></g>`;
}
/** Legenda no estilo: frase curta, branca com contorno, palavra destacada em amarelo. */
function legenda(palavras: string[], destaque: number, y = 1450): string {
  const tx = palavras.map((p, i) => `<tspan fill="${i === destaque ? "#ffd23a" : "#fff"}">${p}</tspan>`).join(" ");
  const a = `x="540" y="${y}" font-family="Inter" font-weight="800" font-size="66" text-anchor="middle"`;
  return `<text ${a} fill="#000" stroke="#000" stroke-width="12" stroke-linejoin="round" opacity="0.85">${palavras.join(" ")}</text><text ${a}>${tx}</text>`;
}

export function episode() {
  const v = (VOZES as { code: string; text: string; dur: number; words: [number, number][] }[]).find((x) => x.code === "N01")!;
  const T0 = 0.05, ws = v.text.split(/\s+/), wt = v.words.map((w) => T0 + w[0]);
  const D = 6.3, tLev = 1.4, tPuxa = wt[10] - 0.22, tBate = wt[10], tC2 = tBate + 0.35, tC3 = wt[11] - 0.05, tC4 = wt[14];
  const S = 1.62, PX = -760, ATMX = 260; // pessoa ~1,75 m; caixa ~1,6 m
  const frases = [[0, 3], [3, 6], [6, 9], [9, 11], [11, 14], [14, 17]].map(([a, b]) => ({ a: wt[a] - 0.05, b: b < ws.length ? wt[b] - 0.05 : D, ps: ws.slice(a, b).map((p) => p.replace(/[.,]$/, "")), dest: { 0: 2, 3: 1, 6: 1, 9: 1, 11: 2, 14: 0 }[a] ?? 0 }));
  const poseDe = (t: number): PoseA => {
    const lev = ease(lin(t, tLev, tPuxa - 0.1)), sus = t > tBate ? ease(lin(t, tBate, tBate + 0.15)) * (1 - 0.7 * lin(t, tBate + 0.6, tBate + 1.4)) : 0, resp = Math.sin(t * 2.4);
    return t < tBate
      ? { bracoE: [lerp(28, 66, lev), lerp(46, 20, lev)], bracoD: [lerp(20, 60, lev), lerp(54, 24, lev)], tronco: lerp(1, 6, lev) + resp * 0.4, vira: 0.7, expr: lev > 0.3 ? "foco" : "neutro", cabeca: resp * 0.5, piscar: Math.abs(t - 0.9) < 0.05 }
      : { bracoE: [lerp(66, -14, ease(lin(t, tBate, tBate + 0.5))), lerp(20, 10, sus)], bracoD: [lerp(60, 18, ease(lin(t, tBate, tBate + 0.5))), lerp(24, -10, sus)], tronco: -4 * sus, vira: 0.7, expr: "surpresa", cabeca: -6 * sus };
  };
  const draw = (t: number) => {
    const p = adulto(PX, 0, S, poseDe(t)), mx = (p.mE[0] + p.mD[0]) / 2, my = (p.mE[1] + p.mD[1]) / 2;
    const alvo: [number, number] = [ATMX - 150, -960];
    const u3 = lin(t, tPuxa, tBate) ** 3, ip: [number, number] = t < tPuxa ? [mx + 200, my] : t < tBate ? [lerp(mx + 200, alvo[0], u3), lerp(my, alvo[1], u3)] : alvo;
    const vib = t > tBate ? 8 * Math.exp(-(t - tBate) * 10) * Math.sin((t - tBate) * 80) : 0;
    const tracos = t > tBate && t < tBate + 0.5 ? `<g stroke="${TINTA}" stroke-width="10" stroke-linecap="round" opacity="${f(1 - lin(t, tBate + 0.2, tBate + 0.5))}">${[-1, 0, 1].map((k) => `<path d="M${alvo[0] - 250} ${alvo[1] + k * 110} h-70"/>`).join("")}</g>` : "";
    const gotas = t > tBate + 0.1 && t < tC2 + 3 ? [-1, 1].map((s) => `<path d="M${f(PX + s * 120 * S)} ${f(-1560 * S / 1.62 + 20 * Math.sin(t * 6))} q-14 26 0 34 q14 -8 0 -34 z" fill="#7fc4ec" stroke="${TINTA}" stroke-width="4"/>`).join("") : "";
    const mundo = saguao(t) + caixaS(ATMX, 0, { tela: t > tC3 ? "SAQUE?" : "BEM-VINDO" }) + `<ellipse cx="${PX}" cy="10" rx="${f(150 * S)}" ry="${f(24 * S)}" fill="#000" opacity="0.18"/>` +
      `<g filter="url(#desenho)">${p.svg}</g>` + `<g filter="url(#desenho)">${ima(ip[0] + vib, ip[1], 0.62, -90)}</g>` + tracos + gotas;
    let c: [number, number, number];
    if (t < tC2) { const u = ease(lin(t, 0, tC2)); c = [lerp(-420, -330, u), lerp(-900, -930, u), lerp(0.62, 0.68, u)]; }
    else if (t < tC3) { const u = ease(lin(t, tC2, tC3)); c = [alvo[0] + 120, alvo[1] + 40, lerp(1.55, 1.65, u)]; }
    else if (t < tC4) { const u = ease(lin(t, tC3, tC4)); c = [ATMX, lerp(-820, -800, u), lerp(1.7, 1.8, u)]; }
    else { const u = ease(lin(t, tC4, D)); c = [PX + 40, -1400, lerp(1.2, 1.28, u)]; }
    const fr = frases.find((q) => t >= q.a && t < q.b);
    return cam(mundo, c[0], c[1], c[2]) + (fr ? legenda(fr.ps, fr.dest) : "");
  };
  return { title: "teste simples", duration: D, planos: [{ a: 0, b: D, nome: "teste simples", draw }], palavras: [], sfx: [], voices: [{ code: "N01", start: T0, dur: v.dur }], music: [] };
}
export function quadro(ep: ReturnType<typeof episode>, t: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}${DEFS_IMA}${DEFS_S}<rect width="${W}" height="${H}" fill="#efe4d0"/>${ep.planos[0].draw(t)}</svg>`;
}
