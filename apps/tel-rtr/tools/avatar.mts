/**
 * Imagens de perfil (TikTok, YouTube, Facebook) desenhadas com o motor, no estilo dos episódios:
 * o Tel em close com o gato do pão com manteiga, fundo de raios. Quadrado 1080×1080, com o
 * assunto dentro do círculo central (as redes cortam o perfil em círculo).
 *
 *   npx tsx apps/tel-rtr/tools/avatar.mts   → out/perfil/perfil_*.png
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { compileScene, evaluateScene, frameToSVG } from "@anime-studio/core";
import { buildMixedCast } from "../engine/cast";
import { postFrame, TELCAM_LAYER } from "../engine/post";
import { toastOnBack } from "../engine/sets_gato";
import { EXPR } from "../engine/acting";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "out", "perfil");
mkdirSync(OUT, { recursive: true });
const cast = buildMixedCast(["tel", "telC", "gato"]);

function rays(c1: string, c2: string, n = 18) {
  let s = `<rect x="-2000" y="-2000" width="6000" height="6000" fill="${c1}"/>`;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = a0 + Math.PI / n;
    s += `<path d="M540 540 L${540 + Math.cos(a0) * 3000} ${540 + Math.sin(a0) * 3000} L${540 + Math.cos(a1) * 3000} ${540 + Math.sin(a1) * 3000} Z" fill="${c2}"/>`;
  }
  return s + `<circle cx="540" cy="540" r="330" fill="${c2}" opacity="0.5"/>`;
}

interface Variant { name: string; who: "tel" | "telC"; bg: [string, string]; expr: keyof typeof EXPR; cat: boolean; cam: [number, number, number]; view?: string }
const variants: Variant[] = [
  { name: "tel_gato", who: "tel", bg: ["#ffb83a", "#ffd35a"], expr: "alegria", cat: true, cam: [585, 930, 1.95] },
  { name: "cientista_gato", who: "telC", bg: ["#3a8ee6", "#5aa8f4"], expr: "convencido", cat: true, cam: [585, 930, 1.95] },
  { name: "tel_close", who: "tel", bg: ["#e0503a", "#f26a50"], expr: "convencido", cat: false, cam: [470, 930, 2.7], view: "q24" },
];

for (const v of variants) {
  const actors: Record<string, unknown>[] = [{ id: v.who, character: v.who, x: 470, y: 1500, scale: 1.3 }];
  const script: Record<string, unknown>[] = [
    { at: 0, actor: v.who, action: "play", clip: "telIdle", loop: true, layer: -1 },
    { at: 0, actor: v.who, action: "pose", control: "view", value: v.view ?? "half", duration: 0 },
    { at: 0, actor: v.who, action: "pose", control: "emotion", value: EXPR[v.expr].emotion, duration: 0 },
  ];
  if (v.cat) {
    actors.push({ id: "gato", character: "gato", x: 700, y: 1040, scale: 1.75 });
    script.push(
      { at: 0, actor: "gato", action: "play", clip: "sit", layer: 1, fadeIn: 0 },
      { at: 0, actor: "gato", action: "pose", control: "view", value: "half", duration: 0 },
      { at: 0, actor: "gato", action: "pose", control: "emotion", value: "smug", duration: 0 },
      { at: 0, actor: "gato", action: "face", direction: "left" },
      { at: 0, actor: v.who, action: "lookAt", target: [720, 880] },
    );
  }
  const doc = {
    format: "toon-scene", version: 1, width: 1080, height: 1080, fps: 30, duration: 2, background: v.bg[0],
    characters: Object.fromEntries(actors.map((a) => [a.character, a.character])),
    layers: [{ id: "bg", z: -100, parallax: 0, art: rays(v.bg[0], v.bg[1]) }, TELCAM_LAYER],
    props: [], camera: { x: v.cam[0], y: v.cam[1], zoom: v.cam[2] }, actors, script,
  };
  const assets = { characters: Object.fromEntries(actors.map((a) => [a.character as string, cast[a.character as string]])), lipsync: {} };
  const sc = compileScene(doc as never, assets as never);
  const raw = frameToSVG(evaluateScene(sc, 1.2));
  const svg = postFrame(raw, { t: 1.2, chars: { tel: "tel", telC: "telC" }, fx: v.cat ? { actors: { gato: { overlay: () => toastOnBack(1) } } } : {} });
  const f = join(OUT, `perfil_${v.name}`);
  writeFileSync(f + ".svg", svg);
  execFileSync("rsvg-convert", ["-w", "1080", "-h", "1080", "-o", f + ".png", f + ".svg"]);
  console.log(f + ".png");
}
