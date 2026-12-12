/**
 * Motor Tel RTR V1 — monta uma produção (cenas, sequência, legendas, cartelas) a partir de uma
 * história e dos tempos da narração. Puro (sem fs): roda no Node (build/validação) e no navegador
 * (Remotion), então o vídeo e o validador sempre veem exatamente as mesmas cenas.
 */
import { type ActionDef, type PropDef, type SceneDoc, type SequenceDoc, type ToonDoc, actorPlacement, apply, compileScene } from "@anime-studio/core";
import { animalInfo, cartoonInfo } from "@anime-studio/kit";
import { ALL_LOOKS, GATO_ANIMALS } from "./cast";
import { ACTOR_SCALE, H, INSERT_X, type TelSet, W } from "./sets";
import { VIEW } from "./viewport";
import { type CameraPose, type ShotDef, type ShotKind, type Subject, cameraActions } from "./shots";

export interface Timings {
  duration: number;
  lines: { text: string; start: number; end: number; words: { w: string; start: number; end: number }[] }[];
}

export interface ActorDef {
  id: string;
  /** Personagem desenhado (padrão: o próprio id). Reflexos usam o mesmo personagem com outro id. */
  character?: string;
  x: number;
  /** Pés (padrão: o piso do cenário). */
  y?: number;
  /** Escala (padrão: ACTOR_SCALE). */
  scale?: number;
  face?: "left" | "right";
}

export interface SceneStory {
  id: string;
  set: () => TelSet;
  /** Início e fim na linha do tempo do vídeo (s). */
  start: number;
  end: number;
  actors: ActorDef[];
  /** Ações de atuação em tempo da cena. */
  acting: ActionDef[];
  shots: ShotDef[];
  props?: PropDef[];
  /** Transição de entrada (vinda da cena anterior). */
  transition?: SequenceDoc["shots"][number]["transition"];
  /** Cartela de texto no início da cena ("À NOITE…"). */
  card?: string;
}

export interface Subtitle {
  text: string;
  start: number;
  end: number;
}

export interface ShotRecord extends CameraPose {
  scene: string;
  /** Tempo no vídeo. */
  at: number;
  end: number;
  kind: ShotKind;
  label: string;
  on: string[];
  /** Plano com movimento de câmera explícito (aproximação): o zoom pode variar mais. */
  move?: boolean;
}

export interface Production {
  width: number;
  height: number;
  fps: number;
  duration: number;
  scenes: Record<string, { doc: SceneDoc; assets: { characters: Record<string, ToonDoc>; lipsync: Record<string, never> } }>;
  sequence: SequenceDoc;
  subtitles: Subtitle[];
  shots: ShotRecord[];
  cards: { text: string; start: number; end: number }[];
  heights: Record<string, number>;
  /** Ator → personagem desenhado (reflexos usam o personagem de outro ator). */
  chars: Record<string, string>;
  /** Ator → escala (reflexos e quem está longe têm escala menor). */
  scales: Record<string, number>;
  /** Início/fim de cada cena no vídeo (para os efeitos de cada cena: espelhos etc.). */
  sceneTimes: Record<string, { start: number; end: number }>;
}

/** Legendas de 1–2 palavras em caixa alta, presas ao início de cada palavra narrada. */
export function subtitleChunks(t: Timings): Subtitle[] {
  const out: Subtitle[] = [];
  for (const line of t.lines) {
    const ws = line.words;
    let i = 0;
    while (i < ws.length) {
      const a = ws[i];
      const b = ws[i + 1];
      const clean = (s: string) => s.replace(/[.,;:!?…]+$/u, "").toUpperCase();
      // duas palavras quando são curtas e a primeira não fecha frase
      const pair = b && !/[.,;:!?]$/.test(a.w) && clean(a.w).length + clean(b.w).length <= 11;
      const text = pair ? `${clean(a.w)} ${clean(b.w)}` : clean(a.w);
      const lastWord = pair ? b : a;
      const next = ws[i + (pair ? 2 : 1)];
      out.push({ text, start: a.start, end: next ? next.start : Math.max(line.end, lastWord.end) + 0.12 });
      i += pair ? 2 : 1;
    }
  }
  // Exclamações e perguntas ficam com a pontuação (ênfase).
  for (const line of t.lines) {
    const last = line.words[line.words.length - 1];
    if (last && /[!?]$/.test(last.w)) {
      const s = out.find((x) => Math.abs(x.start - last.start) < 1e-6 || (x.start <= last.start && x.end > last.start));
      if (s && !/[!?]$/.test(s.text)) s.text += last.w.slice(-1);
    }
  }
  return out;
}

/** Tempo (no vídeo) do início da palavra `word` da fala `line` (a primeira ocorrência). */
export function wordTime(t: Timings, line: number, word: string): number {
  const w = t.lines[line].words.find((x) => x.w.toLowerCase().replace(/[.,;:!?]/g, "") === word.toLowerCase());
  if (!w) throw new Error(`palavra "${word}" não está na fala ${line}: ${t.lines[line].text}`);
  return w.start;
}

