/** "E se você achar petróleo no quintal?" — mundo desenhado (quintal vetorial + personagem do kit + petróleo). */
import type { ActionDef } from "@anime-studio/core";
import { atorKit, personagemPadrao } from "../../engine/ator_kit";
import { quintal } from "../../engine/sets_gato";
import FALAS from "../petroleo_falas.json";

export const W = 1080, H = 1920, FPS = 30, Y0 = 1500, M = 300;
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const f = (n: number) => n.toFixed(1);

// ---- linha do tempo (a narração manda)
type Fala = { id: string; txt: string; dur: number; words: [string, number][] };
export const FALAS_T = (FALAS as Fala[]).reduce<(Fala & { a: number })[]>((acc, x) => {
  const prev = acc[acc.length - 1];
  acc.push({ ...x, a: prev ? prev.a + prev.dur + 0.3 : 0.25 });
  return acc;
}, []);
export const DUR = FALAS_T[6].a + FALAS_T[6].dur + 0.9;
export const S = FALAS_T.map((x) => x.a); // início de cada cena
/** instante (s) da palavra que começa com `p` na fala i */
export const pal = (i: number, p: string) => FALAS_T[i].a + (FALAS_T[i].words.find(([w]) => w.toLowerCase().startsWith(p))?.[1] ?? 0);
export const T_JORRO = pal(0, "petr") - 0.35;

// ---- cenário: só as camadas da casa/quintal (sem os objetos do outro episódio)
const SET = quintal();
const CAMADAS = ["sky", "house", "yard", "ground"].map((id) => SET.layers.find((l) => l.id === id)!.art).join("");
const FRENTE = SET.layers.find((l) => l.id === "fg")!.art;

// ---- personagem: cava com a pá, leva susto, fica olhando, tapa os ouvidos no fim
const PX = 330, BURACO = 560;
const LOOK = { name: "Marcos", build: "man", tall: 1.08, skin: "#d7a27c", hair: "slick", hairColor: "#2a2024", stubble: true,
  top: "shirt", topColor: "#6f8aa6", bottom: "pants", bottomColor: "#2e3240", shoes: "dress", shoeColor: "#2a2020" } as never;
/** pá: ponta da lâmina e ângulo do cabo (graus, a partir do +x, para cima-esquerda) num ciclo de cavar de 1,1 s */
export function pa(t: number) {
  const c = (t % 1.1) / 1.1, mergulha = Math.sin(Math.PI * clamp(c / 0.45)), joga = Math.sin(Math.PI * clamp((c - 0.45) / 0.55));
  return { x: BURACO + 20 - 50 * joga, y: Y0 + 10 + 25 * mergulha - 120 * joga, ang: 122 + 18 * joga - 6 * mergulha };
}
const cabo = (t: number, u: number): [number, number] => {
  const p = pa(t), a = (p.ang * Math.PI) / 180, L = 1.35 * M;
  return [p.x + Math.cos(a) * L * u, p.y - Math.sin(a) * L * u];
};
const script: ActionDef[] = [];
const A = (x: object) => script.push(x as ActionDef);
A({ at: 0, actor: "eu", action: "face", direction: "right" });
A({ at: 0, actor: "eu", action: "pose", control: "emotion", value: "determined", duration: 0 });
for (let t = 0; t < T_JORRO; t += 1 / 15) {
  A({ at: t, actor: "eu", action: "reach", chain: "handF", target: cabo(t, 0.5), duration: 0 });
  A({ at: t, actor: "eu", action: "reach", chain: "handB", target: cabo(t, 0.88), duration: 0 });
}
const cab = (dx: number, dy: number): [number, number] => [PX + dx, Y0 - dy * M];
A({ at: T_JORRO + 0.05, actor: "eu", action: "reach", chain: "handF", target: cab(70, 1.75), duration: 0.2 });
A({ at: T_JORRO + 0.05, actor: "eu", action: "reach", chain: "handB", target: cab(-40, 1.78), duration: 0.2 });
A({ at: T_JORRO, actor: "eu", action: "pose", control: "emotion", value: "surprised", duration: 0.12 });
A({ at: pal(1, "não"), actor: "eu", action: "pose", control: "emotion", value: "sad", duration: 0.2 });
A({ at: S[1] + 0.4, actor: "eu", action: "reach", chain: "handF", target: cab(150, 1.0), duration: 0.4 });
A({ at: S[1] + 0.4, actor: "eu", action: "reach", chain: "handB", target: cab(-90, 0.85), duration: 0.4 });
A({ at: S[3], actor: "eu", action: "pose", control: "emotion", value: "surprised", duration: 0.2 });
A({ at: S[4], actor: "eu", action: "pose", control: "emotion", value: "happy", duration: 0.2 });
A({ at: S[4] + 0.2, actor: "eu", action: "reach", chain: "handF", target: cab(160, 1.55), duration: 0.35 });
A({ at: S[5], actor: "eu", action: "pose", control: "emotion", value: "excited", duration: 0.2 });
A({ at: S[6] + 0.9, actor: "eu", action: "pose", control: "emotion", value: "angry", duration: 0.2 });
A({ at: S[6] + 0.9, actor: "eu", action: "reach", chain: "handF", target: cab(55, 1.62), duration: 0.25 });
A({ at: S[6] + 0.9, actor: "eu", action: "reach", chain: "handB", target: cab(-25, 1.62), duration: 0.25 });
const ator = atorKit("eu", personagemPadrao(LOOK), script, { x: PX, y: Y0, scale: (1.75 * M) / 600, dur: DUR + 1 });

