/** Self-test of the timing and captions modules (no audio, no render):  npx tsx src/episode/selftest.ts */
import { parseSrt, wordTimes, resolveTime, toSrt } from "./timing";
import assert from "node:assert";
const srt = "\uFEFF1\r\n00:00:01.000 --> 00:00:02,500\r\n<i>Olá</i> mundo\r\n\r\n2\r\n00:00:03,000 --> 00:00:04,000\r\nTudo bem?\r\n";
const cues = parseSrt(srt);
assert.equal(cues.length, 2); assert.equal(cues[0]!.text, "Olá mundo"); assert.equal(cues[0]!.end, 2.5);
const words = wordTimes(cues);
assert.equal(words.length, 4);
const k = { cues, words, scenes: { s1: { start: 0, end: 3 } }, duration: 5 };
assert.equal(resolveTime("c2", k), 3); assert.equal(resolveTime("c1.end", k), 2.5);
assert.equal(resolveTime("c2:2", k), words[3]!.start); assert.equal(resolveTime("w1", k), 1);
assert.equal(resolveTime("s1.end-0.5", k), 2.5); assert.equal(resolveTime("0:04.5", k), 4.5); assert.equal(resolveTime("end", k), 5);
assert.deepEqual(parseSrt(toSrt(cues)).map((c) => c.text), cues.map((c) => c.text));
assert.throws(() => resolveTime("c9", k));
console.log("timing ok", words.map((w) => `${w.text}@${w.start.toFixed(2)}-${w.end.toFixed(2)}`).join(" "));

// captions: 2–4 words, one line at the smallest size, never ending on a little word that fits the next
import { chunkWords, layoutCaption, placeCaption } from "./captions";
const ws = wordTimes(parseSrt("1\n00:00:00,000 --> 00:00:04,000\nEle tenta acenar de um jeito descolado e quase cai no meio-fio!\n"));
const groups = chunkWords(ws);
for (const g of groups) assert.ok(g.words.length >= 1 && g.words.length <= 4, "2–4 words");
for (const g of groups.slice(0, -1)) assert.ok(!/^(de|e|no|um|a|o)$/i.test(g.words[g.words.length - 1]!.text) || layoutCaption(g).lines.length === 1);
for (let i = 1; i < groups.length; i++) assert.ok(groups[i]!.start >= groups[i - 1]!.end - 1e-9, "no overlap");
const lay = layoutCaption(groups[0]!);
assert.equal(placeCaption(lay, [{ x0: 0, x1: 1080, y0: 1200, y1: 1500 }], undefined), "high", "moves off a face in the low zone");
console.log("captions ok", groups.map((g) => g.words.map((w) => w.text).join(" ")).join(" | "));
