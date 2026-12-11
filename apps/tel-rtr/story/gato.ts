/**
 * Episódio "O gato com manteiga" (Universo Tel) — roteiro animado em 13 cenas e 40 planos.
 *
 * Os cortes seguem o ritmo do vídeo de referência (um corte a cada ~1,5 s, momentos iguais) e as
 * frases da narração enviada (story/gato.narration.json: tempos de frase e palavra tirados do áudio).
 * Tudo é escrito em tempo do VÍDEO e convertido para o tempo de cada cena no fim (`scene()`).
 *
 * Personagens: Tel (camiseta vermelha), Tel cientista (jaleco e óculos), o gato Bolinho, três gatos
 * da vizinhança, o gato de rua, Dona Cida (vizinha) e o fiscal da luz — todos originais.
 */
import type { ActionDef } from "@anime-studio/core";
import { EXPR, expr } from "../engine/acting";
import type { ActorClone, ActorFx, SceneFx } from "../engine/post";
import type { ActorDef, SceneStory, Timings } from "../engine/production";
import type { ShotDef } from "../engine/shots";
import { bairroManha } from "../engine/sets_espelhos";
import {
  CAMPO_DYNAMOS, COZINHA, FLOOR, QUINTAL, bill, bulb, campo, cityWindows, clipboard, cozinha, dynamoHub, espaco, meter, quintal, riceCooker,
  sparks, spinLines, toast, toastOnBack, toastSplat,
} from "../engine/sets_gato";
import narration from "./gato.narration.json";

export const TIMINGS = narration as unknown as Timings;
const L = TIMINGS.lines;

