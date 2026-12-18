/**
 * Renders the Stage 1 deliverables: per proposal its test frame (9:16), its pose sheet and a board
 * joining both; a turnaround of each character; a small-screen check; and the comparison image.
 *
 *   npx tsx src/boards.ts            (from series/universo-tel; needs ImageMagick `convert`)
 */
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { CAST_IDS } from "./looks";
import { poseSheet } from "./poses";
import { PROPOSAL_IDS, PROPOSALS } from "./proposals";
import { testFrame } from "./scene";
import { turnaround } from "./turnaround";

const OUT = join(import.meta.dirname, "..", "out");
const DELIV = join(import.meta.dirname, "..", "deliverables");
mkdirSync(OUT, { recursive: true });
mkdirSync(DELIV, { recursive: true });
const im = (...args: string[]) => execFileSync("convert", args);
const BG = "#f6f0e4", INK = "#2a2738";

for (const pid of PROPOSAL_IDS) {
  const p = PROPOSALS[pid];
  const composeOnly = process.env.COMPOSE_ONLY === "1"; // reuse out/*.png, only rebuild the boards
  const scene = composeOnly ? join(OUT, `scene-${pid}.png`) : await testFrame(pid, join(OUT, `scene-${pid}.png`));
  const poses = composeOnly ? join(OUT, `poses-${pid}.png`) : await poseSheet(pid, join(OUT, `poses-${pid}.png`));
  if (!composeOnly) for (const id of CAST_IDS) await turnaround(id, pid, join(OUT, `turn-${id}-${pid}.png`));
  im("-size", "1960x170", `xc:${BG}`, "-fill", INK, "-font", "DejaVu-Sans-Bold", "-pointsize", "54", "-annotate", "+40+80", p.title,
    "-font", "DejaVu-Sans", "-pointsize", "30", "-fill", "#5a4a3a", "-annotate", "+40+135", p.subtitle, join(OUT, `head-${pid}.png`));
  im("(", scene, "-resize", "x1600", ")", "(", poses, "-resize", "x1600", ")", "-bordercolor", BG, "-border", "10", "-background", BG, "-gravity", "center", "+append",
    "-bordercolor", BG, "-border", "20", join(OUT, `body-${pid}.png`));
  im(join(OUT, `head-${pid}.png`), join(OUT, `body-${pid}.png`), "-background", BG, "-gravity", "west", "-append", join(DELIV, `proposta-${pid}.png`));
  im(...CAST_IDS.map((id) => join(OUT, `turn-${id}-${pid}.png`)), "-background", BG, "-append", "-resize", "1400x", join(DELIV, `turnaround-${pid}.png`));
  console.log("wrote", join(DELIV, `proposta-${pid}.png`));
}

// Comparison: one column per proposal — its frame on top, its pose sheet under it.
const cols = PROPOSAL_IDS.map((pid) => {
  const col = join(OUT, `col-${pid}.png`);
  im("-size", "640x90", `xc:${BG}`, "-fill", INK, "-font", "DejaVu-Sans-Bold", "-pointsize", "40", "-gravity", "center", "-annotate", "+0+0", `Proposta ${pid}`, join(OUT, `ch-${pid}.png`));
  im(join(OUT, `ch-${pid}.png`), "(", join(OUT, `scene-${pid}.png`), "-resize", "600x", ")", "(", join(OUT, `poses-${pid}.png`), "-resize", "600x", ")",
    "-bordercolor", BG, "-border", "0x8", "-background", BG, "-gravity", "center", "-append", "-bordercolor", BG, "-border", "20x0", col);
  return col;
});
im(...cols, "-background", BG, "+append", "-bordercolor", BG, "-border", "20", join(DELIV, "comparativo.png"));
console.log("wrote", join(DELIV, "comparativo.png"));

// Small-screen check: each test frame at 270 px wide (a phone feed thumbnail).
im(...PROPOSAL_IDS.map((pid) => join(OUT, `scene-${pid}.png`)), "-resize", "270x", "-bordercolor", BG, "-border", "6", "+append", join(DELIV, "teste-tela-pequena.png"));
console.log("wrote", join(DELIV, "teste-tela-pequena.png"));
