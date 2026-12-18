import { describe, expect, it } from "vitest";
import { type CartoonLook, cartoonAnatomy, cartoonCharacter, styledAnatomy } from "../src";

// Two opt-in options of the cartoon human: `anatomy.body.stance` (feet apart at rest) and
// `look.ponytail` (a higher / side-swung tail). Absent, the character is drawn exactly as before.
type Bone = { from: [number, number, number]; to: [number, number, number] };
type Doc = { art: Record<string, string>; rig3d: { bones: Record<string, Bone> } };

const girl: CartoonLook = {
  name: "girl", build: "teen", skin: "#c98a5e", hair: "ponytail", hairColor: "#6b3e26",
  top: "tee", topColor: "#3aa596", bottom: "jeans", bottomColor: "#3a5a8a", shoes: "sneakers",
};

describe("cartoon options added for the hybrid style", () => {
  it("stance: absent or 1 gives the same rig; 2 puts the ankles twice as far out, the hips unmoved", () => {
    const base = styledAnatomy(cartoonAnatomy(girl), "painted", girl);
    const a = cartoonCharacter(girl, { style: "painted" }) as unknown as Doc;
    const one = cartoonCharacter(girl, { style: "painted", anatomy: { ...base, body: { ...base.body, stance: 1 } } }) as unknown as Doc;
    const two = cartoonCharacter(girl, { style: "painted", anatomy: { ...base, body: { ...base.body, stance: 2 } } }) as unknown as Doc;
    expect(JSON.stringify(one.rig3d)).toBe(JSON.stringify(a.rig3d));
    const ankle = (d: Doc) => d.rig3d.bones.footF!.from[0], hip = (d: Doc) => d.rig3d.bones.legF1!.from[0];
    expect(ankle(two)).toBeCloseTo(ankle(a) * 2, 6);
    expect(hip(two)).toBeCloseTo(hip(a), 6);
  });

  it("ponytail: absent leaves the art as it was; high and side change the tail's drawing", () => {
    const a = cartoonCharacter(girl, { style: "painted" }) as unknown as Doc;
    const same = cartoonCharacter({ ...girl, ponytail: {} }, { style: "painted" }) as unknown as Doc;
    const hi = cartoonCharacter({ ...girl, ponytail: { high: true, side: 0.85 } }, { style: "painted" }) as unknown as Doc;
    expect(JSON.stringify(same.art)).toBe(JSON.stringify(a.art));
    const tails = (d: Doc) => Object.entries(d.art).filter(([k]) => /tail/i.test(k)).map(([, v]) => v).join("");
    expect(tails(a).length).toBeGreaterThan(0);
    expect(tails(hi)).not.toBe(tails(a));
  });
});
