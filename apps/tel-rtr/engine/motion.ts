/**
 * Motor Tel RTR V1.2 — clipes de movimento próprios do Tel RTR, escritos como DADOS no personagem
 * (o `clips` do toon doc), sem tocar no motor.
 *
 * Por quê: a caminhada do kit tem 2–4 chaves por canal (braço vai e volta como pêndulo, joelho mal
 * dobra, quadril sobe e desce no tempo errado) e os gestos entram e saem por interpolação reta —
 * daí o "rígido / mecânico". Aqui:
 *  - caminhada como função contínua da fase do passo (amostrada densa → sem trancos nas chaves):
 *    pé apoiado em linha reta (sem patinar), pé no ar em arco com o joelho alto na passagem,
 *    quadril que desce logo após o contato e sobe na passagem, tronco que balança com o passo,
 *    ombro → cotovelo → pulso com atraso crescente (o antebraço "segue" o braço: follow-through);
 *  - respiração parada (idle) com troca de peso e braços soltos;
 *  - gestos de reação com antecipação (vai um pouco para trás), exagero (passa do ponto),
 *    acomodação e uma pose que continua viva (moving hold) — os 3 princípios que faltavam.
 * As poses-alvo dos gestos são tiradas dos próprios clipes do kit (mesmos sinais e limites de cada
 * articulação), então nenhuma pose sai "quebrada".
 */
import type { ToonDoc } from "@anime-studio/core";

type Key = [number, number | string, string?];
type Tracks = Record<string, Key[]>;
interface ClipDef {
  duration: number;
  loop?: boolean;
  stride?: number;
  clear?: boolean;
  tracks: Tracks;
}

const TAU = Math.PI * 2;
const r2 = (v: number) => Math.round(v * 100) / 100;

/** Valor de uma trilha do kit no instante t (interpolação linear entre as chaves; basta para poses paradas). */
function sample(track: Key[], t: number): number | string {
  if (t <= track[0][0]) return track[0][1];
  for (let i = 1; i < track.length; i++) {
    const [t1, v1] = track[i];
    if (t <= t1) {
      const [t0, v0] = track[i - 1];
      if (typeof v0 !== "number" || typeof v1 !== "number") return v0;
      return v0 + ((v1 - v0) * (t - t0)) / Math.max(1e-6, t1 - t0);
    }
  }
  return track[track.length - 1][1];
}

/** Pose de um clipe do kit no instante t: canal → valor. */
function poseOf(doc: ToonDoc, clip: string, t: number): Record<string, number | string> {
  const c = (doc as unknown as { clips: Record<string, ClipDef> }).clips[clip];
  if (!c) throw new Error(`clipe ${clip} não existe`);
  return Object.fromEntries(Object.entries(c.tracks).map(([k, tr]) => [k, sample(tr, t)]));
}

/** Amostra uma função periódica da fase (0..1) em N chaves lineares (laço sem tranco na emenda). */
function cyc(T: number, f: (ph: number) => number, n = 28): Key[] {
  return Array.from({ length: n + 1 }, (_, i) => [r2((T * i) / n), r2(f(i / n)), "linear"] as Key);
}

// ------------------------------------------------------------------ caminhada
interface WalkStyle {
  /** Quanto o pé sobe na passagem (px do modelo). */
  lift: number;
  /** Sobe-e-desce do quadril. */
  bob: number;
  /** Balanço do ombro (graus). */
  swing: number;
  /** Inclinação do tronco para a frente (graus) e quanto ela balança. */
  lean: number;
  sway: number;
  /** Cotovelo: dobra média e quanto varia. */
  elbow: number;
  elbowAmp: number;
  /** Cabeça acompanhando com atraso. */
  head: number;
}

const NATURAL: WalkStyle = { lift: 30, bob: 7.5, swing: 30, lean: 3.5, sway: 1.4, elbow: -17, elbowAmp: 13, head: 1.6 };
/** Corrida: joelho alto, tronco bem inclinado, braços dobrados batendo forte. */
const RUN: WalkStyle = { lift: 62, bob: 13, swing: 58, lean: 11, sway: 1.8, elbow: -78, elbowAmp: 22, head: 2.4 };
const BOUNCY: WalkStyle = { lift: 34, bob: 10, swing: 40, lean: 1.5, sway: 2.4, elbow: -24, elbowAmp: 16, head: 3.2 };

