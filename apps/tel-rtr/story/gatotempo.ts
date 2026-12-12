/**
 * "O Gato Que Conseguia Voltar o Tempo" — Mundo do Teo, Short vertical 1080×1920 (~1:45).
 * Roteiro: roteiros/gatotempo.md; falas: roteiros/gatotempo_falas.txt; durações: story/gatotempo.vozes.json
 * (python3 engine/vozes_gatotempo.py — fala sem áudio fica com duração estimada e o vídeo é refeito depois).
 * Teo = boneco do Tel; Dona Lia = "mae"; Bolinho = "bolinho" (o gato do Tel com a coleira de 7 estrelinhas);
 * Davi = o amigo goleiro; Seu Otávio = o padeiro. O motorista do ônibus é desenhado no próprio ônibus.
 *
 * As estrelinhas: cada miado apaga uma (a 7ª primeiro). No gancho (o futuro) só resta uma, que apaga no miado.
 */
import type { ActionDef } from "@anime-studio/core";
import { EXPR, expr } from "../engine/acting";
import { BRILHO_COR, ESTRELA_COR } from "../engine/cast";
import type { ActorFx, SceneFx } from "../engine/post";
import type { ActorDef, SceneStory, Timings } from "../engine/production";
import type { ShotDef } from "../engine/shots";
import { COZINHA } from "../engine/sets_gato";
import { cozinhaDia } from "../engine/sets_cidade7";
import { ruaVitrines } from "../engine/sets_espelhos";
import {
  FAIXA, FLOOR, QUADRA, SALA, bandeja, bola, brilhos, coleiraVazia, copo, coxinha, flash, gol, mochilaAberta, ondaMiado, onibus, pao, preto,
  quadrinha, rebobina, relogioSala, retrato, ruaFaixa, sala, titulo,
} from "../engine/sets_gatotempo";
import VOZES from "./gatotempo.vozes.json";

export const GATOTEMPO_CAST = ["tel", "mae", "bolinho", "davi", "otavio"];
const r3 = (x: number) => +x.toFixed(3);
const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const ramp = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

type A = ActionDef;
const act = (o: Record<string, unknown>) => ({ ...o, at: r3(o.at as number) }) as unknown as A;
const ex = (actor: string, at: number, e: keyof typeof EXPR, d = 0.22) => expr(actor, r3(at), e, d);
const emo = (actor: string, at: number, value: string, duration = 0.3) => act({ at, actor, action: "pose", control: "emotion", value, duration });
const gest = (actor: string, at: number, clip: string, duration: number, extra: Record<string, unknown> = {}) =>
  act({ at, actor, action: "play", clip, duration, layer: 1, fadeIn: 0.15, fadeOut: 0.35, ...extra });
const walk = (actor: string, at: number, x: number, duration: number, clip = "telWalk", y?: number) =>
  act({ at, actor, action: "walkTo", x, duration, clip, ...(y !== undefined ? { y } : {}) });
const face = (actor: string, at: number, direction: "left" | "right") => act({ at, actor, action: "face", direction });
const look = (actor: string, at: number, target: string | [number, number] | null) => act({ at, actor, action: "lookAt", target });
const say = (actor: string, at: number, text: string, duration: number) => act({ at, actor, action: "say", text, duration });
/** O gato: pose base sentado (camada 2), por baixo dos gestos. */
const catBase = (at: number, clip = "sit", dur = 60) => act({ at, actor: "bolinho", action: "play", clip, layer: 2, fadeIn: 0.01, duration: dur });

export interface SoundCue { at: number; type: string; dur?: number; gain?: number; [k: string]: unknown }
export interface Voz { code: string; voz: string; text: string; dur: number; real: boolean; words?: [number, number][] }
export interface Episode {
  timings: Timings;
  stories: SceneStory[];
  fx: Record<string, SceneFx>;
  sfx: SoundCue[];
  duration: number;
  sceneInfo: Record<string, { title: string; description: string }>;
  music: { from: number; to: number; mood: string }[];
  voices: { code: string; voz: string; start: number; dur: number; real: boolean; fx: string }[];
  /** Momentos de cada miado (para o QC das estrelinhas e para o som). */
  miados: { at: number; apaga: number }[];
  /** Palavras destacadas nas legendas. */
  destaques: string[];
}

const VOZ_FX: Record<string, string> = { T01: "grito", T03: "grito" };
const APAGADA = "#4a4436";

