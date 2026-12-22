/** EP10 asset sheet v2 (plan §1). npx tsx episodes/ep10-cabelo/assets.ts */
import { resolve } from "node:path";
import type { SceneDoc, ToonDoc } from "@anime-studio/core";
import { buildCharacter } from "../../src/build";
import { ALL_CAST_IDS, CAST } from "../../src/looks";
import { renderStill } from "../../src/render";
const X = await import(resolve(import.meta.dirname, "extras.ts"));
for (const [k, c] of Object.entries(X.cast)) { (CAST as any)[k] = c; if (!(ALL_CAST_IDS as string[]).includes(k)) (ALL_CAST_IDS as string[]).push(k); }
const A = X.ASSETS, HC = A.HC;
const S = (560 / buildCharacter("tel" as any, "D").height) * 0.62, PH = 560 * 0.62; // a person ≈ 347 px
const W = 2400, H = 3900;
const T = (x: number, y: number, t: string, s = 30, c = "#262234") => `<text x="${x}" y="${y}" font-family="DejaVu Sans" font-weight="bold" font-size="${s}" text-anchor="middle" fill="${c}">${t}</text>`;
const g = (x: number, y: number, s: number, art: string) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
const characters: Record<string, ToonDoc> = {}, actors: any[] = [], script: any[] = [];
let back = "", front = "", floors = "";
// ---- cast: 10 characters × 3 poses (neutral, scared, strong) in two rows
const POSES: [string, string | null, string][] = [["neutra", null, "neutral"], ["assustado", "scared", "scared"], ["forte", "power", "determined"]];
const CASTL: [string, string][] = [["kevin", "Kevin"], ["kevinU", "Kevin ursão"], ["paiK", "Pai"], ["maeK", "Mãe"], ["enzo", "Enzo"], ["juliaC", "Júlia"], ["barbeiro", "Barbeiro"], ["presidente", "Presidente"], ["presCareca", "Presidente sem peruca"], ["locutor", "Narrador"]];
const crown = (id: string, x: number, y: number) => { const t = (CAST as any)[id].look.tall ?? 1; return [x, y - PH * 0.95 * t] as const; };
CASTL.forEach(([id, name], i) => {
  const row = Math.floor(i / 5), col = i % 5, F = 560 + row * 640, gx = 60 + col * 470;
  floors += `<rect x="0" y="${F}" width="${W}" height="12" fill="#dccfb4"/>`;
  POSES.forEach(([pl, clip, emo], j) => {
    const aid = `${id}_${j}`, x = gx + 80 + j * 150; characters[aid] = buildCharacter(id as any, "D").doc;
    actors.push({ id: aid, character: aid, x, y: F, scale: S });
    script.push({ actor: aid, at: 0, action: "pose", control: "view", value: "q24", duration: 0 }, { actor: aid, at: 0, action: "pose", control: "emotion", value: emo, duration: 0 });
    if (clip) script.push({ actor: aid, at: 0, action: "play", clip, layer: 1, fadeIn: 0 });
    back += T(x, F + 44, pl, 20, "#6a6478");
    const [cx, cy] = crown(id, x, F);
    if (id === "kevin" || id === "kevinU") front += g(cx + 4, cy + 18, 0.6, A.kevinHairs());
    if (id === "kevinU") front += g(x + 6, F - PH * 0.66, 0.9, A.furPatch(60, 70, 22)) + g(x - 12, F - PH * 0.18, 0.9, A.furPatch(18, 60, 8)) + g(x + 16, F - PH * 0.18, 0.9, A.furPatch(18, 60, 8));
    if (id === "enzo") back += g(cx + 8, cy + 40, 0.5, A.braidRope(PH * 0.85 / 0.5, 0, HC.enzo));
    if (id === "presidente" || id === "presCareca") front += g(x + 2, F - PH * 0.66, 0.5, A.sashMedals());
    if (id === "locutor") front += g(cx + 2, cy + 42, 0.42, A.headset());
  });
  back += T(gx + 230, F + 84, name, 30);
});
back += T(1200, 1300, "Enzo: trança (corda) presa na nuca · Júlia: coque fechado (solta no episódio)", 24, "#6a6478");
// ---- hair lengths: one model, hair as big masses; long ones pile on the floor in waves
const FH = 2020; floors += `<rect x="0" y="${FH}" width="${W}" height="12" fill="#dccfb4"/>`;
back += T(1200, 1420, "CABELO EM MASSAS: volume no topo · mechas grossas em S · faixa de brilho · ponta afinada", 30);
const LENS: [string, number, string][] = [["ombro", 0.42, "liso"], ["cintura", 0.75, "liso"], ["chão", 1, "liso"], ["4 m", 2.5, "pool"], ["7 m", 4.4, "pool"], ["9 m", 5.6, "pool"], ["trança 4 m", 2.5, "braid"], ["cacheado", 0, "curls"]];
LENS.forEach(([lab, k, kind], i) => {
  const aid = `cab${i}`, x = 110 + i * 290; characters[aid] = buildCharacter("cabeluda" as any, "D").doc;
  actors.push({ id: aid, character: aid, x, y: FH, scale: S });
  script.push({ actor: aid, at: 0, action: "pose", control: "view", value: "front", duration: 0 }, { actor: aid, at: 0, action: "pose", control: "emotion", value: "happy", duration: 0 });
  const [cx, cy] = crown("cabeluda", x, FH), drop = FH - cy - 8, sc = 0.55;
  const len = kind === "liso" ? (drop * k) : drop;
  if (kind === "liso" || kind === "pool") { back += g(cx, cy + 6, sc, A.hairMass(len / sc, HC.liso, 210, i === 2)); front += g(cx, cy + 30, sc, A.hairFrontMass(Math.min(len, drop * 0.55) / sc, HC.liso)); }
  if (kind === "pool") back += g(cx + 30, FH + 2, 0.55, A.hairPool(Math.min(240, (k - 1) * 70) / 0.55, HC.liso));
  if (kind === "braid") back += g(cx + 10, cy + 36, 0.5, A.braidRope((drop - 36) / 0.5, 220 / 0.5, HC.enzo));
  if (kind === "curls") back += g(cx, cy + 40, 0.45, A.curls(150, HC.cache));
  back += T(x + 40, FH + 52, lab, 26);
});
// ---- props: grid with room, labels below the art, never on it
const P: [number, string, string][] = [
  [0.5, A.truckSide(), "Caminhão — lado"], [0.5, A.truck34(), "três quartos"], [0.45, A.truckBelow(), "de baixo"], [0.45, `<g transform="rotate(-8)">${A.truckSide(30)}</g>`, "no ar, balançando"],
  [0.45, A.wall(0), "Parede"], [0.45, A.wall(1), "desmoronando"], [0.45, A.wall(2), "escombros"], [0.5, A.ceilingFan(), "Ventilador de teto"],
  [0.6, A.cocaBottle(), "Coça-Cola"], [0.4, A.farmaciaSub(), "Farmácia + subsolo"], [0.3, A.wig3m(), "Peruca 3 m"], [0.6, A.frasco(), "Frasco"],
  [0.5, A.trofeu(), "Troféu"], [0.35, A.cheque(), "Cheque 10 mi"], [0.75, A.shihtzuSide(), "Shih-tzu"], [0.5, A.urso(), "Urso c/ crachá"],
  [0.8, A.aranha(), "Aranha 1703"], [0.5, A.travesseiro(), "Travesseiro 3 fios"], [0.3, A.pernaPeluda(), "Perna Amazônia"], [1.1, A.motoMini(), "Moto mini"],
  [0.4, A.sofa(), "Sofá"], [0.22, A.predio(), "Prédio"],
];
P.forEach(([s, art, lab], i) => { const r = Math.floor(i / 6), c = i % 6, x = 210 + c * 396, y = 2440 + r * 380; back += g(x, y, s, art) + T(x, y + 44, lab, 24); });
const scene = { format: "toon-scene", version: 1, width: W, height: H, fps: 30, duration: 1, background: "#efe6d2",
  characters: Object.fromEntries(Object.keys(characters).map((k) => [k, `${k}.json`])),
  layers: [{ id: "floor", z: -2, parallax: 1, art: floors }, { id: "back", z: -1, parallax: 1, art: back }, { id: "front", z: 5, parallax: 1, art: front }],
  actors, script } as unknown as SceneDoc;
console.log(await renderStill(scene, characters, 0.6, resolve(import.meta.dirname, "../../out/previews/ep10-assets-v2.png"), W));
