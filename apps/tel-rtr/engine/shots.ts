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
import { W } from "./sets";
import { VIEW } from "./viewport";

export type ShotKind = "geral" | "inteiro" | "medio" | "close" | "dois" | "inserto" | "detalhe" | "olhos";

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
// V1.2: personagens maiores no quadro (referências: médio da cintura para cima, close de rosto e ombros)
export const SHOT_SPEC = {
  geral: { minFill: 0.4, maxFill: 0.62 },
  inteiro: { minFill: 0.6, maxFill: 0.8 },
  medio: { minFill: 0.95, maxFill: 1.4 },
  close: { minFill: 1.5, maxFill: 2.4 },
  dois: { minFill: 0.65, maxFill: 1.3 },
  inserto: { minFill: 0, maxFill: Infinity },
  /** Detalhe de objeto (espelho) com pose de câmera explícita. */
  detalhe: { minFill: 0, maxFill: Infinity },
  /** Close extremo dos olhos. */
  olhos: { minFill: 0, maxFill: Infinity },
} as const;

/** A pose de câmera de um plano. `who` são os personagens enquadrados (um ou dois). */
export function framing(kind: ShotKind, who: Subject[], opts: { x?: number; insertX?: number; pose?: CameraPose } = {}): CameraPose {
  if (opts.pose) return { ...opts.pose };
  const s = who[0];
  switch (kind) {
    case "geral": {
      // V1.2: geral mais perto (figura com ~48% da altura), pés com folga embaixo
      if (!s) return { x: opts.x ?? W / 2, y: 960, zoom: 1 };
      const zoom = (0.48 * VIEW.h) / s.height;
      return { x: opts.x ?? s.x, y: s.floor - s.height * 1.32 + VIEW.h / zoom / 2, zoom };
    }
    case "inteiro": {
      // figura com ~68% da altura do quadro, pés acima da faixa de legenda/interface
      const zoom = (0.68 * VIEW.h) / s.height;
      const view = VIEW.h / zoom;
      return { x: opts.x ?? s.x, y: s.floor - s.height * 1.1 + view / 2, zoom };
    }
    case "medio": {
      // da cabeça até o quadril: o quadro mostra 0.86 × altura (corte na cintura, não no joelho)
      const zoom = VIEW.h / (0.86 * s.height);
      return { x: opts.x ?? s.x, y: s.floor - s.height * 1.12 + VIEW.h / zoom / 2, zoom };
    }
    case "close": {
      // rosto e ombros: o rosto fica no terço de cima, longe da legenda
      const zoom = VIEW.h / (0.62 * s.height);
      return { x: opts.x ?? s.x, y: s.floor - s.height * 1.08 + VIEW.h / zoom / 2, zoom };
    }
    case "dois": {
      // os dois da cabeça até o joelho, com folga dos lados (ninguém cortado pela borda)
      const [a, b] = who;
      const left = Math.min(a.x, b.x), right = Math.max(a.x, b.x);
      const tall = Math.max(a.height, b.height);
      const zoomW = VIEW.w / (right - left + tall * 0.5);
      const zoomH = VIEW.h / (tall * 1.02);
      const zoom = Math.min(zoomW, zoomH);
      return { x: opts.x ?? (left + right) / 2, y: s.floor - tall * 1.1 + VIEW.h / zoom / 2, zoom };
    }
    case "inserto":
      return { x: (opts.insertX ?? 0) + W / 2, y: 960, zoom: 1 };
    case "olhos": {
      // close extremo: a faixa dos olhos ocupa a largura do quadro
      const zoom = VIEW.w / (0.3 * s.height);
      return { x: opts.x ?? s.x, y: s.floor - s.height * 0.835, zoom };
    }
    case "detalhe":
      return { x: opts.x ?? W / 2, y: 960, zoom: 1 };
  }
}

