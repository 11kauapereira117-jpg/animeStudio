/**
 * TESTE (6 s): o gancho do ímã com o boneco do kit (o dos primeiros episódios: anda de verdade,
 * reage, sem bolinhas nas juntas), em versão adulta e séria; edição no jeito HOWCOME
 * (corte a cada ~1–1,5 s, legenda curta minúscula no meio-baixo, ação no quadro 0).
 *   PROJ=kit_ima npx tsx engine/build_caixa.ts --render
 */
import type { ActionDef, PropDef } from "@anime-studio/core";
import { DEFS, H, W, cam, clamp, ease, flash, lerp, mao } from "../engine/arte_caixa";
import { DEFS_IMA, faiscas, salaDia } from "../engine/arte_ima";
import { atorNoMundo, personagemSerio } from "../engine/ator_kit";
import VOZES from "./ima.vozes.json";

const r3 = (x: number) => +x.toFixed(3);
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const soco = (t: number, t0: number, amp = 30) => (t < t0 || t > t0 + 0.4 ? 0 : amp * Math.exp(-(t - t0) * 12) * Math.sin((t - t0) * 70));
const PISO = 150;

/** Ímã de ferradura chapado (sem gradiente: vai dentro do desenho do boneco), o dorso na origem, polos para a frente (+x). */
const IMA_ART = `<g transform="translate(84 0) rotate(-90) scale(0.28)" stroke="#1f1b22" stroke-width="12" stroke-linejoin="round">
  <path d="M-300 260 V0 A300 300 0 0 1 300 0 V260 H140 V0 A140 140 0 0 0 -140 0 V260 Z" fill="#d8342f"/>
  <path d="M-240 240 V0 A240 240 0 0 1 -60 -232" stroke="#f26a5a" stroke-width="22" fill="none"/>
  <rect x="-300" y="260" width="160" height="110" fill="#c9d0d6"/><rect x="140" y="260" width="160" height="110" fill="#c9d0d6"/></g>`;
const PROPS: PropDef[] = [{ id: "ima", art: IMA_ART, x: 0, y: 0, z: 2 } as PropDef];

const LOOK = {
  name: "Marcos", build: "man", tall: 1.08, skin: "#d7a27c", hair: "slick", hairColor: "#2a2024", stubble: true,
  top: "shirt", topColor: "#6f8aa6", bottom: "pants", bottomColor: "#2e3240", shoes: "dress", shoeColor: "#2a2020",
} as never;

