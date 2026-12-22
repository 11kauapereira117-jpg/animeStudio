/** "Toda vez que você espirra, volta pro seu ex", PARTE 2. Prévia: só os 10 primeiros segundos (o resto espera aprovação).
 * Nilo narra; Dália faz a Júlia. Câmera parada, Nilo no meio, cortes a cada 2 a 3 s, no começo das frases. */
import { CASAL } from "../../library/characters/casal";
import timingJson from "../../public/espirro2/timing.json";
import type { Cena } from "../engine/cena";
import type { Legenda } from "../engine/legenda";
import { FPS } from "../formato";
import type { FaceState } from "../rig/face";
import { visemeAt, type Timing } from "../rig/lipsync";
import { FUMO } from "../scenes/espirro2";
const t = timingJson as Timing, { nilo, dalia } = CASAL, q = (s: number) => Math.round(s * FPS);
const palavra = (l: number, p: number) => q(t.lines[l]!.words[p]!.s), fala = (f: number) => visemeAt(t, "nilo", f, FPS) ?? "X";
const PARADA = [{ f: 0, x: 540, y: 960, z: 1 }], DUR = 240;
const C2 = q(t.lines[1]!.s) - 3, C3 = q(t.lines[2]!.s) - 3, C4 = q(t.lines[3]!.s) - 2, OITO = palavra(1, 3), COCA = palavra(4, 1), SUSTO = palavra(4, 2);
FUMO.acende = palavra(3, 2);
/** [frase, primeira palavra, linhas]: `*` marca a palavra forte. */
const blocos: [number, number, string[]][] = [[0, 0, ["Nessa cidade,"]], [0, 2, ["toda vez que", "você *espirra,"]], [0, 7, ["volta pro", "seu *ex."]], [1, 0, ["Eu estava há", "*oito *meses"]], [1, 5, ["sem espirrar."]], [2, 0, ["Até o dia", "do meu", "*casamento."]], [3, 0, ["O padre acendeu", "o *incenso."]], [4, 0, ["Meu nariz", "*coçou."]]];
const ini = blocos.map(([l, p]) => palavra(l, p));
const legendas: Legenda[] = blocos.map(([l, p, ls], i) => { let n = p; return { f0: ini[i]!, f1: Math.min(ini[i + 1] ?? DUR, q(t.lines[l]!.e) + 4, [C2, C3, C4].find((c) => c > ini[i]!) ?? DUR), texto: ls.join(" ").replaceAll("*", ""), x: 540, y: 272 + ls.length * 59,
  palavras: ls.flatMap((x, k) => x.split(" ").map((w) => ({ f: palavra(l, n++), t: w.replace("*", ""), l: k, forte: w.startsWith("*") }))) }; });
const conta = (f: number, extra: Partial<FaceState> = {}): FaceState => ({ eyes: "aberto", brows: "neutra", mouth: fala(f), ...extra });
export const espirro2: Cena = {
  id: "espirro2", dur: DUR, audio: "espirro2/mix.wav", legendas,
  contador: (f) => (f >= OITO ? 8 : Math.min(7, 1 + Math.floor(f / ((C2 - 4) / 7)))),
  planos: [
    { id: "1-rua", f0: 0, tipo: "aberto", fundo: "e2-rua", cam: PARADA, atores: [{ def: nilo, x: 540, y: 1740, s: 1.4, seed: 1, pulo: false, keys: [{ f: 0, pose: "parado" }, { f: palavra(0, 2), pose: "falando" }, { f: palavra(0, 7), pose: "parado" }], face: (f) => conta(f, f >= palavra(0, 7) ? { brows: "triste", eyes: "meio" } : {}) }] },
    { id: "2-casa", f0: C2, tipo: "medio", fundo: "e2-casa", cam: PARADA, atores: [{ def: nilo, x: 540, y: 2080, s: 1.9, seed: 1, pulo: false, keys: [{ f: C2, pose: "braços cruzados" }], face: (f) => conta(f, { brows: "alta" }) }] },
    { id: "3-casamento", f0: C3, tipo: "aberto", fundo: "e2-igreja", cam: PARADA, atores: [
      { def: nilo, x: 540, y: 1740, s: 1.25, seed: 1, pulo: false, keys: [{ f: C3, pose: "parado" }], face: (f) => conta(f) },
      { def: dalia, x: 826, y: 1735, s: 1.18, seed: 2, pulo: false, keys: [{ f: C3, pose: "parado" }], face: () => ({ eyes: "aberto", brows: "alta", mouth: "sorriso", turn: -0.5, look: [-0.7, 0] }) }] },
    { id: "4-incenso", f0: C4, tipo: "medio", fundo: "e2-igreja", cam: PARADA, atores: [{ def: nilo, x: 540, y: 2060, s: 1.85, seed: 1, pulo: false, keys: [{ f: C4, pose: "parado" }, { f: SUSTO, pose: "assustado" }],
      // o nariz coça: a cabeça dá trancos curtos de 2 em 2 quadros
      bob: (f) => (f >= COCA ? (Math.floor(f / 2) % 2) * 0.8 : 0),
      face: (f) => (f < FUMO.acende + 8 ? conta(f) : f < COCA ? conta(f, { look: [-0.8, 0.3], turn: -0.4 }) : f < SUSTO ? { eyes: "triste", brows: "alta", mouth: fala(f), look: [0, 0.7] } : { eyes: "surpreso", brows: "alta", mouth: "dentes", look: [0, 0.5] }) }] },
  ],
};
