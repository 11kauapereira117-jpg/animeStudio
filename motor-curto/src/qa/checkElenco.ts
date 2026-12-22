/** Verificador do elenco: 8 poses, 7 âncoras, ninguém afundado, um pé no chão e os dois olhos livres em todas. */
import { CASAL } from "../../library/characters/casal";
import { ANCHORS } from "../rig/anchors";
import { MEDIDAS, olhosEscondidos } from "./verificador916";
const bad: string[] = [];
for (const c of Object.values(CASAL)) {
  const ps = Object.values(c.poses);
  if (ps.length !== 8) bad.push(`${c.id}: ${ps.length} poses`);
  for (const p of ps) {
    for (const a of ANCHORS) { const q = p.anchors[a]; if (!q || ![q.x, q.y].every(Number.isFinite)) bad.push(`${c.id}/${p.id}: âncora ${a}`); else if (q.y > 0) bad.push(`${c.id}/${p.id}: ${a} abaixo do chão`); }
    if (Math.max(p.anchors.peE.y, p.anchors.peD.y) < -60) bad.push(`${c.id}/${p.id}: flutuando`);
    const w = olhosEscondidos(p, c.medidas ?? MEDIDAS, p.face.turn); if (w) bad.push(`${c.id}/${p.id}: ${w}`);
  }
}
console.log(bad.length ? bad.join("\n") : `QA elenco: ${Object.keys(CASAL).join(" e ")}, nada a acusar`); process.exit(bad.length ? 1 : 0);