const clean = (s: string) => s.toLowerCase().replace(/[.,;:!?…"]/g, "");
function w(i: number, word: string, nth = 1): number {
  let k = 0;
  for (const x of L[i].words) if (clean(x.w) === clean(word) && ++k === nth) return x.start;
  throw new Error(`palavra "${word}" não está na frase ${i}: ${L[i].text}`);
}
const S = (i: number) => L[i].start;
const E = (i: number) => L[i].end;
const mid = (a: number, b: number) => +((a + b) / 2).toFixed(3);
const r3 = (x: number) => +x.toFixed(3);

export const T = {
  g2: mid(E(0), S(1)),
  g3: mid(E(1), S(2)),
  g4: mid(E(2), S(3)),
  g5: mid(E(5), S(6)),
  g6: mid(E(8), S(9)),
  g7: mid(E(9), S(10)),
  g8: r3(w(10, "e", 1) - 0.05),
  g9: mid(E(14), S(15)),
  g10: mid(E(17), S(18)),
  g11: mid(E(18), S(19)),
  g12: mid(E(19), S(20)),
  g13: mid(E(20), S(21)),
  end: r3(E(22) + 0.9),
};
export const DURATION = T.end;

// ------------------------------------------------------------------------------------------------
type A = ActionDef;
const act = (o: Record<string, unknown>) => ({ ...o, at: r3(o.at as number) }) as unknown as A;
const ex = (actor: string, at: number, e: keyof typeof EXPR, d = 0.22) => expr(actor, r3(at), e, d);
const emo = (actor: string, at: number, value: string, duration = 0.2) => act({ at, actor, action: "pose", control: "emotion", value, duration });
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
const blackScreen = (from: number) => (t: number) => (t >= from ? `<rect x="-20" y="-20" width="1120" height="1960" fill="#000"/>` : "");

const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const ramp = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** Escala dos gatos (um pouco maiores que o natural, para lerem bem no celular). */
const CAT = 1.7;
/** Centro do corpo do gato (coordenadas do personagem): o eixo do giro. */
const PIVOT: [number, number] = [0, -70];
/** y dos pés de um gato cujo centro está em `cy`. */
const feetFor = (cy: number, s = CAT) => cy - PIVOT[1] * s;
const DYN_FEET = feetFor(QUINTAL.axleY);
/** Giro contínuo que acelera de `rate0` a `rate1` (graus/s) entre a e b. */
const spinFrom = (a: number, rate0: number, rate1: number, b: number) => (t: number) => {
  if (t <= a) return 0;
  const u = Math.min(t, b) - a, dur = b - a;
  const acc = (rate1 - rate0) / dur;
  let ang = rate0 * u + 0.5 * acc * u * u;
  if (t > b) ang += rate1 * (t - b);
  return ang % 360;
};
const butterOn = (on: (t: number) => number = () => 1): ActorFx["overlay"] => (t) => toastOnBack(on(t));

// ------------------------------------------------------------------------------------------------
interface SceneSpec {
  id: string;
  set: SceneStory["set"];
  start: number;
  end: number;
  actors: ActorDef[];
  acting: A[];
  shots: ShotDef[];
  under?: (t: number) => string;
  over?: (t: number) => string;
  screen?: (t: number) => string;
  actorFx?: Record<string, ActorFx>;
}
export interface SoundCue {
  at: number;
  type: string;
  dur?: number;
  gain?: number;
  [k: string]: unknown;
}
export interface Episode {
  stories: SceneStory[];
  fx: Record<string, SceneFx>;
  sfx: SoundCue[];
}
const cue = (ep: Episode, list: SoundCue[]) => ep.sfx.push(...list.map((c) => ({ ...c, at: r3(c.at), ...(c.dur !== undefined ? { dur: r3(c.dur) } : {}) })));

function scene(s: SceneSpec, out: Episode): void {
  const loc = (t: number) => r3(t - s.start);
  const g = <R>(fn?: (t: number) => R) => (fn ? (t: number) => fn(t + s.start) : undefined);
  out.stories.push({
    id: s.id, set: s.set, start: s.start, end: s.end, actors: s.actors,
    acting: s.acting.map((a) => ({ ...a, at: Math.max(0, loc((a as { at: number }).at)) }) as A),
    shots: s.shots.map((sh) => ({ ...sh, at: Math.max(0, loc(sh.at)) })),
  });
  const actors = s.actorFx
    ? Object.fromEntries(Object.entries(s.actorFx).map(([id, f]) => [id, {
      ...f, overlay: g(f.overlay), spin: g(f.spin), clones: g(f.clones), hide: g(f.hide),
    } as ActorFx]))
    : undefined;
  out.fx[s.id] = {
    ...(s.under ? { under: g(s.under) } : {}),
    ...(s.over ? { over: g(s.over) } : {}),
    ...(s.screen ? { screen: g(s.screen) } : {}),
    ...(actors ? { actors } : {}),
  };
}

// ================================================================================================
export function gatoEpisode(): Episode {
  const ep: Episode = { stories: [], fx: {}, sfx: [] };
  const Q = QUINTAL, C = COZINHA;
  const bulbX = Q.lampX + 96, bulbY = Q.lampY + 70;

  // ---------------------------------------------------------------- 1. o gato cai de pé (0 → g2)
  {
    const drop = r3(w(0, "gato") - 0.05);
    const land = r3(drop + 0.5);
    const tx = 180, catX = tx + 190, held = FLOOR - 330;
    scene({
      id: "g1", set: quintal, start: 0, end: T.g2,
      actors: [{ id: "tel", x: tx, face: "right" }, { id: "gato", x: catX, y: held, scale: CAT, face: "right" }],
      acting: [
        view("tel", 0, "half", 0), ...ex("tel", 0, "convencido", 0), gest("tel", 0, "telHold", drop + 0.1, { fadeIn: 0.01, fadeOut: 0.2 }),
        emo("gato", 0, "surprised", 0), play("gato", 0, "jump", { layer: 2, duration: land - 0, fadeIn: 0.01, fadeOut: 0.1 }),
        setc("gato", drop, "y", FLOOR, land - drop),
        play("gato", land, "sit", { layer: 2, fadeIn: 0.15, duration: 3 }), emo("gato", land + 0.05, "smug", 0.2),
        look("tel", drop, "gato"), ...ex("tel", land, "surpresa", 0.2), gest("tel", land + 0.1, "telJoy", 1.0),
        fx(land, { actor: "gato", type: "stars", anchor: "head" }),
      ],
      shots: [
        { at: 0, kind: "detalhe", pose: { x: tx + 150, y: FLOOR - 420, zoom: 1.5 }, to: { x: tx + 160, y: FLOOR - 410, zoom: 1.56 }, label: "médio — o Tel segura o gato de cabeça pra baixo" },
        { at: r3(w(0, "ele") - 0.05), kind: "detalhe", pose: { x: catX, y: FLOOR - 190, zoom: 2.4 }, to: { x: catX, y: FLOOR - 180, zoom: 2.5 }, label: "detalhe — o gato vira no ar e cai de pé" },
      ],
      actorFx: { gato: { pivot: PIVOT, spin: (t) => (t < drop ? 180 : 180 * (1 - ramp(t, drop, land - 0.08))) } },
      under: (t) => (t > land ? `<ellipse cx="${catX}" cy="${FLOOR + 4}" rx="${110 * (1 - ramp(t, land, land + 0.4)) + 40}" ry="14" fill="#fff" opacity="${(0.6 * (1 - ramp(t, land, land + 0.4))).toFixed(2)}"/>` : ""),
    }, ep);
    cue(ep, [
      { at: 0, type: "quintal", dur: T.g2, gain: 0.5 }, { at: drop, type: "whoosh", gain: 0.5 }, { at: land, type: "pousoGato", gain: 0.7 },
      { at: land + 0.1, type: "miado", gain: 0.5, mood: "feliz" }, { at: land + 0.05, type: "ding", gain: 0.4 },
    ]);
  }

  // ---------------------------------------------------------------- 2. o pão cai com a manteiga pra baixo (g2 → g3)
  {
    const bump = r3(w(1, "derruba") + 0.05);
    const t2b = r3(w(1, "pão") - 0.1);
    const fall = r3(w(1, "pão") + 0.05);
    const splat = r3(w(1, "baixo") + 0.02);
    const t2c = r3(w(1, "cai") - 0.12);
    const x0 = C.tableX - 300, y0 = C.tableTop - 24, x1 = C.tableX - 440, y1 = FLOOR - 8;
    const toastAt = (t: number) => {
      if (t < bump) return toast(x0, y0 - 10, 0, 1.4);
      if (t < fall) return toast(lerp(x0, x0 - 60, ramp(t, bump, fall)), y0, -20 * ramp(t, bump, fall), 1.4);
      if (t < splat) {
        const u = (t - fall) / (splat - fall);
        return toast(lerp(x0 - 60, x1, u), lerp(y0, y1, u * u), lerp(-20, 180, u), 1.4);
      }
      return toastSplat(x1, y1, 1.4);
    };
    scene({
      id: "g2", set: cozinha, start: T.g2, end: T.g3,
      actors: [{ id: "tel", x: C.tableX - 90, face: "left" }],
      acting: [
        view("tel", T.g2, "half", 0), ...ex("tel", T.g2, "tranquila", 0), gest("tel", T.g2 + 0.1, "telScratch", 0.8),
        gest("tel", bump - 0.1, "telStartle", 0.8), ...ex("tel", bump, "susto", 0.15),
        look("tel", fall, [x1, y1]), ...ex("tel", splat + 0.05, "careta", 0.15), gest("tel", splat + 0.05, "telHandMouth", 1.2),
      ],
      shots: [
        { at: T.g2, kind: "medio", on: ["tel"], offsetX: -120, label: "médio — o Tel na mesa esbarra no pão" },
        { at: t2b, kind: "detalhe", pose: { x: x0 - 40, y: y0 + 60, zoom: 2.3 }, to: { x: x0 - 90, y: y0 + 150, zoom: 2.3 }, label: "detalhe — o pão cai girando, em câmera lenta" },
        { at: t2c, kind: "detalhe", pose: { x: x1 + 20, y: y1 - 120, zoom: 2.2 }, to: { x: x1 + 20, y: y1 - 110, zoom: 2.35 }, label: "detalhe — PLAFT: com a manteiga pra baixo" },
      ],
      over: toastAt,
    }, ep);
    cue(ep, [
      { at: T.g2, type: "cozinha", dur: T.g3 - T.g2, gain: 0.45 }, { at: bump, type: "esbarrao", gain: 0.5 },
      { at: fall, type: "whooshLento", dur: splat - fall, gain: 0.45 }, { at: splat, type: "splat", gain: 0.8 },
    ]);
  }

  // ---------------------------------------------------------------- 3. o Tel cientista gruda o pão no gato (g3 → g4)
  {
    const catX = Q.benchX + 40;
    const t3b = r3(w(2, "óculos") - 0.1);
    const t3c = r3(w(2, "grudou") - 0.08);
    const stick = r3(w(2, "costas"));
    scene({
      id: "g3", set: quintal, start: T.g3, end: T.g4,
      actors: [{ id: "gato", x: catX, y: Q.benchTop, scale: CAT, face: "left" }, { id: "telC", x: -900, face: "right" }],
      acting: [
        play("gato", T.g3, "sit", { layer: 2, fadeIn: 0.01, duration: 12 }), emo("gato", T.g3, "curious", 0),
        view("telC", T.g3, "half", 0), ...ex("telC", T.g3, "decidido", 0), walk("telC", T.g3 + 0.05, catX - 330, t3b - T.g3 - 0.15, "telStrut"),
        ...ex("telC", t3b, "convencido", 0.2), view("telC", t3b, "q24", 0), fx(t3b + 0.15, { actor: "telC", type: "sparkle", anchor: "head" }),
        view("telC", t3c, "half", 0), gest("telC", t3c + 0.05, "telHold", T.g4 - t3c, { fadeOut: 0.1 }), look("telC", t3c, "gato"),
        emo("gato", stick, "angry", 0.15), fx(stick + 0.05, { actor: "gato", type: "anger", anchor: "head" }),
      ],
      shots: [
        { at: T.g3, kind: "inteiro", on: ["telC"], follow: "telC", offsetX: 100, label: "inteiro — o Tel entra de jaleco, todo cientista" },
        { at: t3b, kind: "close", on: ["telC"], label: "close — óculos de cientista, olhar convencido" },
        { at: t3c, kind: "detalhe", pose: { x: catX - 150, y: Q.benchTop - 220, zoom: 1.55 }, to: { x: catX - 130, y: Q.benchTop - 200, zoom: 1.65 }, label: "médio — ele gruda o pão nas costas do gato" },
      ],
      actorFx: { gato: { pivot: PIVOT, overlay: (t) => (t >= stick ? toastOnBack(1) : "") } },
      over: (t) => (t >= t3c && t < stick ? toast(catX - 60, Q.benchTop - 330 + 120 * ramp(t, t3c, stick), 0, 1.2) : ""),
    }, ep);
    cue(ep, [
      { at: T.g3, type: "quintal", dur: T.g4 - T.g3, gain: 0.45 }, { at: T.g3 + 0.1, type: "passos", dur: t3b - T.g3 - 0.2, rate: 2.4, gain: 0.35 },
      { at: t3b + 0.15, type: "brilho", gain: 0.5 }, { at: stick - 0.25, type: "fita", gain: 0.6 }, { at: stick + 0.05, type: "miado", mood: "bravo", gain: 0.55 },
    ]);
  }

  // ---------------------------------------------------------------- 4. solta os dois: o gato fica girando no ar (g4 → g5)
  {
    const tx = 120, catX = tx + 200, held = FLOOR - 330;
    const drop = r3(w(3, "os") - 0.05);
    const hover = r3(drop + 0.55);
    const t4b = r3(w(3, "os") + 0.1);
    const t4c = r3(S(4) - 0.05);
    const t4d = r3(S(5) - 0.08);
    const floatY = FLOOR - 160;
    const spin = (t: number) => {
      if (t < drop) return 0;
      if (t < S(5)) return 180 * Math.sin((t - drop) * 4.2) * ramp(t, drop, drop + 0.6) * (0.6 + 0.4 * ramp(t, drop, S(5)));
      return spinFrom(S(5), 200, 900, S(5) + 1.2)(t);
    };
    scene({
      id: "g4", set: quintal, start: T.g4, end: T.g5,
      actors: [{ id: "telC", x: tx, face: "right" }, { id: "gato", x: catX, y: held, scale: CAT, face: "right" }],
      acting: [
        view("telC", T.g4, "half", 0), ...ex("telC", T.g4, "decidido", 0), gest("telC", T.g4, "telHold", drop - T.g4 + 0.1, { fadeIn: 0.01, fadeOut: 0.15 }),
        emo("gato", T.g4, "angry", 0), play("gato", T.g4, "jump", { layer: 2, duration: 10, fadeIn: 0.01 }),
        setc("gato", drop, "y", floatY, hover - drop), setc("gato", hover, "y", floatY - 30, 0.6), setc("gato", hover + 0.6, "y", floatY - 10, 0.6),
        setc("gato", hover + 1.2, "y", floatY - 40, 0.8), setc("gato", hover + 2.0, "y", floatY - 20, 0.8), setc("gato", hover + 2.8, "y", floatY - 50, 1),
        emo("gato", drop + 0.2, "scared", 0.15), emo("gato", S(5), "surprised", 0.2),
        look("telC", drop, "gato"), ...ex("telC", t4c + 0.2, "choque", 0.15), fx(t4c + 0.25, { actor: "telC", type: "surprise" }),
        ...ex("telC", t4d, "alegria", 0.2), gest("telC", t4d + 0.1, "telJoy", 1.3),
      ],
      shots: [
        { at: T.g4, kind: "detalhe", pose: { x: tx + 160, y: FLOOR - 420, zoom: 1.75 }, to: { x: tx + 170, y: FLOOR - 410, zoom: 1.82 }, label: "médio — o Tel segura o gato com o pão: \"e soltou os dois\"" },
        { at: t4b, kind: "detalhe", pose: { x: catX + 80, y: FLOOR - 300, zoom: 1.9 }, to: { x: catX + 80, y: FLOOR - 310, zoom: 2.0 }, label: "detalhe — o gato cai... e para no ar" },
        { at: t4c, kind: "detalhe", pose: { x: catX - 40, y: floatY - 160, zoom: 3.1 }, to: { x: catX - 40, y: floatY - 170, zoom: 3.25 }, label: "detalhe — o gato quer cair de pé, o pão quer cair de costas" },
        { at: t4d, kind: "detalhe", pose: { x: tx + 120, y: FLOOR - 400, zoom: 1.0 }, to: { x: tx + 130, y: FLOOR - 410, zoom: 1.06 }, label: "geral — e ele fica girando no ar!" },
      ],
      actorFx: { gato: { pivot: PIVOT, spin, overlay: butterOn() } },
      over: (t) => (t > S(5) ? spinLines(catX, floatY - 60 - 119, 190, t) : ""),
    }, ep);
    cue(ep, [
      { at: T.g4, type: "quintal", dur: T.g5 - T.g4, gain: 0.4 }, { at: drop, type: "whoosh", gain: 0.5 }, { at: hover - 0.05, type: "boing", gain: 0.55 },
      { at: drop + 0.3, type: "miado", mood: "susto", gain: 0.5 }, { at: S(5), type: "giro", dur: T.g5 - S(5) + 0.2, gain: 0.6 },
    ]);
  }

  // ---------------------------------------------------------------- 5. o dínamo: a lâmpada acende (g5 → g6)
  {
    const plug = r3(w(6, "ligou"));
    const t5b = r3(w(6, "ligou") - 0.12);
    const lit = r3(w(7, "acendeu"));
    const t5c = r3(S(7) - 0.1);
    const t5d = r3(S(8) - 0.1);
    const toss = r3(w(8, "conta"));
    const spin = spinFrom(T.g5, 700, 700, T.g5 + 1);
    scene({
      id: "g5", set: quintal, start: T.g5, end: T.g6,
      actors: [{ id: "gato", x: Q.dynX, y: DYN_FEET, scale: CAT, face: "right" }, { id: "telC", x: Q.dynX + 520, face: "left" }],
      acting: [
        play("gato", T.g5, "jump", { layer: 2, duration: 10, fadeIn: 0.01 }), emo("gato", T.g5, "surprised", 0),
        view("telC", T.g5, "half", 0), ...ex("telC", T.g5, "convencido", 0), gest("telC", T.g5 + 0.2, "telPointSlow", 1.4),
        face("telC", t5b, "right"), walk("telC", t5b, Q.lampX - 200, 0.5), gest("telC", plug + 0.1, "telHold", 0.9), look("telC", plug + 0.2, [bulbX, bulbY]),
        ...ex("telC", lit, "alegria", 0.15),
        face("telC", t5d, "left"), view("telC", t5d, "q24", 0), gest("telC", t5d + 0.05, "telJoy", 1.6),
      ],
      shots: [
        { at: T.g5, kind: "detalhe", pose: { x: Q.dynX + 260, y: FLOOR - 380, zoom: 1.05 }, to: { x: Q.dynX + 240, y: FLOOR - 390, zoom: 1.1 }, label: "geral — o Tel prendeu o gato num dínamo" },
        { at: t5b, kind: "detalhe", pose: { x: Q.lampX - 60, y: FLOOR - 470, zoom: 1.15 }, to: { x: Q.lampX - 50, y: FLOOR - 480, zoom: 1.2 }, label: "médio — ele liga uma lâmpada" },
        { at: t5c, kind: "detalhe", pose: { x: bulbX, y: bulbY + 40, zoom: 2.4 }, to: { x: bulbX, y: bulbY + 30, zoom: 2.55 }, label: "detalhe — e ela ACENDE!" },
        { at: t5d, kind: "medio", on: ["telC"], label: "médio — \"nunca mais conta de luz!\": ele joga a conta fora" },
      ],
      actorFx: { gato: { pivot: PIVOT, spin, overlay: butterOn() } },
      over: (t) => dynamoHub(Q.dynX + 190, Q.axleY, t * 700, 0.6) + spinLines(Q.dynX, Q.axleY, 180, t) + (t > plug ? sparks(Q.dynX + 320, FLOOR - 70, t, 3, 50) : "") +
        bulb(bulbX, bulbY, t < lit ? 0 : 0.6 + 0.4 * ramp(t, lit, lit + 0.12)) +
        (t >= toss ? bill(Q.lampX - 200 - 60 - (t - toss) * 500, FLOOR - 480 - (t - toss) * 700 + (t - toss) ** 2 * 900, (t - toss) * 600, 0.9) : ""),
    }, ep);
    cue(ep, [
      { at: T.g5, type: "quintal", dur: T.g6 - T.g5, gain: 0.4 }, { at: T.g5, type: "dinamo", dur: T.g6 - T.g5, gain: 0.55 },
      { at: plug, type: "plug", gain: 0.6 }, { at: lit, type: "acende", gain: 0.8 }, { at: toss, type: "papel", gain: 0.5 }, { at: t5d + 0.1, type: "festa", gain: 0.5 },
    ]);
  }

  // ---------------------------------------------------------------- 6. só dava pra panela de arroz (g6 → g7)
  {
    const t6b = r3(w(9, "panela") - 0.1);
    const cook = { x: C.cookerX, y: C.counterTop - 30 };
    scene({
      id: "g6", set: cozinha, start: T.g6, end: T.g7,
      actors: [{ id: "telC", x: C.cookerX - 330, face: "right" }],
      acting: [view("telC", T.g6, "half", 0), ...ex("telC", T.g6, "tristeza", 0), gest("telC", T.g6 + 0.3, "telSad", 3)],
      shots: [
        { at: T.g6, kind: "detalhe", pose: { x: 600, y: 1100, zoom: 0.72 }, to: { x: 640, y: 1110, zoom: 0.76 }, label: "geral — a casa toda escura: só a panela de arroz acesa" },
        { at: t6b, kind: "detalhe", pose: { x: cook.x - 150, y: cook.y - 160, zoom: 1.7 }, to: { x: cook.x - 140, y: cook.y - 150, zoom: 1.8 }, label: "detalhe — a panela de arroz e o Tel desanimado" },
      ],
      over: (t) => `<rect x="-1400" y="-700" width="3800" height="3100" fill="#0a0c20" opacity="0.74"/>` +
        `<circle cx="${cook.x}" cy="${cook.y - 70}" r="${420 + 10 * Math.sin(t * 9)}" fill="url(#gatoGlow)" opacity="0.55"/>` + riceCookerTop(cook.x, cook.y, t),
    }, ep);
    cue(ep, [{ at: T.g6, type: "silencioCasa", dur: T.g7 - T.g6, gain: 0.4 }, { at: T.g6 + 0.1, type: "fracasso", gain: 0.55 }, { at: t6b, type: "vapor", dur: 1.2, gain: 0.35 }]);
  }

  // ---------------------------------------------------------------- 7. os gatos da vizinhança (g7 → g8)
  {
    const t7b = r3(w(10, "gatos") - 0.1);
    scene({
      id: "g7", set: bairroManha, start: T.g7, end: T.g8,
      actors: [
        { id: "cida", x: 1180, face: "left" },
        { id: "gatoB", x: 1020, scale: CAT, face: "left" },
        { id: "telC", x: -300, face: "right" },
        { id: "gatoP", x: -560, scale: CAT, face: "right" },
        { id: "gatoC", x: -780, scale: CAT, face: "right" },
      ],
      acting: [
        view("telC", T.g7, "half", 0), ...ex("telC", T.g7, "convencido", 0), walk("telC", T.g7 + 0.05, 560, T.g8 - T.g7, "telStrut"),
        walk("gatoP", T.g7 + 0.2, 320, T.g8 - T.g7 - 0.2, "walk"), walk("gatoC", T.g7 + 0.35, 100, T.g8 - T.g7 - 0.35, "walk"),
        emo("gatoP", T.g7, "happy", 0), emo("gatoC", T.g7, "curious", 0),
        view("cida", T.g7, "half", 0), ...ex("cida", T.g7, "tranquila", 0), gest("cida", t7b, "wave", 1.2),
        emo("gatoB", T.g7, "happy", 0), face("gatoB", t7b + 0.2, "left"), walk("gatoB", t7b + 0.3, 760, 0.9, "walk"),
      ],
      shots: [
        { at: T.g7, kind: "inteiro", on: ["telC"], follow: "telC", offsetX: 80, label: "inteiro — o Tel passa pela rua com gatos atrás dele" },
        { at: t7b, kind: "detalhe", pose: { x: 1000, y: FLOOR - 420, zoom: 1.2 }, to: { x: 980, y: FLOOR - 430, zoom: 1.25 }, label: "dois — Dona Cida empresta a gata dela" },
      ],
    }, ep);
    cue(ep, [
      { at: T.g7, type: "rua", dur: T.g8 - T.g7, gain: 0.45 }, { at: T.g7 + 0.1, type: "passos", dur: T.g8 - T.g7 - 0.2, rate: 2.4, gain: 0.3 },
      { at: T.g7 + 0.6, type: "miado", mood: "feliz", gain: 0.45 }, { at: t7b + 0.3, type: "miado", mood: "curioso", gain: 0.45 },
    ]);
  }

  // ---------------------------------------------------------------- 8. mil gatos girando, a cidade acende... e apaga (g8 → g9)
  {
    const on0 = r3(w(11, "cidade") - 0.05);
    const t8b = r3(S(11) - 0.08);
    const t8c = r3(S(12) - 0.12);
    const dry0 = r3(S(12) + 0.2), dry1 = r3(w(12, "acabar") + 0.3);
    const t8d = r3(S(13) - 0.1);
    const fall0 = r3(w(13, "caíram") - 0.1);
    const t8e = r3(S(14) - 0.08);
    const off = r3(w(14, "apagou"));
    const front = CAMPO_DYNAMOS.slice(-5); // fileira da frente (y 1250, escala 1)
    const srcs = ["gato", "gatoP", "gatoC"];
    const spinAt = (t: number, k: number) => {
      const slow = t < dry1 ? 1 : 1 - ramp(t, dry1, fall0 + 0.1);
      const base = spinFrom(T.g8, 500 + k * 13, 500 + k * 13, T.g8 + 1)(Math.min(t, dry1)) + (t > dry1 ? (500 + k * 13) * (t - dry1) * (0.5 + 0.5 * slow) : 0);
      const ang = (base + k * 47) % 360;
      if (t < fall0) return ang;
      const u = ramp(t, fall0 + (k % 5) * 0.08, fall0 + (k % 5) * 0.08 + 0.35);
      return ang * (1 - u);
    };
    const fallU = (t: number, k: number) => ramp(t, fall0 + (k % 5) * 0.08, fall0 + (k % 5) * 0.08 + 0.35);
    const cloneList = (src: number) => (t: number): ActorClone[] =>
      CAMPO_DYNAMOS.map((d, k) => ({ d, k })).filter(({ d, k }) => k % 3 === src && !front.slice(0, 3).includes(d)).map(({ d, k }) => {
        const s = CAT * d.s;
        const cy = lerp(d.y, d.y + (230 - 70) * d.s, fallU(t, k));
        return { x: d.x, y: feetFor(cy, s), s, rot: spinAt(t, k), flip: k % 2 === 1 };
      });
    const lightsOn = (t: number) => (x: number) => {
      if (t > off) return t < off + 0.25 && Math.sin(t * 80) > 0 ? 1 : 0;
      return t > on0 + ((x + 1300) / 3600) * 0.9 ? 1 : 0;
    };
    const srcFeet = (k: number) => (t: number) => 0; // (y animado pelas ações)
    void srcFeet;
    const butter = (t: number) => 1 - ramp(t, dry0, dry1);
    scene({
      id: "g8", set: campo, start: T.g8, end: T.g9,
      actors: [
        ...srcs.map((id, i) => ({ id, x: front[i].x, y: feetFor(front[i].y), scale: CAT, face: (i % 2 ? "left" : "right") as "left" | "right" })),
        { id: "telC", x: 1950, face: "left" },
      ],
      acting: [
        ...srcs.flatMap((id, i) => [
          play(id, T.g8, "jump", { layer: 2, duration: fall0 - T.g8 + 0.2, fadeIn: 0.01, fadeOut: 0.1 }), emo(id, T.g8, "surprised", 0),
          setc(id, fall0 + i * 0.08, "y", FLOOR - 15, 0.35), play(id, fall0 + i * 0.08 + 0.35, "sit", { layer: 2, fadeIn: 0.1, duration: 6 }),
          emo(id, fall0 + 0.5, "smug", 0.2),
        ]),
        view("telC", T.g8, "half", 0), ...ex("telC", T.g8, "alegria", 0), gest("telC", T.g8 + 0.2, "telJoy", 1.5),
        ...ex("telC", t8b + 0.3, "alegria", 0.2), gest("telC", t8b + 0.4, "telJoy", 1.6),
        ...ex("telC", off + 0.1, "choque", 0.15),
      ],
      shots: [
        { at: T.g8, kind: "detalhe", pose: { x: 420, y: 980, zoom: 0.62 }, to: { x: 460, y: 960, zoom: 0.66 }, label: "geral — mil gatos girando no morro" },
        { at: t8b, kind: "detalhe", pose: { x: 500, y: 520, zoom: 0.9 }, to: { x: 520, y: 500, zoom: 0.95 }, label: "geral — a cidade inteira ficou iluminada!" },
        { at: t8c, kind: "detalhe", pose: { x: front[1].x, y: front[1].y - 30, zoom: 2.1 }, to: { x: front[1].x, y: front[1].y - 30, zoom: 2.25 }, label: "detalhe — o pão vai ficando sem manteiga" },
        { at: t8d, kind: "detalhe", pose: { x: front[1].x + 120, y: FLOOR - 220, zoom: 1.15 }, to: { x: front[1].x + 110, y: FLOOR - 230, zoom: 1.2 }, label: "geral — os gatos caem de pé" },
        { at: t8e, kind: "detalhe", pose: { x: 500, y: 640, zoom: 0.7 }, to: { x: 500, y: 650, zoom: 0.74 }, label: "geral — e tudo apaga" },
      ],
      actorFx: Object.fromEntries(srcs.map((id, i) => [id, {
        pivot: PIVOT, spin: (t: number) => spinAt(t, CAMPO_DYNAMOS.indexOf(front[i])), overlay: (t: number) => toastOnBack(butter(t)), clones: cloneList(i),
      } satisfies ActorFx])),
      under: (t) => cityWindows(lightsOn(t)),
      over: (t) => (t > off + 0.3 ? `<rect x="-1400" y="-900" width="3800" height="3200" fill="#04050e" opacity="${(0.45 * ramp(t, off + 0.3, off + 0.6)).toFixed(2)}"/>` : ""),
    }, ep);
    cue(ep, [
      { at: T.g8, type: "noite", dur: T.g9 - T.g8, gain: 0.4 }, { at: T.g8, type: "dinamoMuitos", dur: fall0 - T.g8 + 0.3, gain: 0.6 },
      { at: on0, type: "cidadeAcende", dur: 1.2, gain: 0.7 }, { at: t8b + 0.3, type: "festa", gain: 0.45 },
      { at: dry0, type: "rangido", dur: dry1 - dry0 + 0.4, gain: 0.5 },
      ...[0, 1, 2, 3, 4].map((k) => ({ at: r3(fall0 + k * 0.08 + 0.35), type: "pousoGato", gain: 0.5 })),
      { at: off, type: "apagao", gain: 0.85 },
    ]);
  }

  // ---------------------------------------------------------------- 9. mais manteiga? os gatos não deixam; o pão cai de novo (g9 → g10)
  {
    const t9b = r3(w(15, "mas") - 0.1);
    const t9c = r3(S(16) - 0.1);
    const t9d = r3(S(17) - 0.08);
    const slip = r3(S(16) + 0.15);
    const splat = r3(w(17, "baixo") + 0.02);
    const tx = C.tableX - 80;
    const tx0 = C.tableX - 260, ty0 = C.tableTop - 24, tx1 = C.tableX - 420, ty1 = FLOOR - 8;
    scene({
      id: "g9", set: cozinha, start: T.g9, end: T.g10,
      actors: [
        { id: "telC", x: tx, face: "left" },
        { id: "gato", x: C.tableX + 60, y: C.tableTop - 16, scale: CAT, face: "left" },
        { id: "gatoP", x: C.tableX + 250, y: C.tableTop - 16, scale: CAT, face: "left" },
        { id: "gatoC", x: C.tableX + 600, scale: CAT, face: "left" },
      ],
      acting: [
        view("telC", T.g9, "half", 0), ...ex("telC", T.g9, "convencido", 0), gest("telC", T.g9 + 0.1, "telLean", 1.6),
        ...["gato", "gatoP", "gatoC"].flatMap((id, i) => [
          play(id, T.g9, "sit", { layer: 2, fadeIn: 0.01, duration: 20 }), emo(id, T.g9, "neutral", 0),
          emo(id, t9b + 0.05 * i, "angry", 0.12), play(id, t9b + 0.05 * i, "rear", { layer: 3, fadeIn: 0.08, fadeOut: 0.2, duration: 1.0 }),
          fx(t9b + 0.1 + 0.05 * i, { actor: id, type: "anger", anchor: "head" }),
        ]),
        face("telC", t9b, "right"), look("telC", t9b, "gato"), ...ex("telC", t9b + 0.1, "susto", 0.12), gest("telC", t9b + 0.1, "telBackAway", 1.2),
        face("telC", t9c, "left"), look("telC", t9c, [tx1, ty1]), ...ex("telC", t9c, "confuso", 0.2),
        ...ex("telC", splat + 0.05, "careta", 0.15), gest("telC", splat + 0.1, "telHandMouth", 1.2),
      ],
      shots: [
        { at: T.g9, kind: "medio", on: ["telC"], offsetX: -80, label: "médio — o Tel tenta passar mais manteiga" },
        { at: t9b, kind: "detalhe", pose: { x: C.tableX + 160, y: C.tableTop - 150, zoom: 1.6 }, to: { x: C.tableX + 170, y: C.tableTop - 140, zoom: 1.7 }, label: "detalhe — os gatos não deixam: chiado!" },
        { at: t9c, kind: "close", on: ["telC"], label: "close — \"E o pão?\"" },
        { at: t9d, kind: "detalhe", pose: { x: tx1 + 40, y: ty1 - 140, zoom: 2.0 }, to: { x: tx1 + 40, y: ty1 - 130, zoom: 2.15 }, label: "detalhe — caiu com a manteiga pra baixo, de novo" },
      ],
      over: (t) => {
        const knife = t < t9b ? `<g transform="translate(${tx0 + 40} ${ty0 - 40}) rotate(${-30 + 20 * Math.sin(t * 9)})"><rect x="-4" y="-60" width="10" height="60" fill="#c8ccd6" stroke="#2b2330" stroke-width="2"/><rect x="-6" y="0" width="14" height="40" rx="4" fill="#8a5a2c"/></g>` : "";
        if (t < slip) return toast(tx0, ty0, 0, 1) + knife;
        if (t < splat) {
          const u = (t - slip) / (splat - slip);
          return toast(lerp(tx0, tx1, u), lerp(ty0, ty1, Math.min(1, u * u * 1.2)), lerp(0, 180, u), 1);
        }
        return toastSplat(tx1, ty1, 1);
      },
    }, ep);
    cue(ep, [
      { at: T.g9, type: "cozinha", dur: T.g10 - T.g9, gain: 0.4 }, { at: T.g9 + 0.3, type: "faca", gain: 0.4 },
      { at: t9b, type: "chiado", gain: 0.75 }, { at: t9b + 0.1, type: "chiado", gain: 0.55 },
      { at: slip, type: "whooshLento", dur: splat - slip, gain: 0.4 }, { at: splat, type: "splat", gain: 0.8 }, { at: splat + 0.3, type: "fracasso", gain: 0.45 },
    ]);
  }

  // ---------------------------------------------------------------- 10. o fiscal da luz (g10 → g11)
  {
    const t10b = r3(w(18, "Por") - 0.15);
    const t10c = r3(w(18, "relógio") - 0.1);
    const spin = spinFrom(T.g10, 650, 650, T.g10 + 1);
    scene({
      id: "g10", set: quintal, start: T.g10, end: T.g11,
      actors: [
        { id: "gatoP", x: Q.dynX, y: DYN_FEET, scale: CAT, face: "left" },
        { id: "telC", x: Q.dynX - 380, face: "left" },
        { id: "fiscal", x: -1300, face: "right" },
      ],
      acting: [
        play("gatoP", T.g10, "jump", { layer: 2, duration: 10, fadeIn: 0.01 }), emo("gatoP", T.g10, "surprised", 0),
        view("fiscal", T.g10, "half", 0), ...ex("fiscal", T.g10, "desconfianca", 0), walk("fiscal", T.g10 + 0.05, Q.meterX + 260, t10b - T.g10 - 0.1, "telWalk"),
        view("telC", T.g10, "half", 0), ...ex("telC", T.g10, "semGraca", 0), look("telC", T.g10 + 0.4, "fiscal"),
        gest("fiscal", t10b, "telAccuse", 1.6), say("fiscal", w(18, "Por"), "Por que o seu relógio de luz tá rodando ao contrário?", r3(E(18) - w(18, "Por"))),
        look("fiscal", t10b, [Q.meterX, Q.meterY]), fx(t10c + 0.6, { actor: "fiscal", type: "question" }),
      ],
      shots: [
        { at: T.g10, kind: "detalhe", pose: { x: -900, y: FLOOR - 430, zoom: 1.0 }, to: { x: -620, y: FLOOR - 430, zoom: 1.0 }, label: "inteiro — aparece o fiscal da luz" },
        { at: t10b, kind: "medio", on: ["fiscal"], offsetX: -60, label: "médio — \"Por que o seu relógio de luz...\"" },
        { at: t10c, kind: "detalhe", pose: { x: Q.meterX, y: Q.meterY - 10, zoom: 3.2 }, to: { x: Q.meterX, y: Q.meterY - 10, zoom: 3.45 }, label: "detalhe — o relógio de luz rodando ao contrário" },
      ],
      actorFx: {
        gatoP: { pivot: PIVOT, spin, overlay: butterOn() },
        fiscal: { overlay: () => clipboard(70, -300, -12, 0.9) },
      },
      under: (t) => meter(Q.meterX, Q.meterY, -t * 900, t > t10c - 0.2),
      over: (t) => dynamoHub(Q.dynX + 190, Q.axleY, t * 650, 0.6) + spinLines(Q.dynX, Q.axleY, 180, t) + bulb(bulbX, bulbY, 1),
    }, ep);
    cue(ep, [
      { at: T.g10, type: "quintal", dur: T.g11 - T.g10, gain: 0.35 }, { at: T.g10, type: "dinamo", dur: T.g11 - T.g10, gain: 0.4 },
      { at: T.g10 + 0.1, type: "passos", dur: t10b - T.g10 - 0.2, rate: 1.9, gain: 0.4 }, { at: t10b - 0.05, type: "suspense", gain: 0.45 },
      { at: t10c, type: "relogio", dur: T.g11 - t10c, gain: 0.6 },
    ]);
  }

  // ---------------------------------------------------------------- 11. o gato de rua (g11 → g12)
  {
    const t11b = r3(w(19, "Tel") - 0.1);
    const put = r3(w(19, "pão"));
    const t11c = r3(w(19, "ligou") - 0.1);
    const catX = Q.dynX + 520;
    scene({
      id: "g11", set: quintal, start: T.g11, end: T.g12,
      actors: [{ id: "telC", x: catX - 260, face: "right" }, { id: "gatoR", x: 2300, scale: CAT, face: "left" }],
      acting: [
        emo("gatoR", T.g11, "curious", 0), walk("gatoR", T.g11 + 0.05, catX, t11b - T.g11 - 0.3, "walk"),
        play("gatoR", t11b - 0.2, "sit", { layer: 2, fadeIn: 0.15, duration: 3 }),
        view("telC", T.g11, "half", 0), ...ex("telC", T.g11 + 0.6, "convencido", 0.2), look("telC", T.g11 + 0.3, "gatoR"),
        gest("telC", t11b + 0.1, "telLean", t11c - t11b), emo("gatoR", put + 0.05, "angry", 0.15),
        // corte: já no dínamo
        setc("gatoR", t11c, "x", Q.dynX), setc("gatoR", t11c, "y", DYN_FEET), play("gatoR", t11c, "jump", { layer: 3, duration: 10, fadeIn: 0.01 }),
        emo("gatoR", t11c, "scared", 0), setc("telC", t11c, "x", Q.dynX + 520), face("telC", t11c, "left"), gest("telC", t11c + 0.05, "telJoy", 1),
      ],
      shots: [
        { at: T.g11, kind: "detalhe", pose: { x: 1750, y: FLOOR - 260, zoom: 1.45 }, to: { x: catX + 120, y: FLOOR - 250, zoom: 1.5 }, label: "inteiro — um gato de rua aparece" },
        { at: t11b, kind: "detalhe", pose: { x: catX - 120, y: FLOOR - 380, zoom: 1.4 }, to: { x: catX - 110, y: FLOOR - 370, zoom: 1.46 }, label: "dois — o Tel coloca o pão nele" },
        { at: t11c, kind: "detalhe", pose: { x: Q.dynX + 60, y: Q.axleY - 20, zoom: 1.8 }, to: { x: Q.dynX + 60, y: Q.axleY - 20, zoom: 1.95 }, label: "detalhe — liga no dínamo: o gato dispara" },
      ],
      actorFx: { gatoR: { pivot: PIVOT, spin: spinFrom(t11c, 600, 1800, t11c + 1.2), overlay: (t) => (t >= put ? toastOnBack(1) : "") } },
      over: (t) => (t >= t11c ? dynamoHub(Q.dynX + 190, Q.axleY, (t - t11c) * 1400, 0.6) + spinLines(Q.dynX, Q.axleY, 190, t, 2) + sparks(Q.dynX, Q.axleY, t, 5, 200) : "") +
        (t >= t11b && t < put ? toast(catX - 60, Q.benchTop - 200 + 150 * ramp(t, t11b, put), 0, 1.1) : "") + bulb(bulbX, bulbY, t >= t11c ? 1 : 0),
    }, ep);
    cue(ep, [
      { at: T.g11, type: "quintal", dur: T.g12 - T.g11, gain: 0.35 }, { at: T.g11 + 0.2, type: "miado", mood: "rouco", gain: 0.5 },
      { at: put - 0.2, type: "fita", gain: 0.5 }, { at: t11c, type: "plug", gain: 0.5 }, { at: t11c + 0.05, type: "dinamoRapido", dur: T.g12 - t11c + 0.5, gain: 0.7 },
    ]);
  }

  // ---------------------------------------------------------------- 12. girou tão rápido que foi parar fora da Terra (g12 → g13)
  {
    const lift = r3(w(20, "rápido"));
    const t12b = r3(w(20, "foi") - 0.08);
    scene({
      id: "g12", set: quintal, start: T.g12, end: t12b,
      actors: [
        { id: "gatoR", x: Q.dynX, y: DYN_FEET, scale: CAT, face: "left" },
        { id: "telC", x: Q.dynX + 520, face: "left" }, { id: "fiscal", x: Q.dynX - 560, face: "right" },
      ],
      acting: [
        play("gatoR", T.g12, "jump", { layer: 2, duration: 10, fadeIn: 0.01 }), emo("gatoR", T.g12, "scared", 0),
        setc("gatoR", lift, "y", -900, t12b - lift),
        view("telC", T.g12, "half", 0), ...ex("telC", T.g12, "susto", 0), view("fiscal", T.g12, "half", 0), ...ex("fiscal", T.g12, "susto", 0),
        look("telC", lift, [Q.dynX, 200]), look("fiscal", lift, [Q.dynX, 200]), ...ex("telC", lift + 0.1, "choque", 0.12), ...ex("fiscal", lift + 0.1, "choque", 0.12),
        gest("fiscal", lift + 0.1, "telStartle", 1), shake(T.g12 + 0.1, lift - T.g12, 6),
      ],
      shots: [{ at: T.g12, kind: "detalhe", pose: { x: Q.dynX, y: FLOOR - 560, zoom: 0.78 }, to: { x: Q.dynX, y: FLOOR - 640, zoom: 0.78 }, label: "geral — o gato gira tão rápido que decola" }],
      actorFx: { gatoR: { pivot: PIVOT, spin: spinFrom(T.g12, 1800, 2600, T.g12 + 1), overlay: butterOn() } },
      over: (t) => dynamoHub(Q.dynX + 190, Q.axleY, t * 2200, 0.6) + (t < lift + 0.1 ? spinLines(Q.dynX, Q.axleY, 200, t, 3) + sparks(Q.dynX, Q.axleY, t, 6, 220) : "") + bulb(bulbX, bulbY, 1),
    }, ep);
    scene({
      id: "g12b", set: espaco, start: t12b, end: T.g13,
      actors: [{ id: "gatoR", x: 520, y: 2400, scale: 1.7, face: "left" }],
      acting: [
        play("gatoR", t12b, "jump", { layer: 2, duration: 10, fadeIn: 0.01 }), emo("gatoR", t12b, "surprised", 0),
        setc("gatoR", t12b, "y", 700, T.g13 - t12b), setc("gatoR", t12b, "x", 640, T.g13 - t12b),
      ],
      shots: [{ at: t12b, kind: "detalhe", pose: { x: 560, y: 1350, zoom: 0.8 }, to: { x: 590, y: 1050, zoom: 0.84 }, label: "geral — foi parar fora da Terra!" }],
      actorFx: { gatoR: { pivot: PIVOT, spin: spinFrom(t12b, 1500, 1500, t12b + 1), overlay: butterOn() } },
    }, ep);
    cue(ep, [
      { at: T.g12, type: "dinamoRapido", dur: lift - T.g12 + 0.2, gain: 0.7 }, { at: lift, type: "foguete", dur: 1.4, gain: 0.8 },
      { at: t12b, type: "espaco", dur: T.g13 - t12b, gain: 0.55 }, { at: t12b + 0.2, type: "miado", mood: "longe", gain: 0.4 },
    ]);
  }

  // ---------------------------------------------------------------- 13. a primeira usina movida a gato. Quer uma? (g13 → fim)
  {
    const t13b = r3(w(21, "movida") - 0.1);
    const t13c = r3(S(22) - 0.1);
    const black = r3(E(22) + 0.55);
    const catX = Q.benchX + 40;
    scene({
      id: "g13", set: quintal, start: T.g13, end: T.end,
      actors: [
        { id: "gatoP", x: Q.dynX, y: DYN_FEET, scale: CAT, face: "right" },
        { id: "gato", x: catX, y: Q.benchTop, scale: CAT, face: "right" },
        { id: "telC", x: Q.dynX - 430, face: "right" },
      ],
      acting: [
        play("gatoP", T.g13, "jump", { layer: 2, duration: 10, fadeIn: 0.01 }), emo("gatoP", T.g13, "happy", 0),
        play("gato", T.g13, "sit", { layer: 2, fadeIn: 0.01, duration: 10 }), emo("gato", T.g13, "smug", 0),
        view("telC", T.g13, "half", 0), ...ex("telC", T.g13, "convencido", 0), gest("telC", T.g13 + 0.2, "telPointSlow", 2.2),
        view("gato", t13c - 0.05, "front", 0), emo("gato", t13c, "smug", 0.15), play("gato", t13c + 0.1, "nod", { layer: 3, fadeIn: 0.1, duration: 0.8 }),
      ],
      shots: [
        { at: T.g13, kind: "detalhe", pose: { x: Q.dynX + 80, y: FLOOR - 420, zoom: 0.98 }, to: { x: Q.dynX + 100, y: FLOOR - 430, zoom: 1.04 }, label: "geral — a primeira usina de luz movida a gato" },
        { at: t13b, kind: "detalhe", pose: { x: Q.dynX, y: Q.axleY - 30, zoom: 2.0 }, to: { x: Q.dynX, y: Q.axleY - 30, zoom: 2.15 }, label: "detalhe — o gato girando com o pão" },
        { at: t13c, kind: "detalhe", pose: { x: catX, y: Q.benchTop - 190, zoom: 2.5 }, to: { x: catX, y: Q.benchTop - 190, zoom: 2.65 }, label: "close — o gato encara a câmera: \"Quer uma?\"" },
      ],
      actorFx: { gatoP: { pivot: PIVOT, spin: spinFrom(T.g13, 650, 650, T.g13 + 1), overlay: butterOn() } },
      under: () => usinaSign(Q.dynX - 40, FLOOR - 760),
      over: (t) => dynamoHub(Q.dynX + 190, Q.axleY, t * 650, 0.6) + spinLines(Q.dynX, Q.axleY, 180, t) + bulb(bulbX, bulbY, 1),
      screen: blackScreen(black),
    }, ep);
    cue(ep, [
      { at: T.g13, type: "quintal", dur: black - T.g13, gain: 0.35 }, { at: T.g13, type: "dinamo", dur: t13c - T.g13, gain: 0.4 },
      { at: T.g13 + 0.2, type: "festa", gain: 0.4 }, { at: t13c + 0.05, type: "miado", mood: "convencido", gain: 0.6 }, { at: black, type: "silencio" },
    ]);
  }
  return ep;
}

/** A tampa e a luz da panela por cima do escuro (a panela é a única coisa acesa). */
function riceCookerTop(x: number, y: number, t: number): string {
  return riceCooker(x, y, 1, t);
}

/** Placa "USINA DE GATO" na cerca. */
function usinaSign(x: number, y: number): string {
  return `<g transform="translate(${x} ${y}) rotate(-3)"><rect x="-230" y="-60" width="460" height="120" rx="10" fill="#fff4d8" stroke="#2b2330" stroke-width="5"/>
    <text x="0" y="-8" text-anchor="middle" font-family="DejaVu Sans" font-weight="800" font-size="44" fill="#d8302a">USINA DE</text>
    <text x="0" y="40" text-anchor="middle" font-family="DejaVu Sans" font-weight="800" font-size="44" fill="#2b2330">GATO ⚡</text>
    <path d="M-180 60 V160 M180 60 V160" stroke="#8a5a2c" stroke-width="14"/></g>`;
}

export const GATO = gatoEpisode();
export const GATO_CAST = ["tel", "telC", "fiscal", "cida", "gato", "gatoP", "gatoC", "gatoB", "gatoR"];

export const SCENE_INFO: Record<string, { title: string; description: string }> = {
  g1: { title: "O gato cai de pé", description: "No quintal, o Tel segura o gato de cabeça pra baixo e solta: ele vira no ar e cai de pé." },
  g2: { title: "O pão com manteiga", description: "Na cozinha o Tel esbarra no pão: ele cai girando e bate no chão com a manteiga pra baixo." },
  g3: { title: "O cientista", description: "O Tel volta de jaleco e óculos de cientista e gruda o pão nas costas do gato." },
  g4: { title: "Girando no ar", description: "Ele solta os dois: o gato para no ar, balança e começa a girar sem parar." },
  g5: { title: "O dínamo", description: "O gato no dínamo de madeira; o Tel liga a lâmpada, ela acende e ele joga a conta de luz fora." },
  g6: { title: "Só a panela", description: "A casa escura: um gato só dá pra ligar a panela de arroz." },
  g7: { title: "A vizinhança", description: "O Tel passa pela rua com gatos atrás dele; Dona Cida empresta a gata dela." },
  g8: { title: "Mil gatos", description: "O morro cheio de dínamos com gatos girando; a cidade acende. A manteiga acaba, os gatos caem de pé e tudo apaga." },
  g9: { title: "Os gatos não deixam", description: "O Tel tenta passar mais manteiga, os gatos chiam; o pão cai com a manteiga pra baixo de novo." },
  g10: { title: "O fiscal", description: "O fiscal da luz chega e pergunta por que o relógio de luz está rodando ao contrário." },
  g11: { title: "O gato de rua", description: "Um gato de rua aparece; o Tel põe o pão nele e liga no dínamo: ele dispara." },
  g12: { title: "Fora da Terra", description: "O gato gira tão rápido que decola do quintal" },
  g12b: { title: "Espaço", description: "e vai parar no espaço, girando por cima da Terra." },
  g13: { title: "A usina", description: "A primeira usina de luz movida a gato; o gato encara a câmera: \"Quer uma?\"" },
};

export const MUSIC = [
  { from: 0, to: T.g5, mood: "curiosa e brincalhona" },
  { from: T.g5, to: T.g9, mood: "invenção e festa" },
  { from: T.g9, to: T.g12, mood: "confusão" },
  { from: T.g12, to: T.end, mood: "final triunfal" },
];
