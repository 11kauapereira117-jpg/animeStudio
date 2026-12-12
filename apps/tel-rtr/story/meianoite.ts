/**
 * Episódio "A cidade que dorme à meia-noite" / „Die Stadt, die um Mitternacht einschläft" (Universo Tel).
 *
 * Duas versões oficiais com os mesmos cenários, personagens e animações: cada uma segue os tempos da
 * sua narração (story/meianoite[.de].narration.json). As frases têm a mesma ordem nas duas línguas,
 * então as cenas são as mesmas; os momentos dentro de cada frase vêm das palavras de cada língua (K).
 * A única cena diferente é a 2: no Brasil o Rui dorme com um sorvete derretendo na mão; na Alemanha o
 * Seu Bento dorme no meio da separação do lixo, com uma garrafa na mão diante das lixeiras coloridas.
 *
 * Personagens: Tel, Dona Lia, Dona Cida, Seu Bento, Rui, Bia, Nina, Seu Otávio e o gato Bolinho.
 */
import type { ActionDef } from "@anime-studio/core";
import { EXPR, expr } from "../engine/acting";
import type { ActorClone, ActorFx, SceneFx } from "../engine/post";
import type { ActorDef, SceneStory, Timings } from "../engine/production";
import type { ShotDef } from "../engine/shots";
import {
  FLOOR, TORRE, type Lang, bairroNoite, bolhaSonho, escuro, garrafa, janelasAcesas, lixeiras, lixeirasLargura, olhosNoEscuro,
  pocaSorvete, pote, pracaNoite, quartoNoite, relogioDigital, sorvete, zzz,
} from "../engine/sets_meianoite";
import ptJson from "./meianoite.narration.json";
import deJson from "./meianoite.de.narration.json";

export type { Lang };
const r3 = (x: number) => +x.toFixed(3);
const mid = (a: number, b: number) => r3((a + b) / 2);
const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const ramp = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** Palavras-âncora de cada língua (frase, palavra[, ocorrência]). */
const K = {
  pt: {
    dorme: [0, "todo"], meia: [0, "meia-noite"], onde: [1, "Onde"], rua: [1, "rua..."], especial: [1, "até"],
    menos: [2, "menos"], minutos: [3, "contando"], janela: [5, "viu"], olhos: [5, "olhos"],
    cida: [6, "Cida,"], bento: [6, "Bento,"], rui: [6, "Rui..."], mae: [6, "mãe"],
    pes: [8, "na"], lixo: [8, "escondido"], fila: [9, "todos"], bolinho: [10, "Bolinho."], gato: [10, "gato"],
    miou: [11, "miou"], curvou: [11, "curvou."], sonho: [12, "sonho..."], pote: [12, "pote."], grito: [13, "\"Bolinho?!\""],
    cabecas: [14, "cabeças"], fechados: [14, "olhos"], falou: [15, "falou,"],
  },
  de: {
    dorme: [0, "Einfach"], meia: [0, "Mitternacht"], onde: [1, "Auf"], rua: [1, "Straße..."], especial: [1, "sogar"],
    menos: [2, "außer"], minutos: [3, "zählte"], janela: [5, "wie"], olhos: [5, "geschlossenen"],
    cida: [6, "Cida,"], bento: [6, "Bento,"], rui: [6, "Rui..."], mae: [6, "Mutter."],
    pes: [8, "hinterher,"], lixo: [8, "versteckt"], fila: [9, "stellten"], bolinho: [10, "Bolinho."], gato: [10, "Kater."],
    miou: [11, "miaute"], curvou: [11, "verbeugten"], sonho: [12, "Traum..."], pote: [12, "Glas."], grito: [13, "„Bolinho?!\""],
    cabecas: [14, "Köpfe"], fechados: [14, "geschlossenen"], falou: [15, "sprach"],
  },
} as const satisfies Record<Lang, Record<string, readonly [number, string]>>;

type A = ActionDef;
const act = (o: Record<string, unknown>) => ({ ...o, at: r3(o.at as number) }) as unknown as A;
const ex = (actor: string, at: number, e: keyof typeof EXPR, d = 0.22) => expr(actor, r3(at), e, d);
const emo = (actor: string, at: number, value: string | Record<string, number>, duration = 0.2) => act({ at, actor, action: "pose", control: "emotion", value, duration });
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

/** Um morador dormindo em pé: olhos fechados e cabeça caída (sem piscar: o olho fica no "sono"). */
const dorme = (id: string, at: number, d = 0.5): A[] => [emo(id, at, "sleep", d), act({ at, actor: id, action: "pose", control: "faceFx", value: "none", duration: 0.1 }), gest(id, at, "telDoze", 40, { fadeIn: d, fadeOut: 0.2 })];
/** Sonâmbulo: olhos fechados, braços para a frente, andando devagar até x. */
const sonambulo = (id: string, at: number, x: number | null, duration: number): A[] => [
  emo(id, at, "sleep", 0.3), gest(id, at, "telSleepwalk", 60, { fadeIn: 0.4, fadeOut: 0.2 }),
  ...(x === null ? [] : [walk(id, at + 0.05, x, duration)]),
];

const CAT = 1.7;
/** Olho do gato sentado de lado (olhando para a direita), em relação aos pés, medido no quadro. */
const CAT_EYE: [number, number] = [63, -200];
const PIVOT: [number, number] = [0, -70];
const NOITE_AMB = "noite";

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
  lang: Lang;
  timings: Timings;
  stories: SceneStory[];
  fx: Record<string, SceneFx>;
  sfx: SoundCue[];
  duration: number;
  end: number;
  sceneInfo: Record<string, { title: string; description: string }>;
  music: { from: number; to: number; mood: string }[];
}