// ---- peças
function paSvg(t: number) {
  if (t < T_JORRO) {
    const [a, b] = [cabo(t, 0), cabo(t, 1)], p = pa(t), r = ((180 - p.ang) * 1);
    return `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="#2a1a10" stroke-width="22" stroke-linecap="round"/>
      <line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="#a8743e" stroke-width="13" stroke-linecap="round"/>
      <g transform="translate(${f(a[0])} ${f(a[1])}) rotate(${f(-r - 90)})"><path d="M-34 -10 Q-38 48 0 70 Q38 48 34 -10 Z" fill="#9aa3ad" stroke="#2a2a30" stroke-width="7"/>
      <path d="M-20 0 Q-22 40 0 55" stroke="#dfe5ea" stroke-width="6" fill="none"/></g>`;
  }
  // caída no chão depois do susto
  const u = ease((t - T_JORRO) / 0.4), rot = lerp(-50, -4, u), x = lerp(470, 420, u), y = lerp(1330, Y0 - 12, u);
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"><rect x="-210" y="-8" width="400" height="16" rx="8" fill="#a8743e" stroke="#2a1a10" stroke-width="6"/>
    <path d="M190 -30 Q260 -34 270 0 Q260 34 190 30 Z" fill="#9aa3ad" stroke="#2a2a30" stroke-width="7"/></g>`;
}
function buraco(t: number) {
  const r = t < T_JORRO ? 40 + 30 * clamp(t / T_JORRO) : 75;
  const monte = `<path d="M${BURACO - 230} ${Y0 + 6} q60 -${20 + 50 * clamp(t / T_JORRO + 0.3)} 130 -4 q30 8 20 4 Z" fill="#7a5236" stroke="#3a2418" stroke-width="6"/>`;
  return `${monte}<ellipse cx="${BURACO}" cy="${Y0 + 6}" rx="${r * 1.6}" ry="${r * 0.42}" fill="#3a2418" stroke="#24160e" stroke-width="6"/>`;
}
/** jorro de petróleo: coluna que sobe com mola, goteja e acaba virando poça */
export function jorro(t: number) {
  const s = t - T_JORRO;
  if (s < 0) return "";
  const fim = clamp((t - (S[2] - 0.3)) / 0.8); // fecha o poço antes da cena 3
  const altura = 1150 * (1 - Math.exp(-s / 0.18)) * (1 - ease(fim)) * (1 + 0.04 * Math.sin(s * 23));
  const poca = Math.min(1, s / 2.5);
  const pocaSvg = `<ellipse cx="${BURACO + 30}" cy="${Y0 + 12}" rx="${80 + 300 * poca}" ry="${18 + 55 * poca}" fill="#141018"/><ellipse cx="${BURACO - 10}" cy="${Y0 + 2}" rx="${40 + 140 * poca}" ry="${6 + 16 * poca}" fill="#3a3346" opacity="0.7"/>`;
  if (altura < 5) return pocaSvg;
  const top = Y0 - altura, w = 34 + 8 * Math.sin(s * 17);
  const col = `<path d="M${BURACO - w} ${Y0} C${BURACO - w * 0.6} ${Y0 - altura * 0.5} ${BURACO - 26 + 10 * Math.sin(s * 9)} ${top + 40} ${BURACO} ${top}
    C${BURACO + 26 + 10 * Math.sin(s * 11)} ${top + 40} ${BURACO + w * 0.6} ${Y0 - altura * 0.5} ${BURACO + w} ${Y0} Z" fill="#141018" stroke="#05040a" stroke-width="6"/>
    <path d="M${BURACO - 8} ${Y0 - 20} Q${BURACO - 14} ${Y0 - altura * 0.5} ${BURACO - 4} ${top + 50}" stroke="#5a5070" stroke-width="7" fill="none" opacity="0.7"/>`;
  const gotas = Array.from({ length: 14 }, (_, i) => {
    const ph = ((s * 0.9 + i * 0.137) % 1), lado = i % 2 ? 1 : -1, vx = (90 + (i * 53) % 160) * lado;
    const x = BURACO + vx * ph * 2.2, y = top + 30 + 1400 * ph * ph - 260 * ph;
    if (y > Y0) return "";
    return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${12 + (i % 3) * 6}" ry="${16 + (i % 3) * 7}" fill="#141018"/>`;
  }).join("");
  const chapeu = [[-60, 20, 46], [0, -10, 58], [55, 15, 44], [-25, 40, 36], [35, 45, 34]].map(([dx, dy, r], i) => `<circle cx="${f(BURACO + dx + 8 * Math.sin(s * 7 + i))}" cy="${f(top + dy + 6 * Math.cos(s * 9 + i))}" r="${r}" fill="#141018"/>`).join("");
  return pocaSvg + col + chapeu + gotas;
}
/** corte do subsolo (aparece abaixo da frente do gramado, y > 2250) */
export function subsolo(t: number, brilho: number) {
  const X0 = -2200, X1 = 3200, y = 2240;
  const faixa = (y0: number, y1: number, c: string, extra = "") => `<rect x="${X0}" y="${y0}" width="${X1 - X0}" height="${y1 - y0}" fill="${c}"/>${extra}`;
  const pedras = Array.from({ length: 60 }, (_, i) => `<ellipse cx="${X0 + ((i * 397) % (X1 - X0))}" cy="${2700 + ((i * 131) % 380)}" rx="${18 + (i % 4) * 9}" ry="${12 + (i % 3) * 6}" fill="#6f6c69" opacity="0.8"/>`).join("");
  const reserv = `<path d="M-300 3350 C-100 3190 400 3170 800 3210 C1200 3240 1500 3290 1600 3380 C1400 3500 900 3520 400 3500 C0 3490 -350 3460 -300 3350 Z" fill="#141018" stroke="#05040a" stroke-width="10"/>
    <path d="M-150 3310 C200 3240 600 3235 1000 3260" stroke="#4a4060" stroke-width="12" fill="none" opacity="${0.5 + 0.5 * brilho}"/>`;
  const poco = t >= T_JORRO ? `<rect x="${BURACO - 14}" y="${y}" width="28" height="${3240 - y}" fill="#2a2430" opacity="0.85"/>` : "";
  return `<g>${faixa(y, 2420, "#6b4630")}${faixa(2420, 2680, "#a8744a")}${faixa(2680, 3100, "#8d8a86", pedras)}${faixa(3100, 3700, "#5d5450")}${faixa(3700, 4400, "#4a4240")}
    <path d="M${X0} ${y} H${X1}" stroke="#3a2418" stroke-width="10"/>${reserv}${poco}</g>`;
}
/** sonda de perfuração (treliça) que sobe do chão */
export function torre(t: number) {
  const u = clamp((t - (pal(3, "torre") - 0.6)) / 0.9);
  if (u <= 0 || t > S[6]) return "";
  const s = 1 - Math.pow(1 - u, 3) * Math.cos(u * 4), x = 980, h = 1250, b = 190;
  const lin: string[] = [];
  for (let i = 0; i < 10; i++) {
    const y1 = Y0 - (h * i) / 10, y2 = Y0 - (h * (i + 1)) / 10, w1 = b * (1 - (0.82 * i) / 10), w2 = b * (1 - (0.82 * (i + 1)) / 10);
    lin.push(`M${x - w1} ${y1} L${x + w2} ${y2} M${x + w1} ${y1} L${x - w2} ${y2} M${x - w2} ${y2} H${x + w2}`);
  }
  const top = Y0 - h;
  return `<g transform="translate(0 ${f(Y0 * (1 - s))}) scale(1 ${f(s)})">
    <path d="M${x - b} ${Y0} L${x - b * 0.18} ${top} M${x + b} ${Y0} L${x + b * 0.18} ${top}" stroke="#2a2a30" stroke-width="26"/>
    <path d="M${x - b} ${Y0} L${x - b * 0.18} ${top} M${x + b} ${Y0} L${x + b * 0.18} ${top}" stroke="#e0a030" stroke-width="15"/>
    <path d="${lin.join(" ")}" stroke="#c08020" stroke-width="9" fill="none"/>
    <rect x="${x - 70}" y="${top - 70}" width="140" height="70" rx="8" fill="#d04a32" stroke="#2a2a30" stroke-width="7"/>
    <rect x="${x - 260}" y="${Y0 - 70}" width="520" height="70" rx="10" fill="#5a5f6a" stroke="#2a2a30" stroke-width="7"/>
    <line x1="${x}" y1="${top}" x2="${x}" y2="${Y0 - 70}" stroke="#2a2a30" stroke-width="6"/></g>`;
}
/** cavalo-de-pau (bomba de petróleo) balançando */
export function bomba(t: number) {
  if (t < S[6]) return "";
  const x = 940, ang = 14 * Math.sin((t - S[6]) * 2 * Math.PI * 0.75), px = x, py = Y0 - 520;
  return `<g><path d="M${x - 120} ${Y0} L${px} ${py} L${x + 120} ${Y0}" stroke="#2a2a30" stroke-width="30" fill="none"/>
    <path d="M${x - 120} ${Y0} L${px} ${py} L${x + 120} ${Y0}" stroke="#3a7ad0" stroke-width="18" fill="none"/>
    <rect x="${x - 380}" y="${Y0 - 40}" width="760" height="40" rx="8" fill="#5a5f6a" stroke="#2a2a30" stroke-width="7"/>
    <g transform="rotate(${f(ang)} ${px} ${py})"><rect x="${px - 420}" y="${py - 28}" width="700" height="56" rx="14" fill="#3a7ad0" stroke="#2a2a30" stroke-width="8"/>
      <path d="M${px + 270} ${py - 60} Q${px + 390} ${py} ${px + 270} ${py + 110} Z" fill="#e0a030" stroke="#2a2a30" stroke-width="8"/>
      <circle cx="${px}" cy="${py}" r="22" fill="#e0a030" stroke="#2a2a30" stroke-width="7"/></g>
    <line x1="${px + 330}" y1="${f(py + 110 - 6 * ang)}" x2="${px + 330}" y2="${Y0 - 40}" stroke="#2a2a30" stroke-width="10"/>
    <rect x="${px - 470}" y="${f(py + 30 + 5 * ang)}" width="120" height="${f(Y0 - 40 - (py + 30 + 5 * ang))}" fill="none"/>
    <circle cx="${px - 380}" cy="${Y0 - 160}" r="${90}" fill="#d04a32" stroke="#2a2a30" stroke-width="8"/>
    <line x1="${px - 380}" y1="${Y0 - 160}" x2="${f(px - 380)}" y2="${f(py + 28 + 6 * ang)}" stroke="#2a2a30" stroke-width="12"/></g>`;
}

/** mundo inteiro em coordenadas do mundo */
export function mundo(t: number, brilhoReserv = 0): string {
  return `${CAMADAS}${subsolo(t, brilhoReserv)}${torre(t)}${bomba(t)}${buraco(t)}${jorro(t)}${paSvg(t)}${ator.svg(t)}${FRENTE}`;
}
