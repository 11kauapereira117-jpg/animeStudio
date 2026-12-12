/**
 * Tamanho da TELA (o quadro do vídeo), separado do tamanho dos cenários (W×H de sets.ts, sempre
 * 1080×1920 em coordenadas de cena). Padrão: vertical 1080×1920 (Shorts/TikTok). Os vídeos longos
 * do YouTube chamam setViewport(1920, 1080) antes de montar a produção: a câmera passa a enquadrar
 * uma janela deitada dos mesmos cenários (que são largos, de 2800 a 6000 px).
 */
export const VIEW = { w: 1080, h: 1920 };
export function setViewport(w: number, h: number): void {
  VIEW.w = w;
  VIEW.h = h;
}
