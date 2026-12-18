/**
 * The episode's audio: independent buses (narration, music, ambience, sfx, edit) mixed with the
 * engine's own mixer (`mixAudio` / `writeWav` from @anime-studio/cli, ducking from core
 * `audioGain`): nothing rebuilt here, only the bus layout and the narration-driven ducking.
 *
 *   narration — the external MP3/WAV, untouched, at its own timing (it IS the clock)
 *   music     — beds; ducked under the narration (duck factor per track, default 0.3)
 *   ambience  — loops (assets/sfx/amb_*.wav or the episode's own), lightly ducked
 *   sfx       — object and action sounds placed by the script's beats (assets/sfx/<name>.wav)
 *   edit      — transition sounds of the cuts (whooshes on whips, hits on punches)
 *
 * Ducking: the engine ducks clips with `duck` under every `kind: "speech"` clip's span. The
 * narration is one long file, so it is laid as one silent-to-the-mix speech marker per spoken
 * stretch (the SRT cues, or the voiced segments the detector finds inside them, joined across
 * short breaths) plus the audible clip itself: music dips while the narrator talks and comes up in
 * the real pauses only.
 */
import { existsSync } from "node:fs";
import { decodeAudio, mixAudio, SAMPLE_RATE, writeWav, type MixClip } from "@anime-studio/cli";
import { voicedSegments } from "@anime-studio/lipsync";
import type { Cue } from "./timing";

export const SFX_DIR = `${import.meta.dirname}/../../assets/sfx`;

export type Bus = "narration" | "music" | "ambience" | "sfx" | "edit";
export const BUS_GAIN_DEFAULT: Record<Bus, number> = { narration: 1, music: 0.32, ambience: 0.14, sfx: 0.6, edit: 0.45 };

export interface BusClip {
  bus: Bus;
  /** File path, or a library sound name ("pop" → assets/sfx/pop.wav). */
  src: string;
  start: number;
  volume?: number;
  trimStart?: number;
  maxDuration?: number;
  loop?: boolean;
  fadeIn?: number;
  fadeOut?: number;
  /** Override the bus's ducking factor (0–1, 1 = no ducking). */
  duck?: number;
}

export interface AudioPlan {
  narration?: string;
  /** Spoken stretches of the narration [start, end] s: what music and ambience duck under. */
  speech: [number, number][];
  clips: BusClip[];
  gains: Record<Bus, number>;
  duck: Partial<Record<Bus, number>>;
  duration: number;
}

export function sfxPath(src: string): string {
  if (src.includes("/") || src.includes(".")) return src;
  const p = `${SFX_DIR}/${src}.wav`;
  if (!existsSync(p)) throw new Error(`unknown sound "${src}" (no ${p}); run python3 tools/sfxlib.py or give a file path`);
  return p;
}

/** Mono energy envelope of decoded stereo samples (for the voice detector). */
export function monoOf(st: Float32Array): Float32Array {
  const m = new Float32Array(st.length >> 1);
  for (let i = 0; i < m.length; i++) m[i] = (st[2 * i]! + st[2 * i + 1]!) / 2;
  return m;
}

/**
 * The spoken stretches: the voiced segments the detector finds (when the samples are given), kept
 * inside the cues, joined across gaps shorter than `join` s (breaths) so the music does not pump.
 */
export function speechStretches(cues: Cue[], mono?: Float32Array, join = 0.45): [number, number][] {
  let spans: [number, number][] = cues.map((c) => [c.start, c.end]);
  if (mono) {
    const v = voicedSegments(mono, SAMPLE_RATE, { minGap: 0.12 });
    const inside: [number, number][] = [];
    for (const [s0, s1] of v) for (const c of cues) {
      const a = Math.max(s0, c.start - 0.15), b = Math.min(s1, c.end + 0.15);
      if (b > a) inside.push([a, b]);
    }
    if (inside.length) spans = inside;
  }
  spans.sort((a, b) => a[0] - b[0]);
  const out: [number, number][] = [];
  for (const s of spans) {
    const last = out[out.length - 1];
    if (last && s[0] - last[1] < join) last[1] = Math.max(last[1], s[1]);
    else out.push([s[0], s[1]]);
  }
  return out;
}

/** The engine clips of a plan, bus gains and ducking applied. */
export function mixClips(plan: AudioPlan): MixClip[] {
  const out: MixClip[] = [];
  if (plan.narration) {
    out.push({ src: plan.narration, start: 0, volume: plan.gains.narration, kind: "sound" });
    // silent speech markers: the spans other clips duck under
    for (const [a, b] of plan.speech) out.push({ src: plan.narration, start: a, volume: 0, kind: "speech", length: b - a, maxDuration: b - a, trimStart: a });
  }
  for (const c of plan.clips) {
    const duck = c.duck ?? plan.duck[c.bus];
    out.push({
      src: sfxPath(c.src), start: c.start, volume: (c.volume ?? 1) * plan.gains[c.bus], kind: "sound",
      trimStart: c.trimStart, maxDuration: c.maxDuration, loop: c.loop, fadeIn: c.fadeIn, fadeOut: c.fadeOut,
      ...(duck !== undefined && duck < 1 ? { duck } : {}),
    });
  }
  return out;
}

/** Mixes the plan to a WAV (48 kHz stereo 16-bit). Optionally also each bus alone, for checking. */
export async function renderAudio(plan: AudioPlan, path: string, stems?: string): Promise<Float32Array> {
  const mix = await mixAudio(mixClips(plan), plan.duration);
  writeWav(path, mix);
  if (stems) {
    for (const bus of ["narration", "music", "ambience", "sfx", "edit"] as Bus[]) {
      const only: AudioPlan = { ...plan, narration: bus === "narration" ? plan.narration : undefined, clips: plan.clips.filter((c) => c.bus === bus) };
      if (bus !== "narration" && !only.clips.length) continue;
      // keep the speech markers so the stem shows the ducking
      const clips = mixClips(only);
      if (bus !== "narration" && plan.narration) for (const [a, b] of plan.speech) clips.push({ src: plan.narration, start: a, volume: 0, kind: "speech", length: b - a, maxDuration: b - a, trimStart: a });
      writeWav(`${stems}-${bus}.wav`, await mixAudio(clips, plan.duration));
    }
  }
  return mix;
}

/** Length of an audio file (s), decoded by ffmpeg. */
export async function audioLength(src: string): Promise<number> {
  return ((await decodeAudio(src)).length >> 1) / SAMPLE_RATE;
}

/** RMS level (dBFS) of interleaved stereo samples over [a, b) s: for checking the ducking. */
export function rmsDb(st: Float32Array, a: number, b: number): number {
  const i0 = Math.max(0, Math.round(a * SAMPLE_RATE)), i1 = Math.min(st.length >> 1, Math.round(b * SAMPLE_RATE));
  let s = 0;
  for (let i = i0; i < i1; i++) s += (st[2 * i]! ** 2 + st[2 * i + 1]! ** 2) / 2;
  return 10 * Math.log10(s / Math.max(1, i1 - i0) + 1e-12);
}
