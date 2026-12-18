/**
 * Automatic QA of the 10-second preview over every scene frame (out/test10s), plus the event list
 * the sound mix is synced to:
 *  - feet: planted feet never slide nor sink; the stumble's feet land where they were choreographed;
 *  - phone: held steady in the hand; in flight its path is smooth (no step or kink), it keeps its
 *    held size at the release and the catch, exactly one tumble view shows, and it never crosses
 *    the face (its distance to the head stays above the head's radius);
 *  - joints: the fastest elbow / hand / knee / head move and how it compares with its neighbours
 *    (a pop is a frame far faster than the frames around it); legs never past straight;
 *  - camera: inside a shot the framing moves continuously (largest step of the frame centre and
 *    zoom between two frames, cuts excluded); shot lengths;
 *  - events: foot contacts of both characters (for the steps), in OUTPUT frames (after the hit stop).
 *   npx tsx src/qa10s.ts   → prints the report, writes out/test10s/{qa.json,qa.txt,events.json}
 */
import { readFileSync, writeFileSync } from "node:fs";
import { actorPlacement, actorPose, anchorPosition, apply, type CompiledScene, propPlacement, type SceneDoc } from "@anime-studio/core";
import { prepareScene } from "@anime-studio/rigid";

const DIR = `${import.meta.dirname}/../out/test10s`;
const scene = JSON.parse(readFileSync(`${DIR}/scene.json`, "utf8")) as SceneDoc;
const plan = JSON.parse(readFileSync(`${DIR}/plan.json`, "utf8"));
const P0 = plan.scene;
const c: CompiledScene = await prepareScene(scene, { characters: JSON.parse(readFileSync(`${DIR}/characters.json`, "utf8")) });
const N = plan.frames - P0.freeze, t = (f: number) => f / 30;
const outOf = (f: number) => (f <= P0.catchAt ? f : f + P0.freeze);
const A = (id: string) => c.actors.find((a) => a.id === id)!;
const bi = (id: string, b: string) => A(id).rig.bones.findIndex((x) => x.id === b);
const pt = (id: string, b: string, f: number): [number, number] => {
  const a = A(id), pose = actorPose(c, a, t(f));
  return apply(actorPlacement(a, t(f)), apply(pose.world[bi(id, b)]!, [0, 0])) as [number, number];
};
const ground = (id: string, x: number) => (id === "nina" || x > P0.curbX ? P0.floor - P0.curbH : P0.floor);
const report: Record<string, unknown> = {};
const lines: string[] = [];
const say = (s: string) => (lines.push(s), console.log(s));
const events: Record<string, number[]> = { telStep: [], ninaStep: [] };

// ---------------------------------------------------------------- feet (+ step events)
for (const id of ["tel", "nina"]) {
  const ank = Object.fromEntries(["footF", "footB"].map((b) => [b, ground(id, pt(id, b, 0)[0]) - pt(id, b, 0)[1]]));
  let maxSlide = 0, maxSink = 0, planted = 0;
  const slideFrames = new Set<number>(), sinkFrames = new Set<number>();
  for (const b of ["footF", "footB"]) {
    const P = Array.from({ length: N }, (_, f) => pt(id, b, f));
    const down = P.map((p) => Math.abs(p[1] + ank[b]! - ground(id, p[0])) < 1.5);
    for (let f = 1; f < N; f++) {
      const p = P[f]!;
      const sink = p[1] + ank[b]! - ground(id, p[0]);
      if (sink > maxSink) maxSink = sink;
      if (sink > 3) sinkFrames.add(f);
      // a step: the foot comes down after at least 3 frames off the ground
      if (down[f] && !down[f - 1] && f >= 4 && !down[f - 2] && !down[f - 3]) events[`${id}Step`]!.push(outOf(f));
      if (f < N - 1 && down[f - 1] && down[f] && down[f + 1] && Math.abs(p[1] - P[f - 1]![1]) < 1) {
        planted++;
        const dx = Math.abs(p[0] - P[f - 1]![0]);
        if (dx > maxSlide) maxSlide = dx;
        if (dx > 1) slideFrames.add(f);
      }
    }
  }
  events[`${id}Step`]!.sort((a, b) => a - b);
  report[`${id}.feet`] = { plantedFootFrames: planted, maxSlidePx: +maxSlide.toFixed(2), slideFrames: [...slideFrames], maxSinkPx: +maxSink.toFixed(2), sinkFrames: [...sinkFrames] };
  say(`${id}: feet planted in ${planted} foot-frames; worst slide ${maxSlide.toFixed(2)} px/frame (${slideFrames.size} frames > 1 px); worst sink ${maxSink.toFixed(2)} px (${sinkFrames.size} frames > 3 px); ${events[`${id}Step`]!.length} steps`);
}
{
  let worst = 0, at = -1;
  for (let i = 0; i < P0.feet.F.length && P0.trip + i < N; i++)
    for (const ft of ["F", "B"] as const) {
      const e = Math.abs(pt("tel", `foot${ft}`, P0.trip + i)[0] - P0.feet[ft][i].x);
      if (e > worst) { worst = e; at = P0.trip + i; }
    }
  report["tel.stumbleFootError"] = { maxPx: +worst.toFixed(2), frame: at };
  say(`tel stumble: feet within ${worst.toFixed(2)} px of their planned plants (worst at frame ${at})`);
}

