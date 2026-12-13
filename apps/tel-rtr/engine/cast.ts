/**
 * Tel RTR V1.1 — the cast and its drawing style (V1.1: head ×1.18 and eyes ×0.66, down from ×1.32 and ×0.78).
 *
 * The look studied in the reference videos (vertical story-time shorts): big round heads on long thin
 * bodies, tube limbs, simple dot eyes, one dark line, flat colour with a soft shadow, rosy cheeks.
 * This is our own register of that kind of figure, built on the kit's `cartoonCharacter` (same
 * skeleton, twelve views, emotions, ~45 clips): no character, costume or mark of another creator.
 */
import { addTelClips } from "./motion";
import { type AnimalLook, animalCharacter, type CartoonAnatomy, type CartoonLook, type CartoonStyle, cartoonAnatomy, cartoonCharacter, cartoonInfo, checkAnatomy, styledAnatomy } from "@anime-studio/kit";
import type { ToonDoc } from "@anime-studio/core";

/** The Tel RTR drawing style: one warm dark ink, tube limbs, open hands, round dot eyes, blush, a soft cel shadow. */
export const TEL_STYLE: CartoonStyle = {
  ink: "#2b2330", shade: true, line: 3.2, limbs: "tube", hands: "open", eyes: "round", posture: "upright", proportions: "tv", blush: true,
};

/**
 * Proportions of the style, applied on top of the styled anatomy: a bigger head (the face carries the
 * story in close-ups), long thin legs and arms, a slim torso. `checkAnatomy` must stay clean.
 */
export function telAnatomy(look: CartoonLook, style: CartoonStyle = TEL_STYLE, tweak: AnatomyTweak = {}): CartoonAnatomy {
  const a = structuredClone(styledAnatomy(cartoonAnatomy(look), style, look));
  a.body.head *= 1.18;
  a.body.hip *= 1.06;
  a.body.shoulders *= 0.92;
  a.limbs.arm = [a.limbs.arm[0] * 0.82, a.limbs.arm[1] * 0.82];
  a.limbs.leg = [a.limbs.leg[0] * 0.84, a.limbs.leg[1] * 0.84];
  a.face.eye = [a.face.eye[0] * 0.66, a.face.eye[1] * 0.66];
  a.face.eyeX *= 1.08;
  if (tweak.eye) a.face.eye = [a.face.eye[0] * tweak.eye, a.face.eye[1] * tweak.eye];
  if (tweak.shoulders) a.body.shoulders *= tweak.shoulders;
  if (tweak.head) a.body.head *= tweak.head;
  return a;
}

/** Ajustes de proporção por personagem (sobre o estilo): olhos, ombros, cabeça. */
export interface AnatomyTweak {
  eye?: number;
  shoulders?: number;
  head?: number;
}

/** Original characters for the test. Silhouettes differ (hair mass, height, colour family). */
export const LOOKS: Record<string, CartoonLook> = {
  lia: {
    name: "Lia", build: "teen", female: true, tall: 1.0, skin: "#f2c9a5", hair: "bob", hairColor: "#3b2230",
    top: "cardigan", topColor: "#fbf4e6", top2: "#d8574a", bottom: "skirt", bottomColor: "#2f4f7a", shoes: "canvas", shoeColor: "#f4efe6",
    socks: "#f4efe6", accent: "#f6c445",
  },
  davi: {
    name: "Davi", build: "teen", tall: 1.06, skin: "#9a6544", hair: "afro", hairColor: "#1e1716",
    top: "polo", topColor: "#3f9e8e", top2: "#f2efe6", bottom: "pants", bottomColor: "#36394a", shoes: "sneakers", shoeColor: "#f0b43c",
    glasses: true,
  },
};

/**
 * Elenco do episódio "Os espelhos mostram o amanhã" (Universo Tel). Personagens originais:
 * Tel (13 anos, corpo estreito, cabelo preto com mecha azul — a mecha é desenhada em
 * engine/castfix.ts —, camiseta vermelha, calça azul-escura, tênis, olhos redondos grandes),
 * Dona Lia (adulta, coque castanho, blusa lilás, saia escura), o Tel do futuro (mais alto, roupa
 * rasgada — rasgos em engine/castfix.ts) e moradores bem diferentes entre si.
 */
