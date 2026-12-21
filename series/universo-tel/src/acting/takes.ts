/**
 * Exaggerated "takes" (V6 caras e bocas): eight cartoon reactions for jokes and turns of the
 * narration. Same shape as the comic library (kit emotion + authored clip + face/graphic effects),
 * pushed further: big head snaps, jitters and hops. Use as `{"do":"take","actor":…,"name":…}`:
 * the builder plays the reaction and adds the take's accents (2 impact frames + a pop); the shot
 * itself should be a close with a 6–8 % push-in, cut within 0.3 s of the line.
 *
 *   olhosSaltando  eyes pop: the head snaps back, a fright burst
 *   queixoCaido    jaw drop: mouth gaping, the head sinks, arms dangle
 *   suorJorrando   sweat gushing: scared face, sweat drops spraying, a gulp
 *   tremida        trembling: a fast jitter of the whole body
 *   olhosEspiral   dizzy spiral eyes: a circling head, stars
 *   veiaSaltando   popping vein: fuming face, shoulders up, a shake of rage
 *   bocaTorta      crooked mouth: a smug sneer with a head tilt
 *   sustoPulo      fright jump: crouch, jump with arms flung, land
 */
import type { ComicReaction } from "./comic";
import { bodyMeasures } from "./hands";
import { scareJump } from "./clips7";

type Doc = Record<string, any>;
const jitter = (amp: number, frames: number, per = 2) => Array.from({ length: Math.floor(frames / per) + 1 }, (_, i) => [i * per, i === 0 ? 0 : (i % 2 ? amp : -amp) * (1 - (i * per) / (frames + per)), "linear"] as [number, number, string]);