export function gatotempoEpisode(): Episode {
  const V = new Map((VOZES as Voz[]).map((v) => [v.code, v]));
  const ep: Episode = { timings: { duration: 0, lines: [] }, stories: [], fx: {}, sfx: [], duration: 0, sceneInfo: {}, music: [], voices: [], miados: [], destaques: ["ÔNIBUS", "MIOU", "DEZ", "SEGUNDOS", "SETE", "ESTRELINHAS", "ÚLTIMO", "MIADO", "MEIA-NOITE", "PORTA", "VAZIA", "COXINHA"] };
  const L: Record<string, { s: number; e: number; words: string[]; ws?: number[] }> = {};
  let cur = 0;
  const seq = (...items: (string | number)[]) => {
    items.forEach((it, i) => {
      if (typeof it === "number") return void (cur = r3(cur + it));
      const v = V.get(it);
      if (!v) throw new Error(`fala ${it} não existe`);
      const words = v.text.split(/\s+/);
      L[it] = { s: cur, e: r3(cur + v.dur), words };
      const step = v.dur / words.length;
      const wt = (k: number): [number, number] => (v.words ? [cur + v.words[k][0], cur + v.words[k][1]] : [cur + k * step, cur + (k + 1) * step]);
      L[it].ws = words.map((_, k) => r3(wt(k)[0]));
      ep.timings.lines.push({ text: v.text, start: cur, end: L[it].e, words: words.map((w, k) => ({ w, start: r3(wt(k)[0]), end: r3(wt(k)[1]) })) });
      ep.voices.push({ code: it, voz: v.voz, start: cur, dur: v.dur, real: v.real, fx: VOZ_FX[it] ?? "" });
      cur = L[it].e;
      if (typeof items[i + 1] !== "number") cur = r3(cur + 0.3);
    });
  };
  const s = (c: string) => L[c].s;
  const e = (c: string) => L[c].e;
  /** Início da palavra `i` da fala (estimado por divisão igual; quando o áudio real chega, as falas são realinhadas). */
  const w = (c: string, i: number) => (L[c].ws ? L[c].ws![Math.min(i, L[c].ws!.length - 1)] : r3(L[c].s + ((L[c].e - L[c].s) * i) / L[c].words.length));
  const cue = (list: SoundCue[]) => ep.sfx.push(...list.map((c) => ({ ...c, at: r3(c.at), ...(c.dur !== undefined ? { dur: r3(c.dur) } : {}) })));
  const music = (from: number, to: number, mood: string) => ep.music.push({ from: r3(from), to: r3(to), mood });

  // ---- As estrelinhas: quantas estão acesas no tempo t (do episódio).
  let ganchoFim = 0, ganchoMiado = 0, piscaDe = -1, piscaAte = -1;
  const acesas = (t: number) => {
    if (t < ganchoFim) return t < ganchoMiado ? 1 : 0;
    let n = 7;
    for (const m of ep.miados) if (m.at >= ganchoFim && t >= m.at) n--;
    if (n === 1 && t >= piscaDe && t < piscaAte) return Math.floor(t * 8) % 2 ? 1 : 0;
    return Math.max(0, n);
  };
  const estrelas = (svg: string, t: number) => {
    const n = acesas(t);
    for (let k = n + 1; k <= 7; k++) svg = svg.split(ESTRELA_COR(k)).join(APAGADA).split(`fill="${BRILHO_COR(k)}"`).join('fill="none"');
    return svg;
  };
  /** Um miado mágico: o gato abre a boca, a onda sai da cabeça, o som e a estrelinha. */
  const miado = (t: number): A[] => {
    ep.miados.push({ at: r3(t), apaga: 0 });
    cue([{ at: t, type: "miado", gain: 0.9 }, { at: t + 0.25, type: "rebobina", dur: 1.1, gain: 0.55 }, { at: t + 0.05, type: "estrelaApaga", gain: 0.5 }]);
    return [gest("bolinho", t, "talk", 0.8, { layer: 3, fadeIn: 0.05, fadeOut: 0.2 }), say("bolinho", t, "miau", 0.6), emo("bolinho", t, "happy", 0.1)];
  };

  interface Spec {
    id: string; title: string; desc: string; set: SceneStory["set"]; start: number; end: number; actors: ActorDef[]; acting: A[]; shots: ShotDef[];
    under?: (t: number) => string; over?: (t: number) => string; screen?: (t: number) => string; actors_fx?: Record<string, ActorFx>;
  }
  function scene(sp: Spec): void {
    const loc = (t: number) => r3(t - sp.start);
    const gg = <T,>(fn?: (t: number) => T) => (fn ? (t: number) => fn(t + sp.start) : undefined);
    ep.stories.push({
      id: sp.id, set: sp.set, start: sp.start, end: sp.end, actors: sp.actors,
      acting: sp.acting.map((a) => ({ ...a, at: Math.max(0, loc((a as { at: number }).at)) }) as A),
      shots: sp.shots.map((sh) => ({ ...sh, at: Math.max(0, loc(Math.round(sh.at * 30) / 30)) })),
    });
    const actors = sp.actors_fx ? Object.fromEntries(Object.entries(sp.actors_fx).map(([id, f]) => [id, { ...f, overlay: gg(f.overlay), spin: gg(f.spin), clones: gg(f.clones), hide: gg(f.hide) } as ActorFx])) : undefined;
    ep.fx[sp.id] = {
      raw: (svg, t) => estrelas(svg, t + sp.start),
      ...(sp.under ? { under: gg(sp.under) } : {}), ...(sp.over ? { over: gg(sp.over) } : {}), ...(sp.screen ? { screen: gg(sp.screen) } : {}), ...(actors ? { actors } : {}),
    };
    ep.sceneInfo[sp.id] = { title: sp.title, description: sp.desc };
  }
  const fala = (actor: string, code: string) => say(actor, s(code), V.get(code)!.text, r3(e(code) - s(code)));
  const D = (x: number, y: number, zoom: number) => ({ x, y, zoom });
  /** Força do efeito de rebobinar em t, para um miado em m (dura ~1,3 s). */
  const rew = (t: number, m: number, len = 1.3) => (t < m + 0.15 || t > m + 0.15 + len ? 0 : Math.min(1, (t - m - 0.15) / 0.15, (m + 0.15 + len - t) / 0.25));

  // Medidas usadas em várias cenas
  const CAT = 1.7;
  const MESA_Y = COZINHA.tableTop - 18;
  /** Pescoço/cabeça do gato sentado (aprox.), para ondas e planos de detalhe. */
  const cabeca = (x: number, y: number, dir: 1 | -1) => [x + dir * 100, y - 260] as const;

  // ================================================================== 1 · GANCHO (o futuro)
  {
    const a = cur;
    seq(0.15, "T01", "N01", 0.2);
    const tMiado = w("N01", 8);
    ganchoMiado = tMiado + 0.05;
    const tVolta = w("N01", 10);
    const b = r3(cur + 0.2);
    cur = b;
    ganchoFim = b;
    const TX = 330, GX = 560, MX = 1080;
    const busX = (t: number) => {
      // vem da direita até quase a mãe; depois do miado, volta para trás (o mundo rebobinando)
      const xa = 2500, xb = 1180;
      if (t < tMiado) return lerp(xa, xb, ease((t - a) / (tMiado - a)) * 0.92 + 0.08 * ((t - a) / (tMiado - a)));
      return lerp(xb, xa + 600, ramp(t, tVolta - 0.2, b));
    };
    scene({
      id: "g01", title: "Gancho: o ônibus e o miado", desc: "O ônibus vem direto na Dona Lia, na faixa. Teo grita. O Bolinho mia, a última estrelinha apaga e o mundo anda para trás.",
      set: ruaFaixa, start: a, end: b,
      actors: [{ id: "tel", x: TX, face: "right" }, { id: "mae", x: MX, y: FAIXA.mae, face: "left" }, { id: "bolinho", x: GX, scale: CAT, face: "left" }],
      acting: [
        ...ex("tel", a, "desespero", 0), gest("tel", a, "telPointSlow", r3(s("N01") - a)), fala("tel", "T01"),
        ...ex("mae", a, "tranquila", 0), gest("mae", a, "telHold", r3(w("N01", 4) - a)), look("mae", a, [MX - 40, 1700]),
        look("mae", w("N01", 4), [1800, 1400]), ...ex("mae", w("N01", 4), "pavor", 0.1), gest("mae", w("N01", 4), "telFreeze", 3),
        catBase(a), emo("bolinho", a, "sad", 0), look("bolinho", a, "tel"),
        ...miado(tMiado),
        ...ex("tel", tMiado + 0.3, "choque"),
      ],
      shots: [
        { at: a, kind: "close", on: ["tel"], zoomK: 1.1, label: "close — Teo grita 'MÃE!'" },
        { at: s("N01"), kind: "geral", on: ["mae"], x: 1250, label: "geral — o ônibus vindo direto na mãe, na faixa" },
        { at: w("N01", 7), kind: "detalhe", pose: D(GX - 80, FLOOR - 250, 3.4), label: "detalhe — o Bolinho mia (a última estrelinha apaga)" },
        { at: tVolta, kind: "geral", on: ["mae"], x: 1250, label: "geral — o mundo anda para trás: o ônibus volta" },
      ],
      under: (t) => onibus(busX(t), FAIXA.mae - 40, t < tMiado ? -t * 400 : -tMiado * 400 + (t - tMiado) * 400, 1, t < tMiado ? ramp(t, s("N01"), s("N01") + 0.5) : 0, t, 1.0),
      over: (t) => ondaMiado(GX - 110, FLOOR - 250, t - tMiado) + brilhos(GX - 100, FLOOR - 140, t - tMiado, 6, 80),
      screen: (t) => rebobina(t, t < tVolta - 0.2 ? 0 : Math.min(1, (t - tVolta + 0.2) / 0.2)) + flash(ramp(t, b - 0.35, b)),
    });
    cue([
      { at: a, type: "ruaTarde", dur: b - a, gain: 0.35 }, { at: a + 0.1, type: "buzina", dur: 1.4, gain: 0.8 }, { at: s("N01"), type: "freio", dur: tMiado - s("N01"), gain: 0.6 },
      { at: a, type: "motorOnibus", dur: tMiado - a, gain: 0.5 }, { at: tMiado - 0.1, type: "silencio", dur: 0.4 },
    ]);
    music(a, tMiado, "urgente");
    music(tVolta, b, "rebobina");
  }

  // ================================================================== 2 · 24 HORAS ANTES — o copo
  let tCopo = 0, tMiado1 = 0;
  {
    const a = cur;
    seq(1.3, "N02");
    tCopo = w("N02", 12);
    seq("N03", 0.2);
    tMiado1 = s("N03") + 0.2;
    const b = cur;
    const tVidro0 = w("N03", 4), tVidro1 = w("N03", 12);
    const GX = COZINHA.tableX - 260, CX = COZINHA.tableX + 220, TX = 1350;
    const u = (t: number) => {
      if (t < tCopo) return 0;
      if (t < tVidro0) return Math.min(1, (t - tCopo) / 0.9);
      return 1 - ease((t - tVidro0) / (tVidro1 - tVidro0));
    };
    scene({
      id: "g02", title: "24 horas antes: o copo", desc: "Bolinho anda na mesa e derruba o copo, que se espatifa. Ele mia: os cacos sobem, voltam para a mesa e o copo fica inteiro.",
      set: cozinhaDia, start: a, end: b,
      actors: [{ id: "bolinho", x: GX, y: MESA_Y, scale: CAT, face: "right" }, { id: "tel", x: TX, face: "left" }],
      acting: [
        act({ at: a, actor: "bolinho", action: "play", clip: "idle", layer: 2, fadeIn: 0.01, duration: 3 }), emo("bolinho", a, "neutral", 0),
        walk("bolinho", w("N02", 6), CX - 170, r3(tCopo - w("N02", 6) - 0.1), "walk"), catBase(tCopo + 0.1), look("bolinho", tCopo + 0.4, [CX + 120, FLOOR]),
        ...ex("tel", a, "neutro", 0), gest("tel", a, "telHold", r3(tCopo - a)), look("tel", a, [TX - 60, 1000]),
        ...ex("tel", tCopo + 0.2, "susto", 0.08), gest("tel", tCopo + 0.2, "telStartle", 1.4), look("tel", tCopo + 0.3, [CX + 120, FLOOR]),
        ...miado(tMiado1), look("tel", tMiado1 + 0.2, "bolinho"),
        ...ex("tel", tVidro0, "surpresa"), gest("tel", tVidro0, "telHandMouth", 2.4), ...ex("tel", tVidro1, "choque"),
      ],
      shots: [
        { at: a, kind: "detalhe", pose: D(COZINHA.tableX, 1050, 1.25), label: "geral — a cozinha, Bolinho andando na mesa" },
        { at: w("N02", 9), kind: "detalhe", pose: D(CX, MESA_Y - 120, 2.3), label: "detalhe — o rabo do gato bate no copo" },
        { at: tCopo + 0.4, kind: "detalhe", pose: D(CX + 120, FLOOR - 120, 2.4), label: "detalhe — o copo espatifado no chão" },
        { at: tMiado1 - 0.3, kind: "detalhe", pose: D(CX - 200, MESA_Y - 230, 2.4), label: "detalhe — o Bolinho mia" },
        { at: tVidro0, kind: "detalhe", pose: D(CX + 60, (MESA_Y + FLOOR) / 2 - 60, 1.8), label: "detalhe — os cacos sobem pela mesa" },
        { at: w("N03", 13), kind: "close", on: ["tel"], label: "close — Teo de queixo caído" },
      ],
      under: (t) => copo(CX, MESA_Y, FLOOR, u(t)),
      over: (t) => ondaMiado(CX - 70, MESA_Y - 260, t - tMiado1),
      screen: (t) => flash(1 - ramp(t, a, a + 0.4)) + titulo("24 HORAS ANTES", t < a + 1.6 ? 1 - ramp(t, a + 1.3, a + 1.6) : 0, 960, 104) + rebobina(t, t >= tVidro0 - 0.1 && t < tVidro1 ? Math.min(1, (t - tVidro0 + 0.1) / 0.2, (tVidro1 - t) / 0.3) : 0),
    });
    cue([{ at: a, type: "casaDia", dur: b - a, gain: 0.3 }, { at: tCopo + 0.5, type: "vidroQuebra", gain: 0.9 }, { at: tVidro0, type: "vidroVolta", dur: tVidro1 - tVidro0, gain: 0.6 }, { at: tVidro1, type: "plim", gain: 0.6 }]);
    music(a + 1.3, tCopo, "leve");
    music(tMiado1, b, "magia");
  }

  // ================================================================== 3 · A descoberta e a pior ideia
  {
    const a = cur;
    seq(0.1, "N04", 0.3);
    const b = cur;
    const TX = 760;
    scene({
      id: "g03", title: "Cada miado: dez segundos", desc: "Teo entende: cada miado volta a cidade dez segundos. E tem a pior ideia possível.",
      set: cozinhaDia, start: a, end: b,
      actors: [{ id: "tel", x: TX, face: "left" }, { id: "bolinho", x: TX - 330, scale: CAT, face: "right" }],
      acting: [
        ...ex("tel", a, "surpresa", 0), look("tel", a, "bolinho"), gest("tel", w("N04", 4), "telThink", 2.6), ...ex("tel", w("N04", 4), "desconfianca"),
        catBase(a), emo("bolinho", a, "happy", 0), look("bolinho", a, "tel"),
        face("tel", w("N04", 12), "right"), ...ex("tel", w("N04", 12), "convencido"), gest("tel", w("N04", 13), "telStrut", 2.2),
      ],
      shots: [
        { at: a, kind: "geral", on: ["tel"], x: TX - 170, label: "geral — Teo olha o gato" },
        { at: w("N04", 5), kind: "detalhe", pose: D(960, 560, 1.4), label: "detalhe — relógio da cozinha girando 10 segundos para trás" },
        { at: w("N04", 12), kind: "close", on: ["tel"], push: 1.05, label: "close — o sorriso da pior ideia possível" },
      ],
      under: (t) => {
        const k = ramp(t, w("N04", 5), w("N04", 11));
        return `<g transform="translate(960 560)"><circle r="150" fill="#fffaf0" stroke="#2b2330" stroke-width="10"/><path d="M0 0 L${(110 * Math.sin(-k * 2 * Math.PI)).toFixed(1)} ${(-110 * Math.cos(-k * 2 * Math.PI)).toFixed(1)}" stroke="#d84a3a" stroke-width="8" stroke-linecap="round"/><text y="70" font-family="Arial Black,Arial" font-size="44" fill="#2b2330" text-anchor="middle">-${Math.round(10 * k)}s</text></g>`;
      },
    });
    cue([{ at: a, type: "casaDia", dur: b - a, gain: 0.25 }, { at: w("N04", 5), type: "tique", dur: 2.4, gain: 0.5 }, { at: w("N04", 12), type: "risada", gain: 0.0 }]);
    music(a, b, "travessa");
  }

  // ================================================================== 4 · Montagem: o pão e o gol
  {
    const a = cur;
    seq(0.1, "N05", 0.3);
    const b = cur;
    const corte = w("N05", 7) - 0.1;
    // --- pão (cozinha)
    const tSolta = w("N05", 1), tM2 = w("N05", 4) - 0.05, tVolta = w("N05", 5);
    const TX = 700, GX = 300;
    const paoY = (t: number) => (t < tSolta ? FLOOR - 430 : t < tM2 + 0.3 ? lerp(FLOOR - 430, FLOOR - 30, Math.min(1, ((t - tSolta) / 0.45) ** 2)) : lerp(FLOOR - 30, FLOOR - 430, ramp(t, tVolta, tVolta + 0.8)));
    scene({
      id: "g04", title: "Montagem: o pão", desc: "Teo derruba o pão de propósito. Miado. O pão sobe de volta para a mão dele.",
      set: cozinhaDia, start: a, end: corte,
      actors: [{ id: "tel", x: TX, face: "left" }, { id: "bolinho", x: GX, scale: CAT, face: "right" }],
      acting: [
        ...ex("tel", a, "convencido", 0), gest("tel", a, "telHold", r3(tSolta - a)), look("tel", tSolta, [TX - 90, FLOOR]),
        catBase(a), look("bolinho", a, "tel"), ...miado(tM2), ...ex("tel", tVolta, "alegria"), gest("tel", tVolta + 0.4, "telJoy", 1.4),
      ],
      shots: [{ at: a, kind: "geral", on: ["tel"], x: 650, label: "geral — Teo solta o pão de propósito" }],
      under: (t) => pao(TX - 110, paoY(t), t < tSolta ? 0 : t < tM2 + 0.3 ? 160 * Math.min(1, (t - tSolta) / 0.45) : 160 * (1 - ramp(t, tVolta, tVolta + 0.8))),
      over: (t) => ondaMiado(GX + 100, FLOOR - 260, t - tM2),
      screen: (t) => rebobina(t, rew(t, tM2, 0.9)),
    });
    cue([{ at: tSolta + 0.45, type: "plof", gain: 0.6 }, { at: tVolta, type: "whooshVolta", gain: 0.5 }]);
    // --- gol (quadrinha)
    const tChute = w("N05", 8), tM3 = w("N05", 10) - 0.05, tGol = w("N05", 11) + 0.15;
    const PX = 900, GKX = QUADRA.golX;
    const bolaPos = (t: number): [number, number] => {
      if (t < tChute) return [PX + 90, FLOOR - 40];
      if (t < tM3 + 0.2) { // chute pra fora (por cima do gol)
        const u = Math.min(1, (t - tChute) / 0.7);
        return [lerp(PX + 90, GKX + 500, u), FLOOR - 40 - 700 * Math.sin(Math.PI * u * 0.8) - 200 * u];
      }
      if (t < tGol) { // volta para o pé
        const u = ramp(t, tM3 + 0.2, tGol - 0.1);
        return [lerp(GKX + 500, PX + 90, u), lerp(FLOOR - 40 - 700 * Math.sin(Math.PI * 0.8) - 200, FLOOR - 40, u)];
      }
      const u = Math.min(1, (t - tGol) / 0.45); // agora no ângulo
      return [lerp(PX + 90, GKX + 120, u), FLOOR - 40 - 260 * Math.sin(Math.PI * u * 0.9) - 180 * u];
    };
    scene({
      id: "g05", title: "Montagem: o gol", desc: "Teo chuta para fora. Miado. A bola volta. Ele chuta de novo: no ângulo, o Davi nem vê.",
      set: quadrinha, start: corte, end: b,
      actors: [{ id: "tel", x: PX, face: "right" }, { id: "davi", x: GKX - 40, face: "left" }, { id: "bolinho", x: PX - 330, scale: CAT, face: "right" }],
      acting: [
        ...ex("tel", corte, "decidido", 0), gest("tel", tChute - 0.2, "telLean", 0.6), ...ex("tel", tChute + 0.5, "vergonha"),
        ...ex("davi", corte, "convencido", 0), gest("davi", tChute + 0.3, "telJoy", 1.0),
        catBase(corte), look("bolinho", corte, "tel"), ...miado(tM3),
        gest("tel", tGol - 0.2, "telLean", 0.5), ...ex("davi", tGol + 0.2, "choque", 0.1), gest("davi", tGol + 0.2, "telStartle", 1.2),
        ...ex("tel", tGol + 0.5, "alegria"), gest("tel", tGol + 0.5, "telJoy", 1.6),
      ],
      shots: [
        { at: corte, kind: "geral", on: ["tel"], x: 1150, label: "geral — a quadrinha: Teo chuta para fora" },
        { at: tM3 - 0.2, kind: "detalhe", pose: D(PX - 230, FLOOR - 230, 2.4), label: "detalhe — Bolinho mia" },
        { at: tGol - 0.2, kind: "geral", on: ["tel"], x: 990, label: "geral — segunda chance: GOL no ângulo" },
      ],
      under: (t) => gol(GKX + 80, FLOOR + 10, t > tGol + 0.45 ? Math.exp(-(t - tGol - 0.45) * 3) : 0),
      over: (t) => { const [x, y] = bolaPos(t); return bola(x, y, -t * 720) + ondaMiado(PX - 230, FLOOR - 260, t - tM3); },
      screen: (t) => rebobina(t, rew(t, tM3, Math.max(0.6, tGol - tM3 - 0.35))),
    });
    cue([{ at: corte, type: "parque", dur: b - corte, gain: 0.3 }, { at: tChute, type: "chute", gain: 0.8 }, { at: tGol, type: "chute", gain: 0.9 }, { at: tGol + 0.45, type: "rede", gain: 0.7 }, { at: tGol + 0.5, type: "torcida", dur: 1.6, gain: 0.5 }]);
    music(a, b, "travessa");
  }

  // ================================================================== 5 · Montagem: bronca, piada, coxinha
  {
    const a = cur;
    seq(0.1, "N06", 0.3);
    const b = cur;
    const c1 = w("N06", 8) - 0.05, c2 = w("N06", 11) - 0.05, c3 = w("N06", 13) - 0.05;
    // --- bronca (sala)
    const tM4 = w("N06", 9) + 0.1;
    scene({
      id: "g06", title: "Montagem: a bronca", desc: "Dona Lia começa a bronca. Miado. Teo volta dez segundos e sai de fininho antes dela abrir a boca.",
      set: () => sala(false), start: a, end: c2,
      actors: [{ id: "mae", x: 1150, face: "left" }, { id: "tel", x: 720, face: "right" }, { id: "bolinho", x: 420, scale: CAT, face: "right" }],
      acting: [
        ...ex("tel", a, "alegria", 0), gest("tel", a, "telStrut", 2), ...ex("mae", a, "neutro", 0),
        ...ex("mae", c1, "desconfianca", 0.1), gest("mae", c1, "telAccuse", 1.4), look("mae", c1, "tel"), ...ex("tel", c1, "semGraca", 0.1),
        catBase(a), look("bolinho", a, "tel"), ...miado(tM4),
        face("tel", tM4 + 0.6, "left"), walk("tel", tM4 + 0.6, 250, 1.2, "telRun"), ...ex("tel", tM4 + 0.6, "convencido"),
      ],
      shots: [
        { at: a, kind: "geral", on: ["tel"], x: 900, label: "geral — Teo andando todo feliz pela sala" },
        { at: c1, kind: "medio", on: ["mae"], label: "médio — a bronca começando" },
        { at: tM4 - 0.15, kind: "geral", on: ["tel"], x: 760, label: "geral — miado: Teo foge antes da bronca" },
      ],
      under: () => relogioSala(SALA.relogioX, FLOOR, 4, 10, 0) + retrato(SALA.sofaX - 260, SALA.fotosY, 1) + retrato(SALA.sofaX + 120, SALA.fotosY - 40, 1, 200, 160, "#c8a040"),
      over: (t) => ondaMiado(520, FLOOR - 260, t - tM4),
      screen: (t) => rebobina(t, rew(t, tM4, 0.7)),
    });
    // --- piada (quadrinha)
    const tM5 = w("N06", 11) + 0.25;
    scene({
      id: "g07", title: "Montagem: a piada", desc: "Teo conta a piada de novo, já sabendo o final: o Davi chora de rir.",
      set: quadrinha, start: c2, end: c3,
      actors: [{ id: "tel", x: 640, face: "right" }, { id: "davi", x: 960, face: "left" }, { id: "bolinho", x: 380, scale: CAT, face: "right" }],
      acting: [
        ...ex("tel", c2, "convencido", 0), gest("tel", c2, "telAsk", 1.4), ...ex("davi", c2, "neutro", 0), catBase(c2), ...miado(tM5),
        ...ex("davi", tM5 + 0.5, "alegria", 0.1), gest("davi", tM5 + 0.5, "telJoy", 1.6),
      ],
      shots: [{ at: c2, kind: "geral", on: ["tel"], x: 700, label: "geral — a piada repetida: Davi morre de rir" }],
      over: (t) => ondaMiado(480, FLOOR - 260, t - tM5),
      screen: (t) => rebobina(t, rew(t, tM5, 0.5)),
    });
    // --- coxinha (padaria)
    const tM6 = w("N06", 14), tPega = w("N06", 17);
    const PX = -320;
    scene({
      id: "g08", title: "Montagem: a última coxinha", desc: "Na padaria, a última coxinha. Miado. Teo chega dez segundos antes e pega.",
      set: () => ruaVitrines("dia"), start: c3, end: b,
      actors: [{ id: "otavio", x: PX - 230, face: "right" }, { id: "tel", x: PX + 290, face: "left" }, { id: "bolinho", x: PX + 430, scale: CAT, face: "left" }],
      acting: [
        ...ex("otavio", c3, "tranquila", 0), ...ex("tel", c3, "decidido", 0), catBase(c3), ...miado(tM6),
        walk("tel", tM6 + 0.5, PX + 200, 0.6, "telWalk"), gest("tel", tPega, "telHold", r3(b - tPega)), ...ex("tel", tPega, "alegria"),
        gest("otavio", tPega, "telBow", 1.4), ...ex("otavio", tPega, "alegria"),
      ],
      shots: [
        { at: c3, kind: "geral", on: ["tel"], x: PX + 40, label: "geral — a última coxinha na bandeja" },
        { at: tPega - 0.1, kind: "close", on: ["tel"], label: "close — Teo com a última coxinha" },
      ],
      under: (t) => bandeja(PX, FLOOR, t < tPega, t),
      over: (t) => (t >= tPega ? coxinha(PX + 120, FLOOR - 330, 0.55, 0.6) : "") + ondaMiado(PX + 330, FLOOR - 260, t - tM6),
      screen: (t) => rebobina(t, rew(t, tM6, 0.6)),
    });
    cue([{ at: a, type: "casaDia", dur: c2 - a, gain: 0.25 }, { at: c2, type: "parque", dur: c3 - c2, gain: 0.25 }, { at: tM5 + 0.5, type: "risada", dur: 1.6, gain: 0.5 }, { at: c3, type: "ruaDia", dur: b - c3, gain: 0.3 }, { at: tPega, type: "plim", gain: 0.6 }]);
    music(a, b, "travessa");
  }

  // ================================================================== 6 · As sete estrelinhas
  {
    const a = cur;
    seq(0.3, "N07", 0.5);
    const b = cur;
    const GX = SALA.sofaX + 60, GY = FLOOR - 160;
    scene({
      id: "g09", title: "As sete estrelinhas", desc: "A coleira do Bolinho tinha sete estrelinhas. A cada miado, uma apagava. Só restam duas — e ele está exausto.",
      set: () => sala(false), start: a, end: b,
      actors: [{ id: "bolinho", x: GX, y: GY, scale: CAT, face: "right" }],
      acting: [catBase(a, "lie"), emo("bolinho", a, "sad", 0), act({ at: w("N07", 9), actor: "bolinho", action: "play", clip: "sleep", layer: 1, fadeIn: 0.6, duration: 30 })],
      shots: [
        { at: a, kind: "detalhe", pose: D(GX + 40, GY - 180, 2.0), label: "detalhe — Bolinho deitado no sofá, cansado" },
        { at: w("N07", 3), kind: "detalhe", pose: D(GX + 110, GY - 150, 4.6), to: { zoom: 5.0 }, label: "detalhe — a coleira: duas estrelinhas acesas, cinco apagadas" },
      ],
      under: () => retrato(SALA.sofaX - 260, SALA.fotosY, 1),
      screen: (t) => {
        // As 7 estrelinhas grandes no alto: na frase "cada vez que ele miava", apagam uma a uma até sobrar duas.
        const k0 = w("N07", 9), k1 = e("N07");
        if (t < w("N07", 4) - 0.2) return "";
        const op = Math.min(1, (t - w("N07", 4) + 0.2) / 0.3);
        const off = t < k0 ? 0 : Math.min(5, Math.floor(((t - k0) / (k1 - k0)) * 5.99));
        return `<g opacity="${op.toFixed(2)}">${[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const cx = 120 + i * 140, cy = 300, on = i < 7 - off;
          const pts = Array.from({ length: 10 }, (_, j) => { const an = -Math.PI / 2 + (j * Math.PI) / 5, rr = j % 2 ? 26 : 58; return `${(cx + rr * Math.cos(an)).toFixed(1)} ${(cy + rr * Math.sin(an)).toFixed(1)}`; }).join(" L");
          return `${on ? `<circle cx="${cx}" cy="${cy}" r="70" fill="#ffe27a" opacity="0.35"/>` : ""}<path d="M${pts} Z" fill="${on ? "#ffd84a" : "#4a4436"}" stroke="#2b2330" stroke-width="6" stroke-linejoin="round"/>`;
        }).join("")}</g>`;
      },
    });
    cue([{ at: a, type: "casaDia", dur: b - a, gain: 0.2 }, ...[0, 1, 2, 3, 4].map((i) => ({ at: w("N07", 9) + (i * (e("N07") - w("N07", 9))) / 5, type: "estrelaApaga", gain: 0.45 })), { at: w("N07", 9), type: "ronrono", dur: 3, gain: 0.3 }]);
    music(a, b, "triste");
  }

  // ================================================================== 7 · "Teo, para!"
  {
    const a = cur;
    seq(0.2, "L01", "T02", 0.4);
    const b = cur;
    scene({
      id: "g10", title: "Teo, para!", desc: "Dona Lia vê o gato cansado e pede para o Teo parar. Ele não escuta: 'é só mais uma vez'.",
      set: () => sala(false), start: a, end: b,
      actors: [{ id: "mae", x: 1250, face: "left" }, { id: "tel", x: 420, face: "right" }, { id: "bolinho", x: SALA.sofaX + 60, y: FLOOR - 160, scale: CAT, face: "right" }],
      acting: [
        ...ex("mae", a, "medo", 0), fala("mae", "L01"), gest("mae", s("L01"), "telPointSlow", 1.8), look("mae", s("L01"), "tel"), look("mae", s("L01") + 1.0, "bolinho"),
        ...ex("tel", a, "convencido", 0), look("tel", a, "mae"), fala("tel", "T02"), gest("tel", s("T02"), "telNo", 1.4), ...ex("tel", s("T02"), "careta"),
        catBase(a, "lie"), act({ at: a, actor: "bolinho", action: "play", clip: "sleep", layer: 1, fadeIn: 0.01, duration: 30 }), emo("bolinho", a, "sad", 0),
      ],
      shots: [
        { at: a, kind: "close", on: ["mae"], label: "close — 'Teo, para! Olha como ele tá cansado!'" },
        { at: s("T02"), kind: "close", on: ["tel"], label: "close — 'É só mais uma vez, mãe!'" },
        { at: e("T02") - 0.3, kind: "detalhe", pose: D(SALA.sofaX + 100, FLOOR - 320, 2.2), label: "detalhe — o Bolinho dormindo, exausto" },
      ],
      under: () => relogioSala(SALA.relogioX, FLOOR, 4, 50, 0) + retrato(SALA.sofaX - 260, SALA.fotosY, 1),
    });
    cue([{ at: a, type: "casaDia", dur: b - a, gain: 0.2 }]);
    music(a, b, "triste");
  }

  // ================================================================== 8 · O ônibus sem freio
  let tUltimo = 0;
  {
    const a = cur;
    seq(0.3, "N08", "T03", "N09", 0.2);
    const b = cur;
    tUltimo = w("N09", 13);
    piscaDe = w("N09", 5); piscaAte = tUltimo;
    const tPula = s("N09") + 0.15;
    const TX = 440, MOX = 600, MX = 1080;
    const tFreio = w("N08", 7);
    const busX = (t: number) => lerp(2700, 1230, ramp(t, w("N08", 6), s("N09")) * 0.85 + 0.15 * ramp(t, s("N09"), b + 3));
    scene({
      id: "g11", title: "O ônibus sem freio", desc: "A tarde. Dona Lia atravessa a faixa. Um ônibus perde o freio. Teo grita, ela não ouve. Bolinho pula da mochila; a última estrelinha pisca; ele olha para o Teo e mia pela última vez.",
      set: ruaFaixa, start: a, end: b,
      actors: [{ id: "tel", x: TX, face: "right" }, { id: "mae", x: 760, face: "right" }, { id: "bolinho", x: MOX + 160, scale: CAT, face: "left" }],
      acting: [
        ...ex("mae", a, "tranquila", 0), walk("mae", a + 0.3, MX, 2.6, "telWalk", FAIXA.mae), gest("mae", a + 3, "telHold", 30), look("mae", a + 3.0, [MX - 40, 1700]),
        ...ex("tel", a, "neutro", 0), look("tel", a, "mae"), ...ex("tel", tFreio, "medo"), look("tel", tFreio, [1900, 1500]),
        ...ex("tel", s("T03"), "desespero", 0.1), fala("tel", "T03"), gest("tel", s("T03"), "telPointSlow", 2.2),
        catBase(tPula, "sit"), act({ at: tPula, actor: "bolinho", action: "play", clip: "jump", layer: 1, fadeIn: 0.05, fadeOut: 0.2, duration: 0.8 }),
        look("bolinho", tPula + 0.9, "tel"), emo("bolinho", tPula + 0.9, "sad", 0.3), ...ex("tel", w("N09", 8), "chorando"), look("tel", w("N09", 8), "bolinho"),
        ...miado(tUltimo),
      ],
      shots: [
        { at: a, kind: "geral", on: ["mae"], x: 860, label: "geral — fim de tarde: Dona Lia atravessa na faixa" },
        { at: tFreio, kind: "detalhe", pose: D(2050, FAIXA.mae - 300, 1.35), label: "detalhe — o ônibus: faíscas, o motorista apavorado" },
        { at: s("T03"), kind: "close", on: ["tel"], zoomK: 1.1, label: "close — 'MÃE! CUIDADO!'" },
        { at: tPula - 0.1, kind: "detalhe", pose: D(MOX + 80, FLOOR - 230, 2.2), label: "detalhe — Bolinho pula da mochila" },
        { at: w("N09", 5), kind: "detalhe", pose: D(MOX + 100, FLOOR - 250, 4.2), label: "detalhe — a última estrelinha pisca" },
        { at: w("N09", 8), kind: "detalhe", pose: D(MOX + 40, FLOOR - 280, 2.8), push: 1.05, label: "detalhe — o olhar do Bolinho para o Teo; o último miado" },
      ],
      under: (t) => mochilaAberta(MOX, FLOOR + 10) + onibus(busX(t), FAIXA.mae - 40, -t * 300, 1, ramp(t, tFreio, tFreio + 0.4), t, 1.0),
      over: (t) => ondaMiado(MOX + 100, FLOOR - 260, t - tUltimo, "#ffe27a"),
      actors_fx: { bolinho: { hide: (t) => t < tPula } },
      screen: (t) => flash(ramp(t, b - 0.25, b) * 0.9),
    });
    cue([
      { at: a, type: "ruaTarde", dur: b - a, gain: 0.35 }, { at: w("N08", 6), type: "motorOnibus", dur: b - w("N08", 6), gain: 0.5 },
      { at: tFreio, type: "freio", dur: b - tFreio, gain: 0.55 }, { at: tFreio + 0.5, type: "buzina", dur: 1.6, gain: 0.75 }, { at: tPula, type: "pulo", gain: 0.5 },
      { at: piscaDe, type: "pisca", dur: tUltimo - piscaDe, gain: 0.3 },
    ]);
    music(a, tFreio, "tarde");
    music(tFreio, b, "urgente");
  }

  // ================================================================== 9 · O mundo volta: a coleira vazia
  {
    const a = cur;
    seq(0.1, "N10", 0.6);
    const b = cur;
    const tPuxa = w("N10", 5), tPassa = w("N10", 10), tColeira = w("N10", 15);
    const TX = 440, MX = 1080, MOX = 600;
    const busX = (t: number) => (t < tPuxa ? lerp(1400, 2700, ramp(t, a, tPuxa)) : lerp(2700, -2200, ramp(t, tPassa - 0.6, tPassa + 1.2)));
    const sumir = w("N10", 12);
    scene({
      id: "g12", title: "O último miado", desc: "O mundo volta dez segundos. Teo puxa a mãe pela mão; o ônibus passa raspando. Mas a coleira cai vazia no asfalto: o Bolinho sumiu.",
      set: ruaFaixa, start: a, end: b,
      actors: [{ id: "tel", x: TX, face: "right" }, { id: "mae", x: MX, y: FAIXA.mae, face: "left" }, { id: "bolinho", x: MOX + 160, scale: CAT, face: "left" }],
      acting: [
        ...ex("tel", a, "decidido", 0), walk("tel", tPuxa - 1.0, MX - 220, 0.9, "telRun", FAIXA.mae),
        ...ex("mae", a, "tranquila", 0), gest("mae", a, "telHold", r3(tPuxa - a)), ...ex("mae", tPuxa, "susto", 0.1),
        walk("tel", tPuxa, 520, 1.1, "telRun", FLOOR), walk("mae", tPuxa + 0.1, 940, 1.1, "telRun", FLOOR),
        ...ex("tel", tPassa, "pavor"), ...ex("mae", tPassa, "pavor"), face("tel", tPassa + 0.4, "left"),
        catBase(a, "sit"), emo("bolinho", a, "happy", 0), look("bolinho", a, "tel"),
        ...ex("tel", tColeira, "chorando"), look("tel", tColeira, [MOX + 160, FLOOR]),
      ],
      shots: [
        { at: a, kind: "geral", on: ["mae"], x: 800, label: "geral — o mundo volta dez segundos" },
        { at: tPuxa, kind: "detalhe", pose: D(880, 1330, 1.6), label: "detalhe — Teo puxa a mãe pela mão" },
        { at: tPassa - 0.5, kind: "geral", on: ["mae"], x: 800, label: "geral — o ônibus passa raspando" },
        { at: sumir - 0.4, kind: "detalhe", pose: D(MOX + 160, FLOOR - 140, 2.6), label: "detalhe — o Bolinho vira brilho e some" },
        { at: tColeira, kind: "detalhe", pose: D(MOX + 160, FLOOR - 40, 3.4), push: 1.05, label: "detalhe — a coleira vazia no asfalto" },
      ],
      under: (t) => onibus(busX(t), FAIXA.mae - 40, -t * 500, 1, 0, t, 1.0) + (t >= sumir + 0.3 ? coleiraVazia(MOX + 160, FLOOR + 20, t - sumir - 0.3, 1.2) : ""),
      over: (t) => brilhos(MOX + 160, FLOOR - 140, t - sumir, 16, 200),
      actors_fx: { bolinho: { hide: (t) => t >= sumir + 0.25 } },
      screen: (t) => rebobina(t, t < tPuxa - 1.2 ? Math.min(1, (t - a) / 0.15, (tPuxa - 1.2 - t) / 0.3) : 0) + flash(1 - ramp(t, a, a + 0.3)) + preto(ramp(t, b - 0.4, b)),
    });
    cue([
      { at: a, type: "rebobina", dur: 1.6, gain: 0.6 }, { at: a, type: "ruaTarde", dur: b - a, gain: 0.3 }, { at: tPassa - 0.7, type: "onibusPassa", dur: 2.2, gain: 0.9 },
      { at: sumir, type: "somePlim", gain: 0.6 }, { at: tColeira, type: "coleiraCai", gain: 0.7 }, { at: tColeira + 0.2, type: "silencio", dur: 0.6 },
    ]);
    music(a, tPassa + 0.6, "urgente");
    music(sumir, b, "emocao");
  }

  // ================================================================== 10 · As fotos
  {
    const a = cur;
    seq(0.4, "N11", 0.5);
    const b = cur;
    const k = (t: number) => 1 - ramp(t, w("N11", 6), w("N11", 11));
    const TX = SALA.sofaX + 520;
    scene({
      id: "g13", title: "Sumiu até das fotos", desc: "Em casa, Teo procura o Bolinho nas fotos: ele sumiu até das lembranças. Só o Teo lembra.",
      set: () => sala(false), start: a, end: b,
      actors: [{ id: "tel", x: TX, face: "left" }],
      acting: [...ex("tel", a, "tristeza", 0), gest("tel", a, "telHold", r3(w("N11", 10) - a)), look("tel", a, [SALA.sofaX - 160, SALA.fotosY]), ...ex("tel", w("N11", 12), "chorando"), gest("tel", w("N11", 12), "telSad", 3)],
      shots: [
        { at: a, kind: "medio", on: ["tel"], label: "médio — Teo com a coleira na mão, olhando as fotos" },
        { at: w("N11", 5), kind: "detalhe", pose: D(SALA.sofaX - 70, SALA.fotosY - 10, 2.1), label: "detalhe — o Bolinho se apaga da foto" },
        { at: w("N11", 12), kind: "close", on: ["tel"], push: 1.05, label: "close — 'só eu me recordava'" },
      ],
      under: (t) => relogioSala(SALA.relogioX, FLOOR, 7, 30, 0) + retrato(SALA.sofaX - 260, SALA.fotosY, k(t)) + retrato(SALA.sofaX + 120, SALA.fotosY - 40, k(t), 200, 160, "#c8a040"),
      over: (t) => coleiraVazia(TX - 150, FLOOR - 470, 0, 0.7),
      screen: (t) => preto(1 - ramp(t, a, a + 0.5)),
    });
    cue([{ at: a, type: "casaTarde", dur: b - a, gain: 0.25 }]);
    music(a, b, "emocao");
  }

  // ================================================================== 11 · Meia-noite
  {
    const a = cur;
    seq(0.6, "N12", 0.3);
    const tMiau = w("N12", 3) + 0.1, tVolta = w("N12", 10), tBate = w("N12", 14);
    const blk = r3(Math.max(cur, tBate + 2.2));
    cur = blk;
    cur = r3(cur + 2.2);
    const b = cur;
    const RX = SALA.relogioX, PX = SALA.portaX;
    const hora = (t: number): [number, number] => {
      if (t < tVolta) return [0, 0];
      const k = ramp(t, tVolta, tVolta + 1.6);
      return [0, -10 * k / 6]; // minuto anda para trás
    };
    scene({
      id: "g14", title: "Meia-noite: alguém bate na porta", desc: "Meia-noite. Um miado dentro do relógio da sala. Os ponteiros voltam... e alguém bate na porta: três batidas.",
      set: () => sala(true), start: a, end: b,
      actors: [{ id: "tel", x: -150, face: "left" }],
      acting: [
        ...ex("tel", a, "tristeza", 0), act({ at: a, actor: "tel", action: "pose", control: "emotion", value: "sleep", duration: 0 }), gest("tel", a, "telDoze", r3(tMiau - a)),
        ...ex("tel", tMiau, "susto", 0.1), look("tel", tMiau + 0.2, [RX, FLOOR - 900]), gest("tel", tMiau + 0.2, "telStartle", 1.2),
        ...ex("tel", tVolta, "surpresa"), ...ex("tel", tBate, "medo", 0.1), face("tel", tBate + 0.4, "right"), look("tel", tBate + 0.4, [PX, 1000]), gest("tel", tBate + 0.4, "telFreeze", 3),
      ],
      shots: [
        { at: a, kind: "geral", on: ["tel"], x: -330, label: "geral — a sala escura, meia-noite" },
        { at: tMiau - 0.2, kind: "detalhe", pose: D(RX, FLOOR - 700, 1.5), label: "detalhe — o relógio: um miado lá dentro" },
        { at: tVolta, kind: "detalhe", pose: D(RX, FLOOR - 960, 3.2), label: "detalhe — os ponteiros voltam" },
        { at: tBate - 0.3, kind: "detalhe", pose: D(PX, FLOOR - 420, 1.6), to: { zoom: 1.8 }, label: "detalhe — três batidas na porta" },
        { at: tBate + 1.4, kind: "close", on: ["tel"], push: 1.05, label: "close — Teo olha para a porta" },
      ],
      under: (t) => { const [h, m] = hora(t); return relogioSala(RX, FLOOR, h, m, 14 * Math.sin(t * 3.2), t > tMiau ? Math.max(0, 1 - (t - tMiau) / 1.2) * (0.6 + 0.4 * Math.sin(t * 20)) : 0) + retrato(SALA.sofaX - 260, SALA.fotosY, 0); },
      over: (t) => ondaMiado(RX, FLOOR - 500, t - tMiau, "#ffe27a"),
      screen: (t) => preto(ramp(t, blk, blk + 0.08)) + titulo("CONTINUA...", ramp(t, blk + 0.5, blk + 0.8), 960, 96, "#ffd84a"),
    });
    cue([
      { at: a, type: "noiteCasa", dur: blk - a, gain: 0.3 }, { at: a + 0.2, type: "sinoMeiaNoite", gain: 0.55 }, { at: a, type: "tique", dur: tVolta - a, gain: 0.35 },
      { at: tMiau, type: "miadoEco", gain: 0.8 }, { at: tVolta, type: "tiqueVolta", dur: 1.6, gain: 0.5 }, { at: tBate, type: "batidas", gain: 1.0 },
      { at: blk, type: "silencio", dur: 0.5 }, { at: blk + 0.5, type: "impacto", gain: 0.8 },
    ]);
    music(a, tBate, "misterio");
    music(tBate, blk, "climax");
  }

  // As estrelinhas que cada miado apaga (QC): no gancho, a última; depois, 7 → 0.
  let n = 7;
  for (const m of ep.miados) m.apaga = m.at < ganchoFim ? 1 : n--;
  ep.duration = r3(cur);
  ep.timings.duration = ep.duration;
  return ep;
}
