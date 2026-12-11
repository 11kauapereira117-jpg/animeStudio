/**
 * Teste de 20 s do Motor Tel RTR: "O Bilhete" (história original) — V1.2.
 *
 * Lia acha um bilhete assinado só com "D.", desconfia do Davi, e à noite descobre que é um convite
 * para a feira de ciências. Mesma história, mesmos personagens, mesmos cenários e os mesmos tempos
 * de corte da V1/V1.1 (presos às palavras da narração original, para o áudio encaixar na edição).
 *
 * V1.2: caminhada e gestos próprios (engine/motion.ts: antecipação, exagero, acomodação, pose viva),
 * corpo inteiro reagindo junto com o rosto (susto = pulinho para trás; acusação = braço esticado e
 * dedo balançando; recuo de meio passo; coçar a cabeça; mãos nas bochechas; pulo de alegria),
 * interação de verdade entre os dois (olhares cruzados, um reage ao gesto do outro), câmera sempre
 * em movimento lento, planos maiores e pequenos efeitos nos momentos importantes.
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

/** Desfoque do primeiro plano nos closes e médios (o fundo é desfocado no render: src/TelSequence.tsx). */
const DOF = 7;

/** Gesto de reação: clipe próprio numa camada acima da caminhada/respiração (o corpo todo atua). */
const gest = (actor: string, at: number, clip: string, duration: number, extra: Partial<Record<string, unknown>> = {}): ActionDef =>
  ({ at: +at.toFixed(3), actor, action: "play", clip, duration, layer: 1, fadeIn: 0.1, fadeOut: 0.3, ...extra }) as unknown as ActionDef;

