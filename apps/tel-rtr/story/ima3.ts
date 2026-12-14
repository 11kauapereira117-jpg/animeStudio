/**
 * "Se você grudar um ímã gigante no caixa eletrônico" — v3 (padrão oficial: roteiros/PADRAO_CANAL.md):
 * o boneco do kit em versão adulta (engine/ator_kit.ts) em todas as cenas com gente; edição/legenda no jeito HOWCOME.
 * gancho com ação no quadro 0, um corte a cada ~1,5–3 s, mecanismos animados, zoom só onde há algo pequeno a mostrar,
 * legendas de 2–3 palavras embaixo (somem quando o texto grande já diz a mesma coisa).
 * Escala: caixa = 1500 un. de altura (~1,6 m); pessoa = 1000 un. × S (S = 1,5 → ~1,75 m), pés no chão (y = PISO).
 */
import { C, DEFS, H, W, cam, clamp, ease, flash, lerp, mao, nota, osciloscopio, preto, selo } from "../engine/arte_caixa";
import { DEFS_IMA, balcao, cartao, cofreCorte, faiscas, ferroVelho, ima, salaDia, textoGrande } from "../engine/arte_ima";
import type { ActionDef, PropDef } from "@anime-studio/core";
import { atorNoMundo, personagemSerio } from "../engine/ator_kit";
import VOZES from "./ima.vozes.json";

