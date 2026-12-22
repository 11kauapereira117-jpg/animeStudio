/** Fichas curtas (3 poses): Curupira criança e padre Anchieta, com comparação de altura ao lado de quem já está aprovado. */
import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import { FONT } from "./engine/ui";
import { Actor, type CharacterDef } from "./rig/Actor";
import type { FaceState } from "./rig/face";
import { anchieta, DefsVela, posesAnchieta } from "../library/characters/anchieta";
import { crianca, posesCrianca } from "../library/characters/crianca";
import { cacador, posesCacador } from "../library/characters/cacador";
import { curupira, DefsFogo, posesCurupira } from "../library/characters/curupira";
function Fonte() { const [h] = useState(() => delayRender("fonte")); useEffect(() => { new FontFace(FONT, `url(${staticFile("fonts/luckiest-guy-latin-400-normal.woff2")})`).load().then((x) => { document.fonts.add(x); continueRender(h); }).catch(cancelRender); }, [h]); return null; }
const T = ({ x, y, s = 32, children }: { x: number; y: number; s?: number; children: string }) => <text x={x} y={y} fontSize={s} fill="#e6f2ee" textAnchor="middle" fontFamily="DejaVu Sans" fontWeight={700}>{children}</text>;
type Ps = Record<string, { rosto: FaceState }>;
const B = ({ def, ps, pose, x, y, s, sh }: { def: CharacterDef; ps: Ps; pose: string; x: number; y: number; s: number; sh: number }) => <Actor def={def} keys={[{ f: 0, pose }]} f={0} blink={false} face={ps[pose]!.rosto} x={x} y={y} s={s} shadow={sh} />;
export function FichaCurta({ quem }: { quem: "crianca" | "anchieta" }) {
  const k = quem === "crianca", def = k ? crianca : anchieta, ps = (k ? posesCrianca : posesAnchieta) as Ps, xs = k ? [250, 750, 1510] : [400, 995, 1460];
  return <><Fonte /><svg viewBox="0 0 2400 1350" width={2400} height={1350}><DefsFogo /><DefsVela /><rect width={2400} height={1350} fill="#41686a" /><rect x={1750} width={650} height={1350} fill="#355659" />
    <text x={50} y={90} fontFamily={FONT} fontSize={66} fill="#e6f2ee">{k ? "CURUPIRA CRIANÇA" : "PADRE ANCHIETA"}</text>
    {Object.keys(ps).map((p, i) => <g key={p}><B def={def} ps={ps} pose={p} x={xs[i]!} y={1160} s={k ? 1.9 : 1.55} sh={k ? 75 : p === "escrevendo" ? 200 : 115} /><T x={xs[i]!} y={1255}>{p}</T></g>)}
    <T x={2075} y={90} s={36}>mesma escala</T>
    {k ? <><B def={crianca} ps={ps} pose="parado" x={1900} y={1160} s={1.35} sh={75} /><B def={curupira} ps={posesCurupira as Ps} pose="de frente" x={2215} y={1160} s={1.35} sh={100} /><T x={1900} y={1255} s={28}>criança</T><T x={2215} y={1255} s={28}>aprovado</T></>
      : <><B def={cacador} ps={posesCacador as Ps} pose="cabeça baixa" x={1910} y={1160} s={1.1} sh={130} /><B def={anchieta} ps={ps} pose="olhando para cima" x={2225} y={1160} s={1.1} sh={115} /><T x={1910} y={1255} s={28}>caçador</T><T x={2225} y={1255} s={28}>Anchieta</T></>}</svg></>;
}
