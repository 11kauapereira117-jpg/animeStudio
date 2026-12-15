/**
 * Ator do kit (os bonecos do começo do Tel RTR: andam de verdade, 12 vistas, emoções, ~45 gestos)
 * desenhado dentro dos quadros SVG da "caixa" (story/<PROJ>.ts). Versão ADULTA e séria do estilo:
 * cabeça e olhos menores, sem bochecha rosada, uma linha escura só.
 *
 *   const zé = atorKit("ze", LOOK, script); zé.svg(t)  →  <g> pronto para pôr no quadro
 */
import { type ActionDef, type PropDef, type SceneDoc, type ToonDoc, compileScene, evaluateScene, frameToSVG, prefixFrame } from "@anime-studio/core";
import { type CartoonLook, type CartoonStyle, cartoonCharacter, checkAnatomy } from "@anime-studio/kit";
import { TEL_STYLE, telAnatomy } from "./cast";
import { addTelClips } from "./motion";

export const ESTILO_SERIO: CartoonStyle = { ...TEL_STYLE, blush: false, line: 3.4, ink: "#1f1b22", eyes: "oval", limbs: "tapered" };

export function personagemSerio(look: CartoonLook): ToonDoc {
  const a = telAnatomy(look, ESTILO_SERIO, { head: 0.78, eye: 0.85, shoulders: 1.15 });
  const err = checkAnatomy(a).filter((i) => i.severity === "error");
  if (err.length) throw new Error(`${look.name}: ${err.map((i) => i.message).join("; ")}`);
  return addTelClips(cartoonCharacter(look, { style: ESTILO_SERIO, anatomy: a }) as ToonDoc);
}

/** Padrão 2D híbrido: o mesmo adulto sério, com braços e pernas mais encorpados (nada de palito). */
export function personagemPadrao(look0: CartoonLook): ToonDoc {
  const look = { ...look0, limbs: "thick" } as CartoonLook;
  const a = telAnatomy(look, ESTILO_SERIO, { head: 0.76, eye: 0.85, shoulders: 1.18 });
  a.limbs.arm = [a.limbs.arm[0] * 1.15, a.limbs.arm[1] * 1.1];
  const err = checkAnatomy(a).filter((i) => i.severity === "error");
  if (err.length) throw new Error(`${look.name}: ${err.map((i) => i.message).join("; ")}`);
  return addTelClips(cartoonCharacter(look, { style: ESTILO_SERIO, anatomy: a }) as ToonDoc);
}

export interface AtorOpts { x: number; y: number; scale?: number; face?: "left" | "right"; dur?: number; props?: PropDef[] }

/** Um ator só numa cena transparente 1080×1920; svg(t) devolve o desenho dele (sem fundo). */
export function atorKit(id: string, doc: ToonDoc, script: ActionDef[], o: AtorOpts) {
  const dur = o.dur ?? 120;
  const scene = {
    format: "toon-scene", version: 1, width: 1080, height: 1920, fps: 30, duration: dur,
    characters: { [id]: id }, animation: { twos: false, boil: 0 }, layers: [], props: o.props ?? [],
    camera: { x: 540, y: 960, zoom: 1 },
    actors: [{ id, character: id, x: o.x, y: o.y, scale: o.scale ?? 1.3 }],
    script: [
      { at: 0, actor: id, action: "play", clip: "telIdle", loop: true, layer: -1, fadeIn: 0 },
      { at: 0, actor: id, action: "pose", control: "emotion", value: "neutral", duration: 0 },
      ...(o.face ? [{ at: 0, actor: id, action: "face", direction: o.face }] : []),
      ...script,
    ].sort((a, b) => (a as { at: number }).at - (b as { at: number }).at),
  } as unknown as SceneDoc;
  const c = compileScene(scene, { characters: { [id]: doc }, lipsync: {} } as never);
  return {
    svg(t: number): string {
      const s = frameToSVG(prefixFrame(evaluateScene(c, Math.max(0, Math.min(dur - 0.001, t))), id));
      return `<g>${s.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</g>`;
    },
  };
}

/**
 * Ator posto no MUNDO da caixa (story/ima.ts): pés em (wx, wy), altura ≈ alt unidades do mundo.
 * O script usa x do mundo em walkTo (convertido aqui). A cena interna tem o ator em (540, 1500), escala 1.
 */
export function atorNoMundo(id: string, doc: ToonDoc, script: ActionDef[], o: { wx: number; wy: number; alt: number; face?: "left" | "right"; props?: PropDef[] }) {
  const k = o.alt / 600; // altura do boneco na escala 1 ≈ 600
  const lx = (wx: number) => 540 + (wx - o.wx) / k;
  const sc = script.map((a) => ((a as { action: string }).action === "walkTo" ? { ...a, x: lx((a as unknown as { x: number }).x) } : a)) as ActionDef[];
  const a = atorKit(id, doc, sc, { x: 540, y: 1500, scale: 1, face: o.face, props: o.props });
  return { k, svg: (t: number) => `<g transform="translate(${(o.wx - 540 * k).toFixed(1)} ${(o.wy - 1500 * k).toFixed(1)}) scale(${k.toFixed(4)})">${a.svg(t)}</g>` };
}
