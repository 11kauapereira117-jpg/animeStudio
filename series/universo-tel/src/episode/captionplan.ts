/**
 * The episode's caption plan (shared by the renderer and the QA audit): every word group placed in a
 * zone that keeps faces, hands and held props clear (adaptive placement, V4.2: the boxes are sampled
 * at five times across the caption and include the whole face of close-ups).
 */
import { avoidBoxes, type BuiltScene, type Episode } from "./build";
import { type PlacedCaption, planCaptions, STYLE_TEL, type Zone } from "./captions";
import { resolveTime } from "./timing";

export function captionsFor(ep: Episode, built: BuiltScene[]): PlacedCaption[] {
  const cfg = ep.script.captions ?? {};
  if (cfg.enabled === false) return [];
  const sceneAt = (t: number) => built.find((b) => t >= b.f0 / ep.fps && t < b.f1 / ep.fps) ?? built[built.length - 1]!;
  const overrides = [
    ...(cfg.zones ?? []).map((z) => ({ from: resolveTime(z.from, ep.clock), to: resolveTime(z.to, ep.clock), zone: z.zone })),
    ...built.filter((b) => typeof b.captions === "string").map((b) => ({ from: b.f0 / ep.fps, to: b.f1 / ep.fps, zone: b.captions as Zone })),
  ];
  const placed = planCaptions(ep.words, (t) => { const b = sceneAt(t); return avoidBoxes(b, Math.max(0, t - b.f0 / ep.fps)); }, { prefer: cfg.prefer, overrides, style: cfg.style ? { ...STYLE_TEL, ...cfg.style } : undefined });
  syncToVoice(ep, placed);
  return placed.filter((p) => sceneAt(p.group.start).captions !== false);
}

/**
 * V4.2 sync: a caption whose words were timed from the SRT estimate can light up before the voice.
 * Its start moves to the voice onset when the voice begins within 0.6 s after it (never past the
 * caption's middle, never before the previous caption's end). The narration stays the clock.
 */
export function syncToVoice(ep: Episode, placed: PlacedCaption[]) {
  const SR = 48000, step = 0.02;
  let peak = 0; for (let i = 0; i < ep.mono.length; i += 480) peak = Math.max(peak, Math.abs(ep.mono[i]!));
  const thr = peak * 0.06;
  const rms = (a: number) => { let s = 0, k = 0; for (let i = Math.max(0, Math.floor(a * SR)); i < Math.min(ep.mono.length, (a + step) * SR); i += 4) { s += ep.mono[i]! ** 2; k++; } return k ? Math.sqrt(s / k) : 0; };
  let prevEnd = 0;
  for (const p of placed) {
    const g = p.group;
    if (rms(g.start) < thr && rms(g.start + step) < thr) {
      for (let t = g.start; t < Math.min(g.start + 0.6, (g.start + g.end) / 2); t += step) {
        if (rms(t) >= thr && rms(t + step) >= thr) {
          const nt = Math.max(prevEnd, t - 0.04), d = nt - g.start;
          if (d > 0) { g.start = nt; if (g.words[0]) g.words[0] = { ...g.words[0], start: Math.max(g.words[0].start, nt) }; }
          break;
        }
      }
    }
    prevEnd = g.end;
  }
}
