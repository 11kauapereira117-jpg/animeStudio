/** The pose sheet of a proposal: 3 characters × 4 beats (natural, surprise, movement, object). */
import type { SceneDoc, ToonDoc } from "@anime-studio/core";
import { buildCharacter } from "./build";
import { CAST, CAST_IDS } from "./looks";
import { PROPOSALS, type ProposalId } from "./proposals";
import { heldProp } from "./props";
import { BEAT_LABEL, BEATS, beatScript, renderStill } from "./render";

const NATURAL: Record<string, string> = { tel: "happy", nina: "happy", otavio: "neutral" };

export async function poseSheet(pid: ProposalId, file: string, width = 1400) {
  const p = PROPOSALS[pid];
  const CW = 300, RH = 640, FLOOR = 590, T = 3;
  const W = CW * BEATS.length, H = RH * CAST_IDS.length;
  const characters: Record<string, ToonDoc> = {};
  const actors: Record<string, unknown>[] = [];
  const props: Record<string, unknown>[] = [];
  const script: Record<string, unknown>[] = [];
  let labels = "";
  CAST_IDS.forEach((cid, r) => {
    const b = buildCharacter(cid, pid);
    characters[cid] = b.doc;
    const scale = Math.min(1, 520 / b.height);
    BEATS.forEach((beat, c) => {
      const id = `${cid}-${beat}`;
      const x = CW * c + CW / 2 + (beat === "object" ? -20 : 0);
      const y = RH * r + FLOOR;
      actors.push({ id, character: cid, x, y, z: 1, scale });
      let hp;
      if (beat === "object") {
        hp = heldProp(CAST[cid].prop, p.ink, p.line, scale);
        props.push({ id: `${id}-prop`, art: hp.art, ...(hp.back ? { back: hp.back } : {}), x, y: y - 200, z: 2, scale: hp.scale });
      }
      // (D: the walk at its contact seen from the side, the stride open, instead of mid-pass in depth with the feet crossing)
      script.push(...beatScript(id, beat, T, NATURAL[cid], `${id}-prop`, hp, pid === "D" ? 0.03 : 0.62, pid === "D" ? "side" : "profile"));
      if (r === 0) labels += `<text x="${x}" y="34" font-family="DejaVu Sans, sans-serif" font-size="24" font-weight="bold" text-anchor="middle" fill="#5a4a3a">${BEAT_LABEL[beat]}</text>`;
    });
    labels += `<text x="14" y="${RH * r + 70}" font-family="DejaVu Sans, sans-serif" font-size="26" font-weight="bold" fill="${p.ink}">${CAST[cid].look.name}</text>`;
  });
  const floor = CAST_IDS.map((_, r) => `<rect x="0" y="${RH * r + FLOOR}" width="${W}" height="${RH - FLOOR}" fill="#e6dac3"/><line x1="0" y1="${RH * r + FLOOR}" x2="${W}" y2="${RH * r + FLOOR}" stroke="${p.ink}" stroke-width="${p.line}" opacity="0.35"/>`).join("");
  const scene = {
    format: "toon-scene", version: 1, width: W, height: H, fps: 30, duration: T + 1, background: "#f6f0e4",
    characters: Object.fromEntries(Object.keys(characters).map((k) => [k, `${k}.toon.json`])),
    camera: { x: W / 2, y: H / 2, zoom: 1 },
    layers: [{ id: "floor", art: floor }, { id: "labels", z: 3, art: labels }],
    props, actors, script,
  } as unknown as SceneDoc;
  return renderStill(scene, characters, T, file, width);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const pid = (process.argv[2] ?? "A") as ProposalId;
  console.log(await poseSheet(pid, `${import.meta.dirname}/../out/poses-${pid}.png`));
}
