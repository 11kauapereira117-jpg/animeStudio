/**
 * Automatic QA of the 8-second test, over all 240 frames (out/test8s/scene.json):
 *  - feet: every planted foot must not slide (Δx ≤ 1 px/frame while on the ground) nor sink into it;
 *    during the stumble each foot must be where the choreography put it (IK reached the target);
 *  - phone: while held it keeps its place in the hand (distance to the hand anchor steady), and its
 *    path has no jump at the release and the catch;
 *  - joints: the largest frame-to-frame change of every arm/leg/body channel (pops), and the knees
 *    never hyper-extend (hip–ankle distance ≤ leg length);
 *  - continuity: the characters' placement never jumps.
 *   npx tsx src/qa8s.ts   → prints the report and writes out/test8s/qa.json
 */
import { readFileSync, writeFileSync } from "node:fs";
import { actorPlacement, actorPose, anchorPosition, apply, type CompiledScene, propPlacement, type SceneDoc } from "@anime-studio/core";
import { prepareScene } from "@anime-studio/rigid";

const DIR = `${import.meta.dirname}/../out/test8s`;
const scene = JSON.parse(readFileSync(`${DIR}/scene.json`, "utf8")) as SceneDoc;
const plan = JSON.parse(readFileSync(`${DIR}/plan.json`, "utf8"));
const c: CompiledScene = await prepareScene(scene, { characters: JSON.parse(readFileSync(`${DIR}/characters.json`, "utf8")) });
const N = 240, t = (f: number) => f / 30;
const A = (id: string) => c.actors.find((a) => a.id === id)!;
const bi = (id: string, b: string) => A(id).rig.bones.findIndex((x) => x.id === b);
const pt = (id: string, b: string, f: number): [number, number] => {
  const a = A(id), pose = actorPose(c, a, t(f));
  return apply(actorPlacement(a, t(f)), apply(pose.world[bi(id, b)], [0, 0])) as [number, number];
};
const ground = (id: string, x: number) => (id === "nina" || x > plan.curbX ? plan.floor - plan.curbH : plan.floor);

const report: Record<string, unknown> = {};
const lines: string[] = [];
const say = (s: string) => (lines.push(s), console.log(s));

// --- feet
for (const id of ["tel", "nina"]) {
  // The ankle's height over the sole: from frame 0 (standing still).
  const ank = Object.fromEntries(["footF", "footB"].map((b) => [b, ground(id, pt(id, b, 0)[0]) - pt(id, b, 0)[1]]));
  let maxSlide = 0, slideFrames: number[] = [], maxSink = 0, sinkFrames: number[] = [], planted = 0;
  for (const b of ["footF", "footB"]) {
    const P = Array.from({ length: N }, (_, f) => pt(id, b, f));
    // On the ground: the sole within 1.5 px of the floor under it, with the ankle not rising.
    const down = P.map((p) => Math.abs(p[1] + ank[b] - ground(id, p[0])) < 1.5);
    for (let f = 1; f < N; f++) {
      const p = P[f];
      const sink = p[1] + ank[b] - ground(id, p[0]);
      if (sink > maxSink) maxSink = sink;
      if (sink > 3) sinkFrames.push(f);
      // A contact: the foot on the ground for three frames in a row (toe-off and touch-down frames,
      // where the foot is leaving or meeting the ground, are not contacts).
      if (f < N - 1 && down[f - 1] && down[f] && down[f + 1] && Math.abs(p[1] - P[f - 1][1]) < 1) {
        planted++;
        const dx = Math.abs(p[0] - P[f - 1][0]);
        if (dx > maxSlide) maxSlide = dx;
        if (dx > 1) slideFrames.push(f);
      }
    }
  }
  report[`${id}.feet`] = { plantedFootFrames: planted, maxSlidePx: +maxSlide.toFixed(2), slideFrames: [...new Set(slideFrames)], maxSinkPx: +maxSink.toFixed(2), sinkFrames: [...new Set(sinkFrames)] };
  say(`${id}: feet planted in ${planted} foot-frames; worst slide ${maxSlide.toFixed(2)} px/frame (${new Set(slideFrames).size} frames > 1 px); worst sink ${maxSink.toFixed(2)} px (${new Set(sinkFrames).size} frames > 3 px)`);
}

// --- the stumble's feet where the choreography put them
{
  let worst = 0, at = -1;
  for (let i = 0; i < plan.feet.F.length && plan.trip + i < N; i++)
    for (const ft of ["F", "B"] as const) {
      const want = plan.feet[ft][i], got = pt("tel", `foot${ft}`, plan.trip + i);
      const e = Math.abs(got[0] - want.x);
      if (e > worst) { worst = e; at = plan.trip + i; }
    }
  report["tel.stumbleFootError"] = { maxPx: +worst.toFixed(2), frame: at };
  say(`tel stumble: feet within ${worst.toFixed(2)} px of their planned plants (worst at frame ${at})`);
}

