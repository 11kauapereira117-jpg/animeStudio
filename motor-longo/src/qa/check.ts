/** Verificador do E1: plano parado, plano repetido, rosto e etiqueta dentro do quadro, poses com âncoras. */
import { camera, DUR, FPS, POS, POSES, SHOTS, shotAt, TAG } from "../E1";
import { project } from "../engine/camera";
import { bram } from "../../library/characters/bram";
import { ANCHORS } from "../rig/anchors";
const bad: string[] = [];
SHOTS.forEach((s, i) => {
  const end = SHOTS[i + 1]?.f0 ?? DUR;
  if ((end - s.f0) / FPS > 4 && s.cam.length < 2) bad.push(`${s.id}: parado mais de 4 s`);
  if (i && SHOTS[i - 1]!.tipo === s.tipo) bad.push(`${s.id}: mesmo tipo de plano do anterior`);
});
for (const p of Object.values(bram.poses)) for (const a of ANCHORS) if (!p.anchors[a]) bad.push(`${p.id}: falta âncora ${a}`);
for (let f = 98; f < DUR; f++) {
  const c = camera(f), h = bram.poses[POSES[POSES.findLastIndex((k) => k.f <= f)]!.pose]!.anchors.cabeca;
  const [x0, y0] = project(c, POS.x + h.x - 125, POS.y + h.y - 178), [x1, y1] = project(c, POS.x + h.x + 125, POS.y + h.y + 118);
  if (x0 < 0 || y0 < 0 || x1 > 1920 || y1 > 1080) bad.push(`f${f} (${shotAt(f).id}): cabeça sai do quadro`);
  if (f >= TAG.at && f < TAG.at + TAG.len) { const [tx, ty] = project(c, POS.x, POS.y - 486); if (tx + 330 + 190 > 1900 || ty - 220 < 20) bad.push(`f${f}: etiqueta fora da margem`); }
}
console.log(bad.length ? bad.join("\n") : "QA: nada a acusar"); process.exit(bad.length ? 1 : 0);
