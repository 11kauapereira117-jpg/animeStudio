/**
 * Episódio dos espelhos — acabamento de cada quadro, na ordem:
 *  1. correções de desenho (svgfix) e figurino (castfix: mecha azul, roupa rasgada);
 *  2. os atores-reflexo saem do lugar;
 *  3. o fundo (camadas atrás dos atores) desfoca conforme o plano;
 *  4. logo atrás dos atores: desenhos da cena por baixo (`under`, coordenadas de cena) e os espelhos
 *     (vidro, reflexo recortado, brilho, rachaduras);
 *  5. por cima de tudo: desenhos da cena por cima (`over`), cacos voando, desenhos em tela
 *     (`screen`: clarões, corte para preto) e a vinheta.
 * A câmera vem do marcador `telcam` que todo cenário do episódio tem (camada de parallax 1, a última
 * antes dos atores): a matriz do grupo dele leva coordenadas de cena para a tela.
 */
import { type MirrorSpec, mirrorBlocks } from "./mirrors";
import { BG_BLUR, VIGNETTE } from "./look";
import type { ShotKind } from "./shots";
import { castFix } from "./castfix";
import { fixFrameSvg } from "./svgfix";
import { type Mat6, actorGroup, groupEnd, parseMatrix } from "./svgutil";

export interface SceneFx {
  mirrors?: MirrorSpec[];
  /** Por baixo dos atores, por cima do cenário (coordenadas de cena; t = tempo da cena). */
  under?: (t: number) => string;
  /** Por cima dos atores (coordenadas de cena). */
  over?: (t: number) => string;
  /** Por cima de tudo, em coordenadas de tela 1080×1920. */
  screen?: (t: number) => string;
}

export const TELCAM_LAYER = { id: "telcam", z: -1, art: '<rect id="telcam" x="0" y="0" width="1" height="1" fill="none"/>' };

/** A matriz da câmera (cena → tela) e onde termina a camada do marcador. */
export function cameraOf(svg: string): { M: Mat6; after: number } | null {
  const at = svg.indexOf('id="telcam"');
  if (at < 0) return null;
  const tm = svg.lastIndexOf('transform="matrix(', at);
  if (tm < 0) return null;
  const m = svg.slice(tm + 18, svg.indexOf(")", tm));
  const gStart = svg.lastIndexOf("<g", tm);
  return { M: parseMatrix(m), after: groupEnd(svg, gStart) };
}

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 997;

export function postFrame(raw: string, opts: { fx?: SceneFx; t: number; kind?: ShotKind; chars?: Record<string, string> }): string {
  let svg = castFix(fixFrameSvg(raw), opts.chars ?? {});
  const fx = opts.fx ?? {};
  // 2. reflexos saem do lugar
  const refl: Record<string, string> = {};
  for (const m of fx.mirrors ?? []) {
    let r = "";
    for (const id of m.reflect ?? []) {
      const g = actorGroup(svg, id);
      if (!g) continue;
      const op = m.opacity?.[id] ? Math.max(0, Math.min(1, m.opacity[id](opts.t))) : 1;
      if (op > 0.003) r += op < 0.997 ? `<g opacity="${op.toFixed(3)}">${svg.slice(g.start, g.end)}</g>` : svg.slice(g.start, g.end);
      svg = svg.slice(0, g.start) + svg.slice(g.end);
    }
    refl[m.id] = r;
  }
  const cam = cameraOf(svg);
  const blur = opts.kind ? BG_BLUR[opts.kind] : 0;
  let under = "", over = "";
  if (cam) {
    const mat = `matrix(${cam.M.map((v) => +v.toFixed(5)).join(" ")})`;
    if (fx.under) under += `<g transform="${mat}">${fx.under(opts.t)}</g>`;
    for (const m of fx.mirrors ?? []) {
      const b = mirrorBlocks(m, opts.t, cam.M, refl[m.id] ?? "", hash(m.id));
      under += blur > 0 && !(m.reflect ?? []).length ? `<g style="filter:blur(${blur}px)">${b.under}</g>` : b.under;
      over += b.over;
    }
    if (fx.over) over = `<g transform="${mat}">${fx.over(opts.t)}</g>` + over;
    // 3–4. fundo desfocado + espelhos atrás dos atores
    const defsEnd = svg.indexOf("</defs>");
    const firstG = svg.indexOf("<g", defsEnd >= 0 ? defsEnd : 0);
    const bg = svg.slice(firstG, cam.after);
    svg = svg.slice(0, firstG) + (blur > 0 ? `<g style="filter:blur(${blur}px)">${bg}</g>` : bg) + under + svg.slice(cam.after);
  }
  if (fx.screen) over += fx.screen(opts.t);
  const end = svg.lastIndexOf("</svg>");
  return svg.slice(0, end) + over + VIGNETTE + svg.slice(end);
}
