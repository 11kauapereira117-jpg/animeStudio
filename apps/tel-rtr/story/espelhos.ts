/**
 * Episódio "Os espelhos mostram o amanhã" (Universo Tel) — roteiro animado em 12 cenas.
 *
 * Os cortes e as ações seguem a narração de referência (story/espelhos.narration.json: frases e
 * palavras com tempo, tiradas do áudio enviado). O vídeo sai SEM narração, música ou legendas; os
 * tempos ficam no pacote de sincronização. Se a narração mudar, basta trocar o JSON de tempos: as
 * cenas e os planos se reposicionam nas novas frases, e os movimentos dos personagens mantêm a
 * velocidade própria (os clipes não são esticados).
 *
 * Tudo é escrito em tempo do VÍDEO e convertido para o tempo de cada cena no fim (`scene()`).
 */
import type { ActionDef } from "@anime-studio/core";
import { EXPR, expr } from "../engine/acting";
import type { MirrorSpec } from "../engine/mirrors";
import type { SceneFx } from "../engine/post";
import type { SceneStory, Timings, ActorDef } from "../engine/production";
import type { CameraPose, ShotDef } from "../engine/shots";
import { FLOOR, type Glass, MIRRORS, QUARTO_DOOR, bairroManha, praca, quartoDoorLeaf, quartoTel, ruaVitrines } from "../engine/sets_espelhos";
import narration from "./espelhos.narration.json";

export const TIMINGS = narration as unknown as Timings;
const L = TIMINGS.lines;

