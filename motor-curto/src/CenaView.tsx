/** Desenha uma cena declarada em src/cenas. Com `guia`, mostra a área segura e a faixa da barra de confiança. */
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { CENAS } from "./cenas";
import { Barra } from "./engine/barra";
import { camAt, Layer } from "./engine/camera";
import { planoEm } from "./engine/cena";
import { LegendaView } from "./engine/legenda";
import { FAIXA_BARRA, H, SEGURA, W, type Caixa } from "./formato";
import { Fonte } from "./Fonte";
import { Actor } from "./rig/Actor";
import { LuzEVinheta, Sala, type NomeFundo } from "./scenes/sala";
const Guia = ({ c, cor, nome }: { c: Caixa; cor: string; nome: string }) => <g><rect x={c.x0} y={c.y0} width={c.x1 - c.x0} height={c.y1 - c.y0} fill="none" stroke={cor} strokeWidth={5} strokeDasharray="22 14" /><text x={c.x0 + 14} y={c.y0 + 38} fontSize={28} fontFamily="DejaVu Sans" fontWeight={700} fill={cor}>{nome}</text></g>;
export function CenaView({ id, guia = false }: { id: string; guia?: boolean }) {
  const f = useCurrentFrame(), c = CENAS.find((x) => x.id === id)!, p = planoEm(c, f), cam = camAt(p.cam, f), sala = p.fundo.startsWith("sala-") ? (p.fundo as NomeFundo) : null;
  return <AbsoluteFill style={{ background: "#8fa7b8" }}><Fonte />{c.audio && <Audio src={staticFile(c.audio)} />}
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{sala && <Sala lado={sala} cam={cam} blur={p.tipo === "close" ? 7 : 3} />}
      <Layer cam={cam} depth={1}>{!sala && <rect x={-2000} y={1480} width={5000} height={3000} fill="#6d8496" />}
        {p.atores.map((a, i) => <Actor key={`${p.id}${i}`} def={a.def} keys={a.keys} f={f} x={a.x} y={a.y} s={a.s ?? 1} face={a.face(f)} seed={a.seed ?? i * 3} pulo={a.pulo ?? true} bob={a.bob?.(f) ?? 0} shadow={140} />)}</Layer>
      {sala && <LuzEVinheta lado={sala} />}{c.barra && <Barra valores={c.barra} f={f} />}
      {guia && <><Guia c={SEGURA} cor="#fff34d" nome="ÁREA SEGURA" /><Guia c={FAIXA_BARRA} cor="#ff5c7a" nome="FAIXA DA BARRA DE CONFIANÇA" /></>}</svg>
    {c.legendas.map((l, i) => <AbsoluteFill key={i}><LegendaView l={l} f={f} /></AbsoluteFill>)}
  </AbsoluteFill>;
}
