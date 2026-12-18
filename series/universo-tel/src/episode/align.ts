/**
 * Writes narracao.srt from the narration and texto.txt (one subtitle per line, in order), when the
 * voice tool gives no subtitles — or to renumber them as the script expects (c1 … cN = the lines).
 *
 *   npx tsx src/episode/align.ts episodes/<id> [audio=narracao.mp3|wav] [--force]
 */
import { existsSync, writeFileSync } from "node:fs";
import { decodeAudio, SAMPLE_RATE } from "@anime-studio/cli";
import { voicedSegments } from "@anime-studio/lipsync";
import { monoOf } from "./audio";
import { alignLines, readLines, toSrt } from "./timing";

const dir = process.argv[2]!;
const audio = process.argv.slice(3).find((a) => !a.startsWith("--")) ?? ["narracao.wav", "narracao.mp3"].find((f) => existsSync(`${dir}/${f}`));
if (!audio) throw new Error(`no narration in ${dir}`);
const out = `${dir}/narracao.srt`;
if (existsSync(out) && !process.argv.includes("--force")) throw new Error(`${out} exists (use --force to replace it)`);
const mono = monoOf(await decodeAudio(`${dir}/${audio}`));
const voiced = voicedSegments(mono, SAMPLE_RATE, { minGap: 0.08 });
const cues = alignLines(readLines(`${dir}/texto.txt`), voiced);
writeFileSync(out, toSrt(cues));
const dur = mono.length / SAMPLE_RATE;
console.log(`${cues.length} subtitles over ${dur.toFixed(2)} s (${voiced.length} voiced segments) → ${out}`);
for (const c of cues) console.log(`  c${c.index}\t${c.start.toFixed(2)}–${c.end.toFixed(2)}\t${c.text}`);
