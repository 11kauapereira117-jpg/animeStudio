/**
 * "E se a nota fosse pra máquina de lavar?" — Short 1080×1920 (~47 s), no estilo do caixa (arte_caixa).
 * Falas: roteiros/lavanota_falas.txt (voz Puck, Lovable) → public/lavanota; tempos: story/lavanota.vozes.json.
 *   PROJ=lavanota npx tsx engine/build_caixa.ts --render ; PROJ=lavanota python3 engine/som_caixa.py ; PROJ=lavanota python3 engine/finalizar_caixa.py
 */
import { C, DEFS, H, W, cam, clamp, ease, etiqueta, f, flash, homemPerfil, lerp, mao, maoSegura, nota, preto, ramp, rot, selo } from "../engine/arte_caixa";
import VOZES from "./lavanota.vozes.json";
import type { Cue, Episodio } from "./caixa";

interface Voz { code: string; text: string; dur: number; words?: [number, number][] }
const r3 = (x: number) => +x.toFixed(3);
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// ------------------------------------------------------------------ arte nova (mesma paleta do caixa)
const LAV = `<defs>
<radialGradient id="lvAgua" cx="0.5" cy="0.6" r="0.6"><stop offset="0" stop-color="#5fa8c8"/><stop offset="1" stop-color="#1d4a63"/></radialGradient>
<linearGradient id="lvMaq" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfd6da"/><stop offset="0.5" stop-color="#f1f4f5"/><stop offset="1" stop-color="#b9c2c7"/></linearGradient>
<radialGradient id="lvLuz" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff7dc" stop-opacity="1"/><stop offset="0.5" stop-color="#ffe9a8" stop-opacity="0.55"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
<linearGradient id="lvJeans" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3f5f8a"/><stop offset="1" stop-color="#26405f"/></linearGradient>
</defs>`;

/** Lavanderia: parede, piso, máquina de frente (centro 0,0; porta redonda raio 330). gira = ângulo do tambor. */
function lavanderia(t: number, o: { gira?: number; nota?: number; espuma?: number; tempo?: string; quente?: number } = {}): string {
  const g = o.gira ?? 0, esp = o.espuma ?? 0.6, q = o.quente ?? 0;
  const fundo = `<rect x="-2500" y="-2600" width="5000" height="2400" fill="url(#gParede)"/><rect x="-2500" y="-200" width="5000" height="2000" fill="url(#gPiso)"/>
    ${range(9).map((i) => `<rect x="${-2400 + i * 560}" y="-2600" width="10" height="2400" fill="#1b2227"/>`).join("")}
    <ellipse cx="0" cy="-1500" rx="1300" ry="600" fill="url(#gLampada)"/>`;
  const caixa = `<rect x="-520" y="-1050" width="1040" height="1250" rx="40" fill="url(#lvMaq)" stroke="#8d989e" stroke-width="10"/>
    <rect x="-520" y="-1050" width="1040" height="230" rx="40" fill="#e3e8ea"/><rect x="-460" y="-990" width="300" height="110" rx="14" fill="#0e2230"/>
    <text x="-310" y="-912" font-family="DejaVu Sans Mono" font-weight="700" font-size="70" fill="${q > 0.3 ? C.vermelho : "#7fe0c0"}" text-anchor="middle">${o.tempo ?? "40:00"}</text>
    <circle cx="300" cy="-935" r="70" fill="#c9d0d4" stroke="#8d989e" stroke-width="8"/><path d="M300 -935 L${f(300 + 55 * Math.cos(t))} ${f(-935 + 55 * Math.sin(t))}" stroke="#56636b" stroke-width="12" stroke-linecap="round"/>`;
  const agua = `<g clip-path="url(#lvJanela)"><rect x="-340" y="-340" width="680" height="680" fill="url(#lvAgua)"/>
    <g transform="rotate(${f(g)})">${range(14).map((i) => `<circle cx="${f(-300 + rnd(i, 1) * 600)}" cy="${f(-300 + rnd(i, 2) * 600)}" r="${f(18 + rnd(i, 3) * 40)}" fill="#e9f4f8" opacity="${f(0.35 + 0.4 * esp)}"/>`).join("")}
    <path d="M-330 60 Q-160 -20 0 60 T330 60 V340 H-330 Z" fill="#2b6d8f" opacity="0.6"/>
    ${o.nota !== undefined ? `<g transform="rotate(${f(o.nota)})">${nota(120, -60, 260, 25, { onda: 0.6, sombra: false })}</g>` : ""}
    <rect x="-300" y="-60" width="200" height="90" rx="20" fill="#3d5f86" transform="rotate(${f(g * 0.7)})"/></g>
    ${q > 0 ? `<circle r="330" fill="${C.vermelho}" opacity="${f(0.35 * q)}"/>` : ""}</g>`;
  const porta = `<clipPath id="lvJanela"><circle r="330"/></clipPath>${agua}
    <circle r="330" fill="none" stroke="#9aa5ab" stroke-width="56"/><circle r="330" fill="none" stroke="#dfe5e8" stroke-width="16"/>
    <path d="M-230 -200 Q-120 -290 30 -300" stroke="#fff" stroke-width="22" stroke-linecap="round" opacity="0.5" fill="none"/>`;
  return `${fundo}${caixa}<g transform="translate(0 -320)">${porta}</g><ellipse cx="0" cy="210" rx="600" ry="40" fill="#000" opacity="0.4"/>`;
}

