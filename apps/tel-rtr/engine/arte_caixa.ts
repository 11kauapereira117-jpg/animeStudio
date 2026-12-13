/**
 * Arte de "Como o caixa eletrônico sabe que a nota é falsa" (vertical 1080×1920).
 * Visual sério/adulto (formato curiosidade): cores apagadas, luz de banco à noite, sombras em degradê.
 * Tudo desenhado aqui em SVG; o grão de filme e a vinheta entram no ffmpeg (finalizar_caixa.py).
 */
export const W = 1080, H = 1920;
export const f = (x: number) => +x.toFixed(1);
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (u: number) => { const v = clamp(u); return v * v * (3 - 2 * v); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const ramp = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const rnd = (i: number, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export const C = {
  fundo: "#0d1216", parede: "#252e35", parede2: "#1e252b", piso: "#171c21", luz: "#e6efe9",
  metal0: "#4b5862", metal1: "#2f3940", metal2: "#6c7a84", friso: "#a9b4ba",
  tela: "#0b2531", telaLuz: "#57b9cf", laranja: "#c47a3c", vermelho: "#d24a40", verde: "#5aa883",
  uv: "#7a4cff", uvClaro: "#b8a2ff", brilhoAzul: "#9fe3ff", ir: "#a3262b",
  pele: "#b98463", pele2: "#94634a", moletom: "#454b52", moletom2: "#2f3439", bone: "#1d2125",
  nota: "#7d9ba3", nota2: "#4d6b74", nota3: "#a9c0c4", papel: "#e9e6dc",
  texto: "#f2f2ee",
};

const txt = (x: number, y: number, s: string, size: number, fill: string, extra = "") =>
  `<text x="${f(x)}" y="${f(y)}" font-family="Inter" ${extra.includes("font-weight") ? "" : 'font-weight="700"'} font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${s}</text>`;
const mono = (x: number, y: number, s: string, size: number, fill: string, anchor = "middle") =>
  `<text x="${f(x)}" y="${f(y)}" font-family="DejaVu Sans Mono" font-weight="700" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${s}</text>`;

/** Definições globais (degradês, desfoques) — entram uma vez por quadro. */
export const DEFS = `<defs>
<linearGradient id="gMetal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.metal1}"/><stop offset="0.45" stop-color="${C.metal2}"/><stop offset="1" stop-color="${C.metal1}"/></linearGradient>
<linearGradient id="gMetalV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6b75"/><stop offset="1" stop-color="#2a3238"/></linearGradient>
<linearGradient id="gParede" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d3740"/><stop offset="1" stop-color="#1a2026"/></linearGradient>
<linearGradient id="gPiso" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#20272d"/><stop offset="1" stop-color="#0e1215"/></linearGradient>
<linearGradient id="gMoletom" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.moletom2}"/><stop offset="0.6" stop-color="${C.moletom}"/><stop offset="1" stop-color="#5b626a"/></linearGradient>
<linearGradient id="gPele" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.pele2}"/><stop offset="1" stop-color="${C.pele}"/></linearGradient>
<linearGradient id="gNota" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#86a4ab"/><stop offset="1" stop-color="#6a8890"/></linearGradient>
<linearGradient id="gDentro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#11181d"/><stop offset="1" stop-color="#070a0c"/></linearGradient>
<radialGradient id="gLampada" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff6dc" stop-opacity="0.55"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/></radialGradient>
<radialGradient id="gTelaLuz" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${C.telaLuz}" stop-opacity="0.35"/><stop offset="1" stop-color="${C.telaLuz}" stop-opacity="0"/></radialGradient>
<radialGradient id="gUV" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${C.uv}" stop-opacity="0.75"/><stop offset="1" stop-color="${C.uv}" stop-opacity="0"/></radialGradient>
<radialGradient id="gVerm" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${C.vermelho}" stop-opacity="0.7"/><stop offset="1" stop-color="${C.vermelho}" stop-opacity="0"/></radialGradient>
<radialGradient id="gQuente" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffcf8a" stop-opacity="0.6"/><stop offset="1" stop-color="#ffcf8a" stop-opacity="0"/></radialGradient>
<filter id="blur8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
<filter id="blur20" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="20"/></filter>
<filter id="blur40" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40"/></filter>
</defs>`;

/** Câmera: centraliza (cx,cy) da cena na tela com zoom z e rotação r (graus). */
export const cam = (art: string, cx: number, cy: number, z: number, r = 0) =>
  `<g transform="translate(540 960) rotate(${f(r)}) scale(${z.toFixed(4)}) translate(${f(-cx)} ${f(-cy)})">${art}</g>`;
/** Balanço leve de câmera na mão. */
export const mao = (t: number, amp = 6) => ({ x: amp * Math.sin(t * 0.9) + amp * 0.4 * Math.sin(t * 2.3), y: amp * 0.7 * Math.cos(t * 0.7) + amp * 0.3 * Math.sin(t * 1.9), r: 0.25 * Math.sin(t * 0.5) });

// ------------------------------------------------------------------------------------------------
// A nota (genérica: "100", medalhão abstrato — não reproduz cédula real)
// ------------------------------------------------------------------------------------------------
export interface NotaOpt {
  falsa?: boolean;
  /** 0…1: quanto de luz ultravioleta bate na nota. */
  uv?: number;
  /** 0…1: quanto de infravermelho (a cena fica monocromática, partes do desenho da verdadeira somem). */
  ir?: number;
  /** 0…1: destaque da tinta magnética (faixas que acendem). */
  mag?: number;
  /** Pedaços de nota verdadeira colados com fita. */
  fitas?: boolean;
  /** Sombra embaixo. */
  sombra?: boolean;
  /** Amassado/ondulado (0…1). */
  onda?: number;
}
/** Nota centrada em (x,y), largura w, rotação rot. Proporção 2,3:1. */
export function nota(x: number, y: number, w: number, rot = 0, o: NotaOpt = {}): string {
  const h = w / 2.3, uv = o.uv ?? 0, ir = o.ir ?? 0, mag = o.mag ?? 0;
  const s = w / 600; // desenhada em 600×261
  // cores sob UV: papel comum brilha azul; o do dinheiro fica apagado (só fibras e o número acendem)
  const base = o.falsa ? mix("#86a4ab", "#c9f0ff", uv) : mix("#86a4ab", "#2a1f4a", uv);
  const tinta = o.falsa ? mix(C.nota2, "#6fb4e0", uv) : mix(C.nota2, "#1a1430", uv);
  const irK = ir; // na verdadeira, parte some; na cópia, nada some
  const somem = o.falsa ? 1 : 1 - irK;
  const irBase = ir > 0 ? mix(base, "#d9d4d0", ir) : base;
  const irTinta = ir > 0 ? mix(tinta, "#2a2222", ir) : tinta;
  const guil = range(9).map((i) => {
    const yy = 40 + i * 22;
    let d = `M18 ${yy}`;
    for (let k = 0; k <= 24; k++) d += ` L${18 + k * 12} ${f(yy + 7 * Math.sin(k * 0.9 + i * 0.7))}`;
    return `<path d="${d}" stroke="${irTinta}" stroke-width="1.6" fill="none" opacity="${f(0.55 * somem)}"/>`;
  }).join("");
  const roseta = range(14).map((i) => `<ellipse cx="0" cy="0" rx="62" ry="22" transform="rotate(${i * 13})" fill="none" stroke="${irTinta}" stroke-width="1.6" opacity="${f(0.7 * somem)}"/>`).join("");
  // elementos que FICAM no infravermelho (número grande e faixa)
  const fica = `<text x="470" y="150" font-family="Inter" font-weight="800" font-size="118" fill="${irTinta}" text-anchor="middle" opacity="0.92">100</text>
    <rect x="352" y="0" width="16" height="261" fill="${irTinta}" opacity="0.45"/>`;
  // elementos que SOMEM no infravermelho na verdadeira
  const some = `<g opacity="${f(somem)}"><g transform="translate(150 130)">${roseta}<circle r="46" fill="${irTinta}" opacity="0.35"/><circle r="30" fill="none" stroke="${irTinta}" stroke-width="3"/></g>
    <text x="470" y="210" font-family="Inter" font-weight="700" font-size="30" fill="${irTinta}" text-anchor="middle" letter-spacing="6">CEM</text>
    <text x="80" y="236" font-family="DejaVu Sans Mono" font-weight="700" font-size="20" fill="${irTinta}">AB 04821937</text></g>`;
  // brilhos UV da verdadeira (fibrinhas e número fluorescente) — a falsa brilha inteira
  const fibras = !o.falsa && uv > 0 ? range(26).map((i) => `<path d="M${f(30 + rnd(i, 3) * 540)} ${f(20 + rnd(i, 4) * 220)} l${f(-10 + rnd(i, 5) * 20)} ${f(-8 + rnd(i, 6) * 16)}" stroke="${["#ff7ad0", "#7affd8", "#ffe36a"][i % 3]}" stroke-width="3" stroke-linecap="round" opacity="${f(uv)}"/>`).join("") +
    `<text x="200" y="232" font-family="Inter" font-weight="800" font-size="56" fill="#ffd25a" opacity="${f(uv * 0.95)}">100</text>` : "";
  const brilhoFalsa = o.falsa && uv > 0 ? `<rect x="-30" y="-30" width="660" height="321" rx="40" fill="#bfeaff" opacity="${f(uv * 0.55)}" filter="url(#blur20)"/>` : "";
  // tinta magnética: faixas finas que acendem em laranja
  const magArt = mag > 0 && !o.falsa ? range(7).map((i) => `<rect x="${400 + i * 22}" y="${30 + (i % 3) * 10}" width="${8 + (i % 2) * 6}" height="${200 - (i % 3) * 20}" fill="#ffb35a" opacity="${f(mag * 0.8)}"/>`).join("") : "";
  const fitas = o.fitas ? `<g><rect x="230" y="-12" width="150" height="285" fill="#86a4ab" stroke="#55717a" stroke-width="2"/>
    <g transform="translate(305 130)" opacity="0.8">${range(8).map((i) => `<ellipse rx="44" ry="15" transform="rotate(${i * 22})" fill="none" stroke="${C.nota2}" stroke-width="1.5"/>`).join("")}</g>
    <rect x="215" y="-18" width="40" height="297" fill="#f0f4f0" opacity="0.38"/><rect x="355" y="-18" width="40" height="297" fill="#f0f4f0" opacity="0.38"/></g>` : "";
  const ondula = o.onda ? ` skewX(${f(o.onda * 3)})` : "";
  const sombra = o.sombra !== false ? `<rect x="10" y="18" width="600" height="261" rx="10" fill="#000" opacity="0.35" filter="url(#blur8)"/>` : "";
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s.toFixed(4)})${ondula} translate(-300 -130.5)">${sombra}${brilhoFalsa}
    <rect width="600" height="261" rx="10" fill="${irBase}"/>
    <rect x="10" y="10" width="580" height="241" rx="6" fill="none" stroke="${irTinta}" stroke-width="3" opacity="${f(0.8 * (o.falsa ? 1 : 1 - 0.6 * ir))}"/>
    ${guil}${some}${fica}${magArt}${fibras}${fitas}
    <rect width="600" height="261" rx="10" fill="url(#gNota)" opacity="${f(0.18 * (1 - uv) * (1 - ir))}"/></g>`;
}
function mix(a: string, b: string, u: number): string {
  const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const A = p(a), B = p(b), k = clamp(u);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join("");
}
export { mix };

// ------------------------------------------------------------------------------------------------
// O caixa eletrônico (frente), centrado em x, pé em y, escala s (largura 560*s)
// ------------------------------------------------------------------------------------------------
export interface AtmOpt {
  /** Texto principal da tela. */
  tela?: string; tela2?: string; telaCor?: string;
  /** Luz em volta da boca de depósito (cor) e intensidade. */
  boca?: string; bocaK?: number;
  /** Nota entrando/saindo da boca: 0 fora … 1 toda dentro (-1: nenhuma). */
  notaDentro?: number; notaFalsa?: boolean;
}
export function atm(x: number, y: number, s: number, o: AtmOpt = {}): string {
  const tc = o.telaCor ?? C.telaLuz;
  const boca = o.boca ?? "#7fd0a8", bk = o.bocaK ?? 0.6;
  const nd = o.notaDentro ?? -1;
  const corpo = `<rect x="-280" y="-1500" width="560" height="1500" rx="14" fill="url(#gMetal)"/>
    <rect x="-280" y="-1500" width="560" height="140" rx="14" fill="#1b2126"/>
    <rect x="-280" y="-1372" width="560" height="10" fill="${C.laranja}"/>
    ${txt(0, -1418, "AUTOATENDIMENTO", 34, "#c9d1d6", 'letter-spacing="5"')}
    <rect x="-240" y="-1320" width="480" height="380" rx="10" fill="#14191d"/>
    <rect x="-220" y="-1300" width="440" height="340" rx="6" fill="${C.tela}"/>
    <rect x="-220" y="-1300" width="440" height="340" rx="6" fill="${tc}" opacity="0.12"/>
    ${o.tela ? txt(0, -1150, o.tela, o.tela.length > 12 ? 34 : 44, tc) : ""}${o.tela2 ? txt(0, -1092, o.tela2, 26, "#b9c7cc") : ""}
    <rect x="-180" y="-1000" width="360" height="6" fill="${tc}" opacity="0.5"/>
    <path d="M-280 -900 H280 V-820 H-280 Z" fill="#3a454d"/>
    <rect x="-200" y="-880" width="170" height="40" rx="6" fill="#0c0f12"/><rect x="-190" y="-866" width="150" height="10" fill="#7fd0a8" opacity="0.5"/>
    ${range(12).map((i) => `<rect x="${40 + (i % 3) * 70}" y="${-880 + Math.floor(i / 3) * 16 - 0}" width="58" height="12" rx="3" fill="#b7c0c6" opacity="0.0"/>`).join("")}
    <rect x="-280" y="-820" width="560" height="260" fill="#323c44"/>
    ${range(12).map((i) => `<rect x="${-110 + (i % 3) * 78}" y="${-800 + Math.floor(i / 3) * 56}" width="64" height="44" rx="6" fill="#c6cdd1"/><rect x="${-110 + (i % 3) * 78}" y="${-764 + Math.floor(i / 3) * 56}" width="64" height="6" rx="3" fill="#8b959b"/>`).join("")}
    <rect x="-280" y="-560" width="560" height="560" fill="url(#gMetalV)"/>
    <rect x="-200" y="-500" width="400" height="90" rx="12" fill="#11161a"/>
    <rect x="-170" y="-468" width="340" height="22" rx="8" fill="#050607"/>
    <rect x="-200" y="-500" width="400" height="90" rx="12" fill="none" stroke="${boca}" stroke-width="6" opacity="${f(bk)}"/>
    <rect x="-230" y="-530" width="460" height="150" rx="30" fill="${boca}" opacity="${f(bk * 0.25)}" filter="url(#blur20)"/>
    ${txt(0, -360, "DEPÓSITO", 26, "#aab4ba", 'letter-spacing="4"')}
    <rect x="-280" y="-60" width="560" height="60" fill="#1a1f23"/>`;
  // a nota na boca, vista de frente: deitada, saindo da fenda em direção à câmera (achatada); some conforme entra
  const notaRec = nd >= 0 && nd < 1 ? `<g transform="translate(0 -457) scale(1 ${(0.75 * (1 - nd)).toFixed(3)})">${nota(0, 65, 330, 0, { falsa: o.notaFalsa, sombra: false })}</g>` : "";
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s.toFixed(4)})"><ellipse cx="0" cy="10" rx="340" ry="40" fill="#000" opacity="0.5" filter="url(#blur20)"/>${corpo}${notaRec}</g>`;
}

