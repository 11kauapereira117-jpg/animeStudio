/**
 * "Como o caixa eletrônico sabe que a nota é falsa" — Short vertical 1080×1920 (~66 s).
 * Roteiro: roteiros/caixa.md; falas: roteiros/caixa_falas.txt; tempos: story/caixa.vozes.json (engine/vozes_caixa.py).
 * Cada plano é uma função do tempo que devolve o quadro em SVG (arte em engine/arte_caixa.ts).
 */
import {
  C, DEFS, H, W, atm, cabecote, cam, cameraIR, clamp, ease, etiqueta, flash, homemCostas, homemPerfil, impressora, interior, lampadaUV, legenda,
  lerp, mao, maoSegura, mix, nota, osciloscopio, preto, quarto, ramp, rolete, rot, sala, selo, trilho, txt,
} from "../engine/arte_caixa";
import VOZES from "./caixa.vozes.json";

interface Voz { code: string; text: string; dur: number; words?: [number, number][] }
export interface Cue { at: number; type: string; dur?: number; gain?: number }
export interface Plano { a: number; b: number; nome: string; draw: (t: number) => string; capY?: number }
export interface Palavra { w: string; start: number; end: number }
export interface Episodio { duration: number; planos: Plano[]; palavras: Palavra[]; sfx: Cue[]; voices: { code: string; start: number; dur: number }[]; music: { from: number; to: number; mood: string }[] }

const r3 = (x: number) => +x.toFixed(3);
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

