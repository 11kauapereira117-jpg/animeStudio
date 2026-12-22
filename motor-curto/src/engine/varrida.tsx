/** Transição "varrida": em 3 quadros o plano velho sai pela esquerda e o novo entra pela direita. O borrão é o CameraMotionBlur do Remotion
 * mais um desfoque só na horizontal, que apaga os degraus entre as amostras. */
import { CameraMotionBlur } from "@remotion/motion-blur";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { W } from "../formato";
export const QUADROS_VARRIDA = 3;
function Trilho({ f0, de, para }: { f0: number; de: ReactNode; para: ReactNode }) {
  const f = useCurrentFrame(), x = -W * interpolate(f, [f0 - 0.5, f0 + QUADROS_VARRIDA - 0.5], [0, 1], { easing: Easing.inOut(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ translate: `${x}px 0px` }}><AbsoluteFill>{de}</AbsoluteFill><AbsoluteFill style={{ left: W }}>{para}</AbsoluteFill></AbsoluteFill>;
}
export const Varrida = (p: { f0: number; de: ReactNode; para: ReactNode }) => <><svg width={0} height={0}><filter id="varre" x="-5%" width="110%"><feGaussianBlur stdDeviation="30 0" edgeMode="duplicate" /></filter></svg>
  <AbsoluteFill style={{ filter: "url(#varre)" }}><CameraMotionBlur shutterAngle={180} samples={8}><Trilho {...p} /></CameraMotionBlur></AbsoluteFill></>;
