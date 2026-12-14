/**
 * Teste de estilo "pintado" (5 s, sem áudio): personagem 2D simples (cabeça redonda, olhos de ponto, cor chapada)
 * sobre cenário rico (luz de janela, raios, profundidade com desfoque, reflexo no piso) + queda com FÍSICA de verdade
 * (boneco de pano por Verlet: gravidade, colisão com o caixa e com o chão).
 * Mundo: chão em y = 0; 1 m ≈ 885 un. (pessoa 1,75 m ≈ 1550 un.).
 */
import { DEFS, H, W, cam, clamp, ease, f, lerp } from "../engine/arte_caixa";
import { DEFS_IMA, ima } from "../engine/arte_ima";

type V2 = [number, number];
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const S = 1.55, G = 8700, ATMX = 420, ATM_L = ATMX - 300; // caixa e sua face esquerda (parede para a física)
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- esqueleto
const J = ["cab", "pes", "qua", "coE", "maE", "coD", "maD", "joE", "peE", "joD", "peD"] as const;
type Jn = (typeof J)[number]; type Corpo = Record<Jn, V2>;
const LEN = { cab: 125, tronco: 310, bra: 200, ant: 185, cox: 245, can: 240 };
const P = (o: V2, a: number, l: number): V2 => [o[0] + l * Math.sin((a * Math.PI) / 180), o[1] + l * Math.cos((a * Math.PI) / 180)];
interface Pose { x: number; lean?: number; cab?: number; bE?: [number, number]; bD?: [number, number]; pE?: [number, number]; pD?: [number, number]; desce?: number }
/** Pose por ângulos (0 = para baixo, + gira para a direita/frente) → juntas no mundo. */
function pose(o: Pose): Corpo {
  const s = S, qua: V2 = [o.x, -480 * s + (o.desce ?? 0)];
  const pes = P(qua, 180 + (o.lean ?? 0), LEN.tronco * s), cab = P(pes, 180 + (o.lean ?? 0) + (o.cab ?? 0), LEN.cab * s);
  const [e0, e1] = o.bE ?? [-6, 10], [d0, d1] = o.bD ?? [6, 12], [pe0, pe1] = o.pE ?? [-3, 0], [pd0, pd1] = o.pD ?? [3, 0];
  const coE = P(pes, e0, LEN.bra * s), coD = P(pes, d0, LEN.bra * s), joE = P(qua, pe0, LEN.cox * s), joD = P(qua, pd0, LEN.cox * s);
  return { cab, pes, qua, coE, maE: P(coE, e0 + e1, LEN.ant * s), coD, maD: P(coD, d0 + d1, LEN.ant * s), joE, peE: P(joE, pe0 + pe1, LEN.can * s), joD, peD: P(joD, pd0 + pd1, LEN.can * s) };
}
// ---------------------------------------------------------------- física (Verlet)
const BAST: [Jn, Jn, number?][] = [["cab", "pes"], ["pes", "qua"], ["pes", "coE"], ["coE", "maE"], ["pes", "coD"], ["coD", "maD"], ["qua", "joE"], ["joE", "peE"], ["qua", "joD"], ["joD", "peD"],
  ["cab", "qua", 0.6], ["joE", "joD", 0.2], ["coE", "qua", 0.05], ["coD", "qua", 0.05]]; // os últimos: rigidez parcial (não deixa dobrar demais)