/** Caminhada contínua com o mesmo passo (`stride`) e cadência da caminhada do kit — o motor calcula a velocidade dos pés com isso. */
function walkClip(base: ClipDef, s: WalkStyle): ClipDef {
  const T = base.duration;
  const A = Math.abs(Number(base.tracks["ik.footF.x"][0][1])); // meio passo (px do modelo)
  // pé: apoiado na 1ª metade (anda reto para trás, colado no chão), no ar na 2ª (arco com o joelho alto)
  const footX = (ph: number) => {
    ph = ((ph % 1) + 1) % 1;
    if (ph < 0.5) return A - 4 * A * ph;
    const u = (ph - 0.5) / 0.5;
    return -A + 2 * A * (u - Math.sin(TAU * u) / TAU); // ciclóide: sai e chega devagar
  };
  const footY = (ph: number) => {
    ph = ((ph % 1) + 1) % 1;
    if (ph < 0.5) return 0;
    const u = (ph - 0.5) / 0.5;
    return -s.lift * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 1.2); // sobe cedo (tira o dedo), desce no calcanhar
  };
  const arm = (ph: number, lag: number) => s.swing * Math.cos(TAU * (ph - lag));
  const elbow = (ph: number) => s.elbow - s.elbowAmp * Math.cos(TAU * (ph - 0.12)); // atraso: o antebraço segue o braço
  return {
    duration: T,
    loop: true,
    stride: base.stride,
    clear: true,
    tracks: {
      "ik.footF.x": cyc(T, (p) => footX(p)),
      "ik.footF.y": cyc(T, (p) => footY(p)),
      "ik.footB.x": cyc(T, (p) => footX(p + 0.5)),
      "ik.footB.y": cyc(T, (p) => footY(p + 0.5)),
      // desce logo depois do contato (absorve o peso) e sobe na passagem
      "bones.hips.y": cyc(T, (p) => 0.6 + s.bob * Math.cos(2 * TAU * (p - 0.07))),
      "bones.body.rotation": cyc(T, (p) => s.lean + s.sway * Math.cos(2 * TAU * (p - 0.1))),
      "bones.head.rotation": cyc(T, (p) => -1 - s.head * Math.cos(2 * TAU * (p - 0.18))),
      "bones.armF1.rotation": cyc(T, (p) => arm(p, 0.05)),
      "bones.armB1.rotation": cyc(T, (p) => arm(p + 0.5, 0.05)),
      "bones.armF2.rotation": cyc(T, (p) => elbow(p)),
      "bones.armB2.rotation": cyc(T, (p) => elbow(p + 0.5)),
      "bones.handF.rotation": cyc(T, (p) => 9 * Math.cos(TAU * (p - 0.2))),
      "bones.handB.rotation": cyc(T, (p) => 9 * Math.cos(TAU * (p + 0.5 - 0.2))),
    },
  };
}

/** Parado, mas vivo: respiração, troca de peso lenta, braços soltos com atraso. */
function idleClip(): ClipDef {
  const T = 4;
  return {
    duration: T,
    loop: true,
    clear: true,
    tracks: {
      "bones.hips.y": cyc(T, (p) => 1.4 * Math.sin(2 * TAU * p), 24), // 2 respirações
      "bones.body.rotation": cyc(T, (p) => 0.9 * Math.sin(TAU * p) + 0.5 * Math.sin(2 * TAU * p + 1), 24),
      "bones.head.rotation": cyc(T, (p) => 1.6 * Math.sin(TAU * (p - 0.12)) - 0.6 * Math.sin(2 * TAU * p), 24),
      "bones.root.x": cyc(T, (p) => 2.2 * Math.sin(TAU * p), 24),
      "bones.armF1.rotation": cyc(T, (p) => -2.5 + 2.2 * Math.sin(TAU * (p - 0.2)), 24),
      "bones.armB1.rotation": cyc(T, (p) => 2.5 + 2.2 * Math.sin(TAU * (p - 0.25)), 24),
      "bones.armF2.rotation": cyc(T, (p) => -6 - 2.5 * Math.sin(TAU * (p - 0.3)), 24),
      "bones.armB2.rotation": cyc(T, (p) => -6 - 2.5 * Math.sin(TAU * (p - 0.35)), 24),
    },
  };
}

// ------------------------------------------------------------------ gestos
interface GestureSpec {
  /** Pose-alvo: canal → valor (números são deslocamentos a partir do neutro; textos, variantes de mão). */
  pose: Record<string, number | string>;
  /** Tempo até a pose (s), antecipação (s) e quanto passa do ponto (fração). */
  attack?: number;
  antic?: number;
  over?: number;
  /** Acomodação depois do exagero (s) e quanto tempo a pose fica viva antes de o clipe "segurar". */
  settle?: number;
  hold?: number;
  /** Pequeno movimento durante a pose (canal → [amplitude, ciclos/s]). */
  alive?: Record<string, [number, number]>;
  clear?: boolean;
}

/** Oscilação da pose viva; amplitude negativa = só para um lado (pulinhos: nunca afunda no chão). */
const wave = (amp: number, hz: number, t: number) => (amp < 0 ? amp * Math.abs(Math.sin(Math.PI * hz * t)) : amp * Math.sin(TAU * hz * t));

function gesture(g: GestureSpec): ClipDef {
  const antic = g.antic ?? 0.08, attack = g.attack ?? 0.22, over = g.over ?? 0.12, settle = g.settle ?? 0.22, hold = g.hold ?? 1.2;
  const tA = antic, tP = antic + attack, tS = tP + settle, T = tS + hold;
  const tracks: Tracks = {};
  for (const [ch, v] of Object.entries(g.pose)) {
    if (typeof v !== "number") {
      tracks[ch] = [[0, v], [r2(T), v]];
      continue;
    }
    const keys: Key[] = [[0, 0]];
    if (antic > 0) keys.push([r2(tA), r2(-0.12 * v), "sineInOut"]);
    keys.push([r2(tP), r2(v * (1 + over)), "sineOut"], [r2(tS), r2(v), "sineInOut"]);
    const alive = g.alive?.[ch];
    const n = alive ? Math.max(4, Math.round(hold * alive[1] * 6)) : 1;
    for (let i = 1; i <= n; i++) {
      const t = tS + (hold * i) / n;
      const wob = alive ? wave(alive[0], alive[1], t - tS) : 0;
      keys.push([r2(t), r2(v * (1 + 0.04 * (i / n)) + wob), alive ? "linear" : "sineInOut"]); // pose viva: deriva 4%
    }
    tracks[ch] = keys;
  }
  for (const [ch, [amp, hz]] of Object.entries(g.alive ?? {})) {
    if (tracks[ch]) continue;
    const n = Math.max(4, Math.round(hold * hz * 6));
    tracks[ch] = [[0, 0], [r2(tS), 0], ...Array.from({ length: n }, (_, i) => {
      const t = tS + (hold * (i + 1)) / n;
      return [r2(t), r2(wave(amp, hz, t - tS)), "linear"] as Key;
    })];
  }
  return { duration: r2(T), loop: false, clear: g.clear ?? false, tracks };
}