export const ESPELHOS_LOOKS: Record<string, CartoonLook> = {
  tel: {
    name: "Tel", build: "teen", tall: 0.94, skin: "#eab98f", hair: "spiky", hairColor: "#17141c",
    top: "tee", topColor: "#d8423a", top2: "#b2302b", bottom: "pants", bottomColor: "#26315a", shoes: "sneakers", shoeColor: "#f2f2f2", socks: "#f2f2f2",
  },
  mae: {
    name: "Dona Lia", build: "woman", female: true, tall: 1.0, skin: "#e3ad85", hair: "bun", hairColor: "#6a3f26",
    top: "blouse", topColor: "#b79ad9", top2: "#9a7cc0", bottom: "skirt", bottomColor: "#352f45", shoes: "dress", shoeColor: "#4a3a3a", earrings: true, accent: "#e8c86a",
  },
  telF: {
    name: "Tel do futuro", build: "man", tall: 1.06, skin: "#d9a983", hair: "spiky", hairColor: "#141118",
    top: "tee", topColor: "#8a3934", top2: "#6e2a26", bottom: "pants", bottomColor: "#262a3c", shoes: "sneakers", shoeColor: "#9a958c", socks: "#9a958c", stubble: true,
  },
  bento: {
    name: "Seu Bento", build: "elder", tall: 0.96, skin: "#c98f6a", hair: "receding", hairColor: "#d9d4cc", moustache: true, wrinkles: true,
    top: "shirt", topColor: "#7fb3d5", bottom: "pants", bottomColor: "#6b5a48", shoes: "dress", shoeColor: "#3a2a22", suspenders: "#8a3a2a", glasses: true,
  },
  cida: {
    name: "Dona Cida", build: "woman", female: true, heavy: 0.55, tall: 0.95, skin: "#8d5a3c", hair: "rollers", hairColor: "#2a1c18", accent: "#f08aa8",
    top: "dress", topColor: "#f2a93b", top2: "#e07a2a", pattern: "polka", stripe: "#fff1c8", bottom: "longSkirt", bottomColor: "#f2a93b", shoes: "sandals", shoeColor: "#c25a3a",
  },
  rui: {
    name: "Rui", build: "man", tall: 1.1, skin: "#f0c9a6", hair: "slick", hairColor: "#a0522d", hat: "cap", hatColor: "#2f8f6a",
    top: "jacket", topColor: "#f2d64a", top2: "#2f5a8f", bottom: "pants", bottomColor: "#3a3a3a", shoes: "sneakers", shoeColor: "#e04a3a",
  },
  bia: {
    name: "Bia", build: "woman", female: true, tall: 1.03, skin: "#f4d2b8", hair: "ponytail", hairColor: "#e0b050", accent: "#d84a7a",
    top: "stripes", topColor: "#fff4e6", top2: "#3aa0a0", bottom: "shorts", bottomColor: "#2e5a8a", shoes: "canvas", shoeColor: "#fff", socks: "#fff", freckles: true,
  },
  nina: {
    name: "Nina", build: "child", female: true, skin: "#b87a52", hair: "puffs", hairColor: "#24160f", accent: "#f4d03f",
    top: "overalls", topColor: "#f6e7a8", top2: "#d8574a", bottom: "shorts", bottomColor: "#d8574a", shoes: "sneakers", shoeColor: "#6ac0e0",
  },
  otavio: {
    name: "Seu Otávio", build: "big", heavy: 0.4, tall: 1.02, skin: "#e6b48e", hair: "bald", hairColor: "#5a4a40", goatee: true,
    top: "blazer", topColor: "#f2efe6", top2: "#5a4a7a", tie: "#d8a23a", bottom: "pants", bottomColor: "#3a3450", shoes: "dress", shoeColor: "#2a2020",
  },
};

/** Proporções próprias do elenco dos espelhos (o Tel tem olhos maiores e corpo mais estreito). */
export const ESPELHOS_TWEAKS: Record<string, AnatomyTweak> = {
  tel: { eye: 1.28, shoulders: 0.88 },
  telF: { eye: 1.12, shoulders: 0.96 },
  telC: { eye: 1.28, shoulders: 0.88 },
  mae: { eye: 1.12 },
};

/**
 * Episódio "O gato com manteiga": o Tel de cientista (jaleco branco por cima da camiseta vermelha,
 * óculos; a mecha azul continua — engine/castfix.ts) e o fiscal da luz (camisa azul, boné).
 */
