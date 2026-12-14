/**
 * "Se você grudar um ímã gigante no caixa eletrônico" — Short vertical 1080×1920 (~60 s), padrão novo (estudo HOWCOME):
 * gancho com ação + texto grande no quadro 0, um corte a cada ~2 s, de dia, personagem agindo, final com pergunta.
 * Falas: roteiros/ima_falas.txt; tempos: story/ima.vozes.json (PROJ=ima python3 engine/vozes_caixa.py).
 */
import { C, DEFS, H, W, atm, cam, clamp, ease, flash, legenda, lerp, mao, nota, osciloscopio, preto, ramp, rot, selo } from "../engine/arte_caixa";
import { DEFS_IMA, balcao, campo, cartao, cofreCorte, faiscas, ferroVelho, ima, pessoa, salaDia, textoGrande } from "../engine/arte_ima";
import VOZES from "./ima.vozes.json";

interface Voz { code: string; text: string; dur: number; words?: [number, number][] }
export interface Cue { at: number; type: string; dur?: number; gain?: number }
export interface Plano { a: number; b: number; nome: string; draw: (t: number) => string; capY?: number }
const r3 = (x: number) => +x.toFixed(3);
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
/** Tranco de câmera (soco) na batida t0. */
const soco = (t: number, t0: number, amp = 30) => (t < t0 || t > t0 + 0.5 ? 0 : amp * Math.exp(-(t - t0) * 9) * Math.sin((t - t0) * 70));

