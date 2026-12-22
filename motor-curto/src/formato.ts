/** Formato único do motor-curto: vertical 9:16. Todo número de tela sai daqui. */
export const W = 1080, H = 1920, FPS = 24;
/** Escala do teste: 540x960. */
export const TESTE = 0.5;
export interface Caixa { x0: number; y0: number; x1: number; y1: number }
/** Área segura: livre dos botões e textos do TikTok, Reels e Shorts. Rosto e legenda ficam aqui dentro. */
export const SEGURA: Caixa = { x0: 60, y0: 270, x1: 940, y1: 1440 };
/** Faixa reservada para a barra de confiança (item 5, ainda não desenhada). */
export const FAIXA_BARRA: Caixa = { x0: 60, y0: 140, x1: 940, y1: 250 };
