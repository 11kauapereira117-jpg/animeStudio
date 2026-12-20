/**
 * Universo TEL — the cast. One look per character, shared by the three visual proposals: a proposal
 * changes construction (anatomy, line, shading, eyes, limbs) and may add clothing detail through
 * `detail`, but the identity below never changes between proposals.
 */
import type { AnimalLook, CartoonLook } from "@anime-studio/kit";

export type MainCastId = "tel" | "nina" | "otavio";
/** Episode 1 cast ("Cada espirro te faz voltar pro ex"): original characters in style D. */
export type GuestCastId = "julia" | "bia" | "mae" | "pai" | "sogra" | "garcom" | "noiva" | "noivo" | "exNoiva" | "senhora" | "senhor" | "carente" | "prefeito" | "padre" | "fotografo" | "maeNoiva" | "roberto" | "marido" | "esposa" | "fiscal" | "multado" | "professora" | "colegaA" | "colegaB" | "colegaC" | "colegaD" | "empresario" | "maeEmp" | "namorado" | "namorada" | "maeNamorado" | "menino" | "maeMenino" | "avo" | "liaKid" | "maeBanho" | "douglas" | "padeiro" | "lanterninha" | "lucas" | "julia5" | "mae5" | "maeVamp" | "padeiro5" | "professora5" | "rei" | "antonio";
export type CastId = MainCastId | GuestCastId;

export interface CastMember {
  id: CastId;
  /** The base look (identity: build, hair, palette, signature). */
  look: CartoonLook;
  /** Extra clothing detail used by the richer proposals (B and C). */
  detail: Partial<CartoonLook>;
  /** The blue lock in Tel's hair (any member may have one). */
  streak?: { color: string; dark: string };
  /** What the character holds in the "interaction" pose. */
  prop: "phone" | "book" | "mug";
  /** One line for the docs: who they are and what makes them read at a glance. */
  role?: string;
}

export const CAST = {
  // TEL — curious, funny teenager. Signature: dark tufted hair with ONE blue lock, mustard jacket.
  tel: {
    id: "tel",
    look: {
      name: "Tel", build: "teen", skin: "#e8b28a",
      hair: "tuft", hairColor: "#23212f",
      top: "jacket", topColor: "#f4f1ea", top2: "#e7a83a",
      bottom: "pants", bottomColor: "#2e3a56",
      shoes: "sneakers", shoeColor: "#d9493c", socks: "#f4f1ea",
      limbs: "normal",
    },
    detail: { watch: "#2e3a56" },
    streak: { color: "#3d8fe0", dark: "#2a66a8" },
    prop: "phone",
  },
  // NINA — warm, emotional, sharp. Signature: brown ponytail, teal striped tee, coral accents.
  nina: {
    id: "nina",
    look: {
      name: "Nina", build: "teen", female: true, skin: "#c98a62",
      hair: "ponytail", hairColor: "#6e3f24", accent: "#e8665a", ponytail: { high: true, side: 0.85 },
      top: "tee", topColor: "#3fa89b",
      bottom: "pants", bottomColor: "#3c5a86",
      shoes: "canvas", shoeColor: "#f1e7d4",
      earrings: true, limbs: "normal",
    },
    detail: { pattern: "stripes", stripe: "#f4f1ea", stripeWidth: 0.1, necklace: { kind: "chain", color: "#e8c25a" } },
    prop: "book",
  },
  // SEU OTÁVIO — the grown-up (neighbour / teacher / shop owner). Taller, heavier, receding grey
  // hair, moustache and glasses, wine cardigan over a pale shirt: a silhouette of his own.
  otavio: {
    id: "otavio",
    look: {
      name: "Otávio", build: "man", tall: 1.04, heavy: 0.35, skin: "#d6a07a",
      hair: "receding", hairColor: "#8b8780", moustache: true, glasses: true, jaw: "square", nose: "round",
      top: "cardigan", topColor: "#dfe7ee", top2: "#7b3b4c",
      bottom: "pants", bottomColor: "#5a4a3c",
      shoes: "dress", shoeColor: "#3b2a22",
      limbs: "normal",
    },
    detail: { tie: "#2f4c6e", wrinkles: true },
    prop: "mug",
  },
} as Record<CastId, CastMember>;

export const CAST_IDS: MainCastId[] = ["tel", "nina", "otavio"];

