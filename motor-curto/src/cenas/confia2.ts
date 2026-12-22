/** "Você confia em mim?", versão com edição: 7 planos em 10 s, nenhum passa de 1,8 s. Personagens aprovados, sem alteração. */
import { CASAL } from "../../library/characters/casal";
import timingJson from "../../public/confia/timing.json";
import type { Cena } from "../engine/cena";
import { FPS } from "../formato";
import type { FaceState } from "../rig/face";
import { visemeAt, type Timing } from "../rig/lipsync";
const t = timingJson as Timing, { nilo, dalia } = CASAL, fala = (f: number) => visemeAt(t, "nilo", f, FPS);
export const QUEDA = 138;
const duvida: FaceState = { eyes: "meio", brows: "brava", mouth: "X", turn: -0.3, look: [-0.6, 0] };
export const confia2: Cena = {
  id: "confia2", dur: 240, audio: "confia2/mix.wav", glitch: QUEDA, barra: [{ f: 0, v: 60 }, { f: QUEDA, v: 40, racha: true }],
  planos: [
    { id: "1-aberto", f0: 0, tipo: "aberto", fundo: "sala", luz: "#ffb45e", voa: "folha", cam: [{ f: 0, x: 530, y: 960, z: 1 }, { f: 20, x: 552, y: 960, z: 1.05, ease: "linear" }],
      objetos: [{ t: "janela", x: 545, y: 1190, d: 0.55 }, { t: "varal", x: 540, y: 430, d: 0.6, entra: 4 }, { t: "estante", x: 40, y: 1010, d: 0.5 }, { t: "quadro", x: 1000, y: 800, d: 0.5, seed: 1 }, { t: "sofa", x: 540, y: 1580, d: 0.9 }, { t: "abajur", x: 1050, y: 1600, s: 0.9, d: 0.85 }, { t: "tapete", x: 540, y: 1720, d: 1 }, { t: "planta", x: 40, y: 1960, s: 1.3, d: 1.3 }],
      atores: [{ def: nilo, x: 290, y: 1700, s: 1.35, pulo: false, keys: [{ f: 0, pose: "parado" }], face: () => ({ eyes: "aberto", brows: "triste", mouth: "X", turn: 0.5, look: [0.7, 0] }) }, { def: dalia, x: 790, y: 1710, s: 1.35, seed: 30, pulo: false, keys: [{ f: 0, pose: "braços cruzados" }], face: () => ({ ...duvida, turn: -0.5 }) }] },
    // soco de zoom em cima de "confia" (quadros 27 a 30)
    { id: "2-medio", f0: 20, tipo: "medio", fundo: "janela", luz: "#ff7aa8", voa: "papel", cam: [{ f: 20, x: 540, y: 960, z: 1.04 }, { f: 27, x: 540, y: 960, z: 1.05, ease: "linear" }, { f: 30, x: 540, y: 960, z: 1.21, ease: "chega" }, { f: 60, x: 540, y: 960, z: 1.235, ease: "linear" }],
      objetos: [{ t: "janela", x: 830, y: 1240, d: 0.5 }, { t: "varal", x: 540, y: 520, d: 0.55 }, { t: "abajur", x: 70, y: 1700, d: 0.7 }, { t: "relogio", x: 150, y: 690, d: 0.5 }, { t: "vela", x: 130, y: 1530, d: 0.8 }, { t: "balao", x: 890, y: 800, d: 0.8, entra: 29 }, { t: "mariposa", x: 830, y: 1390, d: 0.8 }, { t: "planta", x: 1010, y: 1990, s: 1.25, d: 1.3 }],
      atores: [{ def: nilo, x: 426, y: 1945, s: 1.85, pulo: false, keys: [{ f: 20, pose: "falando" }], bob: (f) => (fala(f) ? Math.min(1, (t.rms[f] ?? 0) * 4) : 0), face: (f) => ({ eyes: "aberto", brows: "triste", mouth: fala(f) ?? "X", turn: 0.35, look: [0.4, 0] }) }] },
    { id: "3-debaixo", f0: 60, tipo: "debaixo", incl: 17, fundo: "teto", luz: "#a26bff", voa: "petala", cam: [{ f: 60, x: 520, y: 960, z: 1 }, { f: 96, x: 556, y: 960, z: 1.09, ease: "linear" }],
      objetos: [{ t: "lustre", x: 250, y: 420, d: 0.6 }, { t: "varal", x: 540, y: 380, d: 0.5 }, { t: "suspensa", x: 960, y: 420, d: 0.75 }, { t: "estante", x: 120, y: 1230, d: 0.5, seed: 4 }, { t: "duvida", x: 945, y: 960, s: 1.1, d: 0.7, entra: 68 }, { t: "quadro", x: 210, y: 1440, d: 0.55 }, { t: "mariposa", x: 330, y: 760, d: 0.8, seed: 2 }],
      atores: [{ def: dalia, x: 540, y: 1990, s: 2.3, seed: 60, pulo: false, keys: [{ f: 60, pose: "braços cruzados" }], face: () => duvida }] },
    { id: "4-ombro", f0: 96, tipo: "ombro", fundo: "janela", luz: "#4fd6c8", voa: "papel", cam: [{ f: 96, x: 525, y: 960, z: 1 }, { f: 126, x: 560, y: 960, z: 1.08, ease: "linear" }],
      objetos: [{ t: "janela", x: 890, y: 1200, d: 0.5 }, { t: "estante", x: 330, y: 960, d: 0.5, seed: 2 }, { t: "varal", x: 540, y: 420, d: 0.55 }, { t: "gato", x: 965, y: 1300, s: 0.95, d: 0.8, entra: 102 }, { t: "vela", x: 440, y: 1390, d: 0.75 }, { t: "caneca", x: 330, y: 1420, d: 0.8 }, { t: "coracaoNeon", x: 380, y: 560, s: 0.7, d: 0.6 }],
      atores: [{ def: nilo, x: 660, y: 2010, s: 1.9, seed: 60, pulo: false, keys: [{ f: 96, pose: "parado" }], face: () => ({ eyes: "triste", brows: "triste", mouth: "tristeza", turn: -0.4, look: [-0.6, 0.1] }) }] },
    { id: "5-close", f0: 126, tipo: "close", fundo: "estante", luz: "#ff4040", voa: "petala", tremor: { f: QUEDA, amp: 26, dur: 14 }, cam: [{ f: 126, x: 540, y: 960, z: 1 }, { f: 168, x: 540, y: 960, z: 1.08, ease: "linear" }],
      objetos: [{ t: "estante", x: 80, y: 1150, d: 0.45 }, { t: "abajur", x: 980, y: 1500, d: 0.6 }, { t: "varal", x: 540, y: 430, d: 0.5 }, { t: "quadro", x: 760, y: 560, d: 0.45, seed: 1 }, { t: "vela", x: 60, y: 1500, s: 1.3, d: 0.75 }, { t: "coracaoNeon", x: 165, y: 560, s: 0.75, d: 0.6, entra: 128 }, { t: "mariposa", x: 960, y: 480, d: 0.75, seed: 5 }],
      atores: [{ def: dalia, x: 520, y: 2370, s: 2.95, seed: 28, pulo: false, keys: [{ f: 126, pose: "braços cruzados" }], face: (f) => (f < QUEDA ? { ...duvida, mouth: "tristeza" } : { eyes: "triste", brows: "triste", mouth: "tristeza", turn: -0.2, look: [-0.3, 0.2] }) }] },
    { id: "6-decima", f0: 168, tipo: "decima", incl: -34, fundo: "piso", luz: "#5a8cff", voa: "folha", cam: [{ f: 168, x: 530, y: 960, z: 1 }, { f: 204, x: 550, y: 960, z: 1.08, ease: "linear" }],
      objetos: [{ t: "tapete", x: 510, y: 1500, d: 0.9 }, { t: "almofada", x: 130, y: 700, rot: -18, d: 0.9 }, { t: "livro", x: 930, y: 640, rot: 14, d: 0.9 }, { t: "caneca", x: 940, y: 1040, d: 0.9 }, { t: "carta", x: 850, y: 1410, s: 1.15, rot: -8, d: 0.95, entra: 174 }, { t: "almofada", x: 150, y: 1720, rot: 24, d: 0.9, seed: 1 }, { t: "vela", x: 120, y: 1180, d: 0.9 }, { t: "gato", x: 930, y: 1840, s: 0.85, d: 1 }],
      atores: [{ def: nilo, x: 490, y: 1740, s: 1.75, seed: 7, pulo: false, keys: [{ f: 168, pose: "chorando" }], face: () => nilo.poses["chorando"]!.face }] },
    { id: "7-close", f0: 204, tipo: "close", fundo: "janela", luz: "#7fb2ff", voa: "papel", cam: [{ f: 204, x: 540, y: 960, z: 1 }, { f: 240, x: 540, y: 960, z: 1.09, ease: "linear" }],
      objetos: [{ t: "janela", x: 820, y: 1230, d: 0.5, seed: 214 }, { t: "varal", x: 540, y: 400, d: 0.5 }, { t: "abajur", x: 90, y: 1550, d: 0.65 }, { t: "guardachuva", x: 130, y: 1500, s: 0.8, rot: -12, d: 0.75 }, { t: "partido", x: 135, y: 600, s: 0.85, d: 0.8, entra: 210 }, { t: "vela", x: 1000, y: 1330, d: 0.75 }],
      atores: [{ def: nilo, x: 480, y: 2430, s: 2.75, seed: 28, pulo: false, keys: [{ f: 204, pose: "chorando" }], face: () => nilo.poses["chorando"]!.face }] },
  ],
  legendas: [{ f0: 21, f1: 60, texto: "Você confia em mim?", y: 392, palavras: [{ f: 21, t: "Você", l: 0 }, { f: 27, t: "confia", l: 0, forte: true }, { f: 43, t: "em", l: 1 }, { f: 48, t: "mim?", l: 1 }] }],
};
