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
import { FLOOR, GIG3, PR, ROSTO, bandeirinhasFrente, camVoo, cidade3D, gigantao, janelaFrente, nevoaPraca, notas, nucaBia, nuvemPassa, ombroGig, esquinaFrente, placaEscala, poeira, poste, praca, pracaFrente, proj, silhueta, sombraVarre, toCam, type Cam3, type GigState } from "../engine/sets_danca";
import { jamal } from "../engine/motion";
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
  /** Trechos em que a legenda desce (closes de boca/olho). */
  legBaixa?: [number, number][];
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

  // Plano dos 15 s iniciais: roteiros/danca_plano15.md (P1–P11). Fim de tarde: sol baixo atrás do morro, à esquerda.
  const tarde = () => praca(false, true);
  const fundoT = (st: GigState, t0 = 0, nv = 1) => (t: number) => gigantao(PR.gigX, PR.gigY, PR.gigH, { ...st, t: t - t0 }) + nevoaPraca(false, nv) + pracaFrente(t);
  /** Tranco/zoom aplicado num desenho de tela (as cenas só de tela não passam pelo `shake`). */
  const tela = (svg: string, k: Shake | null) => {
    if (!k) return svg;
    const z = (k.zoom ?? 1) * (1 + Math.max(Math.abs(k.x ?? 0) / 540, Math.abs(k.y ?? 0) / 960) + Math.abs(k.rot ?? 0) * 0.03);
    const blur = k.blur ?? 0;
    return `${blur > 0.3 ? `<defs><filter id="tlW"><feGaussianBlur stdDeviation="${blur.toFixed(1)}"/></filter></defs>` : ""}<g${blur > 0.3 ? ' filter="url(#tlW)"' : ""} transform="translate(${(540 + (k.x ?? 0)).toFixed(1)} ${(960 + (k.y ?? 0)).toFixed(1)}) rotate(${(k.rot ?? 0).toFixed(2)}) scale(${z.toFixed(4)}) translate(-540 -960)">${svg}</g>`;
  };
  /** Zoom seco que segura: 1 → `amp` em `d` s a partir de t0. */
  const snap = (t: number, t0: number, amp: number, d = 0.13): Shake | null => (t < t0 ? null : { zoom: 1 + (amp - 1) * ease((t - t0) / d), blur: t - t0 < d ? 10 * (1 - (t - t0) / d) : 0 });
  /** Tremor que decai a partir de t0. */
  const decai = (t: number, t0: number, amp: number, tau = 0.3): Shake | null => {
    if (t < t0 || t > t0 + tau * 4) return null;
    const k = Math.exp(-(t - t0) / tau);
    return { x: amp * k * Math.sin(t * 71), y: amp * 0.7 * k * Math.cos(t * 59), rot: 0.6 * k * Math.sin(t * 41) };
  };
  const legBaixa: [number, number][] = [];

  // ================================================================== P1 · de baixo: o bicho pisa (0 → "todo")
  {
    seq(0.4, "N01", 0.1);
    const a = 0, b = w("N01", 2) - 0.05, tPisa = 0.4;
    const POS = { x: 300, z: 3300, h: 4300 };
    const cam = (t: number): Cam3 => ({ x: 0, y: 70, z: -700 + 140 * lin(t, a, b), pitch: -((10 + 6 * ramp(t, a, b)) * Math.PI) / 180, f: 900 });
    const gst = (t: number): GigState => ({ t, passo: 0, pe: t < tPisa ? 1 - ease(t / tPisa) : 0, curva: 4 + 8 * ramp(t, tPisa, b), olhar: [0, 0.9] });
    scene({
      id: "d01", title: "Nessa cidade…", desc: "Vista do chão, rente aos pés de quem dança: no fim da rua o bicho do morro, enorme, pisa e se inclina sobre a cidade.",
      set: tarde, start: a, end: b, actors: [], acting: [],
      shots: [{ at: a, kind: "detalhe", pose: D(600, 960, 1), label: "P1 de baixo — o bicho pisa no fim da rua" }],
      screen: (t) => {
        const c = cam(t), q = toCam(c, [POS.x, 0, POS.z]), [fx, fy] = proj(c, q), s = 900 / q[2];
        const k = junta({ rot: 6 * (1 - ramp(t, a, b)) }, decai(t, tPisa, 22, 0.12));
        return tela(cidade3D(c, t, gst(t), POS, true) + poeira(fx, fy, s * 4.5, (t - tPisa) / 0.9), k) + sombraVarre(lin(t, a + 0.15, b + 0.4), 0.3) + esquinaFrente(t);
      },
    });
    cue([{ at: 0, type: "vento", dur: b, gain: 0.3 }, { at: tPisa, type: "pisada", gain: 1 }, { at: tPisa + 0.04, type: "chacoalho", gain: 0.35 }, { at: tPisa, type: "impacto", gain: 0.35 }]);
    music(tPisa, b, "brega");

    // ================================================================ P2 · por cima do ombro dele: mergulho até a praça
    const a2 = b, b2 = e("N01") + 0.1, tDanca = w("N01", 4);
    scene({
      id: "d01b", title: "…todo mundo dança", desc: "Por cima do ombro do bicho, a câmera mergulha na cidade minúscula até a praça; zoom de chicote no \"dança\".",
      set: tarde, start: a2, end: b2, actors: [], acting: [],
      shots: [{ at: a2, kind: "detalhe", pose: D(600, 960, 1), label: "P2 por cima do ombro — mergulho até a praça" }],
      screen: (t) => {
        const u = lin(t, a2, b2), c = camVoo(0.05 + 0.95 * u * u);
        const k = junta(snap(t, tDanca, 1.5, 0.15), { zoom: 1 + 0.1 * lin(t, tDanca + 0.15, b2) });
        return tela(cidade3D(c, t, null, GIG3, true) + notas(t, 540, 1150, 4), k) + ombroGig(t, ramp(t, a2, a2 + (b2 - a2) * 0.8));
      },
    });
    cue([{ at: a2, type: "m_swish", gain: 0.55 }, { at: tDanca, type: "m_thwip", gain: 0.5 }, { at: tDanca, type: "impacto", gain: 0.3 }]);
    music(a2, b2, "brega");
  }

  // ================================================================== P3–P5 · tanto que até ELE copia a gente
  {
    const a = cur;
    seq(0.35, "N02", 0.15);
    const b = cur, t4 = w("N02", 2) - 0.05, tEle = w("N02", 3) - 0.03, t5 = w("N02", 4) + 0.2;
    const r = roda(a, b, [], true);
    const pulo = (t: number) => jamal((((t - a) / 2) % 1 + 1) % 1).pulo;
    scene({
      id: "d02", title: "Tanto que…", desc: "A praça inteira no passinho do Jamal, com as bandeirinhas na frente; o bicho lá atrás, na névoa.",
      set: tarde, start: a, end: t4, actors: r.actors, acting: r.acting,
      shots: [{ at: a, kind: "detalhe", pose: D(1060, 960, 0.52), to: { x: 990 }, label: "P3 geral — a praça no passinho do Jamal" }],
      under: fundoT({ t: 0, passo: 6 }, a),
      screen: (t) => bandeirinhasFrente(t),
      shake: (t) => ({ zoom: 1 + 0.012 * pulo(t) }),
    });
    scene({
      id: "d02b", title: "…até ele…", desc: "Pela janela de uma casa: o bicho fazendo o mesmo passo; zoom seco no \"ele\".",
      set: tarde, start: t4, end: t5, actors: [], acting: [],
      shots: [{ at: t4, kind: "detalhe", pose: D(GX, 140, 0.6), label: "P4 pela janela — o bicho no mesmo passo" }],
      under: fundoT({ t: 0, passo: 6 }, a, 0.6),
      screen: () => janelaFrente(),
      shake: (t) => snap(t, tEle, 1.25, 0.13),
    });
    scene({
      id: "d02c", title: "…copia a gente", desc: "Close de baixo: o bicho sorrindo, indo pro lado no passinho; IGUALZINHO!",
      set: tarde, start: t5, end: b, actors: [], acting: [],
      shots: [{ at: t5, kind: "detalhe", pose: D(GX, GFACE + 470, 0.82), to: { zoom: 0.86 }, label: "P5 close de baixo — IGUALZINHO" }],
      under: fundoT({ t: 0, passo: 6 }, a, 0.25),
      screen: (t) => onoma("IGUALZINHO!", (t - t5 - 0.15) / 1.0, 540, 1180, "#ffd84a", 96, -6),
      shake: (t) => junta({ x: -70 * jamal((((t - a) / 2) % 1 + 1) % 1).lado }, chicote(t, t5, b, 1, true, false), soco(t, t5 + 0.15, 0.06, 10)),
    });
    cue([{ at: tEle - 0.07, type: "silencio", dur: 0.07 }, { at: tEle, type: "m_boing1", gain: 0.55 }, { at: t5, type: "m_swish", gain: 0.45 }, { at: t5 + 0.15, type: "impacto", gain: 0.3 }, { at: t5 + 0.2, type: "m_risos", gain: 0.3 }]);
    music(a, b, "brega");
  }

  // ================================================================== P6–P8 · e quando ele fica entediado… ele fica com FOME
  {
    const a = cur;
    seq(0.1, "N03", 0.5);
    const b = cur, tTed = w("N03", 4), t7 = w("N03", 4) + 0.3, t8 = w("N03", 7) - 0.05, tFome = w("N03", 8) - 0.03;
    const r = roda(a, b, ["bia"], true);
    scene({
      id: "d03", title: "E quando ele fica entediado…", desc: "Por cima do ombro da Bia: ela para no meio do passo e olha pra cima; uma nuvem passa e a luz cai.",
      set: tarde, start: a, end: t7, actors: r.actors, acting: r.acting,
      shots: [{ at: a, kind: "detalhe", pose: D(1000, 260, 0.6), to: { zoom: 0.65 }, label: "P6 por cima do ombro da Bia — o bicho entediado" }],
      under: (t) => gigantao(GX, PR.gigY, PR.gigH, { t, passo: t < a + 0.5 ? 6 : 0, humor: "tedio", olhar: [0, 0.5] }) + nevoaPraca() + pracaFrente(t),
      screen: (t) => nuvemPassa(lin(t, a + 0.2, t7 + 0.3)) + nucaBia(ramp(t, a + 0.15, a + 0.6)),
    });
    scene({
      id: "d03b", title: "…ele fica…", desc: "Super close nos olhos: a pálpebra cai e o bocejo começa. Silêncio.",
      set: tarde, start: t7, end: t8, actors: [], acting: [],
      shots: [{ at: t7, kind: "detalhe", pose: D(GX, GFACE - 120, 1.75), to: { zoom: 1.82 }, label: "P7 super close nos olhos — bocejo" }],
      under: (t) => gigantao(GX, PR.gigY, PR.gigH, { t, passo: 0, humor: t < t7 + (t8 - t7) * 0.35 ? "tedio" : "boceja", boca: ramp(t, t7 + (t8 - t7) * 0.3, t8) }) + pracaFrente(t),
      screen: (t) => nuvemPassa(1) + `<rect width="1080" height="1920" fill="#ffb060" opacity="0.08"/>`,
      shake: (t) => tremor(t, t8 - 0.45, t8, 4),
    });
    scene({
      id: "d03c", title: "…com FOME", desc: "Super close na boca: dentes, língua e uma gota de baba; crash zoom no \"fome\". NHAC?",
      set: tarde, start: t8, end: b, actors: [], acting: [],
      shots: [{ at: t8, kind: "detalhe", pose: D(GX, GFACE + 200, 1.45), label: "P8 super close na boca — FOME" }],
      under: (t) => gigantao(GX, PR.gigY, PR.gigH, { t, passo: 0, humor: "fome", olhar: [-0.4, 0.8], rim: "#ff4a3a" }) + pracaFrente(t),
      screen: (t) => nuvemPassa(1) + onoma("NHAC?", (t - tFome - 0.2) / 1.0, 780, 1240, "#ff6a8a", 104, 8),
      shake: (t) => junta(snap(t, tFome, 1.35, 0.1), decai(t, tFome, 24, 0.12)),
    });
    legBaixa.push([t7, b]);
    cue([{ at: tTed - 0.1, type: "m_scratch", gain: 0.45 }, { at: a, type: "abafa", dur: t7 - a }, { at: t7 + 0.1, type: "bocejo", dur: 1.0, gain: 0.75 }, { at: tFome, type: "impacto", gain: 0.5 }, { at: tFome, type: "m_reveal", gain: 0.5 }, { at: tFome + 0.15, type: "lambida", gain: 0.65 }]);
    music(a, t7, "brega");
  }

  // ================================================================== P9–P11 · então sempre tem alguém dançando. De dia… e de noite.
  {
    const a = cur;
    seq("N04", 0.6);
    const b = cur, t10 = w("N04", 5) - 0.05, tNoite = w("N04", 8) - 0.05;
    const rr = roda(a, b);
    scene({
      id: "d04", title: "Então sempre tem alguém dançando", desc: "O Teo dançando forte, mas olhando pra trás, nervoso; a sombra do bicho cobre metade dele.",
      set: tarde, start: a, end: t10,
      actors: [{ id: "tel", x: 1000, face: "left" }],
      acting: [...ex("tel", a, "semGraca", 0), gest("tel", a, "telDance2", r3(b - a + 1), { fadeIn: 0.05 }), look("tel", a + 0.35, [1500, -400])],
      shots: [{ at: a, kind: "medio", on: ["tel"], label: "P9 médio — o Teo dançando, nervoso" }],
      under: fundoT({ t: 0, passo: 2 }),
      screen: (t) => sombraVarre(0.5, 0.3, -500),
      shake: (t) => ({ x: 10 * Math.sin(t * 7.3), y: 12 * Math.abs(Math.sin(t * Math.PI * 2)), rot: 0.4 * Math.sin(t * 3.1) }),
    });
    scene({
      id: "d04b", title: "De dia…", desc: "Inserto rente ao chão: pés dançando na calçada; termina num chicote que vira a noite.",
      set: tarde, start: t10, end: tNoite, actors: rr.actors, acting: rr.acting,
      shots: [{ at: t10, kind: "detalhe", pose: D(400, FLOOR - 110, 3.2), to: { x: 600 }, label: "P10 inserto — pés dançando" }],
      under: fundoT({ t: 0, passo: 2 }),
      shake: (t) => chicote(t, t10, tNoite, 1, false, true),
    });
    scene({
      id: "d04c", title: "…e de noite", desc: "Noite: o fiscal dançando sozinho embaixo do poste, bocejando; no morro, a silhueta do bicho contra a lua, só os olhos acesos.",
      set: noite, start: tNoite, end: b,
      actors: [{ id: "fiscal", x: 1000, face: "right" }],
      acting: [...ex("fiscal", tNoite, "semGraca", 0), gest("fiscal", tNoite - 0.3, "telDance4", r3(b - tNoite + 1), { fadeIn: 0.05 })],
      shots: [{ at: tNoite, kind: "detalhe", pose: D(1050, 620, 0.6), to: { zoom: 0.52 }, label: "P11 geral noturna — o fiscal e a silhueta" }],
      under: (t) => `<circle cx="${GX + 330}" cy="${GFACE - 260}" r="560" fill="#f4f0dc" opacity="0.12"/><circle cx="${GX + 330}" cy="${GFACE - 260}" r="400" fill="#f4f0dc"/><circle cx="${GX + 220}" cy="${GFACE - 340}" r="60" fill="#e0d8c0"/>` + silhueta(gigantao(GX, PR.gigY, PR.gigH, { t, passo: 4, rim: "#a8b8ff" })) + nevoaPraca(true) + pracaFrente(t, true) + poste(1190, 1000),
      shake: (t) => chicote(t, tNoite, b, 1, true, false),
    });
    cue([{ at: t10, type: "m_thwip", gain: 0.35 }, { at: tNoite - 0.12, type: "m_swish", gain: 0.55 }, { at: tNoite, type: "grilos", dur: b - tNoite, gain: 0.35 }, { at: tNoite + 0.6, type: "bocejo", dur: 0.8, gain: 0.3 }]);
    music(a, b, "danca");
  }
  ep.legBaixa = legBaixa;

  ep.duration = r3(cur);
  ep.timings.duration = ep.duration;
  return ep;
}
