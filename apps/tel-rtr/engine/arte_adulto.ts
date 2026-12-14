/**
 * Boneco 2D "adulto" (teste de estilo): proporção ~7,5 cabeças, ombros estreitos, braços finos, rosto simples,
 * cores chapadas com um tom de sombra (luz da esquerda). Identidade do Téo: camiseta azul, jeans, cabelo castanho.
 * Unidades: pé em (0,0), altura 1000 × s. Ângulos: 0 = para baixo, positivo gira para +x (direita da tela).
 */
import { f } from "./arte_caixa";

export interface PoseA {
  bracoE?: [number, number]; bracoD?: [number, number]; // [ombro, cotovelo relativo]
  pernaE?: [number, number]; pernaD?: [number, number]; // [quadril, joelho relativo]
  tronco?: number; cabeca?: number; vira?: number; // vira: -1 olha p/ esquerda … 1 p/ direita
  expr?: "neutro" | "foco" | "surpresa" | "sorriso"; piscar?: boolean;
  camisa?: string; camisa2?: string; pele?: string; pele2?: string; cabelo?: string;
}
const P = (x: number, y: number, a: number, l: number): [number, number] => [x + l * Math.sin((a * Math.PI) / 180), y + l * Math.cos((a * Math.PI) / 180)];
/** Membro: cápsula de a até b com largura w0→w1 e lado de sombra. */
function membro(a: [number, number], b: [number, number], w0: number, w1: number, cor: string, cor2: string): string {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const p = (q: [number, number], w: number, s: number) => `${f(q[0] + nx * w * s)} ${f(q[1] + ny * w * s)}`;
  const corpo = `<path d="M${p(a, w0 / 2, 1)} L${p(b, w1 / 2, 1)} L${p(b, w1 / 2, -1)} L${p(a, w0 / 2, -1)} Z" fill="${cor}"/>`;
  const lado = nx > 0 ? 1 : -1; // sombra no lado direito (+x)
  const sombra = `<path d="M${p(a, w0 / 2, lado)} L${p(b, w1 / 2, lado)} L${p(b, w1 * 0.1, lado)} L${p(a, w0 * 0.1, lado)} Z" fill="${cor2}"/>`;
  return corpo + sombra + `<circle cx="${f(a[0])}" cy="${f(a[1])}" r="${f(w0 / 2)}" fill="${cor}"/><circle cx="${f(b[0])}" cy="${f(b[1])}" r="${f(w1 / 2)}" fill="${cor}"/>`;
}

