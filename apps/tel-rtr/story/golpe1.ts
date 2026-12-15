/**
 * Série "O Golpista" — ep. 1: o boleto falso (~1 min, 1080×1920), no estilo do caixa (arte_caixa).
 * Falas: roteiros/golpe1_falas.txt (voz Puck) → public/golpe1; tempos: story/golpe1.vozes.json.
 *   PROJ=golpe1 python3 engine/vozes_caixa.py ; PROJ=golpe1 npx tsx engine/build_caixa.ts --render ; PROJ=golpe1 python3 engine/som_caixa.py ; PROJ=golpe1 python3 engine/finalizar_caixa.py
 * Não ensina o golpe: mostra por que ele dá errado (o banco mostra o beneficiário antes de pagar).
 */
import { C, DEFS, H, W, cam, clamp, ease, etiqueta, f, flash, homemCostas, homemPerfil, lerp, mao, maoSegura, preto, quarto, ramp, rot, selo } from "../engine/arte_caixa";
import VOZES from "./golpe1.vozes.json";
import type { Cue, Episodio } from "./caixa";

interface Voz { code: string; text: string; dur: number; words?: [number, number][] }
const r3 = (x: number) => +x.toFixed(3);
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const T = (x: number, y: number, s: string, size: number, fill: string, extra = "") => `<text x="${f(x)}" y="${f(y)}" ${extra.includes("font-family") ? "" : 'font-family="Inter" '}font-weight="700" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${esc(s)}</text>`;
const M = (x: number, y: number, s: string, size: number, fill: string, anchor = "middle") => `<text x="${f(x)}" y="${f(y)}" font-family="DejaVu Sans Mono" font-weight="700" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;

// ------------------------------------------------------------------ arte da série
const NEON = "#38e1ff", POL_A = "#ff3b30", POL_B = "#2f7bff";
/** Cidade à noite: prédios com janelas, chuva leve, neblina. */
function cidade(t: number, chuva = 1): string {
  const ceu = `<rect x="-3000" y="-3400" width="6000" height="3400" fill="#0a1220"/><ellipse cx="0" cy="-400" rx="2600" ry="900" fill="#1b2a44" opacity="0.7"/>`;
  const predios = range(14).map((i) => {
    const x = -2800 + i * 420, h = 900 + rnd(i, 1) * 1700, w = 360 + rnd(i, 2) * 80;
    const jan = range(Math.floor(h / 110)).flatMap((r) => range(3).map((c) => { const on = rnd(i * 31 + r * 7 + c, 3) > 0.55; return on ? `<rect x="${f(x + 40 + c * 105)}" y="${f(-h + 60 + r * 110)}" width="60" height="70" fill="${rnd(i + r + c, 9) > 0.7 ? NEON : "#e7b86a"}" opacity="${f(0.35 + 0.5 * rnd(i + r, c))}"/>` : ""; })).join("");
    return `<rect x="${f(x)}" y="${f(-h)}" width="${f(w)}" height="${f(h)}" fill="${i % 2 ? "#111a28" : "#0d1522"}"/>${jan}`;
  }).join("");
  const rua = `<rect x="-3000" y="0" width="6000" height="1600" fill="#0b0f16"/>${range(10).map((i) => `<rect x="${-2800 + i * 600}" y="300" width="280" height="22" fill="#e9d98a" opacity="0.4"/>`).join("")}
    <ellipse cx="0" cy="120" rx="2400" ry="140" fill="${NEON}" opacity="0.06"/>`;
  const gotas = chuva > 0 ? range(60).map((i) => { const x = -1800 + rnd(i, 4) * 3600, y = -2600 + ((t * 2600 + rnd(i, 5) * 3200) % 3200); return `<path d="M${f(x)} ${f(y)} l-18 70" stroke="#9fc6e8" stroke-width="5" opacity="${f(0.35 * chuva)}"/>`; }).join("") : "";
  return `${ceu}${predios}${rua}${gotas}`;
}
/** Boleto: papel com logo da loja, valor, vencimento e código de barras. fraude 0..1: os números trocam e ficam vermelhos. */
function boleto(x: number, y: number, w: number, o: { fraude?: number; brilho?: number; rotz?: number } = {}): string {
  const s = w / 1000, fr = o.fraude ?? 0;
  const barras = range(70).map((i) => { const bw = 4 + Math.floor(rnd(i + (fr > 0.5 ? 90 : 0), 6) * 3) * 4; return `<rect x="${60 + i * 12.4}" y="470" width="${bw * 0.7}" height="150" fill="#111"/>`; }).join("");
  const dig = fr > 0.5 ? "34191.79001 01043.510047 99887.766554 1 98760000189900" : "34191.79001 01043.510047 91020.150008 8 98760000189900";
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(o.rotz ?? 0)}) scale(${s.toFixed(4)}) translate(-500 -360)">
    <rect x="0" y="0" width="1000" height="720" rx="14" fill="#f4f2ec" stroke="#c9c4b8" stroke-width="6"/>
    <rect x="0" y="0" width="1000" height="120" rx="14" fill="#e85d3a"/><text x="40" y="82" font-family="Inter" font-weight="900" font-size="58" fill="#fff">CASA BELA</text>
    <text x="960" y="80" font-family="Inter" font-weight="700" font-size="34" fill="#fff" text-anchor="end">boleto</text>
    ${M(40, 190, "Vencimento  20/12", 34, "#333", "start")}${M(40, 250, "Valor  R$ 1.899,00", 40, "#111", "start")}
    ${M(40, 330, "Beneficiário  CASA BELA MÓVEIS", 30, "#555", "start")}
    <rect x="30" y="370" width="940" height="70" fill="${fr > 0.5 ? "#ffe1dc" : "#fff"}"/>${M(500, 418, dig, 27, fr > 0.5 ? C.vermelho : "#111")}
    ${barras}${o.brilho ? `<rect x="40" y="460" width="${f(920 * o.brilho)}" height="170" fill="${C.vermelho}" opacity="0.25"/>` : ""}</g>`;
}
/** Celular de frente com conteúdo de tela (em 600×1200). */
function celular(x: number, y: number, s: number, tela: string, rotz = 0): string {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rotz)}) scale(${s.toFixed(4)})"><rect x="-330" y="-640" width="660" height="1280" rx="80" fill="#15181c" stroke="#3a4047" stroke-width="10"/>
    <clipPath id="clTela"><rect x="-300" y="-600" width="600" height="1200" rx="56"/></clipPath><g clip-path="url(#clTela)"><rect x="-300" y="-600" width="600" height="1200" fill="#f5f7fa"/>${tela}</g>
    <rect x="-70" y="-585" width="140" height="30" rx="15" fill="#15181c"/></g>`;
}
const telaApp = (titulo: string, corpo: string) => `<rect x="-300" y="-600" width="600" height="170" fill="#5b2bd6"/>${T(0, -500, titulo, 40, "#fff")}${corpo}`;
/** Tela de confirmação: quem vai receber. */
function telaConfirma(nome: string, destaque: number, alerta: number): string {
  return telaApp("Confirmar pagamento", `${T(0, -330, "Valor", 30, "#666")}${T(0, -260, "R$ 1.899,00", 64, "#111")}
    <rect x="-260" y="-170" width="520" height="${f(230)}" rx="24" fill="${alerta > 0 ? "#ffe9e6" : "#eef1f6"}" stroke="${alerta > 0 ? C.vermelho : "#d5dbe5"}" stroke-width="${f(4 + 8 * destaque)}"/>
    ${T(0, -110, "Beneficiário", 30, "#666")}${T(0, -40, nome, 40, alerta > 0 ? C.vermelho : "#111")}${T(0, 20, "CPF ***.482.***-**", 28, "#666")}
    <rect x="-260" y="320" width="520" height="110" rx="55" fill="#5b2bd6"/>${T(0, 392, "PAGAR", 44, "#fff")}
    <rect x="-260" y="450" width="520" height="90" rx="45" fill="none" stroke="#5b2bd6" stroke-width="6"/>${T(0, 510, "Cancelar", 36, "#5b2bd6")}`);
}
/** Laptop com e-mail falso aberto. */
function laptop(x: number, y: number, s: number, k: number): string {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})"><rect x="-620" y="-760" width="1240" height="780" rx="30" fill="#1b1f24"/><rect x="-580" y="-720" width="1160" height="700" fill="#fdfdfb"/>
    <rect x="-580" y="-720" width="1160" height="80" fill="#eceff3"/>${T(-300, -668, "Caixa de entrada", 36, "#333")}
    <g opacity="${f(k)}"><rect x="-540" y="-610" width="1080" height="110" fill="#e85d3a"/><text x="-500" y="-536" font-family="Inter" font-weight="900" font-size="56" fill="#fff">CASA BELA</text>
    ${T(0, -420, "Seu boleto chegou!", 50, "#222")}${T(0, -350, "Pedido #48213 · R$ 1.899,00", 34, "#555")}
    <rect x="-220" y="-270" width="440" height="100" rx="50" fill="#e85d3a"/>${T(0, -205, "Baixar boleto", 38, "#fff")}</g>
    <path d="M-700 20 H700 L760 90 H-760 Z" fill="#2b3036"/></g>`;
}
/** Ficha da conta: nome, CPF, endereço (o endereço acende). */
function ficha(k: number, end: number): string {
  return `<g opacity="${f(k)}"><rect x="-460" y="-330" width="920" height="660" rx="30" fill="#eef1f6" stroke="#9aa6b4" stroke-width="8"/>${T(0, -240, "CONTA RECEBEDORA", 46, "#333")}
    ${M(-400, -130, "Nome:  J. R. SOUZA", 40, "#111", "start")}${M(-400, -40, "CPF:   ***.482.***-**", 40, "#111", "start")}
    <rect x="-420" y="30" width="840" height="110" rx="16" fill="${C.vermelho}" opacity="${f(0.2 + 0.6 * end)}"/>${M(-400, 105, "Endereço: R. das Flores, 88", 38, end > 0.5 ? "#fff" : "#111", "start")}</g>`;
}
const fundoLiso = (cor = "#0d1216") => `<rect x="-3000" y="-3000" width="6000" height="6000" fill="${cor}"/>`;
const giro = (t: number) => `<ellipse cx="-700" cy="-600" rx="1400" ry="1400" fill="${Math.floor(t * 4) % 2 ? POL_A : POL_B}" opacity="0.35" filter="url(#blur40)"/>`;

// ------------------------------------------------------------------ episódio
export function episode(): Episodio {
  const V = new Map((VOZES as Voz[]).map((v) => [v.code, v]));
  const ep: Episodio = { duration: 0, planos: [], palavras: [], sfx: [], voices: [], music: [] };
  const L: Record<string, { s: number; e: number; ws: number[] }> = {};
  let cur = 0;
  const seq = (...items: (string | number)[]) => {
    for (const it of items) {
      if (typeof it === "number") { cur = r3(cur + it); continue; }
      const v = V.get(it)!, words = v.text.split(/\s+/);
      const wt = (k: number): [number, number] => (v.words ? [cur + v.words[k][0], cur + v.words[k][1]] : [cur + (k * v.dur) / words.length, cur + ((k + 1) * v.dur) / words.length]);
      L[it] = { s: cur, e: r3(cur + v.dur), ws: words.map((_, k) => r3(wt(k)[0])) };
      words.forEach((w, k) => ep.palavras.push({ w, start: r3(wt(k)[0]), end: r3(wt(k)[1]) }));
      ep.voices.push({ code: it, start: cur, dur: v.dur });
      cur = L[it].e;
    }
  };
  const s = (c: string) => L[c].s;
  const w = (c: string, i: number) => L[c].ws[Math.min(i, L[c].ws.length - 1)];
  const cue = (...l: Cue[]) => ep.sfx.push(...l.map((c) => ({ ...c, at: r3(c.at), ...(c.dur !== undefined ? { dur: r3(c.dur) } : {}) })));
  const plano = (a: number, b: number, nome: string, draw: (t: number) => string) => ep.planos.push({ a: r3(a), b: r3(b), nome, draw });
  const music = (from: number, to: number, mood: string) => ep.music.push({ from: r3(from), to: r3(to), mood });

  // GANCHO: cidade à noite → ele no escuro, o rosto na luz do celular; dinheiro entrando
  seq(0.05, "H01", 0.25);
  {
    const a = 0, tRosto = w("H01", 7) - 0.1, tDias = w("H01", 14) - 0.1, b = cur;
    plano(a, tRosto, "cidade à noite, chuva — a câmera desce até uma janela", (t) => {
      const u = ease(lin(t, a, tRosto)), m = mao(t, 4);
      return cam(cidade(t), lerp(-200, 300, u) + m.x, lerp(-1500, -900, u) + m.y, lerp(0.5, 0.95, u), m.r);
    });
    plano(tRosto, b, "perfil no escuro — a luz do celular, notificações de dinheiro", (t) => {
      const m = mao(t, 3), n = Math.floor(lin(t, tRosto + 0.3, b) * 4);
      const notifs = range(Math.min(3, n)).map((i) => `<g transform="translate(330 ${-700 + i * 160})"><rect x="-280" y="-65" width="560" height="130" rx="30" fill="#f5f7fa" opacity="0.95"/>${T(0, -5, "Pagamento recebido", 34, "#111")}${T(0, 40, "+ R$ 1.899,00", 32, C.verde)}</g>`).join("");
      const dias = t > tDias ? `<g transform="translate(160 -1000) rotate(-4)">${T(0, 0, "3 DIAS", 150, "#ffd400", 'font-family="Anton" stroke="#000" stroke-width="14" paint-order="stroke"')}</g>` : "";
      return cam(fundoLiso("#07090c") + `<ellipse cx="500" cy="-50" rx="800" ry="800" fill="url(#gTelaLuz)" opacity="1"/>` + homemPerfil(0, 60, 1.5, { luz: NEON, luzK: 0.9, sorri: ramp(t, tRosto + 0.6, tRosto + 1.4) }) + notifs + dias, 160 + m.x, -60 + m.y, lerp(1.0, 1.15, lin(t, tRosto, b)), m.r);
    });
    cue({ at: 0, type: "chuva", dur: tRosto, gain: 0.6 }, { at: 0, type: "sub", gain: 0.7 }, { at: tRosto, type: "whoosh", gain: 0.5 }, ...[0.3, 0.55, 0.8].map((k) => ({ at: lerp(tRosto, b, k), type: "bip", gain: 0.5 })), { at: tDias, type: "sub", gain: 0.6 });
    music(0, b, "tenso");
  }
  // N01 · o cara da nota falsa; agora o boleto
  seq("N01", 0.2);
  {
    const a = s("N01"), tBol = w("N01", 10) - 0.1, b = cur;
    plano(a, tBol, "o caixa eletrônico cuspindo a nota (flashback em cinza)", (t) => {
      const m = mao(t, 4);
      return `<g filter="url(#cinza)">${cam(fundoLiso("#14181c") + homemCostas(0, 300, 1.1, { luz: C.vermelho, braco: 0.4, t }) + `<rect x="-420" y="-1100" width="840" height="900" rx="30" fill="url(#gMetalV)"/><rect x="-300" y="-1000" width="600" height="360" fill="${C.vermelho}" opacity="0.8"/>${T(0, -800, "NOTA RECUSADA", 56, "#fff")}`, m.x, -500 + m.y, 0.55, m.r)}</g>` + rot(540, 300, "ep. anterior", 1, "#cfd6da", 44);
    });
    plano(tBol, b, "o boleto bate na tela", (t) => {
      const k = ease(lin(t, tBol, tBol + 0.3)), m = mao(t, 4);
      return cam(fundoLiso("#10151a") + boleto(0, lerp(-1400, 0, k), 900, { rotz: lerp(-25, -4, k) }), m.x, m.y, lerp(1.1, 1.0, k), m.r) + flash(0.4 * (1 - lin(t, tBol + 0.3, tBol + 0.5)));
    });
    cue({ at: a, type: "erro", gain: 0.4 }, { at: tBol, type: "whoosh", gain: 0.6 }, { at: tBol + 0.3, type: "tranco", gain: 0.6 });
    music(a, b, "tenso");
  }
  // N02 · o e-mail igualzinho
  seq("N02", 0.2);
  {
    const a = s("N02"), b = cur;
    plano(a, b, "o quarto escuro, o laptop: o e-mail igual ao da loja", (t) => {
      const m = mao(t, 3), u = ease(lin(t, a, b));
      return cam(quarto(t) + laptop(0, -40, 0.9, ramp(t, a + 0.2, a + 0.6)) + etiqueta(-250, -560, -180, -1000, "mesmo logo", ramp(t, w("N02", 6), w("N02", 7)), "#ffd400", 54) + etiqueta(200, -350, 220, -1150, "mesmo valor", ramp(t, w("N02", 8), w("N02", 9)), "#ffd400", 54), lerp(0, 0, u) + m.x, lerp(-500, -420, u) + m.y, lerp(0.95, 1.1, u), m.r);
    });
    cue({ at: a + 0.2, type: "clique", gain: 0.6 }, { at: a + 0.5, type: "bip", gain: 0.4 });
    music(a, b, "suspense");
  }
  // N03 · só muda o código de barras
  seq("N03", 0.25);
  {
    const a = s("N03"), tTroca = w("N03", 6), b = cur;
    plano(a, b, "close no código: os números trocam e ficam vermelhos", (t) => {
      const m = mao(t, 3), fr = ramp(t, tTroca, tTroca + 0.25), tr = t > tTroca && t < tTroca + 0.3 ? 10 * Math.sin(t * 90) : 0;
      return cam(fundoLiso("#10151a") + boleto(0, 0, 1100, { fraude: fr, brilho: ramp(t, tTroca + 0.3, tTroca + 1.2) }) + etiqueta(150, 170, 120, 560, "conta dele", ramp(t, w("N03", 12), w("N03", 13)), C.vermelho, 64), m.x + tr, 120 + m.y, lerp(0.92, 1.0, lin(t, a, b)), m.r);
    });
    cue({ at: tTroca, type: "dados", gain: 0.6 }, { at: tTroca, type: "sub", gain: 0.5 }, { at: w("N03", 12), type: "erro", gain: 0.4 });
    music(a, b, "suspense");
  }
  // N04 · a vítima aponta a câmera e quase paga
  seq("N04", 0.25);
  {
    const a = s("N04"), tCam = w("N04", 7), b = cur;
    plano(a, b, "a câmera do celular lê o código — o dedo vai no PAGAR", (t) => {
      const m = mao(t, 4), scan = t > tCam ? 0.5 + 0.45 * Math.sin((t - tCam) * 5) : 0.5;
      const tela = t < b - 1.1
        ? `<rect x="-300" y="-600" width="600" height="1200" fill="#222"/>${boleto(0, -40, 560, { fraude: 1 })}<rect x="-300" y="${f(-600 + 1200 * scan)}" width="600" height="8" fill="${C.vermelho}"/>${T(0, 470, "Aponte para o código", 32, "#fff")}`
        : telaConfirma("J. R. SOUZA", 0, 0);
      const dedo = t > b - 0.9 ? maoSegura(lerp(260, 60, ease(lin(t, b - 0.9, b - 0.3))), lerp(900, 640, ease(lin(t, b - 0.9, b - 0.3))), 0.8, -15, true) : "";
      return cam(fundoLiso("#171b20") + celular(0, 0, 1.0, tela) + maoSegura(-30, 690, 1.15, 0, true) + dedo, m.x, 80 + m.y, lerp(0.95, 1.05, lin(t, a, b)), m.r);
    });
    cue({ at: a, type: "clique", gain: 0.5 }, { at: tCam, type: "zumbido", dur: 1.2, gain: 0.3 }, { at: b - 1.1, type: "bip", gain: 0.6 });
    music(a, b, "suspense");
  }
  // N05 · parece perfeito, mas todo boleto é registrado
  seq("N05", 0.25);
  {
    const a = s("N05"), tReg = w("N05", 4), b = cur;
    plano(a, b, "o boleto vira um registro no sistema dos bancos", (t) => {
      const m = mao(t, 3), k = ramp(t, tReg, tReg + 0.5);
      const linhas = range(6).map((i) => `<rect x="-420" y="${-260 + i * 90}" width="840" height="60" rx="10" fill="${i === 2 ? C.verde : "#1d2a33"}" opacity="${f(i === 2 ? k : 0.8)}"/>${M(-380, -218 + i * 90, i === 2 ? "CASA BELA MÓVEIS · R$ 1.899,00" : "registro #" + (4800 + i * 37), 30, i === 2 ? "#fff" : "#6f8a99", "start")}`).join("");
      return cam(fundoLiso("#0b1217") + boleto(lerp(0, -650, k), lerp(0, -650, k), lerp(900, 300, k)) + `<g opacity="${f(k)}">${linhas}</g>` + rot(0, 500, "registro do boleto", k, "#9fe3ff", 60), m.x, m.y, 0.9, m.r);
    });
    cue({ at: tReg, type: "whoosh", gain: 0.4 }, { at: tReg + 0.4, type: "tique", gain: 0.5 });
    music(a, b, "curioso");
  }
  // N06 · o banco consulta e mostra quem recebe
  seq("N06", 0.25);
  {
    const a = s("N06"), tMostra = w("N06", 9), b = cur;
    plano(a, b, "a tela de confirmação: o beneficiário em destaque", (t) => {
      const m = mao(t, 3), d = ramp(t, tMostra, tMostra + 0.4);
      return cam(fundoLiso("#171b20") + celular(0, 0, 1.0, telaConfirma("J. R. SOUZA", d, 0)) + etiqueta(0, 40, 0, 200, "quem recebe", d, "#ffd400", 56), m.x, lerp(80, -120, d) + m.y, lerp(0.95, 1.2, d), m.r);
    });
    cue({ at: tMostra, type: "bip", gain: 0.6 });
    music(a, b, "curioso");
  }
  // N07 · não era o nome da loja
  seq("N07", 0.25);
  {
    const a = s("N07"), tPessoa = w("N07", 8), b = cur;
    plano(a, b, "loja × pessoa desconhecida", (t) => {
      const m = mao(t, 3), k = ramp(t, tPessoa, tPessoa + 0.35);
      return cam(fundoLiso("#10151a") + `<g transform="translate(0 -420)">${T(0, 0, "esperado:", 44, "#9aa6b4")}${T(0, 90, "CASA BELA MÓVEIS", 70, "#e6ecee")}</g>` + selo(true, ramp(t, a + 0.3, a + 0.7), 0, -620)
        + `<g transform="translate(0 -10)" opacity="${f(k)}">${T(0, 0, "na tela:", 44, "#9aa6b4")}${T(0, 90, "J. R. SOUZA", 80, C.vermelho)}</g>` + selo(false, k, 0, 300), m.x, m.y, lerp(0.95, 1.05, lin(t, a, b)), m.r);
    });
    cue({ at: tPessoa, type: "erro", gain: 0.7 }, { at: tPessoa, type: "sub", gain: 0.5 });
    music(a, b, "tenso");
  }
  // N08 · muita gente nem olha; uma olhou e cancelou
  seq("N08", 0.25);
  {
    const a = s("N08"), tOlhou = w("N08", 6), tCanc = w("N08", 8), b = cur;
    plano(a, b, "o dedo desvia do PAGAR e aperta CANCELAR", (t) => {
      const m = mao(t, 4), u = ease(lin(t, tOlhou, tCanc));
      const tela = telaConfirma("J. R. SOUZA", 1, 1) + (t > tCanc ? `<rect x="-300" y="-600" width="600" height="1200" fill="#fff" opacity="0.9"/>${T(0, -40, "Pagamento", 50, "#111")}${T(0, 30, "cancelado", 50, C.vermelho)}` : "");
      return cam(fundoLiso("#171b20") + celular(0, 0, 1.0, tela) + maoSegura(-30, 690, 1.15, 0, true) + maoSegura(lerp(60, 40, u), lerp(640, 740, u), 0.8, -15, true), m.x, 80 + m.y, 1.0, m.r) + (t >= tCanc ? flash(0.3 * (1 - lin(t, tCanc, tCanc + 0.2))) : "");
    });
    cue({ at: tCanc, type: "clique", gain: 0.7 }, { at: tCanc + 0.05, type: "bip", gain: 0.5 });
    music(a, b, "curioso");
  }
  // N09 · denunciou; o banco segue o dinheiro
  seq("N09", 0.25);
  {
    const a = s("N09"), b = cur;
    plano(a, b, "o caminho do dinheiro: vítimas → banco → uma conta", (t) => {
      const m = mao(t, 3), u = lin(t, a + 0.4, b - 0.2);
      const nos: [number, number][] = [[-380, -560], [380, -560], [0, -560], [0, 0], [0, 560]];
      const lig = [[0, 3], [1, 3], [2, 3], [3, 4]].map(([p, q], i) => { const k = clamp(u * 4 - i * 0.6); const [x1, y1] = nos[p], [x2, y2] = nos[q]; return `<path d="M${x1} ${y1} L${f(lerp(x1, x2, k))} ${f(lerp(y1, y2, k))}" stroke="${C.verde}" stroke-width="16" stroke-linecap="round"/>`; }).join("");
      const no = (i: number, txt: string, cor: string) => `<g transform="translate(${nos[i][0]} ${nos[i][1]})"><circle r="120" fill="${cor}"/>${T(0, 16, txt, 40, "#fff")}</g>`;
      return cam(fundoLiso("#0b1217") + lig + no(0, "vítima", "#3d5f86") + no(1, "vítima", "#3d5f86") + no(2, "vítima", "#3d5f86") + no(3, "banco", "#5b2bd6") + no(4, "conta", C.vermelho), m.x, 250 + m.y, 0.95, m.r);
    });
    cue({ at: a + 0.4, type: "dados", gain: 0.5 }, { at: b - 0.6, type: "tique", gain: 0.5 });
    music(a, b, "suspense");
  }
  // N10 · nome, CPF, endereço… o dele
  seq("N10", 0.3);
  {
    const a = s("N10"), tEnd = w("N10", 5), tDele = w("N10", 9) - 0.05, b = cur;
    plano(a, tDele, "a ficha da conta — o endereço acende", (t) => {
      const m = mao(t, 3);
      return cam(fundoLiso("#10151a") + ficha(ramp(t, a, a + 0.3), ramp(t, tEnd, tEnd + 0.4)), m.x, lerp(0, 80, ramp(t, tEnd, tDele)) + m.y, lerp(1.0, 1.3, ramp(t, tEnd, tDele)), m.r);
    });
    plano(tDele, b, "a porta dele com a luz da polícia", (t) => {
      const m = mao(t, 5);
      return cam(fundoLiso("#07090c") + giro(t) + `<rect x="-320" y="-1100" width="640" height="1100" fill="#3a2b22"/><rect x="-280" y="-1060" width="560" height="1020" fill="#4a372b"/><circle cx="200" cy="-520" r="24" fill="#c9a24a"/>${T(0, -1180, "88", 90, "#e6ecee")}`, m.x, -560 + m.y, lerp(0.8, 0.9, lin(t, tDele, b)), m.r);
    });
    cue({ at: tEnd, type: "bip", gain: 0.5 }, { at: tDele, type: "sub", gain: 0.8 }, { at: tDele, type: "porta", gain: 0.7 }, { at: tDele + 0.2, type: "alarme", dur: b - tDele - 0.2, gain: 0.35 });
    music(a, b, "tenso");
  }
  // N11 · final + gancho do próximo episódio
  seq("N11", 1.4);
  {
    const a = s("N11"), tProx = w("N11", 17) - 0.1, b = cur;
    plano(a, tProx, "perfil dele na luz azul e vermelha", (t) => {
      const m = mao(t, 2);
      return cam(fundoLiso("#07090c") + giro(t) + homemPerfil(0, 60, 1.5, { luz: Math.floor(t * 4) % 2 ? POL_A : POL_B, luzK: 0.9, tenso: 0.9, olhaBaixo: 0.4 }), 140 + m.x, -40 + m.y, lerp(1.0, 1.2, lin(t, a, tProx)), m.r);
    });
    plano(tProx, b, "próximo episódio: o Pix", (t) => {
      const k = ease(lin(t, tProx, tProx + 0.4));
      return fundoLiso("#07090c").replace("-3000", "0") + `<g transform="translate(540 820) scale(${f(0.8 + 0.2 * k)})" opacity="${f(k)}">${T(0, -140, "PRÓXIMO EPISÓDIO", 60, "#9aa6b4")}${T(0, 60, "O GOLPE DO PIX", 120, "#ffd400", 'font-family="Anton" stroke="#000" stroke-width="12" paint-order="stroke"')}</g>` + preto(lin(t, b - 0.4, b));
    });
    cue({ at: a, type: "alarme", dur: tProx - a, gain: 0.25 }, { at: tProx, type: "whoosh", gain: 0.6 }, { at: tProx + 0.1, type: "sub", gain: 0.7 });
    music(a, b - 0.3, "final");
  }
  ep.duration = r3(cur);
  return ep;
}

