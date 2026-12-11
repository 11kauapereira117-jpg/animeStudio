/**
 * Teste de 20 s do Motor Tel RTR: "O Bilhete" (história original) — V1.1.
 *
 * Lia acha um bilhete assinado só com "D.", desconfia do Davi, e à noite descobre que é um convite
 * para a feira de ciências. Mesma história, mesmos personagens e os mesmos tempos de cada momento da
 * V1 (presos às palavras da narração original, para o áudio encaixar depois na edição externa).
 *
 * V1.1: atuação em cadeia (rosto → olhar → corpo), cortes motivados por ação ou olhar, caminhada
 * natural acompanhada pela câmera, interação entre os dois, expressões compostas, sem zoom
 * involuntário (sem punch, sem push em closes e médios).
 */
import type { ActionDef, PropDef } from "@anime-studio/core";
import { expr } from "../engine/acting";
import { type SceneStory, type Timings, wordTime } from "../engine/production";
import { bedroomNight, schoolCorridor, sunsetStreet } from "../engine/sets";

export const DURATION = 20;

/** O bilhete dobrado na mão da Lia (desenhado em volta do ponto onde a mão segura). */
const noteProp = (id: string): PropDef => ({
  id,
  art: `<g stroke="#2b2330" stroke-width="2.5" stroke-linejoin="round"><path d="M-6 -30 L40 -36 L46 10 L0 16 Z" fill="#fffaf0"/><path d="M4 -22 L36 -26 M6 -12 L38 -16 M8 -2 L30 -5" stroke="#a8c6e8" stroke-width="2"/><text x="28" y="8" font-family="DejaVu Serif, serif" font-style="italic" font-weight="700" font-size="16" fill="#c4403a" stroke="none">D.</text></g>`,
  x: 0,
  y: 0,
  z: 2,
});

/** Desfoque do primeiro plano nos closes e médios (só camadas com parallax ≠ 1 desfocam). */
const DOF = 7;