/** Desenha o boneco; devolve o SVG e a posição das mãos (coordenadas do mundo) para segurar objetos. */
export function adulto(x: number, y: number, s: number, o: PoseA = {}): { svg: string; mE: [number, number]; mD: [number, number] } {
  const pele = o.pele ?? "#d29a74", pele2 = o.pele2 ?? "#b47e5c", cam = o.camisa ?? "#3d78b8", cam2 = o.camisa2 ?? "#2f5f93";
  const jeans = "#3b4f72", jeans2 = "#2f3f5c", tenis = "#2b2f36", cab = o.cabelo ?? "#5a3a26";
  const tr = o.tronco ?? 0, v = o.vira ?? 0, ex = o.expr ?? "neutro";
  const [bEo, bEc] = o.bracoE ?? [-4, 6], [bDo, bDc] = o.bracoD ?? [4, -6];
  const [pEq, pEj] = o.pernaE ?? [-2, 0], [pDq, pDj] = o.pernaD ?? [2, 0];
  // pernas
  const qE: [number, number] = [-40, -470], qD: [number, number] = [40, -470];
  const jE = P(qE[0], qE[1], pEq, 240), jD = P(qD[0], qD[1], pDq, 240), tE = P(jE[0], jE[1], pEq + pEj, 215), tD = P(jD[0], jD[1], pDq + pDj, 215);
  const pe = (p: [number, number], l: number) => `<path d="M${f(p[0] - 30 + l * 4)} ${f(p[1] - 22)} Q${f(p[0] - 32)} ${f(p[1] + 4)} ${f(p[0] - 20)} ${f(p[1] + 6)} L${f(p[0] + 34 + l * 18)} ${f(p[1] + 6)} Q${f(p[0] + 44 + l * 18)} ${f(p[1] - 8)} ${f(p[0] + 20)} ${f(p[1] - 22)} Z" fill="${tenis}"/>`;
  const pernas = membro(qE, jE, 70, 58, jeans, jeans2) + membro(jE, tE, 58, 50, jeans, jeans2) + pe(tE, v < 0 ? -1 : 1) +
    membro(qD, jD, 70, 58, jeans, jeans2) + membro(jD, tD, 58, 50, jeans, jeans2) + pe(tD, v < 0 ? -1 : 1);
  // tronco (camiseta) — gira em torno do quadril
  const ombE: [number, number] = [-80, -790], ombD: [number, number] = [80, -790];
  const torso = `<path d="M-74 -470 Q-80 -640 -92 -770 Q-60 -812 0 -812 Q60 -812 92 -770 Q80 -640 74 -470 Z" fill="${cam}"/>
    <path d="M20 -810 Q60 -812 92 -770 Q80 -640 74 -470 L36 -470 Q60 -640 20 -810 Z" fill="${cam2}"/>
    <path d="M-26 -810 Q0 -790 26 -810" stroke="${cam2}" stroke-width="7" fill="none"/>
    <rect x="-76" y="-486" width="152" height="22" rx="6" fill="#3a2e28"/>`;
  // braços (calculados no espaço do tronco e depois girados junto)
  const cE = P(ombE[0], ombE[1], bEo, 185), cD = P(ombD[0], ombD[1], bDo, 185), mE = P(cE[0], cE[1], bEo + bEc, 170), mD = P(cD[0], cD[1], bDo + bDc, 170);
  const braco = (om: [number, number], co: [number, number], ma: [number, number]) => {
    const manga = P(om[0], om[1], Math.atan2(co[0] - om[0], co[1] - om[1]) * 180 / Math.PI, 80);
    return membro(om, co, 38, 34, pele, pele2) + membro(co, ma, 34, 30, pele, pele2) + membro(om, manga, 54, 50, cam, cam2) + `<ellipse cx="${f(ma[0])}" cy="${f(ma[1] + 8)}" rx="21" ry="26" fill="${pele}"/>`;
  };
  // cabeça
  const hx = 14 * v, olhoY = -925;
  const olhos = o.piscar ? `<path d="M${f(hx - 30)} ${olhoY} h18 M${f(hx + 12)} ${olhoY} h18" stroke="#2a1e18" stroke-width="5" stroke-linecap="round"/>` :
    [-21, 21].map((d) => `<ellipse cx="${f(hx + d)}" cy="${olhoY}" rx="${ex === "surpresa" ? 8 : 6.5}" ry="${ex === "surpresa" ? 10 : 8.5}" fill="#2a1e18"/>`).join("");
  const sb = { neutro: [0, 0], foco: [5, -4], surpresa: [-8, -8], sorriso: [-2, -2] }[ex];
  const sobr = `<path d="M${f(hx - 34)} ${f(-946 + sb[1])} L${f(hx - 10)} ${f(-946 + sb[0])}" stroke="#4a3222" stroke-width="6" stroke-linecap="round"/><path d="M${f(hx + 10)} ${f(-946 + sb[0])} L${f(hx + 34)} ${f(-946 + sb[1])}" stroke="#4a3222" stroke-width="6" stroke-linecap="round"/>`;
  const boca = ex === "surpresa" ? `<ellipse cx="${f(hx * 1.2)}" cy="-876" rx="9" ry="12" fill="#6a2e26"/>` :
    ex === "sorriso" ? `<path d="M${f(hx * 1.2 - 16)} -880 Q${f(hx * 1.2)} -866 ${f(hx * 1.2 + 16)} -880" stroke="#6a2e26" stroke-width="5" fill="none" stroke-linecap="round"/>` :
    ex === "foco" ? `<path d="M${f(hx * 1.2 - 12)} -876 H${f(hx * 1.2 + 10)}" stroke="#6a2e26" stroke-width="5" stroke-linecap="round"/>` :
    `<path d="M${f(hx * 1.2 - 14)} -878 Q${f(hx * 1.2)} -873 ${f(hx * 1.2 + 14)} -878" stroke="#6a2e26" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const orelha = `<ellipse cx="${f(-50 + Math.max(0, v) * 14)}" cy="-912" rx="9" ry="16" fill="${pele2}"/><ellipse cx="${f(50 + Math.min(0, v) * 14)}" cy="-912" rx="9" ry="16" fill="${pele2}"/>`;
  const cabeca = `<g transform="rotate(${f(o.cabeca ?? 0)} 0 -860)"><rect x="-17" y="-875" width="34" height="70" fill="${pele2}"/>${orelha}
    <path d="M-50 -940 Q-52 -870 -24 -852 Q0 -842 24 -852 Q52 -870 50 -940 Q46 -990 0 -992 Q-46 -990 -50 -940 Z" fill="${pele}"/>
    <path d="M24 -852 Q52 -870 50 -940 Q48 -980 26 -988 Q42 -920 24 -852 Z" fill="${pele2}" opacity="0.5"/>
    <path d="M-54 -930 Q-60 -1004 -4 -1010 Q50 -1012 56 -940 Q50 -966 ${f(20 + v * 10)} -972 Q-10 -962 -40 -968 Q-52 -952 -54 -930 Z" fill="${cab}"/>
    ${olhos}${sobr}<path d="M${f(hx * 1.3 + 2)} -915 q${f(4 + v * 4)} 16 -4 20" stroke="${pele2}" stroke-width="4" fill="none"/>${boca}</g>`;
  const sombra = `<ellipse cx="0" cy="4" rx="150" ry="24" fill="#000" opacity="0.18"/>`;
  // braço de trás (do lado para onde ele NÃO olha) desenhado antes do tronco
  const tras = v >= 0 ? braco(ombE, cE, mE) : braco(ombD, cD, mD), frente = v >= 0 ? braco(ombD, cD, mD) : braco(ombE, cE, mE);
  const svg = `<g transform="translate(${f(x)} ${f(y)}) scale(${s.toFixed(4)})">${sombra}${pernas}<g transform="rotate(${f(tr)} 0 -470)">${tras}${torso}${cabeca}${frente}</g></g>`;
  // mãos no mundo (aplica a rotação do tronco)
  const rotp = (q: [number, number]): [number, number] => { const a = (tr * Math.PI) / 180, dx = q[0], dy = q[1] + 470; return [x + s * (dx * Math.cos(a) - dy * Math.sin(a)), y + s * (dx * Math.sin(a) + dy * Math.cos(a) - 470)]; };
  return { svg, mE: rotp([mE[0], mE[1] + 8]), mD: rotp([mD[0], mD[1] + 8]) };
}
