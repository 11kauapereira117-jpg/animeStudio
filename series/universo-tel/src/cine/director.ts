/**
 * V4 shot director (MOTOR_UPGRADE_V4 §2.1). Runs on a scene's camera list after the hand-written
 * shots and the automatic pacing, BEFORE rendering, and writes a shot sheet (one row per shot:
 * type, camera move, duration, hero position). Hard rules it enforces:
 *  - shots last 1.2-2.5 s: longer holds are split with a shot of another type;
 *  - never two shots in a row with the same type on the same subject;
 *  - a strong emotion (fright, despair, rage...) gets a close or extreme close on that face;
 *  - a "signature" shot every ~9 s: an extreme close on the eyes, or a low angle
 *    (contra-plongée: in this 2D rig, the hero high in the frame, camera tilted, slow push-in);
 *  - it reports the share of shots with the hero seen from the front (target: <= 35%).
 * The engine is 2D: top-down and true perspective angles are NOT possible here; the sheet only
 * uses types the rig can really draw.
 */
import type { PaceCam } from "./pacing";

export type ShotType = "aberto" | "médio" | "close" | "close extremo" | "contra-plongée" | "insert" | "sobre o ombro";

export interface DirectorCtx {
  n: number;
  fps: number;
  /** Scene start on the episode clock (s), for the sheet. */
  t0: number;
  actors: { id: string; from: number; to: number }[];
  focus?: string;
  /** Strong emotions: who, when (scene frames). */
  emotions: { actor: string; f: number }[];
  /** Actor view at a frame ("front", "q24", ...). */
  viewOf: (id: string, f: number) => string;
  /** Who talks in a frame range; who walks or rides (a moving body); who holds a prop. */
  speaking?: (id: string, f0: number, f1: number) => boolean;
  busy?: (id: string, f0: number, f1: number) => boolean;
  holds?: (id: string) => boolean;
  /** A night scene with a moon: one silhouette shot is allowed. */
  moon?: boolean;
  /** Shots that must stay as written (none by default). */
  locked?: (cb: Record<string, any>) => boolean;
}

export interface ShotRow { f0: number; f1: number; type: ShotType; move: string; subject: string; heroX: number; heroY: number; front: boolean; angle: string; view?: string; why: string }

const MIN = 1.2, MAX = 2.5, SIGN_EVERY = 9;

export function classify(cb: Record<string, any>): ShotType {
  if (cb.sig === "low") return "contra-plongée";
  if (cb.ots) return "sobre o ombro";
  const t = cb.target;
  if (typeof t === "string" && /\.(hand|handB|fist)$|^prop:/.test(t)) return "insert";
  const z = cb.zoom ?? 1.3;
  if (Array.isArray(t) || (t && typeof t === "object" && "mix" in t) || z < 1.35) return z >= 1.8 ? "médio" : "aberto";
  return z < 1.8 ? "médio" : z < 2.6 ? "close" : "close extremo";
}

const subjectOf = (cb: Record<string, any>) => (typeof cb.target === "string" ? cb.target.split(".")[0]! : "cena");

