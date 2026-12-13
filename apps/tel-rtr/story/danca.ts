/**
 * "Nessa cidade, todo mundo dança" — Mundo do Teo, Short vertical 1080×1920 (~1:20).
 * Roteiro e falas: roteiros/danca_proposta.md, roteiros/danca_falas.txt; tempos: story/danca.vozes.json
 * (python3 engine/vozes_danca.py — sem áudio, a duração é estimada e tudo se reajusta quando as vozes chegarem).
 *
 * Formato das referências (análise em roteiros/danca_proposta.md): a REGRA do mundo numa frase sobre UM
 * movimento de câmera contínuo entrando na cidade (3D, ~3,5 s), depois cortes rápidos (~1 s), narrador
 * em 1ª pessoa (o Teo), lista de exemplos absurdos, a perda, a coisa proibida, e o final que volta ao começo.
 */
import type { ActionDef } from "@anime-studio/core";
import { EXPR, expr } from "../engine/acting";
import type { ActorFx, SceneFx, Shake } from "../engine/post";
import type { ActorDef, SceneStory, Timings } from "../engine/production";
import type { ShotDef } from "../engine/shots";
import { FLOOR, PR, ROSTO, camVoo, cidade3D, gigantao, notas, placaEscala, praca, pracaFrente, type GigState } from "../engine/sets_danca";
import { flash, onoma } from "../engine/sets_maquina";
import VOZES from "./danca.vozes.json";

export const DANCA_CAST = ["tel", "vo", "rui", "bia", "cida", "bento", "nina", "otavio", "noivo", "dentista", "fiscal", "cao"];
const r3 = (x: number) => +x.toFixed(3);
const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const ramp = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const lin = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
/** Progresso sem limite (negativo antes, >1 depois): para o que só aparece dentro do intervalo. */
const pr = (t: number, a: number, b: number) => (t - a) / (b - a);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

type A = ActionDef;
const act = (o: Record<string, unknown>) => ({ ...o, at: r3(o.at as number) }) as unknown as A;
const ex = (actor: string, at: number, e: keyof typeof EXPR, d = 0.22) => expr(actor, r3(at), e, d);
const gest = (actor: string, at: number, clip: string, duration: number, extra: Record<string, unknown> = {}) =>
  act({ at, actor, action: "play", clip, duration, layer: 1, fadeIn: 0.15, fadeOut: 0.3, ...extra });
const walk = (actor: string, at: number, x: number, duration: number, clip = "telWalk") => act({ at, actor, action: "walkTo", x, duration, clip });
const face = (actor: string, at: number, direction: "left" | "right") => act({ at, actor, action: "face", direction });
const look = (actor: string, at: number, target: string | [number, number] | null) => act({ at, actor, action: "lookAt", target });

/** x de quem anda (walkTo: perfil trapezoidal do motor — acelera, anda, freia). */
function walkX(x0: number, x1: number, t0: number, dur: number, t: number): number {
  if (t <= t0) return x0;
  if (t >= t0 + dur) return x1;
  const ramp = Math.min(0.3, dur / 3), d = x1 - x0, v = d / (dur - ramp), rd = (v * ramp) / 2, u = t - t0;
  if (u < ramp) return x0 + (rd * (u / ramp) * (u / ramp));
  if (u > dur - ramp) { const k = (dur - u) / ramp; return x1 - rd * k * k; }
  return x0 + rd + v * (u - ramp);
}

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
  /** Palavras destacadas nas legendas. */
  destaques: string[];
}