// ---------------------------------------------------------------- episode 1 cast
// Júlia and Bia must read apart at thumbnail size: Júlia is long straight near-black hair, red and
// black, a pencil skirt and heels (a tall, sharp vertical silhouette); Bia is a round afro puff,
// a sunny yellow dress with white dots and white sneakers (a round, soft silhouette).
const GUESTS: Record<GuestCastId, CastMember> = {
  julia: {
    id: "julia", role: "Tel's ex: expressive, dramatic, determined — red and black, long straight hair",
    look: {
      name: "Júlia", build: "teen", female: true, tall: 1.03, skin: "#f0c3a0",
      hair: "long", hairColor: "#24161c", accent: "#c8324a",
      top: "blazer", topColor: "#1f1b26", top2: "#c8324a",
      bottom: "skirt", bottomColor: "#1f1b26",
      shoes: "heels", shoeColor: "#c8324a",
      earrings: true, lipstick: "#b8243c", jaw: "pointy", limbs: "normal",
    },
    detail: { necklace: { kind: "chain", color: "#e8c25a" } },
    prop: "phone",
  },
  bia: {
    id: "bia", role: "Tel's new crush: sweet, funny, charismatic — round afro puff, yellow dotted dress",
    look: {
      name: "Bia", build: "teen", female: true, skin: "#8d5a3b",
      hair: "afro", hairColor: "#2e1c14", accent: "#f08fb0",
      top: "dress", topColor: "#f6c94c", top2: "#f6c94c",
      bottom: "skirt", bottomColor: "#f6c94c",
      shoes: "canvas", shoeColor: "#ffffff", socks: "#ffffff",
      freckles: true, earrings: true, jaw: "round", nose: "button", limbs: "normal",
    },
    detail: { pattern: "polka", stripe: "#fff6dc" },
    prop: "mug",
  },
  mae: {
    id: "mae", role: "Tel's mother — bun, lilac blouse, apron (she sweeps the house)",
    look: {
      name: "Mãe", build: "woman", female: true, heavy: 0.25, skin: "#e8b28a",
      hair: "bun", hairColor: "#3a2a24", top: "blouse", topColor: "#b9a2d6",
      bottom: "longSkirt", bottomColor: "#5d6f8f", shoes: "sandals", shoeColor: "#8a5a3c",
      apron: "#f4f1ea", earrings: true, limbs: "normal",
    },
    detail: {},
    prop: "mug",
  },
  pai: {
    id: "pai", role: "Tel's father — bald, moustache, green polo, big grin",
    look: {
      name: "Pai", build: "man", heavy: 0.45, skin: "#e2a982",
      hair: "receding", hairColor: "#4a3a30", moustache: true, nose: "round", jaw: "chubby",
      top: "polo", topColor: "#4f9a6a", bottom: "bermuda", bottomColor: "#c9b48a",
      shoes: "flipflops", shoeColor: "#2e3a56", limbs: "normal",
    },
    detail: { watch: "#c9a24a" },
    prop: "mug",
  },
  sogra: {
    id: "sogra", role: "Júlia's mother (the ex-mother-in-law) — rollers, red hair, polka blouse, apron, over-joyed",
    look: {
      name: "Sogra", build: "woman", female: true, heavy: 0.6, skin: "#f0c3a0",
      hair: "rollers", hairColor: "#b0442e", accent: "#f08fb0",
      top: "blouse", topColor: "#e8665a", top2: "#f4f1ea", bottom: "longSkirt", bottomColor: "#6b3a52",
      shoes: "sandals", shoeColor: "#c8324a", apron: "#f6e7b0", lipstick: "#c8324a", earrings: true,
      glasses: true, limbs: "normal",
    },
    detail: { pattern: "polka", stripe: "#f4f1ea", necklace: { kind: "pearls" } },
    prop: "mug",
  },
  garcom: {
    id: "garcom", role: "The waiter — slick hair, thin moustache, white shirt, bow-tie red, long black apron",
    look: {
      name: "Garçom", build: "man", tall: 1.06, skin: "#c98a62",
      hair: "slick", hairColor: "#1d1a22", moustache: true, nose: "long", jaw: "square",
      top: "shirt", topColor: "#f7f5ef", bottom: "pants", bottomColor: "#1f1b26",
      shoes: "dress", shoeColor: "#1f1b26", apron: "#1f1b26", tie: "#c8324a", limbs: "normal",
    },
    detail: {},
    prop: "mug",
  },
  noiva: {
    id: "noiva", role: "The bride — white dress and veil, bun",
    look: {
      name: "Noiva", build: "woman", female: true, skin: "#d9a27c",
      hair: "bun", hairColor: "#5a3420", top: "dress", topColor: "#fbfaf6", top2: "#fbfaf6",
      bottom: "longSkirt", bottomColor: "#fbfaf6", shoes: "heels", shoeColor: "#fbfaf6",
      veil: "#ffffff", earrings: true, lipstick: "#c8546a", limbs: "normal",
    },
    detail: { necklace: { kind: "pearls" } },
    prop: "book",
  },
  noivo: {
    id: "noivo", role: "The groom — black suit, tie, boutonniere, side parting",
    look: {
      name: "Noivo", build: "man", skin: "#e2a982",
      hair: "sidePart", hairColor: "#3b2a22", top: "blazer", topColor: "#f7f5ef", top2: "#23202c",
      bottom: "pants", bottomColor: "#23202c", shoes: "dress", shoeColor: "#141218",
      tie: "#2f4c6e", boutonniere: "#e8665a", limbs: "normal",
    },
    detail: {},
    prop: "book",
  },
  exNoiva: {
    id: "exNoiva", role: "The bride's ex — mullet, stubble, tank top, bermuda, flip-flops (caught mid-lunch)",
    look: {
      name: "ExNoiva", build: "man", heavy: 0.2, skin: "#d6a07a",
      hair: "mullet", hairColor: "#6e4a2a", stubble: true, nose: "wide",
      top: "tank", topColor: "#f4f1ea", bottom: "bermuda", bottomColor: "#3d8fe0",
      shoes: "flipflops", shoeColor: "#e7a83a", limbs: "normal",
    },
    detail: {},
    prop: "mug",
  },
  senhora: {
    id: "senhora", role: "Old lady (the 1970 girlfriend) — white bun, glasses, lilac cardigan",
    look: {
      name: "Senhora", build: "elder", female: true, skin: "#e8b8a0",
      hair: "bun", hairColor: "#e6e2dc", glasses: true, wrinkles: true,
      top: "cardigan", topColor: "#f4f1ea", top2: "#a888c8", bottom: "longSkirt", bottomColor: "#6b5a7a",
      shoes: "dress", shoeColor: "#3b2a22", limbs: "normal",
    },
    detail: { necklace: { kind: "pearls" } },
    prop: "mug",
  },
  padre: {
    id: "padre", role: "The priest at the wedding — bald with a grey fringe, round glasses, black cassock and white collar",
    look: {
      name: "Padre", build: "man", skin: "#f0c3a0", hair: "receding", hairColor: "#9aa3b5", glasses: true, heavy: 0.35,
      top: "dress", topColor: "#23202c", bottom: "longSkirt", bottomColor: "#23202c",
      shoes: "dress", shoeColor: "#1a1820", limbs: "normal",
    },
    detail: {},
    prop: "book",
  },
  fotografo: {
    id: "fotografo", role: "The wedding photographer — cap backwards, vest with pockets, keeps shooting whatever happens",
    look: {
      name: "Fotógrafo", build: "man", skin: "#c68a5e", hair: "buzz", hairColor: "#2a1c14", hat: "capBack", hatColor: "#3d8fe0",
      top: "tee", topColor: "#86b6a1", bottom: "pants", bottomColor: "#4a5568", stubble: true,
      shoes: "sneakers", shoeColor: "#f4f1ea", limbs: "normal",
    },
    detail: {},
    prop: "phone",
  },
  maeNoiva: {
    id: "maeNoiva", role: "The bride's mother — big lilac hat, pearls, a hanky ready to cry (she faints)",
    look: {
      name: "Mãe da noiva", build: "woman", female: true, skin: "#e8b8a0", heavy: 0.35,
      hair: "perm", hairColor: "#8a5a3c", hat: "bowler", hatColor: "#c9a8e0", lipstick: "#b8243c", earrings: true,
      top: "dress", topColor: "#b48ad0", bottom: "longSkirt", bottomColor: "#9a74b8",
      shoes: "heels", shoeColor: "#6b4a8a", limbs: "normal",
    },
    detail: { necklace: { kind: "pearls" } },
    prop: "mug",
  },
  prefeito: {
    id: "prefeito", role: "The mayor (EP01 TV news) — grey side parting, big moustache, navy suit, green-yellow sash",
    look: {
      name: "Prefeito", build: "man", heavy: 0.55, skin: "#e2a982",
      hair: "sidePart", hairColor: "#9aa3b5", moustache: true, nose: "wide", jaw: "square",
      top: "blazer", topColor: "#f7f5ef", top2: "#2f3f6e", bottom: "pants", bottomColor: "#2f3f6e",
      shoes: "dress", shoeColor: "#141218", tie: "#3fa36a", limbs: "normal",
    },
    detail: {},
    prop: "book",
  },
  senhor: {
    id: "senhor", role: "Old man, 80 — flat cap, braces, tie",
    look: {
      name: "Senhor", build: "elder", skin: "#d6a07a",
      hair: "bald", hairColor: "#e6e2dc", moustache: true, wrinkles: true, hat: "flatCap", hatColor: "#6b5a4a",
      top: "shirt", topColor: "#dfe7ee", bottom: "pants", bottomColor: "#5a4a3c",
      shoes: "dress", shoeColor: "#3b2a22", suspenders: "#7b3b4c", limbs: "normal",
    },
    detail: {},
    prop: "mug",
  },
  carente: {
    id: "carente", role: "A needy ex on the phone at night — pyjama-pink tee, messy bob",
    look: {
      name: "Carente", build: "teen", female: true, skin: "#c98a62",
      hair: "bob", hairColor: "#7a3a5a", top: "tee", topColor: "#f2a6c0", bottom: "shorts", bottomColor: "#b9a2d6",
      shoes: "flipflops", shoeColor: "#f08fb0", limbs: "normal",
    },
    detail: {},
    prop: "phone",
  },
  // ---- EP02 ("ex out loud"): new guests, silhouettes kept far from the main cast
  roberto: {
    id: "roberto", role: "Mom's new boyfriend — tall and thin, combed grey hair, goatee, wine dress shirt (nothing like Jorge)",
    look: {
      name: "Roberto", build: "man", tall: 1.08, skin: "#d9a27c", limbs: "normal",
      hair: "sidePart", hairColor: "#b9bcc4", goatee: true, nose: "long", jaw: "square",
      top: "shirt", topColor: "#8e2f3e", bottom: "pants", bottomColor: "#3b3f4e",
      shoes: "dress", shoeColor: "#2a1c14",
    },
    detail: { watch: "#c9c9c9" },
    prop: "mug",
  },
  marido: {
    id: "marido", role: "The husband at the anniversary dinner — curly perm, stubble, checked shirt",
    look: {
      name: "Marido", build: "man", heavy: 0.3, skin: "#c98a62", limbs: "normal",
      hair: "perm", hairColor: "#2a1c14", stubble: true, nose: "round",
      top: "shirt", topColor: "#7aa7d8", bottom: "pants", bottomColor: "#2e3a56",
      shoes: "dress", shoeColor: "#2a1c14",
    },
    detail: { pattern: "checks", stripe: "#4a6fa8" },
    prop: "mug",
  },
  esposa: {
    id: "esposa", role: "His wife — sleek bob, emerald dress, gold earrings (one eyebrow rises slowly)",
    look: {
      name: "Esposa", build: "woman", female: true, skin: "#f0c3a0", limbs: "normal",
      hair: "bob", hairColor: "#5a3420", top: "dress", topColor: "#2f8f6a", top2: "#2f8f6a",
      bottom: "skirt", bottomColor: "#2f8f6a", shoes: "heels", shoeColor: "#1f1b26",
      earrings: true, lipstick: "#b8243c", jaw: "pointy",
    },
    detail: { necklace: { kind: "chain", color: "#e8c25a" } },
    prop: "mug",
  },
  fiscal: {
    id: "fiscal", role: "The city inspector — flat cap, glasses, moustache, navy uniform jacket, stern (writes the fines)",
    look: {
      name: "Fiscal", build: "man", heavy: 0.15, skin: "#e8b28a", limbs: "normal",
      hair: "buzz", hairColor: "#3a2a24", hat: "flatCap", hatColor: "#23324e", glasses: true, moustache: true,
      top: "jacket", topColor: "#2e3f66", top2: "#f2c94c", bottom: "pants", bottomColor: "#23324e",
      shoes: "dress", shoeColor: "#141218",
    },
    detail: {},
    prop: "mug",
  },
  multado: {
    id: "multado", role: "The fined man (Patrícia's ex) — spiky hair, orange tee, shorts, outraged",
    look: {
      name: "Multado", build: "man", skin: "#8d5a3b", limbs: "normal",
      hair: "spiky", hairColor: "#1d1a22", nose: "wide",
      top: "tee", topColor: "#e7883a", bottom: "shorts", bottomColor: "#6b7a4a",
      shoes: "sneakers", shoeColor: "#f4f1ea",
    },
    detail: {},
    prop: "phone",
  },
  // ---- EP03 ("every lie brings your mom"): each guest a silhouette of their own
  professora: {
    id: "professora", role: "The teacher — tall, auburn ponytail, cat-eye glasses, teal blazer, long grey skirt (disappointed)",
    look: { name: "Professora", build: "woman", female: true, tall: 1.05, skin: "#f0c3a0", limbs: "normal",
      hair: "ponytail", hairColor: "#9a4a2a", glasses: true, earrings: true, jaw: "pointy",
      top: "blazer", topColor: "#f4f1ea", top2: "#2f8f8a", bottom: "longSkirt", bottomColor: "#6b7280",
      shoes: "heels", shoeColor: "#2a1c14", lipstick: "#b8546a" },
    detail: { necklace: { kind: "pearls" } }, prop: "book",
  },
  colegaA: { id: "colegaA", role: "Classmate — small boy, afro, red tee", look: { name: "ColegaA", build: "kid", skin: "#8d5a3b", limbs: "normal",
    hair: "afro", hairColor: "#1d1a22", top: "tee", topColor: "#e8665a", bottom: "pants", bottomColor: "#3c5a86", shoes: "sneakers", shoeColor: "#f4f1ea" }, detail: {}, prop: "book" },
  colegaB: { id: "colegaB", role: "Classmate — girl, two puffs, pink striped top", look: { name: "ColegaB", build: "kid", female: true, skin: "#e8b28a", limbs: "normal",
    hair: "puffs", hairColor: "#5a3420", top: "stripes", topColor: "#f08fb0", top2: "#fff6dc", bottom: "skirt", bottomColor: "#6b4a8a", shoes: "canvas", shoeColor: "#ffffff" }, detail: {}, prop: "book" },
  colegaC: { id: "colegaC", role: "Classmate — boy, bowl cut, round glasses, green jersey (drops his pencil)", look: { name: "ColegaC", build: "kid", skin: "#f0c3a0", limbs: "normal",
    hair: "bowl", hairColor: "#c9a26a", glasses: true, top: "jersey", topColor: "#3fa36a", top2: "#f4f1ea", bottom: "shorts", bottomColor: "#4a5568", shoes: "sneakers", shoeColor: "#e8665a" }, detail: {}, prop: "book" },
  colegaD: { id: "colegaD", role: "Classmate — girl, long braids, purple hoodie-like jacket", look: { name: "ColegaD", build: "kid", female: true, skin: "#6b4430", limbs: "normal",
    hair: "braids", hairColor: "#1d1a22", top: "jacket", topColor: "#8a5ac8", top2: "#f2c94c", bottom: "pants", bottomColor: "#2e3a56", shoes: "canvas", shoeColor: "#f2c94c", earrings: true }, detail: {}, prop: "book" },
  empresario: {
    id: "empresario", role: "The businessman, ~45 — slick black hair with grey temples, navy suit, gold tie, smug",
    look: { name: "Empresário", build: "man", tall: 1.04, heavy: 0.25, skin: "#e2a982", limbs: "normal",
      hair: "slick", hairColor: "#2a2630", jaw: "square", nose: "long",
      top: "blazer", topColor: "#f7f5ef", top2: "#1f2f54", bottom: "pants", bottomColor: "#1f2f54", shoes: "dress", shoeColor: "#141218", tie: "#e8b83a" },
    detail: { watch: "#e8c25a" }, prop: "phone",
  },
  maeEmp: {
    id: "maeEmp", role: "His old mother — lavender perm, big glasses, mustard cardigan, knitting in a rocking chair",
    look: { name: "Mãe do empresário", build: "elder", female: true, heavy: 0.3, skin: "#e8b8a0", limbs: "normal",
      hair: "perm", hairColor: "#c8c0dc", glasses: true, wrinkles: true,
      top: "cardigan", topColor: "#f4f1ea", top2: "#d9a43a", bottom: "longSkirt", bottomColor: "#7a5a3a", shoes: "sandals", shoeColor: "#6b4a3a" },
    detail: { necklace: { kind: "pearls" } }, prop: "mug",
  },
  namorado: {
    id: "namorado", role: "The boyfriend — curtains haircut, denim jacket over white tee (freezes)",
    look: { name: "Namorado", build: "teen", skin: "#d6a07a", limbs: "normal", hair: "curtains", hairColor: "#3b2a22",
      top: "jacket", topColor: "#4f7fb8", top2: "#f4f1ea", bottom: "pants", bottomColor: "#2a2f3e", shoes: "sneakers", shoeColor: "#f4f1ea" },
    detail: {}, prop: "mug",
  },
  namorada: {
    id: "namorada", role: "The girlfriend — long wavy copper hair, green blouse, hoop earrings (puts the cup down slowly)",
    look: { name: "Namorada", build: "teen", female: true, skin: "#f0c3a0", limbs: "normal", hair: "long", hairColor: "#b0542e",
      top: "blouse", topColor: "#3fa36a", bottom: "pants", bottomColor: "#f4f1ea", shoes: "heels", shoeColor: "#3fa36a", earrings: true, lipstick: "#c8324a", jaw: "pointy" },
    detail: { necklace: { kind: "chain", color: "#e8c25a" } }, prop: "mug",
  },
  maeNamorado: {
    id: "maeNamorado", role: "The boyfriend's mother — short black perm, orange polka dress, big earrings, carries shopping bags",
    look: { name: "Mãe do namorado", build: "woman", female: true, heavy: 0.55, skin: "#d6a07a", limbs: "normal",
      hair: "perm", hairColor: "#1d1a22", top: "dress", topColor: "#e7883a", bottom: "longSkirt", bottomColor: "#e7883a",
      shoes: "sandals", shoeColor: "#8a5a3c", earrings: true, lipstick: "#b8243c" },
    detail: { pattern: "polka", stripe: "#fff6dc" }, prop: "mug",
  },
  menino: {
    id: "menino", role: "The little lost boy, ~5 — buzz cut, yellow and blue striped tee, red shorts",
    look: { name: "Menino", build: "child", skin: "#c98a62", limbs: "normal", hair: "buzz", hairColor: "#2a1c14",
      top: "stripes", topColor: "#f2c94c", top2: "#3d8fe0", bottom: "shorts", bottomColor: "#e8665a", shoes: "sneakers", shoeColor: "#3d8fe0" },
    detail: {}, prop: "mug",
  },
  maeMenino: {
    id: "maeMenino", role: "The boy's mother — high ponytail, teal tee, jeans, a teddy bear in her hand",
    look: { name: "Mãe do menino", build: "woman", female: true, skin: "#c98a62", limbs: "normal", hair: "ponytail", hairColor: "#2a1c14",
      top: "tee", topColor: "#2fa8a0", bottom: "pants", bottomColor: "#3c5a86", shoes: "sneakers", shoeColor: "#f4f1ea", earrings: true },
    detail: {}, prop: "mug",
  },
  avo: {
    id: "avo", role: "Tel's grandmother (Dona Lia's mother) — white bun, round glasses, wine shawl-cardigan over a floral-dot dress, arms crossed",
    look: { name: "Avó", build: "elder", female: true, heavy: 0.4, skin: "#e8b28a", limbs: "normal", hair: "bun", hairColor: "#f1eee8",
      glasses: true, wrinkles: true, top: "cardigan", topColor: "#b9a2d6", top2: "#8e2f3e", bottom: "longSkirt", bottomColor: "#8e2f3e",
      shoes: "sandals", shoeColor: "#5a3420", earrings: true },
    detail: { pattern: "polka", stripe: "#f4f1ea" }, prop: "mug",
  },
  liaKid: {
    id: "liaKid", role: "Dona Lia as a little girl (flashback) — the same dark bun and lilac, a pinafore",
    look: { name: "Lia criança", build: "child", female: true, skin: "#e8b28a", limbs: "normal", hair: "bun", hairColor: "#3a2a24",
      top: "dress", topColor: "#b9a2d6", bottom: "skirt", bottomColor: "#b9a2d6", shoes: "canvas", shoeColor: "#c8324a", socks: "#ffffff", apron: "#f4f1ea" },
    detail: {}, prop: "mug",
  },
  maeBanho: {
    id: "maeBanho", role: "Dona Lia caught in the shower — the same face and bun, wrapped in a striped bath towel (bare shoulders and arms), flip-flops (shampoo foam on the hair is a prop on her head)",
    look: { name: "Mãe (banho)", build: "woman", female: true, heavy: 0.25, skin: "#e8b28a", limbs: "normal", hair: "bun", hairColor: "#3a2a24",
      top: "tank", topColor: "#8fd0ee", top2: "#8fd0ee", pattern: "stripes", stripe: "#ffffff", bottom: "skirt", bottomColor: "#8fd0ee", shoes: "flipflops", shoeColor: "#f26d7d", earrings: true },
    detail: { stripe: "#ffffff" }, prop: "mug",
  },
  douglas: {
    id: "douglas", role: "Tel's best friend — chubby, curly black hair, orange tee with a pizza slice print, green bermuda (the infinite pizza)",
    look: { name: "Douglas", build: "teen", heavy: 0.45, skin: "#b9805a", limbs: "normal", hair: "afro", hairColor: "#1e1614", jaw: "chubby", nose: "round",
      top: "tee", topColor: "#f08a2c", top2: "#f2c94c", bottom: "bermuda", bottomColor: "#4f8a5a", shoes: "sneakers", shoeColor: "#f4f1ea" },
    detail: {}, prop: "mug",
  },
  padeiro: {
    id: "padeiro", role: "The baker — big moustache, flour-white shirt and apron, flat cap (stares at Tel)",
    look: { name: "Padeiro", build: "man", heavy: 0.4, skin: "#e2a982", limbs: "normal", hair: "receding", hairColor: "#4a3a30", moustache: true, nose: "round",
      top: "shirt", topColor: "#f7f5ef", top2: "#f7f5ef", apron: "#f4f1ea", hat: "flatCap", hatColor: "#f4f1ea", bottom: "pants", bottomColor: "#6b5a4a", shoes: "dress", shoeColor: "#3a2a24" } as any,
    detail: {}, prop: "mug",
  },
  lanterninha: {
    id: "lanterninha", role: "The cinema usher — red waistcoat with gold buttons, bow tie, side part (asks for the autograph)",
    look: { name: "Lanterninha", build: "man", tall: 0.98, skin: "#f0c3a0", limbs: "normal", hair: "sidePart", hairColor: "#2a2630",
      top: "blazer", topColor: "#f7f5ef", top2: "#c8324a", bottom: "pants", bottomColor: "#1f1b26", shoes: "dress", shoeColor: "#141218", tie: "#1f1b26" },
    detail: {}, prop: "mug",
  },
  // ---- EP05 "O Último Caçador de Vampiros"
  lucas: {
    id: "lucas", role: "The 12-year-old vampire hunter — Tel's identity (tuft + one blue lock) with brown hair, oversized dark jacket over a white tee, jeans, a garlic necklace",
    look: { name: "Lucas", build: "teen", skin: "#e8b28a", hair: "tuft", hairColor: "#6b4226",
      top: "jacket", topColor: "#b5413a", top2: "#2f3448", bottom: "pants", bottomColor: "#3c5a86",
      shoes: "sneakers", shoeColor: "#d9493c", socks: "#f4f1ea", limbs: "normal" },
    detail: {}, streak: { color: "#3d8fe0", dark: "#2a66a8" }, prop: "phone",
  },
  julia5: {
    id: "julia5", role: "Júlia (EP05) — a vampire girl, the vampire king's daughter: long black hair, casual dark jacket with red, small fangs",
    look: { name: "Júlia", build: "teen", female: true, skin: "#f3d6c4", hair: "long", hairColor: "#1a1218", accent: "#c8324a",
      top: "jacket", topColor: "#c8324a", top2: "#24202c", bottom: "pants", bottomColor: "#24202c", shoes: "canvas", shoeColor: "#c8324a",
      earrings: true, jaw: "pointy", limbs: "normal", fangs: true },
    detail: {}, prop: "phone",
  },
  mae5: {
    id: "mae5", role: "Lucas's mother — the series' mother (bun, lilac blouse) in purple trousers; a 230-year-old vampire",
    look: { name: "Mãe", build: "woman", female: true, heavy: 0.25, skin: "#e8b28a", hair: "bun", hairColor: "#5a3a2a",
      top: "blouse", topColor: "#b9a2d6", bottom: "pants", bottomColor: "#6b4a8a", shoes: "sandals", shoeColor: "#8a5a3c", earrings: true, limbs: "normal" },
    detail: {}, prop: "mug",
  },
  maeVamp: {
    id: "maeVamp", role: "The same mother, revealed: identical face and clothes, fangs (red eyes are an FX)",
    look: { name: "Mãe", build: "woman", female: true, heavy: 0.25, skin: "#e8b28a", hair: "bun", hairColor: "#5a3a2a",
      top: "blouse", topColor: "#b9a2d6", bottom: "pants", bottomColor: "#6b4a8a", shoes: "sandals", shoeColor: "#8a5a3c", earrings: true, limbs: "normal", fangs: true },
    detail: {}, prop: "mug",
  },
  padeiro5: {
    id: "padeiro5", role: "The vampire baker — the series' baker with fangs, permanently tired",
    look: { name: "Padeiro", build: "man", heavy: 0.4, skin: "#e6c4ae", limbs: "normal", hair: "receding", hairColor: "#4a3a30", moustache: true, nose: "round",
      top: "shirt", topColor: "#f7f5ef", top2: "#f7f5ef", apron: "#f4f1ea", hat: "flatCap", hatColor: "#f4f1ea", bottom: "pants", bottomColor: "#6b5a4a", shoes: "dress", shoeColor: "#3a2a24", fangs: true } as any,
    detail: {}, prop: "mug",
  },
  professora5: {
    id: "professora5", role: "The vampire teacher — hair up in a bun, glasses, formal blazer, discreet fangs, strict",
    look: { name: "Professora", build: "woman", female: true, tall: 1.05, skin: "#ecd2c4", limbs: "normal", hair: "bun", hairColor: "#2a1c24", glasses: true, jaw: "pointy",
      top: "blazer", topColor: "#2a2630", top2: "#8a1f2b", bottom: "longSkirt", bottomColor: "#2a2630", shoes: "heels", shoeColor: "#141218", lipstick: "#8a1f2b", fangs: true },
    detail: {}, prop: "book",
  },
  rei: {
    id: "rei", role: "The vampire king — tall, grey hair, black cape, gold crown, pale, fangs (red eyes as FX)",
    look: { name: "Rei", build: "man", tall: 1.14, skin: "#e3d3cb", limbs: "normal", hair: "sidePart", hairColor: "#b9b4ad", jaw: "pointy",
      top: "blazer", topColor: "#1a161e", top2: "#8a1424", bottom: "pants", bottomColor: "#1a161e", shoes: "dress", shoeColor: "#0e0c10",
      cape: "#14101a", fangs: true } as any,
    detail: {}, prop: "mug",
  },
  antonio: {
    id: "antonio", role: "Seu Antônio, the neighbour vampire — balding, grey moustache, wine cardigan, polite",
    look: { name: "Seu Antônio", build: "man", heavy: 0.3, skin: "#e6d0c4", limbs: "normal", hair: "receding", hairColor: "#8b8780", moustache: true, nose: "round",
      top: "cardigan", topColor: "#7a2436", top2: "#e8e2d8", bottom: "pants", bottomColor: "#4a4250", shoes: "dress", shoeColor: "#2a2028", fangs: true } as any,
    detail: {}, prop: "mug",
  },
};
Object.assign(CAST, GUESTS);
export const GUEST_IDS = Object.keys(GUESTS) as GuestCastId[];
export const ALL_CAST_IDS: CastId[] = [...CAST_IDS, ...GUEST_IDS];

