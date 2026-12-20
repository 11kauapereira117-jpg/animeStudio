/**
 * Universo TEL — automatic pacing (EP02, "edição igual do Vitinho").
 *
 * The references cut every 0.4–1.2 s and every shot holds an action (research/EDITING.md). A
 * hand-written camera list leaves long holds between its moves; `autoPace` fills every hold longer
 * than `maxShot` with motivated moves, never touching the director's own moves:
 *
 *   - an action inside the hold (a reaction, a clip, an appearance) gets its own shot, cut 2 frames
 *     before it, on the actor who does it (the payoff is the reaction shot);
 *   - otherwise the rotation alternates the speaker's close-up, the listener's reaction, a wide
 *     two-shot and a punch-in on the same subject — never the same move twice in a row;
 *   - holds the director marked (`hold: true`, e.g. a full-screen phone insert) and `track` moves
 *     following a walk shorter than 3 × maxShot are left alone.
 */
export interface PaceCam { f: number; cb: Record<string, any> }
export interface PaceCtx {
  n: number;
  /** Actors the camera may frame, with the frames they are visible in. */
  actors: { id: string; from: number; to: number }[];
  /** Who talks when (talk beats), scene frames. */
  speech: { actor: string; f0: number; f1: number }[];
  /** Actions worth a shot (react / clip / appear / fx beats), scene frames. */
  events: { actor: string; f: number }[];
  maxShot: number;
  minShot: number;
  /** The scene's protagonist (the liar, Tel): reaction shots and wides centre on them (EP03 note). */
  focus?: string;
  /**
   * V5 "cine" grammar (EP04 review: "não utilizar zoom artificial como substituto da animação"):
   * only CUTS between real shot sizes — wide (the whole set and everyone in it), medium (waist up),
   * over-the-shoulder reverse (contraplano: the listener's shoulder in the foreground) and close —
   * held 1.2-2.6 s so the acting reads; reactions get a medium-close cut, never a zoom ramp.
   */
  grammar?: "cine";
  /** Actor x in the scene (for the wide's centre and the over-the-shoulder side). */
  xOf?: (id: string) => number;
}
const CINE = ["wide", "medium", "ots", "close", "medium"] as const;

const ROT = ["close", "listener", "wide", "punch"] as const;
/**
 * EP03 director's note: someone is always in the centre of the frame (no two-shot centred on the
 * empty gap between two heads), and the camera does not stay on the speaker: speaker → the
 * protagonist reacting → a wide centred on the protagonist with the background (people laughing)
 * → a punch-in on the protagonist; the speaker gets at most one shot per rotation.
 */
const ROT_FOCUS = ["close", "focus", "wide", "punch"] as const;