// ------------------------------------------------------------------------------------------------
// tempos da narração
// ------------------------------------------------------------------------------------------------
const clean = (s: string) => s.toLowerCase().replace(/[.,;:!?…"]/g, "");
/** Início da palavra `word` (n-ésima ocorrência) da frase `i`. */
function w(i: number, word: string, nth = 1): number {
  let k = 0;
  for (const x of L[i].words) if (clean(x.w) === clean(word) && ++k === nth) return x.start;
  throw new Error(`palavra "${word}" não está na frase ${i}: ${L[i].text}`);
}
const S = (i: number) => L[i].start;
const E = (i: number) => L[i].end;
const mid = (a: number, b: number) => +((a + b) / 2).toFixed(3);
const r3 = (x: number) => +x.toFixed(3);

// fronteiras das cenas: no meio das pausas entre frases
export const T = {
  s2: mid(E(0), S(1)),
  s3: mid(E(2), S(3)),
  s4: mid(E(3), S(4)),
  s5: mid(E(6), S(7)),
  s6: mid(E(8), S(9)),
  s7: mid(E(10), S(11)),
  s8: mid(E(12), S(13)),
  s9: mid(E(14), S(15)),
  s10: mid(E(16), S(17)),
  s11: mid(E(18), S(19)),
  s12: mid(E(20), S(21)),
  black: r3(E(23) + 0.45),
  end: r3(E(23) + 2.05),
};
export const DURATION = T.end;

// ------------------------------------------------------------------------------------------------
// atalhos de atuação (tempo do vídeo)
// ------------------------------------------------------------------------------------------------
type A = ActionDef;
const act = (o: Record<string, unknown>) => ({ ...o, at: r3(o.at as number) }) as unknown as A;
const ex = (actor: string, at: number, e: keyof typeof EXPR, d = 0.22) => expr(actor, r3(at), e, d);
const gest = (actor: string, at: number, clip: string, duration: number, extra: Record<string, unknown> = {}) =>
  act({ at, actor, action: "play", clip, duration, layer: 1, fadeIn: 0.12, fadeOut: 0.3, ...extra });
const play = (actor: string, at: number, clip: string, extra: Record<string, unknown> = {}) => act({ at, actor, action: "play", clip, ...extra });
const walk = (actor: string, at: number, x: number, duration: number, clip = "telWalk") => act({ at, actor, action: "walkTo", x, duration, clip });
const face = (actor: string, at: number, direction: "left" | "right") => act({ at, actor, action: "face", direction });
const view = (actor: string, at: number, value: string, duration = 0.3) => act({ at, actor, action: "pose", control: "view", value, duration });
const look = (actor: string, at: number, target: string | [number, number] | null) => act({ at, actor, action: "lookAt", target });
const say = (actor: string, at: number, text: string, duration: number) => act({ at, actor, action: "say", text, duration });
const fx = (at: number, o: Record<string, unknown>) => act({ at, action: "fx", ...o });
const setc = (actor: string, at: number, channel: string, value: number, duration = 0) => act({ at, actor, action: "set", channel, value, duration });
const shake = (at: number, duration: number, amount: number) => act({ at, action: "shake", duration, amount, frequency: 14 });
/** Folhas voando pela praça (vento). */
const leaves = (at: number, duration: number) =>
  act({ at, action: "particles", preset: "leaves", emitter: "area", x: 500, y: -300, width: 3600, height: 400, rate: 7, prewarm: true, duration, wind: 140, layer: "over" });
const blackScreen = (from: number) => (t: number) => (t >= from ? `<rect x="-20" y="-20" width="1120" height="1960" fill="#000"/>` : "");
/** A mesma atuação no ator e no seu reflexo (o reflexo copia o corpo). */
const both = (a: string, b: string, list: A[]) => [...list, ...list.filter((x) => (x as { actor?: string }).actor === a).map((x) => ({ ...x, actor: b }) as A)];

/** Pose de câmera que enquadra um vidro (com margem). */
function glassPose(g: Glass, margin = 0.14, dy = 0, zk = 1): CameraPose {
  const zoom = Math.min(1080 / (g.w * (1 + 2 * margin)), 1920 / (g.h * (1 + 2 * margin))) * zk;
  return { x: g.x + g.w / 2, y: g.y + g.h / 2 + dy, zoom };
}

// ------------------------------------------------------------------------------------------------
// desenhos dentro dos espelhos (coordenadas de cena; t = tempo do vídeo)
// ------------------------------------------------------------------------------------------------
const INK = "#2b2330";
const f1 = (n: number) => n.toFixed(1);
const hsh = (i: number, k: number) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** O quarto refletido: parede listrada, pedaço da janela iluminada, o canto da cama. */
const roomInMirror = (g: Glass) => `<rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" fill="#86bccb"/>
  ${Array.from({ length: 6 }, (_, i) => `<path d="M${g.x + 20 + i * 48} ${g.y} V${g.y + g.h * 0.72}" stroke="#93c6d4" stroke-width="16"/>`).join("")}
  <rect x="${g.x + g.w - 90}" y="${g.y + 90}" width="120" height="200" fill="#fff0d2" stroke="${INK}" stroke-width="3"/>
  <rect x="${g.x}" y="${g.y + g.h * 0.72}" width="${g.w}" height="${g.h * 0.28}" fill="#b08458"/>
  <path d="M${g.x} ${g.y + g.h * 0.72} H${g.x + g.w}" stroke="${INK}" stroke-width="3"/>
  <rect x="${g.x - 20}" y="${g.y + g.h * 0.6}" width="110" height="${g.h * 0.12}" fill="#3c6fb5" stroke="${INK}" stroke-width="3"/>`;
/** A praça refletida ao entardecer. */
const plazaInMirror = (g: Glass, dark = 0) => `<defs><linearGradient id="telMirSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a66"/><stop offset="0.7" stop-color="#c86a6a"/><stop offset="1" stop-color="#f0a870"/></linearGradient></defs>
  <rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" fill="url(#telMirSky)"/>
  ${Array.from({ length: 7 }, (_, i) => `<rect x="${g.x + i * 95}" y="${g.y + g.h * 0.42 + hsh(i, 3) * 120}" width="86" height="${g.h}" fill="#5a4a6a"/>`).join("")}
  <rect x="${g.x}" y="${g.y + g.h * 0.83}" width="${g.w}" height="${g.h * 0.17}" fill="#8a7a8a"/>
  ${dark > 0 ? `<rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" fill="#120a1e" opacity="${dark.toFixed(2)}"/>` : ""}`;
/** A rua refletida. */
const streetInMirror = (g: Glass) => `<rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" fill="#cfe6f4"/>
  ${Array.from({ length: 4 }, (_, i) => `<rect x="${g.x + i * 90 - 10}" y="${g.y + g.h * 0.25 + hsh(i, 5) * 60}" width="80" height="${g.h}" fill="${["#f4c6d6", "#f6d9a6", "#c9d8f0", "#d8eee4"][i]}" stroke="${INK}" stroke-width="2"/>`).join("")}
  <rect x="${g.x}" y="${g.y + g.h * 0.8}" width="${g.w}" height="${g.h * 0.2}" fill="#d8cab8"/>`;
/** Nuvem de chuva (o futuro do Seu Bento). */
function rainCloud(cx: number, cy: number, t: number, s = 1): string {
  const drops = Array.from({ length: 14 }, (_, i) => {
    const ph = (t * 2.2 + hsh(i, 7)) % 1;
    const x = cx - 50 * s + hsh(i, 8) * 100 * s;
    const y = cy + 20 * s + ph * 170 * s;
    return `<path d="M${f1(x)} ${f1(y)} l-4 ${f1(16 * s)}" stroke="#4f86d0" stroke-width="${f1(3 * s)}" stroke-linecap="round"/>`;
  }).join("");
  return `${drops}<g fill="#8a90a8" stroke="${INK}" stroke-width="2.5"><ellipse cx="${cx}" cy="${cy}" rx="${55 * s}" ry="${22 * s}"/><ellipse cx="${cx - 25 * s}" cy="${cy - 14 * s}" rx="${26 * s}" ry="${20 * s}"/><ellipse cx="${cx + 18 * s}" cy="${cy - 18 * s}" rx="${30 * s}" ry="${24 * s}"/></g>`;
}
/** Chuva de moedas e notas (o futuro da Dona Cida). */
function moneyRain(g: Glass, t: number, t0: number): string {
  if (t < t0) return "";
  return Array.from({ length: 16 }, (_, i) => {
    const ph = ((t - t0) * (0.7 + 0.5 * hsh(i, 9)) + hsh(i, 10)) % 1;
    const x = g.x + 10 + hsh(i, 11) * (g.w - 20) + Math.sin((t - t0) * 4 + i) * 10;
    const y = g.y - 30 + ph * (g.h + 60);
    const rot = (t - t0) * 200 * (hsh(i, 12) - 0.5) + i * 40;
    return i % 3
      ? `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})"><ellipse rx="13" ry="13" fill="#f2c94c" stroke="${INK}" stroke-width="2"/><text y="5" text-anchor="middle" font-family="DejaVu Sans" font-weight="800" font-size="14" fill="${INK}">$</text></g>`
      : `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})"><rect x="-22" y="-11" width="44" height="22" fill="#7ac47a" stroke="${INK}" stroke-width="2"/><circle r="6" fill="#4f9a5a"/></g>`;
  }).join("");
}
const banana = (x: number, y: number, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0 q 30 -26 60 0 q -30 -12 -60 0 Z" fill="#f2d33a" stroke="${INK}" stroke-width="3"/><path d="M-30 0 l-14 8 M30 0 l14 9 M0 -6 l-4 12" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>`;
const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const ramp = (t: number, a: number, b: number) => ease((t - a) / (b - a));
/** Reflexo tremendo até sumir (interferência): 1 → 0 entre a e b. */
const flickerOut = (a: number, b: number) => (t: number) => (t < a ? 1 : t > b ? 0 : (1 - (t - a) / (b - a)) * (0.55 + 0.45 * Math.sign(Math.sin(t * 61) + 0.3)));
const flickerIn = (a: number, b: number) => (t: number) => (t < a ? 0 : t > b ? 1 : ((t - a) / (b - a)) * (0.55 + 0.45 * Math.sign(Math.sin(t * 57) + 0.2)));

// ------------------------------------------------------------------------------------------------
// montagem de uma cena: tudo em tempo do vídeo → tempo da cena
// ------------------------------------------------------------------------------------------------
interface SceneSpec {
  id: string;
  set: SceneStory["set"];
  start: number;
  end: number;
  actors: ActorDef[];
  acting: A[];
  shots: ShotDef[];
  mirrors?: MirrorSpec[];
  under?: (t: number) => string;
  over?: (t: number) => string;
  screen?: (t: number) => string;
}

export interface Episode {
  stories: SceneStory[];
  fx: Record<string, SceneFx>;
  reflections: string[];
  /** Atores desenhados mais longe (escala menor: dentro de casa). */
  far: string[];
  /** Instantes das rachaduras na rua (sincronia dos efeitos sonoros). */
  crackTimes?: { mirror: string; at: number }[];
  /** Folha de efeitos sonoros (tempo do vídeo), sintetizada por engine/som_espelhos.py. */
  sfx: SoundCue[];
}

export interface SoundCue {
  at: number;
  type: string;
  dur?: number;
  gain?: number;
  [k: string]: unknown;
}
const cue = (ep: Episode, list: SoundCue[]) => ep.sfx.push(...list.map((c) => ({ ...c, at: r3(c.at), ...(c.dur !== undefined ? { dur: r3(c.dur) } : {}) })));

function scene(s: SceneSpec, out: Episode): void {
  const loc = (t: number) => r3(t - s.start);
  const g = (fn?: (t: number) => unknown) => (fn ? (t: number) => fn(t + s.start) : undefined);
  out.stories.push({
    id: s.id,
    set: s.set,
    start: s.start,
    end: s.end,
    actors: s.actors,
    acting: s.acting.map((a) => ({ ...a, at: Math.max(0, loc((a as { at: number }).at)) }) as A),
    shots: s.shots.map((sh) => ({ ...sh, at: Math.max(0, loc(sh.at)) })),
  });
  const mirrors = (s.mirrors ?? []).map((m) => ({
    ...m,
    ...(m.cracks ? { cracks: m.cracks.map((c) => ({ ...c, at: loc(c.at) })) } : {}),
    ...(m.shatter !== undefined ? { shatter: loc(m.shatter) } : {}),
    ...(m.glow ? { glow: m.glow.map(([a, b]) => [loc(a), loc(b)] as [number, number]) } : {}),
    ...(m.content ? { content: g(m.content) as (t: number) => string } : {}),
    ...(m.overlay ? { overlay: g(m.overlay) as (t: number) => string } : {}),
    ...(m.reflectOpacity ? { reflectOpacity: g(m.reflectOpacity) as (t: number) => number } : {}),
    ...(m.opacity ? { opacity: Object.fromEntries(Object.entries(m.opacity).map(([k, fn]) => [k, g(fn) as (t: number) => number])) } : {}),
  }));
  for (const m of mirrors) for (const r of m.reflect ?? []) if (!out.reflections.includes(r)) out.reflections.push(r);
  out.fx[s.id] = {
    mirrors,
    ...(s.under ? { under: g(s.under) as (t: number) => string } : {}),
    ...(s.over ? { over: g(s.over) as (t: number) => string } : {}),
    ...(s.screen ? { screen: g(s.screen) as (t: number) => string } : {}),
  };
}

// ================================================================================================
export function espelhosEpisode(): Episode {
  const ep: Episode = { stories: [], fx: {}, reflections: [], far: [], sfx: [] };
  const M = MIRRORS;

  // ---------------------------------------------------------------- 1. GANCHO (0 → s2)
  {
    const t1b = r3(w(0, "todos") - 0.1);
    const t1c = r3(w(0, "o") - 0.05);
    const t1d = r3(w(0, "dia") - 0.25);
    const bx = 1880, by = 1318; // o Seu Bento dentro de casa, mais longe (escala menor), atrás da fachada
    scene({
      id: "e1", set: bairroManha, start: 0, end: T.s2,
      actors: [
        { id: "rui", x: -520 }, { id: "nina", x: 760 }, { id: "bia", x: 1180, face: "left" },
        { id: "bentoM", character: "bento", x: 2068, y: 1352, scale: 1.3 * 0.56, face: "left" },
        { id: "bento", x: bx, y: by, scale: 1.3 * 0.64, face: "right" },
      ],
      acting: [
        walk("rui", 0.1, 420, 3.2), walk("nina", 0.2, 1240, 2.6, "telStrut"), walk("bia", 0.3, 640, 3.0),
        view("bento", 0, "q112", 0), view("bentoM", 0, "half", 0),
        // o reflexo mostra o amanhã: o Bento ensopado debaixo de uma nuvem de chuva
        ...ex("bentoM", 0, "tristeza", 0), gest("bentoM", 0.2, "telSad", 5, { fadeIn: 0.01 }),
        // ele vê, se assusta e vira para a janela
        ...ex("bento", t1c + 0.3, "surpresa", 0.2), gest("bento", t1c + 0.35, "telStartle", 1.2),
        view("bento", t1d - 0.15, "half", 0.3), look("bento", t1d - 0.1, [1900, 1200]),
        ...ex("bento", t1d, "choque", 0.18), gest("bento", t1d + 0.02, "telFlinch", 1.3, { fadeIn: 0.22, fadeOut: 0.2 }),
        fx(t1d + 0.08, { actor: "bento", type: "surprise" }),
      ],
      shots: [
        { at: 0, kind: "detalhe", pose: { x: 900, y: 620, zoom: 0.62 }, to: { x: 1000, y: 820, zoom: 0.66 }, label: "geral — a cidade colorida de manhã" },
        { at: t1b, kind: "detalhe", pose: { x: 1700, y: 1050, zoom: 0.8 }, to: { x: 1955, y: 1090, zoom: 1.75 }, label: "aproximação — a janela da casa do Seu Bento" },
        { at: t1c, kind: "detalhe", pose: glassPose(M.bento, 0.22, 0, 1), label: "detalhe — o espelho mostra o amanhã: o Bento debaixo da chuva" },
        { at: t1d, kind: "close", on: ["bento"], offsetX: 20, zoomK: 0.9, label: "close — o rosto surpreso do Seu Bento" },
      ],
      mirrors: [{
        id: "bento", ...M.bento, reflect: ["bentoM"], glow: [[t1c - 0.1, t1d]], glowColor: "#9ad8ff",
        content: (t) => `<rect x="${M.bento.x}" y="${M.bento.y}" width="${M.bento.w}" height="${M.bento.h}" fill="#9aa8bc"/>`,
      }],
    }, ep);
    cue(ep, [
      { at: 0, type: "cidade", dur: T.s4, gain: 0.55 }, { at: 0, type: "passaros", dur: T.s4 - 0.5, gain: 0.5 },
      { at: 0.2, type: "passos", dur: 3.0, rate: 1.9, gain: 0.25 },
      { at: t1c - 0.1, type: "brilho", dur: 1.6, gain: 0.55 }, { at: t1c + 0.1, type: "chuvinha", dur: t1d - t1c + 0.6, gain: 0.35 },
      { at: t1d, type: "susto", gain: 0.55 },
    ]);
    // a nuvem de chuva fica por cima do reflexo (desenhada dentro do espelho)
    ep.fx.e1.mirrors![0].overlay = (tt) => rainCloud(2052, 958, tt, 0.72);
    ep.far.push("bento");
  }
  // ---------------------------------------------------------------- 2. EXEMPLOS (s2 → s3)
  {
    const t2b = r3(w(1, "o") - 0.08);
    const t2c = r3(w(1, "avisava") + 0.05);
    const t2d = r3(S(2) - 0.12);
    const B = M.barbearia, C = M.modas;
    // no espelho da barbearia o Rui do futuro anda, pisa na casca e cai
    const ruiFall = t2b + 0.35;
    scene({
      id: "e2", set: () => ruaVitrines("dia"), start: T.s2, end: T.s3,
      actors: [
        { id: "ruiM", character: "rui", x: B.x + 40, y: B.y + B.h - 22, scale: 1.3 * 0.6 },
        { id: "rui", x: -700, face: "left" },
        { id: "cidaM", character: "cida", x: C.x + C.w / 2 + 6, y: C.y + C.h - 18, scale: 1.3 * 0.78, face: "right" },
        { id: "cida", x: 960, face: "left" },
      ],
      acting: [
        view("rui", T.s2, "q112", 0), view("ruiM", T.s2, "half", 0), ...ex("rui", T.s2, "convencido", 0),
        gest("rui", T.s2 + 0.2, "telScratch", 0.9, { fadeOut: 0.25 }),
        // o reflexo: andando todo confiante → casca → escorrega → cai
        ...ex("ruiM", T.s2, "convencido", 0), walk("ruiM", T.s2 + 0.05, B.x + 175, ruiFall - T.s2 - 0.05, "telStrut"),
        ...ex("ruiM", ruiFall, "careta", 0.1), play("ruiM", ruiFall, "teeter", { layer: 2, fadeIn: 0.05, fadeOut: 0.1, duration: 0.45 }),
        act({ at: ruiFall + 0.3, actor: "ruiM", action: "fall", side: "back", duration: 0.45 }),
        // o Rui de verdade vê e faz careta (close)
        view("rui", t2c - 0.12, "half", 0.25), ...ex("rui", t2c, "careta", 0.15), gest("rui", t2c, "telStartle", 0.9),
        fx(t2c + 0.05, { actor: "rui", type: "sweat" }),
        // Dona Cida: o espelho mostra dinheiro chovendo; ela fica de olhos brilhando e pula
        view("cida", T.s2, "q112", 0), view("cidaM", T.s2, "half", 0), ...ex("cidaM", T.s2, "rica", 0), gest("cidaM", t2d + 0.1, "telJoy", 2.0, { fadeOut: 0.1 }),
        ...ex("cida", t2d + 0.35, "surpresa", 0.2), view("cida", w(2, "também") - 0.25, "half", 0.3),
        ...ex("cida", w(2, "também") - 0.15, "rica", 0.2), gest("cida", w(2, "também") - 0.1, "telJoy", 1.4, { fadeOut: 0.1 }),
        fx(w(2, "também"), { actor: "cida", type: "stars" }),
      ],
      shots: [
        { at: T.s2, kind: "medio", on: ["rui"], offsetX: -190, label: "médio — o Rui no espelho da barbearia" },
        { at: t2b, kind: "detalhe", pose: glassPose(B, 0.08), label: "detalhe — no espelho, o Rui escorrega numa casca e cai" },
        { at: t2c, kind: "close", on: ["rui"], label: "close — o Rui faz careta (vai cair amanhã)" },
        { at: t2d, kind: "medio", on: ["cida"], offsetX: -150, label: "médio — Dona Cida: o espelho mostra dinheiro chovendo" },
      ],
      mirrors: [
        {
          id: "barbearia", ...B, reflect: ["ruiM"], glow: [[t2b - 0.1, t2c]], glowColor: "#ffe08a",
          content: () => streetInMirror(B) + banana(B.x + 185, B.y + B.h - 30, 0.8),
        },
        {
          id: "modas", ...C, reflect: ["cidaM"], glow: [[t2d, T.s3]], glowColor: "#ffe08a",
          content: () => streetInMirror(C), overlay: (t) => moneyRain(C, t, t2d),
        },
      ],
    }, ep);
    cue(ep, [
      { at: t2b - 0.08, type: "brilho", dur: 1.4, gain: 0.45 }, { at: ruiFall, type: "escorregao", gain: 0.7 }, { at: ruiFall + 0.62, type: "baque", gain: 0.6 },
      { at: t2c + 0.02, type: "susto", gain: 0.35 },
      { at: t2d, type: "brilho", dur: 1.4, gain: 0.45 }, { at: t2d + 0.12, type: "moedas", dur: T.s3 - t2d - 0.1, gain: 0.6 },
      { at: T.s2, type: "murmurio", dur: T.s4 - T.s2, gain: 0.35 },
    ]);
  }

  // ---------------------------------------------------------------- 3. A REGRA PROIBIDA (s3 → s4)
  {
    const t3b = r3(w(3, "ninguém") - 0.15);
    const L1 = M.loja1, L2 = M.loja2, L3 = M.loja3;
    const ruiStart = 1210, peel = 1560, post = 1900;
    const hop = t3b + 0.55; // pula a casca (o espelho acende vermelho: tentou mudar o futuro!)
    const bonk = r3(w(3, "próprio") - 0.1);
    scene({
      id: "e3", set: () => ruaVitrines("dia"), start: T.s3, end: T.s4,
      actors: [
        { id: "ninaM", character: "nina", x: L1.x + L1.w * 0.62, y: L1.y + L1.h + 30, scale: 1.3 * 0.75 },
        { id: "otavioM", character: "otavio", x: L2.x + L2.w * 0.6, y: L2.y + L2.h + 220, scale: 1.3 * 0.62 },
        { id: "biaM", character: "bia", x: L3.x + L3.w * 0.62, y: L3.y + L3.h + 120, scale: 1.3 * 0.66 },
        { id: "nina", x: L1.x - 10 },
        { id: "otavio", x: L2.x - 60 },
        { id: "bia", x: L3.x - 10 },
        { id: "rui", x: ruiStart - 400 },
      ],
      acting: [
        ...["nina", "otavio", "bia"].flatMap((a) => [view(a, T.s3, "q158", 0), face(a, T.s3, "right"), view(`${a}M`, T.s3, "q24", 0), face(`${a}M`, T.s3, "left")]),
        ...ex("ninaM", T.s3, "alegria", 0), gest("ninaM", T.s3 + 0.3, "telJoy", 3),
        ...ex("otavioM", T.s3, "tristeza", 0), gest("otavioM", T.s3 + 0.2, "telSad", 3),
        ...ex("biaM", T.s3, "vergonha", 0), gest("biaM", T.s3 + 0.2, "telShy", 3),
        gest("nina", T.s3 + 0.5, "telJoy", 1.2), gest("otavio", T.s3 + 0.4, "telScratch", 1.4), gest("bia", T.s3 + 0.6, "telHandMouth", 1.2),
        // o Rui viu o futuro e tenta escapar: desvia da casca... e bate no poste
        face("rui", T.s3, "right"), walk("rui", T.s3 + 0.1, ruiStart, t3b - T.s3 - 0.1, "telWalk"),
        ...ex("rui", t3b, "desconfianca", 0.2), look("rui", t3b, [peel, 1560]), walk("rui", t3b + 0.1, peel - 120, 0.4),
        play("rui", hop, "jump", { layer: 2, fadeIn: 0.05, fadeOut: 0.1, duration: 0.55 }), walk("rui", hop + 0.05, peel + 130, 0.5, "telWalk"),
        look("rui", hop + 0.6, [peel - 300, 1500]), ...ex("rui", hop + 0.6, "convencido", 0.2),
        walk("rui", hop + 0.65, post - 62, bonk - hop - 0.65, "telStrut"),
        look("rui", bonk - 0.05, null), ...ex("rui", bonk, "careta", 0.08),
        act({ at: bonk + 0.04, actor: "rui", action: "fall", side: "back", duration: 0.5 }),
        fx(bonk + 0.02, { actor: "rui", type: "impact", anchor: "face", scale: 0.8 }), fx(bonk + 0.15, { actor: "rui", type: "stars", anchor: "head" }),
      ],
      shots: [
        { at: T.s3, kind: "detalhe", pose: { x: 1400, y: 1060, zoom: 1.32 }, to: { x: 1420, y: 1050, zoom: 1.37 }, label: "geral — moradores olhando os próprios reflexos" },
        { at: t3b, kind: "inteiro", on: ["rui"], follow: "rui", offsetX: 80, label: "inteiro — o Rui desvia da casca (o espelho acende vermelho)" },
        { at: bonk - 0.3, kind: "detalhe", pose: { x: post - 360, y: 1190, zoom: 1.0 }, to: { x: post - 380, y: 1200, zoom: 1.04 }, label: "geral — …e bate no poste e cai assim mesmo" },
      ],
      mirrors: [
        { id: "loja1", ...L1, reflect: ["ninaM"], content: () => streetInMirror(L1) },
        { id: "loja2", ...L2, reflect: ["otavioM"], content: () => streetInMirror(L2) },
        { id: "loja3", ...L3, reflect: ["biaM"], content: () => streetInMirror(L3), glow: [[hop - 0.1, hop + 0.9]], glowColor: "#ff4a4a" },
      ],
      under: () => banana(peel, 1520, 1.1),
    }, ep);
    cue(ep, [
      { at: hop - 0.1, type: "alerta", gain: 0.6 }, { at: hop + 0.02, type: "pulo", gain: 0.4 },
      { at: bonk + 0.02, type: "pancada", gain: 0.75 }, { at: bonk + 0.5, type: "baque", gain: 0.6 },
      { at: T.s3 + 0.1, type: "passos", dur: bonk - T.s3 - 0.1, rate: 2.0, gain: 0.3 },
    ]);
  }

  // ---------------------------------------------------------------- 4. O QUARTO: O REFLEXO SUMIU (s4 → s5)
  const Q = M.quarto;
  const qGlow = "#9ad8ff";
  {
    const t4b = r3(w(5, "olhou") - 0.12);
    const t4c = r3(w(5, "viu") - 0.1);
    const gone0 = r3(w(5, "impossível")), gone1 = r3(w(5, "impossível") + 0.85);
    const t4d = r3(S(6) - 0.08);
    const t4e = r3(w(6, "desaparecido") + 0.1);
    scene({
      id: "e4", set: quartoTel, start: T.s4, end: T.s5,
      actors: [
        { id: "telM", character: "tel", x: 655, y: 1432, scale: 1.3 * 0.86, face: "left" },
        { id: "tel", x: 250, face: "right" },
      ],
      acting: [
        view("tel", T.s4, "half", 0), view("telM", T.s4, "q64", 0),
        ...both("tel", "telM", [
          ...ex("tel", T.s4, "desconfianca", 0), gest("tel", T.s4 + 0.25, "telCross", 2.6),
          ...ex("tel", w(4, "acreditou") - 0.1, "convencido", 0.25),
        ]),
        // chega mais perto do espelho
        walk("tel", t4b + 0.1, 330, 0.9), walk("telM", t4b + 0.1, 640, 0.9),
        ...both("tel", "telM", [...ex("tel", t4c, "neutro", 0.2)]),
        view("tel", t4c, "q112", 0), ...ex("tel", gone0 + 0.25, "surpresa", 0.15), view("tel", t4d, "half", 0),
        ...ex("tel", t4d, "choque", 0.12), fx(t4d + 0.02, { actor: "tel", type: "focusLines", duration: 0.5, layer: "behind" }),
        fx(t4d + 0.1, { actor: "tel", type: "surprise" }),
        // acena para o espelho vazio
        ...ex("tel", t4e, "confuso", 0.2), gest("tel", t4e + 0.05, "wave", 1.3), fx(t4e + 0.6, { actor: "tel", type: "question" }),
      ],
      shots: [
        { at: T.s4, kind: "detalhe", pose: { x: 470, y: 1010, zoom: 1.5 }, to: { x: 480, y: 1000, zoom: 1.56 }, label: "médio — o Tel, desconfiado, de braços cruzados diante do espelho" },
        { at: t4c, kind: "detalhe", pose: glassPose(Q, 0.12), label: "detalhe — o reflexo treme e desaparece" },
        { at: t4d, kind: "olhos", on: ["tel"], label: "olhos — o Tel arregala os olhos" },
        { at: t4e, kind: "detalhe", pose: { x: 500, y: 1010, zoom: 1.45 }, to: { x: 510, y: 1000, zoom: 1.5 }, label: "médio — ele acena; o espelho continua vazio" },
      ],
      mirrors: [{
        id: "quarto", ...Q, reflect: ["telM"], content: () => roomInMirror(Q),
        opacity: { telM: flickerOut(gone0, gone1) }, glow: [[gone0 - 0.15, gone1 + 0.4]], glowColor: qGlow,
      }],
    }, ep);
    cue(ep, [
      { at: T.s4, type: "quarto", dur: T.s8 - T.s4, gain: 0.5 },
      { at: gone0 - 0.15, type: "sobrenatural", dur: 2.2, gain: 0.7 }, { at: t4d, type: "impacto", gain: 0.7 },
      { at: t4d + 0.1, type: "coracao", dur: 2.4, bpm: 96, gain: 0.6 },
    ]);
  }

  // ---------------------------------------------------------------- 5. ELE CHAMA A MÃE (s5 → s6)
  const D = QUARTO_DOOR;
  const doorAt = (opens: [number, number][]) => (t: number) => {
    let v = 0;
    for (const [a, b] of opens) v = b >= 0 ? (t < a ? v : ramp(t, a, a + 0.45)) : t < a ? v : 1 - ramp(t, a, a + 0.4);
    return quartoDoorLeaf(v);
  };
  {
    const call = r3(w(7, "chamou") - 0.05);
    const t5b = r3(w(7, "Dona") - 0.1);
    const open = r3(t5b + 0.25);
    const t5c = r3(S(8) - 0.15);
    const look5 = r3(w(8, "olhou"));
    const t5d = r3(w(8, "começou") - 0.1);
    scene({
      id: "e5", set: quartoTel, start: T.s5, end: T.s6,
      actors: [
        { id: "telM2", character: "tel", x: 652, y: 1392, scale: 1.3 * 0.76, face: "left" },
        { id: "maeM", character: "mae", x: 566, y: 1438, scale: 1.3 * 0.86, face: "left" },
        { id: "mae", x: D.x + D.w / 2, face: "right" },
        { id: "tel", x: 330, face: "left" },
      ],
      acting: [
        setc("mae", T.s5, "opacity", 0), setc("mae", open + 0.15, "opacity", 1),
        view("tel", T.s5, "half", 0), ...ex("tel", T.s5, "medo", 0),
        walk("tel", T.s5 + 0.1, 200, 0.6), ...ex("tel", call, "susto", 0.15), gest("tel", call, "telCall", 1.0), say("tel", call + 0.05, "Mãe!", 0.45),
        // a mãe entra calma
        ...ex("mae", open, "tranquila", 0), view("mae", open, "half", 0), walk("mae", open + 0.25, 60, 0.9),
        walk("tel", open + 0.1, 330, 0.8), face("tel", open + 0.95, "left"), gest("tel", open + 1.0, "telAsk", 1.2),
        look("mae", open + 0.4, "tel"),
        // corte (tempo passa): ela já está diante do espelho, o Tel ao lado
        setc("mae", t5c, "x", 330), face("mae", t5c, "right"), view("mae", t5c, "q112", 0),
        setc("tel", t5c, "x", 110), face("tel", t5c, "right"), view("tel", t5c, "half", 0), look("tel", t5c, "mae"),
        look("mae", look5 - 0.1, [600, 1000]), ...ex("mae", look5 + 0.2, "surpresa", 0.2),
        // no espelho: o reflexo da mãe, e o Tel parado atrás dela, imóvel
        view("maeM", T.s5, "q64", 0), view("telM2", T.s5, "front", 0), ...ex("telM2", T.s5, "vazio", 0),
        ...ex("maeM", T.s5, "tranquila", 0), ...ex("maeM", look5 + 0.2, "surpresa", 0.2),
        view("mae", t5d - 0.05, "half", 0.25), ...ex("mae", t5d, "choque", 0.12), gest("mae", t5d + 0.05, "telHandMouth", 2.2),
        ...ex("maeM", t5d, "choque", 0.12), gest("maeM", t5d + 0.05, "telHandMouth", 2.2),
      ],
      shots: [
        { at: T.s5, kind: "medio", on: ["tel"], offsetX: -60, label: "médio — o Tel chama a mãe" },
        { at: t5b, kind: "detalhe", pose: { x: 100, y: 1040, zoom: 0.95 }, to: { x: 120, y: 1050, zoom: 1.0 }, label: "geral — a porta abre: Dona Lia entra, tranquila" },
        { at: t5c, kind: "detalhe", pose: { x: 500, y: 1000, zoom: 1.38 }, to: { x: 510, y: 990, zoom: 1.44 }, label: "médio — ela olha no espelho" },
        { at: t5d, kind: "close", on: ["mae"], offsetX: 30, label: "close — o rosto dela muda: a mão na boca" },
      ],
      mirrors: [{
        id: "quarto", ...Q, reflect: ["telM2", "maeM"], content: () => roomInMirror(Q),
        opacity: { telM2: (t) => 0.92, maeM: (t) => (t < t5c ? 0 : 1) }, glow: [[look5, T.s6]], glowColor: "#b8a0ff",
      }],
      under: doorAt([[open, 1]]),
    }, ep);
    cue(ep, [
      { at: T.s5 + 0.1, type: "passos", dur: 0.6, rate: 2.6, gain: 0.35 },
      { at: open - 0.05, type: "portaAbre", gain: 0.6 }, { at: open + 0.25, type: "passos", dur: 0.95, rate: 3.2, gain: 0.45 },
      { at: open + 0.1, type: "passos", dur: 0.8, rate: 2.6, gain: 0.3 },
      { at: look5 + 0.1, type: "sobrenatural", dur: 2.6, gain: 0.6 }, { at: t5d, type: "impacto", gain: 0.65 },
    ]);
  }

  // ---------------------------------------------------------------- 6. O TEL IMÓVEL NO ESPELHO (s6 → s7)
  {
    const t6b = r3(w(9, "atrás") - 0.12);
    const t6c = r3(w(9, "só") - 0.1);
    const t6d = r3(S(10) - 0.1);
    scene({
      id: "e6", set: quartoTel, start: T.s6, end: T.s7,
      actors: [
        { id: "telM2", character: "tel", x: 652, y: 1392, scale: 1.3 * 0.76, face: "left" },
        { id: "maeM", character: "mae", x: 566, y: 1438, scale: 1.3 * 0.86, face: "left" },
        { id: "mae", x: 330, face: "right" },
        { id: "tel", x: 110, face: "right" },
      ],
      acting: [
        view("mae", T.s6, "q112", 0), view("maeM", T.s6, "q64", 0), view("telM2", T.s6, "front", 0), view("tel", T.s6, "half", 0),
        ...ex("telM2", T.s6, "vazio", 0), gest("telM2", T.s6, "telFreeze", 8),
        ...ex("mae", T.s6, "medo", 0), gest("mae", T.s6 + 0.1, "telTremble", 4), ...ex("maeM", T.s6, "medo", 0), gest("maeM", T.s6 + 0.1, "telTremble", 4),
        ...ex("tel", T.s6, "confuso", 0), look("tel", T.s6, "mae"),
        // ela recua, olhando do espelho para o Tel de verdade
        face("mae", t6d, "left"), view("mae", t6d, "half", 0.2), ...ex("mae", t6d, "pavor", 0.2), gest("mae", t6d + 0.1, "telBackAway", 1.6),
        ...ex("tel", t6d + 0.3, "confuso", 0.2), gest("tel", w(10, "perguntou"), "telAsk", 1.6),
        say("tel", w(10, "perguntou") + 0.1, "O que está acontecendo?", 1.5), fx(w(10, "acontecendo"), { actor: "tel", type: "question" }),
      ],
      shots: [
        { at: T.s6, kind: "detalhe", pose: glassPose(Q, 0.12), to: { ...glassPose(Q, 0.1), y: Q.y + Q.h * 0.55 }, label: "detalhe — no espelho, o Tel parado atrás da mãe" },
        { at: t6b, kind: "detalhe", pose: { x: 380, y: 1060, zoom: 0.98 }, to: { x: 390, y: 1060, zoom: 1.03 }, label: "geral — o Tel de verdade está AO LADO dela" },
        { at: t6c, kind: "detalhe", pose: { x: 652, y: 960, zoom: 3.0 }, to: { x: 652, y: 950, zoom: 3.15 }, label: "detalhe — o reflexo: completamente imóvel" },
        { at: t6d, kind: "dois", on: ["tel", "mae"], zoomK: 0.95, label: "dois — ela recua; o Tel pergunta o que está acontecendo" },
      ],
      mirrors: [{
        id: "quarto", ...Q, reflect: ["telM2", "maeM"], content: () => roomInMirror(Q), tint: "#6a5aa8", tintOpacity: 0.18,
        glow: [[T.s6, T.s7]], glowColor: "#b8a0ff",
      }],
      under: () => quartoDoorLeaf(1),
    }, ep);
    cue(ep, [
      { at: T.s6, type: "drone", dur: T.s7 - T.s6, gain: 0.5 }, { at: T.s6 + 0.2, type: "coracao", dur: 5.0, bpm: 72, gain: 0.5 },
      { at: t6c, type: "vibracao", dur: 1.9, gain: 0.45 }, { at: t6d, type: "impacto", gain: 0.45 },
    ]);
  }

  // ---------------------------------------------------------------- 7. ELA PROÍBE; ELE DESOBEDECE (s7 → s8)
  {
    const hold = r3(S(11) + 0.05);
    const t7b = r3(w(11, "disse") - 0.1);
    const t7c = r3(S(12) - 0.15);
    const t7d = r3(w(12, "primeira") - 0.1);
    const leave = r3(t7d + 0.1), out = r3(leave + 1.6);
    const t7e = r3(w(12, "desobedecer") - 0.1);
    scene({
      id: "e7", set: quartoTel, start: T.s7, end: T.s8,
      actors: [
        { id: "mae", x: 270, face: "left" },
        { id: "tel", x: 90, face: "right" },
      ],
      acting: [
        view("mae", T.s7, "half", 0), view("tel", T.s7, "half", 0), ...ex("tel", T.s7, "confuso", 0),
        ...ex("mae", hold - 0.1, "desespero", 0.2), gest("mae", hold, "telHold", 2.6),
        gest("mae", w(11, "não") - 0.1, "telNo", 1.6), say("mae", w(11, "disse") + 0.15, "Você não pode sair de casa hoje!", 2.0),
        ...ex("tel", hold + 0.2, "medo", 0.2),
        // o Tel olha para a janela
        view("tel", t7c, "half", 0), face("tel", t7c, "left"), look("tel", t7c + 0.1, [-680, 620]), ...ex("tel", t7c + 0.2, "desconfianca", 0.25),
        // ela sai pela porta, que se fecha
        look("tel", leave, null), face("mae", leave, "left"), walk("mae", leave, D.x + D.w / 2, 1.3), view("mae", leave + 1.3, "q158", 0.2),
        setc("mae", out, "opacity", 0, 0.15),
        ...ex("tel", t7e, "decidido", 0.2), fx(t7e + 0.1, { actor: "tel", type: "exclaim" }),
        face("tel", t7e + 0.5, "left"), view("tel", t7e + 0.5, "half", 0.2), walk("tel", t7e + 0.6, -60, 2.0, "sneak"),
      ],
      shots: [
        { at: T.s7, kind: "dois", on: ["mae", "tel"], label: "dois — ela segura o braço dele: \"você não pode sair hoje\"" },
        { at: t7c, kind: "close", on: ["tel"], offsetX: -40, label: "close — o Tel olha para a janela" },
        { at: t7d, kind: "detalhe", pose: { x: 120, y: 1040, zoom: 0.95 }, to: { x: 100, y: 1040, zoom: 0.99 }, label: "geral — ela sai e fecha a porta" },
        { at: t7e, kind: "inteiro", on: ["tel"], follow: "tel", offsetX: -60, label: "médio — decidido, ele vai na ponta dos pés até a porta" },
      ],
      mirrors: [{ id: "quarto", ...Q, content: () => roomInMirror(Q), tint: "#6a5aa8", tintOpacity: 0.15 }],
      under: doorAt([[-10, 1], [out, -1]]),
    }, ep);
    cue(ep, [
      { at: hold, type: "roupa", gain: 0.4 }, { at: T.s7 + 0.3, type: "coracao", dur: 4.0, bpm: 88, gain: 0.45 },
      { at: leave, type: "passos", dur: 1.3, rate: 2.4, gain: 0.4 }, { at: out - 0.1, type: "portaFecha", gain: 0.7 },
      { at: t7e + 0.05, type: "decisao", gain: 0.5 }, { at: t7e + 0.6, type: "passosLeves", dur: 2.0, rate: 1.8, gain: 0.45 },
    ]);
  }

  // ---------------------------------------------------------------- 8. A RUA EM PÂNICO (s8 → s9)
  {
    const walk0 = T.s8 + 0.1, x0 = 380, x1 = 900, run0 = r3(T.s8 + 1.5), x2 = 4300, run1 = r3(run0 + 5.6);
    const vRun = (x2 - x1) / (run1 - run0);
    const tAt = (x: number) => r3(x <= x1 ? walk0 + ((x - x0) / (x1 - x0)) * (run0 - walk0) : run0 + (x - x1) / vRun);
    const crackAt = (g: Glass) => tAt(g.x + g.w / 2 - 110);
    const shops = ["modas", "loja1", "loja2", "loja3", "otica", "cafe", "flor"] as const;
    const cr = Object.fromEntries(shops.map((k) => [k, crackAt(M[k])])) as Record<(typeof shops)[number], number>;
    const t8b = r3(cr.loja1 - 0.35);
    const t8c = r3(cr.loja3 + 0.3);
    const t8d = r3(S(14) - 0.1);
    const t8e = r3(w(14, "como") - 0.1);
    const flee = (id: string, x: number, at: number, to: number, scream = "Aaah!") => [
      ...ex(id, at - 0.25, "pavor", 0.12), fx(at - 0.2, { actor: id, type: "exclaim" }), say(id, at - 0.22, scream, 0.4),
      face(id, at + 0.15, to > x ? "right" : "left"), view(id, at + 0.15, "side", 0.1), walk(id, at + 0.2, to, Math.abs(to - x) / 560, "scaredRun"),
    ];
    const tel = (x: number) => tAt(x);
    scene({
      id: "e8", set: () => ruaVitrines("panico"), start: T.s8, end: T.s9,
      actors: [
        { id: "tel", x: x0, face: "right" },
        { id: "bento", x: 1900, face: "left" }, { id: "nina", x: 2480, face: "left" }, { id: "rui", x: 2700, face: "left" },
        { id: "bia", x: 3250, face: "left" }, { id: "cida", x: 3480, face: "left" }, { id: "otavio", x: 4000, face: "left" },
      ],
      acting: [
        view("tel", T.s8, "half", 0), ...ex("tel", T.s8, "desconfianca", 0), walk("tel", walk0, x1, run0 - walk0),
        ...ex("tel", cr.modas + 0.1, "surpresa", 0.15), look("tel", cr.modas, [715, 1100]), look("tel", cr.modas + 0.6, null),
        view("tel", run0, "side", 0.2), ...ex("tel", run0, "medo", 0.2), walk("tel", run0, x2, run1 - run0, "run"),
        ...["bento", "nina", "rui", "bia", "cida", "otavio"].flatMap((id) => [view(id, T.s8, "half", 0), ...ex(id, T.s8, "neutro", 0)]),
        ...flee("bento", 1900, tel(1500), 3000), ...flee("nina", 2480, tel(2050), 4600, "Ahh!"), ...flee("rui", 2700, tel(2250), 4700),
        ...flee("bia", 3250, tel(2800), 4800, "Socorro!"), ...flee("otavio", 4000, tel(3350), 5200),
        // a Dona Cida grita na cara dele (close) e foge
        ...ex("cida", tel(3100), "pavor", 0.12), gest("cida", tel(3100), "telBackAway", 1.4), say("cida", tel(3100) + 0.05, "Aaah!", 0.5),
        look("cida", tel(3300), "tel"), say("cida", t8e + 0.1, "Aaaaah!", 1.0), gest("cida", t8e + 0.05, "telHandMouth", 2.2),
        fx(t8e + 0.1, { actor: "cida", type: "focusLines", duration: 0.6, layer: "behind" }),
      ],
      shots: [
        { at: T.s8, kind: "detalhe", pose: { x: 760, y: 1080, zoom: 0.95 }, to: { x: 800, y: 1080, zoom: 1.0 }, label: "geral — o Tel na rua: o espelho da loja racha quando ele passa" },
        { at: t8b, kind: "detalhe", pose: { x: 1400, y: 1050, zoom: 1.12 }, to: { x: 1440, y: 1050, zoom: 1.16 }, label: "detalhe — os espelhos das vitrines rachando um a um" },
        { at: t8c, kind: "inteiro", on: ["tel"], follow: "tel", offsetX: 160, label: "inteiro — ele corre; as pessoas gritam e fogem" },
        { at: t8d, kind: "detalhe", pose: { x: 2950, y: 1020, zoom: 0.78 }, to: { x: 3100, y: 1020, zoom: 0.8 }, label: "geral — todos fogem dele" },
        { at: t8e, kind: "close", on: ["cida"], offsetX: 30, label: "close — Dona Cida grita, como se visse um monstro" },
      ],
      mirrors: [
        { id: "modas", ...M.modas, content: () => streetInMirror(M.modas), cracks: [{ at: cr.modas, y: M.modas.y + 300 }] },
        { id: "loja1", ...M.loja1, content: () => streetInMirror(M.loja1), cracks: [{ at: cr.loja1 }] },
        { id: "loja2", ...M.loja2, content: () => streetInMirror(M.loja2), cracks: [{ at: cr.loja2 }] },
        { id: "loja3", ...M.loja3, content: () => streetInMirror(M.loja3), cracks: [{ at: cr.loja3 }] },
        { id: "otica", ...M.otica, content: () => streetInMirror(M.otica), cracks: [{ at: cr.otica }] },
        { id: "cafe", ...M.cafe, content: () => streetInMirror(M.cafe), cracks: [{ at: cr.cafe }] },
        { id: "flor", ...M.flor, content: () => streetInMirror(M.flor), cracks: [{ at: cr.flor }] },
      ],
    }, ep);
    cue(ep, [
      { at: T.s8, type: "ruaPanico", dur: T.s9 - T.s8, gain: 0.5 },
      { at: walk0, type: "passos", dur: run0 - walk0, rate: 2.2, gain: 0.45 }, { at: run0, type: "corrida", dur: run1 - run0, rate: 3.3, gain: 0.55 },
      ...shops.map((k) => ({ at: cr[k], type: "racha", gain: 0.85 })),
      ...[[1500, 0], [2050, 1], [2250, 2], [2800, 3], [3350, 4]].map(([x, i]) => ({ at: r3(tel(x) - 0.22), type: "grito", voice: i, gain: 0.5 })),
      { at: r3(tel(3100) + 0.05), type: "grito", voice: 5, gain: 0.45 }, { at: r3(t8e + 0.1), type: "grito", voice: 5, dur: 1.0, gain: 0.6 },
      { at: tel(1500), type: "multidao", dur: T.s9 - tel(1500), gain: 0.45 },
    ]);
    ep.crackTimes = shops.map((k) => ({ mirror: k, at: cr[k] }));
  }

  // ---------------------------------------------------------------- 9. A PRAÇA E O ESPELHO ANTIGO (s9 → s10)
  const P = M.praca;
  const small = (["pracaA", "pracaB", "pracaC", "pracaD"] as const).map((k) => ({ id: k, ...M[k] }));
  const refl = { x: 520, y: 1404, scale: 1.3 * 0.92 };
  {
    const t9b = r3(w(15, "onde") - 0.1);
    const t9c = r3(S(16) - 0.1);
    const appear0 = r3(w(16, "reflexo") - 0.1), appear1 = r3(appear0 + 0.6);
    const t9d = r3(w(16, "viu") - 0.12);
    scene({
      id: "e9", set: praca, start: T.s9, end: T.s10,
      actors: [
        { id: "telM", character: "tel", x: refl.x, y: refl.y, scale: refl.scale, face: "left" },
        { id: "tel", x: -1150, face: "right" },
      ],
      acting: [
        leaves(T.s9, T.s10 - T.s9),
        view("tel", T.s9, "side", 0), ...ex("tel", T.s9, "medo", 0), walk("tel", T.s9 + 0.05, -320, 1.5, "run"),
        view("tel", T.s9 + 1.6, "half", 0.3), gest("tel", T.s9 + 1.6, "telTremble", 1.5), look("tel", T.s9 + 1.8, [530, 600]), ...ex("tel", T.s9 + 1.8, "surpresa", 0.25),
        view("tel", t9c, "q112", 0.3), ...ex("tel", t9c, "desconfianca", 0.3), walk("tel", t9c + 0.15, 40, 2.4),
        view("telM", T.s9, "half", 0), ...ex("telM", T.s9, "desconfianca", 0), ...ex("tel", appear0 + 0.3, "surpresa", 0.2), ...ex("telM", appear0 + 0.3, "surpresa", 0.2),
      ],
      shots: [
        { at: T.s9, kind: "detalhe", pose: { x: 200, y: 760, zoom: 0.62 }, to: { x: 260, y: 820, zoom: 0.66 }, label: "geral — a praça, a torre do relógio, folhas ao vento: o Tel chega correndo" },
        { at: t9b, kind: "detalhe", pose: { x: 530, y: 1150, zoom: 1.05 }, to: { x: 530, y: 820, zoom: 1.05 }, label: "detalhe — o espelho mais antigo da cidade" },
        { at: t9c, kind: "inteiro", on: ["tel"], follow: "tel", offsetX: 110, label: "inteiro — ele se aproxima devagar" },
        { at: t9d, kind: "detalhe", pose: { x: 290, y: 1010, zoom: 1.42 }, to: { x: 300, y: 1000, zoom: 1.48 }, label: "médio — o reflexo volta a aparecer" },
      ],
      mirrors: [
        { id: "praca", ...P, reflect: ["telM"], content: () => plazaInMirror(P), opacity: { telM: flickerIn(appear0, appear1) }, glow: [[appear0 - 0.1, T.s10]], glowColor: "#9ad8ff" },
        ...small,
      ],
    }, ep);
    cue(ep, [
      { at: T.s9, type: "vento", dur: T.black - T.s9, gain: 0.55 }, { at: T.s9, type: "folhas", dur: T.black - T.s9, gain: 0.35 },
      { at: T.s9 + 0.3, type: "sino", gain: 0.6 }, { at: T.s9 + 2.5, type: "sino", gain: 0.45 },
      { at: T.s9 + 0.05, type: "corrida", dur: 1.5, rate: 3.3, gain: 0.5 }, { at: T.s9 + 1.6, type: "respiracao", dur: 2.6, gain: 0.5 },
      { at: t9c + 0.15, type: "passosLeves", dur: 2.4, rate: 1.6, gain: 0.4 },
      { at: appear0 - 0.1, type: "brilho", dur: 1.8, gain: 0.55 }, { at: appear0, type: "magiaGrave", dur: T.s10 - appear0 + 0.3, gain: 0.5 },
    ]);
  }

  // ---------------------------------------------------------------- 10. O TEL DO FUTURO (s10 → s11)
  {
    const swap0 = r3(S(17) - 0.05), swap1 = r3(swap0 + 0.7);
    const t10b = r3(w(17, "roupas") - 0.15);
    const t10c = r3(S(18) - 0.1);
    const pointAt = r3(w(18, "levantou"));
    const t10d = r3(w(18, "trás") - 0.05);
    scene({
      id: "e10", set: praca, start: T.s10, end: T.s11,
      actors: [
        { id: "maeM", character: "mae", x: 300, y: 1380, scale: 1.3 * 0.62, face: "right" },
        { id: "telM", character: "tel", x: refl.x, y: refl.y, scale: refl.scale, face: "left" },
        { id: "telF", x: refl.x, y: refl.y + 6, scale: 1.3 * 0.86, face: "left" },
        { id: "tel", x: 40, face: "right" },
      ],
      acting: [
        leaves(T.s10, T.s11 - T.s10),
        view("tel", T.s10, "q112", 0), view("telM", T.s10, "half", 0), view("telF", T.s10, "half", 0), view("maeM", T.s10, "q24", 0),
        ...ex("tel", T.s10, "surpresa", 0), ...ex("telM", T.s10, "surpresa", 0),
        ...ex("telF", T.s10, "pavor", 0), gest("telF", T.s10, "telTremble", 4.5),
        ...ex("tel", swap1, "medo", 0.2), gest("tel", swap1 + 0.1, "telFlinch", 1.2, { fadeIn: 0.2 }),
        ...ex("telF", w(17, "olhos") - 0.1, "pavor", 0.1),
        // o reflexo levanta a mão e aponta para trás do Tel
        ...ex("telF", pointAt - 0.2, "vazio", 0.3), gest("telF", pointAt, "telPointSlow", 3.4, { fadeOut: 0.5 }),
        ...ex("maeM", T.s10, "chorando", 0), gest("maeM", T.s10, "telSad", 8),
        view("tel", t10d, "half", 0), ...ex("tel", t10d, "pavor", 0.15),
      ],
      shots: [
        { at: T.s10, kind: "detalhe", pose: glassPose(P, 0.06, 120, 1.15), label: "detalhe — o reflexo muda: o Tel do futuro" },
        { at: t10b, kind: "detalhe", pose: { x: refl.x - 10, y: 820, zoom: 2.5 }, to: { x: refl.x - 10, y: 810, zoom: 2.65 }, label: "close — mais velho, roupas rasgadas, olhos assustados" },
        { at: t10c, kind: "detalhe", pose: { x: 330, y: 1060, zoom: 1.05 }, to: { x: 340, y: 1060, zoom: 1.1 }, label: "médio — o reflexo levanta a mão e aponta para trás do Tel" },
        { at: t10d, kind: "olhos", on: ["tel"], label: "olhos — o Tel congela" },
      ],
      mirrors: [
        {
          id: "praca", ...P, reflect: ["maeM", "telM", "telF"], content: () => plazaInMirror(P, 0.25),
          opacity: { telM: flickerOut(swap0, swap1), telF: flickerIn(swap0 + 0.1, swap1 + 0.1), maeM: (t) => ramp(t, t10c + 0.8, t10c + 1.8) * 0.9 },
          glow: [[swap0 - 0.1, swap1 + 0.3]], glowColor: "#ff6a6a",
        },
        ...small,
      ],
    }, ep);
    cue(ep, [
      { at: swap0 - 0.1, type: "vibracao", dur: 1.4, gain: 0.7 }, { at: swap0 + 0.05, type: "impacto", gain: 0.55 },
      { at: T.s10, type: "magiaGrave", dur: T.s11 - T.s10, gain: 0.55 },
      { at: pointAt, type: "vibracao", dur: 3.2, gain: 0.45 }, { at: t10d, type: "coracao", dur: 1.6, bpm: 110, gain: 0.6 },
      { at: t10d, type: "respiracao", dur: 1.1, fast: true, gain: 0.45 },
    ]);
  }

  // ---------------------------------------------------------------- 11. ELE SE VIRA: A MÃE, CHORANDO (s11 → s12)
  {
    const turn = r3(S(19) - 0.05);
    const t11b = r3(S(20) - 0.12);
    const t11c = r3(w(20, "chorando") - 0.15);
    scene({
      id: "e11", set: praca, start: T.s11, end: T.s12,
      actors: [
        { id: "telF", x: refl.x, y: refl.y + 6, scale: 1.3 * 0.86, face: "left" },
        { id: "mae", x: -250, face: "right" },
        { id: "tel", x: 40, face: "right" },
      ],
      acting: [
        leaves(T.s11, T.s12 - T.s11),
        view("telF", T.s11, "half", 0), ...ex("telF", T.s11, "vazio", 0), gest("telF", T.s11, "telFreeze", 5),
        view("tel", T.s11, "q112", 0), ...ex("tel", T.s11, "pavor", 0),
        view("tel", turn, "side", 0.3), face("tel", t11b, "left"), view("tel", t11b, "half", 0),
        view("mae", T.s11, "half", 0), ...ex("mae", T.s11, "chorando", 0), gest("mae", T.s11 + 0.1, "telSad", 4), gest("mae", t11c, "telHandMouth", 1.8),
        ...ex("tel", t11b + 0.2, "choque", 0.2), look("tel", t11b, "mae"),
      ],
      shots: [
        { at: T.s11, kind: "detalhe", pose: { x: 300, y: 1000, zoom: 1.42 }, to: { x: 290, y: 1000, zoom: 1.47 }, label: "médio — ele se vira" },
        { at: t11b, kind: "dois", on: ["tel", "mae"], zoomK: 1.08, label: "dois — a mãe está ali, atrás dele" },
        { at: t11c, kind: "close", on: ["mae"], offsetX: 30, label: "close — Dona Lia chorando" },
      ],
      mirrors: [
        { id: "praca", ...P, reflect: ["telF"], content: () => plazaInMirror(P, 0.35), glow: [[T.s11, T.s11 + 0.9]], glowColor: "#ff6a6a" },
        ...small,
      ],
    }, ep);
    cue(ep, [
      { at: turn, type: "roupa", gain: 0.35 }, { at: t11b, type: "impacto", gain: 0.7 },
      { at: T.s11, type: "magiaGrave", dur: T.s12 - T.s11, gain: 0.45 }, { at: t11b + 0.2, type: "respiracao", dur: 2.0, fast: true, gain: 0.4 },
    ]);
  }

  // ---------------------------------------------------------------- 12. A FRASE E O ESTOURO (s12 → fim)
  {
    const t12b = r3(S(22) - 0.25);
    const t12c = r3(E(22) + 0.08);
    const t12d = r3(S(23) - 0.1);
    const boom = r3(w(23, "quebraram"));
    const cracks = [boom - 1.3, boom - 1.05, boom - 0.8, boom - 0.55, boom - 0.3].map(r3);
    scene({
      id: "e12", set: praca, start: T.s12, end: T.end,
      actors: [
        { id: "telF", x: refl.x, y: refl.y + 6, scale: 1.3 * 0.86, face: "left" },
        { id: "mae", x: -250, face: "right" },
        { id: "tel", x: 40, face: "left" },
      ],
      acting: [
        leaves(T.s12, T.black - T.s12),
        view("telF", T.s12, "half", 0), ...ex("telF", T.s12, "vazio", 0), gest("telF", T.s12 + 0.2, "telLean", 3),
        view("tel", T.s12, "half", 0), ...ex("tel", T.s12, "choque", 0), look("tel", T.s12, "mae"),
        view("mae", T.s12, "half", 0), ...ex("mae", T.s12, "chorando", 0), gest("mae", T.s12, "telSad", 12),
        // a frase (sem som): "Tel... essa não é a sua verdadeira mãe."
        ...ex("telF", S(22) - 0.1, "pavor", 0.2),
        say("telF", S(22), "Tel", 0.3), say("telF", w(22, "essa"), "essa não é a sua verdadeira mãe", r3(E(22) - w(22, "essa"))),
        gest("telF", w(22, "essa") + 0.2, "telPointSlow", 2.2, { fadeOut: 0.4 }),
        // o Tel congela
        look("tel", t12c - 0.3, null),
        ...ex("tel", t12c, "pavor", 0.1), gest("tel", t12c, "telFreeze", 4), fx(t12c + 0.02, { actor: "tel", type: "focusLines", duration: 0.6, layer: "behind" }),
        ...ex("mae", t12d, "pavor", 0.2),
        shake(boom, 0.7, 16),
      ],
      shots: [
        { at: T.s12, kind: "detalhe", pose: glassPose(P, 0.06, 120, 1.15), to: { ...glassPose(P, 0.06, 40, 1.3) }, label: "detalhe — o reflexo chega perto do vidro" },
        { at: t12b, kind: "detalhe", pose: { x: refl.x - 10, y: 820, zoom: 2.5 }, to: { x: refl.x - 10, y: 815, zoom: 2.7 }, label: "close — \"Tel… essa não é a sua verdadeira mãe.\"" },
        { at: t12c, kind: "olhos", on: ["tel"], label: "olhos — o Tel congela" },
        { at: t12d, kind: "detalhe", pose: { x: 300, y: 880, zoom: 0.62 }, to: { x: 300, y: 900, zoom: 0.66 }, label: "geral — todos os espelhos da cidade estouram; corte seco para o preto" },
      ],
      mirrors: [
        {
          id: "praca", ...P, reflect: ["telF"], content: () => plazaInMirror(P, 0.45), glow: [[T.s12 + 0.3, T.s12 + 1.6], [r3(boom - 1.4), boom]], glowColor: "#ff4a6a",
          cracks: [{ at: cracks[4], x: P.x + P.w * 0.5, y: P.y + P.h * 0.4, size: 1.6 }], shatter: boom,
        },
        ...small.map((m, i) => ({ ...m, cracks: [{ at: cracks[i] }], shatter: r3(boom + 0.03 * i) })),
      ],
      screen: blackScreen(T.black),
    }, ep);
    cue(ep, [
      { at: T.s12, type: "magiaGrave", dur: T.black - T.s12, gain: 0.6 },
      { at: S(22) - 0.3, type: "vibracao", dur: E(22) - S(22) + 0.6, gain: 0.6 },
      { at: t12c, type: "impacto", gain: 0.6 }, { at: t12c + 0.05, type: "coracao", dur: t12d - t12c + 0.6, bpm: 132, gain: 0.65 },
      { at: t12c, type: "respiracao", dur: 0.9, fast: true, gain: 0.45 },
      ...cracks.map((c) => ({ at: c, type: "racha", gain: 0.75 })),
      { at: boom, type: "estouro", gain: 1.0 }, ...small.map((_, i) => ({ at: r3(boom + 0.03 * i), type: "estouroPequeno", gain: 0.55 })),
      { at: T.black, type: "silencio" },
    ]);
  }

  return ep;
}

export const ESPELHOS = espelhosEpisode();
export const ESPELHOS_CAST = ["tel", "mae", "telF", "bento", "cida", "rui", "bia", "nina", "otavio"];

/** Descrição de cada cena (para a linha do tempo entregue). */
export const SCENE_INFO: Record<string, { title: string; description: string }> = {
  e1: { title: "Gancho", description: "A cidade de manhã; a câmera vai até a janela do Seu Bento, cujo espelho mostra o amanhã (ele ensopado sob uma nuvem de chuva); close do rosto surpreso." },
  e2: { title: "Exemplos", description: "No espelho da barbearia o Rui do futuro escorrega numa casca e cai; o Rui faz careta. No espelho da loja, a Dona Cida vê dinheiro chovendo e pula de alegria." },
  e3: { title: "A regra proibida", description: "Moradores olham os próprios reflexos. O Rui tenta evitar o futuro: pula a casca (o espelho acende vermelho), mas bate no poste e cai assim mesmo." },
  e4: { title: "O reflexo sumiu", description: "No quarto, o Tel, desconfiado, olha o espelho; o reflexo treme e desaparece; close dos olhos; ele acena para o espelho vazio." },
  e5: { title: "Dona Lia", description: "O Tel chama a mãe; ela entra tranquila; olha no espelho e o rosto muda; mão na boca." },
  e6: { title: "O Tel imóvel", description: "O espelho mostra o Tel parado atrás dela, imóvel, enquanto o Tel real está ao lado; ela recua; o Tel pergunta o que está acontecendo." },
  e7: { title: "A proibição", description: "Dona Lia segura o Tel e diz que ele não pode sair; ele olha para a janela; ela sai e fecha a porta; decidido, ele vai na ponta dos pés até a porta." },
  e8: { title: "A rua em pânico", description: "Na rua, cada espelho de vitrine racha quando o Tel passa; as pessoas gritam e fogem; close da Dona Cida gritando." },
  e9: { title: "A praça", description: "O Tel chega correndo à praça (torre do relógio, folhas ao vento); o espelho mais antigo da cidade; ele se aproxima e o reflexo reaparece." },
  e10: { title: "O Tel do futuro", description: "O reflexo vira o Tel do futuro (mais velho, roupas rasgadas, olhos assustados), que levanta a mão e aponta para trás do Tel; close dos olhos do Tel." },
  e11: { title: "A mãe", description: "O Tel se vira: a Dona Lia está atrás dele, chorando." },
  e12: { title: "A revelação", description: "O reflexo chega perto do vidro e diz, sem som: \"Tel... essa não é a sua verdadeira mãe.\" O Tel congela; todos os espelhos racham e estouram; corte seco para o preto." },
};

/** Climas da trilha (alinhados às cenas da narração real; o pedido previa 4 blocos de 24 s em 96 s). */
export const MUSIC = [
  { from: 0, to: T.s5, mood: "curiosidade e mistério" },
  { from: T.s5, to: T.s8, mood: "suspense sobrenatural crescente" },
  { from: T.s8, to: T.s11, mood: "perigo e perseguição" },
  { from: T.s11, to: T.black, mood: "suspense intenso e revelação" },
];