export const TAKES: Record<string, ComicReaction> = {
  olhosSaltando: {
    emotion: "surprised", burst: "wideEyes", burstAt: 1,
    act: () => ({ frames: 18, keys: { "bones.head.rotation": [[0, 0], [2, -16, "easeOut"], [5, -10], [18, -6]], "bones.head.y": [[0, 0], [2, -14, "easeOut"], [6, -6], [18, -4]], "bones.body.rotation": [[0, 0], [2, -8, "easeOut"], [18, -4]] }, F: [{ f: 0, pose: "relaxed" }, { f: 3, pose: "open", ease: "easeOut" }, { f: 18, pose: "open" }], B: [{ f: 0, pose: "relaxed" }, { f: 3, pose: "open", ease: "easeOut" }, { f: 18, pose: "open" }] }),
  },
  queixoCaido: {
    emotion: "gape",
    act: () => ({ frames: 20, keys: { "bones.head.y": [[0, 0], [4, 12, "easeOut"], [8, 8], [20, 10]], "bones.head.rotation": [[0, 0], [4, 6], [20, 4]], "bones.body.rotation": [[0, 0], [5, 6], [20, 5]] }, F: [{ f: 0, pose: "relaxed" }, { f: 20, pose: "relaxed" }], B: [{ f: 0, pose: "relaxed" }, { f: 20, pose: "relaxed" }] }),
  },
  suorJorrando: {
    emotion: "scared", fx: "sweat", burst: "sweat", burstAt: 1,
    act: () => ({ frames: 24, keys: { "bones.head.rotation": jitter(3, 24) as never, "bones.body.rotation": [[0, 0], [4, -4], [24, -3]], "bones.hips.y": [[0, 0], [4, 4], [24, 3]] }, F: [{ f: 0, pose: "relaxed" }, { f: 4, pose: "chest", ease: "easeOut" }, { f: 24, pose: "chest" }], B: [{ f: 0, pose: "relaxed" }, { f: 24, pose: "relaxed" }] }),
  },
  tremida: {
    emotion: "scared",
    act: (d: Doc) => { const { T } = bodyMeasures(d) as any; return { frames: 28, keys: { "bones.body.rotation": jitter(5, 28) as never, "bones.head.rotation": jitter(-6, 28) as never, "bones.hips.y": [[0, 0], [3, T * 0.06], [28, T * 0.05]] }, F: [{ f: 0, pose: "relaxed" }, { f: 3, pose: "chest", ease: "easeOut" }, { f: 28, pose: "chest" }], B: [{ f: 0, pose: "relaxed" }, { f: 3, pose: "chest", ease: "easeOut" }, { f: 28, pose: "chest" }] }; },
  },
  olhosEspiral: {
    emotion: "dizzy", burst: "confusion",
    act: () => ({ frames: 32, loop: false, keys: { "bones.head.rotation": [[0, 0], [6, 10], [12, -8], [18, 9], [24, -7], [32, 4]], "bones.body.rotation": [[0, 0], [8, 5], [16, -5], [24, 4], [32, 0]] }, F: [{ f: 0, pose: "relaxed" }, { f: 32, pose: "relaxed" }], B: [{ f: 0, pose: "relaxed" }, { f: 32, pose: "relaxed" }] }),
  },
  veiaSaltando: {
    emotion: { angry: 0.6, fuming: 0.4 }, fx: "vein", burst: "anger", burstAt: 2,
    act: (d: Doc) => { const { sx, shy, T } = bodyMeasures(d) as any; const fist: [number, number, number] = [sx + T * 0.1, shy + T * 0.35, T * 0.3]; return { frames: 24, keys: { "bones.head.y": [[0, 0], [4, 10, "easeOut"], [24, 8]], "bones.body.rotation": jitter(3, 24) as never, "bones.head.rotation": [[0, 0], [4, 10], [24, 8]] }, F: [{ f: 0, pose: "relaxed" }, { f: 5, at: fist, hand: "fist", ease: "easeOut" }, { f: 24, at: fist, hand: "fist" }], B: [{ f: 0, pose: "relaxed" }, { f: 5, at: fist, hand: "fist", ease: "easeOut" }, { f: 24, at: fist, hand: "fist" }] }; },
  },
  bocaTorta: {
    emotion: { annoyed: 0.5, smug: 0.5 },
    act: () => ({ frames: 16, keys: { "bones.head.rotation": [[0, 0], [4, -12, "easeOut"], [16, -10]], "bones.body.rotation": [[0, 0], [4, -4], [16, -3]] }, F: [{ f: 0, pose: "relaxed" }, { f: 16, pose: "relaxed" }], B: [{ f: 0, pose: "relaxed" }, { f: 16, pose: "relaxed" }] }),
  },
  sustoPulo: { emotion: "scared", burst: "scare", burstAt: 6, act: (d: Doc) => scareJump(d) },
};

// ---------------------------------------------------------------- Pacote 1 item 3: object gags
/**
 * Close-up object gags (an insert ~0.7 s every ~8 s of the episode): a full-frame drawn close of an
 * object with a glint, pushed in 7 %. Drawn around (0,0) so the layer can sit at the frame centre
 * and scale. Picked per set (ring at the church, plate at the table, glasses glint outdoors…).
 */
