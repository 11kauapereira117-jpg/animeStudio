/**
 * Motor Tel RTR V1 — gramática de planos.
 *
 * Os planos são calculados a partir da altura real de cada personagem (cartoonInfo × escala), e não
 * "no olho": um close é sempre um close, seja da Lia ou do Davi, e ninguém fica gigante ou minúsculo.
 * Isso resolve dois problemas do motor antigo: personagens grandes demais e coadjuvantes pequenos
 * demais (todos têm a mesma escala no cenário; o tamanho do plano é da câmera).
 *
 * Sem câmera na mão (handheld) e sem tremedeira: todo corte é seco (duration 0) e todo movimento
 * dentro de um plano é lento e suave (push-in / travelling). O "follow" só acompanha no eixo x, para
 * o balanço da cabeça na caminhada não sacudir o quadro.
 */
import type { ActionDef } from "@anime-studio/core";
import { H, W } from "./sets";

export type ShotKind = "geral" | "inteiro" | "medio" | "close" | "dois" | "inserto";

export interface Subject {
  x: number;
  floor: number;
  /** Altura do personagem em px de cena (altura do modelo × escala). */
  height: number;
}

export interface CameraPose {
  x: number;
  y: number;
  zoom: number;
}

/** Quanto da altura do quadro a figura ocupa em cada plano (conferido pelo validador). */
export const SHOT_SPEC = {
  geral: { minFill: 0.3, maxFill: 0.5 },
  inteiro: { minFill: 0.5, maxFill: 0.72 },
  medio: { minFill: 0.75, maxFill: 1.25 },
  close: { minFill: 1.3, maxFill: 2.2 },
  dois: { minFill: 0.45, maxFill: 1.1 },
  inserto: { minFill: 0, maxFill: Infinity },
} as const;

/** A pose de câmera de um plano. `who` são os personagens enquadrados (um ou dois). */
export function framing(kind: ShotKind, who: Subject[], opts: { x?: number; insertX?: number } = {}): CameraPose {
  const s = who[0];
  switch (kind) {
    case "geral":
      return { x: opts.x ?? W / 2, y: H / 2, zoom: 1 };
    case "inteiro": {
      // figura com ~62% da altura do quadro, pés acima da faixa de legenda/interface
      const zoom = (0.62 * H) / s.height;
      const view = H / zoom;
      return { x: opts.x ?? s.x, y: s.floor - s.height * 1.12 + view / 2, zoom };
    }
    case "medio": {
      // da cabeça até o meio da coxa: o quadro mostra 1.0 × altura
      const zoom = H / (1.0 * s.height);
      return { x: opts.x ?? s.x, y: s.floor - s.height * 1.14 + H / zoom / 2, zoom };
    }
    case "close": {
      // cabeça e ombros: o rosto fica no terço de cima, longe da legenda
      const zoom = H / (0.64 * s.height);
      return { x: opts.x ?? s.x, y: s.floor - s.height * 1.1 + H / zoom / 2, zoom };
    }
    case "dois": {
      const [a, b] = who;
      const left = Math.min(a.x, b.x), right = Math.max(a.x, b.x);
      const tall = Math.max(a.height, b.height);
      const zoomW = W / (right - left + tall * 0.45);
      const zoomH = H / (tall * 1.35);
      const zoom = Math.min(zoomW, zoomH);
      return { x: opts.x ?? (left + right) / 2, y: s.floor - tall * 1.15 + H / zoom / 2, zoom };
    }
    case "inserto":
      return { x: (opts.insertX ?? 0) + W / 2, y: H / 2, zoom: 1 };
  }
}

export interface ShotDef {
  at: number;
  kind: ShotKind;
  /** Ids dos personagens do plano (o primeiro é o assunto). */
  on?: string[];
  /** x fixo do quadro (planos gerais). */
  x?: number;
  /** Zoom final ÷ inicial ao longo do plano (push-in lento: 1.04–1.12). */
  push?: number;
  /** Deslocamento x ao longo do plano (travelling), px de cena. */
  pan?: number;
  /** Acompanha um personagem que anda (só no eixo x). */
  follow?: string;
  /** Deslocamento x do enquadramento em relação ao assunto (regra dos terços / ombro). */
  offsetX?: number;
  /** Desfoque de profundidade (px) — usado nos closes. */
  blur?: number;
  label: string;
}

export interface ShotPlan {
  shots: ShotDef[];
  duration: number;
}

/** Converte os planos em ações de câmera da cena. */
export function cameraActions(plan: ShotPlan, subjects: Record<string, Subject>, insertX: number): { actions: ActionDef[]; poses: (CameraPose & { at: number; end: number; kind: ShotKind; label: string })[] } {
  const actions: ActionDef[] = [];
  const poses: (CameraPose & { at: number; end: number; kind: ShotKind; label: string })[] = [];
  plan.shots.forEach((shot, i) => {
    const end = i + 1 < plan.shots.length ? plan.shots[i + 1].at : plan.duration;
    const len = end - shot.at;
    const who = (shot.on ?? []).map((id) => subjects[id]);
    const base = framing(shot.kind, who, { insertX, x: shot.x });
    if (shot.offsetX) base.x += shot.offsetX;
    // corte seco: para qualquer acompanhamento anterior e põe a câmera no lugar
    actions.push({ at: shot.at, action: "camera", follow: null } as ActionDef);
    actions.push({ at: shot.at, action: "camera", x: base.x, y: base.y, zoom: base.zoom, duration: 0, blur: shot.blur ?? 0, ...(shot.blur ? { focus: shot.on?.[0] } : {}) } as ActionDef);
    if (shot.follow) {
      actions.push({ at: shot.at + 0.001, action: "camera", follow: shot.follow, offset: [shot.offsetX ?? 0, 0], lag: 0.35, blend: 0, duration: len - 0.002 } as ActionDef);
    }
    const push = shot.push ?? 1;
    if (push !== 1 || shot.pan) {
      actions.push({ at: shot.at + 0.001, action: "camera", ...(shot.follow ? {} : { x: base.x + (shot.pan ?? 0) }), zoom: base.zoom * push, duration: Math.max(0.1, len - 0.002), ease: "sineInOut" } as ActionDef);
    }
    poses.push({ ...base, at: shot.at, end, kind: shot.kind, label: shot.label });
  });
  return { actions, poses };
}
