/**
 * Motor Tel RTR V1.1 — expressões compostas. Cada emoção forte combina mais de um canal do rosto
 * (mistura de emoções do kit, boca, rubor, lágrimas, giro de cabeça), escolhidas na folha de
 * expressões (`tools/expressions.ts`): o olho em ponto do estilo é pequeno, então a leitura vem da
 * boca, das sobrancelhas e dos efeitos de rosto juntos.
 */
import type { ActionDef } from "@anime-studio/core";

export const EXPR = {
  /** Susto: olhos arregalados, sobrancelhas para cima, boca aberta. */
  susto: { emotion: { scared: 0.6, gape: 0.4 } },
  /** Surpresa (boa): boca aberta em "o", sem medo. */
  surpresa: { emotion: { surprised: 0.5, gape: 0.5 } },
  /** Vergonha: olhar baixo, sorriso contido, rubor riscado. */
  vergonha: { emotion: "embarrassed", faceFx: "blush" },
  /** Alegria: olhos fechados de riso, boca aberta. */
  alegria: { emotion: { joy: 0.7, excited: 0.3 } },
  /** Tristeza: sobrancelhas caídas, olhos marejados. */
  tristeza: { emotion: "sad", faceFx: "teary" },
  /** Desconfiança: pálpebras meio baixas, canto da boca. */
  desconfianca: { emotion: { smug: 0.5, annoyed: 0.5 } },
  /** Nervoso sem graça: sorriso amarelo com suor. */
  semGraca: { emotion: { nervous: 0.6, happy: 0.4 } },
  neutro: { emotion: "neutral", faceFx: "none" },
} as const;

/** Ações de uma expressão: o rosto muda um pouco antes do corpo (o pensamento aparece primeiro). */
export function expr(actor: string, at: number, e: keyof typeof EXPR, duration = 0.22): ActionDef[] {
  const x = EXPR[e] as { emotion: unknown; faceFx?: string };
  const out: ActionDef[] = [{ at, actor, action: "pose", control: "emotion", value: x.emotion, duration } as ActionDef];
  out.push({ at, actor, action: "pose", control: "faceFx", value: x.faceFx ?? "none", duration: Math.min(duration, 0.2) } as ActionDef);
  return out;
}
