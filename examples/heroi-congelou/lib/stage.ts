/**
 * Shot builder for the episode: actors, props, script, the voice lines (lip sync from the real
 * recordings + karaoke captions) and the sound cues, collected per shot so the audio can be mixed
 * on the same timeline as the picture.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ActionDef, MouthCue, SceneDoc } from "@anime-studio/core";
import { animalCharacter, clipSpeed } from "@anime-studio/kit";
import { alignTextToAudio } from "@anime-studio/lipsync";
import { readWav } from "@anime-studio/lipsync/node";
import { cast } from "./cast";
import { H, type Layer, W } from "./world";

export const FPS = 24;
export const ROOT = join(import.meta.dirname, "..");
export const characters = cast();
/** The dog of the frozen street (scene 9). */
characters.cao = animalCharacter({ name: "Cão", species: "dog", color: "#b8773a", color2: "#f2e6d2", markings: ["chest", "socks"], collar: "#d9302a" });
export const WALK = clipSpeed(characters.artur, "walk");
export const RUN = clipSpeed(characters.artur, "run");

export interface Line { id: string; speaker: string; source: string; take: string; text: string; duration: number; words: [string, number, number][] }
export const LINES: Record<string, Line> = Object.fromEntries(
  (JSON.parse(readFileSync(join(ROOT, "audio", "lines.json"), "utf8")) as Line[]).map((l) => [l.id, l]),
);

/** Mouth cues of a line, from its own recording (words spread over the voiced stretches). */
const cueCache = new Map<string, MouthCue[]>();
export function cuesOf(id: string): MouthCue[] {
  if (!cueCache.has(id)) {
    const wav = readWav(join(ROOT, "audio", "lines", `${id}.wav`));
    cueCache.set(id, alignTextToAudio(LINES[id].text, wav.samples, wav.sampleRate, { threshold: 0.06 }));
  }
  return cueCache.get(id)!;
}

/** A sound cue: a file name in audio/sfx (made by tools/sound.py), at a time in the shot. */
export interface Cue { sfx: string; at: number; gain?: number; dur?: number; fade?: number }
export interface Placed { id: string; at: number; actor?: string; expression: string }

// --------------------------------------------------------------------------------------------
// Karaoke captions: blocks of 2–3 words, the word being said in yellow, white elsewhere, dark
// outline. Each (block, word) is one screen-fixed prop (parallax 0) shown by a stepped track.
// --------------------------------------------------------------------------------------------

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
export function blocks(words: [string, number, number][]) {
  const out: [string, number, number][][] = [];
  let cur: [string, number, number][] = [];
  const len = (b: [string, number, number][]) => b.reduce((n, w) => n + w[0].length + 1, 0);
  for (const w of words) {
    cur.push(w);
    const ends = /[,.?!…:]$/.test(w[0]);
    if (cur.length === 3 || ends || (cur.length === 2 && len(cur) > 15)) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) {
    // never leave one short word alone at the end: join it to the block before when it fits
    if (cur.length === 1 && out.length && out[out.length - 1].length < 3 && !/[,.?!…:]$/.test(out[out.length - 1].at(-1)![0])) out[out.length - 1].push(...cur);
    else out.push(cur);
  }
  return out;
}

function captionArt(words: string[], hi: number, size: number) {
  const tsp = words.map((w, i) => `<tspan fill="${i === hi ? "#ffd400" : "#ffffff"}">${esc(w)}${i < words.length - 1 ? " " : ""}</tspan>`).join("");
  return `<text x="0" y="0" text-anchor="middle" font-family="DejaVu Sans, Liberation Sans, Arial" font-weight="bold" font-size="${size}" stroke="#120f1c" stroke-width="${size * 0.2}" stroke-linejoin="round" paint-order="stroke">${tsp}</text>`;
}

// --------------------------------------------------------------------------------------------

export class Shot {
  layers: Layer[] = [];
  actors: Record<string, unknown>[] = [];
  props: Record<string, unknown>[] = [];
  script: ActionDef[] = [];
  tracks: Record<string, unknown[]> = {};
  lighting?: SceneDoc["lighting"];
  extra: Partial<SceneDoc> = {};
  lines: Placed[] = [];
  cast: Record<string, string> = {};
  cues: Cue[] = [];
  musicCues: { section: string; at: number }[] = [];
  /** Where captions sit on screen (y of the text baseline). */
  capY = 1120;
  capSize = 50;
  private nCap = 0;

  constructor(public id: string, public duration: number, public background = "#0b0a14") {}

  a(o: Record<string, unknown>) {
    this.script.push(o as ActionDef);
    return this;
  }
  actor(id: string, character: string, x: number, y: number, o: Record<string, unknown> = {}) {
    this.actors.push({ id, character, x, y, ...o });
    this.cast[id] = character;
    return this;
  }
  prop(id: string, art: string, x: number, y: number, o: Record<string, unknown> = {}) {
    this.props.push({ id, art, x, y, ...o });
    return this;
  }
  track(channel: string, keys: unknown[]) {
    this.tracks[channel] = keys;
    return this;
  }
  sfx(sfx: string, at: number, o: Omit<Cue, "sfx" | "at"> = {}) {
    this.cues.push({ sfx, at, ...o });
    return this;
  }

