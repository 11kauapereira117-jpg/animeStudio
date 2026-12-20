/**
 * V5 automatic acting (EP04 review: "personagens não devem permanecer parados enquanto a narração
 * descreve acontecimentos"). The director writes the story beats; this pass fills every stretch in
 * which a visible character has nothing directed with small motivated business, so nobody freezes:
 *
 *   - a speaker (talk beat) gestures while talking (talkA / talkB alternating);
 *   - an extra chats with a neighbour, shifts weight, looks around — each on its own rhythm
 *     (seeded by the actor id, so a crowd never moves in unison);
 *   - a lead shifts weight, looks around, scratches the head when nervous or embarrassed, puts the
 *     hands on the hips when smug or angry;
 *   - anyone holding a prop only gets body-and-head business (the holding arm stays on the prop).
 *
 * Directed beats always win: a gap is a stretch with no walk / clip / react / talk / appear… of that
 * actor. Actors with `act: false` are left alone. The fill is deterministic (no randomness).
 */
import type { SceneScript } from "./script";

type B = { b: Record<string, any>; t: number };
const LEN: Record<string, number> = { weightShift: 1.6, lookAround: 1.47, chatGesture: 1.6, scratchHead: 1.33, handsHips: 1.8, talkA: 1.33, talkB: 1.33 };
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function autoActing(s: SceneScript, beats: B[], dur: number, isPerson: (id: string) => boolean, lt: (ref: any) => number): B[] {
  const out: B[] = [];
  const objs = Object.values((s as any).objects ?? {}) as Record<string, any>[];
  for (const [id, a0] of Object.entries(s.actors)) {
    const a = a0 as Record<string, any>;
    if (!isPerson(id) || a.act === false || a.carriedBy) continue;
    const mine = beats.filter((x) => x.b.actor === id);
    const ap = mine.find((x) => x.b.do === "appear"), va = mine.find((x) => x.b.do === "vanish" || (x.b.do === "sneeze" && x.b.vanish));
    const from = a.hidden ? (ap ? ap.t + 0.4 : dur) : 0, to = va ? va.t : dur;
    if (to - from < 1.6) continue;
    const holding = !!a.holding || objs.some((o) => o.heldBy === id);
    const extra = /^extra\d+$/.test(id);
    // busy stretches (directed acting)
    const busy: [number, number][] = [];
    const talks: [number, number][] = [];
    for (const { b, t } of mine) {
      const d = typeof b.dur === "number" ? b.dur : 0;
      if (b.do === "talk") { const u = b.until !== undefined ? lt(b.until) : t + 1.6; talks.push([t, u]); continue; }
      if (b.do === "walk") busy.push([t - 0.1, t + (d || 1.2) + 0.2]);
      else if (b.do === "clip") busy.push([t - 0.1, (b.until !== undefined ? lt(b.until) : b.loop ? dur : t + (d || 1.5)) + 0.2]);
      else if (b.do === "react") busy.push([t - 0.2, t + 1.5]);
      else if (["sneeze", "appear", "vanish", "grab", "drop", "release", "place", "face"].includes(b.do)) busy.push([t - 0.3, t + 0.8]);
    }
    const free = (t0: number, t1: number) => t0 >= from && t1 <= to - 0.1 && !busy.some(([x, y]) => t0 < y && t1 > x);
    const emo = String(a.emotion ?? "neutral");
    const pool = holding ? ["weightShift", "lookAround"]
      : extra ? ["chatGesture", "weightShift", "lookAround", "chatGesture"]
      : ["nervous", "embarrassed", "scared", "flustered"].includes(emo) ? ["scratchHead", "weightShift", "lookAround"]
      : ["smug", "angry", "annoyed", "fuming", "determined"].includes(emo) ? ["handsHips", "weightShift", "lookAround"]
      : ["weightShift", "lookAround", "weightShift"];
    const h = hash(id);
    let k = h % pool.length;
    // a speaker gestures on the words
    let alt = h % 2;
    for (const [t0, t1] of talks) {
      for (let t = t0 + 0.1; t + 1.0 < t1; ) {
        const clip = holding ? "weightShift" : alt++ % 2 ? "talkB" : "talkA", L = LEN[clip]!;
        if (free(t, t + L)) { out.push({ b: { at: t, do: "clip", actor: id, clip, dur: L, auto: true }, t }); busy.push([t, t + L]); }
        t += L + 0.25;
      }
    }
    // everybody else: business in the gaps, offset per actor so crowds never move in unison
    for (let t = from + 0.3 + (h % 9) * 0.11; t < to - 1.2; ) {
      const clip = pool[k % pool.length]!, L = LEN[clip]!;
      if (free(t, t + L)) { out.push({ b: { at: t, do: "clip", actor: id, clip, dur: L, auto: true }, t }); k++; t += L + 0.5 + (h % 5) * 0.12; }
      else t += 0.25;
    }
  }
  return out;
}