/** Bolso da calça jeans (vista de perto) com a nota saindo. sai 0..1. */
function bolso(sai: number): string {
  return `<rect x="-900" y="-1300" width="1800" height="2600" fill="url(#lvJeans)"/>
    ${range(40).map((i) => `<path d="M${-900 + i * 46} -1300 l120 2600" stroke="#fff" stroke-width="3" opacity="0.06"/>`).join("")}
    ${nota(80, -260 - 260 * sai, 700, -12, { sombra: false })}
    <path d="M-520 -330 Q0 -120 520 -330 L520 600 H-520 Z" fill="#33507a"/>
    <path d="M-520 -330 Q0 -120 520 -330" stroke="#d9a548" stroke-width="10" stroke-dasharray="26 18" fill="none"/>
    <path d="M-480 -280 Q0 -80 480 -280" stroke="#d9a548" stroke-width="8" stroke-dasharray="22 16" fill="none" opacity="0.7"/>
    <circle cx="560" cy="-360" r="34" fill="#b8913c" stroke="#7a5d22" stroke-width="8"/>`;
}

/** Círculo de lupa com fibras: curtas e soltas (papel comum) ou longas e trançadas (algodão). */
function lupa(x: number, y: number, r: number, longas: boolean, t: number, solta = 0): string {
  const id = longas ? "lpA" : "lpB";
  const fib = longas
    ? range(26).map((i) => { const y0 = -r + (i / 26) * 2 * r, ph = i * 0.7 + t * 0.6; return `<path d="M${-r} ${f(y0)} C${f(-r / 3)} ${f(y0 + 40 * Math.sin(ph))} ${f(r / 3)} ${f(y0 - 40 * Math.sin(ph))} ${r} ${f(y0 + 20 * Math.cos(ph))}" stroke="${i % 2 ? "#e9e6dc" : "#c9d8cf"}" stroke-width="14" fill="none" opacity="0.9"/>`; }).join("")
      + range(10).map((i) => `<path d="M${f(-r + i * r / 5)} ${-r} C${f(-r + i * r / 5 + 60)} ${f(-r / 3)} ${f(-r + i * r / 5 - 60)} ${f(r / 3)} ${f(-r + i * r / 5)} ${r}" stroke="#dfe8e0" stroke-width="10" fill="none" opacity="0.7"/>`).join("")
    : range(70).map((i) => { const cx = -r + rnd(i, 1) * 2 * r + solta * (rnd(i, 4) - 0.5) * 300, cy = -r + rnd(i, 2) * 2 * r + solta * rnd(i, 5) * 260, a = rnd(i, 3) * 180; return `<rect x="${f(cx - 30)}" y="${f(cy - 5)}" width="60" height="10" rx="5" fill="#d8cdb4" opacity="${f(0.9 - 0.5 * solta)}" transform="rotate(${f(a)} ${f(cx)} ${f(cy)})"/>`; }).join("");
  return `<g transform="translate(${f(x)} ${f(y)})"><clipPath id="${id}"><circle r="${r}"/></clipPath>
    <g clip-path="url(#${id})"><rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" fill="${longas ? "#7d9ba3" : "#5c7d8f"}"/>${fib}</g>
    <circle r="${r}" fill="none" stroke="#1c2328" stroke-width="40"/><circle r="${r}" fill="none" stroke="#9aa5ab" stroke-width="12"/></g>`;
}