export function autoPace(cams: PaceCam[], ctx: PaceCtx): PaceCam[] {
  const moves = cams.filter((c) => "move" in c.cb).sort((a, b) => a.f - b.f);
  const added: PaceCam[] = [];
  const visible = (id: string, f: number) => ctx.actors.some((a) => a.id === id && f >= a.from && f < a.to);
  const who = (f: number) => ctx.actors.filter((a) => f >= a.from && f < a.to).map((a) => a.id);
  // background extras never get an automatic close-up (only wide shots, or a cut on their own reaction)
  const lead = (ids: string[]) => { const m = ids.filter((x) => !/^extra\d+$/.test(x)); return m.length ? m : ids; };
  const speakerAt = (f: number) => ctx.speech.find((s) => f >= s.f0 - 3 && f < s.f1)?.actor;
  let rot = 0, lastActor = "";
  for (let i = 0; i < moves.length; i++) {
    const a = moves[i]!, b = i + 1 < moves.length ? moves[i + 1]!.f : ctx.n;
    if (a.cb.hold) continue;
    if (a.cb.move === "track" && b - a.f < ctx.maxShot * 3) continue;
    let cur = a.f;
    let lastMove = a.cb.move as string;
    while (b - cur > ctx.maxShot) {
      // an action inside the next stretch gets the cut
      const ev = ctx.events.filter((e) => e.f - 2 >= cur + ctx.minShot && e.f - 2 <= cur + ctx.maxShot && e.f - 2 <= b - ctx.minShot && visible(e.actor, e.f)).sort((x, y) => x.f - y.f)[0];
      let f = ev ? ev.f - 2 : cur + Math.round((ctx.minShot + ctx.maxShot) / 2 + ((rot % 3) - 1) * 4);
      if (f > b - ctx.minShot) break;
      const here = who(f);
      if (!here.length) break;
      let cb: Record<string, any>;
      if (ev && ctx.grammar === "cine") {
        const extra = /^extra\d+$/.test(ev.actor);
        cb = { move: "cut", target: `${ev.actor}.head`, zoom: extra ? 1.6 : 1.95, offset: [0, extra ? 200 : 140], lag: 3 };
        lastActor = ev.actor;
      } else if (ctx.grammar === "cine") {
        const kind = CINE[rot++ % CINE.length]!;
        const leads = lead(here), sp = speakerAt(f);
        const F = ctx.focus && visible(ctx.focus, f) ? ctx.focus : leads[0]!;
        const A = sp && here.includes(sp) ? sp : F;
        const other = leads.find((x) => x !== A);
        const X = ctx.xOf ?? (() => 540);
        if (kind === "wide") {
          const xs = here.map((x) => X(x)), mid = (Math.min(...xs) + Math.max(...xs)) / 2;
          cb = { move: "cut", target: [Math.round(Math.max(360, Math.min(720, mid))), 1180], zoom: 1.1 };
        } else if (kind === "ots" && other) {
          // the camera behind A's shoulder, looking at the other: A's edge in the foreground
          const side = X(A) < X(other) ? -1 : 1;
          cb = { move: "cut", target: `${other}.head`, zoom: 1.9, offset: [side * 170, 150], lag: 3 };
          lastActor = other;
        } else if (kind === "close") { cb = { move: "cut", target: `${A}.head`, zoom: 2.3, offset: [0, 80], lag: 3 }; lastActor = A; }
        else { const who2 = kind === "medium" && lastActor === A && other && rot % 2 ? other : A; cb = { move: "cut", target: `${who2}.head`, zoom: 1.7, offset: [0, 200], lag: 3 }; lastActor = who2; }
      } else if (ev) {
        const extra = /^extra\d+$/.test(ev.actor);
        cb = { move: lastMove === "reaction" ? "snap" : "reaction", target: `${ev.actor}.head`, zoom: extra ? 1.9 : 2.6, offset: [0, extra ? 140 : 50], lag: 3 };
        lastActor = ev.actor;
      } else {
        const F = ctx.focus && visible(ctx.focus, f) ? ctx.focus : undefined;
        const kind = F ? ROT_FOCUS[rot % ROT_FOCUS.length]! : ROT[rot % ROT.length]!;
        rot++;
        const sp = speakerAt(f);
        const leads = lead(here);
        const others = leads.filter((x) => x !== sp && x !== lastActor);
        if (F && kind !== "close") {
          if (kind === "wide") cb = { move: "cut", target: `${F}.head`, zoom: 1.9, offset: [0, 230], lag: 4 };
          else if (kind === "punch") cb = { move: "punch", target: `${F}.head`, zoom: 2.7, offset: [0, 70] };
          else cb = { move: lastMove === "snap" ? "cut" : "snap", target: `${F}.head`, zoom: 2.2, offset: [0, 120], lag: 3 };
          lastActor = F;
        } else if (F && kind === "close" && sp && sp !== F && here.includes(sp)) { lastActor = sp; cb = { move: lastMove === "snap" ? "cut" : "snap", target: `${sp}.head`, zoom: 2.2, offset: [0, 120], lag: 3 }; }
        else if (F) { lastActor = F; cb = { move: "reaction", target: `${F}.head`, zoom: 2.3, offset: [0, 70], lag: 3 }; }
        else if (kind === "wide" && here.length > 1) cb = { move: "cut", target: { mix: here.map((x) => `${x}.head`) }, zoom: 1.5, offset: [0, 230], lag: 4 };
        else if (kind === "listener" && others.length) { lastActor = others[0]!; cb = { move: "cut", target: `${lastActor}.head`, zoom: 2.4, offset: [0, 70], lag: 3 }; }
        else if (kind === "punch" && lastActor) cb = { move: "punch", target: `${lastActor}.head`, zoom: 3.0, offset: [0, 40] };
        else { lastActor = sp && here.includes(sp) ? sp : leads[rot % leads.length]!; cb = { move: lastMove === "snap" ? "cut" : "snap", target: `${lastActor}.head`, zoom: 2.7, offset: [0, 55], lag: 3 }; }
        if (cb.move === "punch" && !visible(lastActor, f)) cb = { move: "cut", target: `${leads[0]}.head`, zoom: 2.5, offset: [0, 60], lag: 3 };
      }
      added.push({ f, cb: { ...cb, auto: true } });
      lastMove = cb.move;
      cur = f;
    }
  }
  return added;
}