function simular(c0: Corpo, v0: V2, t0: number, t1: number, ima: (t: number) => V2 | null, fps = 30): Corpo[] {
  const dt = 1 / 480, n = Math.round((t1 - t0) * fps) + 1;
  const pos = Object.fromEntries(J.map((j) => [j, [...c0[j]] as V2])) as Corpo, ant = Object.fromEntries(J.map((j) => [j, [c0[j][0] - v0[0] * dt, c0[j][1] - v0[1] * dt] as V2])) as Corpo;
  const L = BAST.map(([a, b]) => Math.hypot(c0[a][0] - c0[b][0], c0[a][1] - c0[b][1]));
  const out: Corpo[] = []; let t = t0, prox = t0;
  while (out.length < n) {
    if (t >= prox - 1e-9) { out.push(Object.fromEntries(J.map((j) => [j, [...pos[j]] as V2])) as Corpo); prox += 1 / fps; }
    for (const j of J) { const p = pos[j], a = ant[j], vx = (p[0] - a[0]) * 0.999, vy = (p[1] - a[1]) * 0.999; ant[j] = [p[0], p[1]]; p[0] += vx; p[1] += vy + G * dt * dt; }
    const m = ima(t);
    for (let it = 0; it < 12; it++) {
      BAST.forEach(([a, b, k = 1], i) => { const pa = pos[a], pb = pos[b], dx = pb[0] - pa[0], dy = pb[1] - pa[1], d = Math.hypot(dx, dy) || 1, e = ((d - L[i]) / d) * 0.5 * k; pa[0] += dx * e; pa[1] += dy * e; pb[0] -= dx * e; pb[1] -= dy * e; });
      if (m) { pos.maE = [m[0] - 20, m[1] + 10]; pos.maD = [m[0] + 10, m[1] - 10]; } // mãos presas no ímã até soltar
      for (const j of J) {
        const p = pos[j], r = j === "cab" ? 105 * S : 22 * S;
        if (p[1] > -r) { p[1] = -r; const a = ant[j]; a[0] = p[0] - (p[0] - a[0]) * 0.55; a[1] = p[1] + (p[1] - a[1]) * 0.25; } // chão: atrito e quique pequeno
        if (p[0] > ATM_L - r && p[1] < -60) { p[0] = ATM_L - r; const a = ant[j]; a[0] = p[0] + (p[0] - a[0]) * 0.35; } // bate no caixa e volta
      }
    }
    t += dt;
  }
  return out;
}
// ---------------------------------------------------------------- desenho do personagem (a partir das juntas)
const PELE = "#e0a37a", PELE2 = "#c4865f", CAMISA = "#2f7fc4", CAMISA2 = "#25679f", CALCA = "#2e3a55", CABELO = "#2b1d16";
function membro(a: V2, b: V2, w: number, cor: string) { return `<path d="M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])}" stroke="${cor}" stroke-width="${f(w)}" stroke-linecap="round"/>`; }
function personagem(c: Corpo, ex: "neutro" | "foco" | "susto" | "tonto" | "dor" = "neutro", pisc = false): string {
  const s = S, braco = (o: V2, co: V2, ma: V2, cor: string, pele: string) => membro(o, co, 58 * s, cor) + membro(co, ma, 44 * s, pele) + membro(o, P(o, Math.atan2(co[0] - o[0], co[1] - o[1]) * 180 / Math.PI, 95 * s), 62 * s, cor) + `<circle cx="${f(ma[0])}" cy="${f(ma[1])}" r="${f(28 * s)}" fill="${pele}"/>`;
  const perna = (q: V2, jo: V2, pe: V2, cor: string, dir: number) => membro(q, jo, 66 * s, cor) + membro(jo, pe, 58 * s, cor) + `<path d="M${f(pe[0] - 30 * s)} ${f(pe[1] - 10 * s)} h${f((70 + 20 * dir) * s)} a${f(22 * s)} ${f(22 * s)} 0 0 1 0 ${f(30 * s)} h${f(-(70 + 20 * dir) * s)} z" fill="#f1f1ee"/>`;
  // tronco: cápsula larga do pescoço ao quadril
  const tronco = membro(c.pes, c.qua, 150 * s, CAMISA) + membro([c.pes[0] + 30 * s, c.pes[1]], [c.qua[0] + 30 * s, c.qua[1]], 60 * s, CAMISA2) + membro(c.qua, [lerp(c.qua[0], c.pes[0], 0.22), lerp(c.qua[1], c.pes[1], 0.22)], 150 * s, CALCA);
  // cabeça: rosto vira para onde o corpo "olha" (frente = +x do tronco)
  const ang = (Math.atan2(c.cab[0] - c.pes[0], -(c.cab[1] - c.pes[1])) * 180) / Math.PI, R = 105 * s;
  const olho = (dx: number) => ex === "tonto" ? `<path d="M${dx - 9} -9 l18 18 M${dx + 9} -9 l-18 18" stroke="#2a1d16" stroke-width="6" stroke-linecap="round"/>` : pisc ? `<path d="M${dx - 10} 0 h20" stroke="#2a1d16" stroke-width="6" stroke-linecap="round"/>` : `<ellipse cx="${dx}" cy="0" rx="${ex === "susto" ? 9 : 7.5}" ry="${ex === "susto" ? 11 : 9.5}" fill="#2a1d16"/>`;
  const sob = ex === "foco" ? `<path d="M10 -32 l30 8 M58 -26 l28 -4" stroke="#2a1d16" stroke-width="7" stroke-linecap="round"/>` : ex === "susto" ? `<path d="M10 -42 q16 -10 30 -2 M58 -40 q14 -8 28 0" stroke="#2a1d16" stroke-width="7" fill="none" stroke-linecap="round"/>` : ex === "dor" ? `<path d="M10 -26 l30 -8 M58 -32 l28 8" stroke="#2a1d16" stroke-width="7" stroke-linecap="round"/>` : `<path d="M10 -34 h30 M58 -34 h28" stroke="#2a1d16" stroke-width="6" stroke-linecap="round"/>`;
  const boca = ex === "susto" || ex === "dor" ? `<ellipse cx="58" cy="52" rx="13" ry="${ex === "dor" ? 8 : 16}" fill="#5a221c"/>` : ex === "tonto" ? `<path d="M40 54 q10 -8 20 0 q10 8 20 0" stroke="#5a221c" stroke-width="6" fill="none"/>` : `<path d="M44 50 q16 8 30 0" stroke="#5a221c" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  const cabeca = `<g transform="translate(${f(c.cab[0])} ${f(c.cab[1])}) rotate(${f(ang)}) scale(${s})">
    <circle cx="0" cy="0" r="105" fill="${PELE}"/><path d="M60 -80 A105 105 0 0 1 60 80 A120 120 0 0 0 60 -80 Z" fill="${PELE2}" opacity="0.5"/>
    <path d="M-104 6 Q-112 -96 -4 -108 Q86 -112 100 -40 Q70 -70 20 -66 Q-30 -60 -50 -30 Q-70 -10 -104 6 Z" fill="${CABELO}"/>
    <ellipse cx="-30" cy="10" rx="16" ry="22" fill="${PELE2}"/>${olho(22)}${olho(80)}${sob}<path d="M96 10 q12 14 -2 22" stroke="${PELE2}" stroke-width="7" fill="none" stroke-linecap="round"/>${boca}</g>`;
  const sombra = `<ellipse cx="${f((c.peE[0] + c.peD[0]) / 2)}" cy="6" rx="${f(220 * s)}" ry="${f(26 * s)}" fill="#000" opacity="${f(0.28 * clamp(1 - (-(c.qua[1]) - 480 * S) / 900))}" filter="url(#blur8)"/>`;
  return sombra + braco(c.pes, c.coE, c.maE, CAMISA2, PELE2) + perna(c.qua, c.joE, c.peE, "#26304a", 1) + tronco + perna(c.qua, c.joD, c.peD, CALCA, 1) + cabeca + braco(c.pes, c.coD, c.maD, CAMISA, PELE);
}
// ---------------------------------------------------------------- cenário pintado
const DEFS_P = `<defs>
<linearGradient id="pParede" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9d6b8"/><stop offset="1" stop-color="#cdb28c"/></linearGradient>
<linearGradient id="pPiso" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9a07f"/><stop offset="1" stop-color="#8d7458"/></linearGradient>
<linearGradient id="pCeu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc3ea"/><stop offset="0.7" stop-color="#dbeaf0"/><stop offset="1" stop-color="#f6e2b6"/></linearGradient>
<linearGradient id="pRaio" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2c8" stop-opacity="0.75"/><stop offset="1" stop-color="#fff2c8" stop-opacity="0"/></linearGradient>
<linearGradient id="pAtm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4c5560"/><stop offset="0.25" stop-color="#7f8a95"/><stop offset="0.6" stop-color="#5d6772"/><stop offset="1" stop-color="#3a414a"/></linearGradient>
<radialGradient id="pTela" cx="0.5" cy="0.5" r="0.7"><stop offset="0" stop-color="#7fe6f2"/><stop offset="1" stop-color="#1f8ea6"/></radialGradient>
<radialGradient id="pVin" cx="0.5" cy="0.45" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a0f05" stop-opacity="0.55"/></radialGradient>
<filter id="pBlur3"><feGaussianBlur stdDeviation="3"/></filter><filter id="pBlur14"><feGaussianBlur stdDeviation="14"/></filter><filter id="pBlur30"><feGaussianBlur stdDeviation="30"/></filter></defs>`;
function caixaP(x: number, k: number): string {
  return `<g transform="translate(${x} 0)">
    <rect x="-300" y="-1560" width="600" height="1560" rx="18" fill="url(#pAtm)"/><rect x="-310" y="-1640" width="620" height="130" rx="14" fill="#23272c"/><rect x="-310" y="-1520" width="620" height="12" fill="#ff8a2a"/>
    <rect x="-210" y="-1430" width="420" height="300" rx="16" fill="#1e2428"/><rect x="-190" y="-1410" width="380" height="260" rx="10" fill="url(#pTela)"/>
    <rect x="-190" y="-1410" width="380" height="260" rx="10" fill="#bff6ff" opacity="${f(0.2 + 0.1 * Math.sin(k * 3))}" filter="url(#pBlur14)"/>
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${-95 + (i % 3) * 66}" y="${-1060 + Math.floor(i / 3) * 52}" width="54" height="38" rx="7" fill="#e7ebee"/>`).join("")}
    <rect x="-160" y="-790" width="320" height="44" rx="8" fill="#15191c"/><rect x="-300" y="-1560" width="40" height="1560" fill="#fff" opacity="0.10"/>
    <rect x="-300" y="-40" width="600" height="40" fill="#20242a"/></g>`;
}
function fundo(t: number): string {
  const raios = Array.from({ length: 4 }, (_, i) => `<path d="M${-1900 + i * 170} -2500 L${-1500 + i * 170} -2500 L${200 + i * 260} 0 L${-260 + i * 260} 0 Z" fill="url(#pRaio)" opacity="${f(0.35 + 0.1 * Math.sin(t * 0.8 + i))}"/>`).join("");
  const poeira = Array.from({ length: 26 }, (_, i) => { const x = -1500 + rnd(i, 1) * 1900 + 40 * Math.sin(t * 0.6 + i), y = -2200 + ((rnd(i, 2) * 2200 + t * 40 * (0.5 + rnd(i, 3))) % 2200); return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(4 + rnd(i, 4) * 6)}" fill="#fff7dc" opacity="${f(0.35 + 0.4 * rnd(i, 5))}"/>`; }).join("");
  const longe = `<g filter="url(#pBlur14)">
    <rect x="-4000" y="-3200" width="8000" height="3200" fill="url(#pParede)"/>
    <rect x="-2300" y="-2700" width="1300" height="2100" fill="url(#pCeu)"/>
    ${Array.from({ length: 6 }, (_, i) => `<circle cx="${-2200 + i * 230}" cy="${-1050 - rnd(i, 7) * 260}" r="${200 + rnd(i, 8) * 120}" fill="${["#6f9a55", "#5c8a48", "#83a960"][i % 3]}"/>`).join("")}
    <rect x="-2340" y="-2740" width="1380" height="60" fill="#f3e6cf"/><rect x="-2340" y="-640" width="1380" height="70" fill="#f3e6cf"/><rect x="-1680" y="-2700" width="40" height="2100" fill="#f3e6cf"/>
    <rect x="1250" y="-2300" width="700" height="460" rx="10" fill="#ff7a1a"/><text x="1600" y="-2100" font-family="Inter" font-weight="900" font-size="150" fill="#fff" text-anchor="middle">EXPLICA</text><text x="1600" y="-1930" font-family="Inter" font-weight="900" font-size="150" fill="#fff" text-anchor="middle">AÍ!</text>
    <rect x="-4000" y="-420" width="8000" height="420" fill="#b89a74"/>${caixaP(1250, t + 1)}</g>`;
  const piso = `<rect x="-4000" y="0" width="8000" height="2600" fill="url(#pPiso)"/>${Array.from({ length: 9 }, (_, i) => `<path d="M-4000 ${f(20 + i * i * 22)} H4000" stroke="#a48a69" stroke-width="5" opacity="0.6"/>`).join("")}
    ${Array.from({ length: 17 }, (_, i) => `<path d="M${-4000 + i * 500} 0 L${-6000 + i * 750} 2600" stroke="#a48a69" stroke-width="5" opacity="0.5"/>`).join("")}
    <g transform="translate(0 0) scale(1 -0.55)" opacity="0.22" filter="url(#pBlur14)">${caixaP(ATMX, t)}</g>
    <path d="M-2300 0 L-1000 0 L200 1200 L-1500 1200 Z" fill="#fff2c8" opacity="0.22" filter="url(#pBlur30)"/>`;
  return longe + piso + raios + `<g opacity="0.8">${poeira}</g>`;
}
const frente = (t: number) => `<g filter="url(#pBlur30)">${Array.from({ length: 6 }, (_, i) => `<path d="M${2100 + i * 40} 900 Q${1700 + i * 90} ${-200 - i * 80} ${1500 + i * 130} ${-900 - i * 100}" stroke="${i % 2 ? "#2f5a2a" : "#3d6e33"}" stroke-width="120" fill="none" stroke-linecap="round" transform="rotate(${f(2 * Math.sin(t + i))} 2100 900)"/>`).join("")}</g>`;

export function episode() {
  const D = 5, tParou = 1.35, tPuxa = 1.75, tBate = 2.0;
  const xFim = ATM_L - 330 * S - 560; // onde ele para (o ímã fica entre ele e o caixa)
  const ALVO: V2 = [ATM_L - 210, -1080]; // centro do ímã grudado (pontas encostam na face do caixa)
  const poseAndando = (t: number): Corpo => {
    const u = ease(lin(t, 0, tParou)), x = lerp(xFim - 900, xFim, u), sw = Math.sin(t * 9) * (1 - lin(t, tParou - 0.3, tParou)), lev = ease(lin(t, tParou - 0.1, tPuxa));
    return pose({ x, lean: 4 + 6 * lev, cab: -4, desce: -18 * Math.abs(sw), bE: [lerp(40, 70, lev), lerp(60, 25, lev)], bD: [lerp(30, 64, lev), lerp(68, 30, lev)], pE: [-22 * sw, 26 * Math.max(0, sw)], pD: [22 * sw, 26 * Math.max(0, -sw)] });
  };
  const maos = (c: Corpo): V2 => [(c.maE[0] + c.maD[0]) / 2, (c.maE[1] + c.maD[1]) / 2];
  const c0 = poseAndando(tPuxa), m0 = maos(c0), MS = 0.68;
  const imaPos = (t: number): V2 => { const u = lin(t, tPuxa, tBate), e3 = u * u * u; return [lerp(m0[0] + 250, ALVO[0], e3), lerp(m0[1], ALVO[1], e3)]; };
  const sim = simular(c0, [0, 0], tPuxa, D, (t) => (t < tBate + 0.04 ? [imaPos(t)[0] - 250, imaPos(t)[1]] : null));
  const corpo = (t: number) => (t < tPuxa ? poseAndando(t) : sim[Math.min(sim.length - 1, Math.round((t - tPuxa) * 30))]);
  const draw = (t: number) => {
    const c = corpo(t), ip = t < tPuxa ? ([maos(c)[0] + 250, maos(c)[1]] as V2) : t < tBate ? imaPos(t) : ALVO;
    const vib = t > tBate ? 10 * Math.exp(-(t - tBate) * 10) * Math.sin((t - tBate) * 80) : 0;
    const ex = t < tPuxa - 0.3 ? "neutro" : t < tBate ? "foco" : t < 3.4 ? "susto" : t < 4.3 ? "dor" : "tonto";
    const mundo = fundo(t) + caixaP(ATMX, t) + ima(ip[0] + vib, ip[1], MS, -90) + personagem(c, ex, Math.abs(t - 0.8) < 0.05) + frente(t);
    const punch = t > tBate ? 26 * Math.exp(-(t - tBate) * 9) * Math.sin((t - tBate) * 60) : 0;
    const hd = c.cab;
    let cx, cy, z;
    if (t < tPuxa) { const u = ease(lin(t, 0, tPuxa)); cx = lerp(xFim - 150, xFim + 520, u); cy = -1000; z = 0.52; }
    else if (t < 3.6) { const u = ease(lin(t, tPuxa, 3.6)); cx = lerp(xFim + 520, xFim + 420, u) + punch; cy = lerp(-1000, -760, u); z = lerp(0.52, 0.58, u); }
    else { const u = ease(lin(t, 3.6, 4.0)); cx = lerp(xFim + 420, hd[0] + 60, u); cy = lerp(-760, hd[1] - 80, u); z = lerp(0.58, 1.5, u); }
    return cam(mundo, cx, cy, z) + `<rect width="${W}" height="${H}" fill="url(#pVin)"/>` + (t > tBate && t < tBate + 0.1 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${f(0.35 * (1 - (t - tBate) / 0.1))}"/>` : "");
  };
  return { title: "teste pintado", duration: D, planos: [{ a: 0, b: D, nome: "teste pintado", draw }], palavras: [], sfx: [], voices: [], music: [] };
}
export function quadro(ep: ReturnType<typeof episode>, t: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}${DEFS_IMA}${DEFS_P}<rect width="${W}" height="${H}" fill="#cdb28c"/>${ep.planos[0].draw(t)}</svg>`;
}
