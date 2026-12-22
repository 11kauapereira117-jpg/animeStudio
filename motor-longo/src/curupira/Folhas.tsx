/** Folhas de conferência dos cenários e dos figurantes. */
import type { ReactNode } from "react";
import { DefsFogo } from "../../library/characters/curupira";
import { DefsVela } from "../../library/characters/anchieta";
import * as C from "./cenarios"; import * as G from "./gente";
const cam = { x: 960, y: 540, z: 1 }, P = C.PAL;
export function FolhaCen() {
  const L: [string, ReactNode][] = [["mata noite", <C.Mata cam={cam} f={9} lua vagalume />], ["breu", <C.Mata cam={cam} f={9} pal={P.breu} k={4} />], ["manhã", <C.Mata cam={cam} f={9} pal={P.manha} k={8} trilha />], ["aurora", <C.Mata cam={cam} f={9} pal={P.aurora} k={6} trilha />], ["dia", <C.Mata cam={cam} f={9} pal={P.dia} k={3} />], ["clareira", <C.Mata cam={cam} f={9} clareira k={5}><C.Toco x={1180} p={P.noite} /></C.Mata>], ["rio", <C.Rio cam={cam} f={9} gorro />], ["serra", <C.Serra cam={cam} f={9} />], ["roça", <C.Roca cam={cam} f={9} />], ["estrada", <C.Roca cam={cam} f={9} estrada />], ["mapa", <C.Mapa cam={cam} f={9} navio />], ["quarto", <C.Quarto cam={cam} f={9} />], ["sala", <C.Sala cam={cam} />]];
  return <svg viewBox="0 0 2400 1350" width={2400} height={1350}><DefsFogo /><DefsVela /><C.Defs /><rect width={2400} height={1350} fill="#111" />{L.map(([n, e], i) => <svg key={n} x={(i % 4) * 600} y={Math.floor(i / 4) * 338} width={596} height={335} viewBox="0 0 1920 1080">{e}<text x={30} y={1050} fontSize={60} fill="#fff" stroke="#000" strokeWidth={3} fontFamily="DejaVu Sans">{n}</text></svg>)}</svg>;
}
export function FolhaFig() {
  const st = { eyes: "aberto", brows: "neutra", mouth: "sorriso" } as const;
  const L: [ReactNode, number][] = [...(Object.keys(G.ROUPA) as G.QuemG[]).map((q, i): [ReactNode, number] => [<G.Gente q={q} st={st} bracos={(["baixo", "oferta", "peito", "mira", "colo", "alto"] as const)[i % 6]} />, 0.52]), [<G.Gente q="viajante" st={st} costas />, 0.52], [<G.Caipora st={st} />, 0.42], [<G.Boitata f={3} />, 0.26], [<G.Boitata f={3} enrolada />, 0.36], [<G.Iara f={9} st={st} />, 0.6], [<G.Saci />, 0.5], [<G.Onca />, 0.6], [<G.Coruja />, 0.9], [<G.Tatu />, 0.8], [<G.Veado />, 0.5], [<G.Paca />, 0.9], [<G.Passaro />, 1.3], [<G.Pegada x={0} y={-100} />, 1.2], [<G.Fumo />, 1.2], [<G.Copo />, 0.9], [<G.Cruz />, 0.9], [<G.Machado />, 0.7], [<G.Serrote />, 0.7], [<G.Sacola n={0} />, 0.8], [<G.Sacola n={3} />, 0.6], [<G.Oferendas />, 0.4], [<g transform="translate(0 -90)"><G.Tora /></g>, 0.33], [<G.Lenha />, 0.6], [<G.Muda />, 1.4], [<G.Barco />, 0.6], [<g transform="translate(0 -170)"><G.Cartaz /></g>, 0.55], [<g transform="translate(0 -220)"><G.Giz /></g>, 0.6], [<g transform="translate(0 -310)"><G.Brasil v={1} /></g>, 0.4], [<C.Fogueira f={3} x={0} y={0} />, 0.8]];
  return <svg viewBox="0 0 2400 1350" width={2400} height={1350}><DefsFogo /><C.Defs /><rect width={2400} height={1350} fill="#3d6468" />{L.map(([e, s], i) => <g key={i} transform={`translate(${130 + (i % 10) * 240} ${290 + Math.floor(i / 10) * 335}) scale(${s})`}>{e}</g>)}</svg>;
}