  /** A new music section from `at` (the score is made by tools/sound.py). */
  music(section: string, at: number) {
    this.musicCues.push({ section, at });
    return this;
  }

  // ---- acting shortcuts ----
  play(at: number, actor: string, clip: string, o: Record<string, unknown> = {}) {
    return this.a({ at, actor, action: "play", clip, ...o });
  }
  idle(actor: string, at = 0) {
    return this.a({ at, actor, action: "play", clip: "idle", loop: true, layer: -1 });
  }
  emo(at: number, actor: string, value: string, duration = 0.2) {
    return this.a({ at, actor, action: "pose", control: "emotion", value, duration });
  }
  view(at: number, actor: string, value: string, duration = 0.25) {
    return this.a({ at, actor, action: "pose", control: "view", value, duration });
  }
  fxFace(at: number, actor: string, value: string | null, duration = 0.3) {
    return this.a({ at, actor, action: "pose", control: "faceFx", value, duration });
  }
  look(at: number, actor: string, target: unknown) {
    return this.a({ at, actor, action: "lookAt", target });
  }
  walk(at: number, actor: string, x: number, scale = 1, clip = "walk") {
    const sp = (clip === "run" ? RUN : clipSpeed(characters.artur, clip)) * scale;
    return this.a({ at, actor, action: "walkTo", x, speed: sp, clip });
  }
  cam(at: number, o: Record<string, unknown>) {
    return this.a({ at, action: "camera", ...o });
  }
  light(at: number, channel: string, value: unknown, duration = 0) {
    return this.a({ at, action: "light", channel, value, duration });
  }
  /** A full-frame flash (instead of fx impactFrame, whose filter crashes the rasterizer). */
  private nFlash = 0;
  flash(at: number, color = "#ffffff", dur = 0.12) {
    const id = `flash${this.nFlash++}`;
    this.prop(id, `<rect x="-60" y="-60" width="${W + 120}" height="${H + 120}" fill="${color}"/>`, 0, 0, { parallax: 0, z: 190, opacity: 0 });
    return this.track(`props.${id}.opacity`, [[0, 0, "hold"], [at, 0.85, "hold"], [at + dur * 0.4, 0.85], [at + dur, 0]]);
  }
  /** Stops an actor dead: the clip's first drawing held (time stopped), no blinking, no breathing. */
  freeze(actor: string, clip: string, at = 0) {
    this.a({ at, actor, action: "play", clip, speed: 1e-6, loop: true, fadeIn: 0 });
    for (const b of (characters[this.cast[actor]] as unknown as { behaviors?: { id: string }[] }).behaviors ?? [])
      this.a({ at, actor, action: "set", channel: `behaviors.${b.id}.mix`, value: 0 });
    return this;
  }

  /** A voice line at `at`: the speaker's mouth (if on screen), the captions, the audio placement. */
  say(id: string, at: number, actor: string | undefined, expression: string) {
    const line = LINES[id];
    if (!line) throw new Error(`unknown line ${id}`);
    // A line can run over a cut: the next shot says it again from a negative `at` (only the part
    // after its start is shown and lip-synced; the audio is placed once, by the first shot).
    if (at >= 0) this.lines.push({ id, at, actor, expression });
    if (actor) {
      const cues = cuesOf(id).filter((c) => at + c.end > 0).map((c) => ({ ...c, start: Math.max(0, at + c.start), end: at + c.end }));
      const t0 = Math.max(0, at);
      if (cues.length) this.a({ at: t0, actor, action: "say", cues: cues.map((c) => ({ ...c, start: c.start - t0, end: c.end - t0 })), duration: at + line.duration - t0 });
    }
    const bl = blocks(line.words);
    bl.forEach((b, bi) => {
      const end = bi < bl.length - 1 ? at + bl[bi + 1][0][1] : Math.min(at + b.at(-1)![2] + 0.35, this.duration);
      if (end <= 0 || at + b[0][1] >= this.duration) return;
      b.forEach((w, wi) => {
        const pid = `cap${this.nCap++}`;
        const t0 = Math.max(0, at + (wi === 0 ? b[0][1] : w[1]));
        const t1 = wi < b.length - 1 ? at + b[wi + 1][1] : end;
        if (t1 <= t0 || t0 >= this.duration) return;
        this.prop(pid, captionArt(b.map((x) => x[0]), wi, this.capSize), W / 2, this.capY, { parallax: 0, z: 200, opacity: 0 });
        this.track(`props.${pid}.opacity`, t0 > 0 ? [[0, 0, "hold"], [t0, 1, "hold"], [t1, 0, "hold"]] : [[0, 1, "hold"], [t1, 0, "hold"]]);
      });
    });
    return at + line.duration;
  }

  doc(): SceneDoc {
    return {
      format: "toon-scene",
      version: 1,
      width: W,
      height: H,
      fps: FPS,
      duration: this.duration,
      background: this.background,
      characters: Object.fromEntries(Object.keys(characters).map((id) => [id, `./${id}.toon.json`])),
      layers: this.layers,
      actors: this.actors,
      props: this.props,
      tracks: this.tracks,
      script: [...this.script].sort((a, b) => (a as { at: number }).at - (b as { at: number }).at),
      ...(this.lighting ? { lighting: this.lighting } : {}),
      ...this.extra,
    } as unknown as SceneDoc;
  }
}
