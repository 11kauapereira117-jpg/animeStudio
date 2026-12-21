/**
 * Pacote 1 item 5: camera variety. Every move is classed by type (wide/medium/close from its zoom)
 * and angle (low/eye/high from its vertical offset). When a shot repeats the previous type+angle it is
 * changed: the angle swings low ↔ high (offset y ±120) and alternate repeats become a dolly ("track",
 * zoom ×1.2) or a crane (a "reveal" that starts 160 px higher). Hand-written moves keep their target.
 */
type Cam = { f: number; cb: any };
const type = (z: number) => (z < 1.3 ? "wide" : z < 2 ? "medium" : "close");
const angle = (o?: [number, number]) => (!o ? "eye" : o[1] > 60 ? "low" : o[1] < -60 ? "high" : "eye");
export const shotKey = (cb: any) => `${type(cb.zoom ?? 1)}:${angle(cb.offset)}`;

export function varyShots(cams: Cam[]): number {
  let prev = "", k = 0, changed = 0;
  for (const c of cams) {
    if (!("move" in c.cb) || c.cb.screen) continue;
    let key = shotKey(c.cb);
    if (key === prev) {
      const o: [number, number] = [...((c.cb.offset as [number, number]) ?? [0, 0])] as any;
      const was = angle(o);
      o[1] += was === "low" ? -240 : was === "high" ? 240 : k % 2 ? -120 : 120;
      c.cb = { ...c.cb, offset: o, varied: true };
      if (k % 3 === 1) c.cb.move = "track", c.cb.zoom = Math.round((c.cb.zoom ?? 1) * 1.2 * 100) / 100;
      else if (k % 3 === 2) c.cb.move = "reveal";
      k++, changed++;
      key = shotKey(c.cb);
    }
    prev = key;
  }
  return changed;
}

/** Item 5 / C: the mood of a moment from its emotion (cold for sadness, warm for joy). */
export function moodOf(v: string): "cold" | "warm" | null {
  if (/sad|cry|choro|desmaio|teary|dead|blank|desespero|vergonha|abracoVazio/.test(v)) return "cold";
  if (/happy|joy|excited|starry|alegria|paixao|smug/.test(v)) return "warm";
  return null;
}