// ------------------------------------------------------------------------------------------------
// A sala de autoatendimento à noite
// ------------------------------------------------------------------------------------------------
/** Sala com 3 caixas lado a lado (o do meio em x=0, pé em y=0), porta de vidro à direita, câmera no teto. */
export function sala(t: number, o: AtmOpt & { piscaLuz?: boolean; camRec?: boolean } = {}): string {
  const piso = `<rect x="-2000" y="0" width="4000" height="1600" fill="url(#gPiso)"/>
    ${range(14).map((i) => `<path d="M${-2000 + i * 300} 0 L${-2600 + i * 400} 1600" stroke="#2a3238" stroke-width="3"/>`).join("")}
    ${range(6).map((i) => `<path d="M-2000 ${f(40 + i * i * 38)} H2000" stroke="#2a3238" stroke-width="3"/>`).join("")}`;
  const parede = `<rect x="-2000" y="-2600" width="4000" height="2600" fill="url(#gParede)"/>
    ${range(30).map((i) => `<path d="M${-2000 + i * 140} -2600 V0" stroke="#2f3941" stroke-width="2"/>`).join("")}
    <rect x="-2000" y="-120" width="4000" height="120" fill="#1a2025"/>`;
  const flick = o.piscaLuz && Math.sin(t * 37) > 0.93 ? 0.4 : 1;
  const teto = `<rect x="-2000" y="-2700" width="4000" height="200" fill="#151a1e"/>
    ${[-900, 0, 900].map((x) => `<rect x="${x - 260}" y="-2510" width="520" height="40" rx="6" fill="${C.luz}" opacity="${f(0.9 * flick)}"/><ellipse cx="${x}" cy="-2300" rx="700" ry="420" fill="url(#gLampada)" opacity="${f(0.55 * flick)}"/>`).join("")}`;
  // câmera de segurança (cúpula) com luz vermelha piscando
  const rec = (o.camRec ?? true) && Math.floor(t * 1.5) % 2 === 0;
  const cctv = `<g transform="translate(1200 -2440)"><rect x="-14" y="-60" width="28" height="60" fill="#2a3036"/><path d="M-90 0 A90 90 0 0 0 90 0 Z" fill="#1b1f23"/><path d="M-70 4 A70 70 0 0 0 70 4 Z" fill="#30383f"/>
    <circle cx="40" cy="30" r="9" fill="${rec ? "#ff3b30" : "#4a1a18"}"/>${rec ? `<circle cx="40" cy="30" r="30" fill="#ff3b30" opacity="0.35" filter="url(#blur8)"/>` : ""}</g>`;
  const porta = `<g><rect x="1300" y="-2300" width="700" height="2300" fill="#0a1218"/>
    ${range(12).map((i) => `<circle cx="${f(1350 + rnd(i, 9) * 600)}" cy="${f(-1900 + rnd(i, 8) * 1500)}" r="${f(6 + rnd(i, 7) * 18)}" fill="${["#e8a64a", "#d24a40", "#e6efe9"][i % 3]}" opacity="0.5" filter="url(#blur8)"/>`).join("")}
    ${range(40).map((i) => { const xx = 1320 + rnd(i, 2) * 660, yy = ((rnd(i, 3) * 2300 + t * 1400) % 2300) - 2300; return `<path d="M${f(xx)} ${f(yy)} l-8 46" stroke="#9fb4c0" stroke-width="2" opacity="0.35"/>`; }).join("")}
    <rect x="1300" y="-2300" width="700" height="2300" fill="#6a8a9a" opacity="0.08"/><rect x="1290" y="-2310" width="20" height="2310" fill="#3a444c"/><rect x="1640" y="-2310" width="14" height="2310" fill="#3a444c"/>
    <path d="M1380 -2200 L1500 -2200 L1360 -1700 Z" fill="#fff" opacity="0.05"/></g>`;
  const cartaz = `<g transform="translate(-1180 -1700)"><rect x="-200" y="-260" width="400" height="520" fill="#2c353c"/><rect x="-180" y="-240" width="360" height="200" fill="${C.laranja}" opacity="0.5"/>
    ${txt(0, 60, "atenção", 40, "#d7dcdf")}${txt(0, 110, "ao seu redor", 30, "#aab4ba")}${range(4).map((i) => `<rect x="-140" y="${150 + i * 26}" width="${280 - i * 40}" height="10" fill="#4a555d"/>`).join("")}</g>`;
  const lados = [-720, 720].map((x) => atm(x, 0, 1, { tela: "BEM-VINDO", tela2: "insira o cartão", bocaK: 0.25 })).join("");
  const meio = atm(0, 0, 1, o);
  const reflexo = `<g transform="translate(0 0) scale(1 -0.35)" opacity="0.12">${atm(0, 0, 1, o)}</g>`;
  const luzTela = `<ellipse cx="0" cy="-1130" rx="900" ry="700" fill="url(#gTelaLuz)"/>`;
  return `${parede}${teto}${porta}${cartaz}${piso}${reflexo}${lados}${luzTela}${meio}${cctv}`;
}

// ------------------------------------------------------------------------------------------------
// O golpista
// ------------------------------------------------------------------------------------------------
/** De costas, em pé diante do caixa (pé em y). `luz`: cor da tela refletida nos ombros. */
export function homemCostas(x: number, y: number, s: number, o: { luz?: string; braco?: number; t?: number } = {}): string {
  const luz = o.luz ?? C.telaLuz, br = o.braco ?? 0, t = o.t ?? 0;
  const resp = 4 * Math.sin(t * 1.6);
  const pernas = `<path d="M-120 -900 L-140 -40 L-60 -40 L-20 -760 L20 -760 L60 -40 L140 -40 L120 -900 Z" fill="#23282d"/>
    <path d="M-160 -40 h120 v40 h-130 z M40 -40 h120 v40 h-120 z" fill="#111417"/>`;
  const tronco = `<path d="M-230 ${-1520 + resp} Q-270 -1300 -240 -1050 L-200 -860 H200 L240 -1050 Q270 -1300 230 ${-1520 + resp} Q0 ${-1600 + resp} -230 ${-1520 + resp} Z" fill="url(#gMoletom)"/>
    <path d="M-130 -1560 Q0 -1490 130 -1560 Q150 -1450 0 -1400 Q-150 -1450 -130 -1560 Z" fill="${C.moletom2}"/>
    <path d="M-200 -900 H200" stroke="#262b30" stroke-width="16"/>`;
  // braço direito levantado (mexendo no caixa) conforme br
  const bracoD = `<g transform="translate(210 ${-1450 + resp}) rotate(${f(-20 - 50 * br)})"><rect x="-55" y="0" width="110" height="420" rx="55" fill="${C.moletom}"/><circle cx="0" cy="430" r="44" fill="${C.pele2}"/></g>`;
  const bracoE = `<g transform="translate(-210 ${-1450 + resp}) rotate(8)"><rect x="-55" y="0" width="110" height="460" rx="55" fill="${C.moletom2}"/><circle cx="0" cy="470" r="44" fill="${C.pele2}"/></g>`;
  const cabeca = `<g transform="translate(0 ${-1640 + resp})"><path d="M-80 60 Q-110 -40 -90 -120 Q0 -175 90 -120 Q110 -40 80 60 Z" fill="#2a2420"/>
    <path d="M-120 -100 Q0 -200 120 -100 L126 -60 Q0 -110 -126 -60 Z" fill="${C.bone}"/><path d="M-100 -150 Q0 -210 100 -150 L110 -100 Q0 -140 -110 -100 Z" fill="#2a3036"/>
    <rect x="-60" y="40" width="120" height="60" fill="${C.pele2}"/></g>`;
  const brilho = `<path d="M-230 -1500 Q0 -1590 230 -1500" stroke="${luz}" stroke-width="10" fill="none" opacity="0.35"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s.toFixed(4)})"><ellipse cx="0" cy="0" rx="260" ry="40" fill="#000" opacity="0.45" filter="url(#blur20)"/>${pernas}${bracoE}${tronco}${cabeca}${bracoD}${brilho}</g>`;
}

