/** Fichas do Short do Curupira: 8 poses e 6 expressões de cada um, e a folha de detalhes (escala e pés). */
import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import { FONT } from "./engine/ui";
import { Actor, type CharacterDef } from "./rig/Actor";
import type { FaceState } from "./rig/face";
import { cacador, EXPR_CACADOR, posesCacador } from "../library/characters/cacador";
import { curupira, DefsFogo, EXPR_CURUPIRA, PeCostas, PeFrente, PeLado, PELE, posesCurupira } from "../library/characters/curupira";
import { Tube } from "./engine/draw";
function Fonte() { const [h] = useState(() => delayRender("fonte")); useEffect(() => { new FontFace(FONT, `url(${staticFile("fonts/luckiest-guy-latin-400-normal.woff2")})`).load().then((x) => { document.fonts.add(x); continueRender(h); }).catch(cancelRender); }, [h]); return null; }
const T = ({ x, y, s = 28, children }: { x: number; y: number; s?: number; children: string }) => <text x={x} y={y} fontSize={s} fill="#e6f2ee" textAnchor="middle" fontFamily="DejaVu Sans" fontWeight={700}>{children}</text>;
const P = { curupira: { nome: "CURUPIRA", def: curupira, poses: posesCurupira as Record<string, { rosto: FaceState }>, ex: EXPR_CURUPIRA as [string, FaceState][], s: 1, sh: 100, fs: 0.76, fy: 48 }, cacador: { nome: "CAÇADOR", def: cacador, poses: posesCacador as Record<string, { rosto: FaceState }>, ex: EXPR_CACADOR, s: 0.84, sh: 130, fs: 0.74, fy: 42 } };
const B = ({ def, pose, r, x, y, s, sh }: { def: CharacterDef; pose: string; r: FaceState; x: number; y: number; s: number; sh: number }) => <Actor def={def} keys={[{ f: 0, pose }]} f={0} blink={false} face={r} x={x} y={y} s={s} shadow={sh} />;
export function FichaShort({ quem }: { quem: "curupira" | "cacador" }) {
  const c = P[quem];
  return <><Fonte /><svg viewBox="0 0 2400 1350" width={2400} height={1350}><DefsFogo /><rect width={2400} height={1350} fill="#41686a" /><rect x={1800} width={600} height={1350} fill="#355659" />
    <text x={50} y={80} fontFamily={FONT} fontSize={62} fill="#e6f2ee">{c.nome}</text>
    {Object.entries(c.poses).map(([p, v], i) => { const x = 235 + (i % 4) * 440, y = i < 4 ? 640 : 1265; return <g key={p}><B def={c.def} pose={p} r={v.rosto} x={x - (p === "mão no tronco" ? 50 : p === "escondido" ? 30 : p === "andando" || p === "agachado" ? 25 : 0)} y={y} s={c.s} sh={c.sh} /><T x={x} y={y + 52}>{p}</T></g>; })}
    {c.ex.map(([n, st], i) => { const x = 1950 + (i % 2) * 300, y = 235 + Math.floor(i / 2) * 435; return <g key={n}><g transform={`translate(${x} ${y + c.fy}) scale(${c.fs})`}>{c.def.headBack(st, 0)}{c.def.head(st, 0)}</g><T x={x} y={y + 185} s={25}>{n}</T></g>; })}</svg></>;
}
export function DetalheShort() {
  const perna = <Tube d="M0,-120 V-14" w={32} fill={PELE.c} shade={PELE.sh} />;
  return <><Fonte /><svg viewBox="0 0 2400 1350" width={2400} height={1350}><DefsFogo /><rect width={2400} height={1350} fill="#41686a" /><rect y={1120} width={1300} height={230} fill="#2f4d4e" /><rect x={1300} width={1100} height={1350} fill="#355659" />
    <text x={50} y={80} fontFamily={FONT} fontSize={62} fill="#e6f2ee">MESMA ESCALA</text><text x={1350} y={80} fontFamily={FONT} fontSize={62} fill="#e6f2ee">PÉS PARA TRÁS</text>
    <B def={curupira} pose="olhando pra câmera" r={posesCurupira["olhando pra câmera"]!.rosto} x={360} y={1180} s={1.75} sh={100} /><B def={cacador} pose="espingarda no ombro" r={posesCacador["espingarda no ombro"]!.rosto} x={900} y={1180} s={1.75} sh={130} />
    <g transform="translate(1850 470) scale(2.6)">{[-1, 1].map((s) => <g key={s} transform={`translate(${s * 58} 0)`}>{perna}<PeFrente s={s as 1} /></g>)}</g><T x={1850} y={590}>de frente: só o calcanhar aparece</T>
    <g transform="translate(1660 1130) scale(2.3)">{perna}<PeLado /></g><T x={1600} y={1250}>de lado (corpo olha para a direita)</T>
    <g transform="translate(2150 1130) scale(2.1)">{[-1, 1].map((s) => <g key={s} transform={`translate(${s * 46} 0)`}>{perna}<PeCostas s={s as 1} /></g>)}</g><T x={2150} y={1250}>de costas</T></svg></>;
}