/** Árvore riscada × algodoeiro. */
function arvore(x: number, y: number, s: number, risco: number): string {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})"><rect x="-30" y="-40" width="60" height="300" fill="#6b4a32"/>
    ${range(5).map((i) => `<circle cx="${f(-120 + rnd(i, 7) * 240)}" cy="${f(-160 - rnd(i, 8) * 200)}" r="${f(110 + rnd(i, 9) * 50)}" fill="${i % 2 ? "#3f7a4a" : "#346b3f"}"/>`).join("")}
    ${risco > 0 ? `<path d="M-260 -420 L${f(-260 + 520 * clamp(risco * 2))} ${f(-420 + 680 * clamp(risco * 2))} M260 -420 L${f(260 - 520 * clamp(risco * 2 - 1))} ${f(-420 + 680 * clamp(risco * 2 - 1))}" stroke="${C.vermelho}" stroke-width="40" stroke-linecap="round"/>` : ""}</g>`;
}
function algodao(x: number, y: number, s: number, k: number): string {
  const boll = (bx: number, by: number, i: number) => { const sc = ease(clamp(k * 3 - i * 0.4)); return sc <= 0 ? "" : `<g transform="translate(${bx} ${by}) scale(${f(sc)})"><path d="M-40 40 L0 -10 L40 40" fill="#5b4a33"/>${[[-30, -10], [30, -10], [0, -40], [0, 10]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="42" fill="#f4f2ec"/>`).join("")}<circle cx="-14" cy="-24" r="12" fill="#fff"/></g>`; };
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})"><path d="M0 260 C-10 100 20 -50 0 -260 M0 40 Q-120 -20 -170 -120 M0 -60 Q130 -120 160 -220" stroke="#4d6b3a" stroke-width="22" fill="none" stroke-linecap="round"/>
    ${range(4).map((i) => `<ellipse cx="${f(-80 + i * 60)}" cy="${f(60 - i * 90)}" rx="70" ry="34" fill="#5d8a46" transform="rotate(${-30 + i * 25} ${f(-80 + i * 60)} ${f(60 - i * 90)})"/>`).join("")}
    ${boll(-170, -160, 0)}${boll(160, -260, 1)}${boll(0, -300, 2)}</g>`;
}

/** Nota contra a luz: a marca-d'água (rosto) aparece. k 0..1. */
function contraLuz(k: number, t: number): string {
  return `<ellipse cx="0" cy="0" rx="${f(900 + 40 * Math.sin(t * 3))}" ry="${900}" fill="url(#lvLuz)" opacity="${f(0.4 + 0.6 * k)}"/>
    ${nota(0, 0, 1100, 0, { sombra: false })}
    <rect x="-550" y="-239" width="1100" height="478" fill="#fff6dc" opacity="${f(0.35 * k)}"/>
    <g transform="translate(-300 0)" opacity="${f(0.75 * k)}"><ellipse cx="0" cy="-10" rx="95" ry="125" fill="#c9d6cf"/><path d="M-90 40 Q0 150 90 40 L110 200 H-110 Z" fill="#c9d6cf"/>
    <path d="M-70 -90 Q0 -170 75 -90" stroke="#b5c5bd" stroke-width="26" fill="none"/></g>`;
}

/** Corte do papel em camadas com o fio de segurança dentro. k = quanto o corte abriu. */
function cortePapel(k: number, t: number): string {
  const ab = 160 * ease(k);
  return `<g><path d="M-700 ${f(-40 - ab)} H700 V${f(-10 - ab)} H-700 Z" fill="#a9c0c4"/>
    <path d="M-700 ${f(-10 - ab / 2)} H700 V${f(40 + ab / 2)} H-700 Z" fill="#7d9ba3"/>
    ${range(30).map((i) => `<path d="M${-700 + i * 48} ${f(-6 - ab / 2)} q24 ${f(14 + ab / 6)} 48 0" stroke="#e9e6dc" stroke-width="6" fill="none" opacity="0.6"/>`).join("")}
    <rect x="-700" y="${f(8 - 6)}" width="1400" height="14" fill="#1d2b33"/>
    <rect x="${f(-700 + ((t * 300) % 1400))}" y="2" width="120" height="14" fill="#9fe3ff" opacity="0.8"/>
    <path d="M-700 ${f(40 + ab / 2)} H700 V${f(70 + ab)} H-700 Z" fill="#a9c0c4"/></g>`;
}

/** Termômetro: nível 0..1. */
function termometro(x: number, y: number, n: number): string {
  return `<g transform="translate(${x} ${y})"><rect x="-50" y="-520" width="100" height="560" rx="50" fill="#e9eef0" stroke="#8d989e" stroke-width="10"/>
    <rect x="-24" y="${f(20 - 500 * n)}" width="48" height="${f(500 * n)}" rx="24" fill="${C.vermelho}"/><circle cx="0" cy="70" r="90" fill="${C.vermelho}" stroke="#8d989e" stroke-width="10"/>
    ${range(6).map((i) => `<rect x="60" y="${-460 + i * 90}" width="50" height="10" fill="#8d989e"/>`).join("")}</g>`;
}

/** Nota rasgada: pedaço maior (dx para a esquerda) e menor (para a direita). sep 0..1. */
function rasgada(sep: number, ok: number): string {
  const d = 140 * ease(sep);
  const zig = (x: number) => range(9).map((i) => `L${f(x + (i % 2 ? 30 : -30))} ${f(-239 + i * 60)}`).join(" ");
  return `<defs><clipPath id="rgA"><path d="M-560 -250 L80 -250 ${zig(80)} L80 250 L-560 250 Z"/></clipPath><clipPath id="rgB"><path d="M80 -250 ${zig(80)} L80 250 L560 250 L560 -250 Z"/></clipPath></defs>
    <g transform="translate(${f(-d)} 0) rotate(${f(-4 * sep)})"><g clip-path="url(#rgA)">${nota(0, 0, 1100, 0, { sombra: false, onda: 0.3 })}</g>
      ${ok > 0 ? `<path d="M-550 -239 L80 -239 ${zig(80)} L80 239 L-550 239 Z" fill="none" stroke="${C.verde}" stroke-width="18" opacity="${f(ok)}"/>` : ""}</g>
    <g transform="translate(${f(d)} 30) rotate(${f(7 * sep)})"><g clip-path="url(#rgB)">${nota(0, 0, 1100, 0, { sombra: false, onda: 0.3 })}</g></g>`;
}

/** Camiseta de algodão com a mesma trama. */
function camiseta(x: number, y: number, s: number): string {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})"><path d="M-260 -300 L-120 -340 Q0 -280 120 -340 L260 -300 L380 -120 L250 -60 L230 340 H-230 L-250 -60 L-380 -120 Z" fill="#c74b3e" stroke="#7a2a22" stroke-width="10"/>
    ${range(14).map((i) => `<path d="M-230 ${-260 + i * 42} q60 10 120 0 t120 0 t120 0 t120 0" stroke="#e98a7a" stroke-width="5" fill="none" opacity="0.5"/>`).join("")}
    <path d="M-120 -340 Q0 -260 120 -340" stroke="#7a2a22" stroke-width="14" fill="none"/></g>`;
}
/** Relevo da nota sendo sentido pelo dedo: u = posição do dedo 0..1. */
function relevo(u: number, t: number): string {
  const xs = range(7).map((i) => -380 + i * 60);
  return `${nota(0, 0, 1100, 0, { sombra: false })}
    ${xs.map((x, i) => { const perto = Math.max(0, 1 - Math.abs((-420 + 520 * u) - x) / 90); return `<rect x="${x}" y="-200" width="26" height="140" rx="10" fill="#cfe0e3" opacity="${f(0.35 + 0.6 * perto)}" transform="translate(0 ${f(-6 * perto)})"/><rect x="${x}" y="-56" width="26" height="10" fill="#000" opacity="0.35"/>`; }).join("")}
    <g transform="translate(${f(-420 + 520 * u)} ${f(-60 + 6 * Math.sin(t * 30))}) rotate(-160)">${`<path d="M-45 0 Q-50 -260 0 -290 Q50 -260 45 0 L60 500 H-60 Z" fill="url(#gPele)"/><ellipse cx="0" cy="-250" rx="30" ry="40" fill="#d8b39a"/>`}</g>`;
}