// ---------------------------------------------------------------- phone
{
  const held = c.props.find((p) => p.id === "phone")!, eye = c.props.find((p) => p.id === "phoneEye")!;
  const views = c.props.filter((p) => p.id.startsWith("ph_"));
  const inAir = (f: number) => f >= P0.release && f < P0.catchAt;
  const pos = (f: number): [number, number] => {
    const q = inAir(f) ? propPlacement(c, eye, t(f)) : propPlacement(c, held, t(f));
    return [q.x, q.y];
  };
  let grip = 0, gripF = -1, step = 0, stepF = -1, kink = 0, kinkF = -1, minFace = Infinity, minF = -1, badViews = 0, prevD = NaN;
  const headR = (f: number) => { const h = anchorPosition(c, "tel", "head", t(f)), tp = anchorPosition(c, "tel", "top", t(f)); return Math.hypot(h[0] - tp[0], h[1] - tp[1]); };
  for (let f = 0; f < N; f++) {
    const p = pos(f), h = anchorPosition(c, "tel", "hand", t(f));
    if (f > 0) { const q = pos(f - 1), d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d > step) { step = d; stepF = f; } }
    if (f > 1 && inAir(f - 1) && inAir(f) && inAir(f - 2)) {
      const a = pos(f - 2), b = pos(f - 1);
      const k = Math.hypot(p[0] - 2 * b[0] + a[0], p[1] - 2 * b[1] + a[1]);
      if (k > kink) { kink = k; kinkF = f; }
    }
    if (inAir(f)) {
      const hd = anchorPosition(c, "tel", "head", t(f)), d = Math.hypot(p[0] - hd[0], p[1] - hd[1]) / headR(f);
      if (d < minFace) { minFace = d; minF = f; }
      const shown = views.filter((v) => propPlacement(c, v, t(f)).opacity > 0.5).length;
      if (shown !== 1) badViews++;
      prevD = NaN;
    } else {
      const d = Math.hypot(p[0] - h[0], p[1] - h[1]);
      if (!Number.isNaN(prevD) && Math.abs(d - prevD) > grip) { grip = Math.abs(d - prevD); gripF = f; }
      prevD = d;
      if (f > 0 && views.some((v) => propPlacement(c, v, t(f)).opacity > 0.5)) badViews++;
    }
  }
  const sRel = propPlacement(c, held, t(P0.release - 1)).scale[1], sFly = propPlacement(c, views[0]!, t(P0.release)).scale[1];
  const sFly2 = propPlacement(c, views[0]!, t(P0.catchAt - 1)).scale[1], sCat = propPlacement(c, held, t(P0.catchAt)).scale[1];
  report.phone = { maxStepPx: +step.toFixed(1), stepFrame: stepF, maxGripChangePx: +grip.toFixed(2), gripFrame: gripF, flightMaxSecondDiffPx: +kink.toFixed(2), kinkFrame: kinkF, minDistToHeadInHeadRadii: +minFace.toFixed(2), minFrame: minF, framesWithWrongViewCount: badViews, scaleAtRelease: [+sRel.toFixed(3), +sFly.toFixed(3)], scaleAtCatch: [+sFly2.toFixed(3), +sCat.toFixed(3)] };
  say(`phone: grip change ≤ ${grip.toFixed(2)} px/frame (${gripF}); largest step ${step.toFixed(1)} px/frame (${stepF}); flight acceleration ≤ ${kink.toFixed(2)} px/frame² (${kinkF}); closest to the head ${minFace.toFixed(2)} head radii (frame ${minF}); size held→flight ${sRel.toFixed(3)}→${sFly.toFixed(3)}, flight→caught ${sFly2.toFixed(3)}→${sCat.toFixed(3)}; frames with a wrong tumble view: ${badViews}`);
}

