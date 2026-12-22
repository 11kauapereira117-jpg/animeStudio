/** E1: cena de teste de 10 s (240 quadros a 24 fps). */
import { useEffect, useState } from "react";
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import timingJson from "../public/e1/timing.json";
import { camAt, Layer, project, shake, type Cam, type CamKey } from "./engine/camera";
import { Etiqueta, FONT } from "./engine/ui";
import { Actor, type PoseKey } from "./rig/Actor";
import { bram, Marreta } from "../library/characters/bram";
import type { FaceState } from "./rig/face";
import { visemeAt, type Timing } from "./rig/lipsync";
import { BrilhoForja, Casario, Ceu, Cinza, Frente, Rua, Vulcao } from "../library/backgrounds/aldeia";
import { CartaoIdade } from "./scenes/cartao";

export const FPS = 24, DUR = 240, timing = timingJson as Timing;
export const POS = { x: 1010, y: 940 };
export const POSES: PoseKey[] = [{ f: 0, pose: "parado" }, { f: 128, pose: "apontando" }, { f: 181, pose: "assustado" }];
export interface Shot { id: string; f0: number; tipo: string; cam: CamKey[] }
export const SHOTS: Shot[] = [
  { id: "cartao", f0: 0, tipo: "cartao", cam: [{ f: 0, x: 960, y: 540, z: 1 }] },
  { id: "descida", f0: 46, tipo: "aberto", cam: [{ f: 46, x: 900, y: -640, z: 1.04 }, { f: 98, x: 960, y: 540, z: 1.02 }, { f: 127, x: 1060, y: 500, z: 1.32 }] },
  { id: "aponta", f0: 128, tipo: "medio", cam: [{ f: 128, x: 930, y: 500, z: 1.56 }, { f: 181, x: 860, y: 465, z: 1.66 }] },
  { id: "reacao", f0: 181, tipo: "close", cam: [{ f: 181, x: 1010, y: 505, z: 1.95 }, { f: 187, x: 1010, y: 500, z: 2.12, ease: "chega" }, { f: 240, x: 1010, y: 495, z: 2.3, ease: "linear" }] },
];
export const shotAt = (f: number) => SHOTS[SHOTS.findLastIndex((s) => s.f0 <= f)]!;
export const camera = (f: number): Cam => shake(camAt(shotAt(f).cam, f), f, 128, 12, 12);
export const TAG = { at: 97, len: 30 };
export function faceAt(f: number): FaceState {
  const v = visemeAt(timing, "bram", f, FPS);
  if (f < 118) return { eyes: "aberto", brows: "neutra", mouth: "X", look: [0.05, 0], turn: 0.1 };
  if (f < 128) return { eyes: "surpreso", brows: "alta", mouth: "U", look: [-0.7, -0.4], turn: -0.35 };
  if (f < 181) return { eyes: f < 134 ? "surpreso" : "aberto", brows: "alta", mouth: v ?? "susto", look: [-0.85, -0.35], turn: -0.6 };
  return { eyes: f < 200 ? "surpreso" : "triste", brows: "triste", mouth: v ?? (f < 200 ? "dentes" : "tristeza"), look: f < 200 ? [0, 0] : [0.15, 0.1], turn: 0 };
}
function Fonte() {
  const [h] = useState(() => delayRender("fonte"));
  useEffect(() => { const ff = new FontFace(FONT, `url(${staticFile("fonts/luckiest-guy-latin-400-normal.woff2")})`); ff.load().then((x) => { document.fonts.add(x); continueRender(h); }).catch(cancelRender); }, [h]);
  return null;
}
export function E1({ dof = true }: { dof?: boolean }) {
  const f = useCurrentFrame(), shot = shotAt(f), cam = camera(f), close = shot.id === "reacao" && dof;
  const bob = Math.min(1, (visemeAt(timing, "bram", f, FPS) ? timing.rms[f] ?? 0 : 0) * 5);
  return (
    <AbsoluteFill style={{ background: "#140c18" }}>
      <Fonte /><Audio src={staticFile("e1/mix.wav")} />
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        {shot.id === "cartao" ? <CartaoIdade f={f} idade={0} /> : (
          <>
            <Layer cam={cam} depth={0.1}><Ceu /></Layer>
            <Layer cam={cam} depth={0.26} blur={close ? 5 : 0}><Vulcao f={f} /></Layer>
            <Layer cam={cam} depth={0.55} blur={close ? 5 : 0}><Casario /><Cinza f={f} n={40} seed={11} s={0.6} /></Layer>
            <Layer cam={cam} depth={0.92} blur={close ? 4 : 0}><Rua /><BrilhoForja f={f} /></Layer>
            <Layer cam={cam} depth={1}><Actor def={bram} keys={POSES} f={f} x={POS.x} y={POS.y} face={faceAt(f)} bob={bob} seed={3} props={f < 181 ? { maoD: <Marreta /> } : {}} /></Layer>
            <Layer cam={cam} depth={1.15}><Cinza f={f} n={46} seed={31} ember={16} /></Layer>
            {!close && <Layer cam={cam} depth={1.4}><Frente /></Layer>}
            <Layer cam={cam} depth={1.6}><Cinza f={f} n={8} seed={61} s={1.7} /></Layer>
            <Etiqueta nome="BRAM" at={project(cam, POS.x, POS.y - 486)} n={f - TAG.at} len={TAG.len} />
          </>)}
        <defs><radialGradient id="vinheta" r="0.75"><stop offset=".6" stopColor="#0d0716" stopOpacity="0" /><stop offset="1" stopColor="#0d0716" stopOpacity=".55" /></radialGradient></defs>
        <rect width={1920} height={1080} fill="url(#vinheta)" />
        {f >= 46 && f < 49 && <rect width={1920} height={1080} fill="#fff2d0" opacity={[0.85, 0.5, 0.2][f - 46]} />}
      </svg>
    </AbsoluteFill>);
}
/** Folha isolada do personagem para conferência. */
export function Folha() {
  const vs: [string, FaceState][] = [["parado", { eyes: "aberto", brows: "neutra", mouth: "X", turn: 0.1 }], ["apontando", { eyes: "aberto", brows: "alta", mouth: "A", turn: -0.6, look: [-0.8, -0.3] }], ["assustado", { eyes: "surpreso", brows: "triste", mouth: "susto" }]];
  return <AbsoluteFill style={{ background: "#d9cdb8" }}><Fonte /><svg viewBox="0 0 1920 1080" width={1920} height={1080}>{vs.map(([p, face], i) => <Actor key={p} def={bram} keys={[{ f: 0, pose: p }]} f={0} blink={false} x={380 + i * 590} y={900} s={1.1} face={face} props={p === "assustado" ? {} : { maoD: <Marreta /> }} />)}</svg></AbsoluteFill>;
}