function leg(w: string, k: number): string {
  const t = w.replace(/[.,!?:;…"]+$/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").toUpperCase();
  const pop = 1 + 0.12 * (1 - clamp(k * 2.5));
  return `<g transform="translate(540 1520) scale(${pop.toFixed(3)})"><text text-anchor="middle" font-family="Poppins" font-weight="900" font-size="88" fill="#ffd400" stroke="#000" stroke-width="14" paint-order="stroke">${t}</text></g>`;
}
/** Quadro: título da série nos primeiros 1,7 s, legenda amarela. */
export function quadro(ep: Episodio, t: number): string {
  const p = ep.planos.find((q) => t >= q.a && t < q.b) ?? ep.planos[ep.planos.length - 1];
  const pw = ep.palavras.find((q) => t >= q.start && t < Math.max(q.end, q.start + 0.18)) ?? ep.palavras.find((q) => t >= q.end && t < q.end + 0.25);
  const titulo = t < 1.8 ? `<g opacity="${f(1 - lin(t, 1.5, 1.8))}" transform="translate(540 330) scale(${f(1 + 0.08 * (1 - ease(t / 0.25)))})"><text text-anchor="middle" font-family="Anton" font-size="150" fill="#ffd400" stroke="#000" stroke-width="16" paint-order="stroke"><tspan x="0" y="0">O GOLPISTA</tspan></text><text text-anchor="middle" y="90" font-family="Inter" font-weight="800" font-size="52" fill="#fff" stroke="#000" stroke-width="8" paint-order="stroke">ep. 1 · o boleto falso</text></g>` : "";
  const cinza = `<defs><filter id="cinza"><feColorMatrix type="saturate" values="0.08"/></filter></defs>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}${cinza}<rect width="${W}" height="${H}" fill="${C.fundo}"/>${p.draw(t)}${pw ? leg(pw.w, (t - pw.start) / 0.12) : ""}${titulo}</svg>`;
}