/** Perfil (olhando para a direita), do peito para cima, centrado na cabeça (x,y). Luz da tela vem da direita.
 *  `tenso` 0…1 (sobrancelha, boca), `sorri` 0…1, `olhos` -1…1 (para onde olha, vertical). */
export function homemPerfil(x: number, y: number, s: number, o: { luz?: string; luzK?: number; tenso?: number; sorri?: number; olhaBaixo?: number; pisca?: boolean } = {}): string {
  const luz = o.luz ?? C.telaLuz, lk = o.luzK ?? 0.6, te = o.tenso ?? 0, so = o.sorri ?? 0, ob = o.olhaBaixo ?? 0;
  const pele = `url(#gPele)`;
  const ombro = `<path d="M-420 520 Q-380 260 -150 220 L60 200 Q260 230 330 420 L360 620 H-440 Z" fill="url(#gMoletom)"/>
    <path d="M-150 220 Q-60 300 60 200 L40 150 L-100 150 Z" fill="${C.moletom2}"/>
    <path d="M-260 230 Q-320 60 -230 -120 Q-180 -220 -60 -250" stroke="${C.moletom2}" stroke-width="60" fill="none" stroke-linecap="round"/>`;
  const pescoco = `<path d="M-60 80 L-50 220 L70 220 L60 70 Z" fill="${C.pele2}"/>`;
  // cabeça de perfil: nuca à esquerda, rosto à direita
  const head = `<path d="M-150 -40 Q-170 -190 -40 -230 Q90 -250 140 -150 L150 -90 Q176 -60 168 -30 L150 -20 Q160 10 150 20 Q156 40 146 52 Q150 90 110 100 Q60 120 20 130 Q-40 140 -80 100 Q-140 60 -150 -40 Z" fill="${pele}"/>
    <path d="M150 -20 Q172 -10 150 20" fill="${C.pele}" />
    <path d="M60 104 Q100 92 140 60" stroke="#3a2a22" stroke-width="22" opacity="0.35" fill="none"/>`; // barba por fazer
  const orelha = `<ellipse cx="-50" cy="-40" rx="26" ry="40" fill="${C.pele2}"/>`;
  const sob = `<path d="M70 ${f(-110 + 10 * te)} Q105 ${f(-124 + 4 * te - 6 * so)} 140 ${f(-112 - 4 * te)}" stroke="#2a201c" stroke-width="12" stroke-linecap="round" fill="none"/>`;
  const olho = o.pisca ? `<path d="M100 -82 Q115 -78 130 -82" stroke="#1a1412" stroke-width="5" fill="none"/>` : `<ellipse cx="116" cy="${f(-84 + 6 * ob)}" rx="11" ry="${f(8 - 2 * te)}" fill="#f0ebe2"/><circle cx="${f(122)}" cy="${f(-84 + 7 * ob)}" r="6" fill="#1a1412"/>`;
  const boca = `<path d="M120 ${f(52 - 6 * so)} Q134 ${f(56 - 10 * so + 6 * te)} 146 ${f(50 - 4 * so)}" stroke="#5a2e28" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  const bone = `<path d="M-170 -100 Q-160 -270 20 -280 Q140 -280 170 -150 Q60 -170 -170 -100 Z" fill="${C.bone}"/><path d="M120 -170 Q230 -170 300 -130 Q220 -120 140 -128 Z" fill="#111417"/>`;
  const capuz = `<path d="M-200 120 Q-260 -60 -180 -160" stroke="${C.moletom}" stroke-width="70" fill="none" stroke-linecap="round"/>`;
  const rim = `<path d="M168 -30 Q176 -60 150 -90 L140 -150 M150 20 Q156 40 146 52 Q150 90 110 100" stroke="${luz}" stroke-width="8" fill="none" opacity="${f(lk)}"/>
    <path d="M330 420 L360 620" stroke="${luz}" stroke-width="12" opacity="${f(lk * 0.7)}"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s.toFixed(4)})">${ombro}${capuz}${pescoco}${head}${orelha}${sob}${olho}${boca}${bone}${rim}</g>`;
}

