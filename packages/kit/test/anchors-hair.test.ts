import { describe, expect, it } from "vitest";
import { compileRig, evaluatePose, poseAnchors, validateToon } from "@anime-studio/core";
import { type CartoonLook, addHair, cartoonCharacter } from "../src";

const look: CartoonLook = { name: "j", build: "teen", female: true, skin: "#8a5a3c", hair: "bun", hairColor: "#24161c", top: "tee", topColor: "#b89aff", bottom: "skirt", bottomColor: "#2f3448" };
describe("pose anchors", () => {
  it("gives head above neck above chest above feet, and the hand moves with a clip", () => {
    const doc = cartoonCharacter(look) as any, rig = compileRig(doc);
    const rest = poseAnchors(rig, evaluatePose(rig, { time: 0 } as any));
    expect(rest.head!.y).toBeLessThan(rest.neck!.y);
    expect(rest.neck!.y).toBeLessThan(rest.chest!.y);
    expect(rest.chest!.y).toBeLessThan(rest.footF!.y);
    for (const k of ["head", "neck", "chest", "handF", "handB", "footF", "footB"]) expect(Number.isFinite(rest[k]!.x + rest[k]!.scale + rest[k]!.rotation)).toBe(true);
    const waved = poseAnchors(rig, evaluatePose(rig, { time: 0.5, clips: [{ clip: "wave", start: 0, end: Infinity, speed: 1, loop: true, fadeIn: 0, fadeOut: 0, layer: 0, blend: "override", weight: 1 }] } as any));
    expect(Math.hypot(waved.handF!.x - rest.handF!.x, waved.handF!.y - rest.handF!.y) + Math.hypot(waved.handB!.x - rest.handB!.x, waved.handB!.y - rest.handB!.y)).toBeGreaterThan(5);
  }, 60000);
});
describe("hair component", () => {
  it("adds back/front parts on the hair bone for every head view, valid doc, spring on the hair bone", () => {
    const base = cartoonCharacter(look) as any, n0 = base.parts.length;
    for (const type of ["liso", "cacheado", "tranca", "coque"] as const) {
      const doc = addHair(cartoonCharacter(look) as any, { type, length: "chao", color: "#24161c" });
      expect(validateToon(doc).ok).toBe(true);
      const added = doc.parts.filter((p: any) => p.id.startsWith("hc"));
      expect(added.length).toBeGreaterThan(10);
      expect(added.every((p: any) => p.bone === "hair" && doc.art[p.art])).toBe(true);
      expect(doc.parts.length).toBe(n0 + added.length);
      expect(doc.physics.some((x: any) => x.bones?.includes("hair"))).toBe(true);
    }
  }, 60000);
});