/**
 * O passo do Jamal na fase p (0..1 de um ciclo de 2 s): `lado` (-1..1, para onde o corpo vai) e `pulo` (0..1, o
 * quique de cada passo). 1ª metade: direita, esquerda, DIREITA (e segura); 2ª metade: o espelho.
 */
export function jamal(p: number): { lado: number; pulo: number } {
  const h = p < 0.5 ? 1 : -1, q = (p % 0.5) / 0.5; // q: 0..1 dentro da metade
  const alvos = [h, -h, h], i = Math.min(2, Math.floor(q / 0.2)), u = q < 0.6 ? (q % 0.2) / 0.2 : 1;
  const de = i === 0 ? -h : alvos[i - 1], para = q < 0.6 ? alvos[i] : h;
  const e = u * u * (3 - 2 * u);
  return { lado: de + (para - de) * Math.min(1, e * 1.6), pulo: q < 0.6 ? Math.sin(Math.PI * u) : 0.15 * Math.sin(Math.PI * (q - 0.6) / 0.4) };
}

/**
 * Mola periódica (follow-through): a parte segue o alvo `fn` (função da fase de um ciclo de T s) com
 * atraso, passa do ponto e assenta. hz = rapidez (peso: menor = mais pesado), zeta = amortecimento
 * (< 0,5 passa do ponto). Simula 3 ciclos e devolve o último (laço sem emenda).
 */
export function mola(fn: (p: number) => number, T: number, hz = 3, zeta = 0.45, n = 240): (p: number) => number {
  const dt = T / n, w = 2 * Math.PI * hz, arr = new Float64Array(n + 1);
  let x = fn(0), v = 0;
  for (let k = 0; k <= 3 * n; k++) {
    const sub = 4; // 4 subpassos por amostra: estável mesmo com mola dura
    for (let j = 0; j < sub; j++) { const a = w * w * (fn(((k + j / sub) % n) / n) - x) - 2 * zeta * w * v; v += (a * dt) / sub; x += (v * dt) / sub; }
    if (k >= 2 * n) arr[k - 2 * n] = x;
  }
  return (p: number) => { const u = (((p % 1) + 1) % 1) * n, i = Math.floor(u), f = u - i; return arr[i] + (arr[Math.min(n, i + 1)] - arr[i]) * f; };
}

/** Quais canais ganham mola (antecipação/follow-through) e com que peso. */
const MOLAS: [RegExp, number, number][] = [
  [/bones\.head\.rotation/, 2.4, 0.32], // a cabeça chega por último e balança
  [/bones\.arm[FB]2\.rotation/, 3.2, 0.4], // antebraço chicoteia
  [/bones\.arm[FB]1\.(spread|rotation)/, 4.2, 0.5], // braço acompanha o corpo com um pouco de atraso
  [/bones\.body\.rotation/, 4.8, 0.6],
];

/** Dança em laço: cada canal é uma função da fase (0..1) do ciclo de T s (textos = variante fixa de mão).
 *  `fisica` (padrão): braços, cabeça e tronco passam por uma mola (atraso + passa do ponto + assenta). */
function danceClip(T: number, f: Record<string, (ph: number) => number | string>, n = 48, fisica = true): ClipDef {
  const tracks: Tracks = {};
  for (const [ch, fn] of Object.entries(f)) {
    const v0 = fn(0);
    if (typeof v0 === "string") { tracks[ch] = [[0, v0], [T, v0]]; continue; }
    const m = fisica ? MOLAS.find(([re]) => re.test(ch)) : undefined;
    const g = m && typeof fn(0.37) === "number" && fn(0.37) !== v0 ? mola(fn as (p: number) => number, T, m[1], m[2]) : (fn as (p: number) => number);
    tracks[ch] = cyc(T, g, n);
  }
  return { duration: T, loop: true, tracks };
}

/** Contato com o chão no passinho do Jamal (0..1): os 3–4 quadros depois de cada pouso (esmaga/agacha). */
export function contatoJamal(p: number): number {
  const q = ((p % 0.5) + 0.5) % 0.5 / 0.5;
  for (const ql of [0.2, 0.4, 0.6]) { const d = (q - ql) / 0.12; if (d >= 0 && d < 1) return Math.sin(Math.PI * d); }
  return 0;
}

const pick = (p: Record<string, number | string>, keep: (k: string) => boolean, k = 1) =>
  Object.fromEntries(Object.entries(p).filter(([c]) => keep(c)).map(([c, v]) => [c, typeof v === "number" ? v * k : v]));
const arms = (c: string) => /armF|armB|handF|handB|parts\.hand/.test(c);

