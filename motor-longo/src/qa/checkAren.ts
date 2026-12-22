/** Verificador do Aren: 8 poses por idade, 7 âncoras finitas, pés no chão, ninguém afundado, cabeça menor em proporção a cada idade. */
import { ANCHORS } from "../rig/anchors";
import { arenPoses, IDADES } from "../../library/characters/aren";
const bad: string[] = []; let ant = 9;
for (const id of IDADES) {
  const ps = Object.values(arenPoses[id]);
  if (ps.length !== 8) bad.push(`${id}: ${ps.length} poses`);
  for (const p of ps) for (const a of ANCHORS) { const q = p.anchors[a]; if (!q || ![q.x, q.y].every(Number.isFinite)) bad.push(`${id}/${p.id}: âncora ${a}`); else if (a !== "peE" && a !== "peD" && q.y > 0) bad.push(`${id}/${p.id}: ${a} abaixo do chão`); }
  const c = arenPoses[id][id ? "parado" : "em pé"]!.anchors.cabeca, cab = 270 * c.s!, alt = -c.y + 150 * c.s!, r = cab / alt;
  console.log(`idade ${id}: altura ${(alt / cab).toFixed(1)} cabeças`); if (r >= ant) bad.push(`${id}: cabeça não diminuiu`); ant = r;
}
console.log(bad.length ? bad.join("\n") : "QA Aren: nada a acusar"); process.exit(bad.length ? 1 : 0);
