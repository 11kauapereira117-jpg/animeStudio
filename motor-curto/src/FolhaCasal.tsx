/** Folha isolada de cada um do casal: 8 poses + 6 rostos, no padrão das folhas do Aren. */
import { FONT } from "./engine/ui";
import { Fonte } from "./Fonte";
import { Actor } from "./rig/Actor";
import { CASAL } from "../library/characters/casal";
import { Cabeca, CabeloTras, type Quem } from "../library/characters/casalCabeca";
import type { FaceState } from "./rig/face";
const T = ({ x, y, s, children }: { x: number; y: number; s: number; children: string }) => <text x={x} y={y} fontSize={s} fill="#33222e" textAnchor="middle" fontFamily="DejaVu Sans" fontWeight={700}>{children}</text>;
const ROSTOS: [string, FaceState][] = [["feliz", { eyes: "aberto", brows: "alta", mouth: "sorriso" }], ["bravo", { eyes: "bravo", brows: "brava", mouth: "dentes" }], ["triste", { eyes: "triste", brows: "triste", mouth: "tristeza" }], ["surpreso", { eyes: "surpreso", brows: "alta", mouth: "susto" }], ["desconfiado", { eyes: "meio", brows: "brava", mouth: "X", look: [0.6, 0], turn: 0.3 }], ["olho fechado", { eyes: "fechado", brows: "neutra", mouth: "X" }]];
const ESC: Record<Quem, number> = { nilo: 0.75, dalia: 0.84 };
/** Empurra só o desenho na célula, para a pose larga não invadir a vizinha. */
const DX: Partial<Record<string, number>> = { apontando: 50, correndo: 20 };
export function FolhaCasal({ quem }: { quem: Quem }) {
  const c = CASAL[quem];
  return <><Fonte /><svg viewBox="0 0 2400 1350" width={2400} height={1350}><rect width={2400} height={1350} fill="#dccfb9" /><rect x={1800} width={600} height={1350} fill="#cdbea6" />
    <text x={50} y={92} fontFamily={FONT} fontSize={70} fill="#33222e">{c.nome}</text>
    {Object.values(c.poses).map((p, i) => { const x = 240 + (i % 4) * 440, y = i < 4 ? 670 : 1270, dir = p.id === "apontando" && quem === "dalia" ? -1 : 1; return <g key={p.id}><rect x={x - 205} y={y} width={410} height={5} fill="#b9a88d" /><Actor def={c} keys={[{ f: 0, pose: p.id }]} f={0} blink={false} shadow={c.sombra} x={x - dir * (DX[p.id] ?? 0)} y={y} s={ESC[quem]} face={p.face} /><T x={x} y={y + 50} s={28}>{p.id}</T></g>; })}
    {ROSTOS.map(([nome, st], i) => { const x = 1950 + (i % 2) * 300, y = 240 + Math.floor(i / 2) * 430; return <g key={nome}><g transform={`translate(${x} ${y}) scale(.92)`}><CabeloTras q={quem} sway={0} /><Cabeca q={quem} st={st} sway={0} /></g><T x={x} y={y + 215} s={26}>{nome}</T></g>; })}
  </svg></>;
}
