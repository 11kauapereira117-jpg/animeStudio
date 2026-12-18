/**
 * The Stage 2 board of proposal D: a frame of the 8-second test (9:16) beside D's pose sheet, plus
 * the hand-pose and emotion sheets as their own images. Reuses what the other scripts rendered:
 *   npx tsx src/poses.ts D; npx tsx src/acting/sheets.ts hands tel; npx tsx src/acting/sheets.ts emotions tel;
 *   npx tsx src/video.ts   (out/test8s/frames/)
 *   npx tsx src/boardD.ts [frame=100]   → deliverables/proposta-D.png, maos-D.png, emocoes-D.png
 * (needs ImageMagick `convert`)
 */
import { execFileSync } from "node:child_process";
import { copyFileSync } from "node:fs";
import { join } from "node:path";
import { PROPOSALS } from "./proposals";

const OUT = join(import.meta.dirname, "..", "out"), DELIV = join(import.meta.dirname, "..", "deliverables");
const im = (...args: string[]) => execFileSync("convert", args);
const BG = "#f6f0e4", INK = "#2a2738";
const p = PROPOSALS.D;
const frames = (process.argv[2] ?? "100").split(",").map((f) => join(OUT, "test8s", "frames", `f${String(+f).padStart(3, "0")}.png`));

im("-size", "1960x170", `xc:${BG}`, "-fill", INK, "-font", "DejaVu-Sans-Bold", "-pointsize", "54", "-annotate", "+40+80", p.title,
  "-font", "DejaVu-Sans", "-pointsize", "28", "-fill", "#5a4a3a", "-annotate", "+40+135", p.subtitle, join(OUT, "head-D.png"));
im(...frames.flatMap((f) => ["(", f, "-resize", "x1600", ")"]), "(", join(OUT, "poses-D.png"), "-resize", "x1600", ")",
  "-bordercolor", BG, "-border", "10", "-background", BG, "-gravity", "center", "+append", "-bordercolor", BG, "-border", "20", join(OUT, "body-D.png"));
im(join(OUT, "head-D.png"), join(OUT, "body-D.png"), "-background", BG, "-gravity", "west", "-append", join(DELIV, "proposta-D.png"));
copyFileSync(join(OUT, "hands-tel-D.png"), join(DELIV, "maos-D.png"));
copyFileSync(join(OUT, "emotions-tel-D.png"), join(DELIV, "emocoes-D.png"));
console.log("wrote", join(DELIV, "proposta-D.png"), "maos-D.png", "emocoes-D.png");