/** Mão segurando algo pela borda inferior (vista de cima/frente), pulso vindo de baixo. */
export function maoSegura(x: number, y: number, s: number, rot = 0, manga = true): string {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s.toFixed(4)})">
    ${manga ? `<rect x="-95" y="120" width="190" height="400" rx="40" fill="${C.moletom}"/><rect x="-95" y="120" width="190" height="40" fill="${C.moletom2}"/>` : ""}
    <path d="M-70 140 Q-80 40 -60 -10 L60 -10 Q80 40 70 140 Z" fill="url(#gPele)"/>
    ${[-48, -16, 16].map((dx, i) => `<rect x="${dx}" y="${-70 + i * 4}" width="30" height="90" rx="15" fill="${i === 1 ? C.pele : C.pele2}"/>`).join("")}
    <rect x="44" y="-56" width="30" height="80" rx="15" fill="${C.pele2}"/>
    <path d="M-72 40 Q-110 0 -96 -50 Q-80 -70 -60 -40 L-50 20 Z" fill="${C.pele}"/></g>`;
}

// ------------------------------------------------------------------------------------------------
// Quarto (impressora, mesa, fita) — luz de abajur quente
// ------------------------------------------------------------------------------------------------
export function quarto(t: number): string {
  const parede = `<rect x="-1500" y="-2000" width="3000" height="2000" fill="#1d1a19"/>
    <ellipse cx="-300" cy="-500" rx="1100" ry="800" fill="url(#gQuente)" opacity="0.6"/>
    <rect x="600" y="-1600" width="500" height="700" fill="#141d27"/><rect x="620" y="-1580" width="460" height="660" fill="#1c2836"/>
    ${range(6).map((i) => `<circle cx="${f(650 + rnd(i, 1) * 400)}" cy="${f(-1550 + rnd(i, 2) * 600)}" r="${f(3 + rnd(i, 3) * 6)}" fill="#e8a64a" opacity="0.6"/>`).join("")}
    <path d="M850 -1580 V-920 M620 -1250 H1080" stroke="#0f141a" stroke-width="16"/>`;
  const mesa = `<rect x="-1500" y="0" width="3000" height="80" fill="#5a3e2c"/><rect x="-1500" y="80" width="3000" height="1500" fill="#2a1f18"/>
    <rect x="-1500" y="-6" width="3000" height="12" fill="#7a5a40"/>`;
  const abajur = `<g transform="translate(-700 0)"><rect x="-90" y="-20" width="180" height="20" rx="8" fill="#2a2a2a"/><path d="M0 -20 L60 -400 L-40 -560" stroke="#2f2f2f" stroke-width="18" fill="none"/>
    <path d="M-180 -500 L-20 -660 L60 -540 L-100 -380 Z" fill="#3a3a3a"/><ellipse cx="-40" cy="-440" rx="70" ry="30" fill="#ffe8b0" opacity="0.9" transform="rotate(-40 -40 -440)"/>
    <ellipse cx="200" cy="-10" rx="600" ry="140" fill="#ffd89a" opacity="0.22" filter="url(#blur40)"/></g>`;
  void t;
  return `${parede}${mesa}${abajur}`;
}
/** Impressora jato de tinta comum, centrada em x, apoiada em y. `sai`: 0…1 quanto da folha saiu. */
export function impressora(x: number, y: number, s: number, sai: number, t: number, conteudo: string): string {
  const vib = sai > 0 && sai < 1 ? 2 * Math.sin(t * 60) : 0;
  return `<g transform="translate(${f(x)} ${f(y + vib)}) scale(${s.toFixed(4)})">
    <ellipse cx="0" cy="0" rx="560" ry="50" fill="#000" opacity="0.5" filter="url(#blur20)"/>
    <rect x="-180" y="-560" width="360" height="200" fill="${C.papel}" transform="rotate(-8)"/>
    <path d="M-500 -340 Q-500 -420 -420 -420 H420 Q500 -420 500 -340 V-20 Q500 0 480 0 H-480 Q-500 0 -500 -20 Z" fill="#cfd2d0"/>
    <path d="M-500 -340 Q-500 -420 -420 -420 H420 Q500 -420 500 -340 V-300 H-500 Z" fill="#e4e6e4"/>
    <rect x="-380" y="-200" width="760" height="30" rx="10" fill="#1d2023"/>
    <circle cx="400" cy="-360" r="16" fill="${sai > 0 && sai < 1 ? "#5ad18a" : "#2e5a40"}"/>
    <g transform="translate(0 ${f(-185 + 420 * sai)})"><g transform="translate(0 -210)">${`<rect x="-330" y="0" width="660" height="460" fill="${C.papel}"/>`}${conteudo}</g></g>
    <rect x="-420" y="-185" width="840" height="200" fill="#bfc3c1"/><rect x="-420" y="-185" width="840" height="12" fill="#a3a8a6"/>
  </g>`;
}

// ------------------------------------------------------------------------------------------------
// Por dentro do caixa: o caminho da nota (corte), sensores
// ------------------------------------------------------------------------------------------------
/** Rolete (cilindro) girando. */
export const rolete = (x: number, y: number, r: number, ang: number) =>
  `<g transform="translate(${f(x)} ${f(y)})"><circle r="${r}" fill="#2a3036"/><circle r="${f(r * 0.86)}" fill="#3e474e"/><g transform="rotate(${f(ang)})">${range(6).map((i) => `<path d="M0 0 L${f(r * 0.8)} 0" stroke="#59646b" stroke-width="5" transform="rotate(${i * 60})"/>`).join("")}</g><circle r="${f(r * 0.2)}" fill="#8b969c"/></g>`;
/** Fundo do interior (escuro, metálico, com placas e cabos). */
export function interior(t: number): string {
  void t;
  return `<rect x="-3000" y="-3000" width="6000" height="6000" fill="url(#gDentro)"/>
    ${range(18).map((i) => `<rect x="${-2400 + i * 280}" y="-2400" width="6" height="4800" fill="#1a2227"/>`).join("")}
    ${range(5).map((i) => `<path d="M-3000 ${-900 + i * 420} C-1000 ${-980 + i * 420} 1000 ${-820 + i * 420} 3000 ${-900 + i * 420}" stroke="${["#6b2f2a", "#2f4a6b", "#5a5a2a", "#2a5a46", "#4a3a5a"][i]}" stroke-width="14" fill="none" opacity="0.5"/>`).join("")}
    ${range(10).map((i) => `<rect x="${f(-2200 + rnd(i, 5) * 4200)}" y="${f(-1800 + rnd(i, 6) * 3400)}" width="${f(120 + rnd(i, 7) * 260)}" height="${f(80 + rnd(i, 8) * 160)}" rx="8" fill="#1b4a34" opacity="0.35"/>`).join("")}`;
}
/** Trilho horizontal (y), de x0 a x1, com pares de roletes. `ang`: rotação dos roletes. */
export function trilho(x0: number, x1: number, y: number, ang: number): string {
  const pares = range(Math.floor((x1 - x0) / 420) + 1).map((i) => { const x = x0 + 120 + i * 420; return x > x1 ? "" : rolete(x, y - 60, 52, ang) + rolete(x, y + 60, 52, -ang); }).join("");
  return `<rect x="${x0}" y="${y - 14}" width="${x1 - x0}" height="6" fill="#59646b"/><rect x="${x0}" y="${y + 8}" width="${x1 - x0}" height="6" fill="#59646b"/>${pares}`;
}
/** Etiqueta técnica (minúscula, fina) com linha até o ponto. */
export function etiqueta(x: number, y: number, tx: number, ty: number, s: string, k = 1, cor = "#d8e0e3", size = 66): string {
  if (k <= 0.001) return "";
  const len = Math.hypot(tx - x, ty - y);
  return `<g opacity="${f(clamp(k * 1.5))}"><path d="M${f(x)} ${f(y)} L${f(tx)} ${f(ty)}" stroke="${cor}" stroke-width="${f(size / 14)}" stroke-dasharray="${f(len)}" stroke-dashoffset="${f(len * (1 - clamp(k)))}"/>
    <circle cx="${f(x)}" cy="${f(y)}" r="9" fill="${cor}"/>
    <text x="${f(tx)}" y="${f(ty - 18)}" font-family="Inter" font-weight="600" font-size="${size}" fill="${cor}" text-anchor="middle">${s}</text></g>`;
}
/** Lâmpada UV (tubo) acima do trilho, intensidade k. */
export function lampadaUV(x: number, y: number, k: number): string {
  return `<g><rect x="${x - 230}" y="${y - 40}" width="460" height="80" rx="40" fill="#2a2440"/><rect x="${x - 200}" y="${y - 18}" width="400" height="36" rx="18" fill="${mix("#3a3450", "#d9ccff", k)}"/>
    <ellipse cx="${x}" cy="${y + 220}" rx="${f(420)}" ry="${f(300)}" fill="url(#gUV)" opacity="${f(k)}"/>
    <path d="M${x - 200} ${y + 20} L${x - 330} ${y + 420} H${x + 330} L${x + 200} ${y + 20} Z" fill="${C.uv}" opacity="${f(0.22 * k)}"/></g>`;
}
/** Cabeçote magnético (bloco com bobina) sob o trilho. */
export function cabecote(x: number, y: number, k: number): string {
  return `<g transform="translate(${x} ${y})"><rect x="-120" y="0" width="240" height="160" rx="12" fill="#3a434a"/><rect x="-60" y="-20" width="120" height="30" rx="6" fill="#9aa5ab"/>
    ${range(8).map((i) => `<path d="M${-80 + i * 20} 40 v90" stroke="#b8763a" stroke-width="10"/>`).join("")}
    <rect x="-60" y="-20" width="120" height="30" rx="6" fill="#ffb35a" opacity="${f(0.7 * k)}"/><ellipse cx="0" cy="-10" rx="160" ry="60" fill="#ffb35a" opacity="${f(0.3 * k)}" filter="url(#blur20)"/></g>`;
}
/** Câmera infravermelha (lente) apontada para baixo; flash k. */
export function cameraIR(x: number, y: number, k: number): string {
  return `<g transform="translate(${x} ${y})"><rect x="-150" y="-120" width="300" height="160" rx="16" fill="#2b3237"/><circle cx="0" cy="40" r="70" fill="#14181b"/><circle cx="0" cy="40" r="46" fill="#2a1416"/><circle cx="-14" cy="26" r="12" fill="#fff" opacity="0.25"/>
    ${range(8).map((i) => `<circle cx="${f(95 * Math.cos(i * 0.785))}" cy="${f(40 + 95 * Math.sin(i * 0.785) * 0.4)}" r="10" fill="${mix("#3a1a1c", "#ff5a4a", k)}"/>`).join("")}
    <path d="M-200 110 L-420 700 H420 L200 110 Z" fill="${C.ir}" opacity="${f(0.3 * k)}"/></g>`;
}

// ------------------------------------------------------------------------------------------------
// Camadas de tela (coordenadas 1080×1920, por cima de tudo)
// ------------------------------------------------------------------------------------------------
/** Legenda: UMA palavra, minúscula, branca, pequena. */
export function legenda(w: string, k = 1, y = 1330): string {
  if (!w || k <= 0) return "";
  const s = w.toLowerCase().replace(/[.,!?:;…"]+$/g, "").replace(/^["“]/, "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const pop = 1 + 0.06 * (1 - clamp(k * 3));
  return `<g transform="translate(540 ${y}) scale(${pop.toFixed(3)})"><text x="0" y="0" font-family="Inter" font-weight="700" font-size="62" fill="#000" opacity="0.55" text-anchor="middle" filter="url(#blur8)">${s}</text>
    <text x="0" y="0" font-family="Inter" font-weight="700" font-size="62" fill="#ffffff" text-anchor="middle">${s}</text></g>`;
}
/** Selo de resultado (✕ vermelho / ✓ verde) no centro, k 0…1. */
export function selo(ok: boolean, k: number, x = 540, y = 760): string {
  if (k <= 0) return "";
  const sc = 0.6 + 0.4 * ease(k * 2) + 0.08 * Math.sin(clamp(k * 2) * Math.PI);
  const cor = ok ? C.verde : C.vermelho;
  const marca = ok ? `<path d="M-60 0 L-15 45 L70 -50" stroke="#fff" stroke-width="26" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M-50 -50 L50 50 M50 -50 L-50 50" stroke="#fff" stroke-width="26" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${sc.toFixed(3)})" opacity="${f(clamp(k * 3))}"><circle r="140" fill="${cor}" opacity="0.35" filter="url(#blur20)"/><circle r="110" fill="${cor}"/>${marca}</g>`;
}
/** Rótulo pequeno em cima (ex.: "papel comum" / "dinheiro"). */
export const rot = (x: number, y: number, s: string, k = 1, cor = "#e6ecee", size = 46) =>
  k <= 0 ? "" : `<g opacity="${f(clamp(k))}">${txt(x, y, s, size, cor, 'font-weight="600"')}</g>`;
