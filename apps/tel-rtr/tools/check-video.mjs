#!/usr/bin/env node
/**
 * Motor Tel RTR V1 — verificação do MP4 final (ffprobe/ffmpeg, local):
 * duração, resolução, fps, nº de quadros, faixa de áudio, volume, quadros pretos, quadros congelados
 * e se a narração do arquivo bate com os tempos usados nas legendas.
 *   node apps/tel-rtr/tools/check-video.mjs apps/tel-rtr/out/tel-rtr-bilhete.mp4
 * Versão limpa (V1.1, sem narração/música/legendas): `--clean` exige que NÃO haja faixa de áudio
 * e pula as verificações de voz.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const file = process.argv[2];
const clean = process.argv.includes("--clean");
const APP = join(dirname(fileURLToPath(import.meta.url)), "..");
const run = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26 });
/** Roda o ffmpeg e devolve o log (os filtros de análise escrevem no stderr). */
const ffmpegLog = (args) => {
  const r = spawnSync("ffmpeg", args, { encoding: "utf8", maxBuffer: 1 << 26 });
  return (r.stderr ?? "") + (r.stdout ?? "");
};

const probe = JSON.parse(run("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-count_frames", "-of", "json", file]));
const v = probe.streams.find((s) => s.codec_type === "video");
const a = probe.streams.find((s) => s.codec_type === "audio");
const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

const dur = Number(probe.format.duration);
check("duração ≈ 20 s", Math.abs(dur - 20) < 0.1, `${dur.toFixed(3)} s`);
check("resolução 1080×1920", v.width === 1080 && v.height === 1920, `${v.width}×${v.height}`);
const [n, d] = v.r_frame_rate.split("/").map(Number);
check("30 fps", Math.abs(n / d - 30) < 0.01, `${(n / d).toFixed(2)} fps`);
check("600 quadros", Number(v.nb_read_frames) === 600, `${v.nb_read_frames} quadros`);
if (clean) {
  check("sem faixa de áudio (versão limpa)", !a, a ? `tem áudio: ${a.codec_name}` : "nenhuma faixa de áudio");
} else {
  check("faixa de áudio", !!a, a ? `${a.codec_name} ${a.sample_rate} Hz ${a.channels} canal(is)` : "sem áudio");

  const vol = ffmpegLog(["-hide_banner", "-i", file, "-af", "volumedetect", "-vn", "-f", "null", "-"]);
  const mean = Number(/mean_volume: (-?[\d.]+)/.exec(vol)?.[1]);
  const max = Number(/max_volume: (-?[\d.]+)/.exec(vol)?.[1]);
  check("áudio audível sem estourar", mean > -35 && max <= 0, `média ${mean} dB, pico ${max} dB`);

  // fala presente onde a legenda diz que há fala (silencedetect contra timings.json)
  const timings = JSON.parse(readFileSync(join(APP, "public", "timings.json"), "utf8"));
  const sil = ffmpegLog(["-hide_banner", "-i", file, "-af", "silencedetect=noise=-40dB:d=0.25", "-vn", "-f", "null", "-"]);
  const silences = [...sil.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  let speechInSilence = 0;
  for (const line of timings.lines) for (const w of line.words) {
    const mid = (w.start + w.end) / 2;
    if (silences.some(([s, e]) => mid > s + 0.05 && mid < e - 0.05)) speechInSilence++;
  }
  const words = timings.lines.reduce((k, l) => k + l.words.length, 0);
  check("narração onde a legenda aparece", speechInSilence === 0, `${words - speechInSilence}/${words} palavras com voz no instante da legenda`);
  const firstVoice = silences.length && silences[0][0] < 0.05 ? silences[0][1] : 0;
  check("voz começa junto da 1ª legenda", Math.abs(firstVoice - timings.lines[0].words[0].start) < 0.15, `voz em ${firstVoice.toFixed(2)} s, legenda em ${timings.lines[0].words[0].start.toFixed(2)} s`);

}

const black = ffmpegLog(["-hide_banner", "-i", file, "-vf", "blackdetect=d=0.2:pix_th=0.08", "-an", "-f", "null", "-"]);
const blacks = [...black.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)].map((m) => `${m[1]}–${m[2]}`);
check("sem tela preta", blacks.length === 0, blacks.length ? blacks.join(", ") : "nenhum trecho preto ≥ 0,2 s");
const frz = ffmpegLog(["-hide_banner", "-i", file, "-vf", "freezedetect=n=0.0005:d=1.2", "-an", "-f", "null", "-"]);
const freezes = [...frz.matchAll(/freeze_start: ([\d.]+)[\s\S]*?freeze_end: ([\d.]+)/g)].map((m) => `${m[1]}–${m[2]}`);
check("sem quadro congelado ≥ 1,2 s", freezes.length === 0, freezes.length ? freezes.join(", ") : "nenhum");

// estabilidade: diferença média entre quadros vizinhos dentro dos planos (picos só nos cortes)
const sc = ffmpegLog(["-hide_banner", "-i", file, "-vf", "select='gt(scene,0.25)',showinfo", "-an", "-f", "null", "-"]);
const cuts = [...sc.matchAll(/pts_time:([\d.]+)/g)].map((m) => Number(m[1]));
check("cortes detectados ≥ 8", cuts.length >= 8, `${cuts.length} cortes: ${cuts.map((c) => c.toFixed(2)).join(" ")}`);

const report = { file, results, ok: results.every((r) => r.ok) };
writeFileSync(file.replace(/\.mp4$/, ".check.json"), JSON.stringify(report, null, 1));
for (const r of results) console.log(`${r.ok ? "OK  " : "FALHA"} ${r.name}: ${r.detail}`);
console.log(report.ok ? "vídeo aprovado" : "vídeo com falhas");
process.exit(report.ok ? 0 : 1);