// --- phone
{
  const prop = c.props.find((p) => p.id === "phone")!;
  let jump = 0, jf = -1, held = 0, hv = 0, hf = -1, prev = propPlacement(c, prop, 0), prevD = NaN;
  for (let f = 0; f < N; f++) {
    const p = propPlacement(c, prop, t(f)), h = anchorPosition(c, "tel", "hand", t(f));
    if (f > 0) {
      const d = Math.hypot(p.x - prev.x, p.y - prev.y);
      if (d > jump) { jump = d; jf = f; }
    }
    const inHand = f < plan.release || f >= plan.catchAt;
    const dist = Math.hypot(p.x - h[0], p.y - h[1]);
    if (inHand) {
      held = Math.max(held, dist);
      if (!Number.isNaN(prevD) && Math.abs(dist - prevD) > hv) { hv = Math.abs(dist - prevD); hf = f; }
      prevD = dist;
    } else prevD = NaN;
    prev = p;
  }
  report.phone = { maxStepPx: +jump.toFixed(1), stepFrame: jf, maxDistToHandPx: +held.toFixed(1), maxGripChangePx: +hv.toFixed(2), gripFrame: hf, release: plan.release, catch: plan.catchAt };
  say(`phone: held at ≤ ${held.toFixed(1)} px from the hand anchor, grip change ≤ ${hv.toFixed(2)} px/frame (frame ${hf}); largest step ${jump.toFixed(1)} px/frame at frame ${jf} (released ${plan.release}, caught ${plan.catchAt})`);
}

// --- joints: screen speed of the elbows, hands, knees and head (px/frame at the 1080-px-wide
// scene; a pop is a jump far above the motion around it), and the knees never past straight.
for (const id of ["tel", "nina"]) {
  const pts = ["armF2", "armB2", "handF", "handB", "legF2", "legB2", "head"].filter((b) => bi(id, b) >= 0);
  const worst: Record<string, { v: number; f: number; pop: number }> = {};
  const P = Object.fromEntries(pts.map((b) => [b, Array.from({ length: N }, (_, f) => pt(id, b, f))]));
  let knee = 0;
  for (const b of pts)
    for (let f = 1; f < N; f++) {
      const v = (g: number) => (g < 1 || g >= N ? 0 : Math.hypot(P[b][g][0] - P[b][g - 1][0], P[b][g][1] - P[b][g - 1][1]));
      const here = v(f), around = Math.max(v(f - 1), v(f + 1), 1);
      if (!worst[b] || here > worst[b].v) worst[b] = { v: +here.toFixed(1), f, pop: +(here / around).toFixed(2) };
    }
  for (let f = 1; f < N; f++)
    for (const side of ["F", "B"]) {
      const hip = pt(id, `leg${side}1`, f), an = pt(id, `foot${side}`, f), kn = pt(id, `leg${side}2`, f);
      const len = Math.hypot(kn[0] - hip[0], kn[1] - hip[1]) + Math.hypot(an[0] - kn[0], an[1] - kn[1]);
      knee = Math.max(knee, Math.hypot(an[0] - hip[0], an[1] - hip[1]) / len);
    }
  report[`${id}.joints`] = { maxSpeedPxPerFrame: worst, legExtension: +knee.toFixed(3) };
  say(`${id}: fastest joint (px/frame, × its neighbours' speed) ${Object.entries(worst).map(([b, w]) => `${b} ${w.v}@${w.f}×${w.pop}`).join(", ")}; leg extension ≤ ${(knee * 100).toFixed(1)}%`);
}

// --- placement continuity
for (const id of ["tel", "nina"]) {
  let m = 0, mf = -1;
  for (let f = 1; f < N; f++) {
    const a = actorPlacement(A(id), t(f)), b = actorPlacement(A(id), t(f - 1));
    const d = Math.hypot(a[4] - b[4], a[5] - b[5]);
    if (d > m) { m = d; mf = f; }
  }
  report[`${id}.placement`] = { maxStepPx: +m.toFixed(2), frame: mf };
  say(`${id}: placement moves ≤ ${m.toFixed(2)} px/frame (frame ${mf})`);
}
writeFileSync(`${DIR}/qa.json`, JSON.stringify(report, null, 2));
writeFileSync(`${DIR}/qa.txt`, lines.join("\n") + "\n");
