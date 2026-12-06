/**
 * The cast of "O herói que congelou o mundo": one look per character, all drawn in the same anime
 * register ("tv": clean cel look, dark ink lines, flat fills), so the episode reads as one illustrated world. Import `cast()` in any episode.
 */
import type { ToonDoc } from "@anime-studio/core";
import { type CartoonLook, type CartoonOptions, cartoonCharacter } from "@anime-studio/kit";

/** The drawing style of every character of the series. */
export const STYLE: CartoonOptions = { style: "anime", anime: "tv" };

export const LOOKS: Record<string, CartoonLook> = {
  // ~22, dark spiky hair, narrow face, violet eyes; graphite jacket with a violet shirt and trims.
  artur: {
    name: "Artur", build: "man", tall: 1.02, skin: "#e8c3a2", hair: "animeSpiky", hairColor: "#1d1c27", eyeColor: "#7d5bd0", jaw: "pointy",
    top: "jacket", topColor: "#6a3fa6", top2: "#3b3e47", bottom: "pants", bottomColor: "#1e2130", shoes: "dress", shoeColor: "#26211f",
  },
  // Same age, short brown hair, rounder face, a bit heavier; dark orange jacket.
  beto: {
    name: "Beto", build: "man", heavy: 0.18, skin: "#c68b62", hair: "animeShort", hairColor: "#6a4126", eyeColor: "#5a3a22", jaw: "round", nose: "round",
    top: "jacket", topColor: "#efe5d3", top2: "#b9531f", bottom: "pants", bottomColor: "#4a5361", shoes: "sneakers", shoeColor: "#e9e4da",
  },
  // Their mother: hair tied back, olive green clothes.
  mae: {
    name: "Mãe", build: "woman", female: true, skin: "#e2b28c", hair: "animePonytail", hairColor: "#3a2a22", eyeColor: "#5d4a3a", nose: "round",
    top: "cardigan", topColor: "#d9d0b8", top2: "#6b7536", bottom: "longSkirt", bottomColor: "#4c5232", shoes: "dress", shoeColor: "#3b2a24", earrings: true,
  },
  // 11, brown hair, yellow sweatshirt, blue trousers.
  davi: {
    name: "Davi", build: "kid", skin: "#e8c3a2", hair: "animeShort", hairColor: "#6b4527", eyeColor: "#7a5634",
    top: "jacket", topColor: "#f0c233", top2: "#f0c233", bottom: "pants", bottomColor: "#2f5ea8", shoes: "sneakers", shoeColor: "#e2584a", socks: "#ffffff",
  },
};

/** Extras: passers-by, passengers, rescued people. Distinct builds and colours, never a lead's look. */
export const EXTRAS: Record<string, CartoonLook> = {
  pedestre: {
    name: "Pedestre", build: "man", skin: "#b9805c", hair: "animeShort", hairColor: "#222", top: "shirt", topColor: "#8fa3b8", top2: "#e8eef4", bottom: "pants", bottomColor: "#3a3f4a", shoes: "dress",
  },
  mulher: {
    name: "Mulher", build: "woman", female: true, skin: "#f0cfb4", hair: "animeLong", hairColor: "#8a3a2a", top: "blazer", topColor: "#f2ece0", top2: "#2f6f78", bottom: "skirt", bottomColor: "#2a3a44", shoes: "heels", shoeColor: "#7a2a2a",
  },
  senhora: {
    name: "Senhora", build: "elder", female: true, skin: "#e9c1a0", hair: "bun", hairColor: "#cfcbd6", top: "blouse", topColor: "#b56a7a", bottom: "longSkirt", bottomColor: "#4a3a52", shoes: "dress", glasses: true,
  },
  rapaz: {
    name: "Rapaz", build: "teen", skin: "#8a5a3c", hair: "animeSpiky", hairColor: "#1a1a1a", top: "tee", topColor: "#3f8f6a", bottom: "pants", bottomColor: "#2c2c36", shoes: "sneakers",
  },
};

export const cast = (): Record<string, ToonDoc> =>
  Object.fromEntries(Object.entries({ ...LOOKS, ...EXTRAS }).map(([id, look]) => [id, cartoonCharacter(look, STYLE)]));
