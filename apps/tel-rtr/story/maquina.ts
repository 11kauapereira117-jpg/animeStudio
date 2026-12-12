/**
 * "A máquina à prova de ladrão" — Mundo do Teo, Short vertical 1080×1920 (~1:35).
 * Roteiro: roteiros/maquina.md; falas: roteiros/maquina_falas.txt; tempos: story/maquina.vozes.json
 * (python3 engine/vozes_maquina.py). Formato "corrida armamentista": cada proteção que você (o Teo) inventa,
 * o ladrão dribla — até a máquina ficar à prova de ladrão. Uma voz só (narrador).
 *
 * Câmera viva: quase todo plano tem movimento explícito (`to`: aproximação/subida), os cortes entre a rua e o
 * "raio-x" têm chicote (desfoque lateral) e as batidas (INTEIRA, o alarme, o TÓIM) têm soco de zoom e tranco
 * (SceneFx.shake, aplicado no quadro inteiro menos as camadas de tela).
 */
import type { ActionDef } from "@anime-studio/core";
import { EXPR, expr } from "../engine/acting";
import type { ActorFx, SceneFx, Shake } from "../engine/post";
import type { ActorDef, SceneStory, Timings } from "../engine/production";
import type { ShotDef } from "../engine/shots";
import {
  FLOOR, MAQ, MQ, RX, alarmeTela, arruela, calcada, caminhoMoeda, carimbo, cartelaFinal, feixeLuz, flash, maquina, maquinaDeitada, moeda,
  notaBrinquedo, notaReal, onoma, ondeFica, poeira, portinhaDupla, raiox, rotulo, salgadinho, sensorInclinacao, slotPos, tontura, validadorMoeda,
  validadorNota, type MaqState,
} from "../engine/sets_maquina";
import VOZES from "./maquina.vozes.json";

export const MAQUINA_CAST = ["tel", "ladrao"];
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