/** Directs `cams` in place (sorted by frame) and returns the shot sheet. */
export function direct(cams: PaceCam[], ctx: DirectorCtx): ShotRow[] {
  const { n, fps } = ctx;
  const fMin = Math.round(MIN * fps), fMax = Math.round(MAX * fps);
  const visible = (id: string, f: number) => ctx.actors.some((a) => a.id === id && f >= a.from && f < a.to);
  const hero = (f: number) => (ctx.focus && visible(ctx.focus, f) ? ctx.focus : ctx.actors.find((a) => f >= a.from && f < a.to)?.id);
  const moves = () => cams.filter((c) => "move" in c.cb).sort((a, b) => a.f - b.f);
  const add = (f: number, cb: Record<string, any>) => { cams.push({ f, cb: { lag: 2, ...cb, director: true } }); cams.sort((a, b) => a.f - b.f); };
  const shotAt = (f: number) => { let s: PaceCam | undefined; for (const c of moves()) if (c.f <= f) s = c; return s; };

  // 1. strong emotion -> close / extreme close on that face (unless already there)
  for (const e of ctx.emotions) {
    if (!visible(e.actor, e.f + 2)) continue;
    const s = shotAt(e.f + 3);
    const ty = s ? classify(s.cb) : "aberto";
    if (s && subjectOf(s.cb) === e.actor && (ty === "close" || ty === "close extremo")) continue;
    const near = moves().find((c) => c.f > e.f - 4 && c.f < e.f + 6);
    // a written cut right on the beat is the writer's choice: keep it
    if (near && (ctx.locked?.(near.cb) || !(near.cb.auto || near.cb.director))) continue;
    if (near) cams.splice(cams.indexOf(near), 1);
    add(Math.max(0, e.f), { move: "reaction", target: `${e.actor}.head`, zoom: 2.4, offset: [0, 110], why: "emoção forte → close" });
  }

  // 2. holds longer than MAX are split with another type
  const ALT: Record<ShotType, (id: string) => Record<string, any>> = {
    "aberto": (id) => ({ move: "cut", target: `${id}.head`, zoom: 2.2, offset: [0, 150] }),
    "médio": (id) => ({ move: "cut", target: `${id}.head`, zoom: 2.3, offset: [0, 130] }),
    "close": (id) => ({ move: "cut", target: `${id}.head`, zoom: 1.5, offset: [0, 330] }),
    "close extremo": (id) => ({ move: "cut", target: `${id}.head`, zoom: 1.5, offset: [0, 330] }),
    "contra-plongée": (id) => ({ move: "cut", target: `${id}.head`, zoom: 2.2, offset: [0, 150] }),
    "insert": (id) => ({ move: "cut", target: `${id}.head`, zoom: 2.0, offset: [0, 180] }),
    "sobre o ombro": (id) => ({ move: "cut", target: `${id}.head`, zoom: 2.2, offset: [0, 150] }),
  };
  for (let guard = 0; guard < 60; guard++) {
    const ms = moves();
    const i = ms.findIndex((c, k) => (ms[k + 1]?.f ?? n) - c.f > fMax + Math.round(0.3 * fps) && c.cb.move !== "track");
    if (i < 0) break;
    const c = ms[i]!, end = ms[i + 1]?.f ?? n;
    const f = c.f + Math.min(fMax, Math.max(fMin, Math.round((end - c.f) / 2)));
    const id = hero(f);
    if (!id) break;
    add(f, { ...ALT[classify(c.cb)](id), why: "plano > 2,5 s" });
  }
  // tracking shots: at most 3.2 s
  for (const c of moves()) {
    const end = moves().find((x) => x.f > c.f)?.f ?? n;
    if (c.cb.move === "track" && end - c.f > Math.round(3.2 * fps)) { const id = subjectOf(c.cb); if (visible(id, c.f + fMax)) add(c.f + fMax, { ...ALT["médio"](id), why: "travelling > 3,2 s" }); }
  }

  // 3. signature shots: one per ~9 s of scene (at least one when the scene is >= 4 s)
  const want = n / fps >= 4 ? Math.max(1, Math.floor(n / fps / SIGN_EVERY)) : 0;
  let have = moves().filter((c) => ["close extremo", "contra-plongée"].includes(classify(c.cb))).length;
  let alt = Math.round(ctx.t0) % 2;
  for (let k = 0; have < want && k < want * 3; k++) {
    const mid = Math.round(((have + 0.5) / want) * n);
    const ms = moves();
    const pick = ms.filter((c, j) => (ms[j + 1]?.f ?? n) - c.f >= Math.round(0.5 * fps) && c.cb.move !== "track" && !ctx.locked?.(c.cb) && typeof c.cb.target === "string" && ctx.actors.some((a) => a.id === subjectOf(c.cb)) && classify(c.cb) !== "insert" && !ctx.emotions.some((e) => Math.abs(e.f - c.f) < fps / 2))
      .sort((a, b) => Math.abs(a.f - mid) - Math.abs(b.f - mid))[0];
    if (!pick) break;
    const id = typeof pick.cb.target === "string" && ctx.actors.some((a) => a.id === subjectOf(pick.cb)) ? subjectOf(pick.cb) : hero(pick.f);
    if (!id) break;
    const end = ms.find((x) => x.f > pick.f)?.f ?? n;
    pick.cb = alt++ % 2 === 0
      ? { move: "discovery", target: `${id}.head`, zoom: 3.3, offset: [0, -10], lag: 2, director: true, why: "assinatura: close extremo nos olhos" }
      : { move: "emotional", target: `${id}.head`, zoom: 1.75, screen: [0.5, 0.3], lag: 3, frames: Math.max(12, end - pick.f - 4), sig: "low", director: true, why: "assinatura: contra-plongée" };
    if (pick.cb.sig === "low") { cams.push({ f: pick.f, cb: { tilt: -3, frames: 10 } }, { f: end, cb: { tilt: 0, frames: 1 } }); }
    have++;
  }

  // 4. never the same type on the same subject twice in a row
  const ms = moves();
  for (let k = 1; k < ms.length; k++) {
    const a = ms[k - 1]!, b = ms[k]!;
    if (classify(a.cb) !== classify(b.cb) || subjectOf(a.cb) !== subjectOf(b.cb) || ctx.locked?.(b.cb)) continue;
    const z = b.cb.zoom ?? 1.3;
    b.cb = { ...b.cb, zoom: z >= 1.8 ? Math.max(1.3, z * 0.62) : z * 1.5, keepZoom: false, why: (b.cb.why ? b.cb.why + "; " : "") + "tipo repetido → troca" };
  }

  // a cut in the last 6 frames is a flash, not a shot
  for (const c of moves()) if (c.f > 0 && c.f > n - 6 && !ctx.locked?.(c.cb)) cams.splice(cams.indexOf(c), 1);
  // 5. the director CHOOSES the angle of each shot (V4 item 2): 3/4, profile, back, front, eyes,
  // hands, silhouette against the moon. Rules: <= 35% front; never two shots in a row with the same
  // type and angle; a talking or strongly reacting face stays readable (3/4 or front); a moving
  // subject (walking, riding) is seen 3/4 or in profile (a back view would moonwalk).
  const fin0 = moves().filter((c, k, arr) => !arr.slice(k + 1).some((d) => d.f - c.f < 4));
  let fronts = 0, sil = 0, hands = 0, prev = "";
  const used: Record<string, number> = {}, lastOf: Record<string, string> = {};
  const rows: ShotRow[] = [];
  fin0.forEach((c, k) => {
    const f1 = fin0[k + 1]?.f ?? n, len = f1 - c.f;
    const id = typeof c.cb.target === "string" && ctx.actors.some((a) => a.id === subjectOf(c.cb)) ? subjectOf(c.cb) : hero(c.f) ?? "cena";
    let type = classify(c.cb);
    const talk = ctx.speaking?.(id, c.f, f1) ?? false, busy = ctx.busy?.(id, c.f, f1) ?? false;
    const emo = ctx.emotions.some((e) => e.actor === id && e.f >= c.f - 3 && e.f < f1);
    const written = !(c.cb.auto || c.cb.director);
    let angle: Angle = "3/4";
    const cand: Angle[] = [];
    if (type === "close extremo") cand.push("olhos");
    else if (type === "insert") cand.push("mãos");
    else if (talk || emo) cand.push("3/4", "frente");
    else if (busy) cand.push("perfil", "3/4");
    else {
      // a quiet shot: rotate the least used of the four, a back view only on a wide/medium shot
      // a back view only where it reads (a wide shot: who walks into the place), never on a face shot
      const pool: Angle[] = (type === "aberto" ? ["costas", "perfil", "3/4", "frente"] : ["perfil", "3/4", "frente"]) as Angle[];
      cand.push(...pool.map((a, i) => [a, (used[a] ?? 0) * 10 + i] as const).sort((x, y) => x[1] - y[1]).map((x) => x[0]));
    }
    // a silhouette against the moon: once per night scene, a wide/medium shot of a quiet subject
    if (ctx.moon && !sil && !talk && !emo && type === "aberto" && len >= Math.round(0.5 * fps) && len <= Math.round(1.6 * fps) && id !== "cena") { cand.unshift("silhueta"); }
    // hands: one insert per scene on a subject holding something, on a quiet medium shot
    if (!hands && ctx.holds?.(id) && type === "médio" && !talk && !emo && !written) cand.unshift("mãos");
    for (const a of cand) {
      const key = `${a === "mãos" ? "insert" : type}|${a}`;
      if (key === prev || lastOf[id] === a) continue;
      if (a === "frente" && (fronts + 1) / fin0.length > 0.35) continue;
      if (a === "costas" && ((used.costas ?? 0) + 1) / fin0.length > 0.25) continue;
      angle = a; break;
    }
    if (angle === "silhueta") { sil++; c.cb = { ...c.cb, zoom: Math.min(c.cb.zoom ?? 1.4, 1.45), screen: [0.5, 0.55], why: (c.cb.why ? c.cb.why + "; " : "") + "silhueta contra a lua" }; }
    if (angle === "mãos" && type !== "insert") { hands++; c.cb = { ...c.cb, target: `${id}.hand`, zoom: 2.5, offset: [0, 0], why: "insert: só mãos" }; type = "insert"; }
    if (angle === "frente") fronts++;
    used[angle] = (used[angle] ?? 0) + 1; lastOf[id] = angle;
    prev = `${type}|${angle}`;
    const sc = (c.cb.screen as number[] | undefined) ?? [0.5, 0.5];
    rows.push({ f0: c.f, f1, type, move: c.cb.move, subject: id, heroX: sc[0]!, heroY: sc[1]!, front: angle === "frente", angle, view: VIEW_OF[angle], why: c.cb.why ?? (c.cb.auto ? "pacing" : c.cb.director ? "diretor" : "roteiro") });
  });
  return rows;
}