/** Animals of the series (kit `animalCharacter`), in style D's ink. */
export const ANIMALS: Record<string, AnimalLook> = {
  // Júlia's cat — the allergy weapon: a smug ginger tabby with a red collar (her colour).
  cachorro: { name: "Cachorro", species: "dog", color: "#c9894a", color2: "#f6e7cf", markings: ["muzzle", "chest"], collar: "#3d8fe0", build: "chunky", eyes: 1.15 },
  gato: { name: "Gato", species: "cat", color: "#e09a4a", color2: "#fbeedd", markings: ["muzzle", "chest", "stripes", "socks"], collar: "#c8324a", build: "chunky", eyes: 1.15 },
};

/**
 * Background people (figurantes), built from a seed: muted, varied, never competing with the cast.
 */
export function extraLook(seed: number): CartoonLook {
  const pick = <T,>(a: readonly T[], k: number) => a[Math.abs(Math.floor(seed * 7919 + k * 104729)) % a.length]!;
  const female = seed % 2 === 0;
  return {
    name: `Extra${seed}`, build: pick(["teen", female ? "woman" : "man", female ? "woman" : "man", "elder"] as const, 1), female,
    heavy: pick([0, 0.2, 0.4, 0.6], 2), skin: pick(["#f0c3a0", "#e8b28a", "#d6a07a", "#c98a62", "#8d5a3b", "#6b4430"], 3),
    hair: pick(female ? ["bob", "long", "bun", "ponytail", "perm", "braids"] as const : ["buzz", "sidePart", "spiky", "curtains", "bald", "afro"] as const, 4),
    hairColor: pick(["#23212f", "#5a3420", "#8b5a2b", "#c9a26a", "#8b8780"], 5),
    top: pick(["tee", "polo", "shirt", "blouse", "cardigan", "jersey"] as const, 6), topColor: pick(["#9aa8c8", "#c8a89a", "#a8c0a0", "#d8c49a", "#b8a8c8", "#a0b8c0"], 7),
    bottom: pick(female ? ["skirt", "pants", "longSkirt"] as const : ["pants", "bermuda"] as const, 8), bottomColor: pick(["#5a6478", "#6b5a4a", "#4a5a6a", "#7a6a5a"], 9),
    shoes: pick(["sneakers", "dress", "sandals"] as const, 10), shoeColor: "#4a4250", limbs: "normal",
    glasses: seed % 5 === 0,
    // EP05: seeds 200+ are vampire townsfolk — pale, fangs, dark clothes with a red accent, some caped
    ...(seed >= 200 ? { skin: pick(["#efdcd2", "#e6d0c4", "#dcc4ba", "#cfb6ae"], 11), fangs: true, topColor: pick(["#2a2630", "#3a2a3a", "#4a1f2b", "#2a3040", "#5a2a3a"], 12),
      bottomColor: pick(["#1f1b26", "#2a2630", "#3a3440"], 13), ...(seed % 3 === 0 ? { cape: pick(["#14101a", "#3a0f18"], 14) } : {}) } : {}),
  } as CartoonLook;
}
