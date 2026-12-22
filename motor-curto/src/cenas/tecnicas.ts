/** Teste de 10 s das técnicas pedidas antes de qualquer episódio: 5 planos de 2 s, só 1 com empurrão, 2 varridas, close de objeto e plano de grupo. */
import { anchieta } from "../../library/characters/anchieta";
import { bram } from "../../library/characters/bram";
import { CASAL } from "../../library/characters/casal";
import type { AtorCena, Cena } from "../engine/cena";
import type { FaceState, Mouth } from "../rig/face";
const { nilo, dalia } = CASAL, PARADA = [{ f: 0, x: 540, y: 960, z: 1 }];
/** Conversa baixinha: a boca só mexe entre a e b. */
const papo = (f: number, a: number, b: number, fora: Mouth): Mouth => (f >= a && f < b ? (["E", "A", "X", "O", "E", "I"] as const)[Math.floor((f - a) / 3) % 6]! : fora);
const um = (def: AtorCena["def"], f: number, pose: string, face: (f: number) => FaceState, x: number, y: number, s: number, seed: number, fase = 0): AtorCena => ({ def, x, y, s, seed, fase, pulo: false, keys: [{ f, pose }], face });
export const tecnicas: Cena = {
  id: "tecnicas", dur: 240, audio: "tecnicas/mix.wav", legendas: [], calma: true,
  planos: [
    { id: "1-parado", f0: 0, tipo: "medio", fundo: "e2-casa", cam: PARADA, atores: [um(nilo, 0, "braços cruzados", () => ({ eyes: "aberto", brows: "neutra", mouth: "X", look: [-0.5, 0], turn: -0.3 }), 540, 2080, 1.9, 2)] },
    { id: "2-close-objeto", f0: 48, tipo: "objeto", fundo: "e2-casa", desfoque: 16, cam: PARADA, atores: [] },
    { id: "3-empurrao", f0: 96, tipo: "close", fundo: "e2-rua", desfoque: 6, varrida: true, cam: [{ f: 96, x: 540, y: 960, z: 1 }, { f: 144, x: 540, y: 960, z: 1.09, ease: "linear" }], atores: [um(nilo, 96, "parado", () => ({ eyes: "aberto", brows: "triste", mouth: "X" }), 540, 2440, 2.6, 1)] },
    { id: "4-grupo", semFumaca: true, f0: 144, tipo: "aberto", fundo: "e2-igreja", cam: PARADA, atores: [
      um(anchieta, 144, "olhando para cima", (f) => ({ eyes: "aberto", brows: "neutra", mouth: papo(f, 150, 172, "X"), look: [0.5, 0] }), 168, 1724, 1.12, 3, 0.4),
      um(nilo, 144, "parado", () => ({ eyes: "aberto", brows: "neutra", mouth: "sorriso", look: [0.4, 0] }), 390, 1729, 0.95, 24, 1.9),
      um(dalia, 144, "parado", () => ({ eyes: "aberto", brows: "alta", mouth: "sorriso", look: [-0.5, 0] }), 612, 1729, 0.95, 6, 3.3),
      um(bram, 144, "parado", (f) => ({ eyes: "aberto", brows: "neutra", mouth: papo(f, 174, 190, "sorriso"), look: [-0.5, 0] }), 852, 1724, 0.82, 7, 4.7)] },
    { id: "5-parado", semFumaca: true, f0: 192, tipo: "medio", fundo: "e2-igreja", varrida: true, desfoque: 3, cam: PARADA, atores: [um(dalia, 192, "braços cruzados", () => ({ eyes: "meio", brows: "brava", mouth: "X", look: [-0.5, 0], turn: -0.3 }), 540, 2040, 1.85, 8)] },
  ],
};