interface Voz { code: string; text: string; dur: number; words?: [number, number][] }
export interface Cue { at: number; type: string; dur?: number; gain?: number }
export interface Plano { a: number; b: number; nome: string; draw: (t: number) => string; capY?: number }
const r3 = (x: number) => +x.toFixed(3);
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
/** Tranco curto de câmera na batida t0 (só em impacto real). */
const soco = (t: number, t0: number, amp = 30) => (t < t0 || t > t0 + 0.4 ? 0 : amp * Math.exp(-(t - t0) * 12) * Math.sin((t - t0) * 70));
const S = 1.5, PISO = 150;
/** Cartão na mão direita (antebraço com ângulo absoluto a2): desenhado "em pé" na tela. */
const seta = (x: number, y: number, ang: number, k: number, cor = "#ff8a1f", len = 160) => k <= 0 ? "" :
  `<g transform="translate(${x} ${y}) rotate(${ang})" opacity="${clamp(k * 3).toFixed(3)}"><path d="M0 0 H${(len * ease(k)).toFixed(1)} m-44 -34 l44 34 l-44 34" stroke="${cor}" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;

/** Ímã de ferradura chapado (sem gradiente: vai dentro do desenho do boneco), o dorso na origem, polos para a frente (+x). */
const IMA_ART = `<g transform="translate(84 0) rotate(-90) scale(0.28)" stroke="#1f1b22" stroke-width="12" stroke-linejoin="round">
  <path d="M-300 260 V0 A300 300 0 0 1 300 0 V260 H140 V0 A140 140 0 0 0 -140 0 V260 Z" fill="#d8342f"/>
  <path d="M-240 240 V0 A240 240 0 0 1 -60 -232" stroke="#f26a5a" stroke-width="22" fill="none"/>
  <rect x="-300" y="260" width="160" height="110" fill="#c9d0d6"/><rect x="140" y="260" width="160" height="110" fill="#c9d0d6"/></g>`;
const CARTAO_ART = `<g transform="rotate(-70) translate(0 14)" stroke="#1f1b22" stroke-width="3"><rect x="-30" y="-19" width="60" height="38" rx="4" fill="#1f5f8f"/><rect x="-22" y="-8" width="12" height="10" rx="2" fill="#d9b44a" stroke-width="1.5"/></g>`;
const PROPS: PropDef[] = [{ id: "ima", art: IMA_ART, x: -9999, y: 0, z: 2 } as PropDef, { id: "cartao", art: CARTAO_ART, x: -9999, y: 0, z: 2 } as PropDef];
let DOC: ReturnType<typeof personagemSerio> | null = null;
/** O "você" num trecho [a, …): script em tempo local (0 = a), pés em (wx, PISO). */
function voce(a: number, script: Record<string, unknown>[], o: { wx: number; face?: "left" | "right"; props?: PropDef[] } = { wx: 0 }) {
  DOC ??= personagemSerio(LOOK);
  const at = atorNoMundo("m", DOC, script.map((x) => ({ actor: "m", ...x })) as unknown as ActionDef[], { wx: o.wx, wy: PISO, alt: 1500, face: o.face ?? "right", props: o.props ?? PROPS });
  return (t: number) => at.svg(Math.max(0, t - a));
}


const LOOK = {
  name: "Marcos", build: "man", tall: 1.08, skin: "#d7a27c", hair: "slick", hairColor: "#2a2024", stubble: true,
  top: "shirt", topColor: "#6f8aa6", bottom: "pants", bottomColor: "#2e3240", shoes: "dress", shoeColor: "#2a2020",
} as never;

export function episode() {
  const V = new Map((VOZES as Voz[]).map((v) => [v.code, v]));
  const ep = { title: "Se você grudar um ímã gigante no caixa eletrônico", duration: 0, planos: [] as Plano[], palavras: [] as { w: string; start: number; end: number }[], semLegenda: [] as [number, number][], sfx: [] as Cue[], voices: [] as { code: string; start: number; dur: number }[], music: [] as { from: number; to: number; mood: string }[] };
  const L: Record<string, { s: number; e: number; ws: number[] }> = {};
  let cur = 0;
  const seq = (...items: (string | number)[]) => {
    for (const it of items) {
      if (typeof it === "number") { cur = r3(cur + it); continue; }
      const v = V.get(it)!; const words = v.text.split(/\s+/);
      const wt = (k: number): [number, number] => (v.words ? [cur + v.words[k][0], cur + v.words[k][1]] : [cur + (k * v.dur) / words.length, cur + ((k + 1) * v.dur) / words.length]);
      L[it] = { s: cur, e: r3(cur + v.dur), ws: words.map((_, k) => r3(wt(k)[0])) };
      words.forEach((w, k) => ep.palavras.push({ w, start: r3(wt(k)[0]), end: r3(wt(k)[1]) }));
      ep.voices.push({ code: it, start: cur, dur: v.dur }); cur = L[it].e;
    }
  };
  const s = (c: string) => L[c].s, e = (c: string) => L[c].e;
  const w = (c: string, i: number) => L[c].ws[Math.min(i, L[c].ws.length - 1)];
  const cue = (...l: Cue[]) => ep.sfx.push(...l.map((c) => ({ ...c, at: r3(c.at), ...(c.dur !== undefined ? { dur: r3(c.dur) } : {}) })));
  const plano = (a: number, b: number, nome: string, draw: (t: number) => string, capY?: number) => ep.planos.push({ a: r3(a), b: r3(b), nome, draw, capY });
  const music = (from: number, to: number, mood: string) => ep.music.push({ from: r3(from), to: r3(to), mood });
  /** Plano na sala de dia: câmera de c0 a c1 ([x,y,zoom]) com leve câmera na mão. */
  const naSala = (a: number, b: number, nome: string, c0: number[], c1: number[], opt: (t: number) => Parameters<typeof salaDia>[1], mundo: (t: number) => string, tela?: (t: number) => string, tremor?: (t: number) => number) =>
    plano(a, b, nome, (t) => {
      const u = ease(lin(t, a, b)), m = mao(t, 4), tr = tremor ? tremor(t) : 0;
      return cam(salaDia(t, opt(t)) + mundo(t), lerp(c0[0], c1[0], u) + m.x + tr, lerp(c0[1], c1[1], u) + m.y, lerp(c0[2], c1[2], u), m.r) + (tela ? tela(t) : "");
    });
  const fundoLiso = (cor = "#ece6da") => `<rect x="-3000" y="-3000" width="6000" height="6000" fill="${cor}"/>`;

  // ================================================================ 1 · GANCHO (ação no quadro 0, legenda curta)
  seq(0.05, "N01", 0.25);
  {
    const palavras = ep.palavras; const wt = (i: number) => palavras[i].start; const fim = cur;
  const tBate = 1.45, tMas = wt(11), tNao = wt(14);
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
  DOC ??= personagemSerio(LOOK);
  const homem = atorNoMundo("m", DOC, script, { wx: -1500, wy: PISO, alt: 1500, face: "right", props: PROPS });
  const mundo = (t: number, o = {}) => salaDia(t, o) + homem.svg(t);

  plano(0, tBate, "ele chega carregando o ímã", (t) => { const m = mao(t, 5); return cam(mundo(t), lerp(-1250, -700, ease(t / tBate)) + m.x, -700 + m.y, 0.8, m.r); });
  plano(tBate, tBate + 0.7, "close no contato: CLANG", (t) => cam(mundo(t) + faiscas(45, -840, (t - tBate) / 0.35, 6), -150 + soco(t, tBate, 22), -800, 1.7) + flash(0.35 * (1 - lin(t, tBate, tBate + 0.12))));
  plano(tBate + 0.7, tMas, "ele puxa, o ímã não sai", (t) => { const m = mao(t, 6); return cam(mundo(t), -560 + m.x, -760 + m.y, 1.05, m.r); });
  plano(tMas, tNao, "close na boca de saque: vazia", (t) => cam(salaDia(t, { tela: "SAQUE?", telaCor: "#ffd24a" }) + homem.svg(t), 60, lerp(-700, -680, lin(t, tMas, tNao)), 2.0));
  plano(tNao, fim, "reação: desconfiado", (t) => cam(mundo(t), PX + 60, -1180, 1.9));

    cue({ at: 0, type: "ambDia", dur: fim, gain: 0.45 }, { at: 0, type: "whoosh", gain: 0.35 }, { at: tBate, type: "clang", gain: 1 }, { at: tBate, type: "sub", gain: 0.6 }, { at: tBate + 0.75, type: "esforco", dur: tMas - tBate - 0.75, gain: 0.5 }, { at: tMas + 0.1, type: "bipRuim", gain: 0.35 });
    music(0, fim, "curioso");
  }

  // ================================================================ 2 · papel não liga pra ímã
  seq("N02", 0.15);
  {
    const a = s("N02") - 0.05, b = cur, tPapel = w("N02", 7);
    plano(a, b, "mesa: o ímã chega perto da nota e ela não se mexe", (t) => {
      const m = mao(t, 3), u = ease(lin(t, a + 0.2, tPapel)), mx = lerp(700, 170, u);
      const art = fundoLiso("#efe9de") + `<rect x="-3000" y="250" width="6000" height="2000" fill="#d8cdb9"/>` + nota(-150, 380, 560, -4, {}) + ima(mx + 300, 300, 0.6, -90);
      return cam(art, 100 + m.x, 300 + m.y, lerp(1.0, 1.15, lin(t, tPapel, b)), m.r) + selo(false, lin(t, tPapel + 0.2, tPapel + 0.5), 540, 560);
    }, 1580);
    cue({ at: a + 0.2, type: "whoosh", gain: 0.25 }, { at: tPapel + 0.2, type: "bipRuim", gain: 0.35 });
  }

  // ================================================================ 3 · tinta com ferro: a nota pendurada se mexe
  seq("N03", 0.15);
  {
    const a = s("N03") - 0.05, b = cur, tFerro = w("N03", 11), tFio = w("N03", 12), tMexe = w("N03", 19);
    plano(a, tFio - 0.05, "macro — a tinta da nota tem partículas de ferro (zoom no número)", (t) => {
      const m = mao(t, 3), k = ease(lin(t, w("N03", 3), tFerro + 0.2));
      const pts = Array.from({ length: 70 }, (_, i) => `<circle cx="${((Math.sin(i * 12.9) * 0.5 + 0.5) * 520 + 80).toFixed(0)}" cy="${((Math.sin(i * 78.2) * 0.5 + 0.5) * 300 - 150).toFixed(0)}" r="${7 + (i % 4) * 3}" fill="#2f3439" opacity="${(k * (0.4 + 0.6 * ((i % 3) / 2))).toFixed(2)}"/>`).join("");
      return cam(fundoLiso("#e7e2d8") + nota(0, 0, 1400, 0, { sombra: false }) + `<g>${pts}</g>`, lerp(0, 330, ease(lin(t, a, tFerro))) + m.x, m.y, lerp(0.75, 1.7, ease(lin(t, a, tFerro))), m.r);
    }, 1580);
    plano(tFio - 0.05, b, "a nota pendurada num fio inclina quando o ímã chega perto", (t) => {
      const m = mao(t, 3), chega = ease(lin(t, tFio + 0.3, tMexe)), puxa = ease(lin(t, tMexe - 0.4, tMexe + 0.5));
      const ang = 2 * Math.sin(t * 2.4) * (1 - puxa) + 11 * puxa;
      const art = fundoLiso("#efe9de") + `<rect x="-600" y="-1000" width="1200" height="40" fill="#8a7a62"/>` +
        `<g transform="translate(-150 -960) rotate(${(-ang).toFixed(2)})"><path d="M0 0 V720" stroke="#666" stroke-width="5"/>${nota(0, 850, 460, 90, {})}</g>` + ima(lerp(1100, 560, chega), -110, 0.6, 90 + 180);
      return cam(art, lerp(150, 80, puxa) + m.x, lerp(-250, -120, puxa) + m.y, lerp(0.85, 1.25, puxa), m.r) + seta(450, 840, 0, lin(t, tMexe, tMexe + 0.4), "#ff8a1f", 130);
    }, 1600);
    cue({ at: tFerro - 0.1, type: "brilho", gain: 0.3 }, { at: tFio + 0.3, type: "zumbido", dur: b - tFio - 0.3, gain: 0.3 });
  }

  // ================================================================ 4 · lá dentro: gavetas, molas, cofre de aço
  seq("N04", 0.12);
  {
    const a = s("N04") - 0.05, b = cur, tGav = w("N04", 8), tMola = w("N04", 11), tCofre = w("N04", 15);
    // transição: câmera desce até a parte de baixo do caixa e o painel "abre" em corte
    plano(a, tGav - 0.05, "o painel do caixa vira raio-x e mostra o cofre embaixo", (t) => {
      const u = ease(lin(t, a, tGav - 0.3)), x = ease(lin(t, a + 0.6, tGav - 0.1));
      return `<g opacity="${(1 - x).toFixed(3)}">${cam(salaDia(t, {}), 0, lerp(-900, -450, u), lerp(0.75, 1.5, u))}</g><g opacity="${x.toFixed(3)}">${cam(cofreCorte(t, { gav: 0 }), 0, -150, 0.6)}</g>`;
    });
    plano(tGav - 0.05, tMola - 0.05, "as gavetas (cassetes) entram uma a uma no cofre", (t) =>
      cam(cofreCorte(t, { gav: lin(t, tGav - 0.05, tMola - 0.2) }), 0, -150, 0.6), 1640);
    plano(tMola - 0.05, tCofre - 0.05, "zoom na gaveta: a mola empurra a pilha conforme as notas saem", (t) => {
      const z = ease(lin(t, tMola - 0.05, tMola + 0.4));
      return cam(cofreCorte(t, { saque: Math.max(0, (t - tMola - 0.3) * 2.6) }), lerp(0, 0, z), lerp(-150, -150, z), lerp(0.6, 1.0, z));
    }, 1640);
    plano(tCofre - 0.05, b, "zoom para fora: as paredes de aço grosso brilham", (t) => {
      const z = ease(lin(t, tCofre - 0.05, tCofre + 0.4));
      return cam(cofreCorte(t, { saque: 0, aco: lin(t, tCofre, tCofre + 0.3) }), 0, -150, lerp(0.75, 0.55, z));
    }, 1640);
    cue({ at: tGav - 0.3, type: "whoosh", gain: 0.35 }, ...[0, 1, 2].map((i) => ({ at: tGav + i * (tMola - tGav - 0.2) / 3, type: "metal", gain: 0.35 })), { at: tMola + 0.3, type: "mola", gain: 0.45 }, { at: tCofre, type: "metal", gain: 0.6 });
  }

  // ================================================================ 5 · o ímã gruda na porta... e para por aí
  seq("N05", 0.2);
  {
    const a = s("N05") - 0.05, b = cur, tPara = w("N05", 7);
    plano(a, b, "o ímã gruda na parede de aço; o campo fica na chapa e não chega nas notas", (t) => {
      const k = ease(lin(t, a, a + 0.4));
      const linhas = [0, 1, 2, 3].map((i) => `<path d="M${-880} ${-420 + i * 30} C${-760 - i * 10} ${-420 + i * 30} ${-720} ${-300 - i * 70} ${-640} ${-200 - i * 70} V${200 + i * 70} C${-720} ${300 + i * 70} ${-760 - i * 10} ${20 - i * 30} ${-880} ${20 - i * 30}" stroke="#7fd0ff" stroke-width="8" fill="none" stroke-dasharray="22 16" stroke-dashoffset="${(-t * 120).toFixed(0)}" opacity="${(0.9 * k).toFixed(2)}"/>`).join("");
      return cam(cofreCorte(t, { imaK: 1 }) + linhas, -380, -150, lerp(0.75, 0.62, k)) + selo(false, lin(t, tPara, tPara + 0.3), 760, 600);
    }, 1640);
    cue({ at: a, type: "clang", gain: 0.45 }, { at: a, type: "zumbido", dur: b - a, gain: 0.25 }, { at: tPara, type: "bipRuim", gain: 0.4 });
  }

  // ================================================================ 6 · ímã de ferro-velho (escala absurda)
  seq("N06", 0.2);
  {
    const a = s("N06") - 0.05, b = cur, tVelho = w("N06", 6), tCarro = w("N06", 10);
    plano(a, tVelho - 0.05, "você ergue um ímã maior que você", (t) => {
    const v6 = voce(a, [{ at: 0, action: "play", clip: "telCarry", duration: 30, layer: 1, fadeIn: 0.01 }, { at: 0, action: "pose", control: "emotion", value: "determined", duration: 0 }], { wx: -600 });
      const ws = 6 * Math.sin(t * 5);
      const art = salaDia(t, {}) + ima(-600 + ws, PISO - 1815 - 1.8 * 380 + 270, 1.8, ws * 0.3) + v6(t);
      return cam(art, -600, lerp(-1250, -1200, lin(t, a, tVelho)), 0.64);
    });
    plano(tVelho - 0.05, b, "ferro-velho: o eletroímã levanta um carro inteiro", (t) => {
      const m = mao(t, 4);
      return cam(ferroVelho(t, lin(t, tCarro - 0.3, b)), 400 + m.x, -1000 + m.y, lerp(0.36, 0.42, lin(t, tVelho, b)), m.r);
    });
    cue({ at: tVelho - 0.1, type: "whoosh", gain: 0.35 }, { at: tVelho, type: "guindaste", dur: b - tVelho, gain: 0.55 }, { at: tCarro, type: "clang", gain: 0.55 });
  }

  // ================================================================ 7 · o caixa balança, mas é chumbado
  seq("N07", 0.15);
  {
    const a = s("N07") - 0.05, b = cur, tSo = w("N07", 5);
    const balanco = (t: number) => 14 * Math.sin(t * 38) * lin(t, a + 0.2, a + 0.5);
    const v7 = voce(a, [{ at: 0.2, action: "play", clip: "telStartle", duration: 2, layer: 1, fadeIn: 0.1 }, { at: 0.2, action: "pose", control: "emotion", value: "scared", duration: 0.15 }], { wx: -1000 });
    naSala(a, tSo - 0.05, "o eletroímã puxa; o caixa balança e você recua", [-350, -1150, 0.62], [-350, -1150, 0.66], () => ({}),
      (t) => `<g transform="translate(0 ${(-1900 + 30 * Math.sin(t * 3)).toFixed(1)})"><path d="M0 -900 V0" stroke="#333" stroke-width="20"/><rect x="-420" y="0" width="840" height="170" rx="40" fill="#4a5056"/><rect x="-420" y="120" width="840" height="50" fill="#2e3338"/></g>` +
        `<g transform="translate(${balanco(t).toFixed(1)} 0)"></g>` + v7(t),
      undefined, undefined);
    plano(tSo - 0.05, b, "corte no piso: chumbadores de aço presos no concreto seguram a base", (t) => {
      const m = mao(t, 3), puxa = Math.max(0, Math.sin((t - tSo) * 16)) * (1 - lin(t, b - 0.6, b)), tilt = 0.8 * puxa;
      const conc = `<rect x="-3000" y="0" width="6000" height="2000" fill="#9a958c"/>` + Array.from({ length: 80 }, (_, i) => `<circle cx="${((Math.sin(i * 12.9) * 0.5 + 0.5) * 2400 - 1200).toFixed(0)}" cy="${(40 + (Math.sin(i * 78.2) * 0.5 + 0.5) * 900).toFixed(0)}" r="${6 + (i % 5) * 4}" fill="#86817a"/>`).join("") + `<rect x="-3000" y="-20" width="6000" height="40" fill="#b6ae9f"/>`;
      const paraf = [-330, 330].map((x) => `<g transform="translate(${x} 0)"><rect x="-22" y="-60" width="44" height="560" fill="#7d868c"/>${Array.from({ length: 12 }, (_, i) => `<path d="M-22 ${-50 + i * 40} L22 ${-30 + i * 40}" stroke="#5d666c" stroke-width="6"/>`).join("")}<path d="M-60 500 L0 560 L60 500" stroke="#7d868c" stroke-width="30" fill="none"/><rect x="-60" y="-110" width="120" height="60" rx="8" fill="#b9c2c8" stroke="${puxa > 0.6 ? "#5aff9a" : "#8a9399"}" stroke-width="10"/></g>`).join("");
      const base = `<g transform="rotate(${tilt.toFixed(2)} 420 -50)"><rect x="-480" y="-1500" width="960" height="1450" fill="url(#gMetal)"/><rect x="-520" y="-80" width="1040" height="60" fill="#5d666c"/></g>`;
      return cam(fundoLiso("#d9cfbf") + base + conc + paraf, m.x, -120 + m.y, lerp(0.85, 0.95, lin(t, tSo, b)), m.r) + seta(540, 640, -90, puxa, "#ff5a4a", 140);
    }, 1720);
    cue({ at: a + 0.2, type: "tremor", dur: tSo - a - 0.2, gain: 0.6 }, { at: tSo + 0.1, type: "metal", gain: 0.7 });
    music(a - 7, b, "tenso");
  }

  // ================================================================ 8 · sensor de vibração, alarme, câmeras
  seq("N08", 0.15);
  {
    const a = s("N08") - 0.05, b = cur, tBal = w("N08", 5), tAl = w("N08", 7), tCam = w("N08", 11);
    plano(a, tAl - 0.05, "zoom no sensor de vibração dentro do cofre: a massinha balança e o sinal sobe", (t) => {
      const amp = lin(t, tBal - 0.2, tBal + 0.1), sh = amp * 6 * Math.sin(t * 45);
      const sensor = `<g transform="translate(440 -690)"><rect x="-90" y="-60" width="180" height="120" rx="14" fill="#2a3036" stroke="#9aa4aa" stroke-width="6"/><path d="M0 -50 V${(10 + sh).toFixed(1)}" stroke="#c9d0d4" stroke-width="4"/><circle cx="${(sh * 2).toFixed(1)}" cy="20" r="18" fill="#e0a63a"/><circle cx="60" cy="-36" r="10" fill="${amp > 0.5 ? "#ff3b30" : "#3a5a3a"}"/></g>`;
      const z = ease(lin(t, a, a + 0.5));
      return cam(cofreCorte(t, {}) + sensor, lerp(0, 380, z) + sh, lerp(-150, -620, z), lerp(0.6, 1.9, z)) +
        osciloscopio(90, 1250, 900, 300, (u) => (u < 0.55 ? 0.05 * Math.sin(u * 80) : 0.85 * Math.sin(u * 90) * Math.min(1, (u - 0.55) * 5)), lin(t, a, tAl - 0.05), "#ff5a4a", "");
    }, 1700);
    const v8 = voce(tAl - 0.05, [{ at: 0.05, action: "play", clip: "telStartle", duration: 6, layer: 1, fadeIn: 0.08 }, { at: 0.05, action: "pose", control: "emotion", value: "scared", duration: 0.12 }], { wx: -1000 });
    naSala(tAl - 0.05, tCam - 0.05, "alarme: luz vermelha, você olha para a sirene", [-700, -1200, 0.85], [-700, -1230, 0.9], () => ({ alarme: true, tela: "ALARME", telaCor: C.vermelho }),
      (t) => v8(t), undefined, (t) => soco(t, tAl, 18));
    plano(tCam - 0.05, b, "a câmera de segurança dá zoom nele", (t) => {
      const art = salaDia(t, { alarme: true, tela: "ALARME", telaCor: C.vermelho }) + v8(t);
      const z = lerp(0.75, 1.5, ease(lin(t, tCam, b)));
      const hud = `<g font-family="DejaVu Sans Mono" font-weight="700" font-size="44" fill="#fff"><text x="70" y="140">CAM 01</text><circle cx="960" cy="126" r="20" fill="#ff3b30" opacity="${Math.floor(t * 2) % 2 ? 1 : 0.3}"/><text x="920" y="142" text-anchor="end">REC</text></g><rect x="40" y="40" width="1000" height="1840" fill="none" stroke="#fff" stroke-width="5" opacity="0.6"/>`;
      return `<g filter="url(#cinza)">${cam(art, -950, lerp(-900, -1150, ease(lin(t, tCam, b))), z)}</g>` + hud;
    });
    cue({ at: tBal - 0.2, type: "tremor", dur: 0.6, gain: 0.35 }, { at: tAl, type: "alarme", dur: b - tAl + 3.5, gain: 0.4 }, { at: tCam, type: "foto", gain: 0.5 });
  }

  // ================================================================ 9 · arrancou o cofre? a tinta mancha as notas
  seq("N09", 0.12);
  {
    const a = s("N09") - 0.05, b = cur, tSist = w("N09", 5), tTinta = w("N09", 9);
    plano(a, tSist - 0.05, "correntes puxam o cofre para fora", (t) => {
      const u = ease(lin(t, a + 0.2, tSist - 0.1)), sh = 5 * Math.sin(t * 40) * u;
      const corr = [-500, 500].map((x) => `<path d="M${x} -2400 V-900" stroke="#555" stroke-width="22" stroke-dasharray="40 14"/>`).join("");
      return cam(`<g transform="translate(${sh.toFixed(1)} ${(-160 * u).toFixed(1)})">${cofreCorte(t, {})}${corr}</g>`, 0, -250, 0.55) + seta(540, 300, -90, u, "#ff5a4a", 150);
    }, 1700);
    plano(tSist - 0.05, b, "close na gaveta: o cartucho estoura e a tinta se espalha pelas notas", (t) => {
      const k = lin(t, tTinta - 0.1, b - 0.2);
      return cam(cofreCorte(t, { cartucho: lin(t, tTinta - 0.1, tTinta + 0.6), manchado: k }), lerp(150, 120, k), -150, 1.15 + 0.05 * k + soco(t, tTinta, 0.02)) + seta(1010, 960, 180, lin(t, tSist + 0.1, tSist + 0.4) * (1 - lin(t, tTinta, tTinta + 0.2)), "#c64aa0", 110);
    }, 1600);
    cue({ at: a + 0.2, type: "guindaste", dur: tSist - a, gain: 0.4 }, { at: tTinta, type: "tinta", gain: 0.8 });
    music(a, b + 3, "suspense");
  }

  // ================================================================ 10 · ninguém aceita nota manchada
  seq("N10", 0.25);
  {
    const a = s("N10") - 0.05, b = cur, tNing = w("N10", 1);
    plano(a, b, "na loja: a atendente olha a nota manchada e recusa", (t) => {
      const art = balcao(t, lin(t, tNing, tNing + 0.3)) + nota(0, -760, 420, 8, { sombra: true }) + `<g opacity="0.85">${Array.from({ length: 7 }, (_, i) => `<circle cx="${-150 + i * 50}" cy="${-760 + (i % 2) * 40}" r="${28 + i * 5}" fill="#b0307a"/>`).join("")}</g>`;
      return cam(art, 0, lerp(-850, -880, lin(t, a, b)), lerp(0.85, 0.95, lin(t, a, b))) + selo(false, lin(t, tNing + 0.4, tNing + 0.7), 860, 1350);
    }, 1640);
    cue({ at: a, type: "loja", dur: b - a, gain: 0.35 }, { at: tNing + 0.4, type: "bipRuim", gain: 0.5 });
  }

  // ================================================================ 11 · o único que perdeu foi você (olha o cartão)
  seq("N11", 0.15);
  {
    const a = s("N11") - 0.05, b = cur;
    const v11 = voce(a, [{ at: 0, action: "grab", prop: "cartao", anchor: "hand" }, { at: 0, action: "play", clip: "telLookCard", duration: 30, layer: 1, fadeIn: 0.01 }, { at: 0, action: "pose", control: "emotion", value: "sad", duration: 0 }], { wx: -1000 });
    naSala(a, b, "você, cabisbaixo, olha o próprio cartão", [-1000, -1000, 1.0], [-1000, -1100, 1.25], () => ({}),
      (t) => v11(t));
    music(a, b + 7, "final");
  }

  // ================================================================ 12 · o cartão: a tarja apagou, o chip funciona
  seq("N12", 0.2);
  {
    const a = s("N12") - 0.05, b = cur, tApag = w("N12", 3), tTarja = w("N12", 5), tChip = w("N12", 9);
    plano(a, tTarja - 0.05, "o verso do cartão perto do ímã", (t) => {
      const u = ease(lin(t, a, tApag));
      return cam(fundoLiso("#e9e4da") + cartao(0, 0, 1, -4, "verso", 0) + ima(lerp(-900, 0, u), -620, 0.5, 180), 0, -120, 0.95);
    }, 1560);
    plano(tTarja - 0.05, tChip - 0.05, "macro da tarja: os ímãs minúsculos que guardam os dados ficam todos iguais", (t) => {
      const k = lin(t, tTarja, tChip - 0.3), n = 7;
      const barras = Array.from({ length: n }, (_, i) => {
        const certo = i % 3 === 1 ? -1 : 1, apag = i / n < k, d = apag ? 1 : certo, x = -270 + i * 90;
        return `<g transform="translate(${x} 0)"><rect x="-40" y="-60" width="80" height="120" rx="6" fill="${apag ? "#555" : "#3a3a3a"}"/><path d="M${-26 * d} 0 H${26 * d} m${-16 * d} -16 l${16 * d} 16 l${-16 * d} 16" stroke="${apag ? "#ff8a7a" : "#7fd0ff"}" stroke-width="8" fill="none" stroke-linecap="round"/></g>`;
      }).join("");
      return cam(fundoLiso("#1f5f8f") + `<rect x="-3000" y="-160" width="6000" height="320" fill="#111"/>` + barras + `<rect x="${(-330 + 660 * k).toFixed(0)}" y="-200" width="18" height="400" fill="#bfe6ff" opacity="0.6"/>`, 0, 0, 1.6);
    }, 1560);
    plano(tChip - 0.05, b, "a frente: o chip ainda funciona", (t) => {
      const m = mao(t, 3);
      return cam(fundoLiso("#e9e4da") + cartao(0, 0, 1, 3, "frente", 0, lin(t, tChip, tChip + 0.3)), lerp(0, -255, ease(lin(t, tChip, tChip + 0.5))) + m.x, -20 + m.y, lerp(1.0, 1.6, ease(lin(t, tChip, tChip + 0.5))), m.r) + selo(true, lin(t, tChip + 0.35, tChip + 0.65), 540, 1350);
    }, 1640);
    cue({ at: a + 0.2, type: "whoosh", gain: 0.3 }, { at: tTarja, type: "apaga", gain: 0.5 }, { at: tChip + 0.35, type: "bipBom", gain: 0.5 });
  }

  // ================================================================ 13 · pergunta final
  seq("N13", 1.1);
  {
    const a = s("N13") - 0.05, b = cur;
    ep.semLegenda.push([a, b]);
    const v13 = voce(a, [{ at: 0, action: "grab", prop: "cartao", anchor: "hand" }, { at: 0, action: "play", clip: "telCardChest", duration: 30, layer: 1, fadeIn: 0.01 }, { at: 0, action: "pose", control: "emotion", value: "smug", duration: 0 }, { at: 0.1, action: "pose", control: "view", value: "front", duration: 0.3 }], { wx: -1000 });
    naSala(a, b, "você de frente com o cartão na mão: qual a gente testa agora?", [-1000, -1100, 1.0], [-1000, -1150, 1.08], () => ({}),
      (t) => v13(t),
      (t) => textoGrande(["QUAL A GENTE", "!TESTA AGORA?"], lin(t, a + 0.1, a + 0.4), 330, 92) + textoGrande(["COMENTA AÍ"], lin(t, w("N13", 5), w("N13", 5) + 0.3), 1650, 80) + preto(lin(t, b - 0.4, b)));
    cue({ at: a, type: "ambDia", dur: b - a, gain: 0.35 }, { at: a + 0.1, type: "tique", gain: 0.5 });
  }

  ep.duration = r3(cur);
  return ep;
}

