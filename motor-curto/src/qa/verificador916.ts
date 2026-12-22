/** VERIFICADOR 9:16. Lê a descrição da cena e mede todo quadro, sem renderizar. Só geometria: não enxerga pixel. */
import { project, type Cam } from "../engine/camera";
import { camDoPlano, inclina, poseKeyEm, type AtorCena, type Cena, type Plano } from "../engine/cena";
import { caixaLegenda } from "../engine/legenda";
import { FAIXA_BARRA, FPS, H, SEGURA, W, type Caixa } from "../formato";
import type { MedidasCabeca } from "../rig/Actor";
import { ANCHORS, type Anchor, type Pose } from "../rig/anchors";

export const REGRAS = ["ancora", "rosto-fora-da-area-segura", "legenda-sobre-rosto", "legenda-sobre-corpo", "barra-tapada", "legenda-fora-da-area-segura", "personagem-cortado", "plano-parado", "planos-iguais", "dois-olhos", "fundo-pobre", "camera-agitada"] as const;
export type Regra = (typeof REGRAS)[number];
export interface Problema { regra: Regra; plano: string; f0: number; f1: number; detalhe: string }
export const PARADO_S = 2.5;
export const MEDIDAS: MedidasCabeca = { rosto: { x0: -98, y0: -110, x1: 98, y1: 122 }, cabeca: { x0: -130, y0: -192, x1: 130, y1: 150 }, olhos: { gap: 36, y: -14, r: 35 } };

