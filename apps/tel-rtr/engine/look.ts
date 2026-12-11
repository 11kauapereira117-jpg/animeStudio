/**
 * Motor Tel RTR V1.2 — acabamento de cada quadro (no SVG que o motor gera, antes de rasterizar):
 *  - profundidade de campo como nas referências: nos planos fechados o CENÁRIO atrás dos personagens
 *    desfoca (quanto mais fechado o plano, mais desfoca); personagens, objetos e efeitos ficam nítidos.
 *    (O motor só desfoca camadas com parallax ≠ 1; o fundo do corredor e do quarto tem parallax 1
 *    para os pés não patinarem, então o desfoque do fundo é feito aqui.)
 *  - vinheta suave nas bordas, que puxa o olho para o centro (também das referências).
 * Tudo fora do motor; o desenho em si não muda.
 */
import type { ShotKind } from "./shots";

/** Desfoque do fundo por tipo de plano, em px de tela (1080×1920). */
export const BG_BLUR: Record<ShotKind, number> = { geral: 0, inteiro: 1.6, dois: 3, medio: 4.5, close: 6.5, inserto: 0, detalhe: 0, olhos: 7 };

export const VIGNETTE =
  `<defs><radialGradient id="tel-vig" cx="50%" cy="45%" r="75%"><stop offset="55%" stop-color="#1b1026" stop-opacity="0"/>` +
  `<stop offset="100%" stop-color="#1b1026" stop-opacity="0.34"/></radialGradient></defs>` +
  `<rect width="100%" height="100%" fill="url(#tel-vig)" pointer-events="none"/>`;

export function gradeFrameSvg(svg: string, kind: ShotKind | undefined): string {
  let out = svg;
  const blur = kind ? BG_BLUR[kind] : 0;
  const actor = out.indexOf('<g id="actor-art-');
  const defsEnd = out.indexOf("</defs>");
  const firstG = out.indexOf("<g", defsEnd >= 0 ? defsEnd : 0);
  if (blur > 0 && actor > 0 && firstG > 0 && firstG < actor) {
    out = out.slice(0, firstG) + `<g style="filter:blur(${blur}px)">` + out.slice(firstG, actor) + "</g>" + out.slice(actor);
  }
  const end = out.lastIndexOf("</svg>");
  return out.slice(0, end) + VIGNETTE + out.slice(end);
}

/** Tipo do plano no instante t (s) da produção. */
export function shotKindAt(shots: { at: number; end: number; kind: ShotKind }[], t: number): ShotKind | undefined {
  return shots.find((s) => t >= s.at && t < s.end)?.kind ?? shots[shots.length - 1]?.kind;
}
