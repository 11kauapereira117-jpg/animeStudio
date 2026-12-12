/**
 * "SOBREVIVENDO 7 DIAS NUMA CIDADE ABANDONADA | EPISÓDIO 1" — vídeo longo 16:9 (YouTube Brasil, só pt).
 * Roteiro: roteiros/cidade7dias_ep1.md. Vozes (Lovable): public/cidade7/<código>.mp3, durações em
 * story/cidade7.vozes.json (python3 engine/vozes_cidade7.py). O tempo de tudo vem das vozes: cada cena é
 * uma sequência de falas e pausas (`seq`), e as ações e planos se prendem ao início das falas.
 * Teo = o boneco do Tel; Dona Lia = "mae".
 */
import type { ActionDef } from "@anime-studio/core";
import { EXPR, expr } from "../engine/acting";
import type { SceneFx } from "../engine/post";
import type { ActorDef, SceneStory, Timings } from "../engine/production";
import type { ShotDef } from "../engine/shots";
import { COZINHA } from "../engine/sets_gato";
import {
  FLOOR, MERCADO, balanco, bicicleta, calendario, carro, cartela, celular, coleira, cozinhaDia, cozinhaNoite, escola, cozinhaQuente,
  lanterna, mercado, mochila, orelhao, porta, preto, quadro, quartoDia, radio, relogio, ruaNoite, ruaTarde, ruaVazia, sacola,
  semaforo, sofa, tvChiado, xicara, pracaVazia,
} from "../engine/sets_cidade7";
import VOZES from "./cidade7.vozes.json";

export const CIDADE7_CAST = ["tel", "mae"];
export const VW = 1920, VH = 1080;
const r3 = (x: number) => +x.toFixed(3);
const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const ramp = (t: number, a: number, b: number) => ease((t - a) / (b - a));

type A = ActionDef;
const act = (o: Record<string, unknown>) => ({ ...o, at: r3(o.at as number) }) as unknown as A;
const ex = (actor: string, at: number, e: keyof typeof EXPR, d = 0.22) => expr(actor, r3(at), e, d);
const emo = (actor: string, at: number, value: string, duration = 0.3) => act({ at, actor, action: "pose", control: "emotion", value, duration });
const gest = (actor: string, at: number, clip: string, duration: number, extra: Record<string, unknown> = {}) =>
  act({ at, actor, action: "play", clip, duration, layer: 1, fadeIn: 0.15, fadeOut: 0.35, ...extra });
const walk = (actor: string, at: number, x: number, duration: number, clip = "telWalk") => act({ at, actor, action: "walkTo", x, duration, clip });
const face = (actor: string, at: number, direction: "left" | "right") => act({ at, actor, action: "face", direction });
const look = (actor: string, at: number, target: string | [number, number] | null) => act({ at, actor, action: "lookAt", target });
const say = (actor: string, at: number, text: string, duration: number) => act({ at, actor, action: "say", text, duration });

export interface SoundCue { at: number; type: string; dur?: number; gain?: number; [k: string]: unknown }
export interface Voz { code: string; voz: string; text: string; dur: number; real: boolean }
export interface Episode {
  timings: Timings;
  stories: SceneStory[];
  fx: Record<string, SceneFx>;
  sfx: SoundCue[];
  duration: number;
  sceneInfo: Record<string, { title: string; description: string }>;
  music: { from: number; to: number; mood: string }[];
  voices: { code: string; voz: string; start: number; dur: number; real: boolean; fx: string }[];
}

/** Efeito de som em cima da voz (o mixer aplica): eco de rua, rádio, telefone, atrás da porta. */
const VOZ_FX: Record<string, string> = { T01: "eco", T08: "eco", L03: "telefone", R01: "radio", R02: "radio", R03: "radio", R04: "radio", L04: "porta", L05: "porta" };