export interface Cue { at: number; type: string; dur?: number; gain?: number }
export function episode() {
  const v = (VOZES as { code: string; text: string; dur: number; words: [number, number][] }[])[0];
  const T0 = 0.05;
  const palavras = v.text.split(/\s+/).map((w, k) => ({ w, start: r3(T0 + v.words[k][0]), end: r3(T0 + v.words[k][1]) }));
  const wt = (i: number) => palavras[i].start;
  const tBate = 1.45, tGruda = wt(10), tMas = wt(11), tNao = wt(14), fim = r3(T0 + v.dur + 0.3);
  const PX = -500; // pés quando os polos encostam no painel (x ≈ -120)
  const act = (o: Record<string, unknown>) => ({ actor: "m", ...o }) as unknown as ActionDef;
  const script: ActionDef[] = [
    act({ at: 0, action: "grab", prop: "ima", anchor: "hand", also: ["handB"], fit: [{ point: [0, 0], anchor: "hand" }, { point: [1, 0], angle: 0, fixed: true }] }),
    act({ at: 0, action: "play", clip: "telHoldFront", duration: 60, layer: 1, fadeIn: 0.01 }),
    act({ at: 0, action: "walkTo", x: PX, duration: tBate, clip: "telWalk" }),
    act({ at: 0, action: "pose", control: "emotion", value: "neutral", duration: 0.2 }),
    act({ at: tBate, action: "pose", control: "emotion", value: "surprised", duration: 0.1 }),
    act({ at: tBate + 0.7, action: "play", clip: "telTug", duration: tMas - tBate - 0.7, layer: 2, fadeIn: 0.12, fadeOut: 0.2 }),
    act({ at: tBate + 0.7, action: "pose", control: "emotion", value: "determined", duration: 0.2 }),
    act({ at: tNao, action: "pose", control: "emotion", value: "annoyed", duration: 0.25 }),
  ];
  const homem = atorNoMundo("m", personagemSerio(LOOK), script, { wx: -1500, wy: PISO, alt: 1500, face: "right", props: PROPS });
  const planos: { a: number; b: number; nome: string; draw: (t: number) => string }[] = [];
  const plano = (a: number, b: number, nome: string, draw: (t: number) => string) => planos.push({ a: r3(a), b: r3(b), nome, draw });
  const mundo = (t: number, o = {}) => salaDia(t, o) + homem.svg(t);

  plano(0, tBate, "ele chega carregando o ímã", (t) => { const m = mao(t, 5); return cam(mundo(t), lerp(-1250, -700, ease(t / tBate)) + m.x, -700 + m.y, 0.8, m.r); });
  plano(tBate, tBate + 0.7, "close no contato: CLANG", (t) => cam(mundo(t) + faiscas(45, -840, (t - tBate) / 0.35, 6), -150 + soco(t, tBate, 22), -800, 1.7) + flash(0.35 * (1 - lin(t, tBate, tBate + 0.12))));
  plano(tBate + 0.7, tMas, "ele puxa, o ímã não sai", (t) => { const m = mao(t, 6); return cam(mundo(t), -560 + m.x, -760 + m.y, 1.05, m.r); });
  plano(tMas, tNao, "close na boca de saque: vazia", (t) => cam(salaDia(t, { tela: "SAQUE?", telaCor: "#ffd24a" }) + homem.svg(t), 60, lerp(-700, -680, lin(t, tMas, tNao)), 2.0));
  plano(tNao, fim, "reação: desconfiado", (t) => cam(mundo(t), PX + 60, -1180, 1.9));

  const sfx: Cue[] = [{ at: 0, type: "ambDia", dur: fim, gain: 0.45 }, { at: tBate, type: "clang", gain: 1 }, { at: tBate, type: "sub", gain: 0.6 }, { at: tBate + 0.75, type: "esforco", dur: tMas - tBate - 0.75, gain: 0.5 }, { at: tMas + 0.1, type: "bipRuim", gain: 0.35 }];
  return { title: "teste kit ímã", duration: fim, planos, palavras, semLegenda: [] as [number, number][], sfx, voices: [{ code: "N01", start: T0, dur: v.dur }], music: [{ from: 0, to: fim, mood: "curioso" }] };
}

/** Legenda HOWCOME: 1–2 palavras, minúsculas, brancas com contorno, ~65% da altura. */
function blocos(ps: { w: string; start: number; end: number }[]) {
  const out: { w: string; start: number; end: number }[] = [];
  for (let i = 0; i < ps.length; ) {
    const a = ps[i], b = ps[i + 1];
    const par = b && !/[.,!?]$/.test(a.w) && (a.w + b.w).length <= 10;
    out.push({ w: par ? `${a.w} ${b.w}` : a.w, start: a.start, end: (par ? b : a).end });
    i += par ? 2 : 1;
  }
  return out;
}
let FR: ReturnType<typeof blocos> | null = null;
function leg(w: string, k: number): string {
  const tx = w.toLowerCase().replace(/[.,!?:;…"]+$/g, ""), pop = 1 + 0.08 * (1 - clamp(k * 3));
  const a = `x="0" y="0" font-family="Inter" font-weight="800" font-size="72" text-anchor="middle"`;
  return `<g transform="translate(540 1250) scale(${pop.toFixed(3)})"><text ${a} fill="#000" stroke="#000" stroke-width="16" stroke-linejoin="round">${tx}</text><text ${a} fill="#fff">${tx}</text></g>`;
}
export function quadro(ep: ReturnType<typeof episode>, t: number): string {
  FR ??= blocos(ep.palavras);
  const p = ep.planos.find((q) => t >= q.a && t < q.b) ?? ep.planos[ep.planos.length - 1];
  const fr = FR.find((q) => t >= q.start && t < q.end + 0.1);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}${DEFS_IMA}<rect width="${W}" height="${H}" fill="#e9e4da"/>${p.draw(t)}${fr ? leg(fr.w, (t - fr.start) / 0.12) : ""}</svg>`;
}
