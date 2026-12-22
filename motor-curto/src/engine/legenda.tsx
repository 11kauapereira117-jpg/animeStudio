/** Legenda do vertical. A mesma conta de caixa serve para desenhar e para o verificador. */
import { H, SEGURA, W, type Caixa } from "../formato";
import { Titulo } from "./ui";
export interface Legenda { f0: number; f1: number; texto: string; /** centro vertical; padrão: pé da área segura */ y?: number }
const TAM = 84, LINHA = 96, MAX = 15, LARG = 0.64;
/** `\n` no texto força a quebra. */
export const linhas = (t: string): string[] => t.split("\n").flatMap(quebra);
const quebra = (t: string): string[] => t.trim().split(/\s+/).reduce<string[]>((ls, p) => {
  const u = ls[ls.length - 1];
  if (u !== undefined && (u + " " + p).length <= MAX) ls[ls.length - 1] = u + " " + p; else ls.push(p);
  return ls;
}, []);
export function caixaLegenda(l: Legenda): Caixa {
  const ls = linhas(l.texto), w = Math.max(...ls.map((x) => x.length)) * TAM * LARG + 16, h = ls.length * LINHA;
  const cx = (SEGURA.x0 + SEGURA.x1) / 2, cy = l.y ?? SEGURA.y1 - h / 2;
  return { x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 };
}
export function LegendaView({ l, f }: { l: Legenda; f: number }) {
  if (f < l.f0 || f >= l.f1) return null;
  const c = caixaLegenda(l);
  return <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{linhas(l.texto).map((t, i) => <Titulo key={i} x={(c.x0 + c.x1) / 2} y={c.y0 + LINHA * (i + 0.8)} size={TAM} fill="#fff" n={f - l.f0 + 1}>{t.toUpperCase()}</Titulo>)}</svg>;
}