const fundoLiso = (cor = "#121518") => `<rect x="-3000" y="-3000" width="6000" height="6000" fill="${cor}"/>`;

// ------------------------------------------------------------------ episódio
export function episode(): Episodio {
  const V = new Map((VOZES as Voz[]).map((v) => [v.code, v]));
  const ep: Episodio = { duration: 0, planos: [], palavras: [], sfx: [], voices: [], music: [] };
  const L: Record<string, { s: number; e: number; ws: number[] }> = {};
  let cur = 0;
  const seq = (...items: (string | number)[]) => {
    for (const it of items) {
      if (typeof it === "number") { cur = r3(cur + it); continue; }
      const v = V.get(it)!, words = v.text.split(/\s+/);
      const wt = (k: number): [number, number] => (v.words ? [cur + v.words[k][0], cur + v.words[k][1]] : [cur + (k * v.dur) / words.length, cur + ((k + 1) * v.dur) / words.length]);
      L[it] = { s: cur, e: r3(cur + v.dur), ws: words.map((_, k) => r3(wt(k)[0])) };
      words.forEach((w, k) => ep.palavras.push({ w, start: r3(wt(k)[0]), end: r3(wt(k)[1]) }));
      ep.voices.push({ code: it, start: cur, dur: v.dur });
      cur = L[it].e;
    }
  };
  const s = (c: string) => L[c].s;
  const w = (c: string, i: number) => L[c].ws[Math.min(i, L[c].ws.length - 1)];
  const cue = (...l: Cue[]) => ep.sfx.push(...l.map((c) => ({ ...c, at: r3(c.at), ...(c.dur !== undefined ? { dur: r3(c.dur) } : {}) })));
  const plano = (a: number, b: number, nome: string, draw: (t: number) => string, capY?: number) => ep.planos.push({ a: r3(a), b: r3(b), nome, draw, capY });
  const music = (from: number, to: number, mood: string) => ep.music.push({ from: r3(from), to: r3(to), mood });
  const maq = (a: number, b: number, nome: string, c0: [number, number, number], c1: [number, number, number], o: (t: number) => Parameters<typeof lavanderia>[1], extra = (_t: number) => "") =>
    plano(a, b, nome, (t) => { const u = ease(lin(t, a, b)), m = mao(t, 5); return cam(lavanderia(t, o(t)) + extra(t), lerp(c0[0], c1[0], u) + m.x, lerp(c0[1], c1[1], u) + m.y, lerp(c0[2], c1[2], u), m.r); });

  // 0 · GANCHO: a nota sai da máquina, pingando, quase inteira — "Como?"
  seq(0.05, "H01", 0.2);
  {
    const a = 0, tTira = w("H01", 10) - 0.1, tComo = w("H01", 14) - 0.08, b = cur;
    maq(a, tTira, "close — a nota girando, o tempo voando", [0, -320, 1.5], [0, -320, 1.75], (t) => {
      const min = Math.max(0, 40 - Math.floor(t * 40 / Math.max(0.5, tTira - 0.3)));
      return { gira: t * 420, nota: t * 380, espuma: 1, tempo: `${String(min).padStart(2, "0")}:00` };
    });
    plano(tTira, b, "a mão tira a nota pingando — quase inteira", (t) => {
      const u = ease(lin(t, tTira, tTira + 0.45)), m = mao(t, 4), z = t > tComo ? 1.35 + 0.25 * ease(lin(t, tComo, tComo + 0.3)) : 1.05;
      const art = fundoLiso("#132630") + `<ellipse cx="0" cy="0" rx="900" ry="900" fill="url(#gLampada)"/>` + nota(0, lerp(500, 0, u), 900, -8, { sombra: false, onda: 0.45 }) + maoSegura(0, lerp(500, 0, u) + 230, 1, 0)
        + range(10).map((i) => `<ellipse cx="${f(-380 + rnd(i, 1) * 760)}" cy="${f(lerp(500, 0, u) + 200 + ((t * 700 + rnd(i, 2) * 600) % 600))}" rx="9" ry="16" fill="#9fd3ea" opacity="0.75"/>`).join("")
        ;
      const q = t > tComo ? `<g transform="translate(830 560) scale(${f(0.6 + 0.4 * ease(lin(t, tComo, tComo + 0.2)))}) rotate(12)"><text font-family="Anton" font-size="320" fill="#ffd400" stroke="#000" stroke-width="20" paint-order="stroke" text-anchor="middle">?</text></g>` : "";
      return cam(art, m.x, m.y, z, m.r) + q + flash(0.5 * (1 - lin(t, tTira, tTira + 0.15)));
    });
    cue({ at: 0, type: "motor", dur: tTira, gain: 0.7 }, { at: 0, type: "sub", gain: 0.6 }, { at: tTira - 0.05, type: "whoosh", gain: 0.6 }, { at: tTira, type: "pop", gain: 0.5 }, { at: tComo, type: "sub", gain: 0.6 });
    music(0, b, "tenso");
  }
  // 1 · gancho: a nota no bolso → a calça cai na máquina → a nota girando
  seq("N01", 0.25);
  {
    const a = s("N01"), tCai = w("N01", 9) - 0.1, b = cur;
    plano(a, tCai, "close — a nota saindo do bolso do jeans", (t) => {
      const m = mao(t, 4);
      return cam(bolso(0.25 + 0.15 * Math.sin(t * 2)), 60 + m.x, -260 + m.y, lerp(1.0, 1.15, lin(t, a, tCai)), m.r);
    });
    maq(tCai, b, "máquina — a nota girando na água", [0, -320, 1.25], [0, -320, 1.45], (t) => ({ gira: t * 160, nota: t * 130, tempo: "40:00" }));
    cue({ at: 0, type: "amb", dur: b, gain: 0.4 }, { at: tCai - 0.1, type: "whoosh", gain: 0.5 }, { at: tCai, type: "queda", gain: 0.6 }, { at: tCai, type: "motor", dur: b - tCai, gain: 0.5 });
    music(0, b, "suspense");
  }
  // 2 · água, sabão, 40 minutos → papel comum vira pasta
  seq("N02", 0.25);
  {
    const a = s("N02"), tPap = w("N02", 8) - 0.05, b = cur;
    maq(a, tPap, "geral — a máquina batendo, o tempo voando", [0, -500, 0.62], [0, -450, 0.7], (t) => {
      const min = Math.max(0, 40 - Math.floor((t - a) * 14));
      return { gira: t * 300, nota: t * 260, espuma: 0.9, tempo: `${String(min).padStart(2, "0")}:00` };
    });
    plano(tPap, b, "lupa — papel comum desmanchando", (t) => {
      const u = lin(t, tPap, b);
      return cam(fundoLiso("#0f2a38") + lupa(0, 0, 420, false, t, ease(u)) + rot(0, -520, "papel comum", ramp(t, tPap, tPap + 0.3), "#e6ecee", 70), 0, 0, 1.05);
    });
    cue({ at: a, type: "motor", dur: tPap - a, gain: 0.6 }, { at: tPap, type: "whoosh", gain: 0.4 }, { at: tPap + 0.2, type: "dentro", dur: b - tPap - 0.2, gain: 0.4 });
    music(a, b, "suspense");
  }
  // 3 · não é árvore, é algodão
  seq("N03", 0.25);
  {
    const a = s("N03"), tAlg = w("N03", 10) - 0.1, b = cur;
    plano(a, b, "árvore riscada → algodão", (t) => {
      const m = mao(t, 3);
      const art = fundoLiso("#14201a") + arvore(-230, 0, 0.9, ramp(t, w("N03", 6), w("N03", 8) + 0.1)) + algodao(300, 40, 1, lin(t, tAlg, tAlg + 0.8))
        + rot(-230, 330, "papel de árvore", 1, "#e6ecee", 56) + rot(300, 330, "algodão", ramp(t, tAlg, tAlg + 0.3), "#f4e7b0", 70);
      return cam(art, m.x, -40 + m.y, lerp(0.95, 1.05, lin(t, a, b)), m.r);
    });
    cue({ at: w("N03", 6), type: "erro", gain: 0.5 }, { at: tAlg, type: "brilho", gain: 0.5 });
    music(a, b, "curioso");
  }
  // 4 · fibras longas e trançadas: molha, amassa e não desmancha
  seq("N04", 0.3);
  {
    const a = s("N04"), tMolha = w("N04", 7) - 0.1, b = cur;
    plano(a, tMolha, "lupa — fibras longas e trançadas", (t) => cam(fundoLiso("#10202a") + lupa(0, 0, 440, true, t) + rot(0, -540, "fibras de algodão", ramp(t, a, a + 0.3), "#f4e7b0", 64), 0, 0, lerp(1.0, 1.12, lin(t, a, tMolha))));
    plano(tMolha, b, "a nota molhada sendo amassada — e inteira", (t) => {
      const u = lin(t, tMolha, b), m = mao(t, 4), am = 0.5 + 0.5 * Math.sin((t - tMolha) * 6);
      const art = fundoLiso("#132630") + `<rect x="-1500" y="-1500" width="3000" height="3000" fill="#1d4a63" opacity="0.35"/>` +
        nota(0, 0, 1000, -6 + 8 * am, { sombra: false, onda: 0.3 + 0.6 * am }) + maoSegura(-430, 260, 1.05, 18) + maoSegura(430, 260, 1.05, -18) +
        range(8).map((i) => `<circle cx="${f(-400 + rnd(i, 1) * 800)}" cy="${f(-200 + ((t * 300 + rnd(i, 2) * 600) % 700))}" r="12" fill="#9fd3ea" opacity="0.7"/>`).join("") +
        selo(true, lin(t, b - 0.9, b - 0.3), 0, -420);
      return cam(art, m.x, 60 + m.y, lerp(0.95, 1.05, u), m.r);
    });
    cue({ at: a, type: "brilho", gain: 0.3 }, { at: tMolha, type: "fita", gain: 0.5 }, { at: b - 0.9, type: "bip", gain: 0.5 });
    music(a, b, "curioso");
  }
  // 4b · quase um tecido: igual à camiseta
  seq("N04B", 0.25);
  {
    const a = s("N04B"), tCam = w("N04B", 6), b = cur;
    plano(a, b, "a nota = a camiseta (algodão)", (t) => {
      const m = mao(t, 3), k = ramp(t, tCam - 0.2, tCam + 0.3);
      const art = fundoLiso("#14201a") + nota(-60 - 220 * k, -40, 620, -6, { sombra: false, onda: 0.25 }) + `<g opacity="${f(k)}">${camiseta(330, 0, 0.75)}</g>`
        + `<text x="${f(-30 * k + 30)}" y="40" font-family="Anton" font-size="150" fill="#ffd400" stroke="#000" stroke-width="12" paint-order="stroke" text-anchor="middle" opacity="${f(k)}">=</text>` + rot(30, 380, "100% algodão", k, "#f4e7b0", 64);
      return cam(art, m.x, m.y, lerp(0.95, 1.05, lin(t, a, b)), m.r);
    });
    cue({ at: tCam, type: "pop", gain: 0.5 });
    music(a, b, "curioso");
  }
  // 5 · contra a luz: o rosto escondido
  seq("N05", 0.25);
  {
    const a = s("N05"), tLuz = w("N05", 3), b = cur;
    plano(a, b, "a nota seca contra a lâmpada — a marca-d'água aparece", (t) => {
      const m = mao(t, 3), k = ramp(t, tLuz, tLuz + 1.2);
      return cam(fundoLiso("#0b0f12") + contraLuz(k, t) + etiqueta(-300, -170, -150, -560, "marca-d'água", ramp(t, w("N05", 9), w("N05", 9) + 0.4), "#fff1c4", 64), m.x - 60 * k, m.y, lerp(0.85, 1.2, ease(lin(t, a, b))), m.r);
    });
    cue({ at: tLuz, type: "clique", gain: 0.6 }, { at: tLuz + 0.1, type: "zumbido", dur: b - tLuz, gain: 0.25 }, { at: w("N05", 9), type: "brilho", gain: 0.5 });
    music(a, b, "curioso");
  }
  // 6 · o fio de segurança fica dentro
  seq("N06", 0.25);
  {
    const a = s("N06"), tDentro = w("N06", 6), b = cur;
    plano(a, b, "corte do papel — o fio de segurança no meio", (t) => {
      const m = mao(t, 3), k = ramp(t, tDentro - 0.3, tDentro + 0.5);
      return cam(fundoLiso("#0e1418") + cortePapel(k, t) + etiqueta(200, 10, 120, -420, "fio de segurança", ramp(t, a + 0.4, a + 0.9), "#9fe3ff", 64) + rot(-200, -300, "por cima? não", ramp(t, tDentro + 0.6, tDentro + 1), "#e6ecee", 50) + rot(-200, 380, "dentro ✓", ramp(t, tDentro + 0.9, tDentro + 1.3), C.verde, 64), m.x, m.y, lerp(0.7, 0.78, ease(lin(t, a, b))), m.r);
    });
    cue({ at: a, type: "whoosh", gain: 0.4 }, { at: tDentro, type: "tique", gain: 0.5 }, { at: tDentro + 0.9, type: "bip", gain: 0.5 });
    music(a, b, "curioso");
  }
  // 6b · o relevo continua
  seq("N06B", 0.25);
  {
    const a = s("N06B"), b = cur;
    plano(a, b, "o dedo passa no relevo da nota", (t) => {
      const m = mao(t, 3), u = lin(t, a + 0.4, b - 0.3);
      return cam(fundoLiso("#10161a") + relevo(u, t) + rot(-200, -340, "relevo", ramp(t, a + 0.3, a + 0.7), "#f4e7b0", 70), -160 + 120 * u + m.x, -60 + m.y, lerp(1.25, 1.4, u), m.r);
    });
    cue({ at: a + 0.4, type: "fita", gain: 0.3 }, { at: a + 1.2, type: "tique", gain: 0.4 }, { at: a + 1.8, type: "tique", gain: 0.4 });
    music(a, b, "curioso");
  }
  // 7 · água quente: a tinta desbota
  seq("N07", 0.3);
  {
    const a = s("N07"), b = cur;
    plano(a, b, "água quente — termômetro sobe, a nota perde a cor", (t) => {
      const u = lin(t, a, b), q = ease(lin(t, a + 0.4, b - 0.3)), m = mao(t, 5);
      const art = fundoLiso("#1a1010") + `<ellipse cx="0" cy="0" rx="1200" ry="1200" fill="url(#gVerm)" opacity="${f(0.5 * q)}"/>` + termometro(-380, 150, 0.2 + 0.75 * q)
        + `<g filter="url(#desbota)">${nota(170, 0, 620, 8, { sombra: false, onda: 0.2 })}</g><rect x="-140" y="-135" width="620" height="270" fill="#e9e6dc" opacity="${f(0.45 * q)}" transform="rotate(8 170 0)"/>`
        + range(6).map((i) => `<path d="M${f(-500 + i * 200)} ${f(500 - ((t * 400 + i * 120) % 900))} q30 -40 0 -80 q-30 -40 0 -80" stroke="#fff" stroke-width="10" fill="none" opacity="0.25"/>`).join("");
      return cam(art, m.x, m.y, lerp(0.95, 1.08, u), m.r) + `<defs><filter id="desbota"><feColorMatrix type="saturate" values="${f(1 - 0.85 * q)}"/></filter></defs>`;
    });
    cue({ at: a, type: "zumbido", dur: b - a, gain: 0.4 }, { at: a + 0.3, type: "tinta", gain: 0.5 });
    music(a, b, "tenso");
  }
  // 8 · rasgou? troca no banco se tiver mais da metade
  seq("N08", 0.3);
  {
    const a = s("N08"), tRasga = w("N08", 1) + 0.1, tBanco = w("N08", 4), tMet = w("N08", 11), b = cur;
    plano(a, b, "a nota rasga — o pedaço maior vale", (t) => {
      const m = mao(t, 4), sep = ramp(t, tRasga, tRasga + 0.35), ok = ramp(t, tMet, tMet + 0.4);
      const tr = t > tRasga && t < tRasga + 0.25 ? 12 * Math.sin(t * 80) : 0;
      const art = fundoLiso("#10161a") + rasgada(sep, ok)
        + rot(0, -470, "🏦 banco", ramp(t, tBanco, tBanco + 0.3), "#e6ecee", 70)
        + rot(-220, 360, "mais da metade", ok, C.verde, 60) + selo(true, ok, -220, -330) + selo(false, ramp(t, tMet + 0.3, tMet + 0.7), 380, -330);
      return cam(art, m.x + tr, m.y, lerp(0.74, 0.82, ease(lin(t, a, b))), m.r);
    });
    cue({ at: tRasga, type: "fita", gain: 0.8 }, { at: tRasga, type: "sub", gain: 0.5 }, { at: tMet, type: "bip", gain: 0.6 }, { at: tMet + 0.3, type: "erro", gain: 0.4 });
    music(a, b, "curioso");
  }
  // 9 · final: a nota aguenta… você é que esquece de novo
  seq("N09", 1.2);
  {
    const a = s("N09"), tEsq = w("N09", 10) - 0.1, b = cur;
    plano(a, tEsq, "perfil — ele sorri, confiante", (t) => {
      const m = mao(t, 2);
      return cam(fundoLiso("#121518") + `<ellipse cx="700" cy="-100" rx="900" ry="900" fill="url(#gQuente)" opacity="0.7"/>` +
        homemPerfil(0, 0, 1.6, { luz: "#e0a64a", luzK: 0.7, sorri: ramp(t, a + 0.4, a + 1.2) }), 60 + m.x, 80 + m.y, lerp(1.15, 1.28, lin(t, a, tEsq)), m.r);
    });
    plano(tEsq, b, "de novo: a calça cai na máquina com a nota no bolso", (t) => {
      const u = lin(t, tEsq, b - 0.6), m = mao(t, 5);
      return cam(lavanderia(t, { gira: t * 200, nota: t * 150, tempo: "40:00" }), m.x, -320 + m.y, lerp(0.9, 1.6, ease(u)), m.r) + preto(lin(t, b - 0.5, b));
    });
    cue({ at: a, type: "amb", dur: tEsq - a, gain: 0.35 }, { at: tEsq, type: "whoosh", gain: 0.6 }, { at: tEsq + 0.2, type: "motor", dur: b - tEsq - 0.2, gain: 0.55 }, { at: tEsq + 0.15, type: "pop", gain: 0.5 });
    music(a, b - 0.3, "final");
  }
  ep.duration = r3(cur);
  return ep;
}