export interface ShotDef {
  at: number;
  kind: ShotKind;
  /** Ids dos personagens do plano (o primeiro é o assunto). */
  on?: string[];
  /** x fixo do quadro (planos gerais). */
  x?: number;
  /** Zoom final ÷ inicial ao longo do plano (push-in lento; padrão 1.035, máximo 1.05 pelo validador). */
  push?: number;
  /** Deslocamento x ao longo do plano (travelling), px de cena. */
  pan?: number;
  /** Acompanha um personagem que anda (só no eixo x). */
  follow?: string;
  /** Deslocamento x do enquadramento em relação ao assunto (regra dos terços / ombro). */
  offsetX?: number;
  /** Desfoque de profundidade (px) — usado nos closes. */
  blur?: number;
  /** Pose de câmera explícita (planos de detalhe: o espelho, a janela). */
  pose?: CameraPose;
  /** Movimento de câmera explícito até esta pose ao longo do plano (aproximação, subida). */
  to?: Partial<CameraPose>;
  /** Desloca o enquadramento em y (px de cena). */
  offsetY?: number;
  /** Zoom multiplicado (plano um pouco mais aberto ou fechado que o padrão do tipo). */
  zoomK?: number;
  label: string;
}

export interface ShotPlan {
  shots: ShotDef[];
  duration: number;
}

/** Deriva lateral padrão por tipo de plano (px de TELA ao longo do plano). */
const DRIFT: Record<ShotKind, number> = { geral: 70, inteiro: 50, medio: 45, close: 30, dois: 50, inserto: 40, detalhe: 36, olhos: 20 };

/** Converte os planos em ações de câmera da cena. */
export function cameraActions(plan: ShotPlan, subjects: Record<string, Subject>, insertX: number, index0 = 0): { actions: ActionDef[]; poses: (CameraPose & { at: number; end: number; kind: ShotKind; label: string })[] } {
  const actions: ActionDef[] = [];
  const poses: (CameraPose & { at: number; end: number; kind: ShotKind; label: string })[] = [];
  plan.shots.forEach((shot, i) => {
    const end = i + 1 < plan.shots.length ? plan.shots[i + 1].at : plan.duration;
    const len = end - shot.at;
    const who = (shot.on ?? []).map((id) => subjects[id]);
    const base = framing(shot.kind, who, { insertX, x: shot.x, pose: shot.pose });
    if (shot.zoomK) {
      const view0 = VIEW.h / base.zoom;
      base.zoom *= shot.zoomK;
      // mantém a mesma linha do chão/cabeça: recentra em y pelo topo do quadro
      base.y = base.y - view0 / 2 + VIEW.h / base.zoom / 2;
    }
    if (shot.offsetX) base.x += shot.offsetX;
    if (shot.offsetY) base.y += shot.offsetY;
    // corte seco: para qualquer acompanhamento anterior e põe a câmera no lugar
    actions.push({ at: shot.at, action: "camera", follow: null } as ActionDef);
    actions.push({ at: shot.at, action: "camera", x: base.x, y: base.y, zoom: base.zoom, duration: 0, blur: shot.blur ?? 0, ...(shot.blur ? { focus: shot.on?.[0] } : {}) } as ActionDef);
    if (shot.follow) {
      actions.push({ at: shot.at + 0.001, action: "camera", follow: shot.follow, offset: [shot.offsetX ?? 0, 0], lag: 0.35, blend: 0, duration: len - 0.002 } as ActionDef);
    }
    // V1.2: nenhum plano parado — todo plano tem um movimento lento (push-in ≤ 4% e/ou deriva lateral),
    // alternando o sentido de um plano para o outro; quem acompanha um personagem só ganha o push.
    const push = shot.push ?? (shot.kind === "inserto" ? 1.04 : 1.035);
    const pan = shot.pan ?? ((index0 + i) % 2 ? -1 : 1) * DRIFT[shot.kind] / base.zoom;
    // quem acompanha um personagem já se move com ele (um push junto desliga o acompanhamento no motor)
    if (shot.to) {
      actions.push({ at: shot.at + 0.001, action: "camera", x: shot.to.x ?? base.x, y: shot.to.y ?? base.y, zoom: shot.to.zoom ?? base.zoom, duration: Math.max(0.1, len - 0.002), ease: "sineInOut" } as ActionDef);
    } else if (!shot.follow) actions.push({ at: shot.at + 0.001, action: "camera", x: base.x + pan, zoom: base.zoom * push, duration: Math.max(0.1, len - 0.002), ease: "sineInOut" } as ActionDef);
    poses.push({ ...base, at: shot.at, end, kind: shot.kind, label: shot.label });
  });
  return { actions, poses };
}