export function maquinaEpisode(): Episode {
  const V = new Map((VOZES as Voz[]).map((v) => [v.code, v]));
  const ep: Episode = {
    timings: { duration: 0, lines: [] }, stories: [], fx: {}, sfx: [], duration: 0, sceneInfo: {}, music: [], voices: [],
    destaques: ["INTEIRA", "PARAFUSA", "SACUDIR", "SENSOR", "INCLINAÇÃO", "GRITA", "BRAÇO", "DUPLA", "BARBANTE", "CATRACA", "LÂMINA", "ARRUELA", "ÍMÃ", "BOBINA", "TROCO", "NOTA", "BRINQUEDO", "MAGNÉTICA", "FALSA", "PRESO", "MOLA", "FEIXE", "LUZ", "PARABÉNS", "DESMONTA"],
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
  const noite = () => calcada(true);
  const dia = () => calcada(false);
  const M = (o: MaqState) => maquina(MAQ.x, MAQ.base, o);
  /** Ponto da máquina (relativo ao pé) em coordenadas de cena. */
  const P = (p: readonly [number, number]) => [MAQ.x + p[0], MAQ.base + p[1]] as const;
  const LX = 250; // o ladrão em pé, à esquerda da máquina, olhando para ela
  const TX = 1240; // o Teo à direita da máquina

  /** Brilho em volta de uma peça nova (anel + estrelinhas), em coordenadas de cena. */
  const brilho = (x: number, y: number, t: number, k: number) => {
    if (k <= 0.001) return "";
    const r = 60 + 14 * Math.sin(t * 9);
    return `<g opacity="${Math.min(1, k).toFixed(2)}"><circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="none" stroke="#ffd84a" stroke-width="8" stroke-dasharray="18 12"/>` +
      [0, 1, 2].map((i) => { const ang = t * 3 + i * 2.1; const px = x + (r + 30) * Math.cos(ang), py = y + (r + 30) * Math.sin(ang); return `<path d="M${px.toFixed(1)} ${(py - 14).toFixed(1)} l5 9 l9 5 l-9 5 l-5 9 l-5 -9 l-9 -5 l9 -5 z" fill="#fff6b0"/>`; }).join("") + "</g>";
  };
  /** De dia, o Teo instala a peça nova (parafusadeira) e fica todo convencido: rótulo + brilho onde ela fica. */
  const teoInstala = (id: string, a: number, b: number, peca: string, onde: readonly [number, number], tOk: number) => {
    const [px, py] = P(onde);
    scene({
      id, title: `O Teo instala: ${peca}`, desc: `De dia, o Teo instala ${peca.toLowerCase()} na máquina e fica todo convencido.`,
      set: dia, start: a, end: b,
      actors: [{ id: "tel", x: TX, face: "left" }],
      acting: [...ex("tel", a, "decidido", 0), gest("tel", a, "telWork", r3(Math.max(0.3, tOk - a)), { fadeIn: 0.05 }), ...ex("tel", tOk, "convencido"), gest("tel", tOk, "telJoy", 1.3)],
      shots: [{ at: a, kind: "detalhe", pose: D(MAQ.x + 280, MAQ.base - 560, 1.04), to: { zoom: 1.16, x: MAQ.x + 310 }, label: `geral — o Teo instala ${peca.toLowerCase()}` }],
      under: (t) => M({ t, parafusos: 2, acesa: true }),
      over: (t) => brilho(px, py, t, lin(t, tOk - 0.35, tOk)),
      screen: (t) => rotulo(peca, lin(t, a + 0.05, a + 0.35)),
      shake: (t) => junta(chicote(t, a, b, 1, true, true), tremor(t, a + 0.1, tOk - 0.1, 3), soco(t, tOk, 0.07, 8)),
    });
    cue([{ at: a, type: "ruaDia", dur: b - a, gain: 0.25 }, { at: a + 0.1, type: "parafusadeira", dur: Math.max(0.3, tOk - a - 0.25), gain: 0.45 }, { at: tOk, type: "ding", gain: 0.55 }]);
  };
  /** O braço listrado do ladrão entrando pela portinha (k: 0 fora … 1 lá dentro). `mao`: cor da mão. */
  const bracoListrado = (x: number, fy: number, mao = "#e7b48c", item = "") =>
    `<g>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `<rect x="${(x - 720 + i * 60).toFixed(1)}" y="${fy - 30}" width="60" height="60" fill="${i % 2 ? "#24212a" : "#f4f1ea"}" stroke="#2b2330" stroke-width="3"/>`).join("")}<ellipse cx="${(x + 30).toFixed(1)}" cy="${fy}" rx="46" ry="34" fill="${mao}" stroke="#2b2330" stroke-width="4"/>${item}</g>`;
  /** A máquina "de pé" por cima do ladrão (cobre do joelho para cima: só sobram as pernas). Mesmo tamanho da de verdade. */
  const maqPernas = (o: { tUp: number; tGo: number; flip?: boolean; laje?: boolean; falta?: number[]; display?: string; displayCor?: string; parafusos?: number }) => (t: number) => {
    const SC = 0.77;
    const u = ramp(t, o.tUp, o.tUp + 0.09);
    const pulo = t >= o.tUp && t < o.tUp + 0.2 ? -60 * Math.sin(((t - o.tUp) / 0.2) * Math.PI) : 0;
    const corre = t > o.tGo ? 10 * Math.abs(Math.sin((t - o.tGo) * 13)) : 0;
    const sq = t >= o.tUp && t < o.tUp + 0.08 ? 0.93 : 1;
    const rot = t > o.tGo ? 4 * Math.min(1, (t - o.tGo) / 0.3) + 1.5 * Math.sin((t - o.tGo) * 13) : 0;
    const sobe = o.laje ? -60 : 0;
    // a laje de calçada parafusada no pé (a reviravolta do final)
    const laje = o.laje ? `<g><rect x="-330" y="-8" width="660" height="70" fill="#9a9aa6" stroke="#2b2330" stroke-width="5"/><path d="M-330 20 H330 M-110 -8 V62 M110 -8 V62" stroke="#7a7a86" stroke-width="4"/><rect x="-330" y="56" width="660" height="20" fill="#6a5a4a"/></g>` : "";
    return `<g transform="translate(0 ${(-200 * u + pulo - corre + sobe * u).toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${o.flip ? -SC : SC} ${(SC * sq).toFixed(3)})">${laje}${maquina(0, 0, { t, acesa: true, parafusos: o.parafusos, falta: o.falta, ...(o.display ? { display: o.display, displayCor: o.displayCor } : {}) })}</g>`;
  };

  // ================================================================== 1 · GANCHO: a máquina cria pernas e foge
  {
    const a = cur;
    seq(0.12, "N01", 0.25);
    const b = cur;
    const tUp = a + 0.1, tGo = a + 0.42; // brotam as pernas (quadro 3) · sai correndo
    const tTeo = w("N01", 9) - 0.12, tBum = w("N01", 13);
    const x0 = MAQ.x, x1 = 3600, dur = 2.9;
    const lx = (t: number) => (t < tGo ? x0 : walkX(x0, x1, tGo, dur, t));
    const tFuga = r3(a + 1.75);
    const TEO0 = 120, TEO1 = 470;
    // pacotes que pulam da máquina enquanto ela corre (caem atrás dela)
    const quedas = [1000, 1350, 1700, 2100].map((x, i) => ({ x, i }));
    // a máquina "de pé" por cima do ladrão: cobre do joelho para cima; só sobram as pernas
    const SC = 0.77; // 1 unidade do personagem = 1,3 px → a máquina fica com o mesmo tamanho da de verdade
    const maqPernas = (t: number) => {
      const u = ramp(t, tUp, tUp + 0.09);
      const pulo = t >= tUp && t < tUp + 0.2 ? -60 * Math.sin(((t - tUp) / 0.2) * Math.PI) : 0;
      const corre = t > tGo ? 10 * Math.abs(Math.sin((t - tGo) * 13)) : 0;
      const sq = t >= tUp && t < tUp + 0.08 ? 0.93 : 1;
      const rot = t > tGo ? 4 * Math.min(1, (t - tGo) / 0.3) + 1.5 * Math.sin((t - tGo) * 13) : 0;
      const fuga = t > tGo + 0.25;
      return `<g transform="translate(0 ${(-200 * u + pulo - corre).toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${SC} ${(SC * sq).toFixed(3)})">${maquina(0, 0, { t, acesa: true, ...(fuga ? { display: "SOCORRO", displayCor: "#ff6a6a" } : {}), falta: quedas.filter(({ x }) => lx(t) >= x).map(({ i }) => [3, 6, 9, 13][i]) })}</g>`;
    };
    scene({
      id: "m01", title: "Gancho: a máquina cria pernas e foge", desc: "À noite, a máquina de salgadinho levanta sozinha: brotam duas pernas de tênis vermelho e ela sai correndo pela rua, cuspindo pacotes. O Teo chega com a moeda na mão e só sobrou a marca na parede.",
      set: noite, start: a, end: b,
      actors: [{ id: "ladrao", x: x0, face: "right" }, { id: "tel", x: TEO0, face: "right" }],
      acting: [
        gest("ladrao", a, "telCarry", 30, { fadeIn: 0.01 }), ...ex("ladrao", a, "convencido", 0), walk("ladrao", tGo, x1, dur, "telRun"),
        ...ex("tel", a, "tranquila", 0), walk("tel", tTeo - 0.35, TEO1, 0.8), look("tel", tTeo + 0.35, [MAQ.x, MAQ.base - 500]),
        ...ex("tel", tTeo + 0.45, "confuso", 0.15), ...ex("tel", tBum - 0.05, "choque", 0.08), gest("tel", tBum - 0.08, "telStartle", 1.3),
      ],
      shots: [
        { at: a, kind: "detalhe", pose: D(MAQ.x + 40, MAQ.base - 340, 0.92), label: "detalhe — a máquina na parede… levanta, brotam pernas" },
        { at: tGo + 0.3, kind: "geral", on: ["ladrao"], follow: "ladrao", offsetX: 230, offsetY: -110, label: "geral — a máquina correndo pela rua com as pernas, cuspindo pacotes" },
        { at: tFuga, kind: "detalhe", pose: D(lx(tFuga) + 700, MAQ.base - 380, 0.85), label: "geral — a câmera fica: a máquina atravessa e some no fim da rua" },
        { at: tTeo, kind: "detalhe", pose: D(TEO1 + 120, MAQ.base - 560, 1.22), to: { zoom: 1.4, y: MAQ.base - 600 }, label: "médio — o Teo chega com a moeda: só sobrou a marca" },
      ],
      under: (t) => {
        const marca = `<rect x="${MAQ.x - 280}" y="${MAQ.base - 1000}" width="560" height="1000" rx="18" fill="#a85a4a" opacity="0.55" stroke="#f4e8d8" stroke-width="6" stroke-dasharray="22 14"/>`;
        const pac = quedas.map(({ x, i }) => {
          let tp = -1;
          for (let k = 0; k < 300; k++) { const tt = tGo + (k / 300) * dur; if (lx(tt) >= x) { tp = tt; break; } }
          if (tp < 0) return "";
          const u = (t - tp) / 0.5;
          if (u < 0) return "";
          const xx = x - 260 - 120 * Math.min(1, u);
          const y = u < 1 ? lerp(FLOOR - 520, FLOOR + 30, u * u) - 160 * Math.sin(u * Math.PI) : FLOOR + 30 - 40 * Math.abs(Math.sin((u - 1) * 6)) * Math.exp(-(u - 1) * 3);
          return salgadinho(xx, y, 0.9, u < 1 ? -260 * u : -95, ["#e84a3a", "#f2c230", "#3a8ad8", "#4ab06a"][i]);
        }).join("");
        // a moeda do Teo voa da mão e cai tilintando
        const um = (t - tBum) / 0.75;
        const cx = TEO1 + 70 + 90 * Math.min(1, Math.max(0, um));
        const cy = um < 0 ? -9999 : um < 1 ? FLOOR - 470 - 260 * Math.sin(um * Math.PI) + 500 * um * um : FLOOR - 14;
        const coin = um >= 0 ? moeda(cx, cy, 22, 0, um * 900) : "";
        // nuvenzinhas de poeira atrás dos tênis
        const pe = t > tGo ? [0, 1, 2].map((k) => { const tk = t - 0.12 * k; return tk > tGo ? `<circle cx="${(lx(tk) - 90 - 40 * k).toFixed(1)}" cy="${FLOOR - 20 - 10 * k}" r="${(26 + 14 * k).toFixed(1)}" fill="#cfc6d8" opacity="${(0.45 - 0.13 * k).toFixed(2)}"/>` : ""; }).join("") : "";
        return marca + pac + pe + coin;
      },
      actors_fx: { ladrao: { overlay: maqPernas }, tel: { hide: (t) => t < tTeo - 0.4 } },
      shake: (t) => junta(soco(t, tUp, 0.12, 14), tremor(t, tGo, tTeo - 0.05, 6), soco(t, tBum, 0.18, 24), chicote(t, a, b, 1, false, true)),
      screen: (t) => flash(0.5 * (1 - ramp(t, a, a + 0.12))) + onoma("?!", pr(t, tUp, tUp + 0.6), 860, 520, "#ffd84a", 120, 8) + onoma("VRUUUM!", pr(t, tGo + 0.3, tGo + 1.4), 560, 560, "#ff8a3a", 104, -6) + onoma("TLIM", pr(t, tBum + 0.55, tBum + 1.1), 700, 1250, "#ffe27a", 70, 0),
    });
    cue([
      { at: a, type: "noiteRua", dur: b - a, gain: 0.3 }, { at: a, type: "m_scratch", gain: 0.5 }, { at: tUp, type: "m_boing2", gain: 0.7 },
      { at: tGo - 0.05, type: "vrum", dur: 1.5, gain: 0.7 }, { at: tGo + 0.2, type: "m_thwip", gain: 0.5 }, { at: tGo, type: "corrida", dur: tTeo - tGo, gain: 0.45 }, { at: tGo, type: "latas", dur: tTeo - tGo, gain: 0.35 },
      ...quedas.map((_, i) => ({ at: tGo + 0.75 + i * 0.4, type: "pacote", gain: 0.45 })),
      { at: tBum, type: "m_vine", gain: 0.9 }, { at: tBum + 0.6, type: "tlim", gain: 0.55 }, { at: b - 0.12, type: "m_swish", gain: 0.5 },
    ]);
    music(a, tTeo, "furtivo");
    music(tTeo, b, "batida");
  }

  // ================================================================== 2 · parafusa no chão
  {
    const a = cur;
    seq(0.05, "N02", 0.15);
    const b = cur;
    const tB0 = w("N02", 2), tB1 = w("N02", 5) + 0.3, tPronto = w("N02", 6), tNoite = w("N02", 7) - 0.12;
    scene({
      id: "m02", title: "Parafusa no chão", desc: "De dia, o Teo parafusa a máquina no chão com cantoneiras de aço. Pronto.",
      set: dia, start: a, end: tNoite,
      actors: [{ id: "tel", x: TX, face: "left" }],
      acting: [
        ...ex("tel", a, "decidido", 0), gest("tel", a, "telWork", r3(tB1 - a + 0.2), { fadeIn: 0.05 }),
        ...ex("tel", tPronto - 0.2, "convencido"), gest("tel", tPronto - 0.1, "telJoy", 1.4),
      ],
      shots: [
        { at: a, kind: "detalhe", pose: D(MAQ.x + 300, MAQ.base - 60, 3.0), to: { zoom: 3.6, x: MAQ.x + 290 }, label: "detalhe — o parafuso entrando no chão (BRRRR)" },
        { at: w("N02", 5), kind: "detalhe", pose: D(MAQ.x + 220, MAQ.base - 520, 1.0), to: { zoom: 1.1 }, label: "geral — máquina parafusada, o Teo satisfeito" },
      ],
      under: (t) => M({ t, parafusos: t < tB0 ? 0.001 : t < tB1 ? lin(t, tB0, tB1) : 2 }) + poeira(MAQ.x + 330, MAQ.base, lin(t, tB0, tB1 + 0.3), 3),
      over: (t) => {
        // a parafusadeira na mão do Teo, a ponta em cima da cantoneira (só enquanto parafusa)
        if (t > tB1 + 0.15) return "";
        const vib = t > tB0 && t < tB1 ? 2.5 * Math.sin(t * 90) : 0;
        const gira = (t * 40) % 1;
        return `<g transform="translate(${(MAQ.x + 300 + vib).toFixed(1)} ${MAQ.base - 34}) rotate(19) scale(1.3)">` +
          `<rect x="-5" y="-70" width="10" height="70" fill="#9aa4b0"/>` +
          [0, 1, 2].map((k) => `<rect x="-5" y="${(-70 + ((gira + k / 3) % 1) * 66).toFixed(1)}" width="10" height="4" fill="#5a6470"/>`).join("") +
          `<rect x="-16" y="-104" width="32" height="38" rx="6" fill="#2a2a30"/>` +
          `<rect x="-34" y="-196" width="68" height="96" rx="16" fill="#f2c230" stroke="#2a2a30" stroke-width="6"/>` +
          `<rect x="-12" y="-150" width="40" height="120" rx="12" fill="#2a2a30" transform="rotate(-24 8 -150)"/>` +
          `<rect x="-20" y="-186" width="40" height="18" rx="5" fill="#2a2a30"/></g>`;
      },
      screen: (t) => onoma("BRRRRR!", pr(t, tB0, tB1), 760, 560, "#ffd84a", 110, -6) + onoma("PRONTO!", pr(t, tPronto, tPronto + 1.3), 540, 420, "#5af08a", 100, 6),
      shake: (t) => junta(chicote(t, a, tNoite, 1, true, false), tremor(t, tB0, tB1, 6)),
    });
    // à noite: o ladrão tenta levantar e não sai do lugar
    const tSolta = w("N02", 8) - 0.05, tChao = tSolta + 0.24;
    scene({
      id: "m02b", title: "Agora ninguém carrega", desc: "À noite o ladrão abraça a máquina parafusada e puxa com tudo: nada. A mão escorrega e ele voa de costas no chão — PLOFT.",
      set: noite, start: tNoite, end: b,
      actors: [{ id: "ladrao", x: LX + 70, face: "right" }],
      acting: [
        ...ex("ladrao", tNoite, "careta", 0), gest("ladrao", tNoite, "telLift", r3(tSolta - tNoite), { fadeIn: 0.05 }),
        ...ex("ladrao", tSolta, "susto", 0.06), gest("ladrao", tSolta, "telStartle", 1.6), ...ex("ladrao", tChao + 0.25, "confuso", 0.2),
      ],
      shots: [
        { at: tNoite, kind: "detalhe", pose: D(MAQ.x - 180, MAQ.base - 520, 1.15), label: "geral — o ladrão puxa com tudo e a máquina nem se mexe" },
        { at: tSolta, kind: "detalhe", pose: D(MAQ.x - 380, MAQ.base - 190, 0.9), label: "geral — a mão escorrega: ele voa de costas no chão (PLOFT)" },
      ],
      under: (t) => M({ t, parafusos: 2, acesa: true, tilt: t < tSolta ? 0.5 * Math.sin(t * 30) : 0 }),
      over: (t) => (t < tSolta ? `<path d="M${LX + 200} ${FLOOR - 780} q-10 30 0 40 q10 -10 0 -40" fill="#9ad8ff" opacity="${(0.5 + 0.5 * Math.sin(t * 8)).toFixed(2)}"/>` : "") +
        (t > tChao ? tontura(LX - 420, FLOOR - 190, t, Math.min(1, (t - tChao) / 0.2)) + poeira(LX - 200, FLOOR, lin(t, tChao, tChao + 0.5), 6) : ""),
      actors_fx: { ladrao: { pivot: [0, -40], spin: (t) => { if (t < tSolta) return 0; const u = (t - tSolta) / (tChao - tSolta); return u < 1 ? -82 * u * u : -82 + 6 * Math.sin((t - tChao) * 22) * Math.exp(-(t - tChao) * 8); } } },
      screen: (t) => onoma("PLOFT!", pr(t, tChao, tChao + 1.0), 600, 800, "#ffd84a", 120, -8),
      shake: (t) => junta(tremor(t, tNoite, tSolta, 5), soco(t, tChao, 0.14, 26)),
    });
    cue([
      { at: a, type: "ruaDia", dur: tNoite - a, gain: 0.3 }, { at: tB0, type: "parafusadeira", dur: tB1 - tB0, gain: 0.7 }, { at: tPronto, type: "m_tada", gain: 0.6 },
      { at: tNoite, type: "noiteRua", dur: b - tNoite, gain: 0.3 }, { at: tNoite + 0.1, type: "esforco", dur: tSolta - tNoite - 0.1, gain: 0.55 }, { at: tNoite + 0.1, type: "rangido", dur: tSolta - tNoite - 0.1, gain: 0.4 },
      { at: tSolta, type: "m_apito", gain: 0.6 }, { at: tChao, type: "impacto", gain: 0.8 }, { at: tChao + 0.25, type: "piu", gain: 0.35 }, { at: tChao + 0.55, type: "m_bruh", gain: 0.75 },
    ]);
    music(a, tNoite, "invento");
    music(tNoite, b, "furtivo");
  }

  // ================================================================== 3 · sacode até cair
  let tSnack3 = 0;
  {
    const a = cur;
    seq("N03", 0.15);
    const b = cur;
    const tSac = w("N03", 4), tAte = w("N03", 9), tCai = w("N03", 11) + 0.1, tFim = tCai + 0.55;
    tSnack3 = tCai;
    const SLOT = 9;
    const tilt = (t: number) => (t < tSac || t > tCai + 0.4 ? 0 : 7 * Math.sin((t - tSac) * 2 * Math.PI * 2.4) * Math.min(1, (t - tSac) / 0.3));
    const [sx, sy] = slotPos(SLOT);
    scene({
      id: "m03", title: "Sacode até cair", desc: "O ladrão sacode a máquina com força até um salgadinho cair sozinho. Ele mostra o pacote, todo convencido.",
      set: noite, start: a, end: b,
      actors: [{ id: "ladrao", x: LX + 40, face: "right" }],
      acting: [
        ...ex("ladrao", a, "desconfianca", 0), look("ladrao", a, [MAQ.x, MAQ.base - 700]), gest("ladrao", tSac - 0.15, "telShake", r3(tCai + 0.3 - tSac), { fadeIn: 0.08 }), ...ex("ladrao", tSac, "careta"),
        ...ex("ladrao", tFim - 0.1, "convencido"), gest("ladrao", tFim, "telShow", 30),
      ],
      shots: [
        { at: a, kind: "detalhe", pose: D(MAQ.x - 160, MAQ.base - 560, 1.05), to: { zoom: 1.2, y: MAQ.base - 600 }, label: "geral — o ladrão sacode a máquina" },
        { at: tAte - 0.05, kind: "detalhe", pose: D(MAQ.x + sx, MAQ.base + sy - 40, 2.6), to: { zoom: 2.2, y: MAQ.base + sy + 60 }, label: "detalhe — o salgadinho escorrega da mola e cai" },
        { at: tFim, kind: "close", on: ["ladrao"], push: 1.05, label: "close — o ladrão, convencido, com o pacote" },
      ],
      under: (t) => M({ t, tilt: tilt(t), acesa: true, cai: t >= tCai ? { slot: SLOT, u: lin(t, tCai, tCai + 0.5) } : undefined, preso: t >= tAte && t < tCai ? { slot: SLOT, u: lin(t, tAte, tCai) * 0.6 } : undefined }),
      actors_fx: { ladrao: { overlay: (t) => (t >= tFim + 0.2 ? salgadinho(120, -640, 1.1, -12, "#3a8ad8") : "") } },
      shake: (t) => junta(tremor(t, tSac, tCai + 0.3, 14), soco(t, tCai + 0.45, 0.08, 8)),
    });
    cue([{ at: a, type: "noiteRua", dur: b - a, gain: 0.3 }, { at: tSac, type: "chacoalho", dur: tCai + 0.3 - tSac, gain: 0.75 }, { at: tCai + 0.45, type: "pacote", gain: 0.8 }, { at: tFim + 0.1, type: "risadinha", gain: 0.5 }]);
    music(a, b, "furtivo");
  }

  // ================================================================== 4 · sensor de inclinação (Teo instala → raio-x curto → a máquina grita)
  {
    const a = cur;
    seq(0.1, "N04", 0.1);
    const b = cur;
    const tRX = w("N04", 6) - 0.1, tRua = w("N04", 9) - 0.1, tBal = w("N04", 7), tGrita = w("N04", 14);
    teoInstala("m04a", a, tRX, "SENSOR DE INCLINAÇÃO", MQ.sirene, w("N04", 4));
    const ang = (t: number) => (t < tBal ? 3 * Math.sin((t - a) * 2.2) : 11 * Math.sin((t - tBal) * 2 * Math.PI * 1.6) * Math.min(1, (t - tBal) / 0.2));
    scene({
      id: "m04", title: "Sensor de inclinação", desc: "Raio-x rápido: a bolinha de metal na cápsula. Balançou demais, ela encosta nos contatos e faísca.",
      set: raiox, start: tRX, end: tRua, actors: [], acting: [],
      shots: [{ at: tRX, kind: "detalhe", pose: D(RX.x + 60, RX.y + 30, 1.3), to: { zoom: 1.55, x: RX.x + 120 }, label: "raio-x — balançou demais: a bolinha encosta e faísca" }],
      under: (t) => sensorInclinacao(RX.x, RX.y, ang(t), t),
      shake: (t) => junta(chicote(t, tRX, tRua, -1), t > tBal ? tremor(t, tBal + 0.4, tRua, 5) : null),
    });
    scene({
      id: "m04b", title: "A máquina grita", desc: "Na rua, o ladrão sacode de novo: a sirene dispara, a tela mostra TRAVADO e ele dá um pulo de susto enorme.",
      set: noite, start: tRua, end: b,
      actors: [{ id: "ladrao", x: LX + 40, face: "right" }],
      acting: [
        ...ex("ladrao", tRua, "careta", 0), gest("ladrao", tRua, "telShake", r3(tGrita - tRua - 0.2), { fadeIn: 0.02 }),
        ...ex("ladrao", tGrita - 0.15, "pavor", 0.06), gest("ladrao", tGrita - 0.1, "telStartle", 1.6),
      ],
      shots: [
        { at: tRua, kind: "detalhe", pose: D(MAQ.x - 120, MAQ.base - 640, 1.0), to: { zoom: 1.14 }, label: "geral — trava tudo: TRAVADO na tela" },
        { at: tGrita - 0.12, kind: "close", on: ["ladrao"], push: 1.05, label: "close — a sirene grita, o ladrão dá um pulo" },
      ],
      under: (t) => M({ t, acesa: true, tilt: t < tGrita - 0.2 ? 5 * Math.sin(t * 15) : 0, alarme: t > tRua + 0.25 ? 1 : 0, display: t > tRua + 0.25 ? "TRAVADO" : undefined, displayCor: "#ff5a5a" }),
      screen: (t) => alarmeTela(t, t > tGrita - 0.15 ? 1 : 0) + onoma("UIÓN-UIÓN!", pr(t, tGrita - 0.1, tGrita + 1.0), 540, 420, "#ff4a5a", 104, -7),
      shake: (t) => junta(chicote(t, tRua, b, -1, true, false), tremor(t, tRua, tGrita - 0.2, 9), soco(t, tGrita - 0.12, 0.2, 30), tremor(t, tGrita, b, 6)),
    });
    cue([
      { at: tRX, type: "m_swish", gain: 0.5 }, { at: tRX, type: "raiox", dur: tRua - tRX, gain: 0.3 }, { at: tBal, type: "bolinha", dur: tRua - tBal, gain: 0.55 }, { at: tBal + 0.35, type: "faisca", gain: 0.6 },
      { at: tRua, type: "chacoalho", dur: tGrita - tRua - 0.2, gain: 0.6 }, { at: tRua + 0.25, type: "bip", gain: 0.6 }, { at: tGrita - 0.15, type: "sirene", dur: b - tGrita + 0.6, gain: 0.75 },
      { at: tGrita - 0.12, type: "m_reveal", gain: 0.7 },
    ]);
    music(a, tGrita - 0.15, "invento");
    music(tGrita - 0.15, b, "alarme");
  }

  // ================================================================== 5 · o braço pela portinha
  {
    const a = cur;
    seq(0.15, "N05", 0.15);
    const b = cur;
    const tBraco = w("N05", 4), tPuxa = w("N05", 8);
    const [fx, fy] = P(MQ.portinha);
    // o braço listrado entrando e saindo da portinha (desenhado na cena; a mão some lá dentro)
    const braco = (t: number) => {
      const k = t < tBraco ? 0 : t < tPuxa ? ease(lin(t, tBraco, tBraco + 0.7)) : 1 - ease(lin(t, tPuxa + 0.2, tPuxa + 0.9));
      if (k <= 0.001) return "";
      const x = fx - 330 + 420 * k;
      const mao = t >= tPuxa + 0.2 ? salgadinho(x + 70, fy - 10, 0.9, 80, "#4ab06a") : "";
      return `<g>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `<rect x="${x - 360 - 360 + i * 60}" y="${fy - 30}" width="60" height="60" fill="${i % 2 ? "#24212a" : "#f4f1ea"}" stroke="#2b2330" stroke-width="3"/>`).join("")}<ellipse cx="${x + 30}" cy="${fy}" rx="46" ry="34" fill="#e7b48c" stroke="#2b2330" stroke-width="4"/>${mao}</g>`;
    };
    scene({
      id: "m05", title: "O braço pela portinha", desc: "O ladrão se agacha, enfia o braço pela portinha de baixo e puxa um salgadinho lá de dentro.",
      set: noite, start: a, end: b,
      actors: [{ id: "ladrao", x: 400, face: "right" }],
      acting: [...ex("ladrao", a, "convencido", 0), gest("ladrao", a + 0.1, "telReach", 30, { fadeIn: 0.1 }), look("ladrao", a, [fx, fy])],
      shots: [
        { at: a, kind: "detalhe", pose: D(MAQ.x - 260, MAQ.base - 460, 1.15), to: { zoom: 1.3, y: MAQ.base - 380 }, label: "geral — o ladrão se agacha na portinha" },
        { at: tBraco - 0.05, kind: "detalhe", pose: D(fx - 40, fy - 20, 2.4), to: { zoom: 2.9, x: fx }, label: "detalhe — o braço entra pela portinha" },
        { at: tPuxa + 0.15, kind: "detalhe", pose: D(fx - 140, fy - 40, 2.6), to: { zoom: 2.2, x: fx - 220 }, label: "detalhe — e sai com o salgadinho" },
      ],
      under: (t) => M({ t, acesa: true, portinha: t >= tBraco + 0.1 && t < tPuxa + 0.9 ? 1 : 0, falta: t > tPuxa ? [12] : [] }),
      over: (t) => braco(t),
      actors_fx: { ladrao: { hide: (t) => t >= tBraco - 0.06 } },
      shake: (t) => soco(t, tPuxa + 0.15, 0.06, 6),
    });
    cue([{ at: a, type: "noiteRua", dur: b - a, gain: 0.3 }, { at: tBraco + 0.1, type: "portinha", gain: 0.7 }, { at: tBraco + 0.4, type: "remexe", dur: tPuxa - tBraco, gain: 0.5 }, { at: tPuxa + 0.25, type: "pacote", gain: 0.6 }]);
    music(a, b, "furtivo");
  }

  // ================================================================== 6 · portinha dupla (Teo instala → raio-x curto → o braço bate na rua)
  {
    const a = cur;
    seq(0.1, "N06", 0.1);
    const b0 = cur;
    cur = r3(cur + 0.7);
    const b = cur;
    const tRX = w("N06", 6) - 0.1, tAbre = w("N06", 9), tFecha = w("N06", 14) + 0.2, tRua = w("N06", 15) - 0.08, tToim = w("N06", 18);
    teoInstala("m06a", a, tRX, "PORTINHA DUPLA", MQ.portinha, w("N06", 4));
    const u = (t: number) => (t < tAbre ? 0 : ease(lin(t, tAbre, tFecha)));
    scene({
      id: "m06", title: "Portinha dupla", desc: "Raio-x de lado: a portinha de fora abre para dentro e, presa pela haste, a de dentro fecha.",
      set: raiox, start: tRX, end: tRua,
      actors: [], acting: [],
      shots: [{ at: tRX, kind: "detalhe", pose: D(RX.x + 40, RX.y - 40, 1.0), to: { zoom: 1.16, x: RX.x }, label: "raio-x — a de fora abre, a de dentro fecha" }],
      under: (t) => portinhaDupla(RX.x, RX.y, u(t), 0, t),
      shake: (t) => chicote(t, tRX, tRua, 1),
    });
    // rua: o braço entra… e volta batendo (TÓIM), a mão vermelha e inchada
    const [fx, fy] = P(MQ.portinha);
    const kb = (t: number) => (t < tToim - 0.45 ? ease(lin(t, tRua + 0.05, tToim - 0.45)) * 0.55 : t < tToim ? 0.55 + 0.12 * lin(t, tToim - 0.45, tToim) : Math.max(0.12, 0.67 - 1.3 * lin(t, tToim, tToim + 0.18)) + 0.06 * Math.sin((t - tToim) * 30) * Math.exp(-(t - tToim) * 6));
    scene({
      id: "m06r", title: "O braço não passa", desc: "Na rua, o braço listrado entra pela portinha, bate na portinha de dentro e volta: TÓIM! A mão sai vermelha e inchada.",
      set: noite, start: tRua, end: b0,
      actors: [], acting: [],
      shots: [{ at: tRua, kind: "detalhe", pose: D(fx - 60, fy - 30, 2.4), to: { zoom: 2.7 }, label: "detalhe — o braço bate e volta: TÓIM" }],
      under: (t) => M({ t, acesa: true, portinha: t > tRua + 0.1 ? 1 : 0 }),
      over: (t) => { const k = kb(t); return bracoListrado(fx - 330 + 420 * k, fy, t > tToim ? "#ff6a5a" : "#e7b48c", t > tToim ? `<ellipse cx="${(fx - 330 + 420 * k + 30).toFixed(1)}" cy="${fy}" rx="${(46 + 10 * Math.min(1, (t - tToim) * 4)).toFixed(1)}" ry="40" fill="#ff6a5a" stroke="#2b2330" stroke-width="4"/>` : ""); },
      screen: (t) => onoma("TÓIM!", pr(t, tToim, tToim + 0.8), 640, 620, "#ffd84a", 130, -8),
      shake: (t) => junta(soco(t, tToim, 0.16, 26), chicote(t, tRua, b0, 1, false, true)),
    });
    scene({
      id: "m06b", title: "A mão dolorida", desc: "O ladrão sacode a mão inchada, chorando, com estrelinhas de tontura.",
      set: noite, start: b0, end: b,
      actors: [{ id: "ladrao", x: LX + 40, face: "right" }],
      acting: [...ex("ladrao", b0, "chorando", 0), gest("ladrao", b0, "telTremble", 30, { fadeIn: 0.02 })],
      shots: [{ at: b0, kind: "close", on: ["ladrao"], push: 1.05, label: "close — o ladrão com a mão dolorida" }],
      over: (t) => tontura(LX + 40, FLOOR - 820, t),
      shake: (t) => chicote(t, b0, b, 1, true, false),
    });
    cue([
      { at: tRX, type: "m_swish", gain: 0.5 }, { at: tRX, type: "raiox", dur: tRua - tRX, gain: 0.3 }, { at: tAbre, type: "portinha", gain: 0.6 }, { at: tFecha - 0.2, type: "clack", gain: 0.6 },
      { at: tRua, type: "noiteRua", dur: b - tRua, gain: 0.3 }, { at: tRua + 0.1, type: "portinha", gain: 0.5 }, { at: tToim, type: "m_boing1", gain: 0.85 }, { at: tToim, type: "impacto", gain: 0.5 },
      { at: b0 + 0.05, type: "piu", dur: 0.6, gain: 0.45 }, { at: b0 + 0.1, type: "m_risos", gain: 0.35 },
    ]);
    music(a, b, "invento");
  }

  // ================================================================== 7 · a moeda no barbante (rua → raio-x curto → lanche de graça)
  {
    const a = cur;
    seq(0.1, "N07", 0.15);
    const b = cur;
    const tJoga = w("N07", 7), tPuxa = w("N07", 9), tGraca = w("N07", 13) - 0.1, tRX = w("N07", 8) + 0.6;
    const [mx, my] = P(MQ.fendaMoeda);
    // rua: a moeda pendurada desce até a fenda, entra, e a máquina dá crédito
    scene({
      id: "m07", title: "A moeda no barbante", desc: "Close na fenda da moeda: o ladrão desce uma moeda amarrada num barbante e ela entra; a tela dá CRÉDITO.",
      set: noite, start: a, end: tRX,
      actors: [], acting: [],
      shots: [{ at: a, kind: "detalhe", pose: D(mx, my - 160, 2.6), to: { zoom: 3.1, y: my - 120 }, label: "detalhe — a moeda amarrada no barbante entra na fenda" }],
      under: (t) => M({ t, acesa: true, luzMoeda: 0.5 + 0.5 * Math.sin(t * 6), ...(t > tJoga + 0.5 ? { display: "CRÉDITO", displayCor: "#5af08a" } : {}) }),
      over: (t) => {
        const yy = t < tJoga ? my - 320 + 120 * ease(lin(t, a + 0.3, tJoga)) : my - 200 + 260 * ease(lin(t, tJoga, tJoga + 0.35));
        const vis = yy < my - 10;
        return `<path d="M${mx} ${my - 900} Q${mx + 12 * Math.sin(t * 4)} ${(yy + my - 900) / 2} ${mx} ${Math.min(yy, my) - 30}" stroke="#f4eee0" stroke-width="4" fill="none"/>` + (vis ? `<circle cx="${mx}" cy="${yy - 30}" r="8" fill="none" stroke="#f4eee0" stroke-width="4"/>${moeda(mx, yy, 30, 0, 4 * Math.sin(t * 3))}` : "");
      },
      shake: (t) => chicote(t, a, tRX, 1, false, true),
    });
    // raio-x: a máquina já contou (✓) e o barbante puxa a moeda de volta
    const my2 = (t: number) => (t < tPuxa + 0.05 ? 1050 : lerp(1050, -260, ease(lin(t, tPuxa + 0.05, tPuxa + 0.85))));
    scene({
      id: "m07b", title: "E puxa de volta", desc: "Raio-x curto: a moeda já foi contada (✓) e volta subindo pelo barbante.",
      set: raiox, start: tRX, end: tGraca,
      actors: [], acting: [],
      shots: [{ at: tRX, kind: "detalhe", pose: D(RX.x, RX.y + 60, 0.88), to: { zoom: 1.0, y: RX.y + 10 }, label: "raio-x — contou ✓… e a moeda volta puxada" }],
      under: (t) => caminhoMoeda(RX.x, RX.y, { my: my2(t), fio: true, t, puxa: t > tPuxa ? 260 * lin(t, tPuxa, tPuxa + 1) : 0 }),
      screen: (t) => carimbo(true, t - tRX - 0.05, 820, 1120, 0.7),
      shake: (t) => junta(chicote(t, tRX, tGraca, 1), soco(t, tPuxa + 0.1, 0.08, 10)),
    });
    scene({
      id: "m07c", title: "Lanche de graça", desc: "O ladrão de pé, rindo, com o salgadinho numa mão e a moeda no barbante girando: cha-ching.",
      set: noite, start: tGraca, end: b,
      actors: [{ id: "ladrao", x: LX + 40, face: "right" }],
      acting: [...ex("ladrao", tGraca, "alegria", 0), gest("ladrao", tGraca, "telShow", 30, { fadeIn: 0.05 })],
      shots: [{ at: tGraca, kind: "medio", on: ["ladrao"], offsetX: 120, push: 1.05, label: "médio — lanche de graça e a moeda de volta" }],
      under: (t) => M({ t, acesa: true, falta: [12, 13], display: "OBRIGADO" }),
      actors_fx: { ladrao: { overlay: (t) => salgadinho(120, -640, 1.1, -12, "#e84a3a") + `<path d="M60 -470 q${10 * Math.sin(t * 9)} 60 0 120" stroke="#f4eee0" stroke-width="4" fill="none"/>` + moeda(60 + 14 * Math.sin(t * 9), -340, 24, Math.abs(Math.sin(t * 7)) * 0.8) } },
      shake: (t) => junta(chicote(t, tGraca, b, 1, true, false), soco(t, tGraca + 0.1, 0.06, 6)),
    });
    cue([
      { at: a, type: "noiteRua", dur: tRX - a, gain: 0.3 }, { at: tJoga + 0.3, type: "moedaTubo", dur: 0.6, gain: 0.5 }, { at: tJoga + 0.5, type: "ding", gain: 0.55 },
      { at: tRX, type: "m_swish", gain: 0.45 }, { at: tRX, type: "raiox", dur: tGraca - tRX, gain: 0.3 }, { at: tPuxa + 0.05, type: "puxaFio", dur: 0.8, gain: 0.6 },
      { at: tGraca, type: "noiteRua", dur: b - tGraca, gain: 0.3 }, { at: tGraca + 0.1, type: "m_chaching", gain: 0.75 }, { at: tGraca + 0.6, type: "risadinha", gain: 0.5 },
    ]);
    music(a, b, "furtivo");
  }

  // ================================================================== 8 · catraca (Teo instala → raio-x curto → cabo de guerra na rua, ZÁS)
  {
    const a = cur;
    seq(0.1, "N08", 0.2);
    const b = cur;
    const tRX = w("N08", 9) - 0.1, tGira = w("N08", 9), tEntrou = w("N08", 15), tNao = w("N08", 16), tRua = w("N08", 17) + 0.05, tPe = w("N08", 19), tCorta = w("N08", 23);
    teoInstala("m08a", a, tRX, "CATRACA", MQ.fendaMoeda, w("N08", 4));
    const my = (t: number) => (t < tEntrou - 0.6 ? -60 + 40 * Math.sin(t * 2) : t < tNao ? lerp(-20, 1020, ease(lin(t, tEntrou - 0.6, tNao))) : 1020);
    const ang = (t: number) => (t < tGira ? 0 : t < tEntrou - 0.6 ? 40 * ease(lin(t, tGira, tGira + 0.5)) + 40 * ease(lin(t, tGira + 0.55, tGira + 1.0)) : 80 + 45 * ease(lin(t, tEntrou - 0.3, tNao)));
    scene({
      id: "m08", title: "Catraca", desc: "Raio-x curto: a catraca só gira para um lado; a moeda entra e não sai mais (✗ para quem puxa).",
      set: raiox, start: tRX, end: tRua,
      actors: [], acting: [],
      shots: [{ at: tRX, kind: "detalhe", pose: D(RX.x + 60, RX.y + 120, 1.05), to: { zoom: 1.2, x: RX.x + 100 }, label: "raio-x — a catraca: entrou, não sai mais" }],
      under: (t) => caminhoMoeda(RX.x, RX.y, { my: my(t), catraca: true, ang: ang(t), fio: true, t }),
      screen: (t) => carimbo(false, t - (tNao + 0.05), 820, 1500, 0.65),
      shake: (t) => chicote(t, tRX, tRua, -1),
    });
    // rua: cabo de guerra com o barbante; a lâmina corta e ele sai voando pra trás (CRASH nas latas, fora do quadro)
    const [mx, my0] = P(MQ.fendaMoeda);
    const tVoa = tCorta + 0.02;
    const mao: [number, number] = [LX + 140, FLOOR - 860];
    scene({
      id: "m08r", title: "Cabo de guerra", desc: "Na rua, o ladrão puxa o barbante com o pé na máquina; a lâmina corta o fio (ZÁS) e ele sai voando pra trás: CRASH nas latas.",
      set: noite, start: tRua, end: b,
      actors: [{ id: "ladrao", x: LX + 40, face: "right" }],
      acting: [
        ...ex("ladrao", tRua, "careta", 0), gest("ladrao", tRua, "telPull", r3(tVoa - tRua), { fadeIn: 0.05 }),
        ...ex("ladrao", tVoa, "pavor", 0.05), walk("ladrao", tVoa, -900, 0.32, "telRun"),
      ],
      shots: [{ at: tRua, kind: "detalhe", pose: D(MAQ.x - 160, MAQ.base - 560, 1.0), to: { zoom: 1.1 }, label: "geral — cabo de guerra com o barbante; ZÁS, ele voa pra trás" }],
      under: (t) => M({ t, acesa: true, tilt: t < tVoa ? 1.2 * Math.sin(t * 25) : 0, display: t > tVoa ? "OBRIGADO" : "R$ 5,00" }),
      over: (t) => {
        if (t < tVoa) {
          const v = 6 * Math.sin(t * 40);
          return `<path d="M${mx} ${my0} L${mao[0] + v} ${mao[1]}" stroke="#f4eee0" stroke-width="5"/>`;
        }
        // o toco do fio caindo + a lata que volta rolando
        const u = lin(t, tVoa, tVoa + 0.5);
        const lata = t > tVoa + 0.7 ? (() => { const x = lerp(-80, 260, ease(lin(t, tVoa + 0.7, tVoa + 1.6))); return `<g transform="translate(${x.toFixed(1)} ${FLOOR - 34}) rotate(${(x * 1.2).toFixed(1)})"><rect x="-26" y="-34" width="52" height="68" rx="6" fill="#8a9aa8" stroke="#2b2330" stroke-width="4"/><path d="M-26 -14 H26 M-26 10 H26" stroke="#5a6a78" stroke-width="4"/></g>`; })() : "";
        return `<path d="M${mx} ${my0} q-20 ${(60 * u).toFixed(1)} -40 ${(140 * u).toFixed(1)}" stroke="#f4eee0" stroke-width="5" fill="none"/>` + lata;
      },
      actors_fx: { ladrao: { pivot: [0, -300], spin: (t) => (t < tVoa ? 0 : -40 * Math.min(1, (t - tVoa) / 0.15)) } },
      screen: (t) => onoma("ZÁS!", pr(t, tCorta, tCorta + 0.7), 760, 560, "#fff", 120, -10) + onoma("CRASH!", pr(t, tVoa + 0.35, tVoa + 1.2), 260, 820, "#ff8a3a", 120, 10),
      shake: (t) => junta(chicote(t, tRua, b, -1, true, false), tremor(t, tRua + 0.1, tVoa, 6), soco(t, tCorta, 0.14, 22), soco(t, tVoa + 0.35, 0.1, 30)),
    });
    cue([
      { at: tRX, type: "m_swish", gain: 0.45 }, { at: tRX, type: "raiox", dur: tRua - tRX, gain: 0.3 }, { at: tGira, type: "catraca", dur: 1.0, gain: 0.6 }, { at: tEntrou - 0.6, type: "moedaTubo", dur: 0.6, gain: 0.5 },
      { at: tEntrou - 0.3, type: "catraca", dur: 0.6, gain: 0.6 }, { at: tNao, type: "trava", gain: 0.6 }, { at: tNao + 0.05, type: "m_errou", gain: 0.55 },
      { at: tRua, type: "noiteRua", dur: b - tRua, gain: 0.3 }, { at: tRua + 0.1, type: "esforco", dur: tVoa - tRua - 0.1, gain: 0.55 }, { at: tRua + 0.1, type: "rangido", dur: tVoa - tRua - 0.1, gain: 0.35 },
      { at: tCorta, type: "corte", gain: 0.9 }, { at: tVoa, type: "m_apito", gain: 0.5 }, { at: tVoa + 0.35, type: "latas", gain: 0.9 }, { at: tVoa + 0.35, type: "impacto", gain: 0.7 },
    ]);
    music(a, b, "invento");
  }

  // ================================================================== 9 · a arruela (o ladrão lustrando → comparação rápida)
  {
    const a = cur;
    seq(0.1, "N09", 0.15);
    const b = cur;
    const tCmp = w("N09", 11) - 0.1, tTam = w("N09", 12);
    scene({
      id: "m09", title: "A arruela", desc: "O ladrão, malandro, lustra uma arruela de metal na camisa: ela brilha.",
      set: noite, start: a, end: tCmp,
      actors: [{ id: "ladrao", x: LX + 40, face: "right" }],
      acting: [...ex("ladrao", a, "desconfianca", 0), gest("ladrao", a, "telShow", 30, { fadeIn: 0.1 }), look("ladrao", a, [LX + 400, FLOOR - 700]), ...ex("ladrao", w("N09", 8), "convencido")],
      shots: [{ at: a, kind: "close", on: ["ladrao"], offsetX: 80, push: 1.05, label: "close — o ladrão lustrando a arruela" }],
      actors_fx: { ladrao: { overlay: (t) => arruela(110 + 6 * Math.sin(t * 18), -610, 24) + (t > w("N09", 8) ? `<path d="M150 -660 l6 12 l12 6 l-12 6 l-6 12 l-6 -12 l-12 -6 l12 -6 z" fill="#fff6b0" opacity="${(0.5 + 0.5 * Math.sin(t * 12)).toFixed(2)}"/>` : "") } },
      shake: (t) => chicote(t, a, tCmp, 1, true, true),
    });
    scene({
      id: "m09b", title: "Moeda × arruela", desc: "Lado a lado: a moeda e a arruela, do mesmo tamanho.",
      set: raiox, start: tCmp, end: b,
      actors: [], acting: [],
      shots: [{ at: tCmp, kind: "detalhe", pose: D(RX.x, RX.y, 1.2), to: { zoom: 1.35 }, label: "raio-x — moeda × arruela, do mesmo tamanho" }],
      under: (t) => {
        const kA = ease(lin(t, tCmp, tCmp + 0.3));
        const med = ease(lin(t, tTam - 0.1, tTam + 0.35));
        return moeda(RX.x - 200, RX.y, 150, 0, 6 * Math.sin(t * 2)) + (kA > 0 ? arruela(RX.x + 200, RX.y - 300 * (1 - kA), 150, 0, -4 * Math.sin(t * 2)) : "") +
          (med > 0 ? [-200, 200].map((dx) => `<g opacity="${med.toFixed(2)}"><path d="M${RX.x + dx - 150} ${RX.y + 210} H${RX.x + dx + 150}" stroke="#ffd84a" stroke-width="8"/><path d="M${RX.x + dx - 150} ${RX.y + 190} v40 M${RX.x + dx + 150} ${RX.y + 190} v40" stroke="#ffd84a" stroke-width="8"/><text x="${RX.x + dx}" y="${RX.y + 290}" font-family="Arial Black,Arial" font-size="52" fill="#ffd84a" text-anchor="middle">Ø 2,5 cm</text></g>`).join("") + `<text x="${RX.x}" y="${RX.y + 30}" font-family="Arial Black,Arial" font-size="110" fill="#fff" text-anchor="middle" opacity="${med.toFixed(2)}">=</text>` : "");
      },
      shake: (t) => junta(chicote(t, tCmp, b, 1, true, true), soco(t, tCmp + 0.3, 0.06, 6)),
    });
    cue([{ at: a, type: "noiteRua", dur: tCmp - a, gain: 0.3 }, { at: w("N09", 8), type: "tlim", gain: 0.5 }, { at: tCmp, type: "m_swish", gain: 0.45 }, { at: tCmp + 0.3, type: "metal", gain: 0.6 }, { at: tTam, type: "regua", gain: 0.5 }, { at: b - 0.1, type: "whoosh", gain: 0.4 }]);
    music(a, b, "furtivo");
  }

  // ================================================================== 10 · ímã + bobina (Teo instala → raio-x do checklist → a arruela volta na testa)
  {
    const a = cur;
    seq(0.05, "N10", 0.2);
    const b = cur;
    const tRX = w("N10", 11) - 0.1, tMede = w("N10", 11), tTam = w("N10", 15), tPeso = w("N10", 17), tMetal = w("N10", 20), tArr = w("N10", 21), tRua = w("N10", 21) + 0.45, tTesta = w("N10", 24);
    teoInstala("m10a", a, tRX, "ÍMÃ + BOBINA", MQ.fendaMoeda, w("N10", 8));
    const u = (t: number) => {
      if (t < tMede) return 0;
      if (t < tTam) return 0.25 * 0.8 * ease(lin(t, tMede, tTam));
      if (t < tPeso) return 0.8 * lerp(0.25, 0.5, lin(t, tTam, tPeso));
      if (t < tMetal) return 0.8 * lerp(0.5, 0.72, lin(t, tPeso, tMetal));
      if (t < tArr) return 0.8 * lerp(0.72, 1, lin(t, tMetal, tArr));
      return lerp(0.8, 1, lin(t, tArr, tRua));
    };
    scene({
      id: "m10", title: "Ímã e bobina", desc: "Raio-x do validador: a arruela passa pelo ímã, pela bobina e pela balança. TAMANHO ✓ PESO ✓ METAL ✗.",
      set: raiox, start: tRX, end: tRua,
      actors: [], acting: [],
      shots: [{ at: tRX, kind: "detalhe", pose: D(RX.x - 20, RX.y, 0.86), to: { zoom: 0.98, y: RX.y + 60 }, label: "raio-x — a máquina mede tamanho, peso e metal" }],
      under: (t) => validadorMoeda(RX.x, RX.y, u(t), true, t),
      screen: (t) => carimbo(false, t - tArr, 800, 640, 0.75),
      shake: (t) => junta(chicote(t, tRX, tRua, -1, true, true), soco(t, tArr, 0.1, 14)),
    });
    // rua: a arruela sai do troco feito bala e quica na testa do ladrão (PLINC)
    const [tx, ty] = P(MQ.troco);
    scene({
      id: "m10b", title: "Direto pro troco… e na testa", desc: "Close no troco: a arruela sai disparada.",
      set: noite, start: tRua, end: tTesta - 0.3,
      actors: [], acting: [],
      shots: [{ at: tRua, kind: "detalhe", pose: D(tx, ty - 20, 3.2), label: "detalhe — a arruela sai disparada do troco" }],
      under: (t) => M({ t, acesa: true, display: "DEVOLVIDO", displayCor: "#ffd84a" }),
      over: (t) => { const k = lin(t, tRua + 0.25, tTesta - 0.35); return arruela(tx - 400 * k * k, ty - 4 - 80 * Math.sin(k * Math.PI), 16, 0.65, k * 900); },
      shake: (t) => tremor(t, tRua + 0.25, tRua + 0.45, 4),
    });
    scene({
      id: "m10c", title: "PLINC na testa", desc: "A arruela acerta a testa do ladrão e quica longe.",
      set: noite, start: tTesta - 0.3, end: b,
      actors: [{ id: "ladrao", x: LX + 40, face: "right" }],
      acting: [...ex("ladrao", tTesta - 0.3, "convencido", 0), ...ex("ladrao", tTesta - 0.05, "choque", 0.05), gest("ladrao", tTesta - 0.05, "telStartle", 1.4)],
      shots: [{ at: tTesta - 0.3, kind: "close", on: ["ladrao"], push: 1.05, label: "close — PLINC: a arruela quica na testa dele" }],
      actors_fx: { ladrao: { overlay: (t) => { const k = lin(t, tTesta - 0.3, tTesta - 0.05); const v = lin(t, tTesta - 0.05, tTesta + 0.6); return k < 1 ? arruela(lerp(700, 60, k), lerp(-560, -600, k), 22, 0.6, k * 700) : arruela(60 + 500 * v, -600 - 300 * Math.sin(v * Math.PI), 22, 0.6, v * 900); } } },
      screen: (t) => onoma("PLINC!", pr(t, tTesta - 0.05, tTesta + 0.8), 640, 420, "#ffe27a", 110, 8),
      shake: (t) => junta(chicote(t, tTesta - 0.3, b, -1, true, false), soco(t, tTesta - 0.05, 0.16, 24)),
    });
    cue([
      { at: tRX, type: "m_swish", gain: 0.45 }, { at: tRX, type: "raiox", dur: tRua - tRX, gain: 0.3 }, { at: tMede, type: "rola", dur: tArr - tMede, gain: 0.5 },
      { at: tTam, type: "bip", gain: 0.5 }, { at: tPeso, type: "bip", gain: 0.5 }, { at: tMetal, type: "m_errou", gain: 0.6 }, { at: tArr + 0.2, type: "clack", gain: 0.5 },
      { at: tRua, type: "noiteRua", dur: b - tRua, gain: 0.3 }, { at: tRua + 0.25, type: "m_thwip", gain: 0.6 }, { at: tTesta - 0.05, type: "metal", gain: 0.9 }, { at: tTesta + 0.4, type: "m_bruh", gain: 0.7 },
    ]);
    music(a, b, "invento");
  }

  // ================================================================== 11 · nota de brinquedo
  {
    const a = cur;
    seq(0.1, "N11", 0.1);
    const b = cur;
    const tNota = w("N11", 3);
    const [nx, ny] = P(MQ.fendaNota);
    scene({
      id: "m11", title: "A nota de brinquedo", desc: "O ladrão, convencido, mostra uma nota de brinquedo (BANCO DO BRINQUEDO) e enfia na fenda.",
      set: noite, start: a, end: tNota,
      actors: [{ id: "ladrao", x: LX + 40, face: "right" }],
      acting: [...ex("ladrao", a, "convencido", 0), gest("ladrao", a, "telShow", 30, { fadeIn: 0.08 })],
      shots: [{ at: a, kind: "close", on: ["ladrao"], offsetX: 90, push: 1.05, label: "close — a nota de brinquedo" }],
      actors_fx: { ladrao: { overlay: (t) => notaBrinquedo(130, -640, 0.5, -8 + 4 * Math.sin(t * 3)) } },
    });
    scene({
      id: "m11b", title: "Na fenda da nota", desc: "Close: a nota de brinquedo entra na fenda.",
      set: noite, start: tNota, end: b,
      actors: [], acting: [],
      shots: [{ at: tNota, kind: "detalhe", pose: D(nx, ny - 30, 2.6), to: { zoom: 3.1, y: ny }, label: "detalhe — a nota entra na fenda" }],
      under: (t) => M({ t, acesa: true, luzNota: 0.5 + 0.5 * Math.sin(t * 7) }),
      over: (t) => `<g transform="translate(${nx} ${ny - 120 + 110 * ease(lin(t, tNota + 0.1, b))})"><g clip-path="none">${notaBrinquedo(0, -60, 0.5, 90)}</g></g>`,
      shake: (t) => chicote(t, tNota, b, 1, false, true),
    });
    cue([{ at: a, type: "noiteRua", dur: b - a, gain: 0.3 }, { at: tNota + 0.2, type: "nota", gain: 0.6 }, { at: b - 0.12, type: "whoosh", gain: 0.45 }]);
    music(a, b, "furtivo");
  }

  // ================================================================== 12 · validador de nota (a luz na rua → raio-x curto → cospe na cara)
  {
    const a = cur;
    seq(0.05, "N12", 0.25);
    const b = cur;
    const tRX = w("N12", 6) - 0.1, tEsc = w("N12", 10), tFalsa = w("N12", 12), tRua = w("N12", 13) - 0.08, tCara = w("N12", 16) - 0.1;
    const [nx, ny] = P(MQ.fendaNota);
    // rua: a nota meio dentro da fenda e a luz da máquina varrendo
    scene({
      id: "m12a", title: "A máquina ilumina a nota", desc: "Close na fenda: a luz da máquina varre a nota de brinquedo.",
      set: noite, start: a, end: tRX,
      actors: [], acting: [],
      shots: [{ at: a, kind: "detalhe", pose: D(nx, ny - 40, 2.6), to: { zoom: 3.0 }, label: "detalhe — a luz varre a nota na fenda" }],
      under: (t) => M({ t, acesa: true, luzNota: 1 }),
      over: (t) => { const sy = ny - 130 + 60 * Math.sin((t - a) * 6); return `<g>${notaBrinquedo(nx, ny - 70, 0.5, 90)}</g><rect x="${nx - 90}" y="${sy.toFixed(1)}" width="180" height="14" fill="#7ad8ff" opacity="0.75"/><rect x="${nx - 90}" y="${(sy - 30).toFixed(1)}" width="180" height="74" fill="#7ad8ff" opacity="0.18"/>`; },
      shake: (t) => chicote(t, a, tRX, -1, false, true),
    });
    scene({
      id: "m12", title: "Tinta escondida", desc: "Raio-x curto: na nota de verdade a tinta magnética acende; na de brinquedo, nada. FALSA.",
      set: raiox, start: tRX, end: tRua,
      actors: [], acting: [],
      shots: [{ at: tRX, kind: "detalhe", pose: D(RX.x, RX.y - 520, 1.6), to: { zoom: 1.8 }, label: "raio-x — a nota de verdade tem tinta escondida; a de brinquedo, não" }],
      under: (t) => validadorNota(RX.x, RX.y, 1, 0, false, t) +
        `<g opacity="${ease(lin(t, tRX, tRX + 0.3)).toFixed(2)}">${notaReal(RX.x - 200, RX.y - 560, 0.9, 0, 0.6 + 0.4 * Math.sin(t * 10))}<text x="${RX.x - 200}" y="${RX.y - 440}" font-family="Arial Black,Arial" font-size="34" fill="#5af08a" text-anchor="middle">DE VERDADE</text>${notaBrinquedo(RX.x + 200, RX.y - 560, 0.9)}<text x="${RX.x + 200}" y="${RX.y - 440}" font-family="Arial Black,Arial" font-size="34" fill="#ff4a5a" text-anchor="middle">BRINQUEDO</text></g>`,
      screen: (t) => carimbo(false, t - tFalsa, 820, 1200, 0.8),
      shake: (t) => junta(chicote(t, tRX, tRua, -1), soco(t, tFalsa, 0.1, 14)),
    });
    // rua: a fenda cospe a nota
    scene({
      id: "m12c", title: "Cospe de volta", desc: "Close na fenda: os roletes giram ao contrário e a nota sai disparada.",
      set: noite, start: tRua, end: tCara,
      actors: [], acting: [],
      shots: [{ at: tRua, kind: "detalhe", pose: D(nx - 120, ny - 60, 2.2), to: { zoom: 1.9, x: nx - 260 }, label: "detalhe — a fenda cospe a nota" }],
      under: (t) => M({ t, acesa: true, display: "FALSA!", displayCor: "#ff5a5a" }),
      over: (t) => { const k = ease(lin(t, tRua + 0.1, tCara)); return notaBrinquedo(nx - 600 * k, ny - 70 - 120 * Math.sin(k * Math.PI), 0.5, 90 - 120 * k); },
      shake: (t) => junta(chicote(t, tRua, tCara, -1, true, false), tremor(t, tRua, tRua + 0.3, 5)),
    });
    scene({
      id: "m12b", title: "Na cara dele", desc: "A nota gruda na cara do ladrão. Plateia ri.",
      set: noite, start: tCara, end: b,
      actors: [{ id: "ladrao", x: LX + 40, face: "right" }],
      acting: [...ex("ladrao", tCara, "choque", 0), gest("ladrao", tCara + 0.1, "telStartle", 1.5)],
      shots: [{ at: tCara, kind: "close", on: ["ladrao"], push: 1.05, label: "close — PLAFT: a nota gruda na cara do ladrão" }],
      actors_fx: { ladrao: { overlay: (t) => { const k = ease(lin(t, tCara, tCara + 0.2)); return notaBrinquedo(lerp(700, 40, k), lerp(-640, -500, k), 0.6, lerp(40, -8, k) + (k >= 1 ? 3 * Math.sin(t * 12) : 0)); } } },
      screen: (t) => onoma("PLAFT!", pr(t, tCara + 0.2, tCara + 1.0), 700, 380, "#ff6a8a", 110, -8),
      shake: (t) => junta(chicote(t, tCara, b, -1, true, false), soco(t, tCara + 0.2, 0.18, 26)),
    });
    cue([
      { at: a, type: "noiteRua", dur: tRX - a, gain: 0.3 }, { at: a + 0.1, type: "scanner", dur: tRX - a, gain: 0.5 }, { at: tRX, type: "m_swish", gain: 0.45 }, { at: tRX, type: "raiox", dur: tRua - tRX, gain: 0.3 },
      { at: tFalsa, type: "m_errou", gain: 0.7 }, { at: tRua, type: "roletes", dur: tCara - tRua, gain: 0.7 }, { at: tRua + 0.1, type: "m_thwip", gain: 0.5 },
      { at: tCara + 0.2, type: "plaft", gain: 0.9 }, { at: tCara + 0.35, type: "m_risos", gain: 0.55 },
    ]);
    music(a, b, "invento");
  }

  // ================================================================== 13 · desiste, paga… preso na mola… e quase soca a máquina
  {
    const a = cur;
    seq(0.3, "N13", 0.2);
    const tFimFala = cur;
    cur = r3(cur + 1.6);
    const b = cur;
    const tPaga = w("N13", 3) - 0.05, tPreso = w("N13", 8) - 0.05, tMola = w("N13", 13);
    const [mx, my] = P(MQ.fendaMoeda);
    const SLOT = 5;
    const [sx, sy] = slotPos(SLOT);
    scene({
      id: "m13", title: "Ele desiste e paga", desc: "De manhã, o ladrão (derrotado) paga com dinheiro de verdade: a moeda entra brilhando.",
      set: dia, start: a, end: tPreso,
      actors: [{ id: "ladrao", x: LX + 40, face: "right" }],
      acting: [...ex("ladrao", a, "tristeza", 0), gest("ladrao", a, "telSad", 1.6), ...ex("ladrao", tPaga, "semGraca"), gest("ladrao", tPaga + 0.3, "telPress", 1.2)],
      shots: [
        { at: a, kind: "detalhe", pose: D(MAQ.x - 160, MAQ.base - 560, 1.0), to: { zoom: 1.12 }, label: "geral — de manhã, o ladrão desiste" },
        { at: tPaga, kind: "detalhe", pose: D(mx, my - 40, 2.8), to: { zoom: 3.3, y: my - 10 }, label: "detalhe — paga com dinheiro de verdade" },
      ],
      under: (t) => M({ t, display: t > tPaga + 0.9 ? "OK! B2" : "R$ 5,00", luzMoeda: t > tPaga ? 1 : 0 }),
      over: (t) => (t > tPaga && t < tPaga + 0.9 ? moeda(mx, my - 90 + 80 * ease(lin(t, tPaga + 0.1, tPaga + 0.7)), 28, lin(t, tPaga + 0.3, tPaga + 0.6) * 0.9) : ""),
      screen: (t) => flash(0.6 * (1 - ramp(t, a, a + 0.3))),
    });
    scene({
      id: "m13b", title: "Preso na mola", desc: "Close na janela: a mola gira... e o salgadinho fica preso na ponta.",
      set: dia, start: tPreso, end: tFimFala,
      actors: [], acting: [],
      shots: [{ at: tPreso, kind: "detalhe", pose: D(MAQ.x + sx, MAQ.base + sy - 30, 2.4), to: { zoom: 2.9, y: MAQ.base + sy }, label: "detalhe — o salgadinho fica preso na mola" }],
      under: (t) => M({ t, display: "OK! B2", gira: { slot: SLOT, ang: 300 * ease(lin(t, tPreso + 0.1, tMola - 0.4)) }, preso: { slot: SLOT, u: ease(lin(t, tPreso + 0.3, tMola - 0.3)) } }),
      screen: (t) => onoma("NÃÃÃO!", pr(t, tMola + 0.1, tMola + 1.1), 540, 1100, "#ff4a5a", 110, 6),
      shake: (t) => soco(t, tMola, 0.08, 10),
    });
    // a piada de volta: ele ergue o punho pra socar a máquina… olha a sirene… e abaixa devagar
    const tOlha = tFimFala + 0.55, tAbaixa = tFimFala + 1.0;
    scene({
      id: "m13c", title: "Quase soca", desc: "O ladrão ergue o punho para socar a máquina, olha para a sirene (que pisca) e abaixa o braço devagarinho.",
      set: dia, start: tFimFala, end: b,
      actors: [{ id: "ladrao", x: LX + 40, face: "right" }],
      acting: [
        ...ex("ladrao", tFimFala, "careta", 0), gest("ladrao", tFimFala, "telPull", r3(tAbaixa - tFimFala), { fadeIn: 0.05 }),
        look("ladrao", tOlha, [MAQ.x, MAQ.base - 1040]), ...ex("ladrao", tOlha + 0.05, "medo", 0.1), ...ex("ladrao", tAbaixa, "semGraca", 0.2), gest("ladrao", tAbaixa, "telSad", 1.0),
      ],
      shots: [{ at: tFimFala, kind: "detalhe", pose: D(MAQ.x - 180, MAQ.base - 620, 1.0), to: { zoom: 1.08 }, label: "geral — quase soca a máquina… olha a sirene… abaixa o punho" }],
      under: (t) => M({ t, display: "OK! B2", preso: { slot: SLOT, u: 1 }, alarme: t > tOlha && t < tOlha + 0.3 ? 0.6 : 0 }),
      screen: (t) => onoma("…", pr(t, tAbaixa, tAbaixa + 0.7), 380, 520, "#fff", 120, 0),
      shake: (t) => soco(t, tOlha, 0.05, 4),
    });
    cue([
      { at: a, type: "ruaDia", dur: b - a, gain: 0.3 }, { at: a + 0.2, type: "m_trombone", gain: 0.5 }, { at: tPaga + 0.15, type: "moedaTubo", dur: 0.6, gain: 0.5 }, { at: tPaga + 0.8, type: "bip", gain: 0.6 },
      { at: tPreso + 0.1, type: "motorMola", dur: tMola - tPreso - 0.4, gain: 0.6 }, { at: tMola - 0.3, type: "plastico", gain: 0.5 }, { at: tMola + 0.1, type: "m_vine", gain: 0.7 },
      { at: tOlha, type: "bip", gain: 0.6 }, { at: tAbaixa, type: "m_scratch", gain: 0.4 },
    ]);
    music(a, b, "triste");
  }

  // ================================================================== 14 · o feixe de luz (Teo convencido → raio-x curto → cai de verdade)
  {
    const a = cur;
    seq(0.05, "N14", 0.2);
    const b = cur;
    const tFeixe = w("N14", 5) - 0.05, tNao = w("N14", 16), tRua = w("N14", 17) + 0.35, tGira = w("N14", 18), tCaiu = e("N14") - 0.15;
    scene({
      id: "m14", title: "Você já pensou nisso", desc: "O Teo aparece, todo convencido, apontando para a máquina.",
      set: dia, start: a, end: tFeixe,
      actors: [{ id: "tel", x: TX - 60, face: "left" }],
      acting: [...ex("tel", a, "convencido", 0), gest("tel", a + 0.1, "telPointSlow", 30, { fadeIn: 0.1 })],
      shots: [{ at: a, kind: "close", on: ["tel"], offsetX: -60, push: 1.05, label: "close — 'mas você já pensou nisso'" }],
      under: (t) => M({ t, display: "AGUARDE", preso: { slot: 5, u: 1 } }),
      shake: (t) => chicote(t, a, tFeixe, 1, false, true),
    });
    scene({
      id: "m14b", title: "O feixe de luz", desc: "Raio-x do fundo: o feixe de luz não foi cortado — NÃO CAIU?",
      set: raiox, start: tFeixe, end: tRua,
      actors: [], acting: [],
      shots: [{ at: tFeixe, kind: "detalhe", pose: D(RX.x - 60, RX.y + 120, 0.95), to: { zoom: 1.1, y: RX.y + 60 }, label: "raio-x — o feixe de luz lá embaixo: não caiu?" }],
      under: (t) => feixeLuz(RX.x, RX.y, { ang: 0, preso: 1, queda: 0, t }) +
        (t > tNao - 0.1 ? `<text x="${RX.x}" y="${RX.y + 300}" font-family="Arial Black,Arial" font-size="72" fill="#ff4a5a" text-anchor="middle">NÃO CAIU?</text>` : ""),
      screen: (t) => rotulo("FEIXE DE LUZ", lin(t, tFeixe + 0.05, tFeixe + 0.4)),
      shake: (t) => chicote(t, tFeixe, tRua, 1, true, true),
    });
    const SLOT = 5;
    const [sx, sy] = slotPos(SLOT);
    scene({
      id: "m14c", title: "A mola gira de novo", desc: "Close na janela: a mola gira de novo e o pacote finalmente cai.",
      set: dia, start: tRua, end: b,
      actors: [], acting: [],
      shots: [{ at: tRua, kind: "detalhe", pose: D(MAQ.x + sx, MAQ.base + sy + 60, 2.0), to: { zoom: 1.7, y: MAQ.base + sy + 200 }, label: "detalhe — a mola gira de novo e o pacote cai" }],
      under: (t) => M({ t, display: t > tCaiu ? "BOM APETITE" : "AGUARDE", gira: { slot: SLOT, ang: 300 + 360 * ease(lin(t, tGira, tCaiu - 0.1)) }, ...(t < tCaiu - 0.1 ? { preso: { slot: SLOT, u: 1 } } : { cai: { slot: SLOT, u: lin(t, tCaiu - 0.1, tCaiu + 0.35) } }) }),
      screen: (t) => carimbo(true, t - tCaiu, 800, 640, 0.85),
      shake: (t) => junta(chicote(t, tRua, b, 1, true, true), soco(t, tCaiu + 0.2, 0.12, 14)),
    });
    cue([
      { at: a, type: "ruaDia", dur: tFeixe - a, gain: 0.3 }, { at: tFeixe, type: "m_swish", gain: 0.45 }, { at: tFeixe, type: "raiox", dur: tRua - tFeixe, gain: 0.3 }, { at: tFeixe + 0.1, type: "feixe", dur: tRua - tFeixe, gain: 0.35 },
      { at: tNao, type: "bip", gain: 0.5 }, { at: tRua, type: "ruaDia", dur: b - tRua, gain: 0.3 }, { at: tGira, type: "motorMola", dur: tCaiu - tGira, gain: 0.6 }, { at: tCaiu + 0.2, type: "pacote", gain: 0.8 }, { at: tCaiu + 0.2, type: "m_tada", gain: 0.6 },
    ]);
    music(a, b, "invento");
  }

  // ================================================================== 15 · parabéns… e a REVIRAVOLTA: a máquina foge de novo, com calçada e tudo
  {
    const a = cur;
    seq(0.05, "N15", 0.3);
    const tTwist = w("N15", 9) - 0.12;
    const tCartela = w("N15", 11) - 0.1;
    cur = r3(Math.max(cur, tCartela + 2.4));
    const b = cur;
    scene({
      id: "m15", title: "Parabéns: máquina à prova de ladrão", desc: "De dia: o Teo, orgulhoso, ao lado da máquina parafusada; o ladrão comendo o salgadinho que pagou.",
      set: dia, start: a, end: tTwist,
      actors: [{ id: "ladrao", x: LX - 20, face: "right" }, { id: "tel", x: TX, face: "left" }],
      acting: [
        ...ex("tel", a, "alegria", 0), gest("tel", a + 0.2, "telJoy", 1.8), look("tel", a + 2, [MAQ.x, MAQ.base - 600]),
        ...ex("ladrao", a, "alegria", 0), gest("ladrao", a, "telShow", 30, { fadeIn: 0.05 }), ...ex("ladrao", tTwist - 0.9, "convencido"), look("ladrao", tTwist - 0.9, [MAQ.x, MAQ.base]),
      ],
      shots: [{ at: a, kind: "detalhe", pose: D(MAQ.x + 170, MAQ.base - 520, 1.25), to: { zoom: 0.92, x: MAQ.x + 260, y: MAQ.base - 600 }, label: "geral — Teo orgulhoso, o ladrão comendo: máquina à prova de ladrão" }],
      under: (t) => M({ t, parafusos: 2, display: "OBRIGADO :)", falta: [5] }),
      actors_fx: { ladrao: { overlay: (t) => salgadinho(120, -640, 1.1, -12 + 4 * Math.sin(t * 5), "#f2c230") } },
      screen: (t) => onoma("PARABÉNS!", pr(t, a + 0.15, a + 1.9), 540, 400, "#5af08a", 110, -5),
      shake: (t) => junta(chicote(t, a, tTwist, 1, true, false), soco(t, a + 0.15, 0.06, 6)),
    });
    // a reviravolta: a máquina levanta COM o pedaço de calçada parafusado, brotam as pernas e ela foge (pra esquerda)
    const tUp = tTwist + 0.25, tGo = tTwist + 0.75;
    const x1 = -1600, dur = 2.6;
    scene({
      id: "m15b", title: "Reviravolta: levou com calçada e tudo", desc: "A máquina parafusada se levanta arrancando o pedaço de calçada, brotam as pernas e ela foge de novo. O Teo fica de queixo caído; sobra um buraco no chão.",
      set: dia, start: tTwist, end: b,
      actors: [{ id: "ladrao", x: MAQ.x, face: "left" }, { id: "tel", x: TX, face: "left" }],
      acting: [
        gest("ladrao", tTwist, "telCarry", 30, { fadeIn: 0.01 }), walk("ladrao", tGo, x1, dur, "telRun"),
        ...ex("tel", tTwist, "convencido", 0), look("tel", tTwist, [MAQ.x, MAQ.base - 600]), ...ex("tel", tUp + 0.05, "choque", 0.06), gest("tel", tUp, "telStartle", 2.5),
      ],
      shots: [
        { at: tTwist, kind: "detalhe", pose: D(MAQ.x + 220, MAQ.base - 380, 0.9), label: "geral — a máquina levanta com a calçada e tudo, foge, e a pergunta entra" },
      ],
      under: (t) => (t > tUp ? `<g><rect x="${MAQ.x - 330}" y="${FLOOR - 6}" width="660" height="90" fill="#3a2e26"/><rect x="${MAQ.x - 330}" y="${FLOOR - 6}" width="660" height="18" fill="#241c16"/></g>` + poeira(MAQ.x, FLOOR, lin(t, tUp, tUp + 0.6), 6) : ""),
      actors_fx: { ladrao: { overlay: maqPernas({ tUp, tGo, flip: true, laje: true, parafusos: 2, falta: [5], display: "TCHAU :)", displayCor: "#5af08a" }) } },
      screen: (t) => onoma("?!", pr(t, tUp, tUp + 0.7), 900, 480, "#ffd84a", 130, 8) + onoma("VRUUUM!", pr(t, tGo + 0.1, tGo + 1.1), 500, 560, "#ff8a3a", 104, -6) + cartelaFinal(t, ramp(t, tCartela, tCartela + 0.35), 0.55),
      shake: (t) => junta(soco(t, tUp, 0.14, 20), tremor(t, tUp, tUp + 0.5, 8), soco(t, tCartela, 0.05, 6)),
    });
    cue([
      { at: a, type: "ruaDia", dur: b - a, gain: 0.3 }, { at: a + 0.15, type: "vitoria", gain: 0.7 }, { at: a + 1.0, type: "crocante", dur: 1.2, gain: 0.4 },
      { at: tTwist, type: "m_scratch", gain: 0.6 }, { at: tUp, type: "impacto", gain: 0.7 }, { at: tUp + 0.02, type: "m_boing2", gain: 0.6 }, { at: tGo - 0.05, type: "vrum", dur: 1.5, gain: 0.7 },
      { at: tGo + 0.6, type: "m_buzina", gain: 0.55 }, { at: tCartela, type: "m_vine", gain: 0.75 },
    ]);
    music(a, tTwist, "final");
    music(tTwist, b, "batida");
  }

  ep.duration = r3(cur);
  ep.timings.duration = ep.duration;
  return ep;
}