// ---------------------------------------------------------------- joints
for (const id of ["tel", "nina"]) {
  const pts = ["armF2", "armB2", "handF", "handB", "legF2", "legB2", "head"].filter((b) => bi(id, b) >= 0);
  const worst: Record<string, { v: number; f: number; pop: number }> = {};
  const P = Object.fromEntries(pts.map((b) => [b, Array.from({ length: N }, (_, f) => pt(id, b, f))]));
  let knee = 0;
  for (const b of pts)
    for (let f = 1; f < N; f++) {
      const v = (g: number) => (g < 1 || g >= N ? 0 : Math.hypot(P[b]![g]![0] - P[b]![g - 1]![0], P[b]![g]![1] - P[b]![g - 1]![1]));
      const here = v(f), around = Math.max(v(f - 1), v(f + 1), 1);
      const pop = here / around;
      // the worst POP (a frame much faster than its neighbours), among moves over 6 px
      if (here > 6 && (!worst[b] || pop > worst[b].pop)) worst[b] = { v: +here.toFixed(1), f, pop: +pop.toFixed(2) };
    }
  for (let f = 1; f < N; f++)
    for (const side of ["F", "B"]) {
      const hip = pt(id, `leg${side}1`, f), an = pt(id, `foot${side}`, f), kn = pt(id, `leg${side}2`, f);
      const len = Math.hypot(kn[0] - hip[0], kn[1] - hip[1]) + Math.hypot(an[0] - kn[0], an[1] - kn[1]);
      knee = Math.max(knee, Math.hypot(an[0] - hip[0], an[1] - hip[1]) / len);
    }
  report[`${id}.joints`] = { worstPop: worst, legExtension: +knee.toFixed(3) };
  say(`${id}: worst pop (px/frame ×neighbours) ${Object.entries(worst).map(([b, w]) => `${b} ${w.v}@${w.f}×${w.pop}`).join(", ")}; leg extension ≤ ${(knee * 100).toFixed(1)}%`);
}

// ---------------------------------------------------------------- camera
{
  const cuts: number[] = P0.cuts, cam = scene.tracks as Record<string, [number, number][]>;
  const X = cam["camera.x"]!.map((k) => k[1]), Y = cam["camera.y"]!.map((k) => k[1]), Z = cam["camera.zoom"]!.map((k) => k[1]);
  let worst = 0, wf = -1, wz = 0, wzf = -1;
  for (let f = 1; f < N; f++) {
    if (cuts.includes(f)) continue;
    // the frame centre's step in screen px (720 wide), and the zoom step
    const d = Math.hypot(X[f]! - X[f - 1]!, Y[f]! - Y[f - 1]!) * Z[f]! * (720 / 1080), dz = Math.abs(Math.log(Z[f]! / Z[f - 1]!));
    if (d > worst) { worst = d; wf = f; }
    if (dz > wz) { wz = dz; wzf = f; }
  }
  const starts = [0, ...cuts.filter((f) => f > 0)], shots = starts.map((s, i) => (starts[i + 1] ?? N) - s);
  report.camera = { cuts: cuts.map(outOf), shotFrames: shots, maxCentreStepPx720: +worst.toFixed(1), frame: wf, maxZoomStepPct: +((Math.exp(wz) - 1) * 100).toFixed(1), zoomFrame: wzf };
  say(`camera: ${starts.length} shots (frames ${shots.join(", ")}; cuts at output ${cuts.map(outOf).join(", ")}); inside a shot the centre moves ≤ ${worst.toFixed(1)} px/frame at 720 (frame ${wf}), zoom ≤ ${((Math.exp(wz) - 1) * 100).toFixed(1)}%/frame (frame ${wzf})`);
}

// ---------------------------------------------------------------- effects attached
{
  const fx = (scene.script as Record<string, unknown>[]).filter((a) => a.action === "fx");
  const loose = fx.filter((a) => !a.actor && !["speedLines", "focusLines", "impactFrame", "caption"].includes(a.type as string));
  report.effects = { count: fx.length, unattached: loose.length };
  say(`effects: ${fx.length} fx, ${loose.length} not attached to an actor (screen-space ones excluded)`);
}
writeFileSync(`${DIR}/qa.json`, JSON.stringify(report, null, 2));
writeFileSync(`${DIR}/qa.txt`, lines.join("\n") + "\n");
writeFileSync(`${DIR}/events.json`, JSON.stringify({ ...events, beats: plan.beatsOut }, null, 1));