/** Legenda do padrão: amarela, contorno preto, pequena, com "pop". */
function leg(w: string, k: number): string {
  const t = w.replace(/[.,!?:;…"]+$/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").toUpperCase();
  const pop = 1 + 0.12 * (1 - clamp(k * 2.5));
  return `<g transform="translate(540 1520) scale(${pop.toFixed(3)})"><text text-anchor="middle" font-family="Poppins" font-weight="900" font-size="88" fill="#ffd400" stroke="#000" stroke-width="14" paint-order="stroke">${t}</text></g>`;
}
/** Quadro completo; HOWCOME_TITULO: título amarelo grande nos primeiros 1,6 s. */
export function quadro(ep: Episodio, t: number): string {
  const p = ep.planos.find((q) => t >= q.a && t < q.b) ?? ep.planos[ep.planos.length - 1];
  const pw = ep.palavras.find((q) => t >= q.start && t < Math.max(q.end, q.start + 0.18)) ?? ep.palavras.find((q) => t >= q.end && t < q.end + 0.25);
  const titulo = t < 1.7 ? `<g opacity="${f(1 - lin(t, 1.4, 1.7))}" transform="translate(540 300) scale(${f(1 + 0.08 * (1 - ease(t / 0.25)))})"><text text-anchor="middle" font-family="Anton" font-size="130" fill="#ffd400" stroke="#000" stroke-width="16" paint-order="stroke"><tspan x="0" y="0">E SE A NOTA</tspan><tspan x="0" y="140">FOSSE LAVADA?</tspan></text></g>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}${LAV}<rect width="${W}" height="${H}" fill="${C.fundo}"/>${p.draw(t)}${pw ? leg(pw.w, (t - pw.start) / 0.12) : ""}${titulo}${flash(0)}</svg>`;
}
