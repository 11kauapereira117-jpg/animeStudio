/**
 * Performance Engine V4.1 — one pool of persistent workers for the whole episode.
 *
 * V4 started N fresh processes per scene: every scene paid process start, JIT warm-up and
 * prepareScene N times, and the cores idled while the last frames of a scene and its encode ran.
 * Here N workers live for the whole render and take chunks of frames from one queue in script
 * order (work stealing: no idle core at a scene's end); each keeps the last prepared scenes. A
 * scene is encoded (in the background) as soon as its last frame is drawn, while the workers go on.
 * Frames with the same scene time and post op as an earlier frame of the scene (impact freezes,
 * holds) are drawn once and linked. Pixels are those of V4 (same worker code per frame).
 */
import { fork } from "node:child_process";
import { appendFileSync, existsSync, linkSync, readFileSync, rmSync } from "node:fs";
import { pad5 } from "../episode/render";
import { type FastPlan, frameKeyB } from "./render-fast";

export interface PoolSegment { dir: string; plan: FastPlan; todo: number[]; onDone: () => Promise<void> }

const CHUNK = 12;

export async function drawEpisode(segs: PoolSegment[], characters: string, workers: number): Promise<{ drawn: number; linked: number }> {
  // duplicates: same time + same post op as an earlier frame of the segment
  const jobs: { seg: number; frames: number[] }[] = [];
  const links: { seg: number; from: number; to: number }[] = [];
  const left = segs.map(() => 0);
  segs.forEach((s, i) => {
    const first = new Map<string, number>();
    for (let f = 0; f < s.plan.frames; f++) {
      const k = `${s.plan.times[f]}|${JSON.stringify(s.plan.draft ? null : s.plan.post[f] ?? null)}`;
      if (!first.has(k)) first.set(k, f);
    }
    const draw: number[] = [];
    for (const f of s.todo) {
      const k = `${s.plan.times[f]}|${JSON.stringify(s.plan.draft ? null : s.plan.post[f] ?? null)}`;
      const o = first.get(k)!;
      if (o !== f) links.push({ seg: i, from: o, to: f });
      else draw.push(f);
    }
    // a linked frame needs its source drawn: add sources that are cached already? (they are on disk)
    for (let c = 0; c < draw.length; c += CHUNK) jobs.push({ seg: i, frames: draw.slice(c, c + CHUNK) });
    left[i] = Math.ceil(draw.length / CHUNK);
  });
  const finishSeg = async (i: number) => {
    const s = segs[i]!;
    for (const l of links.filter((x) => x.seg === i)) {
      const out = `${s.dir}/raw/f${pad5(l.to)}.png`;
      rmSync(out, { force: true });
      linkSync(`${s.dir}/raw/f${pad5(l.from)}.png`, out);
      appendFileSync(`${s.dir}/done-0.log`, `${l.to} ${frameKeyB(s.plan, l.to)}\n`);
    }
    await s.onDone();
  };
  const encodes: Promise<void>[] = [];
  // segments with nothing to draw finish at once
  segs.forEach((_, i) => { if (!left[i]) encodes.push(finishSeg(i)); });
  let next = 0;
  const n = Math.max(1, Math.min(workers, jobs.length));
  await Promise.all(Array.from({ length: jobs.length ? n : 0 }, (_, k) => new Promise<void>((res, rej) => {
    const w = fork(`${import.meta.dirname}/pool-worker.ts`, [characters, String(k + 1)], { execArgv: ["--import", "tsx"], stdio: "inherit" });
    let cur: number | undefined;
    const give = () => {
      if (next >= jobs.length) { w.send({ quit: true }); return; }
      cur = next++;
      const j = jobs[cur]!;
      w.send({ dir: segs[j.seg]!.dir, frames: j.frames });
    };
    w.on("message", () => {
      const j = jobs[cur!]!;
      if (--left[j.seg]! === 0) encodes.push(finishSeg(j.seg));
      give();
    });
    w.on("exit", (code) => (code === 0 ? res() : rej(new Error(`pool worker ${k + 1} exited ${code}`))));
    give();
  })));
  await Promise.all(encodes);
  return { drawn: jobs.reduce((a, j) => a + j.frames.length, 0), linked: links.length };
}