export function caixaEpisode(): Episodio {
  const V = new Map((VOZES as Voz[]).map((v) => [v.code, v]));
  const ep: Episodio = { duration: 0, planos: [], palavras: [], sfx: [], voices: [], music: [] };
  const L: Record<string, { s: number; e: number; ws: number[]; we: number[] }> = {};
  let cur = 0;
  const seq = (...items: (string | number)[]) => {
    for (const it of items) {
      if (typeof it === "number") { cur = r3(cur + it); continue; }
      const v = V.get(it)!;
      const words = v.text.split(/\s+/);
      const wt = (k: number): [number, number] => (v.words ? [cur + v.words[k][0], cur + v.words[k][1]] : [cur + (k * v.dur) / words.length, cur + ((k + 1) * v.dur) / words.length]);
      L[it] = { s: cur, e: r3(cur + v.dur), ws: words.map((_, k) => r3(wt(k)[0])), we: words.map((_, k) => r3(wt(k)[1])) };
      words.forEach((w, k) => ep.palavras.push({ w, start: r3(wt(k)[0]), end: r3(wt(k)[1]) }));
      ep.voices.push({ code: it, start: cur, dur: v.dur });
      cur = L[it].e;
    }
  };
  const s = (c: string) => L[c].s, e = (c: string) => L[c].e;
  const w = (c: string, i: number) => L[c].ws[Math.min(i, L[c].ws.length - 1)];
  const cue = (...l: Cue[]) => ep.sfx.push(...l.map((c) => ({ ...c, at: r3(c.at), ...(c.dur !== undefined ? { dur: r3(c.dur) } : {}) })));
  const plano = (a: number, b: number, nome: string, draw: (t: number) => string, capY?: number) => ep.planos.push({ a: r3(a), b: r3(b), nome, draw, capY });
  const music = (from: number, to: number, mood: string) => ep.music.push({ from: r3(from), to: r3(to), mood });

  // ---- planos reutilizáveis
  /** A sala, com câmera em (cx,cy,z) indo para (cx2,cy2,z2) entre a e b. */
  const planoSala = (a: number, b: number, nome: string, c0: [number, number, number], c1: [number, number, number], opt: (t: number) => Parameters<typeof sala>[1], extra?: (t: number) => string, screen?: (t: number) => string) =>
    plano(a, b, nome, (t) => {
      const u = ease(lin(t, a, b)), m = mao(t, 5);
      return cam(sala(t, opt(t)) + (extra ? extra(t) : ""), lerp(c0[0], c1[0], u) + m.x, lerp(c0[1], c1[1], u) + m.y, lerp(c0[2], c1[2], u), m.r) + (screen ? screen(t) : "");
    });
  /** Interior do caixa: trilho com a nota correndo da esquerda para a direita. */
  const NOTA_Y = 0;
  const dentro = (t: number, nx: number, o: Parameters<typeof nota>[4], extra = "", vel = 1) =>
    interior(t) + trilho(-2600, 2600, NOTA_Y, t * 400 * vel) + nota(nx, NOTA_Y, 700, 0, { ...o, sombra: false }) +
    // os roletes de cima por cima da nota
    "" + extra;

  // ================================================================ 1 · GANCHO: a nota volta cuspida
  seq(0.15, "N01", 0.3);
  {
    const a = 0, b = e("N01") + 0.3, tCospe = 0.6, tLonge = 1.75;
    plano(a, tLonge, "gancho — close na boca do caixa: a nota entra e volta", (t) => {
      const nd = t < tCospe ? lerp(0.15, 0.85, ease(t / tCospe)) : lerp(0.85, 0.05, ease((t - tCospe) / 0.25));
      const red = t > tCospe ? 1 : 0;
      const m = mao(t, 4), tr = t > tCospe && t < tCospe + 0.3 ? 14 * Math.sin(t * 90) * (1 - (t - tCospe) / 0.3) : 0;
      const z = 2.05 + 0.25 * ease(t / 1.75);
      const ndVis = nd;
      const handY = -457 + 0.75 * (1 - ndVis) * 130 * 1 + 40;
      const art = sala(t, { tela: red ? "NOTA RECUSADA" : "CONTANDO…", telaCor: red ? C.vermelho : C.telaLuz, boca: red ? C.vermelho : "#7fd0a8", bocaK: red ? 0.6 + 0.4 * Math.abs(Math.sin(t * 12)) : 0.6, notaDentro: nd, notaFalsa: true })
        + maoSegura(0, handY + 60, 0.9, 0);
      return cam(art, m.x + tr, -560 + m.y, z, m.r) + flash(red ? 0.35 * (1 - lin(t, tCospe, tCospe + 0.25)) : 0, C.vermelho);
    });
    planoSala(tLonge, b, "geral — o homem de capuz diante do caixa, tela vermelha", [0, -1000, 0.62], [0, -1050, 0.55],
      (t) => ({ tela: "NOTA RECUSADA", tela2: "retire o envelope", telaCor: C.vermelho, boca: C.vermelho, bocaK: 0.4 + 0.3 * Math.abs(Math.sin(t * 6)), piscaLuz: true }),
      (t) => homemCostas(-40, 420, 0.95, { luz: C.vermelho, braco: 0.4, t }));
    cue({ at: 0, type: "amb", dur: b, gain: 0.5 }, { at: 0.05, type: "motor", dur: 0.85, gain: 0.5 }, { at: tCospe, type: "erro", gain: 0.8 }, { at: tCospe, type: "sub", gain: 0.7 }, { at: tLonge, type: "whoosh", gain: 0.35 });
    music(0, b, "tenso");
  }

  // ================================================================ 2 · "Mas como?" — mergulho para dentro
  seq("N02", 1.4);
  {
    const a = s("N02") - 0.15, tComo = w("N02", 9) - 0.1, b = cur;
    plano(a, tComo, "close de perfil — o rosto dele na luz vermelha da tela", (t) => {
      const u = lin(t, a, tComo), m = mao(t, 3);
      return cam(`<rect x="-2000" y="-2000" width="4000" height="4000" fill="#121518"/><ellipse cx="700" cy="-100" rx="900" ry="900" fill="url(#gVerm)" opacity="0.55"/>` +
        homemPerfil(0, 0, 1.6, { luz: C.vermelho, luzK: 0.8, tenso: ramp(t, a + 0.4, a + 1.2), olhaBaixo: 0.3 }), 60 + m.x, 80 + m.y, lerp(1.05, 1.2, u), m.r);
    });
    // mergulho: zoom na fenda → interior com os sensores marcados
    const tIn = tComo + 0.35;
    plano(tComo, tIn, "mergulho — a câmera entra pela fenda", (t) => {
      const u = ease(lin(t, tComo, tIn));
      return cam(sala(t, { tela: "NOTA RECUSADA", telaCor: C.vermelho, boca: C.vermelho, bocaK: 0.8 }), 0, -457, lerp(1.6, 14, u * u)) + preto(lin(t, tIn - 0.12, tIn));
    });
    plano(tIn, b, "por dentro — o caminho da nota e os quatro sensores", (t) => {
      const u = ease(lin(t, tIn, b)), m = mao(t, 4);
      const k = (i: number) => lin(t, tIn + 0.15 + i * 0.28, tIn + 0.45 + i * 0.28);
      const art = interior(t) + trilho(-2600, 2600, 0, t * 300) + lampadaUV(-1150, -420, 0.6) + cabecote(-300, 110, 0.4) + cameraIR(1450, -460, 0.3) +
        rolete(550, -60, 52, t * 300) + rolete(550, 60, 52, -t * 300) +
        etiqueta(-1150, -470, -900, -820, "luz uv", k(0), "#d8e0e3", 110) + etiqueta(-300, 250, -200, 640, "sensor magnético", k(1), "#d8e0e3", 110) + etiqueta(550, -120, 450, -560, "espessura", k(2), "#d8e0e3", 110) + etiqueta(1450, -560, 1150, -980, "câmera ir", k(3), "#d8e0e3", 110);
      return cam(art, lerp(0, 150, u) + m.x, -250 + m.y, lerp(0.38, 0.42, u), m.r) + preto(1 - lin(t, tIn, tIn + 0.15));
    });
    cue({ at: a, type: "amb", dur: tComo - a, gain: 0.35 }, { at: tComo - 0.05, type: "whoosh", gain: 0.6 }, { at: tIn, type: "dentro", dur: b - tIn, gain: 0.5 }, ...[0, 1, 2, 3].map((i) => ({ at: tIn + 0.15 + i * 0.28, type: "tique", gain: 0.4 })));
    music(a, b, "tenso");
  }

  // ================================================================ 3 · impressora comum
  seq(0.15, "N03", 0.35);
  {
    const a = s("N03") - 0.15, b = cur;
    const conteudo = nota(0, 140, 560, 0, { falsa: true, sombra: false });
    plano(a, b, "quarto — a impressora comum cuspindo a nota", (t) => {
      const sai = ease(lin(t, a + 0.1, b - 0.8)), m = mao(t, 4), u = lin(t, a, b);
      return cam(quarto(t) + impressora(150, 0, 1, sai, t, conteudo), 150 + m.x, lerp(-330, -230, u) + m.y, lerp(0.95, 1.12, ease(u)), m.r) +
        rot(540, 380, "impressora comum", lin(t, w("N03", 5), w("N03", 6)), "#e8dcc8", 44);
    });
    cue({ at: a, type: "quarto", dur: b - a, gain: 0.5 }, { at: a + 0.1, type: "impressora", dur: b - a - 0.9, gain: 0.55 });
    music(a, b, "curioso");
  }

  // ================================================================ 4 · luz ultravioleta (por dentro)
  seq("N04", 0.25);
  {
    const a = s("N04") - 0.2, b = cur, tLuz = w("N04", 8);
    plano(a, b, "por dentro — a nota corre até a luz ultravioleta", (t) => {
      const nx = lerp(-1900, -1150, ease(lin(t, a, tLuz + 0.3))), k = ramp(t, tLuz - 0.2, tLuz + 0.2), m = mao(t, 3);
      const art = dentro(t, nx, { falsa: true, uv: k * clamp(1 - Math.abs(nx + 1150) / 500) }) + lampadaUV(-1150, -420, k) +
        etiqueta(-1150, -470, -1150, -800, "luz ultravioleta", lin(t, tLuz, tLuz + 0.3), C.uvClaro);
      return cam(art, lerp(-1500, -1150, ease(lin(t, a, b))) + m.x, -150 + m.y, 0.62, m.r);
    });
    cue({ at: a, type: "dentro", dur: b - a, gain: 0.5 }, { at: a, type: "motor", dur: tLuz + 0.3 - a, gain: 0.45 }, { at: tLuz - 0.2, type: "uv", dur: b - tLuz + 0.2 + 5.2, gain: 0.5 });
  }

  // ================================================================ 5 · papel comum brilha; o do dinheiro, não
  seq("N05", 0.3);
  {
    const a = s("N05") - 0.05, b = cur, tAzul = w("N05", 3), tDin = w("N05", 6), tApag = w("N05", 12);
    plano(a, b, "comparação na luz UV — papel comum brilha azul, o dinheiro fica apagado", (t) => {
      const m = mao(t, 3);
      const art = `<rect x="-2000" y="-2000" width="4000" height="4000" fill="#0b0816"/><ellipse cx="0" cy="-200" rx="1100" ry="1300" fill="url(#gUV)" opacity="0.55"/>` +
        nota(0, -420, 820, -2, { falsa: true, uv: ramp(t, tAzul - 0.2, tAzul + 0.3) }) +
        nota(0, 420, 820, 2, { uv: ramp(t, tDin - 0.2, tDin + 0.3) * 1 });
      return cam(art, m.x, m.y, lerp(0.98, 1.06, lin(t, a, b)), m.r) +
        rot(540, 330, "papel comum", lin(t, a + 0.1, a + 0.4), "#cfe9ff") + rot(540, 1640, "dinheiro", lin(t, tDin - 0.1, tDin + 0.2), "#d9ccff") +
        selo(false, lin(t, tAzul + 0.6, tAzul + 1.0) * (t < tDin ? 1 : 1 - lin(t, tDin, tDin + 0.2)), 900, 620) + selo(true, lin(t, tApag, tApag + 0.4), 900, 1400);
    }, 985);
    cue({ at: tAzul - 0.1, type: "brilho", gain: 0.5 }, { at: tAzul + 0.6, type: "bipRuim", gain: 0.4 }, { at: tApag, type: "bipBom", gain: 0.4 });
  }

  // ================================================================ 6 · Recusada.
  seq("N06", 0.6);
  {
    const a = s("N06") - 0.25, b = cur;
    planoSala(a, b, "caixa — cospe a nota, tela vermelha", [0, -820, 1.15], [0, -840, 1.25],
      (t) => ({ tela: "NOTA RECUSADA", telaCor: C.vermelho, boca: C.vermelho, bocaK: 0.9, notaDentro: lerp(0.8, 0.1, ease(lin(t, a, a + 0.3))), notaFalsa: true }),
      undefined, (t) => selo(false, lin(t, a + 0.1, a + 0.5), 540, 1500));
    cue({ at: a, type: "amb", dur: b - a, gain: 0.4 }, { at: a, type: "motor", dur: 0.3, gain: 0.5 }, { at: a + 0.1, type: "erro", gain: 0.8 });
  }

  // ================================================================ 7 · papel que não brilha
  seq("N07", 0.3);
  {
    const a = s("N07") - 0.1, b = cur;
    plano(a, b, "quarto — lanterna UV no papel novo: não brilha", (t) => {
      const m = mao(t, 4), lx = lerp(-260, 120, ease(lin(t, a, b))), on = t > a + 0.25 ? 1 : 0;
      const art = `<rect x="-2000" y="-2000" width="4000" height="4000" fill="#120f12"/>` +
        `<rect x="-420" y="-560" width="840" height="1120" fill="#e0ddd2" transform="rotate(-4)"/>` + `<rect x="-420" y="-560" width="840" height="1120" fill="#16121c" opacity="${0.45 * on}" transform="rotate(-4)"/>` +
        `<ellipse cx="${lx}" cy="40" rx="330" ry="280" fill="#4a3a6a" opacity="${0.55 * on}" filter="url(#blur40)"/>` +
        `<g transform="translate(${lx + 460} 720) rotate(-35)"><rect x="-60" y="-40" width="120" height="420" rx="30" fill="#24262a"/><rect x="-80" y="-90" width="160" height="70" rx="16" fill="#31343a"/><ellipse cx="0" cy="-92" rx="66" ry="16" fill="${on ? C.uvClaro : "#333"}"/></g>` +
        maoSegura(lx + 560, 900, 1.1, -35);
      return cam(art, 80 + m.x, 120 + m.y, lerp(0.9, 1.0, lin(t, a, b)), m.r) + rot(540, 300, "não brilha", lin(t, w("N07", 6), w("N07", 7)), C.uvClaro);
    });
    cue({ at: a, type: "quarto", dur: b - a, gain: 0.45 }, { at: a + 0.25, type: "clique", gain: 0.6 }, { at: a + 0.25, type: "uv", dur: b - a - 0.25, gain: 0.35 });
  }

  // ================================================================ 8 · tinta magnética
  seq("N08", 0.25);
  {
    const a = s("N08") - 0.1, b = cur, tSens = w("N08", 8), tCod = w("N08", 14);
    plano(a, tSens - 0.1, "close — a tinta magnética da nota verdadeira acende", (t) => {
      const m = mao(t, 3);
      return cam(`<rect x="-2000" y="-2000" width="4000" height="4000" fill="#0e1114"/>` + nota(0, 0, 900, -3, { mag: ramp(t, w("N08", 4) - 0.2, w("N08", 4) + 0.4) }), 120 + m.x, m.y, lerp(1.05, 1.5, ease(lin(t, a, tSens))), m.r) +
        rot(540, 640, "tinta magnética", lin(t, w("N08", 5), w("N08", 6)), "#ffcf8a");
    });
    plano(tSens - 0.1, b, "por dentro — o cabeçote lê o código escondido", (t) => {
      const m = mao(t, 3), nx = lerp(-1300, 700, lin(t, tSens, b - 0.3));
      const leit = (u: number) => { const x = -1300 + u * 2000; const rel = (-300 - (nx - 350)) / 700; void x; return rel >= 0 && rel <= 1 ? 0 : 0; };
      void leit;
      // o desenho lido: código de barras que vai sendo escrito
      const cod = (u: number) => { const p = Math.floor(u * 34); return [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0][p % 34] ? 0.9 : -0.6; };
      const art = dentro(t, nx, { mag: 1 }) + cabecote(-300, 110, 1) + etiqueta(-300, 250, -300, 560, "sensor magnético", lin(t, tSens, tSens + 0.3), "#ffcf8a");
      return cam(art, -300 + m.x, 150 + m.y, 0.75, m.r) + osciloscopio(90, 1440, 900, 300, cod, lin(t, tSens + 0.2, tCod + 0.6), "#ffb35a", "leitura magnética");
    });
    cue({ at: a, type: "dentro", dur: b - a, gain: 0.45 }, { at: tSens - 0.1, type: "whoosh", gain: 0.3 }, { at: tSens, type: "motor", dur: b - tSens - 0.3, gain: 0.4 }, { at: tSens + 0.2, type: "dados", dur: tCod + 0.4 - tSens, gain: 0.35 });
  }

  // ================================================================ 9 · a dele não tem nada
  seq("N09", 0.6);
  {
    const a = s("N09") - 0.1, b = cur, tRec = w("N09", 6);
    plano(a, b, "por dentro — a nota dele: linha reta", (t) => {
      const m = mao(t, 3), nx = lerp(-1300, 700, lin(t, a, b - 0.2));
      const art = dentro(t, nx, { falsa: true }) + cabecote(-300, 110, 0.6);
      return cam(art, -300 + m.x, 150 + m.y, 0.75, m.r) + osciloscopio(90, 1440, 900, 300, (u) => 0.03 * Math.sin(u * 90), lin(t, a + 0.1, tRec), C.vermelho, "leitura magnética") +
        selo(false, lin(t, tRec, tRec + 0.35), 540, 700);
    });
    cue({ at: a, type: "dentro", dur: b - a, gain: 0.45 }, { at: a, type: "motor", dur: b - a - 0.2, gain: 0.4 }, { at: tRec, type: "erro", gain: 0.7 });
  }

  // ================================================================ 10 · fita: pedaços de nota verdadeira
  seq("N10", 0.25);
  {
    const a = s("N10") - 0.1, b = cur, tCola = w("N10", 6);
    plano(a, b, "mesa — fita colando pedaços de nota verdadeira na falsa", (t) => {
      const m = mao(t, 4), kf = lin(t, tCola - 0.3, tCola + 0.6);
      const fitaX = lerp(-900, 0, ease(kf));
      const art = quarto(t) + `<rect x="-1500" y="-200" width="3000" height="1800" fill="#3a2a20"/>` + nota(0, 380, 860, -3, { falsa: true, fitas: t > tCola + 0.2 }) +
        (t > tCola - 0.3 && t < tCola + 0.3 ? `<rect x="${fitaX - 60}" y="180" width="120" height="420" fill="#f2f6f2" opacity="0.5"/>` : "") +
        `<g transform="translate(560 860) rotate(20)"><circle r="120" fill="#c9c6bd"/><circle r="60" fill="#3a2a20"/><rect x="-120" y="-18" width="200" height="36" fill="#e0ddd4"/></g>` +
        maoSegura(-430, 700, 1, 30);
      return cam(art, 0 + m.x, 420 + m.y, lerp(0.95, 1.1, lin(t, a, b)), m.r);
    });
    cue({ at: a, type: "quarto", dur: b - a, gain: 0.45 }, { at: tCola - 0.3, type: "fita", gain: 0.6 }, { at: tCola + 0.6, type: "fita", gain: 0.45 });
  }

  // ================================================================ 11 · roletes medem a espessura
  seq("N11", 0.6);
  {
    const a = s("N11") - 0.1, b = cur, tCam = w("N11", 13), tAlerta = w("N11", 17);
    plano(a, b, "por dentro — dois roletes medem a espessura; a fita aparece", (t) => {
      const m = mao(t, 3), nx = lerp(900, -700, lin(t, a + 0.2, tAlerta + 0.2));
      // espessura sob o rolete (x=0): nota base, fitas nas faixas -0.08..0.08 e +-0.18
      const esp = (u: number) => { const p = u * 2 - 1; const base = Math.abs(p) < 0.95 ? 0.1 : -0.6; const fita = Math.abs(p + 0.1) < 0.06 || Math.abs(p - 0.36) < 0.06 ? 0.75 : 0; return base + fita; };
      const lido = clamp((900 - nx) / 1600);
      const levanta = (() => { const rel = (0 - nx) / 700 + 0.5; return rel > 0 && rel < 1 && (Math.abs(rel * 2 - 1 + 0.1) < 0.06 || Math.abs(rel * 2 - 1 - 0.36) < 0.06) ? 14 : 0; })();
      const art = interior(t) + trilho(-2600, 2600, 0, t * 400) + nota(nx, 0, 700, 0, { falsa: true, fitas: true, sombra: false }) +
        `<rect x="-22" y="${-170 - levanta}" width="44" height="80" fill="#9aa5ab"/>` + rolete(0, -60 - levanta, 64, t * 400) + rolete(0, 60, 64, -t * 400) +
        etiqueta(0, -140, 0, -520, "roletes medidores", lin(t, a + 0.3, a + 0.7)) +
        (t > tAlerta ? `<rect x="${nx - 120}" y="-160" width="240" height="320" fill="none" stroke="${C.vermelho}" stroke-width="10" opacity="${0.6 + 0.4 * Math.sin(t * 14)}"/>` : "");
      return cam(art, 0 + m.x, -80 + m.y, lerp(0.85, 0.95, lin(t, a, b)), m.r) +
        osciloscopio(90, 1440, 900, 300, esp, lido * lin(t, a + 0.2, tCam), "#7fd0a8", "espessura") + selo(false, lin(t, tAlerta, tAlerta + 0.35), 540, 560);
    });
    cue({ at: a, type: "dentro", dur: b - a, gain: 0.45 }, { at: a + 0.2, type: "motor", dur: tAlerta - a, gain: 0.45 }, { at: tCam - 0.6, type: "tranco", gain: 0.5 }, { at: tAlerta, type: "erro", gain: 0.7 });
  }

  // ================================================================ 12 · câmera infravermelha
  seq("N12", 0.25);
  {
    const a = s("N12") - 0.1, b = cur, tFoto = w("N12", 5);
    plano(a, b, "por dentro — a câmera infravermelha fotografa", (t) => {
      const m = mao(t, 3), k = t > tFoto ? Math.max(0.35, 1 - lin(t, tFoto, tFoto + 0.4)) : 0.15;
      const nx = lerp(700, 1450, ease(lin(t, a, tFoto)));
      const art = dentro(t, nx, { falsa: true }) + cameraIR(1450, -460, k) + etiqueta(1450, -560, 1450, -880, "câmera infravermelha", lin(t, a + 0.3, a + 0.7), "#ff9a8a");
      return cam(art, 1350 + m.x, -200 + m.y, lerp(0.7, 0.85, lin(t, a, b)), m.r) + flash(t > tFoto ? 0.7 * (1 - lin(t, tFoto, tFoto + 0.25)) : 0, "#ff6a5a");
    });
    cue({ at: a, type: "dentro", dur: b - a, gain: 0.4 }, { at: tFoto - 0.4, type: "carga", gain: 0.45 }, { at: tFoto, type: "foto", gain: 0.7 });
  }

  // ================================================================ 13 · no IR, parte do desenho some
  seq("N13", 0.5);
  {
    const a = s("N13") - 0.05, b = cur, tSome = w("N13", 8), tCopia = w("N13", 10);
    plano(a, b, "comparação no infravermelho — na verdadeira parte some, na cópia nada some", (t) => {
      const m = mao(t, 3), ir = ramp(t, tSome - 0.3, tSome + 0.4);
      const art = `<rect x="-2000" y="-2000" width="4000" height="4000" fill="#1a0c0c"/><ellipse cx="0" cy="0" rx="1300" ry="1500" fill="url(#gVerm)" opacity="0.35"/>` +
        nota(0, -420, 820, -2, { ir }) + nota(0, 420, 820, 2, { falsa: true, ir: ramp(t, tCopia - 0.4, tCopia + 0.2) });
      return cam(art, m.x, m.y, lerp(0.98, 1.05, lin(t, a, b)), m.r) +
        rot(540, 330, "dinheiro de verdade", lin(t, a + 0.1, a + 0.4), "#ffd2c8") + rot(540, 1640, "cópia", lin(t, tCopia - 0.2, tCopia + 0.1), "#ffd2c8") +
        selo(true, lin(t, tSome + 0.5, tSome + 0.9), 900, 620) + selo(false, lin(t, tCopia + 0.6, tCopia + 1.0), 900, 1400);
    }, 985);
    cue({ at: a, type: "dentro", dur: b - a, gain: 0.3 }, { at: tSome - 0.2, type: "brilho", gain: 0.4 }, { at: tSome + 0.5, type: "bipBom", gain: 0.35 }, { at: tCopia + 0.6, type: "bipRuim", gain: 0.45 });
  }

  // ================================================================ 14 · a nota fica presa
  seq("N14", 0.4);
  {
    const a = s("N14") - 0.1, b = cur, tPresa = w("N14", 7), tReg = w("N14", 12);
    plano(a, tPresa + 0.9, "por dentro — a nota suspeita cai no cofre de retidas", (t) => {
      const m = mao(t, 3), u = ease(lin(t, tPresa - 0.6, tPresa + 0.4));
      const art = interior(t) + trilho(-2600, 600, 0, t * 300) +
        `<rect x="600" y="300" width="900" height="900" rx="20" fill="#20282d" stroke="#4a565d" stroke-width="8"/><rect x="640" y="340" width="820" height="60" fill="#2e383e"/>` +
        `<text x="1050" y="1100" font-family="Inter" font-weight="600" font-size="56" fill="#9aa8ae" text-anchor="middle">notas retidas</text>` +
        nota(lerp(200, 1050, u), lerp(0, 700, u * u), 700, lerp(0, 18, u), { falsa: true, fitas: true, sombra: false }) +
        `<rect x="590" y="${lerp(-200, 300, ease(lin(t, tPresa + 0.3, tPresa + 0.6)))}" width="920" height="40" fill="#5a666d"/>`;
      return cam(art, lerp(400, 900, u) + m.x, lerp(100, 450, u) + m.y, 0.55, m.r);
    });
    planoSala(tPresa + 0.9, b, "a tela: depósito em análise, no nome dele", [0, -1180, 1.25], [0, -1150, 1.05],
      (t) => ({ tela: "EM ANÁLISE", tela2: "depósito registrado: conta ****-7", telaCor: "#e0a64a", bocaK: 0.2, camRec: true }), undefined,
      (t) => rot(540, 1560, "o depósito fica no nome dele", lin(t, tReg, tReg + 0.3) * 0, "#fff"));
    cue({ at: a, type: "dentro", dur: tPresa + 0.9 - a, gain: 0.45 }, { at: tPresa - 0.2, type: "queda", gain: 0.6 }, { at: tPresa + 0.45, type: "trava", gain: 0.8 }, { at: tPresa + 0.9, type: "amb", dur: b - tPresa - 0.9, gain: 0.4 }, { at: tPresa + 0.9, type: "tique", gain: 0.4 });
    music(a, b, "suspense");
  }

  // ================================================================ 15 · câmera de segurança: ele vai embora
  seq("N15", 1.6);
  {
    const a = s("N15") - 0.2, b = cur, tVira = w("N15", 5);
    plano(a, tVira - 0.05, "perfil — ele percebe", (t) => {
      const m = mao(t, 2);
      return cam(`<rect x="-2000" y="-2000" width="4000" height="4000" fill="#121518"/><ellipse cx="700" cy="-100" rx="900" ry="900" fill="url(#gTelaLuz)" opacity="0.9"/>` +
        homemPerfil(0, 0, 1.6, { luz: "#e0a64a", luzK: 0.7, tenso: 0.9, olhaBaixo: -0.6 }), 60 + m.x, 80 + m.y, lerp(1.2, 1.32, lin(t, a, tVira)), m.r);
    });
    plano(tVira - 0.05, b, "câmera de segurança — ele sai do banco na chuva", (t) => {
      const u = lin(t, tVira, b - 0.6);
      const hx = lerp(-40, 1650, ease(u)), hy = 420 + 0 * u;
      const art = sala(t, { tela: "EM ANÁLISE", telaCor: "#e0a64a", bocaK: 0.2, camRec: true }) + homemCostas(hx, hy, 0.95 * (1 - 0.15 * u), { luz: "#888", t });
      const sec = Math.floor(t);
      const hud = `<g font-family="DejaVu Sans Mono" font-weight="700" font-size="40" fill="#f2f2ee"><text x="70" y="130">CAM 02</text><text x="70" y="1840">13/12 23:4${sec % 10}:${String((sec * 7) % 60).padStart(2, "0")}</text>
        <circle cx="940" cy="118" r="18" fill="#ff3b30" opacity="${Math.floor(t * 2) % 2 ? 1 : 0.2}"/><text x="900" y="132" text-anchor="end">REC</text></g>
        <rect x="40" y="40" width="1000" height="1840" fill="none" stroke="#f2f2ee" stroke-width="4" opacity="0.5"/>`;
      return `<g filter="url(#cinza)">${cam(art, 400, -1300, 0.4, -6)}</g>` + hud + preto(lin(t, b - 0.5, b));
    });
    cue({ at: a, type: "amb", dur: b - a, gain: 0.4 }, { at: tVira, type: "chuva", dur: b - tVira, gain: 0.5 }, { at: tVira, type: "sub", gain: 0.5 }, { at: lerp(tVira, b - 0.6, 0.85), type: "porta", gain: 0.5 });
    music(a, b - 0.3, "final");
  }

  ep.duration = r3(cur);
  return ep;
}

/** Um quadro completo (SVG 1080×1920) no tempo t. */
export function quadro(ep: Episodio, t: number): string {
  const p = ep.planos.find((q) => t >= q.a && t < q.b) ?? ep.planos[ep.planos.length - 1];
  const pw = ep.palavras.find((q) => t >= q.start && t < Math.max(q.end, q.start + 0.18)) ?? ep.palavras.find((q) => t >= q.end && t < q.end + 0.25);
  const cinza = `<defs><filter id="cinza"><feColorMatrix type="saturate" values="0.08"/></filter></defs>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}${cinza}<rect width="${W}" height="${H}" fill="${C.fundo}"/>${p.draw(t)}${pw ? legenda(pw.w, (t - pw.start) / 0.12, p.capY) : ""}</svg>`;
}
void mix; void txt;

export const episode = caixaEpisode;
