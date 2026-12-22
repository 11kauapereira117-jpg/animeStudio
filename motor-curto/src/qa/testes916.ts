/** Prova do verificador: a cena boa passa, e cada erro provocado é acusado pela regra certa e só por ela. */
import { formato } from "../cenas/formato";
import type { AtorCena, Cena } from "../engine/cena";
import { REGRAS, relatorio, verificar, type Regra } from "./verificador916";
const copia = (): Cena => ({ ...formato, planos: formato.planos.map((p) => ({ ...p, cam: p.cam.map((k) => ({ ...k })), atores: p.atores.map((a) => ({ ...a, keys: a.keys.map((k) => ({ ...k })) })) })), legendas: formato.legendas.map((l) => ({ ...l })) });
const P = { aberto: 0, medio: 1, close: 2 } as const;
const cena = (muda: (c: Cena) => void) => { const c = copia(); muda(c); return c; };
const soPose = (a: AtorCena, muda: (p: AtorCena["def"]["poses"][string]) => object): AtorCena => ({ ...a, def: { ...a.def, poses: Object.fromEntries(Object.entries(a.def.poses).map(([k, p]) => [k, { ...p, ...muda(p) }])) } });
const casos: [string, Regra[], Cena][] = [
  ["cena boa", [], formato],
  ["câmera desce o rosto para o rodapé do aplicativo", ["rosto-fora-da-area-segura"], cena((c) => c.planos[P.close]!.cam.forEach((k) => (k.y -= 260)))],
  ["legenda subiu para o rosto", ["legenda-sobre-rosto"], cena((c) => { c.legendas = [{ f0: 100, f1: 140, texto: "Eu confio em você", y: 1100 }]; })],
  ["legenda sobre o peito", ["legenda-sobre-corpo"], cena((c) => { c.legendas = [{ f0: 10, f1: 30, texto: "Confia?", y: 1300 }]; })],
  ["cabelo encosta na barra de confiança", ["barra-tapada"], cena((c) => { c.barra = [{ f: 0, v: 60 }]; c.legendas = []; c.planos[P.close]!.cam.forEach((k) => (k.y += 330)); })],
  ["legenda alta demais, sobre a barra", ["legenda-fora-da-area-segura"], cena((c) => { c.legendas = [{ f0: 100, f1: 140, texto: "Eu confio", y: 240 }]; })],
  ["plano aberto corta os pés", ["personagem-cortado"], cena((c) => { c.legendas = []; c.planos[P.aberto]!.atores.pop(); c.planos[P.aberto]!.atores.forEach((a) => { a.y = 1930; a.s = 1.2; }); })],
  ["plano médio de 3 s sem pose nem câmera", ["plano-parado"], cena((c) => { const p = c.planos[P.medio]!; p.cam = [p.cam[0]!]; p.atores.forEach((a) => (a.keys = [a.keys[0]!])); })],
  ["segundo plano repete o tipo", ["planos-iguais"], cena((c) => { c.planos[P.close]!.tipo = "medio"; c.planos[P.close]!.atores = c.planos[P.medio]!.atores; c.planos[P.close]!.cam = c.planos[P.medio]!.cam.map((k) => ({ ...k, f: k.f + 72 })); })],
  ["mesmo enquadramento com outro nome", ["planos-iguais"], cena((c) => { c.planos[P.close]!.atores = c.planos[P.medio]!.atores; c.planos[P.close]!.cam = c.planos[P.medio]!.cam.map((k) => ({ ...k, f: k.f + 72 })); })],
  ["cabeça de lado", ["dois-olhos"], cena((c) => { const p = c.planos[P.close]!; p.atores = p.atores.map((a) => soPose(a, () => ({ cabecaDeLado: true }))); })],
  ["mão na frente do olho", ["dois-olhos"], cena((c) => { const p = c.planos[P.close]!; p.atores = p.atores.map((a) => soPose(a, (q) => ({ anchors: { ...q.anchors, maoD: { ...q.anchors.cabeca, x: q.anchors.cabeca.x + 10 } } }))); })],
  ["um personagem tapa o outro", ["dois-olhos"], cena((c) => { const p = c.planos[P.aberto]!; p.atores[1]!.x = p.atores[0]!.x + 20; })],
  ["plano com 3 objetos e sem novidade", ["fundo-pobre"], cena((c) => { c.planos[P.close]!.objetos = [1, 2, 3].map((x) => ({ t: "vela", x, y: 0, d: 0.5 })); })],
  ["câmera anda em dois planos seguidos e rápido demais", ["camera-agitada"], cena((c) => { c.calma = true; })],
  ["pose sem âncora", ["ancora"], cena((c) => { const p = c.planos[P.close]!; p.atores = p.atores.map((a) => soPose(a, (q) => ({ anchors: { ...q.anchors, peito: undefined } }))); })],
];
let ruim = 0; const vistas = new Set<Regra>();
for (const [nome, espera, c] of casos) {
  const ps = verificar(c), achou = [...new Set(ps.map((p) => p.regra))].sort(), ok = achou.join() === [...espera].sort().join();
  achou.forEach((r) => vistas.add(r)); if (!ok) ruim++;
  console.log(`${ok ? "ok   " : "FALHA"} ${nome}${ok ? "" : `\n  esperado: ${espera.join() || "nada"}\n  ${relatorio(ps).replaceAll("\n", "\n  ") || "nada acusado"}`}`);
}
// limite exato do plano parado: 2,5 s passa, 2,5 s + 1 quadro acusa
for (const [dur, deve] of [[60, false], [61, true]] as const) {
  const p = formato.planos[P.medio]!, ps = verificar({ id: "limite", dur, legendas: [], planos: [{ ...p, f0: 0, cam: [{ ...p.cam[0]!, f: 0 }], atores: p.atores.map((a) => ({ ...a, keys: [{ f: 0, pose: a.keys[0]!.pose }] })) }] });
  const ok = ps.some((q) => q.regra === "plano-parado") === deve; if (!ok) ruim++; console.log(`${ok ? "ok   " : "FALHA"} ${dur} quadros parados ${deve ? "acusa" : "passa"}`);
}
const falta = REGRAS.filter((r) => !vistas.has(r)); if (falta.length) { ruim++; console.log("regra sem teste:", falta.join()); }
console.log(ruim ? `${ruim} falha(s)` : "verificador 9:16: todas as regras provadas"); process.exit(ruim ? 1 : 0);