export const GATO_LOOKS: Record<string, CartoonLook> = {
  telC: {
    ...ESPELHOS_LOOKS.tel, name: "Tel cientista", top: "blazer", topColor: "#f7f7f2", top2: "#d8423a", glasses: true,
  },
  fiscal: {
    name: "Fiscal da luz", build: "man", heavy: 0.3, tall: 1.04, skin: "#c08a64", hair: "buzz", hairColor: "#2a2220", moustache: true, hat: "cap", hatColor: "#2f5aa8",
    top: "polo", topColor: "#4f86d0", top2: "#f2d64a", bottom: "pants", bottomColor: "#2a3450", shoes: "dress", shoeColor: "#2a2020",
  },
};

/** Os gatos do episódio (animais do kit): o gato do Tel, três da vizinhança e o gato de rua. */
export const GATO_ANIMALS: Record<string, AnimalLook> = {
  gato: { name: "Bolinho", species: "cat", color: "#e8954a", color2: "#fbe6c8", markings: ["belly", "muzzle", "socks", "stripes"], eyes: 1.15 },
  gatoP: { name: "Pretinha", species: "cat", color: "#2e2a30", color2: "#f4f1ea", markings: ["belly", "muzzle", "socks"], eyes: 1.15 },
  gatoC: { name: "Nuvem", species: "cat", color: "#9aa0ac", color2: "#eef0f2", markings: ["belly", "stripes"], eyes: 1.1 },
  gatoB: { name: "Mel", species: "cat", color: "#f4efe4", color2: "#d98c3a", markings: ["stripes"], eyes: 1.1 },
  gatoR: { name: "Gato de rua", species: "cat", color: "#6a6258", color2: "#3c3630", markings: ["stripes"], eyes: 1.0, build: "slim" },
};

/** "Nessa cidade, todo mundo dança": o Caramelo, o cachorro que também dança. */
GATO_ANIMALS.cao = { name: "Caramelo", species: "dog", color: "#d89a4a", color2: "#fbe6c8", markings: ["belly", "muzzle", "socks"], eyes: 1.15 };

