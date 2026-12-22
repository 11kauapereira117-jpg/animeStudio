/** Cena de prova do formato e do verificador. Não é episódio: só existe para testar as regras. */
import type { AtorCena, Cena } from "../engine/cena";
import { CASAL, type PoseCasal } from "../../library/characters/casal";
const ator = (q: "nilo" | "dalia", x: number, y: number, s: number, keys: AtorCena["keys"]): AtorCena => ({ def: CASAL[q], x, y, s, keys, face: (f) => (CASAL[q].poses[keys[Math.max(0, keys.findLastIndex((k) => k.f <= f))]!.pose] as PoseCasal).face });
export const formato: Cena = {
  id: "formato", dur: 192,
  planos: [
    { id: "aberto", f0: 0, tipo: "aberto", fundo: "liso", cam: [{ f: 0, x: 540, y: 960, z: 1 }], atores: [ator("nilo", 300, 1500, 0.95, [{ f: 0, pose: "parado" }, { f: 36, pose: "falando" }]), ator("dalia", 755, 1500, 0.95, [{ f: 0, pose: "braços cruzados" }])] },
    { id: "medio", f0: 72, tipo: "medio", fundo: "liso", cam: [{ f: 72, x: 540, y: 960, z: 1 }, { f: 144, x: 540, y: 940, z: 1.08, ease: "linear" }], atores: [ator("nilo", 500, 1960, 1.6, [{ f: 72, pose: "parado" }, { f: 110, pose: "chorando" }])] },
    { id: "close", f0: 144, tipo: "close", fundo: "liso", cam: [{ f: 144, x: 540, y: 960, z: 1 }, { f: 192, x: 540, y: 950, z: 1.08, ease: "linear" }], atores: [ator("dalia", 500, 2230, 2.6, [{ f: 144, pose: "braços cruzados" }])] },
  ],
  legendas: [{ f0: 6, f1: 60, texto: "Você confia\nem mim?", y: 640 }],
};
