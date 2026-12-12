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
import { type Mat6, actorGroup, applyMat, groupEnd, parseMatrix } from "./svgutil";

export interface SceneFx {
  mirrors?: MirrorSpec[];
  /** Por baixo dos atores, por cima do cenário (coordenadas de cena; t = tempo da cena). */
  under?: (t: number) => string;
  /** Por cima dos atores (coordenadas de cena). */
  over?: (t: number) => string;
  /** Por cima de tudo, em coordenadas de tela 1080×1920. */
  screen?: (t: number) => string;
  /** Mexe no SVG do quadro inteiro (ex.: apagar as estrelinhas da coleira, que têm cores próprias). */
  raw?: (svg: string, t: number) => string;
  /** Efeitos presos a um ator (o pão nas costas do gato, o giro, cópias do desenho). */
  actors?: Record<string, ActorFx>;
  /** Tranco/chicote de câmera no quadro inteiro (menos as camadas de tela): deslocamento em px de tela,
   * giro em graus, zoom extra e desfoque horizontal (chicote entre planos). */
  shake?: (t: number) => Shake | null;
}

export interface Shake { x?: number; y?: number; rot?: number; zoom?: number; blur?: number }

/** Embrulha o corpo do quadro num grupo com o tranco (escala o bastante para as bordas não aparecerem). */
function applyShake(body: string, k: Shake): string {
  const x = k.x ?? 0, y = k.y ?? 0, rot = k.rot ?? 0, z = k.zoom ?? 1, blur = k.blur ?? 0;
  if (!x && !y && !rot && z === 1 && !blur) return body;
  const s = z * (1 + Math.max(Math.abs(x) / 540, Math.abs(y) / 960) + Math.abs(rot) * 0.03);
  const filt = blur > 0.3 ? `<defs><filter id="telWhip" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${blur.toFixed(1)} ${(blur * 0.08).toFixed(1)}"/></filter></defs>` : "";
  return `${filt}<g transform="translate(${(540 + x).toFixed(1)} ${(960 + y).toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${s.toFixed(4)}) translate(-540 -960)"${filt ? ' filter="url(#telWhip)"' : ""}>${body}</g>`;
}

/** Uma cópia do desenho de um ator, em coordenadas de cena (s inclui a escala do ator). */
export interface ActorClone {
  x: number;
  y: number;
  s: number;
  rot?: number;
  flip?: boolean;
  opacity?: number;
}

export interface ActorFx {
  /** Desenho no espaço do próprio personagem (acompanha o corpo, a escala e o lado para onde olha). */
  overlay?: (t: number) => string;
  /** Giro (graus) em volta de `pivot` (coordenadas do personagem). */
  spin?: (t: number) => number;
  pivot?: [number, number];
  /** Cópias do desenho (já com o overlay), em coordenadas de cena, desenhadas atrás do ator. */
  clones?: (t: number) => ActorClone[];
  /** Esconde o ator original (sobram só as cópias). */
  hide?: (t: number) => boolean;
}

/** Aplica os efeitos de ator. `M`: câmera (cena → tela). */
function actorFx(svg: string, fxs: Record<string, ActorFx>, t: number, M: Mat6 | null): string {
  for (const [id, f] of Object.entries(fxs)) {
    const g = actorGroup(svg, id);
    if (!g) continue;
    let grp = svg.slice(g.start, g.end);
    const close = grp.lastIndexOf("</g>");
    if (f.overlay) grp = grp.slice(0, close) + f.overlay(t) + grp.slice(close);
    const head = grp.slice(0, grp.indexOf(">") + 1);
    const tm = head.match(/transform="matrix\(([^)]*)\)"/);
    const A = tm ? parseMatrix(tm[1]) : ([1, 0, 0, 1, 0, 0] as Mat6);
    const piv = f.pivot ?? [0, -70];
    let clones = "";
    if (f.clones && M) {
      const inner = grp.slice(head.length, grp.lastIndexOf("</g>"));
      const mat = `matrix(${M.map((v) => +v.toFixed(5)).join(" ")})`;
      clones = `<g transform="${mat}">` + f.clones(t).map((c) =>
        `<g transform="translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) scale(${((c.flip ? -1 : 1) * c.s).toFixed(4)} ${c.s.toFixed(4)}) rotate(${(c.rot ?? 0).toFixed(1)} ${piv[0]} ${piv[1]})"${c.opacity !== undefined && c.opacity < 1 ? ` opacity="${c.opacity.toFixed(2)}"` : ""}>${inner}</g>`).join("") + "</g>";
    }
    const deg = f.spin ? f.spin(t) : 0;
    if (deg) {
      const [px, py] = applyMat(A, piv[0], piv[1]);
      grp = `<g transform="rotate(${deg.toFixed(2)} ${px.toFixed(1)} ${py.toFixed(1)})">${grp}</g>`;
    }
    if (f.hide?.(t)) grp = "";
    svg = svg.slice(0, g.start) + clones + grp + svg.slice(g.end);
  }
  return svg;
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
  if (fx.raw) svg = fx.raw(svg, opts.t);
  if (fx.actors) svg = actorFx(svg, fx.actors, opts.t, cameraOf(svg)?.M ?? null);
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
  const end = svg.lastIndexOf("</svg>");
  const scr = fx.screen ? fx.screen(opts.t) : "";
  const k = fx.shake?.(opts.t);
  if (k) {
    const open = svg.indexOf(">", svg.indexOf("<svg")) + 1;
    return svg.slice(0, open) + applyShake(svg.slice(open, end) + over, k) + scr + VIGNETTE + svg.slice(end);
  }
  return svg.slice(0, end) + over + scr + VIGNETTE + svg.slice(end);
}
