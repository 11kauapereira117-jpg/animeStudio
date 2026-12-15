/**
 * "Se você quiser levantar um carro sozinho" — macaco hidráulico. Fórmula HOWCOME (roteiros/estudo_howcome.md, estudo 2):
 * objetivo → tentativa ingênua (força) → alavanca (não cabe) → a máquina inventada peça por peça em corte → escalada → virada.
 */
import { DEFS, H, W, cam, clamp, ease, lerp, mao, preto } from "../engine/arte_caixa";
import { DEFS_IMA, textoGrande } from "../engine/arte_ima";
import { DEFS_REAL, rotulo } from "../engine/real_ima";
import { DEFS_MACACO, PISO_M, areas, aviao, caminhao, cano, carro, elevador, estepe, estudio, macacoCorte, ruaCorte, macacoGarrafa, placaNum, regua, rua, sacoArroz, setaForca, tijolos } from "../engine/arte_macaco";
import { readFileSync } from "node:fs";
import type { ActionDef, PropDef } from "@anime-studio/core";
import { atorNoMundo, personagemSerio } from "../engine/ator_kit";
import VOZES from "./macaco.vozes.json";

interface Voz { code: string; text: string; dur: number; words?: [number, number][] }
export interface Cue { at: number; type: string; dur?: number; gain?: number }
export interface Plano { a: number; b: number; nome: string; draw: (t: number) => string; capY?: number }
const r3 = (x: number) => +x.toFixed(3);
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const LOOK = {
  name: "Marcos", build: "man", tall: 1.08, skin: "#d7a27c", hair: "slick", hairColor: "#2a2024", stubble: true,
  top: "shirt", topColor: "#6f8aa6", bottom: "pants", bottomColor: "#2e3240", shoes: "dress", shoeColor: "#2a2020",
} as never;
let DOC: ReturnType<typeof personagemSerio> | null = null;
/** O "você": script em tempo local (0 = a), pés em (wx, PISO_M). */
/** maos: as duas mãos vão a pontos do MUNDO (IK), por chave de tempo local; null solta. */
type Maos = { t: number; f: [number, number] | null; b: [number, number] | null; blend?: number }[];
function voce(a: number, script: Record<string, unknown>[], wx: number, face: "left" | "right" = "left", maos: Maos = []) {
  DOC ??= personagemSerio(LOOK);
  const k = 1500 / 600, loc = (p: [number, number] | null) => (p ? [540 + (p[0] - wx) / k, 1500 + (p[1] - PISO_M) / k] : null);
  const reach = maos.flatMap((m) => [{ at: m.t, action: "reach", chain: "handF", target: loc(m.f), duration: m.blend ?? 0.25 }, { at: m.t, action: "reach", chain: "handB", target: loc(m.b), duration: m.blend ?? 0.25 }]);
  const at = atorNoMundo("m", DOC, [...script, ...reach].map((x) => ({ actor: "m", ...x })) as unknown as ActionDef[], { wx, wy: PISO_M, alt: 1500, face, props: [] as PropDef[] });
  return (t: number) => at.svg(Math.max(0, t - a));
}
const act = (at: number, clip: string, extra: Record<string, unknown> = {}) => ({ at, action: "play", clip, duration: 30, layer: 1, fadeIn: 0.15, ...extra });
const emo = (at: number, value: string) => ({ at, action: "pose", control: "emotion", value, duration: 0.2 });
const XT = 1020; // roda de trás do carro (cx = 0)

