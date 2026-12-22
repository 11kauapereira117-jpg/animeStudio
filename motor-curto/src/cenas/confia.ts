/** Teste de 10 s: "Você confia em mim?". Só Nilo e Dália aprovados. Sem "pop" de pose: nada de pulo. */
import { CASAL } from "../../library/characters/casal";
import timingJson from "../../public/confia/timing.json";
import type { Cena } from "../engine/cena";
import { FPS } from "../formato";
import { visemeAt, type Timing } from "../rig/lipsync";
const t = timingJson as Timing, { nilo, dalia } = CASAL;
export const QUEDA = 138;
const fala = (f: number) => visemeAt(t, "nilo", f, FPS);
export const confia: Cena = {
  id: "confia", dur: 240, audio: "confia/mix.wav",
  barra: [{ f: 0, v: 60 }, { f: QUEDA, v: 40 }],
  planos: [
    { id: "pergunta", f0: 0, tipo: "medio", fundo: "sala-janela", cam: [{ f: 0, x: 540, y: 960, z: 1 }, { f: 90, x: 530, y: 960, z: 1.07, ease: "linear" }],
      atores: [{ def: nilo, x: 408, y: 2040, s: 2.04, seed: 0, pulo: false, keys: [{ f: 0, pose: "parado" }, { f: 18, pose: "falando" }], bob: (f) => (fala(f) ? Math.min(1, (t.rms[f] ?? 0) * 4) : 0),
        face: (f) => (f < 18 ? { eyes: "aberto", brows: "neutra", mouth: "X", turn: 0.3, look: [0.4, 0] } : { eyes: "aberto", brows: "triste", mouth: fala(f) ?? "X", turn: 0.35, look: [0.4, 0] }) }] },
    // seed 58: a piscada automática cai uma vez só, no quadro 110
    { id: "desconfia", f0: 90, tipo: "close", fundo: "sala-estante", cam: [{ f: 90, x: 540, y: 960, z: 1 }, { f: 162, x: 540, y: 960, z: 1.07, ease: "linear" }],
      atores: [{ def: dalia, x: 520, y: 2370, s: 2.95, seed: 58, pulo: false, keys: [{ f: 90, pose: "braços cruzados" }], face: (f) => ({ eyes: "meio", brows: "brava", mouth: f < 126 ? "X" : "tristeza", turn: -0.3, look: f < 116 ? [-0.6, 0] : [-0.2, 0] }) }] },
    { id: "chora", f0: 162, tipo: "close", fundo: "sala-janela", cam: [{ f: 162, x: 540, y: 960, z: 1 }, { f: 240, x: 540, y: 960, z: 1.08, ease: "linear" }],
      atores: [{ def: nilo, x: 480, y: 2470, s: 2.85, seed: 5, pulo: false, keys: [{ f: 162, pose: "chorando" }], face: () => nilo.poses["chorando"]!.face }] },
  ],
  legendas: [{ f0: 20, f1: 84, texto: "Você confia\nem mim?", y: 386 }],
};