export type Angle = "3/4" | "perfil" | "costas" | "frente" | "olhos" | "mãos" | "silhueta";
/** The rig view each angle draws (undefined: keep the authored view). */
const VIEW_OF: Record<Angle, string | undefined> = { "3/4": "q24", "perfil": "profile", "costas": "away", "frente": "front", "olhos": "half", "mãos": undefined, "silhueta": "profile" };

export function sheetMarkdown(sid: string, rows: ShotRow[], fps: number, t0: number): string {
  const s = (f: number) => (t0 + f / fps).toFixed(2);
  const front = rows.filter((r) => r.front).length;
  let md = `## ${sid} — ${rows.length} planos, de frente: ${rows.length ? Math.round((front / rows.length) * 100) : 0}% (meta <= 35%)\n\n| início | fim | dur | tipo | ângulo | movimento | herói | posição | motivo |\n|---|---|---|---|---|---|---|---|---|\n`;
  for (const r of rows) md += `| ${s(r.f0)} | ${s(r.f1)} | ${((r.f1 - r.f0) / fps).toFixed(2)} | ${r.type} | ${r.angle} | ${r.move} | ${r.subject}${r.front ? " (frente)" : ""} | ${r.heroX.toFixed(2)},${r.heroY.toFixed(2)} | ${r.why} |\n`;
  return md;
}