type P = [number, number];
/** Ponto no espaço de uma âncora -> espaço do personagem. */
export const daAncora = (a: Anchor, x: number, y: number): P => {
  const r = (a.rot * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return [a.x + a.s * (x * c - y * s), a.y + a.s * (x * s + y * c)];
};
const caixaDe = (ps: P[]): Caixa => ({ x0: Math.min(...ps.map((p) => p[0])), y0: Math.min(...ps.map((p) => p[1])), x1: Math.max(...ps.map((p) => p[0])), y1: Math.max(...ps.map((p) => p[1])) });
const cantos = (c: Caixa): P[] => [[c.x0, c.y0], [c.x1, c.y0], [c.x1, c.y1], [c.x0, c.y1]];
const dentro = (a: Caixa, b: Caixa) => a.x0 >= b.x0 && a.y0 >= b.y0 && a.x1 <= b.x1 && a.y1 <= b.y1;
const cruza = (a: Caixa, b: Caixa) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
const QUADRO: Caixa = { x0: 0, y0: 0, x1: W, y1: H };

/** Centro dos dois olhos no espaço do personagem. */
export const olhosDe = (pose: Pose, m: MedidasCabeca, turn = 0): [P, P] => [-1, 1].map((s) => daAncora(pose.anchors.cabeca, s * m.olhos.gap + turn * 20, m.olhos.y)) as [P, P];
/** Meio da palma e das pontas dos dedos: círculos que a mão ocupa. */
const maos = (pose: Pose): { p: P; r: number }[] => (["maoE", "maoD"] as const).flatMap((k) => { const a = pose.anchors[k]; return [{ p: daAncora(a, 16, 0), r: 34 * a.s }, { p: daAncora(a, 52, 0), r: 24 * a.s }]; });
/** Motivo de a pose não mostrar os dois olhos, ou null. */
export function olhosEscondidos(pose: Pose, m: MedidasCabeca, turn = 0): string | null {
  if ((pose as { cabecaDeLado?: boolean }).cabecaDeLado || Math.abs(turn) > 1.3) return "cabeça de lado";
  for (const o of olhosDe(pose, m, turn)) for (const q of maos(pose)) if (Math.hypot(o[0] - q.p[0], o[1] - q.p[1]) < q.r + m.olhos.r * pose.anchors.cabeca.s * 0.6) return "mão na frente do olho";
  return null;
}

function medir(a: AtorCena, f: number, cam: Cam, incl = 0) {
  const k = poseKeyEm(a, f), pose = a.def.poses[k.pose];
  if (!pose) throw new Error(`${a.def.id}: pose "${k.pose}" não existe`);
  const m = a.def.medidas ?? MEDIDAS, s = a.s ?? 1, turn = a.face(f).turn ?? 0;
  const tela = ([x, y]: P): P => inclina(project(cam, a.x + s * x, a.y + s * y), incl);
  const cab = pose.anchors.cabeca, mundo = (c: Caixa) => caixaDe(cantos(c).map(([x, y]) => tela(daAncora(cab, x, y))));
  const olhos = olhosDe(pose, m, turn).map(tela) as [P, P];
  const pt = (n: (typeof ANCHORS)[number], folga: number) => { const [x, y] = tela([pose.anchors[n].x, pose.anchors[n].y]), g = folga * s * cam.z; return { x0: x - g, y0: y - g, x1: x + g, y1: y + g }; };
  return { k, pose, m, turn, rosto: mundo(m.rosto), cabeca: mundo(m.cabeca), corpo: caixaDe([...cantos(mundo(m.cabeca)), ...ANCHORS.filter((n) => n !== "cabeca").flatMap((n) => cantos(pt(n, n === "peito" ? 60 : n.startsWith("mao") ? 60 * pose.anchors[n].s : 30)))]), olhos, rOlho: m.olhos.r * cab.s * s * cam.z, peito: pt("peito", 60),
    maos: (["maoE", "maoD"] as const).map((n) => pt(n, 60 * pose.anchors[n].s)), pes: (["peE", "peD"] as const).map((n) => pt(n, 30)) };
}
/** O que cada enquadramento pode deixar fora do quadro. A cabeça e o cabelo nunca. Mão pode sair só por baixo. */
function cortes(tipo: Plano["tipo"], a: ReturnType<typeof medir>): string[] {
  const r: string[] = [], lados = (c: Caixa) => c.x0 < 0 || c.x1 > W || c.y0 < 0;
  if (!dentro(a.cabeca, QUADRO)) r.push("cabeça");
  if (a.peito.x0 < 0 || a.peito.x1 > W || (tipo !== "close" && a.peito.y1 > H)) r.push("tronco");
  if (tipo !== "close" && a.maos.some((c) => lados(c) || (tipo === "aberto" && c.y1 > H))) r.push("mão");
  if (tipo === "aberto" && a.pes.some((c) => !dentro(c, QUADRO))) r.push("pé");
  return r;
}

export function verificar(c: Cena): Problema[] {
  const out: Problema[] = [];
  /** Junta quadros seguidos do mesmo problema em uma linha só. */
  const acusa = (regra: Regra, plano: string, f: number, detalhe: string, f1 = f) => {
    const u = out.findLast((p) => p.regra === regra && p.plano === plano && p.detalhe === detalhe);
    if (u && f <= u.f1 + 1) u.f1 = Math.max(u.f1, f1); else out.push({ regra, plano, f0: f, f1, detalhe });
  };
  for (const p of c.planos) for (const a of p.atores) for (const k of a.keys) for (const n of ANCHORS) {
    const q = a.def.poses[k.pose]?.anchors[n];
    if (!q || ![q.x, q.y, q.rot, q.s].every(Number.isFinite)) acusa("ancora", p.id, Math.max(p.f0, k.f), `${a.def.id}/${k.pose}: falta âncora ${n}`);
  }
  if (out.length) return out; // sem âncora não há o que medir

  if (c.calma) {
    const anda = c.planos.map((p, i) => { const fim = (c.planos[i + 1]?.f0 ?? c.dur) - 1, a = camDoPlano(p, p.f0), b = camDoPlano(p, fim), s = (fim - p.f0) / FPS; return { zoom: (Math.abs(b.z / a.z - 1) * 100) / s, pan: Math.hypot(b.x - a.x, b.y - a.y) }; });
    anda.forEach((m, i) => {
      const p = c.planos[i]!;
      if (m.zoom > 0.05 && (m.zoom < 2.9 || m.zoom > 6.1)) acusa("camera-agitada", p.id, p.f0, `zoom de ${m.zoom.toFixed(1)}% por segundo (o certo é 3 a 6)`);
      if (m.pan > W * 0.08) acusa("camera-agitada", p.id, p.f0, "pan longo demais");
      if ((m.zoom > 0.05 || m.pan > 1) && anda.slice(Math.max(0, i - 3), i).some((q) => q.zoom > 0.05 || q.pan > 1)) acusa("camera-agitada", p.id, p.f0, "mais de 1 plano com câmera andando em 4");
    });
  }
  c.planos.forEach((p, i) => {
    const fim = c.planos[i + 1]?.f0 ?? c.dur, jan = Math.round(PARADO_S * FPS);
    const quadros = Array.from({ length: Math.max(0, fim - p.f0) }, (_, j) => { const f = p.f0 + j, cam = camDoPlano(p, f); return { f, cam, at: p.atores.map((a) => medir(a, f, cam, p.incl)) }; });
    if (p.objetos) {
      if (p.objetos.length < 6 || p.objetos.length > 10) acusa("fundo-pobre", p.id, p.f0, `${p.objetos.length} elementos (o certo é 6 a 10)`);
      if (!p.objetos.some((o) => o.entra !== undefined && o.entra >= p.f0 && o.entra < fim)) acusa("fundo-pobre", p.id, p.f0, "sem novidade entrando no plano");
    }
    for (const q of quadros) {
      const legs = c.legendas.filter((l) => q.f >= l.f0 && q.f < l.f1).map(caixaLegenda);
      for (const l of legs) if (!dentro(l, SEGURA)) acusa("legenda-fora-da-area-segura", p.id, q.f, "legenda");
      q.at.forEach((a, n) => {
        const id = p.atores[n]!.def.id;
        if (!dentro(a.rosto, SEGURA)) acusa("rosto-fora-da-area-segura", p.id, q.f, id);
        if (legs.some((l) => cruza(l, a.rosto))) acusa("legenda-sobre-rosto", p.id, q.f, id);
        else if (legs.some((l) => cruza(l, a.corpo))) acusa("legenda-sobre-corpo", p.id, q.f, id);
        if (c.barra && cruza(a.cabeca, FAIXA_BARRA)) acusa("barra-tapada", p.id, q.f, id);
        for (const parte of cortes(p.tipo, a)) acusa("personagem-cortado", p.id, q.f, `${id}: ${parte}`);
        const why = olhosEscondidos(a.pose, a.m, a.turn);
        if (why) acusa("dois-olhos", p.id, q.f, `${id}: ${why}`);
        else if (a.olhos.some(([x, y]) => x - a.rOlho < 0 || x + a.rOlho > W || y - a.rOlho < 0 || y + a.rOlho > H)) acusa("dois-olhos", p.id, q.f, `${id}: olho fora do quadro`);
        // quem é desenhado depois pode tapar o olho de quem está atrás
        else if (q.at.slice(n + 1).some((b) => a.olhos.some(([x, y]) => [b.cabeca, b.peito, ...b.maos].some((z) => x > z.x0 && x < z.x1 && y > z.y0 && y < z.y1)))) acusa("dois-olhos", p.id, q.f, `${id}: tapado por outro personagem`);
      });
    }
    // PLANO PARADO: janela em que nenhuma pose troca e a câmera quase não anda. Respirar, piscar e falar não contam.
    for (let j = 0; j + jan < quadros.length; j++) {
      const a = quadros[j]!, w = quadros.slice(j, j + jan + 1);
      const mexe = w.some((b) => {
        const cam = [[0, 0], [W, H]].some(([x, y]) => { const u = project(a.cam, x!, y!), v = project(b.cam, x!, y!); return Math.hypot(u[0] - v[0], u[1] - v[1]) > W * 0.02; });
        return cam || b.at.some((q, n) => q.k.pose !== a.at[n]!.k.pose);
      });
      if (!mexe) acusa("plano-parado", p.id, a.f, `sem troca de pose nem câmera por mais de ${PARADO_S} s`, a.f + jan);
    }
    // PLANOS IGUAIS: mesmo elenco e fundo, com o mesmo tipo OU o mesmo enquadramento medido no corte.
    const ant = c.planos[i - 1];
    if (ant && quadros.length) {
      const elenco = (x: Plano) => x.atores.map((a) => a.def.id).sort().join("+");
      if (elenco(ant) === elenco(p) && ant.fundo === p.fundo) {
        const camA = camDoPlano(ant, p.f0 - 1), A = ant.atores.map((a) => medir(a, p.f0 - 1, camA, ant.incl)), B = quadros[0]!.at;
        const igual = p.atores.length > 0 && p.atores.every((x, n) => {
          const o = ant.atores.findIndex((y) => y.def.id === x.def.id), u = A[o]!.rosto, v = B[n]!.rosto, hu = u.y1 - u.y0, hv = v.y1 - v.y0;
          return Math.abs(hu / hv - 1) < 0.15 && Math.hypot(u.x0 + u.x1 - v.x0 - v.x1, u.y0 + u.y1 - v.y0 - v.y1) / 2 < W * 0.12;
        });
        if (ant.tipo === p.tipo) acusa("planos-iguais", p.id, p.f0, `mesmo tipo (${p.tipo}) de ${ant.id}`);
        else if (igual) acusa("planos-iguais", p.id, p.f0, `mesmo enquadramento de ${ant.id}`);
      }
    }
  });
  return out;
}
export const relatorio = (ps: Problema[]) => ps.map((p) => `[${p.regra}] ${p.plano} f${p.f0}${p.f1 > p.f0 ? `-${p.f1}` : ""} (${(p.f0 / FPS).toFixed(1)} s): ${p.detalhe}`).join("\n");
