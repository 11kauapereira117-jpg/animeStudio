/** Folhas do Aren: uma por idade (8 poses + rostos) e a comparação das 5 idades na mesma escala. */
import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import { FONT } from "./engine/ui";
import { Actor } from "./rig/Actor";
import { aren, arenPoses, IDADES, Lagrimas } from "../library/characters/aren";
import { Attach } from "./rig/anchors";
import { CabecaFrente, CabelosTras, type Idade } from "../library/characters/arenCabeca";
import type { FaceState } from "./rig/face";
function Fonte() { const [h] = useState(() => delayRender("fonte")); useEffect(() => { new FontFace(FONT, `url(${staticFile("fonts/luckiest-guy-latin-400-normal.woff2")})`).load().then((x) => { document.fonts.add(x); continueRender(h); }).catch(cancelRender); }, [h]); return null; }
const T = ({ x, y, s, children, c = "#33222e", a = "middle" }: { x: number; y: number; s: number; children: string; c?: string; a?: "middle" | "start" }) => <text x={x} y={y} fontSize={s} fill={c} textAnchor={a} fontFamily="DejaVu Sans" fontWeight={700}>{children}</text>;
const nomeIdade = (id: Idade) => (id === 25 ? "ADULTO (25/30)" : `IDADE ${id}`);
const Boneco = ({ id, pose, x, y, s }: { id: Idade; pose: string; x: number; y: number; s: number }) => { const p = arenPoses[id][pose]!; return <g><Actor def={aren(id, p.view)} keys={[{ f: 0, pose }]} f={0} blink={false} shadow={pose === "engatinhando" || pose === "dormindo" ? 150 : ({ 0: 104, 7: 100, 12: 112, 17: 140, 25: 175 } as const)[id]} x={x} y={y} s={s} face={p.face} />{p.tears && <g transform={`translate(${x} ${y}) scale(${s})`}><Attach pose={p} to="cabeca"><Lagrimas id={id} /></Attach></g>}</g>; };
const ROSTOS: [string, FaceState][] = [["feliz", { eyes: "aberto", brows: "alta", mouth: "sorriso" }], ["bravo", { eyes: "bravo", brows: "brava", mouth: "dentes" }], ["triste", { eyes: "triste", brows: "triste", mouth: "tristeza" }], ["surpreso", { eyes: "surpreso", brows: "alta", mouth: "susto" }], ["desconfiado", { eyes: "meio", brows: "brava", mouth: "X", look: [0.6, 0], turn: 0.3 }], ["olho fechado", { eyes: "fechado", brows: "neutra", mouth: "X" }]];
const ESC: Record<Idade, number> = { 0: 1.35, 7: 1.04, 12: 0.92, 17: 0.77, 25: 0.68 };
export function FolhaAren({ idade }: { idade: Idade }) {
  const ps = Object.keys(arenPoses[idade]);
  return <><Fonte /><svg viewBox="0 0 2400 1350" width={2400} height={1350}><rect width={2400} height={1350} fill="#dccfb9" /><rect x={1800} width={600} height={1350} fill="#cdbea6" />
    <text x={50} y={92} fontFamily={FONT} fontSize={70} fill="#33222e">{`AREN  ${nomeIdade(idade)}`}</text>
    {ps.map((p, i) => { const x = 240 + (i % 4) * 440, y = i < 4 ? 650 : 1260; return <g key={p}><rect x={x - 205} y={y} width={410} height={5} fill="#b9a88d" /><Boneco id={idade} pose={p} x={x - (p === "apontando" ? 50 : p === "engatinhando" ? 20 : p === "dormindo" ? -20 : 0)} y={y} s={ESC[idade]} /><T x={x} y={y + 50} s={28}>{p}</T></g>; })}
    {ROSTOS.map(([n, st], i) => { const x = 1950 + (i % 2) * 300, y = 230 + Math.floor(i / 2) * 430; return <g key={n}><g transform={`translate(${x} ${y + 20}) scale(.92)`}><CabelosTras id={idade} sway={0} /><CabecaFrente id={idade} st={st} sway={0} /></g><T x={x} y={y + 230} s={26}>{n}</T></g>; })}
  </svg></>;
}
export function FolhaIdades() {
  return <><Fonte /><svg viewBox="0 0 2400 1350" width={2400} height={1350}><rect width={2400} height={1350} fill="#dccfb9" /><rect y={1140} width={2400} height={210} fill="#cdbea6" /><text x={50} y={92} fontFamily={FONT} fontSize={70} fill="#33222e">AREN  5 IDADES, MESMA ESCALA</text>
    {IDADES.map((id, i) => { const x = [230, 610, 1010, 1470, 2040][i]!; return <g key={id}><Boneco id={id} pose={id ? "parado" : "sentado"} x={x} y={1160} s={1.36} /><T x={x} y={1260} s={34}>{nomeIdade(id)}</T></g>; })}</svg></>;
}