// ---- câmera viva: tranco, soco de zoom e chicote
const tremor = (t: number, a: number, b: number, amp: number): Shake | null => {
  if (t < a || t > b) return null;
  const k = Math.min(1, (t - a) / 0.08, (b - t) / 0.15);
  return { x: amp * k * Math.sin(t * 61), y: amp * 0.7 * k * Math.cos(t * 47), rot: 0.5 * k * Math.sin(t * 37) * (amp / 20) };
};
const soco = (t: number, t0: number, amp = 0.14, shake = 18): Shake | null => {
  if (t < t0 || t > t0 + 0.7) return null;
  const k = Math.exp(-(t - t0) * 7);
  return { zoom: 1 + amp * k, x: shake * k * Math.sin(t * 70), y: shake * 0.6 * k * Math.cos(t * 53) };
};
/** Chicote na entrada (de `a` até a+0,14) e na saída (b-0,12 até b) de uma cena. */
const chicote = (t: number, a: number, b: number, dir = 1, entra = true, sai = true): Shake | null => {
  if (entra && t < a + 0.14) { const u = 1 - (t - a) / 0.14; return { x: -dir * 320 * u * u, blur: 34 * u }; }
  if (sai && t > b - 0.12) { const u = (t - (b - 0.12)) / 0.12; return { x: dir * 320 * u * u, blur: 34 * u }; }
  return null;
};
const junta = (...ks: (Shake | null)[]): Shake | null => {
  const v = ks.filter(Boolean) as Shake[];
  if (!v.length) return null;
  return v.reduce((s, k) => ({ x: (s.x ?? 0) + (k.x ?? 0), y: (s.y ?? 0) + (k.y ?? 0), rot: (s.rot ?? 0) + (k.rot ?? 0), zoom: (s.zoom ?? 1) * (k.zoom ?? 1), blur: Math.max(s.blur ?? 0, k.blur ?? 0) }), {} as Shake);
};