export function cidade7Episode(): Episode {
  const V = new Map((VOZES as Voz[]).map((v) => [v.code, v]));
  const ep: Episode = { timings: { duration: 0, lines: [] }, stories: [], fx: {}, sfx: [], duration: 0, sceneInfo: {}, music: [], voices: [] };
  const L: Record<string, { s: number; e: number }> = {};
  let cur = 0;
  /** Põe falas (códigos) e pausas (segundos) em sequência. Depois de cada fala, um respiro de 0,4 s. */
  const seq = (...items: (string | number)[]) => {
    items.forEach((it, i) => {
      if (typeof it === "number") return void (cur = r3(cur + it));
      const v = V.get(it);
      if (!v) throw new Error(`fala ${it} não existe`);
      L[it] = { s: cur, e: r3(cur + v.dur) };
      const words = v.text.split(/\s+/);
      const step = v.dur / words.length;
      ep.timings.lines.push({ text: v.text, start: cur, end: L[it].e, words: words.map((w, k) => ({ w, start: r3(cur + k * step), end: r3(cur + (k + 1) * step) })) });
      ep.voices.push({ code: it, voz: v.voz, start: cur, dur: v.dur, real: v.real, fx: VOZ_FX[it] ?? "" });
      cur = L[it].e;
      if (typeof items[i + 1] !== "number") cur = r3(cur + 0.4);
    });
  };
  const s = (c: string) => L[c].s;
  const e = (c: string) => L[c].e;
  const cue = (list: SoundCue[]) => ep.sfx.push(...list.map((c) => ({ ...c, at: r3(c.at), ...(c.dur !== undefined ? { dur: r3(c.dur) } : {}) })));
  const music = (from: number, to: number, mood: string) => ep.music.push({ from: r3(from), to: r3(to), mood });
  interface Spec {
    id: string; title: string; desc: string; set: SceneStory["set"]; start: number; end: number; actors: ActorDef[]; acting: A[]; shots: ShotDef[];
    under?: (t: number) => string; over?: (t: number) => string; screen?: (t: number) => string;
  }
  function scene(sp: Spec): void {
    const loc = (t: number) => r3(t - sp.start);
    const gg = (fn?: (t: number) => string) => (fn ? (t: number) => fn(t + sp.start) : undefined);
    ep.stories.push({
      id: sp.id, set: sp.set, start: sp.start, end: sp.end, actors: sp.actors,
      acting: sp.acting.map((a) => ({ ...a, at: Math.max(0, loc((a as { at: number }).at)) }) as A),
      shots: sp.shots.map((sh) => ({ ...sh, at: Math.max(0, loc(Math.round(sh.at * 30) / 30)) })),
    });
    ep.fx[sp.id] = { ...(sp.under ? { under: gg(sp.under) } : {}), ...(sp.over ? { over: gg(sp.over) } : {}), ...(sp.screen ? { screen: gg(sp.screen) } : {}) };
    ep.sceneInfo[sp.id] = { title: sp.title, description: sp.desc };
  }
  /** Fala do Teo em cena: boca mexendo durante a fala. */
  const fala = (actor: string, code: string) => say(actor, s(code), V.get(code)!.text, r3(e(code) - s(code)));
  const D = (x: number, y: number, zoom: number) => ({ x, y, zoom });

  // ================================================================== BLOCO 1 — GANCHO
  // C01 · Teo corre pela avenida vazia gritando
  {
    const a = cur;
    seq(0.5, "T01", "N01", "N02", "T02", "N03", 0.4);
    const blk = cur;
    cur = r3(cur + 3.2); // preto + título
    const b = cur;
    const RUN_END = 1700;
    scene({
      id: "c01", title: "Gancho: a cidade vazia", desc: "Teo corre gritando pela avenida vazia: carros parados com o pisca-alerta, semáforo piscando, sacola rolando.",
      set: ruaVazia, start: a, end: b,
      actors: [{ id: "tel", x: -900, face: "right" }],
      acting: [
        ...ex("tel", a, "desespero", 0), walk("tel", a, RUN_END, r3(s("T02") - a - 0.3), "telRun"),
        fala("tel", "T01"), ...ex("tel", s("N02"), "medo"),
        ...ex("tel", s("T02"), "chorando"), gest("tel", s("T02"), "telTremble", 6), fala("tel", "T02"),
        look("tel", s("N03"), [RUN_END + 600, 900]), ...ex("tel", s("N03"), "pavor"),
      ],
      shots: [
        { at: a, kind: "geral", on: ["tel"], follow: "tel", zoomK: 1.15, label: "geral baixo — Teo correndo pelo meio da avenida" },
        { at: s("T01") + 0.2, kind: "close", on: ["tel"], follow: "tel", label: "close — Teo grita pela mãe" },
        { at: s("N01"), kind: "detalhe", pose: D(900, 820, 1.6), label: "detalhe — semáforo piscando amarelo" },
        { at: s("N01") + 1.6, kind: "detalhe", pose: D(2350, 1330, 1.9), label: "detalhe — carro parado, porta aberta, pisca-alerta" },
        { at: s("N02"), kind: "geral", on: ["tel"], follow: "tel", label: "geral — a avenida inteira vazia" },
        { at: s("N02") + 3.0, kind: "detalhe", pose: D(1100, 1420, 2.4), to: { x: 1300 }, label: "detalhe — sacola rolando no vento" },
        { at: s("T02"), kind: "medio", on: ["tel"], label: "médio — Teo para, sem fôlego" },
        { at: s("N03"), kind: "close", on: ["tel"], push: 1.05, label: "close — 'e o pior... ainda nem era o primeiro dia'" },
      ],
      under: (t) => semaforo(900, 1480, t) + carro(380, 1500, "#d84a3a", t, 0.9) + carro(2350, 1500, "#3a7ad0", t, 0.9) + bicicleta(1250, 1500, t, 0.9) + sacola(1050, 1500, t - s("N02"), 0.9),
      screen: (t) => preto(ramp(t, blk, blk + 0.12)) + cartela("SOBREVIVENDO 7 DIAS", ramp(t, blk + 0.6, blk + 0.8), 118, "#fff", 470) +
        cartela("NUMA CIDADE ABANDONADA", ramp(t, blk + 0.9, blk + 1.1), 88, "#ff4a3a", 610),
    });
    cue([
      { at: a, type: "vento", dur: blk - a, gain: 0.5 }, { at: a, type: "passosCorrida", dur: s("T02") - a - 0.3, gain: 0.6 },
      { at: s("N01"), type: "pisca", dur: 4, gain: 0.3 }, { at: blk, type: "silencio", dur: 0.6 }, { at: blk + 0.6, type: "impacto", gain: 0.9 },
    ]);
    music(a, blk, "urgente");
  }

  // ================================================================== BLOCO 2 — O PROBLEMA
  // C02 · Flashback: a noite anterior na cozinha
  {
    const a = cur;
    seq(0.6, "N04", "L01", "T03", "L02", "N05", 0.5);
    const b = cur;
    const MX = COZINHA.tableX - 120, TX = 1150;
    scene({
      id: "c02", title: "Flashback: a última noite normal", desc: "Dona Lia chama o Teo para comer; ele fica no celular. Ela promete acordá-lo cedo.",
      set: cozinhaQuente, start: a, end: b,
      actors: [{ id: "mae", x: MX, face: "right" }, { id: "tel", x: TX, face: "left" }],
      acting: [
        ...ex("mae", a, "tranquila", 0), ...ex("tel", a, "neutro", 0), gest("tel", a, "telHold", r3(s("T03") - a)), look("tel", a, [TX - 40, 1000]),
        ...ex("mae", s("L01"), "alegria"), fala("mae", "L01"), gest("mae", s("L01"), "telAsk", 2.2), look("mae", s("L01"), "tel"),
        look("tel", s("T03"), "mae"), ...ex("tel", s("T03"), "semGraca"), fala("tel", "T03"),
        ...ex("mae", s("L02"), "convencido"), fala("mae", "L02"), gest("mae", s("L02") + 1.4, "telPointSlow", 2),
        ...ex("tel", s("N05"), "alegria"), ...ex("mae", s("N05"), "alegria"),
      ],
      shots: [
        { at: a, kind: "dois", on: ["mae", "tel"], label: "dois — a cozinha quente da noite anterior" },
        { at: s("L01"), kind: "close", on: ["mae"], offsetX: 120, label: "close — Dona Lia chama para comer" },
        { at: s("T03"), kind: "close", on: ["tel"], offsetX: -120, label: "close — Teo no celular, 'já vou'" },
        { at: s("L02"), kind: "medio", on: ["mae"], offsetX: 160, label: "médio — Dona Lia rindo, aponta para ele" },
        { at: s("N05"), kind: "close", on: ["mae"], push: 1.05, label: "close lento — a última coisa que ela disse" },
      ],
      under: (t) => xicara(COZINHA.tableX - 120, COZINHA.tableTop - 18, t, 0.8),
      screen: (t) => `<rect x="0" y="0" width="${VW}" height="${VH}" fill="#ffb060" opacity="0.08"/>` + preto(1 - ramp(t, a, a + 0.6)) + preto(ramp(t, b - 0.5, b)),
    });
    cue([{ at: a, type: "casaNoite", dur: b - a, gain: 0.3 }, { at: a + 0.1, type: "whoosh", gain: 0.4 }]);
    music(a, b, "flashback");
  }

  // C03 · O quarto: acorda sozinho às 10:47
  {
    const a = cur;
    seq(1.2, "T04", 0.6, "N06", 0.8);
    const b = cur;
    const X = 300;
    scene({
      id: "c03", title: "Acordou sozinho", desc: "Teo acorda às 10:47. Ninguém o acordou. O silêncio é estranho.",
      set: quartoDia, start: a, end: b,
      actors: [{ id: "tel", x: X, face: "right" }],
      acting: [
        emo("tel", a, "sleep", 0), gest("tel", a, "telDoze", r3(s("T04") - a - 0.2)),
        ...ex("tel", s("T04") - 0.2, "confuso"), fala("tel", "T04"), gest("tel", s("T04") + 1, "telScratch", 2.4), look("tel", s("T04") + 2.4, [X + 600, 900]),
        ...ex("tel", s("N06"), "desconfianca"), look("tel", s("N06") + 2, [X - 700, 900]), look("tel", s("N06") + 5, [X + 700, 950]),
      ],
      shots: [
        { at: a, kind: "detalhe", pose: D(X + 420, 640, 2.2), label: "detalhe — relógio na parede: 10:47" },
        { at: s("T04"), kind: "medio", on: ["tel"], label: "médio — Teo acorda confuso" },
        { at: s("N06"), kind: "geral", on: ["tel"], label: "geral — o quarto em silêncio" },
        { at: s("N06") + 4.5, kind: "close", on: ["tel"], push: 1.05, label: "close — o silêncio de um mundo vazio" },
      ],
      under: () => relogio(X + 420, 640, 10, 47, 80),
      screen: (t) => preto(1 - ramp(t, a, a + 0.8)),
    });
    cue([{ at: a, type: "passaro", dur: 3, gain: 0.25 }, { at: a, type: "silencioAmb", dur: b - a, gain: 0.35 }]);
    music(s("N06"), b, "vazio");
  }

  // C04 · A casa: TV sem sinal, café quente, porta aberta
  {
    const a = cur;
    seq(0.6, "N07", 0.3, "N08", "T05", "N09", 1.0);
    const b = cur;
    const TVX = 1220, TVY = 860, DOOR = 2050;
    scene({
      id: "c04", title: "A casa vazia", desc: "A TV só tem chiado, o café da mãe ainda está quente, e a porta da frente está aberta.",
      set: cozinhaDia, start: a, end: b,
      actors: [{ id: "tel", x: 700, face: "right" }],
      acting: [
        ...ex("tel", a, "confuso", 0), look("tel", a, [TVX + 150, TVY + 100]),
        walk("tel", s("N08"), 560, 1.4), look("tel", s("N08") + 1.4, [COZINHA.tableX - 120, COZINHA.tableTop - 60]),
        ...ex("tel", s("T05"), "medo"), face("tel", s("T05"), "left"), gest("tel", s("T05"), "telHandMouth", 2.6), fala("tel", "T05"),
        face("tel", s("N09"), "right"), ...ex("tel", s("N09"), "choque"), look("tel", s("N09"), [DOOR, 1100]),
      ],
      shots: [
        { at: a, kind: "detalhe", pose: D(TVX + 150, TVY + 120, 2.3), label: "detalhe — a TV ligada, só chiado" },
        { at: s("N07") + 2.2, kind: "medio", on: ["tel"], label: "médio — Teo olha a TV" },
        { at: s("N08"), kind: "detalhe", pose: D(COZINHA.tableX - 120, COZINHA.tableTop - 80, 3), label: "detalhe — o café ainda soltando fumaça" },
        { at: s("T05"), kind: "close", on: ["tel"], label: "close — 'mãe, cê tá no quintal?'" },
        { at: s("N09"), kind: "detalhe", pose: D(DOOR, 1150, 1.5), to: { zoom: 1.65 }, label: "detalhe — a porta da frente aberta, balançando" },
      ],
      under: (t) => tvChiado(TVX, TVY, 300, 200, t) + xicara(COZINHA.tableX - 120, COZINHA.tableTop - 18, t, 0.8) +
        porta(DOOR, FLOOR, 0, false) + `<rect x="${DOOR + 150}" y="${FLOOR - 740}" width="${30 + 14 * Math.sin(t * 1.3)}" height="740" fill="#fff8e0" opacity="0.85"/>`,
    });
    cue([{ at: a, type: "chiadoTV", dur: s("N08") - a + 0.5, gain: 0.35 }, { at: a, type: "silencioAmb", dur: b - a, gain: 0.3 }, { at: s("N09"), type: "rangido", gain: 0.6 }, { at: s("N09"), type: "vento", dur: b - s("N09"), gain: 0.35 }]);
    music(a, b, "vazio");
  }

  // C05 · O celular: chama, cai. "Calma, Teo."
  {
    const a = cur;
    seq(0.3, "T06", "N10", "T07", 0.3, "N11", 0.6);
    const b = cur;
    scene({
      id: "c05", title: "Sem sinal", desc: "Teo liga para a mãe: chama, chama e cai. Sem sinal, sem internet. Ele tenta se acalmar.",
      set: cozinhaDia, start: a, end: b,
      actors: [{ id: "tel", x: 900, face: "left" }],
      acting: [
        ...ex("tel", a, "medo", 0), gest("tel", a, "telCall", r3(e("N10") - a)), fala("tel", "T06"),
        ...ex("tel", s("N10") + 3, "desespero"),
        ...ex("tel", s("T07"), "decidido"), gest("tel", s("T07"), "telThink", 3), fala("tel", "T07"),
        face("tel", s("N11"), "right"), walk("tel", s("N11") + 1.5, 2100, 3.0),
      ],
      shots: [
        { at: a, kind: "close", on: ["tel"], label: "close — Teo com o celular no ouvido" },
        { at: s("N10") + 2.6, kind: "close", on: ["tel"], zoomK: 1.25, label: "close fechado — o desespero começando" },
        { at: s("T07"), kind: "medio", on: ["tel"], label: "médio — 'calma, Teo, calma'" },
        { at: s("N11"), kind: "inteiro", on: ["tel"], x: 1500, label: "inteiro — ele vai até a porta" },
      ],
      screen: (t) => {
        if (t >= s("T06") && t < s("N10")) return celular([{ txt: "Mãe ❤️", size: 64 }, { txt: "chamando...", cor: "#9ad0ff" }], t);
        if (t >= s("N10") && t < s("N10") + 2.6) return celular([{ txt: "Mãe ❤️", size: 64 }, { txt: "Chamada encerrada", cor: "#ff7a6a" }, { txt: "SEM SINAL", cor: "#ff4a3a", size: 52 }], t);
        return preto(ramp(t, b - 0.4, b));
      },
    });
    cue([{ at: s("T06"), type: "chamando", dur: s("N10") - s("T06") + 1.4, gain: 0.35 }, { at: s("N10") + 1.5, type: "caiu", gain: 0.5 }, { at: a, type: "silencioAmb", dur: b - a, gain: 0.3 }, { at: s("N11") + 1.5, type: "passos", dur: 3, gain: 0.4 }]);
    music(s("N10"), b, "tensao");
  }

  // ================================================================== BLOCO 3 — EXPLORAÇÃO
  // C06 · A rua como uma foto
  {
    const a = cur;
    seq(1.4, "N12", 0.4, "T08", 1.6, "N13", 0.8);
    const b = cur;
    scene({
      id: "c06", title: "A rua parada", desc: "A rua parece uma foto: carros parados, uma bicicleta caída girando. Teo grita pelos vizinhos e só o eco responde.",
      set: ruaVazia, start: a, end: b,
      actors: [{ id: "tel", x: 200, face: "right" }],
      acting: [
        ...ex("tel", a, "vazio", 0), walk("tel", a + 0.4, 900, r3(s("T08") - a - 0.6)), look("tel", s("N12"), [1500, 1100]),
        ...ex("tel", s("T08"), "desespero"), gest("tel", s("T08"), "telCall", 2.8), fala("tel", "T08"),
        ...ex("tel", s("N13"), "tristeza"), gest("tel", s("N13"), "telSad", 4),
      ],
      shots: [
        { at: a, kind: "detalhe", pose: D(1100, 900, 0.9), to: { x: 1500 }, label: "geral bem aberto — a rua parada como uma foto" },
        { at: s("N12") + 2.5, kind: "detalhe", pose: D(1250, 1420, 2.2), label: "detalhe — a roda da bicicleta ainda girando" },
        { at: s("N12") + 5, kind: "inteiro", on: ["tel"], follow: "tel", label: "inteiro — Teo andando devagar" },
        { at: s("T08"), kind: "close", on: ["tel"], label: "close — Teo grita pelos vizinhos" },
        { at: e("T08") + 0.3, kind: "detalhe", pose: D(1400, 950, 0.95), to: { zoom: 0.9 }, label: "geral — o grito ecoa na rua vazia" },
        { at: s("N13"), kind: "detalhe", pose: D(900, 1050, 1.0), label: "geral — Teo pequeno e sozinho no meio da rua" },
      ],
      under: (t) => carro(380, 1500, "#d84a3a", t, 0.9) + carro(2350, 1500, "#3a7ad0", t, 0.9) + bicicleta(1250, 1500, t - a, 0.9) + semaforo(1700, 1480, t),
    });
    cue([{ at: a, type: "vento", dur: b - a, gain: 0.45 }, { at: a + 0.4, type: "passos", dur: s("T08") - a - 0.6, gain: 0.35 }, { at: a + 1, type: "pisca", dur: 5, gain: 0.25 }]);
    music(a, b, "vazio");
  }

  // C07–C08 · A escola: relógios parados às 3:33, o susto da porta
  {
    const a = cur;
    seq(0.8, "N14", "N15", "T09", 1.6, "T10", 0.8);
    const b = cur;
    const set = escola;
    scene({
      id: "c07", title: "A escola parada às 3:33", desc: "A escola aberta, mochilas no lugar, todos os relógios parados às 3:33. Uma porta se abre sozinha: é o vento.",
      set, start: a, end: b,
      actors: [{ id: "tel", x: -200, face: "right" }],
      acting: [
        ...ex("tel", a, "desconfianca", 0), walk("tel", a + 0.3, 600, r3(s("N15") - a - 0.3)), look("tel", s("N14") + 3, [900, 700]),
        look("tel", s("N15"), [760, 330]), ...ex("tel", s("N15") + 1.5, "medo"),
        ...ex("tel", s("T09"), "medo"), fala("tel", "T09"),
        face("tel", e("T09") + 1.0, "left"), ...ex("tel", e("T09") + 1.0, "susto", 0.1), gest("tel", e("T09") + 1.0, "telStartle", 2.4),
        fala("tel", "T10"), ...ex("tel", s("T10") + 2.5, "semGraca"),
      ],
      shots: [
        { at: a, kind: "geral", on: ["tel"], follow: "tel", label: "geral — o corredor da escola vazio" },
        { at: s("N14") + 3, kind: "detalhe", pose: D(1150, 1350, 2.4), label: "detalhe — mochilas largadas no chão" },
        { at: s("N15"), kind: "detalhe", pose: D(760, 360, 3.2), to: { zoom: 3.5 }, label: "detalhe — o relógio parado às 3:33" },
        { at: s("T09"), kind: "close", on: ["tel"], label: "close — 'três e trinta e três... da madrugada?'" },
        { at: e("T09") + 0.4, kind: "detalhe", pose: D(-500, 1050, 1.6), label: "detalhe — a porta da sala range e abre sozinha" },
        { at: e("T09") + 1.0, kind: "close", on: ["tel"], zoomK: 1.2, label: "close — o susto" },
        { at: s("T10") + 1.6, kind: "medio", on: ["tel"], label: "médio — 'é só o vento'" },
      ],
      under: (t) => relogio(760, 330, 3, 33, 70) + mochila(1150, 1520, "#4a7ae0", 0.9) + mochila(1330, 1520, "#e0603a", 0.8) + quadro(-900, 560) +
        `<g transform="translate(-500 1520) scale(${(1 - 0.85 * ramp(t, e("T09") + 0.5, e("T09") + 0.9)).toFixed(3)} 1)">${porta(0, 0, 0, false)}</g>`,
    });
    cue([{ at: a, type: "escolaAmb", dur: b - a, gain: 0.35 }, { at: a + 0.3, type: "passosEco", dur: s("N15") - a - 0.3, gain: 0.4 }, { at: s("N15"), type: "tique", dur: 1.2, gain: 0.0 },
      { at: e("T09") + 0.2, type: "rangido", gain: 0.7 }, { at: e("T09") + 1.0, type: "impacto", gain: 0.8 }, { at: e("T09") + 1.05, type: "silencio", dur: 0.6 }]);
    music(a, e("T09"), "misterio");
    music(e("T09") + 1.6, b, "vazio");
  }

  // C09 · O mercado intacto. Um latido.
  {
    const a = cur;
    seq(0.6, "N16", 0.3, "N17", 0.4, "N18", "T11", 0.3);
    const b = cur;
    scene({
      id: "c09", title: "O mercado intacto", desc: "No mercado, tudo no lugar, até o dinheiro no caixa. Ninguém fugiu: sumiram. Então, um latido.",
      set: mercado, start: a, end: b,
      actors: [{ id: "tel", x: -300, face: "right" }],
      acting: [
        ...ex("tel", a, "desconfianca", 0), walk("tel", a + 0.2, 900, r3(s("N17") - a - 0.4)), look("tel", s("N16") + 3, [MERCADO.caixaX, 1000]),
        ...ex("tel", s("N17"), "choque"),
        ...ex("tel", s("N18") + 1.6, "surpresa", 0.1), face("tel", s("N18") + 1.6, "right"), look("tel", s("N18") + 1.6, [2600, 900]),
        ...ex("tel", s("T11"), "alegria"), fala("tel", "T11"), walk("tel", s("T11") + 0.6, 2150, 1.8, "telRun"),
      ],
      shots: [
        { at: a, kind: "geral", on: ["tel"], follow: "tel", label: "geral — as prateleiras cheias, ninguém" },
        { at: s("N16") + 3, kind: "detalhe", pose: D(MERCADO.caixaX - 60, 1000, 2.5), label: "detalhe — o dinheiro ainda no caixa" },
        { at: s("N17"), kind: "close", on: ["tel"], push: 1.05, label: "close — 'eles simplesmente... sumiram'" },
        { at: s("N18"), kind: "medio", on: ["tel"], label: "médio — o primeiro som de vida" },
        { at: s("T11"), kind: "geral", on: ["tel"], x: 1500, label: "inteiro — Teo corre atrás do latido" },
      ],
    });
    cue([{ at: a, type: "zumbido", dur: b - a, gain: 0.3 }, { at: a + 0.2, type: "passos", dur: s("N17") - a - 0.4, gain: 0.35 },
      { at: s("N18") + 1.5, type: "latido", gain: 0.55 }, { at: s("N18") + 2.4, type: "latido", gain: 0.45 }, { at: s("T11") + 0.6, type: "passosCorrida", dur: 2.2, gain: 0.5 }]);
    music(a, s("N18"), "misterio");
    music(s("N18"), b, "esperanca");
  }

  // C10 · Só a coleira
  {
    const a = cur;
    seq(1.4, "N19", 1.4);
    const b = cur;
    const CX = 2700;
    scene({
      id: "c10", title: "Só a coleira", desc: "Teo vira a esquina: não tem cachorro. Só a coleira no chão, ainda balançando.",
      set: ruaVazia, start: a, end: b,
      actors: [{ id: "tel", x: 1700, face: "right" }],
      acting: [
        ...ex("tel", a, "alegria", 0), walk("tel", a, CX - 250, 1.3, "telRun"), ...ex("tel", a + 1.3, "confuso"), look("tel", a + 1.3, [CX, FLOOR]),
        ...ex("tel", s("N19") + 3, "medo"), gest("tel", s("N19") + 3, "telBackAway", 3),
      ],
      shots: [
        { at: a, kind: "inteiro", on: ["tel"], follow: "tel", label: "inteiro — Teo vira a esquina correndo" },
        { at: s("N19"), kind: "medio", on: ["tel"], label: "médio — o latido parou" },
        { at: s("N19") + 3, kind: "detalhe", pose: D(CX, FLOOR - 40, 3.2), to: { zoom: 3.6 }, label: "detalhe — a coleira, ainda balançando" },
        { at: e("N19") + 0.2, kind: "close", on: ["tel"], label: "close — o medo" },
      ],
      under: (t) => coleira(CX, FLOOR, t - s("N19") - 2.5),
    });
    cue([{ at: a, type: "passosCorrida", dur: 1.3, gain: 0.5 }, { at: a + 1.3, type: "silencio", dur: 0.8 }, { at: a, type: "vento", dur: b - a, gain: 0.4 }, { at: e("N19"), type: "impacto", gain: 0.5 }]);
    music(s("N19"), b, "tensao");
  }

  // ================================================================== BLOCO 4 — SOBREVIVÊNCIA E MEDO
  // C11 · Mercado: a mochila de sobrevivência
  {
    const a = cur;
    seq(0.4, "N20", "T12", "N21", 0.6);
    const b = cur;
    scene({
      id: "c11", title: "Pensar para sobreviver", desc: "Teo decide pensar: água, lanterna, pilha, comida que não estraga. Chora um pouco, mas faz as duas coisas.",
      set: mercado, start: a, end: b,
      actors: [{ id: "tel", x: 400, face: "left" }],
      acting: [
        ...ex("tel", a, "tristeza", 0), ...ex("tel", s("N20") + 2.4, "decidido"),
        gest("tel", s("T12"), "telHold", 1.4), fala("tel", "T12"), walk("tel", s("T12") + 1.6, 100, 1.2), gest("tel", s("T12") + 3, "telHold", 1.4), face("tel", s("T12") + 3, "right"),
        ...ex("tel", s("N21"), "chorando"), gest("tel", s("N21"), "telSad", 2), ...ex("tel", s("N21") + 2.2, "decidido"),
      ],
      shots: [
        { at: a, kind: "medio", on: ["tel"], label: "médio — duas opções: chorar ou pensar" },
        { at: s("T12"), kind: "detalhe", pose: D(400, 900, 1.6), label: "detalhe — a mão pega a garrafa d'água" },
        { at: s("T12") + 1.4, kind: "inteiro", on: ["tel"], follow: "tel", label: "inteiro — enchendo a mochila: lanterna, pilha, comida" },
        { at: s("N21"), kind: "close", on: ["tel"], label: "close — ele chora um pouco... e continua" },
      ],
    });
    cue([{ at: a, type: "zumbido", dur: b - a, gain: 0.25 }, { at: s("T12") + 0.3, type: "pega", gain: 0.5 }, { at: s("T12") + 3.2, type: "pega", gain: 0.5 }]);
    music(a, b, "foco");
  }

  // C12 · Mini-clímax 1: o orelhão
  {
    const a = cur;
    seq(0.6, "N22", "T13", 1.0, "N23", "T14", 0.6, "N24", 1.0);
    const b = cur;
    const OX = 1200;
    scene({
      id: "c12", title: "O orelhão", desc: "Um orelhão antigo tem linha. Teo disca 190: do outro lado, só chiado e uma respiração. A linha cai.",
      set: ruaVazia, start: a, end: b,
      actors: [{ id: "tel", x: 600, face: "right" }],
      acting: [
        ...ex("tel", a, "surpresa", 0), walk("tel", a + 0.2, OX - 160, 1.8), ...ex("tel", s("N22") + 2, "alegria"),
        gest("tel", s("N22") + 2.5, "telCall", r3(e("N24") - s("N22") - 2.5)),
        ...ex("tel", s("T13"), "decidido"), fala("tel", "T13"),
        ...ex("tel", s("N23") + 2, "medo"), ...ex("tel", s("T14"), "pavor"), fala("tel", "T14"),
        ...ex("tel", s("N24"), "choque", 0.1),
      ],
      shots: [
        { at: a, kind: "inteiro", on: ["tel"], follow: "tel", label: "inteiro — um orelhão daqueles antigos" },
        { at: s("N22") + 2.5, kind: "medio", on: ["tel"], label: "médio — tem linha!" },
        { at: s("T13"), kind: "detalhe", pose: D(OX, FLOOR - 560, 3.2), label: "detalhe — o dedo discando um-nove-zero" },
        { at: s("N23"), kind: "close", on: ["tel"], push: 1.05, label: "close — só um chiado... e uma respiração" },
        { at: s("T14"), kind: "close", on: ["tel"], zoomK: 1.3, label: "close fechado — 'alô? quem tá aí?'" },
        { at: s("N24"), kind: "geral", on: ["tel"], label: "geral — a linha caiu" },
      ],
      under: (t) => orelhao(OX, FLOOR, t > s("N22") + 2.5 && t < e("N24")) + carro(2350, 1500, "#3a7ad0", t, 0.9, false),
    });
    cue([{ at: a, type: "vento", dur: b - a, gain: 0.35 }, { at: s("N22") + 2.6, type: "tomLinha", dur: s("T13") - s("N22") - 2.6, gain: 0.35 },
      { at: s("T13"), type: "discagem", gain: 0.5 }, { at: e("T13") + 0.2, type: "chiadoRadio", dur: s("N24") - e("T13") - 0.2, gain: 0.3 },
      { at: e("T13") + 1.2, type: "respiracao", dur: 2.5, gain: 0.45 }, { at: s("N24"), type: "caiu", gain: 0.6 }, { at: s("N24") + 0.3, type: "ocupado", dur: 1.6, gain: 0.3 }]);
    music(a, s("N23"), "esperanca");
    music(s("N23"), b, "tensao");
  }

  // C13 · Mini-clímax 2: a mensagem de voz da mãe
  {
    const a = cur;
    seq(0.3, "N25", "L03", 0.8, "N26", 0.6, "T15", 1.2);
    const b = cur;
    scene({
      id: "c13", title: "A mensagem das 3:33", desc: "O celular vibra: uma mensagem de voz da mãe, enviada às 3:33. Ela pede que ele não saia de casa. Ela não voltou.",
      set: ruaVazia, start: a, end: b,
      actors: [{ id: "tel", x: 1500, face: "left" }],
      acting: [
        ...ex("tel", a, "surpresa", 0), gest("tel", a + 0.4, "telHold", r3(e("L03") - a)), look("tel", a + 0.4, [1480, 1000]),
        ...ex("tel", s("L03") + 3, "tristeza"), ...ex("tel", s("N26"), "vazio"),
        ...ex("tel", s("T15"), "chorando"), fala("tel", "T15"), gest("tel", s("T15"), "telSad", 4),
      ],
      shots: [
        { at: a, kind: "medio", on: ["tel"], label: "médio — o celular vibra" },
        { at: s("L03") + 4, kind: "close", on: ["tel"], push: 1.05, label: "close — Teo ouvindo a voz da mãe" },
        { at: s("N26"), kind: "geral", on: ["tel"], zoomK: 0.8, label: "geral — 'ela não voltou'" },
        { at: s("T15"), kind: "close", on: ["tel"], label: "close — 'por que você saiu, mãe?'" },
      ],
      under: (t) => carro(380, 1500, "#d84a3a", t, 0.9, false),
      screen: (t) => {
        if (t < s("L03") + 4 && t >= a + 0.3) return celular([{ txt: "Mãe ❤️", size: 64 }, { txt: "1 mensagem de voz", cor: "#9ad0ff" }, { txt: "enviada às 03:33", cor: "#ffcf6a", size: 50 }], t, t < s("L03"));
        return "";
      },
    });
    cue([{ at: a + 0.3, type: "vibra", dur: 1.6, gain: 0.55 }, { at: a, type: "vento", dur: b - a, gain: 0.3 }]);
    music(s("N25"), b, "emocao");
  }

  // C14 · O entardecer: ninguém vai acender as luzes
  {
    const a = cur;
    seq(1.4, "N27", 0.4, "N28", 0.6, "N29", 1.2);
    const b = cur;
    scene({
      id: "c14", title: "O sol descendo", desc: "O céu fica laranja e roxo. Se não existe mais ninguém, ninguém vai acender as luzes.",
      set: ruaTarde, start: a, end: b,
      actors: [{ id: "tel", x: 700, face: "right" }],
      acting: [
        ...ex("tel", a, "tristeza", 0), look("tel", a + 1, [500, 300]), ...ex("tel", s("N27") + 2, "medo"),
        look("tel", s("N28"), [1700, 700]), ...ex("tel", s("N29"), "pavor"), face("tel", s("N29") + 2, "left"), walk("tel", s("N29") + 2.2, -400, 3.4, "telRun"),
      ],
      shots: [
        { at: a, kind: "detalhe", pose: D(700, 500, 0.9), to: { y: 800 }, label: "geral — o céu ficando laranja e roxo" },
        { at: s("N27") + 1.5, kind: "medio", on: ["tel"], label: "médio — Teo vê o sol descer" },
        { at: s("N28"), kind: "detalhe", pose: D(1700, 820, 1.6), label: "detalhe — os postes apagados" },
        { at: s("N29"), kind: "close", on: ["tel"], label: "close — não quero estar na rua quando escurecer" },
        { at: s("N29") + 2.2, kind: "geral", on: ["tel"], x: 300, label: "geral — Teo corre para casa" },
      ],
      under: (t) => carro(2350, 1500, "#3a7ad0", t, 0.9, false) + bicicleta(1250, 1500, 0, 0.9),
      screen: (t) => `<rect x="0" y="0" width="${VW}" height="${VH}" fill="#1a0a30" opacity="${(0.35 * ramp(t, a, b)).toFixed(3)}"/>` + preto(ramp(t, b - 0.6, b)),
    });
    cue([{ at: a, type: "cigarras", dur: s("N28"), gain: 0.3 }, { at: s("N28"), type: "silencio", dur: 0.5 }, { at: s("N28"), type: "ventoFrio", dur: b - s("N28"), gain: 0.45 }, { at: s("N29") + 2.2, type: "passosCorrida", dur: 3.4, gain: 0.5 }]);
    music(a, b, "anoitecer");
  }

  // ================================================================== BLOCO 5 — A NOITE CAI
  // C15–C17 · Trancado em casa, passos lá fora, o rádio liga sozinho
  const RX = 1250, RY = COZINHA.counterTop - 30;
  {
    const a = cur;
    seq(1.0, "N30", "T16", 1.2, "N31", 1.0, "N32", 0.8, "N33", "T17", 1.6, "N34", 0.6);
    const b = cur;
    const radioOn = s("N34") - 0.4;
    scene({
      id: "c15", title: "A noite: os passos e o rádio", desc: "Teo tranca tudo e fica no escuro com a lanterna. Às 23:50, passos param na frente da casa — e não há ninguém. O rádio do avô liga sozinho.",
      set: cozinhaNoite, start: a, end: b,
      actors: [{ id: "tel", x: 600, face: "left" }],
      acting: [
        ...ex("tel", a, "medo", 0), gest("tel", a, "telHold", 3),
        ...ex("tel", s("T16"), "tristeza"), gest("tel", s("T16"), "telTremble", 5), fala("tel", "T16"),
        ...ex("tel", s("N31"), "susto", 0.1), look("tel", s("N31"), [-70, 500]), walk("tel", s("N31") + 1.4, 0, 2.4),
        ...ex("tel", s("N32"), "pavor"), look("tel", s("N32"), [-70, 480]), ...ex("tel", s("N33"), "medo"),
        fala("tel", "T17"), ...ex("tel", radioOn, "susto", 0.08), face("tel", radioOn, "right"), look("tel", radioOn, [RX, RY - 120]), gest("tel", radioOn, "telStartle", 2.4),
      ],
      shots: [
        { at: a, kind: "detalhe", pose: D(1900, 1150, 1.3), label: "detalhe — o sofá empurrado contra a porta" },
        { at: s("N30") + 2.6, kind: "medio", on: ["tel"], label: "médio — Teo no escuro, só a lanterna" },
        { at: s("T16"), kind: "close", on: ["tel"], label: "close — 'amanhã tudo volta ao normal'" },
        { at: s("N31"), kind: "detalhe", pose: D(-70, 900, 1.35), label: "detalhe — o relógio: 23:50" },
        { at: s("N31") + 1.4, kind: "inteiro", on: ["tel"], follow: "tel", label: "inteiro — Teo vai até a janela" },
        { at: s("N32"), kind: "close", on: ["tel"], label: "close — espiando pela fresta" },
        { at: s("N33"), kind: "detalhe", pose: D(-70, 500, 2.2), label: "detalhe — pela janela: a rua escura, ninguém" },
        { at: s("T17"), kind: "close", on: ["tel"], zoomK: 1.25, label: "close — 'quem tá aí?'" },
        { at: radioOn, kind: "detalhe", pose: D(RX, RY - 140, 2.6), label: "detalhe — o rádio do avô acende sozinho" },
        { at: s("N34") + 3, kind: "close", on: ["tel"], label: "close — Teo olha o rádio" },
      ],
      under: (t) => sofa(1900, FLOOR) + porta(2050, FLOOR, 0, true) + relogio(-760, 420, 23, 50, 90) +
        radio(RX, RY, ramp(t, radioOn, radioOn + 0.4), t < radioOn ? 0.2 : 0.2 + 0.6 * ramp(t, radioOn, radioOn + 3), 1.1),
      screen: (t) => {
        const near = t > radioOn ? 0.55 : 0.86;
        return lanterna(VW * 0.5 + 220 * Math.sin(t * 0.7), VH * 0.48, 620, near);
      },
    });
    cue([
      { at: a, type: "noiteCasa", dur: b - a, gain: 0.35 }, { at: a + 0.3, type: "chave", gain: 0.6 }, { at: a + 1.2, type: "arrasta", gain: 0.5 },
      { at: s("N31"), type: "tique", dur: b - s("N31"), gain: 0.25 }, { at: e("N31") - 0.3, type: "passosLentos", dur: e("N32") - e("N31") + 0.3, gain: 0.55 },
      { at: e("N32"), type: "silencio", dur: 0.9 }, { at: radioOn, type: "clique", gain: 0.7 }, { at: radioOn + 0.1, type: "chiadoRadio", dur: b - radioOn, gain: 0.45 },
      { at: radioOn + 0.1, type: "interferencia", dur: 2.5, gain: 0.4 },
    ]);
    music(a, s("N34"), "noite");
  }

  // ================================================================== BLOCO 6 — CLIFFHANGER
  // C18 · A voz no rádio
  {
    const a = cur;
    seq(0.4, "R01", 0.4, "T18", 0.8, "R02", 0.6, "R03", 1.0, "R04", 1.0);
    const b = cur;
    scene({
      id: "c18", title: "A voz no rádio", desc: "Uma voz de mulher fala com o Teo pelo nome: 'você acordou de novo'. E solta a regra: nunca saia depois da meia-noite. E não abra a porta para ninguém.",
      set: cozinhaNoite, start: a, end: b,
      actors: [{ id: "tel", x: 800, face: "right" }],
      acting: [
        ...ex("tel", a, "choque", 0), look("tel", a, [RX, RY - 120]),
        ...ex("tel", s("T18"), "pavor"), fala("tel", "T18"),
        ...ex("tel", s("R03"), "medo"), gest("tel", s("R03"), "telTremble", 6),
        ...ex("tel", s("R04") + 2, "choque"),
      ],
      shots: [
        { at: a, kind: "detalhe", pose: D(RX, RY - 140, 2.8), to: { zoom: 3.1 }, label: "detalhe baixo — o rádio, enorme" },
        { at: s("T18"), kind: "close", on: ["tel"], zoomK: 1.25, label: "close — '...de novo?'" },
        { at: s("R02"), kind: "medio", on: ["tel"], label: "médio — a lanterna tremendo na mão" },
        { at: s("R03"), kind: "detalhe", pose: D(RX, RY - 140, 3.2), to: { zoom: 3.6 }, label: "detalhe — 'nunca saia depois da meia-noite'" },
        { at: s("R04"), kind: "close", on: ["tel"], push: 1.05, label: "close — 'nem pra quem tiver a voz de quem você ama'" },
        { at: e("R04") + 0.3, kind: "detalhe", pose: D(RX, RY - 140, 2.6), label: "detalhe — o rádio apaga num estalo" },
      ],
      under: (t) => sofa(1900, FLOOR) + porta(2050, FLOOR, 0, true) + radio(RX, RY, 1 - ramp(t, e("R04") + 0.3, e("R04") + 0.36), 0.8, 1.1),
      screen: (t) => lanterna(VW * 0.5, VH * 0.48, 640, t > e("R04") + 0.36 ? 0.9 : 0.55),
    });
    cue([{ at: a, type: "chiadoRadio", dur: e("R04") + 0.3 - a, gain: 0.3 }, { at: s("R03") - 0.4, type: "interferencia", dur: 0.6, gain: 0.35 },
      { at: e("R04") + 0.3, type: "clique", gain: 0.8 }, { at: e("R04") + 0.32, type: "silencio", dur: 0.7 }]);
    music(a, b, "radio");
  }

  // C19 · O calendário: seis dias riscados com a letra dele
  {
    const a = cur;
    seq(0.6, "N35", 0.4, "N36", "T19", 0.8);
    const b = cur;
    const CX = -760, CY = 1000;
    scene({
      id: "c19", title: "O calendário", desc: "Na parede, o calendário: seis dias riscados com a letra do Teo. No sétimo: 'NÃO ABRA'.",
      set: cozinhaNoite, start: a, end: b,
      actors: [{ id: "tel", x: -300, face: "left" }],
      acting: [...ex("tel", a, "medo", 0), look("tel", a, [CX, CY]), ...ex("tel", s("N36") + 1.5, "pavor"), ...ex("tel", s("T19"), "desespero"), fala("tel", "T19"), gest("tel", s("T19"), "telBackAway", 3)],
      shots: [
        { at: a, kind: "medio", on: ["tel"], label: "médio — a lanterna ilumina a parede" },
        { at: s("N35") + 1.6, kind: "detalhe", pose: D(CX, CY + 20, 2.0), to: { zoom: 2.3 }, label: "detalhe — seis dias riscados com a letra dele" },
        { at: s("N36") + 1.0, kind: "detalhe", pose: D(CX + 50, CY + 110, 4.0), label: "detalhe — no dia 7: NÃO ABRA" },
        { at: s("T19"), kind: "close", on: ["tel"], label: "close — 'eu nunca escrevi isso'" },
      ],
      under: () => calendario(CX, CY, 6, true, 1.0),
      screen: (t) => lanterna(VW * 0.45, VH * 0.45, 600, 0.82),
    });
    cue([{ at: a, type: "noiteCasa", dur: b - a, gain: 0.35 }, { at: s("N36") + 1.0, type: "impacto", gain: 0.6 }]);
    music(a, b, "noite");
  }

  // C20 · A porta: meia-noite e a voz da mãe
  {
    const a = cur;
    seq(0.8, 2.2, "L04", 0.6, "T20", 0.8, "L05", 0.8, "N37", 0.5, "N38", 0.6);
    const knob = cur;
    cur = r3(cur + 2.0);
    const blk = cur;
    seq(1.6, "N39", 3.6);
    const b = cur;
    const DX = 2050;
    const knock = a + 0.9;
    scene({
      id: "c20", title: "Meia-noite: alguém bate na porta", desc: "O relógio vira meia-noite. Três batidas. A voz da mãe pede para entrar. Mas por que ela não usou a chave? A maçaneta começa a girar.",
      set: cozinhaNoite, start: a, end: b,
      actors: [{ id: "tel", x: 1300, face: "right" }],
      acting: [
        ...ex("tel", a, "medo", 0), ...ex("tel", knock, "susto", 0.08), gest("tel", knock, "telFreeze", 3), look("tel", knock, [DX, 1100]),
        ...ex("tel", s("T20"), "chorando"), fala("tel", "T20"),
        ...ex("tel", s("N37"), "tristeza"), ...ex("tel", s("N38"), "pavor"), gest("tel", s("N38"), "telBackAway", 3),
      ],
      shots: [
        { at: a, kind: "detalhe", pose: D(-760, 420, 2.6), label: "detalhe — o relógio vira meia-noite" },
        { at: knock, kind: "detalhe", pose: D(DX, 1100, 1.3), label: "detalhe — três batidas na porta" },
        { at: s("L04"), kind: "close", on: ["tel"], label: "close — a voz da mãe atrás da porta" },
        { at: s("T20"), kind: "close", on: ["tel"], zoomK: 1.25, label: "close fechado — '...mãe?'" },
        { at: s("L05"), kind: "detalhe", pose: D(DX, 1050, 1.6), to: { zoom: 1.8 }, label: "detalhe — a porta, a voz chegando mais perto" },
        { at: s("N37"), kind: "close", on: ["tel"], push: 1.05, label: "close — era a voz dela" },
        { at: s("N38"), kind: "medio", on: ["tel"], label: "médio — 'por que ela não usou a chave?'" },
        { at: knob, kind: "detalhe", pose: D(DX + 130, FLOOR - 380, 4.2), label: "detalhe — a maçaneta começa a girar sozinha" },
      ],
      under: (t) => sofa(1900, FLOOR) + porta(DX, FLOOR, ramp(t, knob + 0.2, knob + 1.8), true) + relogio(-760, 420, t < a + 0.6 ? 23 : 0, t < a + 0.6 ? 59 : 0, 90),
      screen: (t) => lanterna(VW * 0.52, VH * 0.48, 600, 0.84) + preto(ramp(t, blk, blk + 0.05)) + cartela("DIA 1 de 7", ramp(t, blk + 1.5, blk + 1.7), 150, "#ff3a2a", 500) +
        cartela("EPISÓDIO 2 EM BREVE", ramp(t, e("N39") + 0.6, e("N39") + 1.0), 64, "#fff", 680),
    });
    cue([
      { at: a + 0.6, type: "sinoMeiaNoite", gain: 0.6 }, { at: knock, type: "batidas", gain: 0.9 }, { at: a, type: "noiteCasa", dur: blk - a, gain: 0.3 },
      { at: knob + 0.2, type: "macaneta", gain: 0.8 }, { at: blk, type: "silencio", dur: 1.4 }, { at: blk + 1.5, type: "impacto", gain: 1.0 },
    ]);
    music(a, knob, "noite");
    music(knob, blk, "climax");
    music(blk + 1.5, b, "fim");
  }

  ep.duration = r3(cur);
  ep.timings.duration = ep.duration;
  return ep;
}
