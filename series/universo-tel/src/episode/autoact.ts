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

/**
 * Pacote 1 item 4: faces react to the phrase. On the narration's punctuation inside the scene the
 * lead (first person actor) flicks an emotion for ~0.6 s — "?" raised brows (surprised), "!" wide
 * (excited/surprised), "..." a sideways glance (nervous) — then returns to its own emotion; the
 * listeners glance at the lead. Skipped near directed emotions/reactions (±1 s).
 */
export function phraseFaces(s: SceneScript, beats: B[], words: { word: string; t: number }[], dur: number, isPerson: (id: string) => boolean, speakerAt?: (t: number) => string | undefined): B[] {
  const out: B[] = [];
  const people = Object.entries(s.actors).filter(([id, a]) => isPerson(id) && !(a as any).hidden && !(a as any).carriedBy);
  if (!people.length) return out;
  const [lead, la] = people[0]!;
  const e0 = (la as any).emotion; const base = typeof e0 === "string" ? e0 : "neutral";
  const directed = (id: string, t: number) => beats.some((x) => x.b.actor === id && ["emotion", "react", "take", "sneeze"].includes(String(x.b.do)) && Math.abs(x.t - t) < 1);
  let last = -9;
  for (const w of words) {
    if (w.t < 0.2 || w.t > dur - 0.8 || w.t - last < 1.6) continue;
    const m = /(\?|!|\.\.\.|…)["”]?$/.exec(w.word);
    if (!m || directed(lead, w.t)) continue;
    const kind = m[1] === "?" ? "surprised" : m[1] === "!" ? (base === "happy" || base === "excited" ? "excited" : "surprised") : "nervous";
    if (kind === base) continue;
    if (process.env.FACES_DEBUG) console.error("faces", w.t.toFixed(2), w.word, "speaker:", speakerAt?.(w.t) ?? lead);
    out.push({ b: { at: w.t, do: "emotion", actor: lead, value: kind, dur: 0.1, auto: true }, t: w.t });
    out.push({ b: { at: w.t + 0.65, do: "emotion", actor: lead, value: base, dur: 0.2, auto: true }, t: w.t + 0.65 });
    // item A: listeners look at whoever speaks this stretch (talk beat, else the last one acting), not the lead
    const who = speakerAt?.(w.t) ?? lead;
    for (const [id] of people.filter(([i]) => i !== who).slice(0, 3)) if (!directed(id, w.t)) out.push({ b: { at: w.t + 0.12, do: "look", actor: id, target: who, auto: true }, t: w.t + 0.12 });
    last = w.t;
  }
  return out;
}

/**
 * Pacote 1 item 4: at most ~35 % of the people in a scene face the camera. Extras first, then the
 * rest (never the first actor, the lead) turn to three-quarter views, alternating sides.
 */
export function balanceViews(s: SceneScript, isPerson: (id: string) => boolean, maxFront = 0.35): void {
  const ids = Object.keys(s.actors).filter(isPerson);
  const front = ids.filter((id) => ((s.actors as any)[id].view ?? "front") === "front");
  let excess = front.length - Math.floor(ids.length * maxFront);
  if (excess <= 0) return;
  const order = [...front.filter((id) => /^extra/.test(id)), ...front.filter((id) => !/^extra/.test(id) && id !== ids[0])];
  let k = 0;
  for (const id of order) { if (excess-- <= 0) break; (s.actors as any)[id].view = k++ % 2 ? "q24" : "q50"; }
}