export function meianoiteEpisode(lang: Lang): Episode {
  const TIMINGS = (lang === "de" ? deJson : ptJson) as unknown as Timings;
  const L = TIMINGS.lines;
  const clean = (s: string) => s.toLowerCase().replace(/[.,;:!?…"„“]/g, "");
  const w = (i: number, word: string, nth = 1): number => {
    let k = 0;
    for (const x of L[i].words) if (clean(x.w) === clean(word) && ++k === nth) return x.start;
    throw new Error(`[${lang}] palavra "${word}" não está na frase ${i}: ${L[i].text}`);
  };
  const kw = (k: keyof (typeof K)["pt"]) => {
    const [i, word] = K[lang][k];
    return w(i, word);
  };
  const S = (i: number) => L[i].start;
  const E = (i: number) => L[i].end;
  const g = (i: number) => mid(E(i - 1), S(i)); // fronteira antes da frase i

  const ep: Episode = { lang, timings: TIMINGS, stories: [], fx: {}, sfx: [], duration: 0, end: 0, sceneInfo: {}, music: [] };
  const cue = (list: SoundCue[]) => ep.sfx.push(...list.map((c) => ({ ...c, at: r3(c.at), ...(c.dur !== undefined ? { dur: r3(c.dur) } : {}) })));
  const info = (id: string, title: string, description: string) => (ep.sceneInfo[id] = { title, description });
  function scene(s: SceneSpec): void {
    const loc = (t: number) => r3(t - s.start);
    const gg = <R>(fn?: (t: number) => R) => (fn ? (t: number) => fn(t + s.start) : undefined);
    ep.stories.push({
      id: s.id, set: s.set, start: s.start, end: s.end, actors: s.actors,
      acting: s.acting.map((a) => ({ ...a, at: Math.max(0, loc((a as { at: number }).at)) }) as A),
      shots: s.shots.map((sh) => ({ ...sh, at: Math.max(0, loc(Math.round(sh.at * 30) / 30)) })),
    });
    const actors = s.actorFx
      ? Object.fromEntries(Object.entries(s.actorFx).map(([id, f]) => [id, { ...f, overlay: gg(f.overlay), spin: gg(f.spin), clones: gg(f.clones), hide: gg(f.hide) } as ActorFx]))
      : undefined;
    ep.fx[s.id] = {
      ...(s.under ? { under: gg(s.under) } : {}), ...(s.over ? { over: gg(s.over) } : {}), ...(s.screen ? { screen: gg(s.screen) } : {}), ...(actors ? { actors } : {}),
    };
  }

  const END = r3(E(17) + 1.0);
  const BLACK = r3(E(17) + 0.45);

  // ============================================================== 1. meia-noite em ponto: o relógio da praça
  const t1b = r3(kw("dorme") - 0.12);
  {
    const strike = r3(kw("meia") + 0.05);
    scene({
      id: "m1", set: pracaNoite, start: 0, end: t1b, actors: [], acting: [],
      shots: [
        { at: 0, kind: "detalhe", pose: { x: TORRE.x, y: TORRE.clockY + 10, zoom: 2.6 }, to: { x: TORRE.x, y: TORRE.clockY + 30, zoom: 2.2 }, label: "detalhe — o relógio da praça bate meia-noite" },
        { at: r3(strike + 0.7), kind: "detalhe", pose: { x: 640, y: 700, zoom: 0.62 }, to: { x: 660, y: 720, zoom: 0.66 }, label: "geral — a praça vazia, à noite" },
      ],
      under: (t) => clockHands(t >= strike ? 0 : 1 - ramp(t, 0, strike)),
    });
    cue([{ at: 0, type: NOITE_AMB, dur: t1b, gain: 0.45 }, { at: 0.1, type: "tique", dur: strike - 0.1, gain: 0.5 }, { at: strike, type: "sino", gain: 0.7 }, { at: strike + 1.3, type: "sino", gain: 0.45 }]);
    info("m1", "Meia-noite", "O relógio da praça chega à meia-noite e bate; a praça está vazia.");
  }

  // ============================================================== 1b. todo mundo cai no sono ao mesmo tempo (bairro)
  const g2 = g(1);
  {
    const sleep = r3(t1b + 0.25);
    const off = (x: number) => (t: number) => 1 - ramp(t, sleep + ((x + 1300) / 4000) * 0.9, sleep + ((x + 1300) / 4000) * 0.9 + 0.12);
    scene({
      id: "m1b", set: bairroNoite, start: t1b, end: g2,
      actors: [{ id: "cida", x: 380, face: "right" }, { id: "bento", x: 720, face: "left" }, { id: "nina", x: 1080, face: "left" }],
      acting: [
        view("cida", t1b, "q24", 0), view("bento", t1b, "q24", 0), view("nina", t1b, "half", 0),
        ...ex("cida", t1b, "tranquila", 0), ...ex("bento", t1b, "tranquila", 0), ...ex("nina", t1b, "tranquila", 0),
        say("cida", t1b + 0.02, "e aí eu falei pra ela", 0.35), gest("cida", t1b, "telAsk", 0.5),
        ...dorme("cida", sleep), ...dorme("bento", sleep + 0.08), ...dorme("nina", sleep + 0.14),
      ],
      shots: [
        { at: t1b, kind: "detalhe", pose: { x: 550, y: FLOOR - 380, zoom: 1.75 }, to: { x: 550, y: FLOOR - 370, zoom: 1.82 }, label: "dois — Dona Cida conversando com o Seu Bento... e dormem no meio da frase" },
        { at: r3(sleep + 1.0), kind: "detalhe", pose: { x: 700, y: 1080, zoom: 0.62 }, to: { x: 720, y: 1090, zoom: 0.66 }, label: "geral — as luzes da rua apagam uma a uma" },
      ],
      under: (t) => janelasAcesas((x) => off(x)(t)),
      over: (t) => (t > sleep + 0.3 ? zzz(430, 1020, t, 1, 0) + zzz(770, 1040, t, 1, 1) + zzz(1110, 1180, t, 0.8, 2) : ""),
    });
    cue([{ at: t1b, type: NOITE_AMB, dur: g2 - t1b, gain: 0.45 }, { at: t1b, type: "murmurio", dur: 0.5, gain: 0.35 }, { at: sleep + 0.1, type: "ronco", dur: g2 - sleep, gain: 0.5 }, { at: sleep + 0.5, type: "apagaLuz", gain: 0.4 }]);
    info("m1b", "Todo mundo dorme", "Dona Cida, o Seu Bento e a Nina caem no sono no meio da conversa; as janelas apagam.");
  }

  // ============================================================== 2. onde estiver: na rua... e o caso especial (sorvete / lixo)
  const g3 = g(2);
  {
    const tSp = r3(kw("especial") - 0.12);
    const pt = lang === "pt";
    // Brasil: Rui dorme em pé com a casquinha derretendo. Alemanha: o Seu Bento dorme separando o lixo.
    const who = pt ? "rui" : "bento";
    const sx = 260; // onde o personagem especial está
    const BIN_X = sx + 130;
    scene({
      id: "m2", set: bairroNoite, start: g2, end: g3,
      actors: [
        { id: "otavio", x: 2700, face: "left" }, { id: "bia", x: 3000, face: "left" },
        { id: who, x: sx, face: "right" },
      ],
      acting: [
        ...dorme("otavio", g2, 0), ...dorme("bia", g2, 0), ...dorme(who, g2, 0), view(who, g2, "q24", 0),
        view("otavio", g2, "half", 0), view("bia", g2, "half", 0),
      ],
      shots: [
        { at: g2, kind: "detalhe", pose: { x: 2840, y: 1100, zoom: 0.95 }, to: { x: 2860, y: 1110, zoom: 1.0 }, label: "geral — na rua, gente dormindo em pé debaixo do poste" },
        pt ? { at: tSp, kind: "medio", on: [who], offsetX: 60, label: "médio — o Rui dorme com o sorvete derretendo na mão" } : { at: tSp, kind: "detalhe", pose: { x: sx + 300, y: FLOOR - 360, zoom: 1.5 }, to: { x: sx + 300, y: FLOOR - 360, zoom: 1.56 }, label: "médio — o Seu Bento dorme no meio da separação do lixo" },
      ],
      under: () => (pt ? "" : lixeiras(BIN_X, FLOOR + 10, "de", 0.95)),
      over: (t) => {
        const z = zzz(2700 + 20, 1000, t, 1, 0) + zzz(3000 + 20, 1000, t, 1, 2) + zzz(sx + 20, 990, t, 1, 1);
        if (pt) {
          const melt = ramp(t, tSp, g3);
          return z + sorvete(sx + 110, FLOOR - 430, melt, 20) + pocaSorvete(sx + 130, FLOOR + 6, ramp(t, tSp + 0.4, g3));
        }
        return z + garrafa(sx + 50, FLOOR - 250, 18, 1.1);
      },
    });
    cue([{ at: g2, type: NOITE_AMB, dur: g3 - g2, gain: 0.45 }, { at: g2, type: "ronco", dur: g3 - g2, gain: 0.45 }, ...(pt ? [{ at: tSp + 0.5, type: "pingo", gain: 0.5 }, { at: tSp + 1.0, type: "pingo", gain: 0.45 }] : [{ at: tSp + 0.3, type: "garrafa", gain: 0.45 }])]);
    info("m2", "Onde estiver", pt ? "Gente dormindo em pé na rua; o Rui dorme com a casquinha derretendo." : "Gente dormindo em pé na rua; o Seu Bento dorme no meio da separação do lixo, com uma garrafa na mão.");
  }

  // ============================================================== 3. todo mundo... menos o Tel (quarto)
  const g4 = g(3);
  {
    const tMenos = r3(kw("menos") - 0.15);
    scene({
      id: "m3", set: quartoNoite, start: g3, end: g4,
      actors: [{ id: "tel", x: -620, face: "right" }],
      acting: [view("tel", g3, "front", 0), ...ex("tel", g3, "neutro", 0), ...ex("tel", tMenos + 0.1, "surpresa", 0.12)],
      shots: [
        { at: g3, kind: "detalhe", pose: { x: -680, y: 600, zoom: 1.5 }, to: { x: -680, y: 610, zoom: 1.6 }, label: "detalhe — pela janela, a cidade toda apagada" },
        { at: tMenos, kind: "close", on: ["tel"], label: "close — menos o Tel: olhos arregalados" },
      ],
    });
    cue([{ at: g3, type: "quarto", dur: g4 - g3, gain: 0.45 }, { at: tMenos, type: "plim", gain: 0.55 }]);
    info("m3", "Menos o Tel", "Pela janela a cidade apagada; o Tel, no quarto, de olhos arregalados.");
  }

  // ============================================================== 4. acordado contando os minutos (o Bolinho de olhos abertos no escuro)
  const g5 = g(4);
  const CAT_Q = { x: 1180, y: FLOOR };
  {
    const tMin = r3(kw("minutos") - 0.12);
    const tCat = r3(mid(tMin, E(3)) + 0.2);
    scene({
      id: "m4", set: quartoNoite, start: g4, end: g5,
      actors: [{ id: "tel", x: 700, face: "right" }, { id: "gato", x: CAT_Q.x, y: CAT_Q.y, scale: CAT, face: "left" }],
      acting: [
        view("tel", g4, "half", 0), ...ex("tel", g4, "tristeza", 0), gest("tel", g4 + 0.2, "telSad", 4),
        play("gato", g4, "sit", { layer: 2, fadeIn: 0.01, duration: 20 }), emo("gato", g4, "neutral", 0),
      ],
      shots: [
        { at: g4, kind: "medio", on: ["tel"], label: "médio — o Tel acordado, sozinho" },
        { at: tMin, kind: "detalhe", pose: { x: 1480, y: 960, zoom: 2.6 }, to: { x: 1480, y: 960, zoom: 2.75 }, label: "detalhe — o relógio: os minutos passando" },
        { at: tCat, kind: "detalhe", pose: { x: CAT_Q.x - 40, y: FLOOR - 200, zoom: 1.9 }, to: { x: CAT_Q.x - 40, y: FLOOR - 205, zoom: 2.0 }, label: "detalhe — no canto escuro, dois olhinhos abertos (o Bolinho)" },
      ],
      under: (t) => relogioDigital(1480, 965, t < tMin + 0.6 ? "00:01" : t < tMin + 1.3 ? "00:02" : "00:03", 1),
      over: (t) => `<defs><radialGradient id="mnCanto"><stop offset="0.35" stop-color="#02030a" stop-opacity="0.7"/><stop offset="1" stop-color="#02030a" stop-opacity="0"/></radialGradient></defs><ellipse cx="${CAT_Q.x}" cy="${FLOOR - 160}" rx="420" ry="380" fill="url(#mnCanto)"/>` + olhosNoEscuro(CAT_Q.x - CAT_EYE[0] + 2, FLOOR + CAT_EYE[1], t > tCat ? 1 : 0, 0.9),
    });
    cue([{ at: g4, type: "quarto", dur: g5 - g4, gain: 0.45 }, { at: g4, type: "tique", dur: g5 - g4, gain: 0.35 }, { at: tCat, type: "brilhoGato", gain: 0.45 }]);
    info("m4", "Sozinho", "O Tel acordado, contando os minutos no relógio; no canto escuro, os olhos do Bolinho abertos.");
  }

  // ============================================================== 5. um barulho lá fora
  const g6 = g(5);
  {
    const noise = r3(S(4) + (E(4) - S(4)) * 0.7);
    scene({
      id: "m5", set: quartoNoite, start: g5, end: g6,
      actors: [{ id: "tel", x: -300, face: "right" }],
      acting: [view("tel", g5, "half", 0), ...ex("tel", g5, "tristeza", 0), gest("tel", noise, "telStartle", 1), ...ex("tel", noise, "susto", 0.12), face("tel", noise + 0.2, "left"), look("tel", noise + 0.2, [-680, 600])],
      shots: [{ at: g5, kind: "close", on: ["tel"], label: "close — o Tel ouve um barulho e vira para a janela" }],
    });
    cue([{ at: g5, type: "quarto", dur: g6 - g5, gain: 0.4 }, { at: noise - 0.3, type: "passosSonambulos", dur: g6 - noise + 0.6, gain: 0.55 }, { at: noise, type: "susto", gain: 0.45 }]);
    info("m5", "Um barulho", "O Tel ouve passos lá fora e vira para a janela.");
  }

  // ============================================================== 6. da janela: a cidade inteira se levanta... de olhos fechados
  const g7 = g(6);
  const WALKERS = ["cida", "bento", "rui", "otavio", "bia", "nina"] as const;
  {
    const tView = r3(kw("janela") - 0.1);
    const tEyes = r3(kw("olhos") - 0.15);
    scene({
      id: "m6", set: quartoNoite, start: g6, end: tView,
      actors: [{ id: "tel", x: -560, face: "left" }],
      acting: [view("tel", g6, "q112", 0), ...ex("tel", g6, "susto", 0), gest("tel", g6 + 0.1, "telLean", 2)],
      shots: [{ at: g6, kind: "inteiro", on: ["tel"], offsetX: -80, label: "inteiro — o Tel na janela" }],
    });
    const start: Record<string, number> = { cida: -900, bento: -500, rui: -120, otavio: 260, bia: 620, nina: 980 };
    scene({
      id: "m6b", set: bairroNoite, start: tView, end: g7,
      actors: WALKERS.map((id) => ({ id, x: start[id], face: "right" as const })),
      acting: WALKERS.flatMap((id, i) => [
        view(id, tView, "half", 0), ...dorme(id, tView, 0), ...sonambulo(id, tView + 0.3 + i * 0.12, start[id] + 420, g7 - tView), view(id, tEyes - 0.1, "q24", 0.3),
      ]),
      shots: [
        { at: tView, kind: "detalhe", pose: { x: 300, y: 1080, zoom: 0.58 }, to: { x: 380, y: 1080, zoom: 0.6 }, label: "geral — a cidade inteira se levanta" },
        { at: tEyes, kind: "close", on: ["cida"], follow: "cida", label: "close — de olhos fechados" },
      ],
    });
    cue([{ at: g6, type: "quarto", dur: tView - g6, gain: 0.35 }, { at: tView, type: NOITE_AMB, dur: g7 - tView, gain: 0.4 }, { at: tView + 0.3, type: "passosSonambulos", dur: g7 - tView, gain: 0.6 }, { at: tEyes, type: "sobrenatural", gain: 0.5 }]);
    info("m6", "Na janela", "O Tel olha pela janela.");
    info("m6b", "A cidade se levanta", "Os moradores saem andando, braços para a frente... de olhos fechados.");
  }

  // ============================================================== 7. Dona Cida, Seu Bento, Rui... e até a mãe dele
  const g8 = g(7);
  {
    const order = ["cida", "bento", "rui", "mae"] as const;
    const at = [r3(S(6) - 0.15), r3(kw("bento") - 0.1), r3(kw("rui") - 0.1), r3(kw("mae") - 0.25)];
    const x0: Record<string, number> = { cida: -480, bento: -80, rui: 320, mae: 760 };
    scene({
      id: "m7", set: bairroNoite, start: g7, end: g8,
      actors: order.map((id) => ({ id, x: x0[id], face: "right" as const })),
      acting: order.flatMap((id) => [view(id, g7, "q24", 0), ...sonambulo(id, g7, x0[id] + 520, g8 - g7 + 0.5)]),
      shots: order.map((id, i) => ({
        at: i === 0 ? g7 : at[i], kind: "close" as const, on: [id], follow: id,
        label: ["close — Dona Cida, sonâmbula", "close — o Seu Bento", "close — o Rui", "close — e até a mãe dele, a Dona Lia"][i],
      })),
    });
    cue([{ at: g7, type: NOITE_AMB, dur: g8 - g7, gain: 0.4 }, { at: g7, type: "passosSonambulos", dur: g8 - g7, gain: 0.55 }, { at: at[3], type: "impacto", gain: 0.5 }]);
    info("m7", "Todos", "Closes dos sonâmbulos: Dona Cida, Seu Bento, Rui... e a mãe do Tel, Dona Lia.");
  }

  // ============================================================== 8. todos caminhando, sonâmbulos, na direção da praça
  const g9 = g(8);
  const CROWD_SRC = ["cida", "bento", "rui", "mae", "otavio", "bia", "nina"] as const;
  {
    const xs: Record<string, number> = { cida: -200, bento: 100, rui: 420, mae: 700, otavio: -520, bia: 980, nina: 1240 };
    const cloneRow = (src: number) => (t: number): ActorClone[] =>
      [0, 1, 2].map((k) => ({ x: -1100 + src * 330 + k * 120 + (t - g8) * 150, y: FLOOR - 60 - k * 40, s: 1.3 * (0.86 - 0.08 * k), opacity: 0.9 - 0.15 * k }));
    scene({
      id: "m8", set: bairroNoite, start: g8, end: g9,
      actors: CROWD_SRC.map((id) => ({ id, x: xs[id], face: "right" as const })),
      acting: CROWD_SRC.flatMap((id) => [view(id, g8, "half", 0), ...sonambulo(id, g8, xs[id] + 520, g9 - g8 + 0.4)]),
      shots: [{ at: g8, kind: "detalhe", pose: { x: 460, y: 1050, zoom: 0.6 }, to: { x: 640, y: 1050, zoom: 0.62 }, label: "geral — a procissão de sonâmbulos rumo à praça" }],
      actorFx: Object.fromEntries(CROWD_SRC.slice(0, 4).map((id, i) => [id, { clones: cloneRow(i) } satisfies ActorFx])),
    });
    cue([{ at: g8, type: NOITE_AMB, dur: g9 - g8, gain: 0.4 }, { at: g8, type: "passosSonambulos", dur: g9 - g8, gain: 0.7, many: 1 }]);
    info("m8", "A procissão", "Todos andando de olhos fechados na direção da praça.");
  }

  // ============================================================== 9. o Tel vai atrás, na ponta dos pés, escondido atrás das lixeiras
  const g10 = g(9);
  {
    const tPes = r3(kw("pes") - 0.1);
    const tLixo = r3(kw("lixo") - 0.1);
    const binX = 900;
    const BIN_S = 1.7;
    const hideX = binX + 90 * BIN_S; // atrás da primeira lixeira
    const walkDur = tLixo - g9 - 0.1;
    const x0 = r3(hideX - 40 - Math.min(1200, 480 * walkDur)); // o Tel anda ~480 px/s, na ponta dos pés
    const telAt = (t: number) => lerp(x0, hideX - 40, Math.min(1, Math.max(0, (t - g9 - 0.05) / walkDur)));
    const feet = tPes - g9 >= 0.6 && tLixo - tPes >= 0.7; // o plano dos pés só cabe quando a frase dá tempo
    scene({
      id: "m9", set: bairroNoite, start: g9, end: g10,
      actors: [{ id: "tel", x: x0, face: "right" }, { id: "rui", x: 1900, face: "right" }, { id: "mae", x: 2250, face: "right" }],
      acting: [
        view("tel", g9, "half", 0), ...ex("tel", g9, "decidido", 0), walk("tel", g9 + 0.05, hideX - 40, walkDur, "sneak"),
        ...ex("tel", tLixo, "medo", 0.2), look("tel", tLixo, "mae"), setc("tel", tLixo - 0.15, "y", FLOOR + 280, 0.35),
        ...sonambulo("rui", g9, 2700, g10 - g9), ...sonambulo("mae", g9, 3050, g10 - g9),
      ],
      shots: [
        { at: g9, kind: "detalhe", pose: { x: x0 + 150, y: FLOOR - 380, zoom: 1.35 }, to: { x: telAt(feet ? tPes : tLixo) + 150, y: FLOOR - 380, zoom: 1.35 }, label: "inteiro — o Tel sai atrás deles" },
        ...(feet ? [{ at: tPes, kind: "detalhe" as const, pose: { x: telAt(tPes) + 80, y: FLOOR - 120, zoom: 2.2 }, to: { x: telAt(tLixo) + 80, y: FLOOR - 120, zoom: 2.2 }, label: "detalhe — na ponta dos pés" }] : []),
        { at: tLixo, kind: "detalhe", pose: { x: hideX + 260, y: FLOOR - 80, zoom: 1.15 }, to: { x: hideX + 290, y: FLOOR - 80, zoom: 1.2 }, label: "médio — escondido atrás das lixeiras, espiando" },
      ],
      over: () => lixeiras(binX, FLOOR + 290, lang, BIN_S),
    });
    cue([{ at: g9, type: NOITE_AMB, dur: g10 - g9, gain: 0.4 }, { at: g9 + 0.1, type: "passosLeves", dur: tLixo - g9, gain: 0.5 }, { at: g9, type: "passosSonambulos", dur: g10 - g9, gain: 0.35 }, { at: tLixo + 0.1, type: "coracao", dur: g10 - tLixo, bpm: 110, gain: 0.45 }]);
    info("m9", "Atrás das lixeiras", "O Tel vai atrás na ponta dos pés e se esconde atrás das lixeiras.");
  }

  // ============================================================== 10–15. a praça: a fila, o Bolinho, os sonhos, o grito
  const g11 = g(10);
  const LINE_X: Record<string, number> = { otavio: 540, cida: 760, bento: 980, mae: 1200, rui: 1420, bia: 1640, nina: 1840 };
  const LINE = Object.keys(LINE_X);
  const BENCH_X = 2050; // o Tel escondido (atrás do banco da direita)
  const CAT_T = { x: TORRE.x - 30, y: TORRE.ledge };
  const POT = { x: TORRE.x + 180, y: TORRE.ledge };
  const lineClones = (src: number) => (t: number): ActorClone[] =>
    [0, 1].map((k) => ({ x: 640 + src * 300 + k * 140, y: FLOOR - 120 - k * 50, s: 1.3 * (0.8 - 0.07 * k), opacity: 0.85 - 0.15 * k, flip: false }));
  const pracaActors = (telX: number, telY = FLOOR + 210): ActorDef[] => [
    ...LINE.map((id) => ({ id, x: LINE_X[id], face: "left" as const })),
    { id: "gato", x: CAT_T.x, y: CAT_T.y, scale: CAT, face: "right" },
    { id: "tel", x: telX, y: telY, face: "left" },
  ];
  const lineIdle = (at: number): A[] => LINE.flatMap((id) => [view(id, at, "q158", 0), emo(id, at, "sleep", 0), gest(id, at, "telSleepwalk", 60, { fadeIn: 0.01 })]);
  const potFill = { a: 0, b: 0 };
  {
    const tFila = r3(kw("fila") - 0.1);
    scene({
      id: "m10", set: pracaNoite, start: g10, end: g11,
      actors: pracaActors(BENCH_X),
      acting: [
        ...lineIdle(g10), play("gato", g10, "sit", { layer: 2, fadeIn: 0.01, duration: 30 }), emo("gato", g10, "neutral", 0),
        view("tel", g10, "half", 0), ...ex("tel", g10, "medo", 0), setc("tel", g10, "y", FLOOR + 210),
      ],
      shots: [
        { at: g10, kind: "detalhe", pose: { x: 1200, y: 1150, zoom: 0.72 }, to: { x: 1150, y: 1130, zoom: 0.74 }, label: "geral — a praça: todos chegando" },
        { at: tFila, kind: "detalhe", pose: { x: 1000, y: FLOOR - 400, zoom: 1.35 }, to: { x: 1250, y: FLOOR - 400, zoom: 1.4 }, label: "geral — em fila diante da torre do relógio" },
      ],
      actorFx: Object.fromEntries(LINE.slice(0, 4).map((id, i) => [id, { clones: lineClones(i) } satisfies ActorFx])),
      under: () => clockHands(0),
      over: () => bancoFrente(BENCH_X),
    });
    cue([{ at: g10, type: NOITE_AMB, dur: g11 - g10, gain: 0.45 }, { at: g10, type: "vento", dur: g11 - g10, gain: 0.35 }, { at: g10, type: "passosSonambulos", dur: 1.2, gain: 0.4 }]);
    info("m10", "A fila", "Na praça, todos em fila diante da torre do relógio; o Tel escondido atrás do banco.");
  }

  const g12 = g(11);
  {
    const tBol = r3(kw("bolinho") - 0.1);
    const tGato = r3(kw("gato") - 0.1);
    scene({
      id: "m11", set: pracaNoite, start: g11, end: g12,
      actors: pracaActors(BENCH_X),
      acting: [
        ...lineIdle(g11), play("gato", g11, "sit", { layer: 2, fadeIn: 0.01, duration: 30 }), emo("gato", g11, "neutral", 0),
        emo("gato", tGato, "smug", 0.3),
        view("tel", g11, "half", 0), ...ex("tel", g11, "medo", 0), setc("tel", g11, "y", FLOOR + 210),
      ],
      shots: [
        { at: g11, kind: "detalhe", pose: { x: TORRE.x, y: 420, zoom: 1.15 }, to: { x: TORRE.x, y: 160, zoom: 1.15 }, label: "detalhe — a câmera sobe pela torre..." },
        { at: tBol, kind: "detalhe", pose: { x: CAT_T.x, y: CAT_T.y - 150, zoom: 2.0 }, to: { x: CAT_T.x, y: CAT_T.y - 150, zoom: 2.15 }, label: "detalhe — ...e lá no alto está o Bolinho" },
        { at: tGato, kind: "detalhe", pose: { x: CAT_T.x, y: CAT_T.y - 140, zoom: 2.9 }, to: { x: CAT_T.x, y: CAT_T.y - 140, zoom: 3.05 }, label: "close — o gato dele" },
      ],
      under: () => clockHands(0),
      over: (t) => pote(POT.x, POT.y, 0, t, 1),
    });
    cue([{ at: g11, type: NOITE_AMB, dur: g12 - g11, gain: 0.4 }, { at: g11, type: "suspenseSobe", dur: tBol - g11, gain: 0.5 }, { at: tBol, type: "impacto", gain: 0.6 }, { at: tGato + 0.2, type: "miado", mood: "convencido", gain: 0.35 }]);
    info("m11", "O Bolinho", "A câmera sobe pela torre: lá no alto, sentado, está o Bolinho.");
  }

  const g13 = g(12);
  {
    const tMiou = r3(kw("miou") - 0.05);
    const tBow = r3(kw("curvou") - 0.25);
    scene({
      id: "m12", set: pracaNoite, start: g12, end: g13,
      actors: pracaActors(BENCH_X),
      acting: [
        ...lineIdle(g12), play("gato", g12, "sit", { layer: 2, fadeIn: 0.01, duration: 30 }), emo("gato", g12, "smug", 0),
        play("gato", tMiou, "talk", { layer: 3, fadeIn: 0.05, fadeOut: 0.2, duration: 0.7 }), say("gato", tMiou, "miau", 0.6),
        ...LINE.map((id, i) => gest(id, tBow + i * 0.04, "telBow", 30, { layer: 2, fadeIn: 0.25 })),
        view("tel", g12, "half", 0), ...ex("tel", g12, "medo", 0), setc("tel", g12, "y", FLOOR + 210),
      ],
      shots: [
        { at: g12, kind: "detalhe", pose: { x: CAT_T.x, y: CAT_T.y - 150, zoom: 2.4 }, to: { x: CAT_T.x, y: CAT_T.y - 150, zoom: 2.55 }, label: "close — o Bolinho mia uma vez" },
        { at: tBow, kind: "detalhe", pose: { x: 1150, y: 640, zoom: 0.62 }, to: { x: 1150, y: 650, zoom: 0.64 }, label: "geral — e todo mundo se curva" },
      ],
      actorFx: Object.fromEntries(LINE.slice(0, 4).map((id, i) => [id, { clones: lineClones(i) } satisfies ActorFx])),
      under: () => clockHands(0),
      over: (t) => pote(POT.x, POT.y, 0, t, 1) + bancoFrente(BENCH_X),
    });
    cue([{ at: g12, type: NOITE_AMB, dur: g13 - g12, gain: 0.4 }, { at: tMiou, type: "miado", mood: "convencido", gain: 0.75 }, { at: tBow, type: "roupa", gain: 0.5 }, { at: tBow + 0.1, type: "magiaGrave", dur: g13 - tBow, gain: 0.45 }]);
    info("m12", "A reverência", "O Bolinho mia uma vez e todos se curvam diante dele.");
  }

  const g14 = g(13);
  {
    const t0 = r3(S(12) + 0.1);
    const tPote = r3(kw("pote") - 0.6);
    const heads = LINE.map((id) => ({ id, x: LINE_X[id] - 20, y: FLOOR - 330 }));
    const bubbleAt = (k: number, t: number) => {
      const a = t0 + k * 0.42, b = a + 1.6;
      if (t < a) return "";
      const u = Math.min(1, (t - a) / (b - a));
      const h = heads[k % heads.length];
      const x = lerp(h.x, POT.x, ease(u)) + 40 * Math.sin(u * 7 + k);
      const y = lerp(h.y, POT.y - 100, ease(u)) - 120 * Math.sin(Math.PI * u);
      return u < 1 ? bolhaSonho(x, y, 30, k, 1) : "";
    };
    potFill.a = t0 + 1.6;
    potFill.b = g14;
    scene({
      id: "m13", set: pracaNoite, start: g13, end: g14,
      actors: pracaActors(BENCH_X),
      acting: [
        ...lineIdle(g13), ...LINE.map((id) => gest(id, g13, "telBow", 30, { layer: 2, fadeIn: 0.01 })),
        play("gato", g13, "sit", { layer: 2, fadeIn: 0.01, duration: 30 }), emo("gato", g13, "happy", 0),
        view("tel", g13, "half", 0), ...ex("tel", g13, "choque", 0), setc("tel", g13, "y", FLOOR + 210),
      ],
      shots: [
        { at: g13, kind: "detalhe", pose: { x: 1150, y: 650, zoom: 0.62 }, to: { x: 1150, y: 600, zoom: 0.64 }, label: "geral — de cada cabeça sobe um sonho" },
        { at: tPote, kind: "detalhe", pose: { x: (CAT_T.x + POT.x) / 2, y: CAT_T.y - 130, zoom: 2.0 }, to: { x: (CAT_T.x + POT.x) / 2, y: CAT_T.y - 130, zoom: 2.1 }, label: "detalhe — o Bolinho guarda os sonhos num pote" },
      ],
      actorFx: Object.fromEntries(LINE.slice(0, 4).map((id, i) => [id, { clones: lineClones(i) } satisfies ActorFx])),
      under: () => clockHands(0),
      over: (t) => pote(POT.x, POT.y, ramp(t, potFill.a, potFill.b), t, 1) + range(LINE.length * 2).map((k) => bubbleAt(k, t)).join("") + bancoFrente(BENCH_X),
    });
    cue([
      { at: g13, type: NOITE_AMB, dur: g14 - g13, gain: 0.35 }, { at: g13, type: "magiaGrave", dur: g14 - g13, gain: 0.4 },
      ...range(LINE.length * 2).map((k) => ({ at: t0 + k * 0.42, type: "sonho", gain: 0.35 })), ...range(6).map((k) => ({ at: potFill.a + k * 0.5, type: "pote", gain: 0.35 })),
    ]);
    info("m13", "Os sonhos", "Um por um, cada morador entrega um sonho (bolhas brilhantes) e o Bolinho guarda num pote.");
  }

  const g15 = g(14);
  {
    const tGrito = r3(kw("grito") - 0.12);
    scene({
      id: "m14", set: pracaNoite, start: g14, end: g15,
      actors: pracaActors(BENCH_X),
      acting: [
        ...lineIdle(g14), ...LINE.map((id) => gest(id, g14, "telBow", 30, { layer: 2, fadeIn: 0.01 })),
        play("gato", g14, "sit", { layer: 2, fadeIn: 0.01, duration: 30 }), emo("gato", g14, "happy", 0),
        view("tel", g14, "half", 0), ...ex("tel", g14, "decidido", 0), setc("tel", g14, "y", FLOOR + 210), setc("tel", r3(tGrito - 0.35), "y", FLOOR, 0.3),
        gest("tel", tGrito, "telCall", 1.2), say("tel", tGrito, "Bolinho", 0.6), ...ex("tel", tGrito, "susto", 0.12),
      ],
      shots: [
        { at: g14, kind: "detalhe", pose: { x: BENCH_X - 60, y: FLOOR - 380, zoom: 1.75 }, to: { x: BENCH_X - 60, y: FLOOR - 400, zoom: 1.82 }, label: "médio — o Tel não aguenta" },
        { at: r3(tGrito - 0.05), kind: "detalhe", pose: { x: BENCH_X, y: 961, zoom: 4.43 }, to: { x: BENCH_X, y: 961, zoom: 4.5 }, label: "close — \"Bolinho?!\"" },
      ],
      actorFx: Object.fromEntries(LINE.slice(0, 4).map((id, i) => [id, { clones: lineClones(i) } satisfies ActorFx])),
      under: () => clockHands(0),
      over: (t) => pote(POT.x, POT.y, 1, t, 1) + bancoFrente(BENCH_X),
    });
    cue([{ at: g14, type: NOITE_AMB, dur: g15 - g14, gain: 0.35 }, { at: tGrito - 0.35, type: "roupa", gain: 0.5 }, { at: tGrito, type: "susto", gain: 0.6 }]);
    info("m14", "O grito", "O Tel sai de trás do banco e grita: \"Bolinho?!\"");
  }

  const g16 = g(15);
  {
    const tCab = r3(kw("cabecas") - 0.15);
    const tFech = r3(kw("fechados") - 0.15);
    const stop = r3(S(14));
    scene({
      id: "m15", set: pracaNoite, start: g15, end: g16,
      actors: pracaActors(BENCH_X - 100, FLOOR),
      acting: [
        ...lineIdle(g15), ...LINE.map((id, i) => gest(id, g15, "telBow", r3(tCab + 0.05 * i - g15), { layer: 2, fadeIn: 0.01, fadeOut: 0.3 })),
        ...LINE.flatMap((id, i) => [face(id, tCab + 0.05 * i, "right"), view(id, tCab + 0.05 * i, "q24", 0.35)]),
        play("gato", g15, "sit", { layer: 2, fadeIn: 0.01, duration: 30 }), emo("gato", g15, "neutral", 0),
        view("tel", g15, "half", 0), ...ex("tel", g15, "pavor", 0), gest("tel", g15, "telFreeze", 6),
      ],
      shots: [
        { at: g15, kind: "detalhe", pose: { x: 1250, y: 1050, zoom: 0.74 }, to: { x: 1250, y: 1050, zoom: 0.74 }, label: "geral — a praça inteira para" },
        { at: tCab, kind: "detalhe", pose: { x: 1250, y: 1120, zoom: 0.95 }, to: { x: 1300, y: 1110, zoom: 1.0 }, label: "geral — todas as cabeças viram para ele" },
        { at: tFech, kind: "close", on: ["mae"], offsetX: 40, label: "close — ainda de olhos fechados" },
      ],
      actorFx: Object.fromEntries(LINE.slice(0, 4).map((id, i) => [id, { clones: (t: number) => lineClones(i)(t).map((c) => ({ ...c, flip: t > tCab + 0.05 * i })) } satisfies ActorFx])),
      under: () => clockHands(0),
      over: (t) => pote(POT.x, POT.y, 1, t, 1),
    });
    cue([{ at: g15, type: "silencioTenso", dur: g16 - g15, gain: 0.5 }, { at: stop, type: "impacto", gain: 0.55 }, { at: tCab, type: "virada", gain: 0.6 }, { at: tFech, type: "coracao", dur: g16 - tFech, bpm: 120, gain: 0.5 }]);
    info("m15", "Todos se viram", "A praça inteira para; todas as cabeças viram para o Tel, ainda de olhos fechados.");
  }

  {
    const tFalou = r3(kw("falou") - 0.1);
    const t16 = r3(S(16) - 0.15);
    const t17 = r3(S(17) - 0.15);
    const eyes = (t: number) => ramp(t, tFalou, tFalou + 0.5);
    const black = (t: number) => escuro(ramp(t, BLACK, BLACK + 0.06));
    scene({
      id: "m16", set: pracaNoite, start: g16, end: END,
      actors: [{ id: "gato", x: CAT_T.x, y: CAT_T.y, scale: CAT, face: "right" }, { id: "tel", x: BENCH_X - 100, face: "left" }],
      acting: [
        play("gato", g16, "sit", { layer: 2, fadeIn: 0.01, duration: 30 }), emo("gato", g16, "neutral", 0),
        emo("gato", tFalou, "smug", 0.4),
        say("gato", S(16), L[16].text.replace(/["„“]/g, ""), r3(E(16) - S(16))), say("gato", S(17), L[17].text.replace(/["„“]/g, ""), r3(E(17) - S(17))),
        view("tel", g16, "q24", 0), ...ex("tel", g16, "pavor", 0), gest("tel", g16, "telFreeze", 8),
      ],
      shots: [
        { at: g16, kind: "detalhe", pose: { x: CAT_T.x, y: CAT_T.y - 150, zoom: 2.3 }, to: { x: CAT_T.x, y: CAT_T.y - 150, zoom: 2.6 }, label: "close — o Bolinho olha para o Tel; os olhos acendem" },
        { at: t16, kind: "close", on: ["tel"], label: "close — o Tel congelado" },
        { at: t17, kind: "detalhe", pose: { x: CAT_T.x, y: CAT_T.y - 140, zoom: 3.1 }, to: { x: CAT_T.x, y: CAT_T.y - 140, zoom: 3.4 }, label: "close — \"você é o único que eu esqueci de desligar\" — corte para o preto" },
      ],
      under: () => clockHands(0),
      over: (t) => pote(POT.x, POT.y, 1, t, 1) + olhoAceso(CAT_T.x + CAT_EYE[0], CAT_T.y + CAT_EYE[1], eyes(t)),
      screen: black,
    });
    cue([
      { at: g16, type: "silencioTenso", dur: BLACK - g16, gain: 0.45 }, { at: tFalou, type: "sobrenatural", gain: 0.6 }, { at: tFalou + 0.1, type: "vibracao", dur: BLACK - tFalou, gain: 0.4 },
      { at: t17, type: "coracao", dur: BLACK - t17, bpm: 132, gain: 0.5 }, { at: BLACK, type: "silencio" },
    ]);
    info("m16", "O Bolinho fala", "O Bolinho olha para o Tel, os olhos acendem e ele fala com voz de gente. Corte seco para o preto.");
  }

  ep.duration = END;
  ep.end = END;
  ep.music = [
    { from: 0, to: g(3), mood: "caixinha de música, sono" },
    { from: g(3), to: g(9), mood: "mistério noturno" },
    { from: g(9), to: g(14), mood: "ritual estranho" },
    { from: g(14), to: BLACK, mood: "revelação, suspense" },
  ];
  return ep;
}

/** O olho do Bolinho acendendo (de lado: um olho só), `k` 0..1. */
function olhoAceso(x: number, y: number, k: number): string {
  if (k <= 0.01) return "";
  return `<g opacity="${k.toFixed(2)}"><circle cx="${x}" cy="${y}" r="70" fill="#e8ff8a" opacity="0.22"/><circle cx="${x}" cy="${y}" r="30" fill="#e8ff8a" opacity="0.35"/><ellipse cx="${x}" cy="${y}" rx="13" ry="16" fill="#f6ffb0"/><ellipse cx="${x + 3}" cy="${y}" rx="3.5" ry="13" fill="#2a2a10"/></g>`;
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Os ponteiros do relógio da torre: `u` 1 = 23:55 … 0 = 00:00 (por cima do mostrador desenhado no cenário). */
function clockHands(u: number): string {
  const cx = TORRE.x, cy = TORRE.clockY;
  const minAng = -90 - 30 * u; // 12h = -90°
  const hourAng = -90 - 2.5 * u;
  const p = (ang: number, len: number) => `${(cx + Math.cos((ang * Math.PI) / 180) * len).toFixed(1)} ${(cy + Math.sin((ang * Math.PI) / 180) * len).toFixed(1)}`;
  return `<circle cx="${cx}" cy="${cy}" r="132" fill="#fff1c0"/>` +
    range(12).map((i) => `<path d="M${p(i * 30, 120)} L${p(i * 30, 140)}" stroke="#2b2330" stroke-width="6"/>`).join("") +
    `<path d="M${cx} ${cy} L${p(hourAng, 80)}" stroke="#2b2330" stroke-width="14" stroke-linecap="round"/>` +
    `<path d="M${cx} ${cy} L${p(minAng, 118)}" stroke="#2b2330" stroke-width="9" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="13" fill="#2b2330"/>`;
}

/** Moita na frente do Tel escondido (por cima dele): cobre do chão até a altura dos olhos agachado. */
function bancoFrente(x: number): string {
  const top = FLOOR - 300, base = FLOOR + 330;
  const blobs = range(9).map((i) => {
    const bx = x - 260 + i * 65, by = top + 40 + (i % 2) * 25 + Math.abs(i - 4) * 8;
    return `<circle cx="${bx}" cy="${by}" r="${70 + (i % 3) * 10}" fill="#2f5e3a" stroke="#1d2a24" stroke-width="5"/>`;
  }).join("");
  return `<g>${blobs}<rect x="${x - 310}" y="${top + 40}" width="620" height="${base - top - 40}" rx="40" fill="#2f5e3a" stroke="#1d2a24" stroke-width="5"/>
    ${range(9).map((i) => `<circle cx="${x - 260 + i * 65}" cy="${top + 45 + (i % 2) * 25 + Math.abs(i - 4) * 8}" r="${60 + (i % 3) * 10}" fill="#2f5e3a"/>`).join("")}
    ${range(14).map((i) => `<path d="M${x - 280 + ((i * 97) % 560)} ${top + 90 + ((i * 53) % (base - top - 160))} q14 -18 28 0" stroke="#24492e" stroke-width="5" fill="none"/>`).join("")}</g>`;
}

export const MEIANOITE_CAST = ["tel", "mae", "cida", "bento", "rui", "otavio", "bia", "nina", "gato"];