/** macacoCorte na rua: sem chão de estúdio nem pedaço de carro; o carro da rua sobe junto (sobeAtual). */
let SOBE = 0;
function corte(t: number, o: Parameters<typeof macacoCorte>[1] = {}) { SOBE = o.sobe ?? 0; return macacoCorte(t, { ...o, carga: 0, semChao: true }) + ((o.carga ?? 0) > 0 ? `<text x="-400" y="-1150" font-family="Inter" font-weight="900" font-size="90" fill="#fff" text-anchor="middle" stroke="#1f1b22" stroke-width="14" paint-order="stroke" opacity="${clamp((o.carga ?? 0) * 2).toFixed(2)}">1 tonelada</text>` : ""); }
export function episode() {
  const V = new Map((VOZES as Voz[]).map((v) => [v.code, v]));
  const ep = { title: "Se você quiser levantar um carro sozinho", duration: 0, planos: [] as Plano[], palavras: [] as { w: string; start: number; end: number }[], semLegenda: [] as [number, number][], sfx: [] as Cue[], voices: [] as { code: string; start: number; dur: number }[], music: [] as { from: number; to: number; mood: string }[] };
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
  const s = (c: string) => L[c].s;
  const w = (c: string, i: number) => L[c].ws[Math.min(i, L[c].ws.length - 1)];
  const cue = (...l: Cue[]) => ep.sfx.push(...l.map((c) => ({ ...c, at: r3(c.at), ...(c.dur !== undefined ? { dur: r3(c.dur) } : {}) })));
  const plano = (a: number, b: number, nome: string, draw: (t: number) => string, capY?: number) => ep.planos.push({ a: r3(a), b: r3(b), nome, draw, capY });
  const music = (from: number, to: number, mood: string) => ep.music.push({ from: r3(from), to: r3(to), mood });
  /** Plano na rua com câmera de c0 a c1 ([x,y,zoom]) e câmera na mão. */
  const naRua = (a: number, b: number, nome: string, c0: number[], c1: number[], mundo: (t: number) => string, hud?: (t: number) => string, capY?: number) =>
    plano(a, b, nome, (t) => { const u = ease(lin(t, a, b)), m = mao(t, 4); return cam(rua(t) + mundo(t), lerp(c0[0], c1[0], u) + m.x, lerp(c0[1], c1[1], u) + m.y, lerp(c0[2], c1[2], u), m.r) + (hud ? hud(t) : ""); }, capY);
  /** Plano do mecanismo em corte NA RUA (jeito HOWCOME): a terra cortada embaixo do carro mostra os cilindros. */
  const G = -620; // nível do asfalto nas unidades do corte (prato do pistão largo encosta na soleira)
  const noCorte = (a: number, b: number, nome: string, c0: number[], c1: number[], art: (t: number) => string, hud?: (t: number) => string, capY = 1640) =>
    plano(a, b, nome, (t) => { const u = ease(lin(t, a, b)), m = mao(t, 2); SOBE = 0; const desenho = art(t); return cam(ruaCorte(t, G, SOBE) + desenho, lerp(c0[0], c1[0], u) + m.x, lerp(c0[1], c1[1], u) + m.y, lerp(c0[2], c1[2], u), m.r) + (hud ? hud(t) : ""); }, capY);

  // 1 · gancho: o pneu murchando já no quadro 0, você do lado
  seq(0.05, "N01", 0.15);
  { const a = 0, b = cur, m = w("N01", 6);
    const v = voce(a, [act(0, "telStartle", { duration: 1.2 }), emo(0, "surprised"), emo(1.3, "annoyed")], XT + 900);
    naRua(a, m, "o pneu de trás murchando; você do lado", [XT + 450, -500, 0.8], [XT + 450, -520, 0.88], (t) => carro(0, { murcho: lin(t, 0, 1.2) }) + v(t));
    naRua(m, b, "close no pneu furado", [XT, PISO_M - 200, 1.9], [XT, PISO_M - 200, 2.05], (t) => carro(0, { murcho: 1 }) + v(t), (t) => "", 1500);
    cue({ at: 0, type: "ambDia", dur: 200, gain: 0.35 }, { at: 0, type: "ar", dur: 1.3, gain: 0.8 }, { at: m, type: "whoosh", gain: 0.25 });
    music(0, b, "curioso"); }

  // 2 · na força: não mexe
  seq("N02", 0.15);
  { const a = s("N02") - 0.05, b = cur, t1 = w("N02", 6), tNem = w("N02", 11);
    const v = voce(a, [act(0, "telLiftCar"), emo(0, "determined"), emo(tNem - a, "annoyed")], 1880, "left", [{ t: 0.15, f: [1690, 80], b: [1660, 70], blend: 0.35 }]);
    naRua(a, tNem - 0.05, "você tenta levantar a traseira na mão", [1300, -500, 0.75], [1350, -520, 0.8], (t) => carro(0, { murcho: 1, tremor: 3 * Math.sin(t * 60) * lin(t, a + 0.3, a + 0.6) }) + v(t) + setaForca(400, -1100, 90, 420, lin(t, t1, t1 + 0.4), "#6a8cff", 50),
      (t) => placaNum(540, 520, "1 TONELADA", lin(t, t1, t1 + 0.4), "#ffffff", 120));
    naRua(tNem - 0.05, b, "close: a cara de esforço", [1830, -750, 1.9], [1830, -760, 2.05], (t) => carro(0, { murcho: 1 }) + v(t));
    cue({ at: a + 0.3, type: "esforco", dur: tNem - a - 0.3, gain: 0.5 }, { at: t1, type: "pop", gain: 0.4 }); }

  // 3 · alavanca: cano + tijolo
  seq("N03", 0.15);
  const pf = { x: 3000, y: PISO_M - 520 }, pc = { x: 1500, y: 80 };
  const ponta = (len: number) => { const dx = pf.x - pc.x, dy = pf.y - pc.y, L0 = Math.hypot(dx, dy); return { x: pc.x + (dx / L0) * len, y: pc.y + (dy / L0) * len }; };
  { const a = s("N03") - 0.05, b = cur, tAl = w("N03", 9), tLonge = w("N03", 13);
    const pe = ponta(2500);
    const v = voce(a, [act(0, "telLeverDown"), emo(0, "determined")], pe.x + 150, "left", [{ t: 0.3, f: [pe.x + 10, pe.y - 10], b: [pe.x + 50, pe.y - 20], blend: 0.3 }]);
    naRua(a, b, "o cano apoiado no tijolo; você empurra a ponta", [2850, -350, 0.4], [2900, -380, 0.42], (t) => {
      const k = lin(t, a, a + 0.5);
      return carro(0, { murcho: 1 }) + tijolos(pf.x, PISO_M, 4) + (k > 0 ? cano(pc.x, pc.y, lerp(pc.x, pe.x, ease(k)), lerp(pc.y, pe.y, ease(k))) : "") + v(t) +
        rotulo(pf.x, pf.y - 20, pf.x - 300, PISO_M + 700, "apoio", lin(t, tAl - 0.4, tAl), 0.54, "#ffd27a") +
        setaForca(pe.x - 60, pe.y - 480, 90, 300, lin(t, tLonge, tLonge + 0.4), "#ff3b30", 30) + setaForca(pc.x + 40, pc.y + 520, -90, 420, lin(t, tLonge + 0.3, tLonge + 0.7), "#6a8cff", 50) +
        rotulo(lerp(pf.x, pe.x, 0.5), lerp(pf.y, pe.y, 0.5) - 40, lerp(pf.x, pe.x, 0.5), lerp(pf.y, pe.y, 0.5) - 900, "braço longo", lin(t, tLonge, tLonge + 0.4), 0.54, "#ffd27a");
    }, (t) => textoGrande(["ALAVANCA"], lin(t, tAl, tAl + 0.3) * (1 - lin(t, tLonge - 0.2, tLonge)), 420, 100));
    cue({ at: a + 0.1, type: "metal", gain: 0.5 }, { at: tAl, type: "pop", gain: 0.35 }); }

  // 4 · precisaria de 10 m — e um carro buzina
  seq("N04", 0.2);
  { const a = s("N04") - 0.05, b = cur, tDez = w("N04", 8), tRua = w("N04", 13);
    const v = voce(a, [act(0, "telLeverDown"), emo(0, "determined"), emo(tRua - a, "flustered")], ponta(2500).x + 150, "left", [{ t: 0, f: [ponta(2500).x + 10, ponta(2500).y - 10], b: [ponta(2500).x + 50, ponta(2500).y - 20], blend: 0.01 }]);
    naRua(a, b, "zoom out: o cano cresce até 10 m e trava a rua; um carro buzina", [2900, -380, 0.42], [6100, -1250, 0.105], (t) => {
      const len = lerp(2500, 8600, ease(lin(t, a + 0.3, tDez + 0.4))), pe = ponta(len);
      const outro = lerp(14000, 7600, ease(lin(t, tDez, tRua)));
      return carro(0, { murcho: 1 }) + tijolos(pf.x, PISO_M, 4) + cano(pc.x, pc.y, pe.x, pe.y, 46 + 100 * lin(t, a, tDez)) + `<g transform="translate(${(pe.x - ponta(2500).x).toFixed(0)} ${(pe.y - ponta(2500).y).toFixed(0)})">${v(t)}</g>` + `<g transform="translate(${outro.toFixed(0)} 0) scale(-1 1)">${carro(0, { cor: "#3a8fd5" })}</g>`;
    }, (t) => placaNum(540, 430, "10 METROS", lin(t, tDez - 0.2, tDez + 0.2), "#ffe14a", 140));
    cue({ at: a + 0.3, type: "whoosh", dur: 0.8, gain: 0.3 }, { at: tRua, type: "buzina", gain: 0.6 }, { at: tRua + 0.7, type: "buzina", gain: 0.5 }); }

  // 5 · troca o cano por óleo
  seq("N05", 0.2);
  { const a = s("N05") - 0.05, b = cur, tO = w("N05", 5);
    noCorte(a, b, "o cano vira uma gota de óleo brilhando", [0, -200, 1], [0, -200, 1.1], (t) => {
      const k = ease(lin(t, tO - 0.2, tO + 0.3));
      return `<g opacity="${(1 - k).toFixed(2)}">${cano(-900, -200, 900, -200, 60)}</g>` +
        `<g transform="translate(0 -200) scale(${(0.3 + 0.7 * k).toFixed(3)})" opacity="${k.toFixed(2)}"><circle r="520" fill="url(#mBrilho)"/><path d="M0 -330 C 120 -150 230 -20 230 110 A230 230 0 0 1 -230 110 C -230 -20 -120 -150 0 -330 Z" fill="url(#mOleo)" stroke="#1f1b22" stroke-width="12"/><ellipse cx="-80" cy="60" rx="40" ry="80" fill="#fff" opacity="0.5"/></g>`;
    }, (t) => textoGrande(["ÓLEO"], lin(t, tO, tO + 0.3), 1300, 130, "#ffb02e"));
    ep.semLegenda.push([tO, b]);
    cue({ at: tO - 0.1, type: "brilho", gain: 0.5 }); }

  // 6 · os dois cilindros, peça por peça
  seq("N06", 0.15);
  { const a = s("N06") - 0.05, b = cur, tFino = w("N06", 8), tLargo = w("N06", 11), tCarro = w("N06", 13);
    noCorte(a, b, "corte: dois cilindros ligados por baixo", [-60, 0, 0.62], [-20, -100, 0.7], (t) =>
      corte(t, { dFino: lin(t, tFino, tFino + 0.3) * (1 - lin(t, tLargo, tLargo + 0.2)), dLargo: lin(t, tLargo, tLargo + 0.3), carga: lin(t, tCarro - 0.1, tCarro + 0.3) }) +
      rotulo(-420, 100, -620, -800, "cilindro fino", lin(t, tFino, tFino + 0.4), 0.66, "#ffe14a") + rotulo(260, 300, 450, 950, "cilindro largo", lin(t, tLargo, tLargo + 0.4), 0.66, "#ffe14a") +
      rotulo(-80, 560, -600, 1000, "óleo", lin(t, a + 0.4, a + 0.8), 0.66, "#ffb02e"));
    cue({ at: tFino, type: "pop", gain: 0.35 }, { at: tLargo, type: "pop", gain: 0.35 }, { at: tCarro, type: "tranco", gain: 0.4 }); }

  // 7 · o óleo não se espreme: pressão igual em tudo
  seq("N07", 0.15);
  { const a = s("N07") - 0.05, b = cur, tAp = w("N07", 6), tIg = w("N07", 12);
    noCorte(a, b, "você aperta o fino; a pressão acende o óleo inteiro, setas iguais", [-100, 0, 0.66], [-60, 50, 0.72], (t) =>
      corte(t, { carga: 1, desce: 0.12 * ease(lin(t, tAp, tAp + 0.4)), pressao: lin(t, tAp + 0.1, tAp + 0.6), setas: lin(t, tIg - 0.1, tIg + 0.4) }) +
      setaForca(-420, -1100, 90, 260, lin(t, tAp - 0.1, tAp + 0.2), "#ff3b30", 34) +
      rotulo(260, 220, 760, 1000, "pressão igual", lin(t, tIg, tIg + 0.4), 0.7, "#ff9a3c"));
    cue({ at: tAp, type: "tranco", gain: 0.45 }, { at: tIg, type: "brilho", gain: 0.35 }); }

  // 8 · área 20× → força 20×
  seq("N08", 0.15);
  { const a = s("N08") - 0.05, b = cur, tA = w("N08", 4), tVinte = w("N08", 6), tF = w("N08", 11);
    noCorte(a, b, "vista de cima: 20 círculos finos cabem no largo; o pistão largo empurra com força 20×", [-60, -300, 0.6], [-60, -200, 0.66], (t) =>
      corte(t, { carga: 0, desce: 0.12, pressao: 0.6, sobe: 6 * lin(t, tF, b) }) + areas(-330, -1000, lin(t, tA - 0.2, tA + 0.2), lin(t, tA, tVinte + 0.3)) +
      placaNum(-330, -1280, "ÁREA ×20", lin(t, tVinte, tVinte + 0.3), "#ffe14a", 120) + setaForca(260, -700, -90, 650, lin(t, tF, tF + 0.4), "#3ad06a", 90) + placaNum(420, -1450, "FORÇA ×20", lin(t, tF + 0.1, tF + 0.4), "#3ad06a", 110));
    cue({ at: tA, type: "pop", gain: 0.3 }, { at: tVinte, type: "bipBom", gain: 0.35 }, { at: tF, type: "whoosh", gain: 0.3 }); }

  // 9 · o cabo da bomba é alavanca: ×10 → ×200
  seq("N09", 0.15);
  { const a = s("N09") - 0.05, b = cur, tCabo = w("N09", 2), tDez = w("N09", 8), tDuz = w("N09", 12);
    noCorte(a, b, "o cabo da bomba aparece (alavanca): ×10; depois 20 × 10 = 200", [-350, -150, 0.55], [-330, -150, 0.57], (t) =>
      corte(t, { carga: 0, desce: 0.12, cabo: lin(t, tCabo - 0.2, tCabo + 0.2), caboAng: 4 * Math.sin(t * 3) }) +
      rotulo(-900, -520, -700, -1150, "cabo = alavanca", lin(t, tCabo, tCabo + 0.4), 0.62, "#ffd27a") + placaNum(-1000, -380, "×10", lin(t, tDez, tDez + 0.3), "#ffe14a", 150),
      (t) => textoGrande(["20 × 10 = 200×"], lin(t, tDuz - 0.1, tDuz + 0.2), 360, 110, "#ffe14a"));
    cue({ at: tCabo, type: "metal", gain: 0.35 }, { at: tDez, type: "pop", gain: 0.35 }, { at: tDuz, type: "bipBom", gain: 0.45 }); }

  // 10 · 5 kg de um lado, 1 tonelada do outro
  seq("N10", 0.15);
  { const a = s("N10") - 0.05, b = cur, tArroz = w("N10", 6), tTon = w("N10", 16);
    noCorte(a, b, "o saco de arroz de 5 kg na ponta do cabo levanta a tonelada", [-350, -150, 0.55], [-330, -150, 0.57], (t) => {
      const desce = lin(t, tArroz + 0.2, b);
      const k = lin(t, tArroz - 0.3, tArroz);
      return corte(t, { carga: 1, desce: 0.12 + 0.3 * desce, sobe: 15 * desce, pressao: 0.7, cabo: 1, caboAng: 14 * desce, saco: k > 0 ? sacoArroz(0, 400, 0.9 * k) : "" });
    }, (t) => placaNum(300, 380, "5 kg → 1 tonelada", lin(t, tTon - 0.1, tTon + 0.3), "#ffe14a", 96));
    cue({ at: tArroz, type: "queda", gain: 0.45 }, { at: tTon, type: "bipBom", gain: 0.4 }); }

  // 11 · a pegadinha: 20 cm aqui = 1 cm lá
  seq("N11", 0.15);
  { const a = s("N11") - 0.05, b = cur, tF = w("N11", 6), tG = w("N11", 11);
    noCorte(a, b, "réguas: o fino desce 20 cm, o largo sobe 1 cm", [-350, -150, 0.55], [-330, -150, 0.57], (t) => {
      const d = ease(lin(t, tF - 0.3, b - 0.3));
      return corte(t, { carga: 0, desce: 0.1 + 0.85 * d, sobe: 18 * d, pressao: 0.5, cabo: 1, caboAng: 30 * d }) +
        regua(-700, -380 + 36, -380 + 36 + 306 * d, "20 cm", lin(t, tF - 0.2, tF + 0.2)) + regua(520, -870, -870 - 18 * d - 4, "1 cm", lin(t, tG - 0.2, tG + 0.2), "#3ad06a");
    }, (t) => placaNum(540, 420, "PEGADINHA", lin(t, a + 0.2, a + 0.5) * (1 - lin(t, tF, tF + 0.2)), "#ff6a1f", 120));
    cue({ at: a + 0.2, type: "pop", gain: 0.3 }, { at: tF, type: "tique", gain: 0.4 }, { at: tG, type: "tique", gain: 0.4 }); }

  // 12 · bombeia: a bolinha deixa passar e não deixa voltar
  seq("N12", 0.15);
  { const a = s("N12") - 0.05, b = cur, tBol = w("N12", 4), tVolta = w("N12", 14);
    const ciclo = (t: number) => (Math.sin((t - a) * Math.PI * 1.6) + 1) / 2; // 0 = cabo em cima
    noCorte(a, b, "close na válvula: a bolinha abre quando o óleo vai e fecha quando quer voltar", [-300, 0, 0.55], [-160, 450, 1.25], (t) => {
      const c = ciclo(t), indo = Math.cos((t - a) * Math.PI * 1.6) > 0;
      return corte(t, { carga: 0, desce: 0.1 + 0.5 * c, sobe: 20 + 6 * (t - a), pressao: 0.4, cabo: 1, caboAng: 30 * c, valvula: lin(t, tBol - 0.3, tBol), abre: indo ? 1 : 0, fluxo: indo ? 1 : 0 }) +
        rotulo(-20, 555, 250, 1050, "bolinha de metal", lin(t, tBol, tBol + 0.4), 1.0, "#ffe14a") + (t > tVolta ? placaNum(-20, 400, "✕", lin(t, tVolta, tVolta + 0.2), "#ff3b30", 160) : "");
    });
    for (let k = a + 0.3; k < b; k += 1.25) cue({ at: k, type: "bomba", gain: 0.4 });
  }

  // 13 · na rua: bombeando, o carro sobe aos pouquinhos
  seq("N13", 0.15);
  { const a = s("N13") - 0.05, b = cur, xj = XT + 380;
    const ang = (t: number) => -58 + 26 * ((Math.sin((t - a) * Math.PI * 1.6) + 1) / 2);
    const ponta = (t: number, d = 0): [number, number] => { const r = (ang(t) * Math.PI) / 180; return [xj + 180 + (540 + d) * Math.cos(r), PISO_M - 125 + (540 + d) * Math.sin(r)]; };
    const maos: Maos = []; for (let u = 0; u < b - a + 0.5; u += 1 / 15) maos.push({ t: u, f: ponta(a + u, 10), b: ponta(a + u, -40), blend: u === 0 ? 0.3 : 1 / 15 });
    const v = voce(a, [act(0, "telPump"), emo(0, "determined"), emo(b - a - 0.6, "smug")], xj + 820, "left", maos);
    const sobe = (t: number) => 220 * Math.floor(lin(t, a, b) * 6) / 6 + 30 * ease((lin(t, a, b) * 6) % 1);
    naRua(a, b, "você bombeando o macaco amarelo; a traseira sobe em degraus", [xj + 500, -450, 0.72], [xj + 450, -480, 0.68], (t) =>
      macacoGarrafa(xj, sobe(t) * 0.55, ang(t)) + carro(0, { murcho: 1, ergue: sobe(t) }) + v(t));
    for (let k = a + 0.2; k < b; k += 1.25) cue({ at: k, type: "bomba", gain: 0.4 });
    music(a, b + 8, "final"); }

  // 14 · o nome + escalada: caminhão, avião, lava-jato
  seq("N14", 0.2);
  { const a = s("N14") - 0.05, b = cur, tCam = w("N14", 18), tAv = w("N14", 20), tLav = w("N14", 22);
    naRua(a, tCam - 0.1, "o carro erguido; o nome aparece", [XT, -600, 0.9], [XT, -650, 0.95], (t) => macacoGarrafa(XT + 380, 121, -45) + carro(0, { murcho: 1, ergue: 220 }),
      (t) => textoGrande(["MACACO", "HIDRÁULICO"], lin(t, a + 0.3, a + 0.6), 230, 120, "#ffe14a"));
    naRua(tCam - 0.1, tAv - 0.05, "um caminhão subindo", [0, -700, 0.3], [0, -750, 0.32], (t) => caminhao(0, 300 * ease(lin(t, tCam, tAv))));
    naRua(tAv - 0.05, tLav - 0.1, "um avião subindo", [0, -1000, 0.25], [0, -1050, 0.26], (t) => aviao(0, 300 * ease(lin(t, tAv, tLav))));
    naRua(tLav - 0.1, b, "o elevador do lava-jato subindo", [0, -1100, 0.4], [0, -1300, 0.42], (t) => elevador(0, 120 + 900 * ease(lin(t, tLav, b))));
    cue({ at: a + 0.3, type: "pop", gain: 0.4 }, { at: tCam, type: "guindaste", dur: 0.8, gain: 0.4 }, { at: tAv, type: "guindaste", dur: 0.8, gain: 0.4 }, { at: tLav, type: "guindaste", dur: 1.2, gain: 0.4 }); }

  // 15 · virada: o estepe também murcho
  seq("N15", 0.2);
  { const a = s("N15") - 0.05, tEst = w("N15", 7), tMur = w("N15", 12); const b = r3(cur + 1.4); cur = b;
    const ec = [XT + 1010, PISO_M - 640 - 161];
    const v = voce(a, [emo(0, "happy"), emo(tMur - a, "blank")], XT + 1100, "left", [{ t: tEst - a, f: [ec[0] - 175, ec[1] - 40], b: [ec[0] + 175, ec[1] - 40], blend: 0.2 }]);
    naRua(a, tMur - 0.05, "a roda furada fora; você pega o estepe", [XT + 700, -450, 0.75], [XT + 750, -480, 0.8], (t) =>
      macacoGarrafa(XT + 380, 121, -45) + carro(0, { ergue: 220, semRodaTras: true }) + estepe(XT + 200, PISO_M, 1, 1) + v(t) + (t > tEst ? estepe(ec[0], PISO_M - 640, 0.7, 0) : ""));
    naRua(tMur - 0.05, b, "close: o estepe murcha na mão dele", [XT + 1000, -650, 1.3], [XT + 1000, -680, 1.4], (t) =>
      carro(0, { ergue: 220, semRodaTras: true }) + v(t) + estepe(ec[0], PISO_M - 640, 0.7, lin(t, tMur, tMur + 0.9)), (t) => preto(lin(t, b - 0.3, b)));
    cue({ at: tMur, type: "ar", dur: 1.0, gain: 0.8 }, { at: tMur + 0.5, type: "triste", gain: 0.6 }); }

  ep.duration = r3(cur);
  return ep;
}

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
  const tx = w.toLowerCase().replace(/[.,!?:;…"]+$/g, "").replace(/\.\.\./g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;"), pop = 1 + 0.06 * (1 - clamp(k * 3));
  const a = `x="0" y="0" font-family="Inter" font-weight="800" font-size="66" text-anchor="middle"`;
  return `<g transform="translate(540 ${y}) scale(${pop.toFixed(3)})"><text ${a} fill="#000" stroke="#000" stroke-width="14" stroke-linejoin="round">${tx}</text><text ${a} fill="#fff">${tx}</text></g>`;
}
const VISTAS: Record<number, string> = {};
const ORDEM = [0, 3, 1, 4, 2, 5, 6, 7];
function fundoVista(i: number): string {
  const k = ORDEM[i % ORDEM.length];
  return (VISTAS[k] ??= "data:image/jpeg;base64," + readFileSync(`${process.env.FUNDO_DIR}/v${k}.jpg`).toString("base64"));
}
export function quadro(ep: ReturnType<typeof episode>, t: number): string {
  FR ??= frases(ep);
  const p = ep.planos.find((q) => t >= q.a && t < q.b) ?? ep.planos[ep.planos.length - 1];
  const mudo = ep.semLegenda.some(([a, b]) => t >= a && t < b);
  const fr = mudo ? undefined : FR.find((q) => t >= q.start && t < q.end + 0.12);
  if (process.env.HOWCOME) {
    // edição HOWCOME: sem legenda embutida (vem do montar), câmera sempre viva: soco no corte, empurrão lento e tremidinha
    const st = t - p.a, dur = Math.max(0.5, p.b - p.a);
    const z = 1.035 + 0.075 * ease(clamp(st / dur)) + 0.07 * (1 - ease(clamp(st / 0.28)));
    const dx = 7 * Math.sin(t * 1.7) + 3 * Math.sin(t * 4.1), dy = 5 * Math.cos(t * 1.3) + 2.5 * Math.sin(t * 3.7);
    const cx = W / 2 + dx, cy = H * 0.5 + dy;
    // rua de verdade atrás de tudo: cada plano um ângulo diferente, com panorâmica lenta
    const ip = ep.planos.indexOf(p), fz = 1.18, px = lerp(-70, 70, ease(clamp(st / dur))) * (ip % 2 ? 1 : -1);
    const bg = process.env.FUNDO_DIR ? `<image href="${fundoVista(ip)}" x="${(W - W * fz) / 2 + px - dx * 0.5}" y="${(H - H * fz) / 2 - dy * 0.5}" width="${W * fz}" height="${H * fz}" preserveAspectRatio="none"/>` : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}${DEFS_IMA}${DEFS_REAL}${DEFS_MACACO}<rect width="${W}" height="${H}" fill="#e9e4da"/>${bg}<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${z.toFixed(4)}) translate(${-W / 2} ${-H / 2})">${p.draw(t)}</g></svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}${DEFS_IMA}${DEFS_REAL}${DEFS_MACACO}<rect width="${W}" height="${H}" fill="#e9e4da"/>${p.draw(t)}${fr ? leg(fr.w, (t - fr.start) / 0.12, p.capY ?? 1600) : ""}</svg>`;
}
