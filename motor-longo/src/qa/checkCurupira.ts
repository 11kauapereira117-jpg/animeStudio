/** Curupira e caçador: 8 poses, 6 caras, âncoras finitas e os DOIS olhos dentro do rosto em toda pose e cara. */
import { ANCHORS } from "../rig/anchors";
import { EXPR_CACADOR, posesCacador } from "../../library/characters/cacador";
import { EXPR_CURUPIRA, posesCurupira } from "../../library/characters/curupira";
import type { FaceState } from "../rig/face";
const bad: string[] = [];
for (const [n, ps, ex, gap, R, meia] of [["curupira", posesCurupira, EXPR_CURUPIRA, 43, 36, 110], ["cacador", posesCacador, EXPR_CACADOR, 34, 25, 92]] as const) {
  const l = Object.values(ps); if (l.length !== 8 || ex.length !== 6) bad.push(`${n}: ${l.length} poses, ${ex.length} caras`);
  for (const p of l) for (const a of ANCHORS) { const q = p.anchors[a]; if (!q || ![q.x, q.y, q.rot].every(Number.isFinite)) bad.push(`${n}/${p.id}: âncora ${a}`); }
  for (const [id, r] of [...l.map((p) => [p.id, p.rosto] as [string, FaceState]), ...ex]) if (gap + Math.abs(r.turn ?? 0) * 20 + R * 0.84 > meia + 4) bad.push(`${n}/${id}: olho sai do rosto`);
}
console.log(bad.length ? bad.join("\n") : "QA Curupira e caçador: nada a acusar"); process.exit(bad.length ? 1 : 0);
