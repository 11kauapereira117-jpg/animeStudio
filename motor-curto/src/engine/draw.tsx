/** Traço do motor: toda forma ganha contorno, sombra em 2 tons e luz de borda, sempre do mesmo lado. */
import { useId, type ReactNode } from "react";

export const INK = "#231a22";
const BIG = "M-4000,-4000H4000V4000H-4000Z ";
export const useUid = () => "u" + useId().replace(/[^a-zA-Z0-9]/g, "");
export const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function Part({ d, fill, shade, rim, sx = 14, sy = 8, w = 4.5, ink = INK, children }: {
  d: string; fill: string; shade?: string; rim?: string; sx?: number; sy?: number; w?: number; ink?: string; children?: ReactNode;
}) {
  const id = useUid();
  return (
    <g>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={fill} />
      <g clipPath={`url(#${id})`}>
        {children}
        {shade && <path d={BIG + d} fillRule="evenodd" fill={shade} transform={`translate(${-sx} ${-sy})`} />}
        {rim && <path d={BIG + d} fillRule="evenodd" fill={rim} transform="translate(6 3)" opacity={0.85} />}
      </g>
      {w > 0 && <path d={d} fill="none" stroke={ink} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />}
    </g>
  );
}

/** Manga, braço, dedo, cabo: um traço grosso com contorno e sombra. */
export function Tube({ d, w, fill, shade, ink = INK, cap = "round" }: { d: string; w: number; fill: string; shade: string; ink?: string; cap?: "round" | "butt" }) {
  const p = { d, fill: "none", strokeLinecap: cap, strokeLinejoin: "round" } as const;
  return (
    <g>
      <path {...p} stroke={ink} strokeWidth={w + 9} />
      <path {...p} stroke={shade} strokeWidth={w} />
      <path {...p} stroke={fill} strokeWidth={w * 0.72} transform={`translate(${-w * 0.13} ${-w * 0.07})`} />
    </g>
  );
}
export const Line = ({ d, w = 3.5, c = INK, o = 1 }: { d: string; w?: number; c?: string; o?: number }) =>
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
