/** QA das fichas curtas: 3 poses, todas as âncoras finitas, íris dentro do olho. */
import { anchieta, posesAnchieta } from "../../library/characters/anchieta";
import { crianca, posesCrianca } from "../../library/characters/crianca";
import { ANCHORS } from "../rig/anchors";
const err: string[] = [];
for (const [id, ps] of [["criança", posesCrianca], ["anchieta", posesAnchieta]] as const) {
  if (Object.keys(ps).length !== 3) err.push(`${id}: ${Object.keys(ps).length} poses, esperava 3`);
  for (const p of Object.values(ps)) {
    for (const a of ANCHORS) { const v = p.anchors[a]; if (!v || ![v.x, v.y, v.rot, v.s].every(Number.isFinite)) err.push(`${id}/${p.id}: âncora ${a} ausente ou inválida`); }
    if ((p.rosto.look ?? []).some((v) => Math.abs(v) > 1)) err.push(`${id}/${p.id}: olhar fora do olho`);
  }
}
void anchieta; void crianca;
console.log(err.length ? err.join("\n") : "QA criança e Anchieta: nada a acusar"); if (err.length) process.exit(1);
