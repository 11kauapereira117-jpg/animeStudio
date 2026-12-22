import { describe, expect, it } from "vitest";
import { validateToon } from "@anime-studio/core";
import { type CartoonLook, cartoonCharacter, limbFurDefs } from "../src";
void limbFurDefs;

// "sprout": early baldness, a bald ring plus a few thin hairs on top — far less hair than "tuft".
const base: CartoonLook = { name: "k", build: "teen", skin: "#e8b28a", hair: "tuft", hairColor: "#5a3418", top: "tee", topColor: "#ff8a2a", bottom: "bermuda", bottomColor: "#3c5a86" };
describe("sprout hair", () => {
  it("builds a valid character that differs from both bald and tuft", () => {
    const j = (h: any) => JSON.stringify(cartoonCharacter({ ...base, hair: h }));
    expect(validateToon(cartoonCharacter({ ...base, hair: "sprout" }) as any).ok).toBe(true);
    expect(j("sprout")).not.toBe(j("bald"));
    expect(j("sprout")).not.toBe(j("tuft"));
    expect(j("sprout").length).toBeLessThan(j("tuft").length * 1.2);
  }, 60000);
  it("limbFur paints bare arms and legs with the fur pattern, not the face", () => {
    const d = cartoonCharacter({ ...base, top: "tank", bottom: "shorts", limbFur: true }) as any;
    expect(d.palette.skinFur).toBe("url(#limbFur)");
    expect(d.palette.skin).toMatch(/^#/);
    expect(JSON.stringify(d)).toContain("palette(skinFur)");
  }, 60000);
  it("floorLocks builds a valid character", () => {
    expect(validateToon(cartoonCharacter({ ...base, hair: "floorLocks" }) as any).ok).toBe(true);
  }, 60000);
});