const INK = "#262234";
const S = (w = 10) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const burst = (c1: string, c2: string) => `<defs><radialGradient id="gb-${c1.slice(1)}" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
<rect x="-560" y="-980" width="1120" height="1960" fill="url(#gb-${c1.slice(1)})"/>
${Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8; return `<path d="M0 0 L${Math.cos(a) * 1400} ${Math.sin(a) * 1400} L${Math.cos(a + 0.12) * 1400} ${Math.sin(a + 0.12) * 1400}Z" fill="#ffffff" fill-opacity="0.13"/>`; }).join("")}`;
const glint = (x: number, y: number, r: number) => `<path d="M${x} ${y - r} L${x + r * 0.22} ${y - r * 0.22} L${x + r} ${y} L${x + r * 0.22} ${y + r * 0.22} L${x} ${y + r} L${x - r * 0.22} ${y + r * 0.22} L${x - r} ${y} L${x - r * 0.22} ${y - r * 0.22}Z" fill="#ffffff" ${S(5)}/>`;
/** Item D: a gag hand in the cast's line: separate fingers with nails and creases, a thumb, a cel shadow. */
const finger = (x0: number, x1: number, top: number, base: number, skin: string, shade: string) => {
  const w = x1 - x0, cx = (x0 + x1) / 2, r = w / 2;
  return `<path d="M${x0} ${base} L${x0} ${top + r} Q${x0} ${top} ${cx} ${top} Q${x1} ${top} ${x1} ${top + r} L${x1} ${base}Z" fill="${skin}" ${S(9)}/>`
    + `<path d="M${x1 - w * 0.28} ${top + r} L${x1 - w * 0.28} ${base}" stroke="${shade}" stroke-width="${w * 0.22}" opacity="0.55"/>`
    + `<path d="M${cx - r * 0.52} ${top + r * 1.35} Q${cx - r * 0.52} ${top + r * 0.35} ${cx} ${top + r * 0.35} Q${cx + r * 0.52} ${top + r * 0.35} ${cx + r * 0.52} ${top + r * 1.35}Z" fill="#fbe3e6" stroke="${INK}" stroke-width="5"/>`
    + `<path d="M${x0 + 10} ${top + (base - top) * 0.45} q${r - 10} 12 ${w - 20} 0 M${x0 + 12} ${top + (base - top) * 0.7} q${r - 12} 10 ${w - 24} 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" opacity="0.6"/>`;
};
const hand = (x: number, y: number, s: number, skin = "#e8b98f") => {
  const shade = "#c98f69";
  return `<g transform="translate(${x} ${y}) scale(${s})">`
    + `<g transform="translate(-92 20) rotate(-38)"><path d="M-36 120 L-36 -150 Q-36 -190 0 -190 Q36 -190 36 -150 L36 120Z" fill="${skin}" ${S(9)}/><path d="M-20 -150 Q-20 -176 0 -176 Q20 -176 20 -150 L20 -128 L-20 -128Z" fill="#fbe3e6" stroke="${INK}" stroke-width="5"/></g>`
    + `<path d="M-130 270 L-112 -40 Q-100 -150 20 -150 L190 -150 Q215 -40 200 60 Q190 170 120 270Z" fill="${skin}" ${S(10)}/>`
    + `<path d="M120 270 Q190 170 200 60 Q206 -20 196 -110 Q170 20 150 120 Q120 210 60 270Z" fill="${shade}" opacity="0.6"/>`
    + finger(-62, 8, -370, -110, skin, shade) + finger(10, 80, -400, -110, skin, shade) + finger(82, 146, -365, -110, skin, shade) + finger(148, 204, -285, -100, skin, shade)
    + `<path d="M-118 -30 Q-70 40 -40 150" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" opacity="0.55"/><path d="M-112 -20 Q-80 30 -60 110" fill="none" stroke="${shade}" stroke-width="16" stroke-linecap="round" opacity="0.5"/>`
    + `<path d="M-60 40 Q40 90 150 30" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" opacity="0.5"/>`
    + `<path d="M-130 270 L-112 120" stroke="#ffffff" stroke-width="14" stroke-linecap="round" opacity="0.35"/></g>`;
};
export const OBJECT_GAGS: Record<string, string> = {
  anel: `${burst("#ffe9a8", "#f1a7c0")}${hand(-60, 360, 1.5)}<g transform="translate(8 90)"><path d="M-62 -14 Q0 26 62 -14" fill="none" stroke="${INK}" stroke-width="40" stroke-linecap="round"/><path d="M-62 -14 Q0 26 62 -14" fill="none" stroke="#f2c94c" stroke-width="26" stroke-linecap="round"/><path d="M-34 8 L0 -60 L34 8 L0 26Z" fill="#bfe9ff" ${S(8)}/><path d="M-12 -10 L0 -36" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>${glint(50, -90, 60)}</g>`,
  prato: `${burst("#fff3d6", "#f3b07a")}<ellipse cx="0" cy="120" rx="470" ry="220" fill="#ffffff" ${S(12)}/><ellipse cx="0" cy="110" rx="330" ry="140" fill="#f4efe6" ${S(6)}/><path d="M-200 100 q60 -120 140 -40 q60 -110 150 -20 q90 -30 110 60 q-150 90 -400 0z" fill="#e8a33d" ${S(8)}/><circle cx="-90" cy="40" r="40" fill="#c8553d" ${S(6)}/><circle cx="60" cy="30" r="44" fill="#c8553d" ${S(6)}/><path d="M-20 70 q20 -40 50 -10" fill="none" stroke="#5fae66" stroke-width="16" stroke-linecap="round"/>${glint(260, 0, 60)}`,
  oculos: `${burst("#d9f0ff", "#7aa7d9")}<g transform="translate(0 -60)"><circle cx="-210" cy="0" r="170" fill="#e8f6ff" ${S(16)}/><circle cx="210" cy="0" r="170" fill="#e8f6ff" ${S(16)}/><path d="M-45 -10 q45 -50 90 0" fill="none" ${S(16)}/><path d="M-300 -90 L-150 90" stroke="#ffffff" stroke-width="40" stroke-linecap="round"/><path d="M120 -90 L270 90" stroke="#ffffff" stroke-width="40" stroke-linecap="round"/>${glint(-120, -90, 80)}${glint(300, -100, 60)}</g>`,
  celular: `${burst("#e6dcff", "#9a8ad9")}${hand(30, 420, 1.4)}<g transform="translate(20 -140) rotate(-8)"><rect x="-170" y="-300" width="340" height="600" rx="50" fill="#3d3b52" ${S(12)}/><rect x="-140" y="-250" width="280" height="480" rx="20" fill="#bfe9ff"/><path d="M-100 -150 h200 M-100 -80 h150 M-100 -10 h180" stroke="#7aa7d9" stroke-width="28" stroke-linecap="round"/><circle cx="90" cy="-200" r="40" fill="#e05252" ${S(6)}/><text x="90" y="-186" text-anchor="middle" font-size="44" font-weight="900" font-family="Inter" fill="#ffffff">!</text></g>${glint(180, -380, 60)}`,
};
/** The gag that fits a set. */
export function gagForSet(set: string): string {
  return set === "igreja" ? "anel" : set === "restaurante" || set === "cozinha" || set === "pizzaria" || set === "padaria" ? "prato" : set === "praca" || set === "rua" || set === "parque" ? "oculos" : "celular";
}
/** Episode times of the object gags: every `every` s, starting at `first`. */
export function gagTimes(total: number, every = 8, first = 7.4): number[] {
  const out: number[] = [];
  for (let t = first; t < total - 1; t += every) out.push(Math.round(t * 100) / 100);
  return out;
}

/** Pacote 1 fix 5: each gag kind has its own saturated tone, laid over its burst and under the object. */
const GAG_TONE: Record<string, string> = { anel: "#ff2f86", prato: "#ff8a00", oculos: "#00a8ff", celular: "#8a3dff" };
for (const [k, c] of Object.entries(GAG_TONE)) if (OBJECT_GAGS[k]) {
  const tone = `<rect x="-540" y="-960" width="1080" height="1920" fill="${c}" opacity="0.38"/><rect x="-540" y="-960" width="1080" height="1920" fill="url(#gt-${k})"/><defs><radialGradient id="gt-${k}"><stop offset="0.35" stop-color="#ffffff" stop-opacity="0.35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>`;
  const a = OBJECT_GAGS[k]!, i = a.indexOf("<g transform=\"translate(");
  OBJECT_GAGS[k] = i > 0 ? a.slice(0, i) + tone + a.slice(i) : tone + a;
}
