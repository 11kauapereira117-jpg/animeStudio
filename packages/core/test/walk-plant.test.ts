import { describe, expect, it } from "vitest";
import { type ClipInstance, type SceneDoc, type ToonDoc, actorPlacement, actorPose, clipLocalTime, compileScene } from "../src";

/** A two-legged stick whose walk plants each foot target for half a cycle (x from +20 to -20). */
const biped: ToonDoc = {
  format: "toon",
  version: 1,
  name: "biped",
  palette: { ink: "#222" },
  art: {},
  skeleton: [
    { id: "root" },
    { id: "hips", parent: "root", from: [0, -80], to: [0, -90] },
    { id: "thighF", parent: "hips", from: [0, -80], to: [0, -40] },
    { id: "shinF", parent: "thighF", from: [0, -40], to: [0, 0] },
    { id: "thighB", parent: "hips", from: [0, -80], to: [0, -40] },
    { id: "shinB", parent: "thighB", from: [0, -40], to: [0, 0] },
  ],
  parts: [{ id: "legs", type: "hose", bones: ["thighF", "shinF"], width: 6, fill: "palette(ink)" }],
  ik: [
    { id: "footF", bones: ["thighF", "shinF"] },
    { id: "footB", bones: ["thighB", "shinB"] },
  ],
  clips: {
    walk: {
      duration: 1,
      loop: true,
      stride: 80,
      tracks: {
        "ik.footF.x": [[0, 20, "linear"], [0.5, -20, "linear"], [1, 20, "linear"]],
        "ik.footF.y": [[0, 0, "linear"], [0.5, 0, "linear"], [0.75, -10, "linear"], [1, 0, "linear"]],
        "ik.footB.x": [[0, -20, "linear"], [0.5, 20, "linear"], [1, -20, "linear"]],
        "ik.footB.y": [[0, 0, "linear"], [0.25, -10, "linear"], [0.5, 0, "linear"], [1, 0, "linear"]],
      },
    },
  },
};

const scene = (walk: Record<string, unknown>): SceneDoc =>
  ({
    format: "toon-scene",
    version: 1,
    width: 800,
    height: 400,
    fps: 30,
    duration: 4,
    characters: { biped: "x" },
    actors: [{ id: "a", character: "biped", x: 100, y: 380 }],
    script: [{ at: 0.5, actor: "a", action: "walkTo", x: 340, duration: 3, ...walk }],
  }) as SceneDoc;

const compile = (doc: SceneDoc) => compileScene(doc, { characters: { biped } });

describe("walkTo plant: planted steps over the speed ramps", () => {
  it("clip time follows the trapezoid: still at the ends, continuous, full speed in between", () => {
    const inst: ClipInstance = { clip: "walk", start: 1, end: 4, speed: 1, loop: false, fadeIn: 0, fadeOut: 0, layer: 0, blend: "override", weight: 1, ramp: [0.5, 0.5] };
    const lt = (t: number) => clipLocalTime(inst, 100, t);
    expect(lt(1)).toBe(0);
    expect(lt(1.01) - lt(1)).toBeLessThan(0.001); // speeds up from rest
    expect(lt(2.01) - lt(2)).toBeCloseTo(0.01, 6); // full speed between the ramps
    expect(lt(1.5)).toBeCloseTo(0.25, 6); // half the ramp's time at half the speed on average
    expect(lt(4) - lt(3.99)).toBeLessThan(0.001); // slows to rest
    expect(lt(4)).toBeCloseTo(2.5, 6); // the distance of the whole trapezoid
    expect(clipLocalTime({ ...inst, ramp: undefined, phase: 0.25 }, 100, 2)).toBeCloseTo(1.25, 6);
  });

  it("is off by default: a plain walkTo keeps its old timing", () => {
    const [walk] = compile(scene({})).actors[0]!.clips as ClipInstance[];
    expect(walk!.ramp).toBeUndefined();
    expect(walk!.phase).toBeUndefined();
  });

  it("starts on the passing pose and plays whole steps", () => {
    const walk = (compile(scene({ plant: true })).actors[0]!.clips as ClipInstance[])[0]!;
    expect(walk.ramp).toEqual([expect.any(Number), expect.any(Number)]);
    expect(walk.phase).toBeCloseTo(0.25, 6);
    const advance = walk.speed * (walk.end - walk.start - (walk.ramp![0] + walk.ramp![1]) / 2);
    expect(Math.abs(advance / 0.5 - Math.round(advance / 0.5))).toBeLessThan(1e-6);
  });

  it("keeps the planted foot still on the ground while the body speeds up", () => {
    const s = compile(scene({ plant: true }));
    const actor = s.actors[0]!;
    // footF is the planted one at the passing pose (target x = 0, on the ground): its scene x.
    const footX = (t: number) => actorPlacement(actor, t)[4] + actorPose(s, actor, t).state.ikX[0]!;
    const x0 = footX(0.5);
    for (let t = 0.5; t <= 0.8; t += 1 / 30) expect(Math.abs(footX(t) - x0)).toBeLessThan(2);
    const plain = compile(scene({}));
    const pa = plain.actors[0]!;
    const plainX = (t: number) => actorPlacement(pa, t)[4] + actorPose(plain, pa, t).state.ikX[0]!;
    expect(Math.abs(plainX(0.7) - plainX(0.5))).toBeGreaterThan(3);
  });
});