export function buildProduction(stories: SceneStory[], characters: Record<string, ToonDoc>, timings: Timings, opts: { fps?: number; duration?: number } = {}): Production {
  const fps = opts.fps ?? 30;
  const heights: Record<string, number> = {};
  for (const [id, doc] of Object.entries(characters)) heights[id] = (GATO_ANIMALS[id] ? animalInfo(doc as never).height : cartoonInfo(doc, ALL_LOOKS[id]).height) * ACTOR_SCALE;

  const scenes: Production["scenes"] = {};
  const chars: Record<string, string> = {};
  const scales: Record<string, number> = {};
  const sceneTimes: Production["sceneTimes"] = {};
  const shots: ShotRecord[] = [];
  const cards: Production["cards"] = [];
  const seqShots: SequenceDoc["shots"] = [];
  for (const st of stories) {
    const set = st.set();
    const dur = +(st.end - st.start).toFixed(4);
    const subjects: Record<string, Subject> = {};
    const ch = (a: ActorDef) => a.character ?? a.id;
    for (const a of st.actors) {
      chars[a.id] = ch(a);
      scales[a.id] = a.scale ?? ACTOR_SCALE;
    }
    sceneTimes[st.id] = { start: st.start, end: st.end };
    for (const a of st.actors) subjects[a.id] = { x: a.x, floor: a.y ?? set.floor, height: heights[ch(a)] * ((a.scale ?? ACTOR_SCALE) / ACTOR_SCALE) };
    const base: ActionDef[] = st.actors.flatMap((a) => [
      { at: 0, actor: a.id, action: "play", clip: GATO_ANIMALS[ch(a)] ? "idle" : "telIdle", loop: true, layer: -1, fadeIn: 0 },
      { at: 0, actor: a.id, action: "pose", control: "emotion", value: "neutral", duration: 0 },
      ...(a.face ? [{ at: 0, actor: a.id, action: "face", direction: a.face }] : []),
    ]) as ActionDef[];
    const doc = {
      format: "toon-scene",
      version: 1,
      width: VIEW.w,
      height: VIEW.h,
      fps,
      duration: dur,
      background: set.background,
      characters: Object.fromEntries(st.actors.map((a) => [ch(a), ch(a)])),
      animation: { twos: false, boil: 0 },
      layers: set.layers,
      props: [...set.props, ...(st.props ?? [])],
      lighting: set.lighting,
      camera: { x: W / 2, y: H / 2, zoom: 1, bounds: set.bounds },
      actors: st.actors.map((a) => ({ id: a.id, character: ch(a), x: a.x, y: a.y ?? set.floor, scale: a.scale ?? ACTOR_SCALE })),
      script: [...base, ...st.acting],
    } as unknown as SceneDoc;
    const assets = { characters: Object.fromEntries(st.actors.map((a) => [ch(a), characters[ch(a)]])), lipsync: {} as Record<string, never> };
    // Onde cada personagem está no início de cada plano (já contando as caminhadas).
    const staged = compileScene(doc, assets);
    const xAt = (id: string, t: number) => apply(actorPlacement(staged.actors.find((a) => a.id === id)!, t), [0, 0])[0];
    const actions: ActionDef[] = [];
    st.shots.forEach((shot, i) => {
      const one = { duration: (i + 1 < st.shots.length ? st.shots[i + 1].at : dur) - shot.at, shots: [{ ...shot, at: 0 }] };
      const here = Object.fromEntries(st.actors.map((a) => [a.id, { ...subjects[a.id], x: xAt(a.id, shot.at + 0.001) }]));
      const { actions: acts, poses } = cameraActions(one, here, INSERT_X, shots.length);
      for (const a of acts) actions.push({ ...a, at: +((a as { at: number }).at + shot.at).toFixed(4) } as ActionDef);
      const p = poses[0];
      shots.push({ ...p, scene: st.id, at: +(st.start + shot.at).toFixed(3), end: +(st.start + shot.at + one.duration).toFixed(3), on: shot.on ?? [], kind: shot.kind, label: shot.label, ...(shot.to ? { move: true } : {}) });
    });
    doc.script = [...(doc.script ?? []), ...actions].sort((a, b) => (a as { at: number }).at - (b as { at: number }).at);
    scenes[st.id] = { doc, assets };
    seqShots.push({ scene: st.id, duration: dur, ...(st.transition ? { transition: st.transition } : {}) });
    if (st.card) cards.push({ text: st.card, start: st.start, end: st.start + 1.1 });
  }
  const sequence: SequenceDoc = {
    format: "toon-sequence",
    version: 1,
    width: VIEW.w,
    height: VIEW.h,
    fps,
    scenes: Object.fromEntries(stories.map((s) => [s.id, `${s.id}.scene.json`])),
    shots: seqShots,
  };
  const duration = opts.duration ?? stories[stories.length - 1].end;
  return { width: VIEW.w, height: VIEW.h, fps, duration, scenes, sequence, subtitles: subtitleChunks(timings), shots, cards, heights, chars, scales, sceneTimes };
}
