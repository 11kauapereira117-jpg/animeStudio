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
  // --- episódio dos espelhos
  /** Medo: olhos arregalados, boca tremida. */
  medo: { emotion: { scared: 0.8, wince: 0.2 } },
  /** Choque: queixo caído, olhos enormes. */
  choque: { emotion: { gape: 0.9, scared: 0.4 } },
  /** Pavor com suor frio. */
  pavor: { emotion: { scared: 0.9, gape: 0.3 }, faceFx: "sweat" },
  /** Chorando: sobrancelhas caídas, lágrimas escorrendo. */
  chorando: { emotion: "crying", faceFx: "crying" },
  /** Olhar vazio do reflexo parado (sem piscar). */
  vazio: { emotion: { blank: 1 } },
  /** Confuso: uma sobrancelha sobe, boca de lado. */
  confuso: { emotion: { surprised: 0.35, annoyed: 0.35, nervous: 0.3 } },
  /** Calma, sorriso leve. */
  tranquila: { emotion: { happy: 0.45, calm: 0.25 } },
  /** Alegria (dinheiro): olhos de estrela. */
  rica: { emotion: { starry: 0.8, excited: 0.4 } },
  /** Engraçado: susto com careta. */
  careta: { emotion: { gape: 0.6, wince: 0.5 }, faceFx: "sweat" },
  /** Convencido. */
  convencido: { emotion: { smug: 0.8, happy: 0.2 } },
  /** Determinado. */
  decidido: { emotion: { determined: 0.9 } },
  /** Desespero (mãe): tristeza com medo. */
  desespero: { emotion: { sad: 0.6, scared: 0.5 }, faceFx: "teary" },
} as const;

/** Ações de uma expressão: o rosto muda um pouco antes do corpo (o pensamento aparece primeiro). */
export function expr(actor: string, at: number, e: keyof typeof EXPR, duration = 0.22): ActionDef[] {
  const x = EXPR[e] as { emotion: unknown; faceFx?: string };
  const out: ActionDef[] = [{ at, actor, action: "pose", control: "emotion", value: x.emotion, duration } as ActionDef];
  out.push({ at, actor, action: "pose", control: "faceFx", value: x.faceFx ?? "none", duration: Math.min(duration, 0.2) } as ActionDef);
  return out;
}