export function bilheteStory(t: Timings): SceneStory[] {
  const w = (line: number, word: string) => wordTime(t, line, word);
  const cut = (line: number, word: string, lead = 0.12) => +(w(line, word) - lead).toFixed(3);
  const A = +((t.lines[2].end + t.lines[3].start) / 2).toFixed(3); // corredor → rua
  const B = +((t.lines[3].end + t.lines[4].start) / 2).toFixed(3); // rua → quarto

  // ---------------------------------------------------------------- corredor (0 → A)
  const walkAt = cut(2, "Ela", 0.15);
  const twoShot = cut(2, "Ele", 0.15);
  const daviClose = cut(2, "sabia", 0.1);
  const corredor: SceneStory = {
    id: "corredor",
    set: schoolCorridor,
    start: 0,
    end: A,
    actors: [
      { id: "lia", x: 360 },
      { id: "davi", x: 1120, face: "left" },
    ],
    props: [noteProp("note")],
    acting: [
      // Lia de costas, mexendo no armário aberto; vira com o bilhete na mão (virada desenhada)
      { at: 0, actor: "lia", action: "pose", control: "view", value: "back", duration: 0 },
      { at: 0, actor: "davi", action: "pose", control: "view", value: "half", duration: 0 },
      { at: 0, actor: "lia", action: "grab", prop: "note", anchor: "hand" },
      { at: 0.15, actor: "lia", action: "play", clip: "hold", duration: 1.0, fadeIn: 0.3, fadeOut: 0.3 },
      { at: 1.05, actor: "lia", action: "pose", control: "view", value: "half", duration: 0.45 },
      { at: 1.35, actor: "lia", action: "play", clip: "read", duration: 2.9, fadeIn: 0.35, fadeOut: 0.4 },
      // susto ao ler: rosto primeiro, o corpo dá um pulinho para trás e os braços se abrem; linhas de foco
      ...expr("lia", w(0, "bilhete") - 0.1, "susto", 0.15),
      gest("lia", w(0, "bilhete") - 0.04, "telStartle", 0.95, { fadeOut: 0.4 }),
      { at: w(0, "bilhete"), actor: "lia", action: "fx", type: "surprise" },
      { at: w(0, "bilhete") - 0.02, action: "fx", type: "focusLines", actor: "lia", duration: 0.45, layer: "behind" },
      ...expr("lia", w(0, "armário") + 0.15, "surpresa", 0.3),
      { at: cut(1, "Sem", 0), actor: "lia", action: "fx", type: "question" },
      // close: desconfiança, mão no queixo (dedo batendo); no "D." o olhar vai para a direita (motiva o corte)
      ...expr("lia", cut(1, "Só", 0.02), "desconfianca", 0.3),
      gest("lia", cut(1, "Só", 0), "telThink", 1.55, { fadeIn: 0.15, fadeOut: 0.35, layer: 2 }),
      { at: w(1, "D") - 0.1, actor: "lia", action: "lookAt", target: [1500, 900] },
      ...expr("lia", w(1, "D"), "neutro", 0.2),
      { at: w(1, "D"), actor: "lia", action: "pose", control: "emotion", value: "determined", duration: 0.2 },
      { at: w(1, "D") + 0.05, actor: "lia", action: "fx", type: "exclaim" },
      // caminhada decidida até o Davi; ele a vê chegando, vira o corpo para ela e fica sem graça
      { at: walkAt, actor: "lia", action: "lookAt", target: null },
      { at: walkAt + 0.02, actor: "lia", action: "pose", control: "view", value: "profile", duration: 0.25 },
      { at: walkAt + 0.12, actor: "lia", action: "walkTo", x: 915, duration: 1.5, clip: "telWalk" },
      { at: walkAt + 0.14, actor: "lia", action: "fx", type: "dust", anchor: "origin", offset: [-40, 0], scale: 0.7 },
      { at: walkAt + 0.4, actor: "davi", action: "lookAt", target: "lia" },
      { at: walkAt + 0.55, actor: "davi", action: "pose", control: "view", value: "q24", duration: 0.35 },
      ...expr("davi", walkAt + 0.8, "semGraca", 0.25),
      gest("davi", walkAt + 0.85, "telScratch", twoShot - walkAt - 0.5, { fadeOut: 0.2 }),
      // dois: Lia estica o braço e aponta para ele ("foi você!"); Davi recua meio passo, mãos para cima
      { at: twoShot - 0.05, actor: "lia", action: "lookAt", target: "davi" },
      { at: twoShot - 0.05, actor: "lia", action: "pose", control: "view", value: "half", duration: 0.25 },
      ...expr("lia", twoShot, "desconfianca", 0.25),
      gest("lia", twoShot + 0.02, "telAccuse", 1.2, { fadeOut: 0.35 }),
      ...expr("davi", twoShot + 0.22, "susto", 0.12),
      gest("davi", twoShot + 0.22, "telFlinch", 0.7, { fadeIn: 0.2, fadeOut: 0.3 }),
      { at: twoShot + 0.25, actor: "davi", action: "fx", type: "surprise", scale: 0.9 },
      // close do Davi: dá de ombros, sorriso amarelo, coça a cabeça e desvia o olhar suando
      ...expr("davi", daviClose, "semGraca", 0.2),
      { at: cut(2, "jurou", 0), actor: "davi", action: "play", clip: "shrug", duration: 1.0, layer: 2, fadeIn: 0.15, fadeOut: 0.3 },
      { at: daviClose + 0.05, actor: "davi", action: "lookAt", target: [1600, 700] },
      gest("davi", daviClose + 0.35, "telScratch", A - daviClose - 0.35, { fadeOut: 0.15 }),
      { at: cut(2, "sabia", 0), actor: "davi", action: "fx", type: "sweat" },
    ] as ActionDef[],
    shots: [
      { at: 0, kind: "geral", on: ["lia"], x: 470, label: "geral — corredor de manhã, Lia no armário" },
      { at: cut(0, "bilhete", 0.15), kind: "medio", on: ["lia"], blur: DOF, label: "médio — Lia lê o bilhete (susto)" },
      { at: cut(1, "Sem"), kind: "inserto", label: "inserto — o bilhete: só \"D.\"" },
      { at: cut(1, "Só"), kind: "close", on: ["lia"], blur: DOF, label: "close — Lia desconfiada, olha para o lado" },
      { at: walkAt, kind: "inteiro", on: ["lia"], follow: "lia", offsetX: 185, label: "inteiro em travelling — Lia vai até o Davi" },
      { at: twoShot, kind: "dois", on: ["davi", "lia"], blur: DOF, label: "médio a dois — Lia acusa, Davi recua" },
      { at: daviClose, kind: "close", on: ["davi"], blur: DOF, label: "close — Davi sem graça, suando" },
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
      // Davi vai na frente todo contente (andar gingado); Lia atrás, no passo normal, de olho nele
      { at: 0, actor: "davi", action: "walkTo", x: 640, duration: B - A + 0.3, clip: "telStrut" },
      { at: 0, actor: "lia", action: "walkTo", x: 330, duration: B - A + 0.3, clip: "telWalk" },
      { at: 0.1, actor: "lia", action: "lookAt", target: "davi" },
      ...expr("davi", 0, "alegria", 0),
      ...expr("lia", 0, "desconfianca", 0),
      // ele olha para trás e acena para ela, sorrindo; ela não acena de volta
      { at: r(w(3, "parava")) - 0.15, actor: "davi", action: "lookAt", target: "lia" },
      { at: r(w(3, "parava")) - 0.1, actor: "davi", action: "play", clip: "wave", duration: 0.9, layer: 1, fadeIn: 0.15, fadeOut: 0.3 },
      { at: r(w(3, "parava")), actor: "davi", action: "fx", type: "sparkle", scale: 1.4 },
      { at: r(w(3, "parava")) + 0.8, actor: "davi", action: "lookAt", target: null },
      // Lia cruza o braço no queixo, desconfiada, e revira os olhos
      { at: r(w(3, "sorrir") - 0.3), actor: "lia", action: "pose", control: "emotion", value: { smug: 0.3, annoyed: 0.7 }, duration: 0.25 },
      gest("lia", r(w(3, "sorrir") - 0.35), "telThink", 1.2, { fadeIn: 0.2, fadeOut: 0.3 }),
      { at: r(w(3, "sorrir")), actor: "lia", action: "lookAt", target: [600, 300] },
    ] as ActionDef[],
    shots: [
      { at: 0, kind: "geral", on: ["davi"], x: -60, pan: 260, label: "geral em travelling — rua ao pôr do sol" },
      { at: r(cut(3, "ele")), kind: "medio", on: ["davi"], follow: "davi", offsetX: 100, blur: DOF, label: "médio em travelling — Davi sorrindo à toa, acena" },
      { at: r(cut(3, "sorrir", 0.1)), kind: "medio", on: ["lia"], follow: "lia", offsetX: 100, blur: DOF, label: "médio em travelling — Lia desconfiada" },
    ],
  };

  // ---------------------------------------------------------------- quarto (B → fim)
  const q = (x: number) => +(x - B).toFixed(3);
  const blush = q(w(5, "vermelha"));
  const reaction = q(cut(5, "E"));
  const joy = blush + 0.55;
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
      // tristeza: ombros caídos, cabeça baixa, suspiro (acha que foi brincadeira)
      ...expr("lia", 0, "tristeza", 0),
      gest("lia", 0, "telSad", 1.15, { fadeIn: 0.05, fadeOut: 0.4 }),
      { at: 0.25, actor: "lia", action: "fx", type: "gloom", scale: 0.8, duration: 0.9 },
      { at: q(w(4, "leu") - 0.25), actor: "lia", action: "play", clip: "read", duration: reaction - q(w(4, "leu") - 0.25) - 0.05, fadeIn: 0.35, fadeOut: 0.3 },
      ...expr("lia", q(w(4, "leu")), "neutro", 0.4),
      ...expr("lia", q(w(5, "convite")), "surpresa", 0.2),
      // close: surpresa → vergonha (mãos nas bochechas, rubor, balançando) → alegria
      { at: reaction, actor: "lia", action: "pose", control: "view", value: "front", duration: 0.3 },
      { at: reaction, actor: "lia", action: "lookAt", target: null },
      ...expr("lia", blush - 0.12, "vergonha", 0.2),
      gest("lia", blush - 0.2, "telShy", joy - blush + 0.25, { fadeOut: 0.25 }),
      { at: blush - 0.1, actor: "lia", action: "pose", control: "head", value: "q24", duration: 0.3 },
      { at: blush, actor: "lia", action: "fx", type: "hearts", anchor: "face", offset: [95, 10], scale: 1.6, duration: 1.4 },
      { at: blush + 0.08, actor: "lia", action: "fx", type: "sparkle", anchor: "face", offset: [-95, 0], scale: 1.4 },
      { at: blush + 0.5, actor: "lia", action: "pose", control: "head", value: null, duration: 0.2 },
      // alegria: pulo com os braços em V, confete caindo de cima (sem tapar o rosto), brilho
      ...expr("lia", joy, "alegria", 0.2),
      gest("lia", joy + 0.05, "telJoy", DURATION - B - joy, { fadeIn: 0.12, fadeOut: 0.01 }),
      { at: joy + 0.1, action: "particles", preset: "confetti", x: 600, y: 420, scale: 1.1 },
      { at: joy + 0.12, actor: "lia", action: "fx", type: "burst", scale: 1.1 },
      { at: joy + 0.3, actor: "lia", action: "fx", type: "sparkle", anchor: "face", offset: [110, -60], scale: 1.2 },
    ] as ActionDef[],
    shots: [
      { at: 0, kind: "geral", on: ["lia"], label: "geral — quarto à noite, Lia triste" },
      { at: q(cut(4, "leu")), kind: "medio", on: ["lia"], blur: DOF, label: "médio — Lia relê o bilhete" },
      { at: q(cut(5, "Era")), kind: "inserto", label: "inserto — o convite" },
      { at: reaction, kind: "close", on: ["lia"], blur: DOF, label: "close — surpresa e vergonha: Lia fica vermelha" },
      { at: joy, kind: "inteiro", on: ["lia"], label: "inteiro — alegria, comemoração" },
    ],
  };

  return [corredor, rua, quarto];
}