export function dancaEpisode(): Episode {
  const V = new Map((VOZES as Voz[]).map((v) => [v.code, v]));
  const ep: Episode = {
    timings: { duration: 0, lines: [] }, stories: [], fx: {}, sfx: [], duration: 0, sceneInfo: {}, music: [], voices: [],
    destaques: ["DANÇA", "COPIA", "FOME", "DANÇANDO", "NOIVO", "DENTISTA", "CACHORRO", "PRAÇA", "QUINTA", "PROMETER", "MORREU", "NINGUÉM", "BOCEJOU", "PROMESSA", "COPIOU", "PERTO", "COM"],
  };
  const L: Record<string, { s: number; e: number; ws: number[] }> = {};
  let cur = 0;
  const seq = (...items: (string | number)[]) => {
    items.forEach((it, i) => {
      if (typeof it === "number") return void (cur = r3(cur + it));
      const v = V.get(it);
      if (!v) throw new Error(`fala ${it} não existe`);
      const words = v.text.split(/\s+/);
      const step = v.dur / words.length;
      const wt = (k: number): [number, number] => (v.words ? [cur + v.words[k][0], cur + v.words[k][1]] : [cur + k * step, cur + (k + 1) * step]);
      L[it] = { s: cur, e: r3(cur + v.dur), ws: words.map((_, k) => r3(wt(k)[0])) };
      ep.timings.lines.push({ text: v.text, start: cur, end: L[it].e, words: words.map((w, k) => ({ w, start: r3(wt(k)[0]), end: r3(wt(k)[1]) })) });
      ep.voices.push({ code: it, voz: v.voz, start: cur, dur: v.dur, real: v.real, fx: "" });
      cur = L[it].e;
      if (typeof items[i + 1] !== "number") cur = r3(cur + 0.2);
    });
  };
  const s = (c: string) => L[c].s;
  const e = (c: string) => L[c].e;
  const w = (c: string, i: number) => L[c].ws[Math.min(i, L[c].ws.length - 1)];
  const cue = (list: SoundCue[]) => ep.sfx.push(...list.map((c) => ({ ...c, at: r3(c.at), ...(c.dur !== undefined ? { dur: r3(c.dur) } : {}) })));
  const music = (from: number, to: number, mood: string) => ep.music.push({ from: r3(from), to: r3(to), mood });

  interface Spec {
    id: string; title: string; desc: string; set: SceneStory["set"]; start: number; end: number; actors: ActorDef[]; acting: A[]; shots: ShotDef[];
    under?: (t: number) => string; over?: (t: number) => string; screen?: (t: number) => string; actors_fx?: Record<string, ActorFx>; shake?: (t: number) => Shake | null;
  }
  function scene(sp: Spec): void {
    const loc = (t: number) => r3(t - sp.start);
    const gg = <T,>(fn?: (t: number) => T) => (fn ? (t: number) => fn(t + sp.start) : undefined);
    ep.stories.push({
      id: sp.id, set: sp.set, start: r3(sp.start), end: r3(sp.end), actors: sp.actors,
      acting: sp.acting.map((a) => ({ ...a, at: Math.max(0, loc((a as { at: number }).at)) }) as A),
      shots: sp.shots.map((sh) => ({ ...sh, at: Math.max(0, loc(Math.round(sh.at * 30) / 30)) })),
    });
    const actors = sp.actors_fx ? Object.fromEntries(Object.entries(sp.actors_fx).map(([id, f]) => [id, { ...f, overlay: gg(f.overlay), spin: gg(f.spin), clones: gg(f.clones), hide: gg(f.hide) } as ActorFx])) : undefined;
    ep.fx[sp.id] = {
      ...(sp.under ? { under: gg(sp.under) } : {}), ...(sp.over ? { over: gg(sp.over) } : {}), ...(sp.screen ? { screen: gg(sp.screen) } : {}),
      ...(actors ? { actors } : {}), ...(sp.shake ? { shake: gg(sp.shake) } : {}),
    };
    ep.sceneInfo[sp.id] = { title: sp.title, description: sp.desc };
  }
  const D = (x: number, y: number, zoom: number) => ({ x, y, zoom });
  const dia = () => praca(false);
  const noite = () => praca(true);
  /** O Gigantão no fundo da praça (atrás das casas) + as casas da frente. */
  const fundo = (st: GigState, n = false, t0 = 0) => (t: number) => gigantao(PR.gigX, PR.gigY, PR.gigH, { ...st, t: t - t0 }) + pracaFrente(t, n);
  const GX = PR.gigX, GFACE = PR.gigY - ROSTO * PR.gigH; // x e y do rosto do Gigantão na praça
  /** Moradores dançando na praça (x, quem, dança, atraso de fase). */
  const RODA: [string, number, number][] = [["rui", 80, 3], ["bia", 330, 1], ["cida", 560, 4], ["bento", 1500, 2], ["nina", 1730, 1], ["otavio", 1960, 4]];
  /** `jamal`: todo mundo no passinho do Jamal, sincronizado (começa em `a`, ciclo de 2 s). */
  const roda = (a: number, b: number, skip: string[] = [], jamal = false) => {
    const quem = RODA.filter(([id]) => !skip.includes(id));
    return {
      actors: quem.map(([id, x]) => ({ id, x, face: (jamal ? "right" : x < 1000 ? "right" : "left") as "left" | "right" })),
      acting: quem.flatMap(([id, , d], i) => [...ex(id, a, "alegria", 0), gest(id, jamal ? a : a - 0.13 * i, jamal ? "telJamal" : `telDance${d}`, r3(b - a + 1), { fadeIn: 0.05 })]),
    };
  };

  // ================================================================== 1 · GANCHO: a câmera voa sobre a cidade até a praça
  {
    seq(0.35, "N01", 0.9);
    const a = 0, b = cur;
    scene({
      id: "d01", title: "Nessa cidade, todo mundo dança", desc: "Plano aéreo contínuo: a câmera desce sobre os telhados até a praça, onde todo mundo dança; atrás do morro, o Gigantão dança junto.",
      set: dia, start: a, end: b, actors: [], acting: [],
      shots: [{ at: a, kind: "detalhe", pose: D(600, 960, 1), label: "aéreo — a câmera voa sobre a cidade até a praça" }],
      screen: (t) => cidade3D(camVoo(Math.min(1, t / (b - 0.05))), t, { t, passo: 1 }) + notas(t, 540, 1150, 4),
    });
    cue([{ at: 0, type: "m_swish", gain: 0.5 }, { at: 0.05, type: "vento", dur: b - 0.2, gain: 0.35 }, { at: b - 0.3, type: "m_swish", gain: 0.5 }]);
    music(0, b, "danca");
  }

  // ================================================================== 2 · até ele copia a gente
  {
    const a = cur;
    seq("N02", 0.15);
    const b = cur, tEle = w("N02", 3) - 0.05;
    const r = roda(a, b, [], true);
    scene({
      id: "d02", title: "Até ele copia a gente", desc: "A praça inteira no passinho do Jamal… e lá atrás o Gigantão faz o passinho igualzinho, no mesmo tempo.",
      set: dia, start: a, end: b, actors: r.actors, acting: r.acting,
      shots: [
        { at: a, kind: "detalhe", pose: D(1020, 960, 0.52), label: "geral — a praça inteira no passinho do Jamal" },
        { at: tEle, kind: "detalhe", pose: D(GX, GFACE + 560, 0.6), to: { zoom: 0.66 }, label: "detalhe — o Gigantão faz o passinho do Jamal igualzinho" },
      ],
      under: fundo({ t: 0, passo: 6 }, false, a),
      screen: (t) => onoma("IGUALZINHO!", (t - tEle - 0.3) / 1.1, 540, 1150, "#ffd84a", 96, -6),
      shake: (t) => soco(t, tEle, 0.08, 10),
    });
    cue([{ at: tEle, type: "m_boing1", gain: 0.5 }, { at: tEle + 0.3, type: "m_risos", gain: 0.3 }]);
    music(a, b, "brega");
  }

  // ================================================================== 3 · entediado → com fome
  {
    const a = cur;
    seq("N03", 0.15);
    const b = cur, tTed = w("N03", 3), tFome = w("N03", 5) - 0.05;
    const hum = (t: number): GigState["humor"] => (t < tTed - 0.05 ? "tedio" : t < tFome ? "boceja" : "fome");
    scene({
      id: "d03", title: "Entediado… com fome", desc: "O Gigantão para de dançar, boceja enorme… e lambe os beiços olhando pra praça.",
      set: dia, start: a, end: b, actors: [], acting: [],
      shots: [
        { at: a, kind: "detalhe", pose: D(GX, GFACE + 200, 0.85), to: { zoom: 0.98 }, label: "detalhe — o Gigantão entediado, bocejando" },
        { at: tFome, kind: "detalhe", pose: D(GX, GFACE + 60, 1.5), to: { zoom: 1.62 }, label: "close — o Gigantão com fome, lambendo os beiços" },
      ],
      under: (t) => gigantao(GX, PR.gigY, PR.gigH, { t, passo: 0, humor: hum(t), olhar: t >= tFome ? [-0.4, 0.8] : [0, 0], boca: t >= tTed - 0.05 && t < tFome ? ramp(t, tTed - 0.05, tTed + 0.4) : 0 }) + pracaFrente(t),
      screen: (t) => onoma("NHAC?", (t - tFome - 0.25) / 1.0, 760, 1180, "#ff6a8a", 104, 8),
      shake: (t) => junta(soco(t, tFome, 0.12, 16), tremor(t, tTed, tTed + 0.6, 4)),
    });
    cue([{ at: a, type: "m_scratch", gain: 0.45 }, { at: tTed, type: "bocejo", dur: 1.0, gain: 0.7 }, { at: tFome, type: "m_reveal", gain: 0.6 }, { at: tFome + 0.25, type: "lambida", gain: 0.6 }]);
    music(a, tTed, "danca");
  }

  // ================================================================== 4 · então sempre tem alguém dançando (dia → noite)
  {
    const a = cur;
    seq("N04", 0.15);
    const b = cur, tNoite = w("N04", 6) - 0.05;
    scene({
      id: "d04", title: "Sempre tem alguém dançando", desc: "O Teo, dançando no meio da praça, encara a câmera; de dia… e de noite.",
      set: dia, start: a, end: tNoite,
      actors: [{ id: "tel", x: 1000, face: "right" }, ...roda(a, b).actors],
      acting: [...ex("tel", a, "alegria", 0), gest("tel", a, "telDance2", r3(b - a + 1), { fadeIn: 0.05 }), ...roda(a, b).acting],
      shots: [{ at: a, kind: "medio", on: ["tel"], label: "médio — o Teo dançando: sempre tem alguém dançando" }],
      under: fundo({ t: 0, passo: 2 }),
      shake: (t) => chicote(t, a, tNoite, 1, false, true),
    });
    scene({
      id: "d04b", title: "De noite também", desc: "A mesma praça de noite: o turno da noite dançando com lanterna, o Gigantão de olhos acesos.",
      set: noite, start: tNoite, end: b,
      actors: [{ id: "fiscal", x: 1000, face: "right" }],
      acting: [...ex("fiscal", tNoite, "semGraca", 0), gest("fiscal", tNoite - 0.3, "telDance4", r3(b - tNoite + 1), { fadeIn: 0.05 })],
      shots: [{ at: tNoite, kind: "medio", on: ["fiscal"], label: "médio — de noite, o turno da noite dançando" }],
      under: fundo({ t: 0, passo: 4 }, true),
      shake: (t) => chicote(t, tNoite, b, 1, true, false),
    });
    cue([{ at: tNoite - 0.12, type: "m_swish", gain: 0.5 }, { at: tNoite, type: "grilos", dur: b - tNoite, gain: 0.3 }]);
    music(a, b, "danca");
  }

  ep.duration = r3(cur);
  ep.timings.duration = ep.duration;
  return ep;
}