/** Onda/gráfico de leitura do sensor numa caixinha de osciloscópio. `dados(u)` → -1…1; `k`: quanto já foi desenhado. */
export function osciloscopio(x: number, y: number, w: number, h: number, dados: (u: number) => number, k: number, cor: string, titulo: string): string {
  let d = "";
  const n = 160;
  for (let i = 0; i <= n * clamp(k); i++) { const u = i / n; d += `${i ? "L" : "M"}${f(x + 20 + u * (w - 40))} ${f(y + h / 2 - dados(u) * (h * 0.38))} `; }
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#0a1115" stroke="#33434c" stroke-width="4"/>
    ${range(8).map((i) => `<path d="M${f(x + (i + 1) * w / 9)} ${y + 10} V${y + h - 10}" stroke="#16242b" stroke-width="2"/>`).join("")}
    <path d="M${x + 10} ${y + h / 2} H${x + w - 10}" stroke="#1d2e36" stroke-width="2"/>
    <path d="${d}" stroke="${cor}" stroke-width="6" fill="none" stroke-linejoin="round"/>
    <text x="${x + 24}" y="${y + 50}" font-family="Inter" font-weight="600" font-size="34" fill="#8fa3ab">${titulo}</text></g>`;
}
/** Escurece tudo (transição). */
export const preto = (k: number) => (k <= 0 ? "" : `<rect width="${W}" height="${H}" fill="#000" opacity="${f(clamp(k))}"/>`);
/** Flash colorido. */
export const flash = (k: number, cor = "#fff") => (k <= 0 ? "" : `<rect width="${W}" height="${H}" fill="${cor}" opacity="${f(clamp(k))}"/>`);
export { txt, mono };
