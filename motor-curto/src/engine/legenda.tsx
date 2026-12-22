/** Legenda do vertical. A mesma conta de caixa serve para desenhar e para o verificador. */
import { H, SEGURA, W, type Caixa } from "../formato";
import { largura } from "./larguras";
import { FONT, Titulo } from "./ui";
export interface Legenda { f0: number; f1: number; texto: string; /** centro vertical; padrão: pé da área segura */ y?: number; /** centro horizontal */ x?: number; /** Palavra por palavra: `l` = linha, `forte` = destaque. */ palavras?: Palavra[] }
export interface Palavra { f: number; t: string; l: number; forte?: boolean }
const TAM = 84, LINHA = 96, MAX = 15, LARG = 0.64;
/** `\n` no texto força a quebra. */
export const linhas = (t: string): string[] => t.split("\n").flatMap(quebra);
const quebra = (t: string): string[] => t.trim().split(/\s+/).reduce<string[]>((ls, p) => {
  const u = ls[ls.length - 1];
  if (u !== undefined && (u + " " + p).length <= MAX) ls[ls.length - 1] = u + " " + p; else ls.push(p);
  return ls;
}, []);
/** Posição fixa de cada palavra: a linha já nasce centrada e as palavras só aparecem no lugar. */
const GRANDE = 122, VAO = 36, ALT = 118;
function arruma(l: Legenda) {
  const ps = l.palavras!, nl = Math.max(...ps.map((p) => p.l)) + 1, cx = l.x ?? (SEGURA.x0 + SEGURA.x1) / 2, y0 = (l.y ?? SEGURA.y1 - (nl * ALT) / 2) - (nl * ALT) / 2;
  return ps.map((p) => { const lin = ps.filter((q) => q.l === p.l), w = (q: Palavra) => largura(q.t, q.forte ? GRANDE : TAM), tot = lin.reduce((s, q) => s + w(q), 0) + VAO * (lin.length - 1);
    const x = cx - tot / 2 + lin.slice(0, lin.indexOf(p)).reduce((s, q) => s + w(q) + VAO, 0); return { p, x, w: w(p), tam: p.forte ? GRANDE : TAM, y0: y0 + p.l * ALT }; });
}
export function caixaLegenda(l: Legenda): Caixa {
  if (l.palavras) { const a = arruma(l); return { x0: Math.min(...a.map((q) => q.x)) - 12, x1: Math.max(...a.map((q) => q.x + q.w)) + 12, y0: Math.min(...a.map((q) => q.y0)), y1: Math.max(...a.map((q) => q.y0)) + ALT }; }
  const ls = linhas(l.texto), w = Math.max(...ls.map((x) => x.length)) * TAM * LARG + 16, h = ls.length * LINHA;
  const cx = (SEGURA.x0 + SEGURA.x1) / 2, cy = l.y ?? SEGURA.y1 - h / 2;
  return { x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 };
}
export function LegendaView({ l, f }: { l: Legenda; f: number }) {
  if (f < l.f0 || f >= l.f1) return null;
  if (l.palavras) return <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{arruma(l).map(({ p, x, w, tam, y0 }) => { const n = f - p.f; if (n < 0) return null;
    const s = (p.forte ? [0.5, 1.05, 1.08, 1.04, 1] : [0.6, 1.1, 1.05, 1])[n] ?? 1, base = { textAnchor: "middle", fontFamily: FONT, fontSize: tam, strokeLinejoin: "round" } as const;
    return <g key={p.f} transform={`translate(${x + w / 2} ${y0 + ALT / 2}) rotate(${p.forte ? -3 : 0}) scale(${s})`}><text {...base} y={tam * 0.42} stroke="#1b1220" strokeWidth={tam * 0.17} fill="#1b1220">{p.t.toUpperCase()}</text><text {...base} y={tam * 0.36} stroke="#1b1220" strokeWidth={tam * 0.15} fill="#1b1220">{p.t.toUpperCase()}</text><text {...base} y={tam * 0.36} fill={p.forte ? "#ffd93b" : "#fff"}>{p.t.toUpperCase()}</text></g>; })}</svg>;
  const c = caixaLegenda(l);
  return <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{linhas(l.texto).map((t, i) => <Titulo key={i} x={(c.x0 + c.x1) / 2} y={c.y0 + LINHA * (i + 0.8)} size={TAM} fill="#fff" n={f - l.f0 + 1}>{t.toUpperCase()}</Titulo>)}</svg>;
}
