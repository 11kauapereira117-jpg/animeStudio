/** Vídeo longo "Você nasceu como o Curupira": junta planos, cartões de capítulo, vinheta e som. */
import { useEffect, useState, type ReactNode } from "react";
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import dados from "../../public/curupira/frases.json";
import { DefsFogo } from "../../library/characters/curupira";
import { DefsVela } from "../../library/characters/anchieta";
import { clamp } from "../engine/draw";
import { FONT, Titulo } from "../engine/ui";
import { Brasas, Defs, Mata, PAL } from "./cenarios";
import { PLANOS, type R } from "./planos";
export const FPS = 24, FR = dados.frases, FIM = Math.round(dados.dur * FPS) + 48;
export const CAPS = ["PRÓLOGO", "A MATA", "OS PÉS", "OS OUTROS", "A LEI DA CAÇA", "OS PADRES", "O TEMPO DO MACHADO", "O CAÇADOR", "HOJE", "EPÍLOGO"], NUM = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", ""];
export interface Plano { id: string; f0: number; f1: number; cap: number; r: R }
const cartao = (c: number): R => (n, d) => <g><Mata cam={{ x: 960 + n * 0.6, y: 540, z: 1.1 }} f={n} pal={PAL.breu} k={200 + c} vela={0.55} /><Brasas f={n} n={26} l={1900} y={1100} h={1000} />
  <g opacity={clamp((d - n) / 6)}><Titulo x={960} y={NUM[c] ? 420 : 0} size={150} fill="#ffb03a" n={NUM[c] ? n - 3 : -1}>{NUM[c]!}</Titulo><Titulo x={960} y={NUM[c] ? 640 : 590} size={CAPS[c]!.length > 13 ? 150 : 200} fill="#fff" n={n - 8}>{CAPS[c]!}</Titulo></g></g>;
const seg = (q: number) => { const i = Math.floor(q), a = FR[i]!, b = FR[i + 1], fim = b && b.c === a.c ? b.s : a.e + 0.4; return a.s + (q - i) * (fim - a.s) - (q === i ? 0.1 : 0); };
export const LISTA: Plano[] = (() => {
  const L: Plano[] = PLANOS.map(([q, id, r]) => ({ id, r, f0: q === 0 ? 0 : Math.round(seg(q) * FPS), f1: 0, cap: FR[Math.floor(q)]!.c }));
  for (let c = 1; c < CAPS.length; c++) { const i = FR.findIndex((x) => x.c === c); L.push({ id: "cap" + c, r: cartao(c), f0: Math.round((FR[i - 1]!.e + 0.4) * FPS), f1: 0, cap: c }); }
  L.sort((a, b) => a.f0 - b.f0); L.forEach((p, i) => { p.f1 = L[i + 1]?.f0 ?? FIM; }); return L;
})();
const semVin = new Set(["costa", "navio", "antes", "giz", "brasil", "escola"]);
export function Quadro({ f }: { f: number }) {
  const p = LISTA[Math.max(0, LISTA.findLastIndex((x) => x.f0 <= f))]!, n = f - p.f0, d = p.f1 - p.f0;
  const preto = Math.max(f < 10 ? 1 - f / 10 : 0, /^cap\d/.test(p.id) && n < 5 ? 1 - n / 5 : 0, f > FIM - 60 ? clamp((f - FIM + 60) / 14) : 0);
  return <svg viewBox="0 0 1920 1080" width={1920} height={1080}><DefsFogo /><DefsVela /><Defs />{p.r(n, d)}<rect width={1920} height={1080} fill="url(#vin)" opacity={semVin.has(p.id) ? 0.35 : 0.62} />{preto > 0 && <rect width={1920} height={1080} fill="#000" opacity={preto} />}</svg>;
}
export function Fonte({ children }: { children: ReactNode }) {
  const [h] = useState(() => delayRender("fonte"));
  useEffect(() => { new FontFace(FONT, `url(${staticFile("fonts/luckiest-guy-latin-400-normal.woff2")})`).load().then((x) => { document.fonts.add(x); continueRender(h); }).catch(cancelRender); }, [h]);
  return <AbsoluteFill style={{ background: "#000" }}>{children}</AbsoluteFill>;
}
export function Curupira({ som = true }: { som?: boolean }) {
  return <Fonte>{som && <Audio src={staticFile("curupira/mix.wav")} />}<Quadro f={useCurrentFrame()} /></Fonte>;
}
