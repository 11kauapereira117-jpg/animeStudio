/** Desenha uma cena declarada em src/cenas. Com `guia`, mostra a área segura e a faixa da barra de confiança. */
import type { ReactNode } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { CENAS } from "./cenas";
import { Barra } from "./engine/barra";
import { Layer } from "./engine/camera";
import { camDoPlano, PERSP, planoEm, type Plano } from "./engine/cena";
import { LegendaView } from "./engine/legenda";
import { FAIXA_BARRA, H, SEGURA, W, type Caixa } from "./formato";
import { Fonte } from "./Fonte";
import { Actor } from "./rig/Actor";
import { Clima, Frente, Tras } from "./scenes/noite";
import { Varrida } from "./engine/varrida";
import { Contador, Fundo2, Vinheta2 } from "./scenes/espirro2";
import { CloseCalendario } from "./scenes/closes";
import { LuzEVinheta, Sala, type NomeFundo } from "./scenes/sala";
const Guia = ({ c, cor, nome }: { c: Caixa; cor: string; nome: string }) => <g><rect x={c.x0} y={c.y0} width={c.x1 - c.x0} height={c.y1 - c.y0} fill="none" stroke={cor} strokeWidth={5} strokeDasharray="22 14" /><text x={c.x0 + 14} y={c.y0 + 38} fontSize={28} fontFamily="DejaVu Sans" fontWeight={700} fill={cor}>{nome}</text></g>;
/** Uma folha do quadro; `incl` aplica a mesma perspectiva que o verificador mede. */
const Folha = ({ children, incl = 0 }: { children: ReactNode; incl?: number | undefined }) => <AbsoluteFill style={incl ? { transform: `perspective(${PERSP}px) rotateX(${incl}deg)` } : undefined}><svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ overflow: "visible" }}>{children}</svg></AbsoluteFill>;
/** Glitch: canais de cor separados e 4 fatias deslocadas. As fatias ficam fora da altura dos olhos. */
function Glitch({ n, children }: { n: number; children: ReactNode }) {
  const d = [16, -22, 10][n]!, fatias = [[7, 5, 46], [21, 4, -60], [66, 6, 54], [84, 5, -40]].map(([y, h, x]) => [(y! + n * 3), h!, x! * (n === 1 ? -1 : 1)]);
  return <><svg width={0} height={0}><filter id="rgb" x="-5%" width="110%" colorInterpolationFilters="sRGB"><feColorMatrix in="SourceGraphic" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r" /><feOffset in="r" dx={d} result="r2" /><feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="g" /><feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="b" /><feOffset in="b" dx={-d} result="b2" /><feBlend in="r2" in2="g" mode="screen" result="rg" /><feBlend in="rg" in2="b2" mode="screen" /></filter></svg>
    <AbsoluteFill style={{ filter: "url(#rgb)" }}>{children}</AbsoluteFill>{fatias.map(([y, h, x]) => <AbsoluteFill key={y} style={{ clipPath: `inset(${y}% 0 ${100 - y! - h!}% 0)`, transform: `translateX(${x}px)` }}>{children}</AbsoluteFill>)}</>;
}
function Mundo({ p, f }: { p: Plano; f: number }) {
  const cam = camDoPlano(p, f), sala = p.fundo.startsWith("sala-") ? (p.fundo as NomeFundo) : null, rico = !!p.objetos, e2 = p.fundo.startsWith("e2-"), inclFundo = p.tipo === "debaixo" ? p.incl : 0;
  return <><Folha incl={inclFundo}>{sala && <Sala lado={sala} cam={cam} blur={p.tipo === "close" ? 7 : 3} />}{rico && <Tras p={p} cam={cam} f={f} />}{e2 && <Layer cam={cam} depth={0.85} blur={p.desfoque ?? 0}><g transform={p.desfoque ? "translate(540 960) scale(1.07) translate(-540 -960)" : undefined}><Fundo2 p={p} f={p.semFumaca ? -1 : f} /></g></Layer>}{p.tipo === "objeto" && <CloseCalendario f={f} />}</Folha>
    <Folha incl={p.incl}><Layer cam={cam} depth={1}>{!sala && !rico && !e2 && <rect x={-2000} y={1480} width={5000} height={3000} fill="#6d8496" />}
      {p.atores.map((a, i) => <Actor key={`${p.id}${i}`} def={a.def} keys={a.keys} f={f} x={a.x} y={a.y} s={a.s ?? 1} face={a.face(f)} seed={a.seed ?? i * 3} pulo={a.pulo ?? true} fase={a.fase ?? 0} bob={a.bob?.(f) ?? 0} shadow={140} />)}</Layer></Folha>
    <Folha>{rico && <><Frente p={p} cam={cam} f={f} /><Clima p={p} /></>}{sala && <LuzEVinheta lado={sala} />}{e2 && <Vinheta2 />}</Folha></>;
}
export function CenaView({ id, guia = false }: { id: string; guia?: boolean }) {
  const f = useCurrentFrame(), c = CENAS.find((x) => x.id === id)!, n = c.glitch === undefined ? -1 : f - c.glitch;
  const corte = c.planos.findIndex((p) => p.varrida && f >= p.f0 - 1 && f <= p.f0 + 1), novo = c.planos[corte], velho = c.planos[corte - 1];
  const mundo = novo && velho ? <Varrida f0={novo.f0 - 1} de={<Mundo p={velho} f={novo.f0 - 1} />} para={<Mundo p={novo} f={Math.max(f, novo.f0)} />} /> : <Mundo p={planoEm(c, f)} f={f} />;
  const tudo = <>{mundo}<Folha>{c.contador && <Contador p={planoEm(c, f)} v={c.contador(f)} />}{c.barra && <Barra valores={c.barra} f={f} />}{guia && <><Guia c={SEGURA} cor="#fff34d" nome="ÁREA SEGURA" /><Guia c={FAIXA_BARRA} cor="#ff5c7a" nome="FAIXA DA BARRA DE CONFIANÇA" /></>}</Folha>
    {c.legendas.map((l, i) => <AbsoluteFill key={i}><LegendaView l={l} f={f} /></AbsoluteFill>)}</>;
  return <AbsoluteFill style={{ background: "#8fa7b8", overflow: "hidden" }}><Fonte />{c.audio && <Audio src={staticFile(c.audio)} />}{n >= 0 && n < 3 ? <Glitch n={n}>{tudo}</Glitch> : tudo}</AbsoluteFill>;
}
