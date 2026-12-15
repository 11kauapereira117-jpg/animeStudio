/**
 * Prévia Remotion (5 s): personagem empurra o carro. Reaproveita o carro HD e o personagem do kit (cena.ts);
 * o Remotion faz o resto: fundo tratado (cor + desfoque de profundidade), câmera com mola (soco a cada tranco,
 * corte para plano fechado na reação), legenda sincronizada e a narração.
 */
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { camera, mundo, T_SOLTA, W, H, M, Y0, X0, corpoX } from "./cena";

const TRANCOS = [0.7, 1.45, 2.2];
const PALAVRAS = [
  { w: "PRIMEIRO", a: 0.23 }, { w: "VOCÊ", a: 0.76 }, { w: "TENTA", a: 1.07 }, { w: "NA", a: 1.43 }, { w: "FORÇA.", a: 1.76, chave: true },
  { w: "E", a: 3.25 }, { w: "AÍ...", a: 3.45, chave: true },
];
const GRUPOS = [[0, 1], [2, 3, 4], [5, 6]];

export const EmpurraVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const c = camera(t);
  // soco de câmera em cada tranco (mola), e corte para o plano fechado quando ele solta
  const soco = TRANCOS.reduce((a, t0) => a + (t >= t0 ? 0.035 * (1 - spring({ frame: frame - Math.round(t0 * fps), fps, config: { damping: 9, stiffness: 180 } })) : 0), 0);
  const fechado = t >= T_SOLTA;
  const entrada = interpolate(t, [0, 0.6], [0.52, 0.58], { extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const z = (fechado ? c.z * 1.45 : c.z * entrada) * (1 + soco);
  const cx = fechado ? X0 - 0.35 * M + corpoX(T_SOLTA) + 0.15 * M * interpolate(t, [T_SOLTA, 5], [0, 1], { extrapolateRight: "clamp" }) : c.cx + 1.5 * M;
  const cy = fechado ? Y0 - 1.25 * M : c.cy;
  const tremor = t < T_SOLTA ? 4 * Math.sin(t * 37) * Math.max(0, ...TRANCOS.map((t0) => Math.sin(Math.PI * Math.min(1, Math.max(0, (t - t0) / 0.5))))) : 0;
  // fundo: mesma câmera com paralaxe menor, tom quente e desfoque (o desenho fica nítido na frente)
  const bgZ = 1.25 * (fechado ? 1.35 : 1) * (1 + soco * 0.5);
  const bgX = -(cx - 640) * 0.12;
  const g = GRUPOS.find((gr, i) => t >= PALAVRAS[gr[0]].a && (i + 1 >= GRUPOS.length ? t < 4.6 : t < PALAVRAS[GRUPOS[i + 1][0]].a));
  return (
    <AbsoluteFill style={{ backgroundColor: "#1a1410", overflow: "hidden" }}>
      <Img src={staticFile("empurra/fundo.jpg")} style={{ position: "absolute", width: W, height: H, transform: `translate(${bgX}px, ${fechado ? -160 : 0}px) scale(${bgZ})`,
        filter: `blur(${fechado ? 9 : 3.5}px) saturate(0.85) sepia(0.28) brightness(0.92) contrast(1.05)` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,170,90,0.20) 0%, rgba(255,140,60,0.10) 45%, rgba(30,20,10,0.25) 100%)" }} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute" }}>
        <g transform={`translate(${W / 2 + tremor} ${H / 2}) scale(${z.toFixed(4)}) translate(${-cx} ${-cy})`} dangerouslySetInnerHTML={{ __html: mundo(t) }} />
      </svg>
      {/* luz de fim de tarde por cima de tudo: integra desenho e fundo */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 15% 20%, rgba(255,190,110,0.22), rgba(0,0,0,0) 55%), radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)", mixBlendMode: "normal" }} />
      <Audio src={staticFile("macaco/N02.mp3")} trimAfter={Math.round(2.1 * fps)} />
      {g && (
        <div style={{ position: "absolute", top: 520, width: "100%", textAlign: "center", fontFamily: "Anton, Impact, sans-serif", fontSize: 84, letterSpacing: 2,
          color: "white", WebkitTextStroke: "12px black", paintOrder: "stroke fill", transform: `scale(${interpolate(t - PALAVRAS[g[0]].a, [0, 0.12], [1.12, 1], { extrapolateRight: "clamp" })})` }}>
          {g.map((i) => { const falando = t >= PALAVRAS[i].a; const ativa = falando && (PALAVRAS[i + 1] === undefined || t < PALAVRAS[i + 1].a);
            return <span key={i} style={{ display: "inline-block", marginRight: 20, opacity: falando ? 1 : 0.45, color: PALAVRAS[i].chave || ativa ? "#ffd21f" : "white", transform: `scale(${ativa ? 1.08 : 1})` }}>{PALAVRAS[i].w}</span>; })}
        </div>
      )}
    </AbsoluteFill>
  );
};
