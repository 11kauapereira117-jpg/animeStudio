import { type Mat, type Vec2, apply, multiply } from "./math";
import type { EvaluatedPose } from "./pose";
import type { Rig } from "./rig";

/** Where a body point is in a posed character (character space): position, scale and rotation (degrees). */
export interface PoseAnchor { x: number; y: number; scale: number; rotation: number }

/** The body points every humanoid rig answers for (rig anchors first, else the bone's origin). */
export const BODY_POINTS: Record<string, string[]> = {
  head: ["head"], neck: ["neck"], chest: ["chest", "body"], handF: ["hand", "handF"], handB: ["handB"], footF: ["footF"], footB: ["footB"],
};

/**
 * The real position of named points of a posed character: a rig anchor (`head`, `hand`, …), a bone id
 * (`neck`, `body`, `footF`, …) or one of BODY_POINTS. Unknown names are left out.
 */
export function poseAnchors(rig: Rig, pose: EvaluatedPose, names: string[] = Object.keys(BODY_POINTS)): Record<string, PoseAnchor> {
  const out: Record<string, PoseAnchor> = {};
  const from = (bone: number, at: Vec2): PoseAnchor => {
    const m: Mat = multiply(pose.world[bone]!, rig.bones[bone]!.setupWorldInv);
    const [x, y] = apply(m, at);
    // the bone's own frame turned by the pose: its rotation and scale
    const w = pose.world[bone]!;
    return { x, y, scale: Math.hypot(w[0], w[1]), rotation: (Math.atan2(w[1], w[0]) * 180) / Math.PI - (Math.atan2(rig.bones[bone]!.setupWorld[1], rig.bones[bone]!.setupWorld[0]) * 180) / Math.PI };
  };
  for (const name of names) {
    for (const k of BODY_POINTS[name] ?? [name]) {
      const a = rig.anchors[k];
      if (a) { out[name] = from(a.bone, a.at); break; }
      const bi = rig.boneIndex.get(k);
      if (bi !== undefined) { const sw = rig.bones[bi]!.setupWorld; out[name] = from(bi, [sw[4], sw[5]]); break; }
    }
  }
  return out;
}
