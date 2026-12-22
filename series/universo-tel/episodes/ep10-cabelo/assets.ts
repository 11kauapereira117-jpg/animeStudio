/** EP10 asset sheet (plan §1): cast + layered hair system + props, one still. npx tsx episodes/ep10-cabelo/assets.ts */
import { resolve } from "node:path";
import type { SceneDoc, ToonDoc } from "@anime-studio/core";
import { buildCharacter } from "../../src/build";
import { ALL_CAST_IDS, CAST } from "../../src/looks";
import { renderStill } from "../../src/render";
const X = await import(resolve(import.meta.dirname, "extras.ts"));
for (const [k, c] of Object.entries(X.cast)) { (CAST as any)[k] = c; if (!(ALL_CAST_IDS as string[]).includes(k)) (ALL_CAST_IDS as string[]).push(k); }
const A = X.ASSETS;
const tel = buildCharacter("tel" as any, "D"); const S = 560 / tel.height;
const W = 2400, H = 3000;
const T = (x: number, y: number, t: string, s = 34) => `<text x="${x}" y="${y}" font-family="DejaVu Sans" font-weight="bold" font-size="${s}" text-anchor="middle" fill="#262234">${t}</text>`;
const g = (x: number, y: number, s: number, art: string, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${art}</g>`;
const characters: Record<string, ToonDoc> = {}, actors: any[] = [], script: any[] = [];
let back = "", front = "";
// row 1 — cast (floor 700), each with its own hair accessory where the plan asks
const F1 = 700, row1: [string, string, string?][] = [["kevin", "Kevin", "sad"], ["kevinU", "Kevin ursão", "determined"], ["paiK", "Pai"], ["maeK", "Mãe"], ["enzo", "Enzo (trança 4 m)", "smug"], ["juliaC", "Júlia (coque)", "determined"], ["barbeiro", "Barbeiro", "smug"], ["presidente", "Presidente"], ["presCareca", "Sem peruca", "scared"], ["locutor", "Narrador"]];
const HEAD = (x: number, y: number) => [x, y - 0.93 * 560] as const; // crown of a person standing at (x,y)
row1.forEach(([id, label, emo], i) => {
  const x = 130 + i * 236; characters[id] = buildCharacter(id as any, "D").doc;
  actors.push({ id, character: id, x, y: F1, scale: S });
  script.push({ actor: id, at: 0, action: "pose", control: "view", value: "q24", duration: 0 }, { actor: id, at: 0, action: "pose", control: "emotion", value: emo ?? "happy", duration: 0 });
  back += T(x, F1 + 70, label, 26);
  const [hx, hy] = HEAD(x, F1);
  if (id === "kevinU") front += g(x, F1 - 330, 1, A.pelosCorpo()) + g(x, F1 - 90, 0.8, A.pelosCorpo());
  if (id === "enzo") back += g(hx + 10, hy + 60, 0.55, A.braid(900, A.HC.enzo, 1, "RESERVADO"));
  if (id === "juliaC") front += g(hx, hy + 10, 0.55, A.bun(A.HC.julia));
  if (id === "presidente") front += g(x + 70, F1 - 260, 0.35, `<path d="M-60 -20 L60 20" stroke="#e8c23a" stroke-width="26"/>`);
  if (id === "locutor") front += g(x + 70, F1 - 260, 0.45, A.microfone());
});
// row 2 — hair system: lengths and types on the same model (floor 1480)
const F2 = 1480, lens: [string, number, string][] = [["ombro", 170, "liso"], ["cintura", 330, "liso"], ["chão", 520, "liso"], ["4 m", 900, "trança"], ["7 m", 1500, "trança"], ["9 m", 1900, "chão (rolo)"], ["cacheado", 0, "volume"], ["coque → solto", 520, "coque"]];
lens.forEach(([lab, len, kind], i) => {
  const id = `cab${i}`, x = 150 + i * 300; characters[id] = buildCharacter("cabeluda" as any, "D").doc;
  actors.push({ id, character: id, x, y: F2, scale: S * 0.92 });
  script.push({ actor: id, at: 0, action: "pose", control: "view", value: "front", duration: 0 }, { actor: id, at: 0, action: "pose", control: "emotion", value: i === 7 ? "determined" : "happy", duration: 0 });
  const hx = x, hy = F2 - 0.93 * 560 * 0.92;
  if (kind === "liso" || kind === "coque") { back += g(hx, hy + 30, 0.6, A.hairBack(Math.min(len, F2 - hy - 30) / 0.6, A.HC.liso, 200, i === 2)); front += g(hx, hy + 60, 0.6, A.hairFront(Math.min(len, 400), A.HC.liso)); }
  if (kind === "trança") back += g(hx + 20, hy + 70, 0.55, A.braid(len, A.HC.enzo, 1));
  if (kind.startsWith("chão")) { back += g(hx, hy + 30, 0.6, A.hairBack((F2 - hy - 40) / 0.6, A.HC.julia, 200)); back += g(hx + 60, F2 + 10, 0.55, A.coil(A.HC.julia)); }
  if (kind === "volume") back += g(hx, hy + 40, 0.5, A.curls(150, A.HC.cache));
  if (kind === "coque") front += g(hx + 110, hy - 10, 0.35, A.bun(A.HC.liso)) + T(hx + 110, hy - 70, "→", 40);
  back += T(x, F2 + 70, `${lab}`, 26) + T(x, F2 + 104, kind, 20);
});
back += T(1200, 830, "CABELO EM CAMADAS: massa atrás do corpo + mechas na frente · pontas · volume · brilho ao fazer força", 30);
// row 3 + 4 — props
const P: [number, number, number, string, string][] = [
  [260, 2080, 0.55, A.truckSide(), "Caminhão — lado"], [800, 2080, 0.55, A.truck34(), "três quartos"], [1320, 1980, 0.5, A.truckBelow(), "de baixo"],
  [1820, 2080, 0.45, `<g transform="rotate(-8)">${A.truckSide(30)}</g>`, "no ar, balançando"], [2230, 2080, 0.5, A.wall(0), "Parede"],
  [180, 2650, 0.5, A.wall(1), "desmoronando"], [520, 2650, 0.5, A.wall(2), "escombros"], [800, 2560, 0.6, A.ceilingFan(), "Ventilador de teto"], [1010, 2650, 0.7, A.cocaBottle(), "Coça-Cola"],
  [1330, 2650, 0.42, A.farmaciaSub(), "Farmácia + subsolo"], [1660, 2650, 0.45, A.wig3m(), "Peruca 3 m"], [1830, 2650, 0.7, A.frasco(), "Frasco"], [2000, 2650, 0.55, A.trofeu(), "Troféu"],
  [2240, 2620, 0.38, A.cheque(), "Cheque 10 mi"],
  [180, 2950, 0.8, A.shihtzuLaco(), "Shih-tzu"], [480, 2950, 0.5, A.urso(), "Urso c/ crachá"], [760, 2900, 0.9, A.aranha(), "Aranha 1703"], [1020, 2930, 0.55, A.travesseiro(), "Travesseiro 3 fios"],
  [1300, 2950, 0.35, A.pernaPeluda(), "Perna Amazônia"], [1540, 2920, 1.2, A.motoMini(), "Moto mini"], [1830, 2950, 0.45, A.sofa(), "Sofá"], [2160, 2950, 0.3, A.predio(), "Prédio"],
];
for (const [x, y, s, art, lab] of P) back += g(x, y, s, art) + T(x, y + 40, lab, 24);
const scene = { format: "toon-scene", version: 1, width: W, height: H, fps: 30, duration: 1, background: "#efe6d2",
  characters: Object.fromEntries(Object.keys(characters).map((k) => [k, `${k}.json`])),
  layers: [{ id: "floor", z: -2, parallax: 1, art: `<rect x="0" y="${F1}" width="${W}" height="18" fill="#dccfb4"/><rect x="0" y="${F2}" width="${W}" height="18" fill="#dccfb4"/><rect x="0" y="1760" width="${W}" height="8" fill="#c8bba0"/>` },
    { id: "back", z: -1, parallax: 1, art: back }, { id: "front", z: 5, parallax: 1, art: front }],
  actors, script } as unknown as SceneDoc;
console.log(await renderStill(scene, characters, 0.5, resolve(import.meta.dirname, "../../out/previews/ep10-assets.png"), W));