export function episode() {
  const V = new Map((VOZES as Voz[]).map((v) => [v.code, v]));
  const ep = { title: "Se você grudar um ímã gigante no caixa eletrônico", duration: 0, planos: [] as Plano[], palavras: [] as { w: string; start: number; end: number }[], sfx: [] as Cue[], voices: [] as { code: string; start: number; dur: number }[], music: [] as { from: number; to: number; mood: string }[] };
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
  /** Plano na sala de dia: câmera de c0 a c1 ([x,y,zoom]), com extra por cima do mundo e camada de tela. */
  const naSala = (a: number, b: number, nome: string, c0: number[], c1: number[], opt: (t: number) => Parameters<typeof salaDia>[1], mundo: (t: number) => string, tela?: (t: number) => string, tremor?: (t: number) => number) =>
    plano(a, b, nome, (t) => {
      const u = ease(lin(t, a, b)), m = mao(t, 5), tr = tremor ? tremor(t) : 0;
      return cam(salaDia(t, opt(t)) + mundo(t), lerp(c0[0], c1[0], u) + m.x + tr, lerp(c0[1], c1[1], u) + m.y + tr * 0.6, lerp(c0[2], c1[2], u), m.r) + (tela ? tela(t) : "");
    });
  const VOCE = { x: -330, y: 420 }; // o "você" na frente do caixa, um pouco à esquerda

  // ================================================================ 1 · GANCHO (texto grande + batida no quadro 0)
  seq(0.05, "N01", 0.3);
  {
    const a = 0, b = cur, tGruda = w("N01", 9), tMas = w("N01", 11), tBate = 0.32;
    const texto = (t: number) => textoGrande(["E SE VOCÊ GRUDAR", "!UM ÍMÃ GIGANTE", "NO CAIXA?"], t < tMas ? 1 : 1 - lin(t, tMas, tMas + 0.2), 330, 88);
    // 1a: o ímã voa e BATE no caixa (close), faíscas
    plano(a, 1.15, "gancho — o ímã gigante voa e bate no caixa: CLANG", (t) => {
      const u = ease(lin(t, 0, tBate)), ix = lerp(-1400, 0, u), iy = lerp(-1600, -620, u);
      const art = salaDia(t, { tela: "BEM-VINDO" }) + ima(ix, iy, 1.25, lerp(-40, 0, u)) + faiscas(0, -250, (t - tBate) / 0.6);
      return cam(art, 0 + soco(t, tBate, 40), -700, 0.95 + 0.1 * ease(t / 1.15)) + flash(t > tBate ? 0.6 * (1 - lin(t, tBate, tBate + 0.18)) : 0) + texto(t);
    });
    // 1b: você puxando o ímã pela corda (esforço) — a máquina não larga
    plano(1.15, tGruda + 0.6, "gancho — você puxa o ímã com força, ele não larga", (t) => {
      const puxa = Math.sin(t * 7) * 0.5 + 0.5;
      const corda = `<path d="M0 -380 Q-250 ${-330 + 40 * puxa} ${VOCE.x + 300} -390" stroke="#c9a66a" stroke-width="18" fill="none"/>`;
      const art = salaDia(t, { tela: "BEM-VINDO" }) + ima(0, -620, 1.25) + corda +
        pessoa(VOCE.x - 140, VOCE.y, 1, { expr: "esforco", tronco: -14 - 4 * puxa, bracoD: [72, 8], bracoE: [62, 6], pernaE: [-16, 0], pernaD: [22, -10], cabeca: -8 });
      return cam(art, -200, -650, 0.8) + texto(t);
    });
    // 1c: "Mas o dinheiro não vem junto": a boca do caixa vazia + ele cai sentado
    plano(tGruda + 0.6, b, "gancho — o dinheiro não vem: boca vazia, ele cai sentado", (t) => {
      const cai = ease(lin(t, tMas, tMas + 0.35));
      const art = salaDia(t, { tela: "R$ 0,00", telaCor: "#ffd24a" }) + ima(0, -620, 1.25) +
        pessoa(VOCE.x - 200 - 80 * cai, VOCE.y + 30 * cai, 1, { expr: cai > 0.5 ? "susto" : "esforco", tronco: lerp(-18, 12, cai), bracoD: [lerp(72, 140, cai), 8], bracoE: [lerp(62, -140, cai), 6], pernaE: [lerp(-16, 70, cai), lerp(0, -80, cai)], pernaD: [lerp(22, 80, cai), lerp(-10, -90, cai)] });
      return cam(art, -150, lerp(-650, -560, cai), lerp(0.8, 0.9, cai)) + texto(t) + rot(540, 1600, "R$ 0,00", lin(t, tMas, tMas + 0.2), "#ffd24a", 70);
    });
    cue({ at: 0, type: "ambDia", dur: b, gain: 0.45 }, { at: 0.05, type: "whoosh", gain: 0.7 }, { at: tBate, type: "clang", gain: 1 }, { at: tBate, type: "sub", gain: 0.8 }, { at: 1.2, type: "esforco", dur: tGruda + 0.4 - 1.2, gain: 0.5 }, { at: tMas + 0.3, type: "queda", gain: 0.7 });
    music(0, b, "curioso");
  }

  // ================================================================ 2 · papel não liga pra ímã
  seq("N02", 0.2);
  {
    const a = s("N02") - 0.05, b = cur, tPapel = w("N02", 7);
    plano(a, b, "close — a nota parada ao lado do ímã: papel não liga", (t) => {
      const m = mao(t, 4);
      const art = `<rect x="-2000" y="-2000" width="4000" height="4000" fill="#efe9de"/><rect x="-2000" y="300" width="4000" height="1700" fill="#d8cdb9"/>` + ima(-180, -350, 0.8, 0) + campo(-180, -350, 0.8, lin(t, a, a + 0.4), t) + nota(250, 380, 560, -6, {}) +
        `<rect x="-560" y="250" width="380" height="260" fill="#fbfaf6" transform="rotate(5 -370 380)"/>`;
      return cam(art, 0 + m.x, 0 + m.y, lerp(0.95, 1.05, lin(t, a, b)), m.r) + rot(540, 1500, "papel", lin(t, tPapel - 0.1, tPapel + 0.2), "#3a3a3a", 60);
    });
    cue({ at: a, type: "zumbido", dur: b - a, gain: 0.25 });
  }

  // ================================================================ 3 · tinta com ferro: a nota pendurada se mexe
  seq("N03", 0.2);
  {
    const a = s("N03") - 0.05, b = cur, tFerro = w("N03", 9), tFio = w("N03", 11), tMexe = w("N03", 16);
    plano(a, tFio - 0.05, "macro — a tinta da nota tem pontinhos de ferro", (t) => {
      const m = mao(t, 3), k = ramp(t, tFerro - 0.2, tFerro + 0.3);
      const pts = Array.from({ length: 70 }, (_, i) => `<circle cx="${(Math.sin(i * 12.9) * 0.5 + 0.5) * 900 - 450}" cy="${(Math.sin(i * 78.2) * 0.5 + 0.5) * 380 - 190}" r="${6 + (i % 4) * 3}" fill="#3a3f44" opacity="${k}"/>`).join("");
      return cam(`<rect x="-2000" y="-2000" width="4000" height="4000" fill="#e7e2d8"/>` + nota(0, 0, 1400, 0, { sombra: false }) + `<g>${pts}</g>`, 120 + m.x, m.y, lerp(1.4, 1.6, lin(t, a, tFio)), m.r) + rot(540, 1500, "ferro", k, "#2a2a2a", 60);
    });
    plano(tFio - 0.05, b, "a nota pendurada num fio balança em direção ao ímã", (t) => {
      const m = mao(t, 3), puxa = ramp(t, tMexe - 0.3, tMexe + 0.4);
      const ang = 3 * Math.sin(t * 2.4) + 14 * puxa;
      const art = `<rect x="-2000" y="-2000" width="4000" height="4000" fill="#efe9de"/>` +
        `<g transform="translate(-150 -900) rotate(${-ang})"><path d="M0 0 V700" stroke="#666" stroke-width="5"/>${nota(0, 830, 460, 90, {})}</g>` + ima(700, 0, 0.7, -90) + campo(700, 0, 0.7, 1, t);
      return cam(art, 150 + m.x, -100 + m.y, 0.9, m.r);
    });
    cue({ at: tFerro - 0.1, type: "brilho", gain: 0.35 }, { at: tMexe - 0.2, type: "zumbido", dur: b - tMexe + 0.2, gain: 0.3 });
  }

  // ================================================================ 4 · lá dentro: gavetas, molas, cofre de aço
  seq("N04", 0.2);
  {
    const a = s("N04") - 0.05, b = cur, tGav = w("N04", 6), tMola = w("N04", 9), tCofre = w("N04", 13);
    naSala(a, tGav - 0.1, "o caixa de frente: a câmera entra", [0, -700, 0.7], [0, -560, 1.6], () => ({}), () => "", (t) => preto(lin(t, tGav - 0.3, tGav - 0.1)));
    plano(tGav - 0.1, b, "corte do caixa: gavetas de notas apertadas por molas, cofre de aço", (t) => {
      const m = mao(t, 3);
      return cam(cofreCorte(t, { molaK: lin(t, tMola, tMola + 0.3) }), m.x, lerp(-150, -100, lin(t, tGav, b)) + m.y, lerp(0.62, 0.68, lin(t, tGav, b)), m.r) +
        rot(540, 260, "gavetas", lin(t, tGav, tGav + 0.25), "#2a3238", 58) + rot(300, 1450, "molas", lin(t, tMola, tMola + 0.25), "#2a3238", 54) + rot(540, 1650, "aço grosso", lin(t, tCofre, tCofre + 0.25), "#2a3238", 58);
    });
    cue({ at: tGav - 0.2, type: "whoosh", gain: 0.4 }, { at: tMola, type: "mola", gain: 0.5 }, { at: tCofre, type: "metal", gain: 0.6 });
  }

  // ================================================================ 5 · o ímã gruda na porta... e para por aí
  seq("N05", 0.3);
  {
    const a = s("N05") - 0.05, b = cur, tPara = w("N05", 6);
    plano(a, b, "o ímã grudado do lado de fora do cofre; as notas nem se mexem", (t) => {
      const m = mao(t, 3);
      return cam(cofreCorte(t, { imaK: 1 }) + campo(-1080 + 380, -200, 0.9, 1, t), -350 + m.x, -150 + m.y, 0.55, m.r) + selo(false, lin(t, tPara, tPara + 0.3), 540, 1450);
    });
    cue({ at: a, type: "zumbido", dur: b - a, gain: 0.25 }, { at: tPara, type: "bipRuim", gain: 0.4 });
  }

  // ================================================================ 6 · ímã de ferro-velho (escala absurda)
  seq("N06", 0.25);
  {
    const a = s("N06") - 0.05, b = cur, tVelho = w("N06", 5), tCarro = w("N06", 10);
    plano(a, tVelho - 0.05, "você com um ímã maior que você", (t) => {
      const art = salaDia(t, {}) + ima(VOCE.x + 120, -900, 1.6, 0) + pessoa(VOCE.x + 120, VOCE.y, 1, { expr: "sorriso", bracoD: [170, 0], bracoE: [-170, 0] });
      return cam(art, -200, -800, lerp(0.55, 0.6, lin(t, a, tVelho)));
    });
    plano(tVelho - 0.05, b, "ferro-velho: o eletroímã levanta um carro inteiro", (t) => {
      const m = mao(t, 4);
      return cam(ferroVelho(t, lin(t, tCarro - 0.3, b)), 400 + m.x, -1000 + m.y, lerp(0.36, 0.4, lin(t, tVelho, b)), m.r) + rot(540, 1700, "levanta um carro", lin(t, tCarro, tCarro + 0.3), "#fff", 58);
    });
    cue({ at: tVelho - 0.1, type: "whoosh", gain: 0.4 }, { at: tVelho, type: "guindaste", dur: b - tVelho, gain: 0.55 }, { at: tCarro, type: "clang", gain: 0.6 });
  }

  // ================================================================ 7 · o caixa balança, mas é chumbado
  seq("N07", 0.2);
  {
    const a = s("N07") - 0.05, b = cur, tChumb = w("N07", 7);
    naSala(a, tChumb - 0.05, "o caixa balança com o ímã enorme puxando", [0, -900, 0.5], [0, -850, 0.55], (t) => ({ tremor: 18 * Math.sin(t * 40) }),
      (t) => `<g transform="translate(0 ${-2300 + 30 * Math.sin(t * 3)})"><rect x="-500" y="0" width="1000" height="200" rx="40" fill="#4a5056"/><path d="M0 -800 V0" stroke="#333" stroke-width="20"/></g>` + pessoa(VOCE.x - 400, VOCE.y, 1, { expr: "susto", bracoD: [130, -30], bracoE: [-130, 30] }));
    plano(tChumb - 0.05, b, "close no pé do caixa: parafusos chumbados no chão", (t) => {
      const m = mao(t, 3);
      const paraf = [-200, 200].map((x) => `<g transform="translate(${x} 0)"><rect x="-30" y="-10" width="60" height="420" fill="#7d868c"/><path d="M-30 ${40} ${Array.from({ length: 9 }, (_, i) => `L30 ${60 + i * 40} L-30 ${80 + i * 40}`).join(" ")}" stroke="#5d666c" stroke-width="6" fill="none"/><rect x="-70" y="-60" width="140" height="60" rx="8" fill="#9aa4aa"/></g>`).join("");
      const art = `<rect x="-2000" y="-2000" width="4000" height="2000" fill="#d9cfbf"/><rect x="-2000" y="0" width="4000" height="2000" fill="#8a8277"/><rect x="-2000" y="0" width="4000" height="40" fill="#a89f92"/>` +
        `<rect x="-420" y="-900" width="840" height="900" fill="url(#gMetal)"/>` + paraf + `<path d="M-2000 0 H2000" stroke="#000" stroke-width="2" opacity="0.2"/>`;
      return cam(art, m.x, 50 + m.y, lerp(0.9, 1.0, lin(t, tChumb, b)), m.r) + rot(540, 1550, "chumbado no chão", lin(t, tChumb, tChumb + 0.25), "#fff", 58);
    });
    cue({ at: a, type: "tremor", dur: tChumb - a, gain: 0.6 }, { at: tChumb, type: "metal", gain: 0.7 });
  }

  // ================================================================ 8 · sensor de vibração, alarme, câmeras
  seq("N08", 0.2);
  {
    const a = s("N08") - 0.05, b = cur, tAl = w("N08", 6), tCam = w("N08", 10);
    plano(a, tAl - 0.05, "o sensor de vibração lê o tremor", (t) => {
      const m = mao(t, 3);
      return cam(cofreCorte(t, {}), m.x, -150 + m.y, 0.6, m.r) + osciloscopio(90, 1300, 900, 330, (u) => (u < 0.4 ? 0.05 * Math.sin(u * 80) : 0.8 * Math.sin(u * 90) * Math.min(1, (u - 0.4) * 4)), lin(t, a, tAl), "#ff5a4a", "sensor de vibração");
    });
    naSala(tAl - 0.05, tCam - 0.05, "alarme disparando, luz vermelha", [0, -1300, 0.55], [0, -1350, 0.6], () => ({ alarme: true, tela: "ALARME", telaCor: C.vermelho }), () => pessoa(VOCE.x - 300, VOCE.y, 1, { expr: "susto", bracoD: [130, -30], bracoE: [-130, 30] }), undefined, (t) => soco(t, tAl, 25));
    plano(tCam - 0.05, b, "a câmera de segurança dá zoom nele", (t) => {
      const art = salaDia(t, { alarme: true, tela: "ALARME", telaCor: C.vermelho }) + pessoa(VOCE.x - 300, VOCE.y, 1, { expr: "susto", bracoD: [130, -30], bracoE: [-130, 30] });
      const z = lerp(0.6, 1.3, ease(lin(t, tCam, b)));
      const hud = `<g font-family="DejaVu Sans Mono" font-weight="700" font-size="44" fill="#fff"><text x="70" y="140">CAM 01</text><circle cx="960" cy="126" r="20" fill="#ff3b30" opacity="${Math.floor(t * 2) % 2 ? 1 : 0.3}"/><text x="920" y="142" text-anchor="end">REC</text></g><rect x="40" y="40" width="1000" height="1840" fill="none" stroke="#fff" stroke-width="5" opacity="0.6"/>`;
      return `<g filter="url(#cinza)">${cam(art, VOCE.x - 300, -650, z)}</g>` + hud;
    });
    music(s("N06"), b, "tenso");
    cue({ at: tAl, type: "alarme", dur: b - tAl + 4, gain: 0.45 }, { at: tCam, type: "foto", gain: 0.5 });
  }

  // ================================================================ 9 · arrancou o cofre? tinta mancha as notas
  seq("N09", 0.15, "N10", 0.3);
  {
    const a = s("N09") - 0.05, tTinta = w("N09", 7), b9 = e("N09") + 0.15, b = cur, tNing = w("N10", 1);
    plano(a, b9, "o cofre arrancado: a tinta explode e mancha as notas", (t) => {
      const m = mao(t, 4), k = ramp(t, tTinta - 0.1, tTinta + 0.5);
      return cam(cofreCorte(t, { manchado: k }), m.x + soco(t, tTinta, 20), -150 + m.y, 0.62, m.r) + flash(t > tTinta ? 0.5 * (1 - lin(t, tTinta, tTinta + 0.2)) : 0, "#e05aa8");
    });
    plano(b9, b, "na loja: a atendente recusa a nota manchada", (t) => {
      const art = balcao(t, lin(t, tNing, tNing + 0.3)) + nota(0, -760, 420, 8, { sombra: true }) + `<g opacity="0.8">${Array.from({ length: 6 }, (_, i) => `<circle cx="${-120 + i * 50}" cy="${-760 + (i % 2) * 40}" r="${30 + i * 4}" fill="#b0307a"/>`).join("")}</g>`;
      return cam(art, 0, -900, 0.85) + selo(false, lin(t, tNing + 0.4, tNing + 0.7), 860, 1500);
    });
    cue({ at: tTinta, type: "tinta", gain: 0.8 }, { at: b9, type: "loja", dur: b - b9, gain: 0.35 }, { at: tNing + 0.4, type: "bipRuim", gain: 0.5 });
    music(a, b, "suspense");
  }

  // ================================================================ 10 · o único que perdeu foi você
  seq("N11", 0.2);
  {
    const a = s("N11") - 0.05, b = cur;
    naSala(a, b, "você sentado no chão, abraçado no ímã", [-300, -500, 0.75], [-330, -520, 0.9], () => ({}),
      () => ima(VOCE.x + 380, -200, 0.7, 20) + pessoa(VOCE.x - 100, VOCE.y + 40, 1, { expr: "triste", tronco: 6, pernaE: [-80, 90], pernaD: [-70, 95], bracoE: [50, -40], bracoD: [-20, -80], cabeca: 10, olhar: [0, 1] }));
    music(a, b, "final");
  }

  // ================================================================ 11 · o cartão: tarja apagada, chip funciona
  seq("N12", 0.25);
  {
    const a = s("N12") - 0.05, b = cur, tTarja = w("N12", 5), tChip = w("N12", 9);
    plano(a, tChip - 0.05, "o verso do cartão: a tarja magnética se apaga", (t) => {
      const m = mao(t, 3);
      return cam(`<rect x="-2000" y="-2000" width="4000" height="4000" fill="#e9e4da"/>` + cartao(0, 0, 1, -4, "verso", ramp(t, tTarja - 0.1, tTarja + 0.6)) + ima(0, -720, 0.55, 180), m.x, -150 + m.y, 0.9, m.r) + rot(540, 1500, "tarja apagada", lin(t, tTarja + 0.3, tTarja + 0.6), "#2a2a2a", 58);
    });
    plano(tChip - 0.05, b, "a frente: o chip ainda funciona", (t) => {
      const m = mao(t, 3);
      return cam(`<rect x="-2000" y="-2000" width="4000" height="4000" fill="#e9e4da"/>` + cartao(0, 0, 1, 3, "frente", 0, ramp(t, tChip, tChip + 0.3)), -200 + m.x, m.y, lerp(1.0, 1.25, lin(t, tChip, b)), m.r) + selo(true, lin(t, tChip + 0.2, tChip + 0.5), 540, 1450);
    });
    cue({ at: tTarja, type: "apaga", gain: 0.5 }, { at: tChip + 0.2, type: "bipBom", gain: 0.5 });
  }

  // ================================================================ 12 · pergunta final
  seq("N13", 1.2);
  {
    const a = s("N13") - 0.05, b = cur;
    naSala(a, b, "você de frente pra câmera segurando outro objeto: qual a gente testa agora?", [-330, -560, 0.9], [-330, -600, 1.05], () => ({}),
      (t) => pessoa(VOCE.x, VOCE.y, 1, { expr: "sorriso", bracoD: [95, 20], bracoE: [-10, 10], olhar: [0, 0], piscar: Math.floor(t * 3) % 7 === 0 }),
      (t) => textoGrande(["QUAL A GENTE", "!TESTA AGORA?"], lin(t, a + 0.1, a + 0.4), 360, 92) + textoGrande(["COMENTA 👇".replace(" 👇", "")], lin(t, w("N13", 5), w("N13", 5) + 0.3), 1650, 80) + preto(lin(t, b - 0.4, b)));
    cue({ at: a, type: "ambDia", dur: b - a, gain: 0.35 }, { at: a + 0.1, type: "tique", gain: 0.5 });
  }

  ep.duration = r3(cur);
  return ep;
}

/** Um quadro completo (SVG 1080×1920) no tempo t. */
export function quadro(ep: ReturnType<typeof episode>, t: number): string {
  const p = ep.planos.find((q) => t >= q.a && t < q.b) ?? ep.planos[ep.planos.length - 1];
  const pw = ep.palavras.find((q) => t >= q.start && t < Math.max(q.end, q.start + 0.18)) ?? ep.palavras.find((q) => t >= q.end && t < q.end + 0.25);
  const cinza = `<defs><filter id="cinza"><feColorMatrix type="saturate" values="0.1"/></filter></defs>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}${DEFS_IMA}${cinza}<rect width="${W}" height="${H}" fill="#e9e4da"/>${p.draw(t)}${pw ? legenda(pw.w, (t - pw.start) / 0.12, p.capY ?? 1180) : ""}</svg>`;
}
void atm;