/** Acrescenta os clipes do Tel RTR ao personagem (devolve o mesmo doc, alterado). */
export function addTelClips(doc: ToonDoc): ToonDoc {
  const clips = (doc as unknown as { clips: Record<string, ClipDef> }).clips;
  const walk = clips.walk;
  clips.telWalk = walkClip(walk, NATURAL);
  clips.telStrut = walkClip(walk, BOUNCY);
  clips.telRun = walkClip(walk, RUN);
  clips.telIdle = idleClip();

  // susto: recua o tronco, um pulinho, braços na defensiva (pose do "scared" do kit)
  clips.telStartle = gesture({
    pose: { ...pick(poseOf(doc, "scared", 0), arms), "bones.body.rotation": -7, "bones.head.rotation": -6, "bones.root.y": -10, "bones.root.x": -12 },
    antic: 0.06, attack: 0.17, over: 0.18, settle: 0.32, hold: 1.4,
    alive: { "bones.armF2.rotation": [3, 5] },
  });
  // acusação: inclina para a frente e estica o braço na direção do olhar, com o dedo apontado
  clips.telAccuse = gesture({
    pose: { "bones.armF1.rotation": -110, "bones.armF1.spread": 80, "bones.armF2.rotation": -40, "parts.handF.variant": "point", "bones.body.rotation": 6, "bones.head.rotation": 3 },
    antic: 0.1, attack: 0.2, over: 0.15, settle: 0.25, hold: 1.4,
    alive: { "bones.armF2.rotation": [4, 3] }, // dedo balançando ("foi você!")
  });
  // recuo: encolhe, dá meio passo para trás, braços se fecham
  clips.telFlinch = gesture({
    pose: { ...pick(poseOf(doc, "scared", 0), arms, 0.6), "bones.body.rotation": -9, "bones.head.rotation": -8, "bones.root.x": -16, "bones.hips.y": 4 },
    antic: 0.06, attack: 0.2, over: 0.14, settle: 0.32, hold: 1.0,
  });
  // sem graça: coça o lado da cabeça (antebraço e pulso coçando), cabeça inclinada
  clips.telScratch = gesture({
    pose: { "bones.armF1.rotation": -50, "bones.armF1.spread": 60, "bones.armF2.rotation": -100, "bones.armF2.turn": -40, "bones.head.rotation": 9, "bones.body.rotation": 2 },
    antic: 0.06, attack: 0.3, over: 0.08, settle: 0.2, hold: 1.6,
    alive: { "bones.armF2.rotation": [7, 4.5], "bones.handF.rotation": [8, 4.5] },
  });
  // vergonha: mãos nas bochechas (sem tapar o rosto), ombros encolhidos, balança de um lado para o outro
  clips.telShy = gesture({
    pose: {
      "bones.armF1.rotation": -40, "bones.armF1.spread": 55, "bones.armF2.rotation": -115, "bones.armF2.turn": -40,
      "bones.armB1.rotation": -40, "bones.armB1.spread": -55, "bones.armB2.rotation": -115, "bones.armB2.turn": 40,
      "bones.hips.y": 3, "bones.head.rotation": 6,
    },
    antic: 0.05, attack: 0.25, over: 0.1, settle: 0.25, hold: 1.6,
    alive: { "bones.body.rotation": [3, 0.9], "bones.head.rotation": [2.5, 0.9] },
  });
  // alegria: braços em V (pose do "cheer") com pulinho e mão no ar viva
  clips.telJoy = gesture({
    pose: { ...pick(poseOf(doc, "cheer", 0.4), (c) => arms(c) || c === "bones.head.rotation") },
    antic: 0.1, attack: 0.2, over: 0.14, settle: 0.25, hold: 1.8,
    alive: { "bones.root.y": [-14, 2.2], "bones.armF1.rotation": [4, 2.2], "bones.armB1.rotation": [4, 2.2] },
  });
  // tristeza: ombros caídos, cabeça baixa, braços soltos (pose do "tired") com suspiro lento
  clips.telSad = gesture({
    pose: { ...pick(poseOf(doc, "tired", 0.5), (c) => arms(c) || /body|head|hips/.test(c)), "bones.head.rotation": 10, "bones.hips.y": 4 },
    antic: 0, attack: 0.5, over: 0.05, settle: 0.3, hold: 1.6,
    alive: { "bones.hips.y": [1.5, 0.6] },
  });
  // mão no queixo, desconfiada (pose do "think") com o dedo batendo
  clips.telThink = gesture({
    pose: { ...pick(poseOf(doc, "think", 0.6), arms), "bones.head.rotation": -4 },
    antic: 0.05, attack: 0.3, over: 0.1, settle: 0.2, hold: 1.4,
    alive: { "bones.handF.rotation": [5, 2.5] },
  });
  // ---------------------------------------------------------------- episódio dos espelhos
  // apontar devagar (o reflexo do futuro): o braço sobe sem antecipação, longo, e fica apontando
  clips.telPointSlow = gesture({
    pose: { "bones.armF1.rotation": -118, "bones.armF1.spread": 72, "bones.armF2.rotation": -22, "parts.handF.variant": "point", "bones.body.rotation": 3, "bones.head.rotation": -3 },
    antic: 0, attack: 1.3, over: 0.04, settle: 0.4, hold: 3.0,
    alive: { "bones.armF2.rotation": [1.5, 1.2] },
  });
  // mão na boca, tremendo (a mãe vendo o reflexo)
  clips.telHandMouth = gesture({
    pose: { "bones.armF1.rotation": -62, "bones.armF1.spread": 26, "bones.armF2.rotation": -128, "bones.armF2.turn": -30, "bones.body.rotation": -5, "bones.head.rotation": -4, "bones.hips.y": 3 },
    antic: 0.05, attack: 0.25, over: 0.1, settle: 0.2, hold: 2.6,
    alive: { "bones.root.x": [1.6, 9], "bones.head.rotation": [1.2, 8] },
  });
  // tremor de medo no corpo todo (braços encolhidos)
  clips.telTremble = gesture({
    pose: { ...pick(poseOf(doc, "scared", 0), arms, 0.8), "bones.body.rotation": -4, "bones.hips.y": 4 },
    antic: 0.04, attack: 0.18, over: 0.08, settle: 0.15, hold: 2.6,
    alive: { "bones.root.x": [2, 10], "bones.armF2.rotation": [3, 9] },
  });
  // recuar assustado: meio passo para trás, braços para cima
  clips.telBackAway = gesture({
    pose: { ...pick(poseOf(doc, "scared", 0), arms), "bones.body.rotation": -11, "bones.head.rotation": -8, "bones.root.x": -46, "bones.hips.y": 3 },
    antic: 0.08, attack: 0.32, over: 0.12, settle: 0.3, hold: 1.6,
    alive: { "bones.root.x": [1.4, 8] },
  });
  // chamar alguém: mão em concha na boca, corpo para a frente
  clips.telCall = gesture({
    pose: { "bones.armF1.rotation": -66, "bones.armF1.spread": 40, "bones.armF2.rotation": -122, "bones.armF2.turn": -35, "bones.body.rotation": 6, "bones.head.rotation": -7 },
    antic: 0.08, attack: 0.2, over: 0.12, settle: 0.2, hold: 1.2,
    alive: { "bones.body.rotation": [2, 2] },
  });
  // segurar os ombros de alguém à frente, aflita (os dois braços esticados, sacudindo de leve)
  clips.telHold = gesture({
    pose: {
      "bones.armF1.rotation": -78, "bones.armF1.spread": 14, "bones.armF2.rotation": -26,
      "bones.armB1.rotation": -78, "bones.armB1.spread": -14, "bones.armB2.rotation": -26,
      "bones.body.rotation": 7, "bones.head.rotation": 4,
    },
    antic: 0.06, attack: 0.25, over: 0.1, settle: 0.2, hold: 2.4,
    alive: { "bones.armF1.rotation": [3, 2.6], "bones.armB1.rotation": [3, 2.6], "bones.head.rotation": [7, 2.4] },
  });
  // "não!": balança a cabeça, mãos abertas na frente
  clips.telNo = gesture({
    pose: { "bones.armF1.rotation": -40, "bones.armF1.spread": 30, "bones.armF2.rotation": -60, "bones.body.rotation": 3 },
    antic: 0.04, attack: 0.18, over: 0.1, settle: 0.15, hold: 1.6,
    alive: { "bones.head.rotation": [9, 2.6], "bones.armF2.rotation": [6, 2.6] },
  });
  // perguntar: palmas para cima, ombros sobem
  clips.telAsk = gesture({
    pose: { ...pick(poseOf(doc, "shrug", 0.5), arms), "bones.head.rotation": 6 },
    antic: 0.06, attack: 0.22, over: 0.12, settle: 0.2, hold: 1.6,
    alive: { "bones.armF2.rotation": [4, 1.6] },
  });
  // paralisado: corpo duro, braços um pouco afastados, só um tremor fino
  clips.telFreeze = gesture({
    pose: { "bones.armF1.spread": 18, "bones.armB1.spread": -18, "bones.body.rotation": -3, "bones.head.rotation": -2, "bones.root.y": -4 },
    antic: 0, attack: 0.12, over: 0.05, settle: 0.1, hold: 4,
    alive: { "bones.root.x": [0.8, 11] },
  });
  // braços cruzados, desconfiado (diante do espelho)
  clips.telCross = gesture({
    pose: {
      "bones.armF1.rotation": -32, "bones.armF1.spread": 50, "bones.armF2.rotation": -112, "bones.armF2.turn": 30,
      "bones.armB1.rotation": -32, "bones.armB1.spread": -50, "bones.armB2.rotation": -112, "bones.armB2.turn": -30,
      "bones.head.rotation": 5, "bones.body.rotation": -2,
    },
    antic: 0.05, attack: 0.25, over: 0.08, settle: 0.2, hold: 2.2,
    alive: { "bones.head.rotation": [2, 0.8] },
  });
  // inclinar para a frente devagar (o reflexo se preparando para falar)
  clips.telLean = gesture({
    pose: { "bones.body.rotation": 10, "bones.head.rotation": 6, "bones.hips.y": 3, "bones.armF1.rotation": -10, "bones.armB1.rotation": -10 },
    antic: 0, attack: 1.2, over: 0.03, settle: 0.4, hold: 3,
    alive: { "bones.head.rotation": [1.2, 0.7] },
  });
  // ---------------------------------------------------------------- episódio da meia-noite
  // sonâmbulo: os dois braços esticados para a frente, cabeça pendendo, balanço lento
  clips.telSleepwalk = gesture({
    pose: {
      "bones.armF1.rotation": -84, "bones.armF1.spread": 10, "bones.armF2.rotation": -8,
      "bones.armB1.rotation": -84, "bones.armB1.spread": -10, "bones.armB2.rotation": -8,
      "bones.head.rotation": 9, "bones.body.rotation": 2,
    },
    antic: 0, attack: 0.6, over: 0.03, settle: 0.3, hold: 30,
    alive: { "bones.head.rotation": [2.5, 0.5], "bones.armF1.rotation": [2, 0.45], "bones.armB1.rotation": [2, 0.5] },
  });
  // reverência: o tronco desce para a frente, cabeça baixa, braços soltos
  clips.telBow = gesture({
    pose: { "bones.body.rotation": 30, "bones.head.rotation": 18, "bones.hips.y": 6, "bones.armF1.rotation": 14, "bones.armB1.rotation": 14 },
    antic: 0.05, attack: 0.4, over: 0.06, settle: 0.3, hold: 30,
  });
  // dormindo em pé: cabeça caída, ombros soltos, balançando devagar
  // ---------------------------------------------------------------- "A máquina à prova de ladrão"
  // carregar algo enorme por cima da cabeça (os dois braços para cima, o corpo arqueado de esforço)
  clips.telCarry = gesture({
    pose: { "bones.armF1.rotation": -168, "bones.armF1.spread": 18, "bones.armF2.rotation": -12, "bones.armB1.rotation": -168, "bones.armB1.spread": -18, "bones.armB2.rotation": -12, "bones.body.rotation": -6, "bones.head.rotation": 6 },
    antic: 0, attack: 0.2, over: 0.04, settle: 0.1, hold: 30,
    alive: { "bones.armF1.rotation": [3, 4], "bones.armB1.rotation": [3, 4] },
  });
  // sacudir com força o que está à frente (braços esticados, o corpo todo indo e vindo)
  clips.telShake = gesture({
    pose: { "bones.armF1.rotation": -82, "bones.armF1.spread": 12, "bones.armF2.rotation": -18, "bones.armB1.rotation": -82, "bones.armB1.spread": -12, "bones.armB2.rotation": -18, "bones.body.rotation": 8, "bones.hips.y": 6 },
    antic: 0.04, attack: 0.15, over: 0.05, settle: 0.1, hold: 30,
    alive: { "bones.root.x": [16, 5.5], "bones.body.rotation": [6, 5.5], "bones.head.rotation": [5, 5.5] },
  });
  // tentar levantar algo preso no chão (curvado, puxando para cima, tremendo de força)
  clips.telLift = gesture({
    pose: { "bones.armF1.rotation": -32, "bones.armF1.spread": 14, "bones.armF2.rotation": -8, "bones.armB1.rotation": -32, "bones.armB1.spread": -14, "bones.armB2.rotation": -8, "bones.body.rotation": 24, "bones.head.rotation": -14, "bones.hips.y": 26 },
    antic: 0.06, attack: 0.25, over: 0.06, settle: 0.15, hold: 30,
    alive: { "bones.root.x": [3, 13], "bones.body.rotation": [2, 9] },
  });
  // enfiar o braço numa abertura baixa (agachado, um braço esticado para a frente e para baixo)
  clips.telReach = gesture({
    pose: { "bones.armF1.rotation": -48, "bones.armF1.spread": 6, "bones.armF2.rotation": -6, "bones.armB1.rotation": 16, "bones.body.rotation": 30, "bones.head.rotation": -18, "bones.hips.y": 40 },
    antic: 0.05, attack: 0.3, over: 0.05, settle: 0.2, hold: 30,
    alive: { "bones.armF1.rotation": [4, 3], "bones.body.rotation": [1.5, 3] },
  });
  // puxar um fio para cima (braço alto, o corpo jogado para trás)
  clips.telPull = gesture({
    pose: { "bones.armF1.rotation": -140, "bones.armF1.spread": 20, "bones.armF2.rotation": -30, "bones.armB1.rotation": -20, "bones.body.rotation": -10, "bones.head.rotation": -8, "bones.root.x": -18 },
    antic: 0.06, attack: 0.2, over: 0.08, settle: 0.15, hold: 30,
    alive: { "bones.armF1.rotation": [5, 4] },
  });
  // segurar algo na frente do rosto para mostrar (moeda, arruela, nota)
  clips.telShow = gesture({
    pose: { "bones.armF1.rotation": -108, "bones.armF1.spread": 30, "bones.armF2.rotation": -52, "bones.body.rotation": 2, "bones.head.rotation": 6 },
    antic: 0.05, attack: 0.25, over: 0.08, settle: 0.2, hold: 30,
    alive: { "bones.armF1.rotation": [1.5, 1.5] },
  });
  // apertar um botão à frente, na altura do peito
  clips.telPress = gesture({
    pose: { "bones.armF1.rotation": -92, "bones.armF1.spread": 18, "bones.armF2.rotation": -4, "parts.handF.variant": "point", "bones.body.rotation": 6 },
    antic: 0.05, attack: 0.18, over: 0.06, settle: 0.15, hold: 1.2,
  });
  // trabalhando com a ferramenta (furadeira/chave): braço à frente, o corpo vibrando junto
  clips.telWork = gesture({
    pose: { "bones.armF1.rotation": -60, "bones.armF1.spread": 10, "bones.armF2.rotation": -30, "bones.armB1.rotation": -50, "bones.armB2.rotation": -30, "bones.body.rotation": 18, "bones.head.rotation": -10, "bones.hips.y": 28 },
    antic: 0.04, attack: 0.25, over: 0.05, settle: 0.15, hold: 30,
    alive: { "bones.root.x": [2.5, 14], "bones.armF1.rotation": [3, 14] },
  });
  // ---------------------------------------------------------------- "Explica Aí!" (ímã): segurar algo pesado à frente, com os dois braços
  clips.telHoldFront = gesture({
    pose: { "bones.armF1.rotation": -28, "bones.armF1.spread": 8, "bones.armF2.rotation": -62, "bones.armB1.rotation": -24, "bones.armB1.spread": -8, "bones.armB2.rotation": -64, "bones.body.rotation": -5, "bones.head.rotation": 2 },
    antic: 0, attack: 0.15, over: 0.03, settle: 0.1, hold: 30,
    // peso nas mãos: os braços cedem e voltam a cada passo, o tronco compensa (nada travado)
    alive: { "bones.armF1.rotation": [3, 1.9], "bones.armB1.rotation": [3, 1.9], "bones.armF2.rotation": [4, 1.9], "bones.armB2.rotation": [4, 1.9], "bones.body.rotation": [1.5, 1.9], "bones.head.rotation": [1.5, 0.9] },
  });
  // olhar o cartão na mão, na altura do peito (cabeça baixa)
  clips.telLookCard = gesture({
    pose: { "bones.armF1.rotation": -38, "bones.armF1.spread": 10, "bones.armF2.rotation": -78, "bones.head.rotation": 9, "bones.body.rotation": 3 },
    antic: 0.04, attack: 0.25, over: 0.05, settle: 0.15, hold: 30,
    alive: { "bones.armF1.rotation": [1.2, 1.5] },
  });
  // mostrar o cartão para a câmera, na altura do peito (cabeça erguida)
  clips.telCardChest = gesture({
    pose: { "bones.armF1.rotation": -45, "bones.armF1.spread": 22, "bones.armF2.rotation": -75, "bones.head.rotation": -2 },
    antic: 0.04, attack: 0.25, over: 0.05, settle: 0.15, hold: 30,
  });
  // puxar com força algo grudado à frente: corpo jogado para trás, joelhos dobrados, tremendo
  clips.telTug = gesture({
    pose: { "bones.armF1.rotation": -70, "bones.armF1.spread": 8, "bones.armF2.rotation": -10, "bones.armB1.rotation": -68, "bones.armB1.spread": -8, "bones.armB2.rotation": -12, "bones.body.rotation": -9, "bones.head.rotation": -4, "bones.hips.y": 16 },
    antic: 0.05, attack: 0.2, over: 0.05, settle: 0.1, hold: 30,
    alive: { "bones.body.rotation": [2.5, 9], "bones.head.rotation": [2, 9] },
  });
  // ---------------------------------------------------------------- "Explica Aí!" (macaco): levantar o carro na força, empurrar o cano, bombear
  clips.telLiftCar = gesture({
    pose: { "bones.armF1.rotation": -40, "bones.armF1.spread": 6, "bones.armF2.rotation": -40, "bones.armB1.rotation": -38, "bones.armB1.spread": -6, "bones.armB2.rotation": -42, "bones.body.rotation": 24, "bones.head.rotation": -14, "bones.hips.y": 140 },
    antic: 0.06, attack: 0.3, over: 0.04, settle: 0.1, hold: 30,
    alive: { "bones.body.rotation": [1.2, 0.8], "bones.head.rotation": [1, 0.7] },
  });
  clips.telLeverDown = gesture({
    pose: { "bones.armF1.rotation": -20, "bones.armF1.spread": 4, "bones.armF2.rotation": -8, "bones.armB1.rotation": -18, "bones.armB1.spread": -4, "bones.armB2.rotation": -10, "bones.body.rotation": 30, "bones.head.rotation": -12, "bones.hips.y": 34 },
    antic: 0.05, attack: 0.3, over: 0.04, settle: 0.1, hold: 30,
    alive: { "bones.body.rotation": [1.2, 0.8] },
  });
  clips.telPump = gesture({
    pose: { "bones.armF1.rotation": -35, "bones.armF1.spread": 6, "bones.armF2.rotation": -30, "bones.armB1.rotation": -33, "bones.armB1.spread": -6, "bones.armB2.rotation": -32, "bones.body.rotation": 26, "bones.head.rotation": -8, "bones.hips.y": 70 },
    antic: 0.04, attack: 0.25, over: 0.04, settle: 0.1, hold: 30,
    alive: { "bones.body.rotation": [4, 0.8], "bones.hips.y": [6, 0.8] },
  });
  // ---------------------------------------------------------------- poses reutilizáveis (padrão 2D híbrido): mãos via "reach" (IK)
  // empurrar com força: tronco inclinado, joelhos dobrados, perna de trás esticada, tremendo
  clips.telPush = gesture({
    pose: { "bones.body.rotation": 30, "bones.head.rotation": -14, "bones.hips.y": 46, "ik.footB.x": 95, "ik.footF.x": -18 },
    antic: 0.08, attack: 0.35, over: 0.05, settle: 0.15, hold: 30,
    alive: { "bones.body.rotation": [1.6, 7], "bones.head.rotation": [1.5, 7], "bones.hips.y": [2, 3.5] },
  });
  // cansado: mãos nos joelhos, ofegando
  clips.telTired = gesture({
    pose: { "bones.body.rotation": 34, "bones.head.rotation": -22, "bones.hips.y": 40, "ik.footB.x": 30, "ik.footF.x": -26 },
    antic: 0.05, attack: 0.4, over: 0.04, settle: 0.2, hold: 30,
    alive: { "bones.body.rotation": [2.2, 1.6], "bones.head.rotation": [1.5, 1.6] },
  });
  // agachar (ver roda, pegar algo no chão)
  clips.telCrouch = gesture({
    pose: { "bones.body.rotation": 18, "bones.head.rotation": -6, "bones.hips.y": 150, "ik.footB.x": 40, "ik.footF.x": -40 },
    antic: 0.06, attack: 0.4, over: 0.03, settle: 0.2, hold: 30,
    alive: { "bones.body.rotation": [0.8, 0.6] },
  });
  // ---------------------------------------------------------------- "Nessa cidade, todo mundo dança"
  // as 4 danças da cidade e a 5ª (a da vó). Ciclos em laço de T s = 2 batidas (120 bpm → T = 1).
  const S = (ph: number, k = 1, d = 0) => Math.sin(TAU * (ph * k + d));
  const beat = (ph: number, k = 2) => Math.abs(Math.sin(Math.PI * ph * k)); // 0 no tempo, 1 no meio
  // braços pelo lado (spread, como o "cheer"/"dance" do kit): F positivo, B negativo; turn dobra o cotovelo para cima
  clips.telDance1 = danceClip(1, { // braços pro alto, um de cada vez; quadril quica a cada batida
    "bones.armF1.spread": (p) => 125 + 40 * S(p), "bones.armF1.rotation": () => 6, "bones.armF2.rotation": (p) => -25 - 15 * S(p), "bones.armF2.turn": () => -70,
    "bones.armB1.spread": (p) => -125 + 40 * S(p), "bones.armB1.rotation": () => 6, "bones.armB2.rotation": (p) => -25 + 15 * S(p), "bones.armB2.turn": () => 70,
    "bones.hips.y": (p) => 12 * (1 - beat(p)), "bones.body.rotation": (p) => 5 * S(p), "bones.head.rotation": (p) => 7 * S(p, 1, 0.1),
    "bones.body.squash": (p) => -0.09 * (1 - beat(p)) ** 3 + 0.04 * beat(p), // esmaga no tempo, estica no meio
    "ik.footF.y": (p) => -14 * Math.max(0, S(p)), "ik.footB.y": (p) => -14 * Math.max(0, -S(p)),
  });
  clips.telDance2 = danceClip(1, { // passinho pro lado, braços balançando abertos
    "bones.root.x": (p) => 26 * S(p), "bones.root.y": (p) => -9 * beat(p), "bones.hips.y": (p) => 6 * (1 - beat(p)) ** 4,
    "bones.body.squash": (p) => 0.05 * beat(p) - 0.08 * (1 - beat(p)) ** 4,
    "bones.armF1.spread": (p) => 55 + 30 * S(p), "bones.armF2.rotation": () => -45, "bones.armF2.turn": () => -70,
    "bones.armB1.spread": (p) => -55 + 30 * S(p), "bones.armB2.rotation": () => -45, "bones.armB2.turn": () => 70,
    "bones.body.rotation": (p) => 7 * S(p, 1, 0.25), "bones.head.rotation": (p) => -6 * S(p, 1, 0.25),
    "ik.footF.y": (p) => -18 * Math.max(0, S(p)), "ik.footB.y": (p) => -18 * Math.max(0, -S(p)),
  });
  const q4 = (p: number) => Math.floor(p * 4) % 4;
  clips.telDance3 = danceClip(1, { // robô: tudo em degrau
    "bones.armF1.spread": (p) => [90, 90, 40, 40][q4(p)], "bones.armF2.rotation": (p) => [-90, -10, -90, -10][q4(p)], "bones.armF2.turn": () => -75,
    "bones.armB1.spread": (p) => [-40, -40, -90, -90][q4(p)], "bones.armB2.rotation": (p) => [-10, -90, -10, -90][q4(p)], "bones.armB2.turn": () => 75,
    "bones.head.rotation": (p) => [9, 0, -9, 0][q4(p)], "bones.body.rotation": (p) => [0, 3, 0, -3][q4(p)], "bones.hips.y": (p) => (q4(p) % 2 ? 7 : 0),
  }, 64);
  clips.telDance4 = danceClip(1, { // remexe: braços abertos em W, quadril e tronco de um lado pro outro
    "bones.armF1.spread": () => 70, "bones.armF2.rotation": (p) => -70 - 20 * S(p, 2), "bones.armF2.turn": () => -80,
    "bones.armB1.spread": () => -70, "bones.armB2.rotation": (p) => -70 + 20 * S(p, 2), "bones.armB2.turn": () => 80,
    "bones.body.rotation": (p) => 11 * S(p), "bones.hips.y": (p) => 10 + 10 * S(p, 2), "bones.root.x": (p) => 12 * S(p), "bones.head.rotation": (p) => -8 * S(p),
    "bones.body.squash": (p) => -0.05 * S(p, 2),
  });
  clips.telDance5 = danceClip(1, { // a quinta (a da vó): um braço esticado pro céu com o dedo, o outro batendo asa, agachado, cabeça de galinha
    "bones.armF1.spread": () => 168, "bones.armF2.rotation": (p) => -4 + 6 * S(p, 2), "parts.handF.variant": () => "point",
    "bones.armB1.spread": (p) => -35 - 45 * beat(p, 4), "bones.armB2.rotation": (p) => -100 + 25 * beat(p, 4), "bones.armB2.turn": () => 75,
    "bones.hips.y": (p) => 28 + 8 * beat(p), "bones.root.x": (p) => 18 * S(p), "bones.head.rotation": (p) => 13 * S(p, 2), "bones.body.rotation": (p) => 7 + 5 * S(p),
    "bones.body.squash": (p) => -0.06 * (1 - beat(p)) ** 3,
    "ik.footF.y": (p) => -22 * Math.max(0, S(p, 2)),
  }, 40);
  // passinho do Jamal (brega funk): pés de um lado pro outro em 3 passos ("um, dois… um, dois, três") e as mãos
  // acompanhando os pés, baixas e esticadas para o lado do passo; depois o mesmo espelhado. Ciclo de 2 s.
  clips.telJamal = danceClip(2, {
    "bones.root.x": (p) => 30 * jamal(p).lado, "bones.root.y": (p) => -12 * jamal(p).pulo + 3 * contatoJamal(p), "bones.hips.y": (p) => 8 + 6 * jamal(p).pulo + 12 * contatoJamal(p),
    "bones.body.squash": (p) => 0.06 * jamal(p).pulo - 0.11 * contatoJamal(p), // estica no ar, esmaga no pouso
    "bones.armF1.spread": (p) => 40 + 45 * jamal(p).lado, "bones.armF1.rotation": (p) => -25 - 15 * jamal(p).pulo, "bones.armF2.rotation": () => -12,
    "bones.armB1.spread": (p) => -40 + 45 * jamal(p).lado, "bones.armB1.rotation": (p) => -25 - 15 * jamal(p).pulo, "bones.armB2.rotation": () => -12,
    "bones.body.rotation": (p) => -6 * jamal(p).lado, "bones.head.rotation": (p) => 5 * jamal(p).lado,
    "ik.footF.y": (p) => -16 * jamal(p).pulo * (jamal(p).lado > 0 ? 1 : 0.2), "ik.footB.y": (p) => -16 * jamal(p).pulo * (jamal(p).lado < 0 ? 1 : 0.2),
  }, 64);
  clips.telDoze = gesture({
    pose: { "bones.head.rotation": 22, "bones.body.rotation": 5, "bones.hips.y": 5, "bones.armF1.rotation": 6, "bones.armB1.rotation": 6 },
    antic: 0, attack: 0.5, over: 0.04, settle: 0.3, hold: 30,
    alive: { "bones.body.rotation": [2.5, 0.35], "bones.head.rotation": [3, 0.35] },
  });
  return doc;
}