export function bilheteStory(t: Timings): SceneStory[] {
  const w = (line: number, word: string) => wordTime(t, line, word);
  const cut = (line: number, word: string, lead = 0.12) => +(w(line, word) - lead).toFixed(3);
  const A = +((t.lines[2].end + t.lines[3].start) / 2).toFixed(3); // corredor → rua
  const B = +((t.lines[3].end + t.lines[4].start) / 2).toFixed(3); // rua → quarto

  // ---------------------------------------------------------------- corredor (0 → A)
  const walkAt = cut(2, "Ela", 0.15);
  const twoShot = cut(2, "Ele", 0.15);
  const corredor: SceneStory = {
    id: "corredor",
    set: schoolCorridor,
    start: 0,
    end: A,
    actors: [
      { id: "lia", x: 360 },
      { id: "davi", x: 1150, face: "left" },
    ],
    props: [noteProp("note")],
    acting: [
      // Lia de costas, mexendo no armário aberto; vira com o bilhete na mão (virada desenhada).
      { at: 0, actor: "lia", action: "pose", control: "view", value: "back", duration: 0 },
      { at: 0, actor: "davi", action: "pose", control: "view", value: "half", duration: 0 },
      { at: 0, actor: "lia", action: "grab", prop: "note", anchor: "hand" },
      { at: 0.15, actor: "lia", action: "play", clip: "hold", duration: 1.0, fadeIn: 0.3, fadeOut: 0.3 },
      { at: 1.05, actor: "lia", action: "pose", control: "view", value: "half", duration: 0.45 },
      { at: 1.35, actor: "lia", action: "play", clip: "read", duration: 2.9, fadeIn: 0.35, fadeOut: 0.4 },
      // susto ao ler (rosto primeiro, depois o corpo recua um pouco)
      ...expr("lia", w(0, "bilhete") - 0.1, "susto", 0.15),
      { at: w(0, "bilhete"), actor: "lia", action: "fx", type: "surprise" },
      ...expr("lia", w(0, "armário") + 0.15, "surpresa", 0.3),
      { at: cut(1, "Sem", 0), actor: "lia", action: "fx", type: "question" },
      // close: desconfiança, mão no queixo; no "D." o olhar vai para a direita (motiva o corte)
      ...expr("lia", cut(1, "Só", 0.02), "desconfianca", 0.3),
      { at: cut(1, "Só", 0), actor: "lia", action: "play", clip: "think", duration: 1.5, fadeIn: 0.35, fadeOut: 0.35 },
      { at: w(1, "D") - 0.1, actor: "lia", action: "lookAt", target: [1500, 900] },
      ...expr("lia", w(1, "D"), "neutro", 0.2),
      { at: w(1, "D"), actor: "lia", action: "pose", control: "emotion", value: "determined", duration: 0.2 },
      { at: w(1, "D") + 0.05, actor: "lia", action: "fx", type: "exclaim" },
      // caminhada até o Davi (passo natural), Davi percebe e fica sem graça
      { at: walkAt, actor: "lia", action: "lookAt", target: null },
      { at: walkAt + 0.02, actor: "lia", action: "pose", control: "view", value: "profile", duration: 0.25 },
      { at: walkAt + 0.12, actor: "lia", action: "walkTo", x: 840, duration: 1.5 },
      { at: walkAt + 0.5, actor: "davi", action: "lookAt", target: "lia" },
      ...expr("davi", walkAt + 0.8, "semGraca", 0.25),
      // dois: Lia aponta (acusa), Davi recua meio passo e dá de ombros
      { at: twoShot - 0.05, actor: "lia", action: "lookAt", target: "davi" },
      ...expr("lia", twoShot, "desconfianca", 0.25),
      { at: twoShot + 0.05, actor: "lia", action: "play", clip: "point", duration: 1.0, fadeIn: 0.2, fadeOut: 0.3 },
      { at: twoShot + 0.25, actor: "davi", action: "play", clip: "scared", duration: 0.55, fadeIn: 0.12, fadeOut: 0.25 },
      { at: cut(2, "jurou", 0), actor: "davi", action: "play", clip: "shrug", duration: 1.3, fadeIn: 0.2, fadeOut: 0.35 },
      { at: cut(2, "sabia", 0.05), actor: "davi", action: "lookAt", target: [1600, 700] },
      { at: cut(2, "sabia", 0), actor: "davi", action: "fx", type: "sweat" },
    ] as ActionDef[],
    shots: [
      { at: 0, kind: "geral", push: 1.04, label: "geral — corredor de manhã, Lia no armário" },
      { at: cut(0, "bilhete", 0.15), kind: "medio", on: ["lia"], blur: DOF, label: "médio — Lia lê o bilhete (susto)" },
      { at: cut(1, "Sem"), kind: "inserto", push: 1.04, label: "inserto — o bilhete: só \"D.\"" },
      { at: cut(1, "Só"), kind: "close", on: ["lia"], blur: DOF, label: "close — Lia desconfiada, olha para o lado" },
      { at: walkAt, kind: "inteiro", on: ["lia"], follow: "lia", offsetX: 160, label: "inteiro em travelling — Lia vai até o Davi" },
      { at: twoShot, kind: "dois", on: ["davi", "lia"], blur: DOF, label: "médio a dois — Lia acusa, Davi dá de ombros" },
      { at: cut(2, "sabia", 0.1), kind: "close", on: ["davi"], blur: DOF, label: "close — Davi sem graça, suando" },
    ],
  };

  // ---------------------------------------------------------------- rua (A → B)
  const r = (x: number) => +(x - A).toFixed(3);
  const rua: SceneStory = {
    id: "rua",
    set: sunsetStreet,
    start: A,
    end: B,
    card: "NA VOLTA PRA CASA…",
    transition: { type: "fade", duration: 0.24, color: "#ffffff" },
    actors: [
      { id: "lia", x: -360 },
      { id: "davi", x: -60 },
    ],
    acting: [
      { at: 0, actor: "lia", action: "pose", control: "view", value: "profile", duration: 0 },
      { at: 0, actor: "davi", action: "pose", control: "view", value: "profile", duration: 0 },
      // Davi anda todo contente (strut), Lia no passo normal, de olho nele
      { at: 0, actor: "davi", action: "walkTo", x: 640, duration: B - A + 0.3, clip: "strut" },
      { at: 0, actor: "lia", action: "walkTo", x: 330, duration: B - A + 0.3 },
      { at: 0.1, actor: "lia", action: "lookAt", target: "davi" },
      ...expr("davi", 0, "alegria", 0),
      ...expr("lia", 0, "desconfianca", 0),
      { at: r(w(3, "parava")), actor: "davi", action: "fx", type: "sparkle", scale: 1.4 },
      { at: r(w(3, "sorrir") - 0.3), actor: "lia", action: "pose", control: "emotion", value: { smug: 0.3, annoyed: 0.7 }, duration: 0.25 },
    ] as ActionDef[],
    shots: [
      { at: 0, kind: "geral", x: -60, pan: 300, label: "geral em travelling — rua ao pôr do sol" },
      { at: r(cut(3, "ele")), kind: "medio", on: ["davi"], follow: "davi", offsetX: 110, blur: DOF, label: "médio em travelling — Davi sorrindo à toa" },
      { at: r(cut(3, "sorrir", 0.1)), kind: "medio", on: ["lia"], follow: "lia", offsetX: 110, blur: DOF, label: "médio em travelling — Lia desconfiada" },
    ],
  };

  // ---------------------------------------------------------------- quarto (B → fim)
  const q = (x: number) => +(x - B).toFixed(3);
  const blush = q(w(5, "vermelha"));
  const reaction = q(cut(5, "E"));
  const quarto: SceneStory = {
    id: "quarto",
    set: bedroomNight,
    start: B,
    end: DURATION,
    card: "À NOITE…",
    transition: { type: "fade", duration: 0.3, color: "#0d0a24" },
    actors: [{ id: "lia", x: 600 }],
    props: [noteProp("note")],
    acting: [
      { at: 0, actor: "lia", action: "pose", control: "view", value: "half", duration: 0 },
      { at: 0, actor: "lia", action: "grab", prop: "note", anchor: "hand" },
      // tristeza: acha que foi brincadeira
      ...expr("lia", 0, "tristeza", 0),
      { at: 0, actor: "lia", action: "play", clip: "tired", duration: 1.1, fadeIn: 0.2, fadeOut: 0.4, layer: 0 },
      { at: q(w(4, "leu") - 0.25), actor: "lia", action: "play", clip: "read", duration: reaction - q(w(4, "leu") - 0.25) - 0.05, fadeIn: 0.35, fadeOut: 0.3 },
      ...expr("lia", q(w(4, "leu")), "neutro", 0.4),
      ...expr("lia", q(w(5, "convite")), "surpresa", 0.2),
      // close: surpresa → vergonha (rubor, olhar baixo e de lado) → alegria
      { at: reaction, actor: "lia", action: "pose", control: "view", value: "front", duration: 0.3 },
      { at: reaction, actor: "lia", action: "lookAt", target: null },
      ...expr("lia", blush - 0.12, "vergonha", 0.2),
      { at: blush - 0.1, actor: "lia", action: "pose", control: "head", value: "q24", duration: 0.3 },
      { at: blush, actor: "lia", action: "fx", type: "hearts", anchor: "face", offset: [95, 10], scale: 1.6, duration: 1.4 },
      { at: blush + 0.08, actor: "lia", action: "fx", type: "sparkle", anchor: "face", offset: [-95, 0], scale: 1.4 },
      { at: blush + 0.5, actor: "lia", action: "pose", control: "head", value: null, duration: 0.2 },
      ...expr("lia", blush + 0.55, "alegria", 0.2),
      { at: blush + 0.6, actor: "lia", action: "play", clip: "cheer", duration: 1.4, fadeIn: 0.2, fadeOut: 0.3 },
      { at: blush + 0.65, action: "particles", preset: "confetti", x: 600, y: 900, scale: 0.9 },
    ] as ActionDef[],
    shots: [
      { at: 0, kind: "geral", push: 1.04, label: "geral — quarto à noite, Lia triste" },
      { at: q(cut(4, "leu")), kind: "medio", on: ["lia"], blur: DOF, label: "médio — Lia relê o bilhete" },
      { at: q(cut(5, "Era")), kind: "inserto", push: 1.04, label: "inserto — o convite" },
      { at: reaction, kind: "close", on: ["lia"], blur: DOF, label: "close — surpresa e vergonha: Lia fica vermelha" },
      { at: blush + 0.55, kind: "inteiro", on: ["lia"], label: "inteiro — alegria, comemoração" },
    ],
  };

  return [corredor, rua, quarto];
}
