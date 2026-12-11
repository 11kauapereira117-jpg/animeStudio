/**
 * Teste de 20 s do Motor Tel RTR V1: "O Bilhete" (história original).
 *
 * Lia acha um bilhete assinado só com "D.", desconfia do Davi, e à noite descobre que é um convite
 * para a feira de ciências. Três cenários, dois personagens, 15 planos, cortes presos às palavras.
 */
import type { ActionDef, PropDef } from "@anime-studio/core";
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

export function bilheteStory(t: Timings): SceneStory[] {
  const cut = (line: number, word: string, lead = 0.12) => +(wordTime(t, line, word) - lead).toFixed(3);
  const A = +((t.lines[2].end + t.lines[3].start) / 2).toFixed(3); // corredor → rua
  const B = +((t.lines[3].end + t.lines[4].start) / 2).toFixed(3); // rua → quarto

  // ---------------------------------------------------------------- corredor (0 → A)
  const walkAt = cut(2, "Ela", 0.15);
  const corredor: SceneStory = {
    id: "corredor",
    set: schoolCorridor,
    start: 0,
    end: A,
    actors: [
      { id: "lia", x: 330 },
      { id: "davi", x: 1210, face: "left" },
    ],
    props: [noteProp("note")],
    acting: [
      { at: 0, actor: "lia", action: "pose", control: "view", value: "half", duration: 0 },
      { at: 0, actor: "davi", action: "pose", control: "view", value: "half", duration: 0 },
      { at: 0, actor: "lia", action: "grab", prop: "note", anchor: "hand" },
      { at: 0.5, actor: "lia", action: "play", clip: "read", duration: 3.0, fadeIn: 0.35, fadeOut: 0.35 },
      { at: cut(0, "bilhete", 0.3), actor: "lia", action: "pose", control: "emotion", value: "surprised", duration: 0.2 },
      { at: cut(1, "Sem", 0), actor: "lia", action: "fx", type: "question" },
      { at: cut(1, "Só", 0.05), actor: "lia", action: "pose", control: "emotion", value: "nervous", duration: 0.25 },
      { at: cut(1, "Só", 0), actor: "lia", action: "play", clip: "think", duration: 1.6, fadeIn: 0.3, fadeOut: 0.3 },
      { at: cut(1, "D", 0), actor: "lia", action: "pose", control: "emotion", value: "determined", duration: 0.2 },
      { at: cut(1, "D", 0), actor: "lia", action: "fx", type: "exclaim" },
      { at: walkAt + 0.05, actor: "lia", action: "pose", control: "view", value: "profile", duration: 0.25 },
      { at: walkAt + 0.1, actor: "lia", action: "walkTo", x: 900, duration: 1.45, clip: "march" },
      { at: walkAt + 0.3, actor: "davi", action: "lookAt", target: "lia" },
      { at: walkAt + 1.6, actor: "lia", action: "lookAt", target: "davi" },
      { at: cut(2, "Ele", 0.2), actor: "davi", action: "pose", control: "emotion", value: "nervous", duration: 0.2 },
      { at: cut(2, "jurou", 0.05), actor: "davi", action: "play", clip: "shrug", duration: 1.2, fadeIn: 0.2, fadeOut: 0.3 },
      { at: cut(2, "jurou", 0), actor: "lia", action: "pose", control: "emotion", value: "annoyed", duration: 0.25 },
      { at: cut(2, "sabia", 0), actor: "davi", action: "fx", type: "sweat" },
    ] as ActionDef[],
    shots: [
      { at: 0, kind: "geral", push: 1.1, label: "geral — corredor de manhã" },
      { at: cut(0, "bilhete", 0.15), kind: "medio", on: ["lia"], push: 1.06, label: "médio — Lia lê o bilhete" },
      { at: cut(1, "Sem"), kind: "inserto", push: 1.12, label: "inserto — o bilhete: só \"D.\"" },
      { at: cut(1, "Só"), kind: "close", on: ["lia"], push: 1.05, label: "close — Lia desconfiada" },
      { at: walkAt, kind: "inteiro", on: ["lia"], follow: "lia", offsetX: 150, label: "inteiro em travelling — Lia vai até o Davi" },
      { at: cut(2, "Ele", 0.15), kind: "dois", on: ["davi", "lia"], push: 1.06, label: "dois — Davi dá de ombros" },
      { at: cut(2, "sabia", 0.1), kind: "close", on: ["davi"], push: 1.04, label: "close — Davi suando" },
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
      { id: "lia", x: -330 },
      { id: "davi", x: -60 },
    ],
    acting: [
      { at: 0, actor: "lia", action: "pose", control: "view", value: "profile", duration: 0 },
      { at: 0, actor: "davi", action: "pose", control: "view", value: "profile", duration: 0 },
      { at: 0, actor: "davi", action: "walkTo", x: 700, duration: B - A + 0.2 },
      { at: 0, actor: "lia", action: "walkTo", x: 430, duration: B - A + 0.2 },
      { at: 0.2, actor: "lia", action: "lookAt", target: "davi" },
      { at: r(cut(3, "ele", 0.3)), actor: "davi", action: "pose", control: "emotion", value: "happy", duration: 0.25 },
      { at: r(cut(3, "parava", 0)), actor: "davi", action: "fx", type: "sparkle", scale: 1.8 },
      { at: r(cut(3, "sorrir", 0.2)), actor: "lia", action: "pose", control: "emotion", value: "smug", duration: 0.25 },
    ] as ActionDef[],
    shots: [
      { at: 0, kind: "geral", x: 0, pan: 260, label: "geral em travelling — rua ao pôr do sol" },
      { at: r(cut(3, "ele")), kind: "medio", on: ["davi"], follow: "davi", offsetX: 90, label: "médio em travelling — Davi sorrindo à toa" },
      { at: r(cut(3, "sorrir", 0.1)), kind: "medio", on: ["lia"], follow: "lia", offsetX: 90, label: "médio em travelling — Lia de olho nele" },
    ],
  };

  // ---------------------------------------------------------------- quarto (B → fim)
  const q = (x: number) => +(x - B).toFixed(3);
  const blush = q(wordTime(t, 5, "vermelha"));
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
      { at: 0.2, actor: "lia", action: "play", clip: "read", duration: q(cut(5, "E", 0.1)) - 0.2, fadeIn: 0.3, fadeOut: 0.3 },
      { at: q(cut(5, "convite", 0)), actor: "lia", action: "pose", control: "emotion", value: "surprised", duration: 0.2 },
      { at: q(cut(5, "E", 0.1)), actor: "lia", action: "pose", control: "view", value: "front", duration: 0.3 },
      { at: q(cut(5, "E", 0)), actor: "lia", action: "pose", control: "emotion", value: "flustered", duration: 0.25 },
      { at: blush - 0.05, actor: "lia", action: "pose", control: "faceFx", value: "blush", duration: 0.2 },
      { at: blush, actor: "lia", action: "fx", type: "hearts", anchor: "face", offset: [95, 10], scale: 1.6, duration: 1.4 },
      { at: blush + 0.08, actor: "lia", action: "fx", type: "sparkle", anchor: "face", offset: [-95, 0], scale: 1.4 },
      { at: blush, action: "camera", punch: 0.12 },
      { at: blush + 0.6, actor: "lia", action: "play", clip: "cheer", duration: 1.4, fadeIn: 0.2, fadeOut: 0.3 },
      { at: blush + 0.6, actor: "lia", action: "pose", control: "emotion", value: "joy", duration: 0.2 },
      { at: blush + 0.7, action: "particles", preset: "confetti", x: 600, y: 900, scale: 0.9 },
    ] as ActionDef[],
    shots: [
      { at: 0, kind: "geral", push: 1.08, label: "geral — quarto à noite" },
      { at: q(cut(4, "leu")), kind: "medio", on: ["lia"], push: 1.05, label: "médio — Lia relê o bilhete" },
      { at: q(cut(5, "Era")), kind: "inserto", push: 1.1, label: "inserto — o convite" },
      { at: q(cut(5, "E")), kind: "close", on: ["lia"], push: 1.03, label: "close — a reação: Lia fica vermelha" },
      { at: blush + 0.55, kind: "inteiro", on: ["lia"], push: 1.04, label: "inteiro — comemoração" },
    ],
  };

  return [corredor, rua, quarto];
}