/** "O gato que voltava o tempo": o Bolinho com a coleira azul de sete estrelinhas douradas. */
GATO_ANIMALS.bolinho = { ...GATO_ANIMALS.gato, collar: "#2f56c8" };
/** Cor de cada estrelinha acesa (k = 1..7): cores únicas, para o pós-processamento apagar uma a uma. */
export const ESTRELA_COR = (k: number) => `#ffd84${k}`;
/** Halo de cada estrelinha acesa (some quando ela apaga). */
export const BRILHO_COR = (k: number) => `#fff4c${k}`;
/** Engrossa a coleira e põe as 7 estrelinhas ao longo dela (no desenho do próprio gato, presas ao pescoço). */
function coleiraDeEstrelas(doc: ToonDoc): ToonDoc {
  const d = doc as unknown as { art: Record<string, string> };
  const nums = (d.art.collar.match(/M([-\d.]+) ([-\d.]+) L([-\d.]+) ([-\d.]+) L([-\d.]+) ([-\d.]+) L([-\d.]+) ([-\d.]+)/) ?? []).slice(1).map(Number);
  if (nums.length < 8) return doc;
  const [ax, ay, bx, by, cx, cy, dx, dy] = nums;
  const p0 = [(ax + dx) / 2, (ay + dy) / 2], p1 = [(bx + cx) / 2, (by + cy) / 2];
  const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), u = [(p1[0] - p0[0]) / len, (p1[1] - p0[1]) / len], n = [-u[1], u[0]];
  const ext = 12, half = 9;
  const A = [p0[0] - u[0] * ext, p0[1] - u[1] * ext], B = [p1[0] + u[0] * ext, p1[1] + u[1] * ext];
  const P = (q: number[], k: number) => `${(q[0] + n[0] * k).toFixed(2)} ${(q[1] + n[1] * k).toFixed(2)}`;
  const band = `<path d="M${P(A, -half)} L${P(B, -half)} L${P(B, half)} L${P(A, half)} Z" fill="palette(collar)" stroke="palette(ink)" stroke-width="2.4" stroke-linejoin="round"/>`;
  const star = (x: number, y: number, r: number) => Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    return `${i ? "L" : "M"}${(x + rr * Math.cos(a)).toFixed(2)} ${(y + rr * Math.sin(a)).toFixed(2)}`;
  }).join(" ") + " Z";
  const L = len + 2 * ext;
  const stars = Array.from({ length: 7 }, (_, i) => {
    const s = (i + 0.5) / 7 * L;
    const x = A[0] + u[0] * s, y = A[1] + u[1] * s;
    return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="8.5" fill="${BRILHO_COR(i + 1)}" opacity="0.45"/><path d="${star(x, y, 5.6)}" fill="${ESTRELA_COR(i + 1)}" stroke="#6a4a08" stroke-width="0.9"/>`;
  }).join("");
  d.art.collar = band + stars;
  return doc;
}

/**
 * "A máquina à prova de ladrão": o ladrão (personagem original) — magro e comprido, camisa listrada
 * preta e branca, boina preta, calça preta; a máscara preta nos olhos é desenhada em engine/castfix.ts.
 */
export const MAQUINA_LOOKS: Record<string, CartoonLook> = {
  ladrao: {
    name: "O ladrão", build: "man", tall: 1.08, skin: "#e7b48c", hair: "buzz", hairColor: "#2a2024", hat: "flatCap", hatColor: "#24212a",
    top: "stripes", topColor: "#f4f1ea", top2: "#24212a", bottom: "pants", bottomColor: "#2c2a36", shoes: "sneakers", shoeColor: "#d84a3a", socks: "#f4f1ea", stubble: true,
  },
};

/**
 * "Nessa cidade, todo mundo dança": a Vó do Teo (personagem original) — baixinha, cabelo branco em coque,
 * óculos, cardigã verde-água por cima de vestido de bolinhas lilás, sapatilha; e o noivo e o dentista das piadas.
 */
export const DANCA_LOOKS: Record<string, CartoonLook> = {
  vo: {
    name: "Vó do Teo", build: "elder", female: true, tall: 0.9, skin: "#e3b08a", hair: "bun", hairColor: "#eeeae4", wrinkles: true, glasses: true, earrings: true, accent: "#e86a8a",
    top: "cardigan", topColor: "#6ac0b0", top2: "#b79ad9", bottom: "longSkirt", bottomColor: "#9a7cc0", shoes: "dress", shoeColor: "#6a4a5a",
  },
  noivo: {
    name: "O noivo", build: "man", tall: 1.04, skin: "#c98f6a", hair: "slick", hairColor: "#1e1716",
    top: "blazer", topColor: "#24212a", top2: "#f4f1ea", tie: "#d8342f", bottom: "pants", bottomColor: "#24212a", shoes: "dress", shoeColor: "#111",
  },
  dentista: {
    name: "A dentista", build: "woman", female: true, tall: 1.02, skin: "#f0c9a6", hair: "ponytail", hairColor: "#6a3f26", glasses: true,
    top: "blazer", topColor: "#f7f7f2", top2: "#6ac0e0", bottom: "pants", bottomColor: "#6ac0e0", shoes: "sneakers", shoeColor: "#f7f7f2",
  },
};

/** Todos os visuais conhecidos (o teste "O Bilhete" e os episódios). */
export const ALL_LOOKS: Record<string, CartoonLook> = { ...LOOKS, ...ESPELHOS_LOOKS, ...GATO_LOOKS, ...MAQUINA_LOOKS, ...DANCA_LOOKS };

/** Gatos e cartuns de um elenco misto. */
export function buildMixedCast(ids: string[]): Record<string, ToonDoc> {
  const out = buildCast({}, ids.filter((id) => !GATO_ANIMALS[id]));
  for (const id of ids) if (GATO_ANIMALS[id]) out[id] = animalCharacter(GATO_ANIMALS[id]) as unknown as ToonDoc;
  if (out.bolinho) out.bolinho = coleiraDeEstrelas(out.bolinho);
  return out;
}

export function buildCast(styleOverride: Partial<CartoonStyle> = {}, ids: string[] = Object.keys(LOOKS)): Record<string, ToonDoc> {
  const style = { ...TEL_STYLE, ...styleOverride };
  const out: Record<string, ToonDoc> = {};
  for (const id of ids) {
    const look = ALL_LOOKS[id];
    const anatomy = telAnatomy(look, style, ESPELHOS_TWEAKS[id] ?? {});
    const issues = checkAnatomy(anatomy).filter((i) => i.severity === "error");
    if (issues.length) throw new Error(`${id}: ${issues.map((i) => i.message).join("; ")}`);
    out[id] = addTelClips(cartoonCharacter(look, { style, anatomy }) as ToonDoc);
  }
  return out;
}

/** Measured height (character units at scale 1) of each cast member, for shot sizing. */
export function castHeights(docs: Record<string, ToonDoc>): Record<string, number> {
  return Object.fromEntries(Object.keys(docs).map((id) => [id, cartoonInfo(docs[id] as never, ALL_LOOKS[id], { style: TEL_STYLE }).height]));
}
