/**
 * Capa do canal desenhada com o motor: o elenco dos episódios lado a lado (Dona Lia, o Tel, o gato
 * do pão com manteiga, o fiscal, a Dona Cida e a gata Pretinha), num fundo de raios com a cidade.
 * Sai em dois formatos, com tudo que importa dentro da área segura de cada rede:
 *  - YouTube 2560×1440 (área segura central 1546×423);
 *  - Facebook 1640×624 (no celular o Facebook corta as laterais).
 * Cada um com e sem o nome do canal.
 *
 *   npx tsx apps/tel-rtr/tools/capa.mts ["NOME DO CANAL"]  → out/capa/*.png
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

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "out", "capa");
mkdirSync(OUT, { recursive: true });
const NAME = process.argv[2] ?? "MUNDO DO TEL";
const cast = buildMixedCast(["mae", "tel", "gato", "fiscal", "cida", "gatoP"]);
const FLOOR = 1500;

function backdrop(): string {
  let s = `<rect x="-6000" y="-6000" width="14000" height="14000" fill="#3a8ee6"/>`;
  const cx = 1280, cy = 900;
  for (let i = 0; i < 28; i++) {
    const a0 = (i / 28) * Math.PI * 2, a1 = a0 + Math.PI / 28;
    s += `<path d="M${cx} ${cy} L${cx + Math.cos(a0) * 9000} ${cy + Math.sin(a0) * 9000} L${cx + Math.cos(a1) * 9000} ${cy + Math.sin(a1) * 9000} Z" fill="#5aa8f4"/>`;
  }
  // cidade ao fundo
  for (let i = 0; i < 40; i++) {
    const x = -2400 + i * 190 + ((i * 37) % 50), w = 150 + ((i * 53) % 60), h = 260 + ((i * 97) % 380);
    s += `<rect x="${x}" y="${FLOOR - 120 - h}" width="${w}" height="${h + 200}" fill="#2f6fc0" opacity="0.55"/>`;
    for (let r = 0; r < Math.floor(h / 70); r++) for (let c = 0; c < Math.floor(w / 50); c++) {
      if ((i * 7 + r * 3 + c) % 4) s += `<rect x="${x + 14 + c * 46}" y="${FLOOR - 100 - h + r * 70}" width="22" height="34" fill="#ffe27a" opacity="0.55"/>`;
    }
  }
  s += `<rect x="-6000" y="${FLOOR - 40}" width="14000" height="3000" fill="#7cc46a"/><rect x="-6000" y="${FLOOR - 40}" width="14000" height="14" fill="#2b2330" opacity="0.6"/>`;
  return s;
}

const ACTORS = [
  { id: "mae", x: 300, expr: "tranquila", view: "q24", face: "right" },
  { id: "tel", x: 820, expr: "alegria", view: "half", face: "right", clip: "telJoy" },
  { id: "gato", x: 1220, cat: true, face: "left" },
  { id: "fiscal", x: 1640, expr: "desconfianca", view: "half", face: "left" },
  { id: "cida", x: 2060, expr: "alegria", view: "half", face: "left" },
  { id: "gatoP", x: 2400, cat: true, face: "left" },
] as const;

function render(file: string, W: number, H: number, zoom: number, feetScreenY: number, title: string | null, titleY = 0, size = 0) {
  const camY = FLOOR - (feetScreenY - H / 2) / zoom;
  const actors = ACTORS.map((a) => ({ id: a.id, character: a.id, x: a.x, y: FLOOR, scale: "cat" in a ? 1.9 : 1.3 }));
  const script: Record<string, unknown>[] = [];
  for (const a of ACTORS) {
    if ("cat" in a) {
      script.push({ at: 0, actor: a.id, action: "play", clip: "sit", loop: true, layer: -1 }, { at: 0, actor: a.id, action: "pose", control: "emotion", value: "smug", duration: 0 }, { at: 0, actor: a.id, action: "pose", control: "view", value: "half", duration: 0 });
    } else {
      script.push({ at: 0, actor: a.id, action: "play", clip: "telIdle", loop: true, layer: -1 }, { at: 0, actor: a.id, action: "pose", control: "view", value: a.view, duration: 0 }, { at: 0, actor: a.id, action: "pose", control: "emotion", value: EXPR[a.expr].emotion, duration: 0 });
      if ("clip" in a) script.push({ at: 0, actor: a.id, action: "play", clip: a.clip, layer: 1, duration: 3, fadeIn: 0.01 });
    }
    script.push({ at: 0, actor: a.id, action: "face", direction: a.face });
  }
  const doc = {
    format: "toon-scene", version: 1, width: W, height: H, fps: 30, duration: 3, background: "#3a8ee6",
    characters: Object.fromEntries(ACTORS.map((a) => [a.id, a.id])),
    layers: [{ id: "bg", z: -100, art: backdrop() }, TELCAM_LAYER], props: [],
    camera: { x: 1280, y: camY, zoom }, actors, script,
  };
  const assets = { characters: Object.fromEntries(ACTORS.map((a) => [a.id, cast[a.id]])), lipsync: {} };
  const sc = compileScene(doc as never, assets as never);
  let svg = postFrame(frameToSVG(evaluateScene(sc, 0.9)), { t: 0.9, chars: { tel: "tel" }, fx: { actors: { gato: { overlay: () => `<g transform="translate(0,40)">${toastOnBack(1)}</g>` } } } });
  if (title) {
    const ty = titleY;
    const t = `<g font-family="DejaVu Sans, Arial, sans-serif" font-weight="900" font-size="${size}" text-anchor="middle">
      <text x="${W / 2 + size * 0.06}" y="${ty + size * 0.08}" fill="#2b2330">${title}</text>
      <text x="${W / 2}" y="${ty}" fill="#ffd84a" stroke="#2b2330" stroke-width="${size * 0.09}" paint-order="stroke" stroke-linejoin="round">${title}</text></g>`;
    svg = svg.replace(/<\/svg>\s*$/, t + "</svg>");
  }
  writeFileSync(file + ".svg", svg);
  execFileSync("rsvg-convert", ["-w", String(W), "-h", String(H), "-o", file + ".png", file + ".svg"]);
  console.log(file + ".png");
}

// YouTube: área segura 1546×423 no centro (y 508–932)
render(join(OUT, "capa_youtube"), 2560, 1440, 0.56, 930, null);
render(join(OUT, "capa_youtube_nome"), 2560, 1440, 0.39, 930, NAME, 640, 130);
// Facebook 1640×624
render(join(OUT, "capa_facebook"), 1640, 624, 0.62, 600, null);
render(join(OUT, "capa_facebook_nome"), 1640, 624, 0.42, 600, NAME, 135, 100);