/** Frases de legenda: blocos de até 3 palavras, quebrando em pontuação. */
function frases(ep: ReturnType<typeof episode>) {
  const out: { w: string; start: number; end: number }[] = [];
  let bloco: typeof ep.palavras = [];
  const fecha = () => { if (bloco.length) out.push({ w: bloco.map((p) => p.w).join(" "), start: bloco[0].start, end: bloco[bloco.length - 1].end }); bloco = []; };
  for (const p of ep.palavras) {
    if (bloco.length && p.start - bloco[bloco.length - 1].end > 0.25) fecha();
    bloco.push(p);
    if (bloco.length >= 3 || /[.,!?…:]$/.test(p.w)) fecha();
  }
  fecha();
  return out;
}
let FR: ReturnType<typeof frases> | null = null;

function leg(w: string, k: number, y: number): string {
  const tx = w.toLowerCase().replace(/[.,!?:;…"]+$/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;"), pop = 1 + 0.06 * (1 - clamp(k * 3));
  const a = `x="0" y="0" font-family="Inter" font-weight="800" font-size="66" text-anchor="middle"`;
  return `<g transform="translate(540 ${y}) scale(${pop.toFixed(3)})"><text ${a} fill="#000" stroke="#000" stroke-width="14" stroke-linejoin="round">${tx}</text><text ${a} fill="#fff">${tx}</text></g>`;
}
/** Um quadro completo (SVG 1080×1920) no tempo t. */
export function quadro(ep: ReturnType<typeof episode>, t: number): string {
  FR ??= frases(ep);
  const p = ep.planos.find((q) => t >= q.a && t < q.b) ?? ep.planos[ep.planos.length - 1];
  const mudo = ep.semLegenda.some(([a, b]) => t >= a && t < b);
  const fr = mudo ? undefined : FR.find((q) => t >= q.start && t < q.end + 0.12);
  const cinza = `<defs><filter id="cinza"><feColorMatrix type="saturate" values="0.1"/></filter></defs>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}${DEFS_IMA}${cinza}<rect width="${W}" height="${H}" fill="#e9e4da"/>${p.draw(t)}${fr ? leg(fr.w, (t - fr.start) / 0.12, p.capY ?? 1600) : ""}</svg>`;
}
