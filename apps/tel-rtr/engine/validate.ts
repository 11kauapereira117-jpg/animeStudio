/**
 * Motor Tel RTR V1 — validador automático. Confere, quadro a quadro, os problemas do motor antigo:
 *  - tremedeira (câmera com aceleração brusca dentro de um plano, quadro sacudindo);
 *  - personagens grandes demais / pequenos demais (preenchimento do quadro por tipo de plano);
 *  - cabeça/cabelo cortado pela borda e rosto atrás da legenda;
 *  - coadjuvante pequeno (mesma escala para todos; nos planos a dois, os dois visíveis e grandes);
 *  - cenário repetido (planos seguidos iguais, um cenário dominando o vídeo);
 *  - legenda fora de sincronia (cada legenda começa numa palavra narrada; sem sobreposição; dentro do áudio);
 *  - ritmo de corte (duração média dos planos perto das referências).
 */
import { type CompiledScene, actorPlacement, anchorPosition, apply, cameraAt, frameCount, viewMatrix } from "@anime-studio/core";
import { prepareScene } from "@anime-studio/rigid";
import type { Production, Timings } from "./production";
import { SHOT_SPEC } from "./shots";

export interface Issue {
  level: "erro" | "aviso";
  check: string;
  at?: number;
  msg: string;
}

import { SUBTITLE_TOP } from "./validate.constants";
export { SUBTITLE_TOP };

export interface ValidateOptions {
  /** Atores que são reflexo (desenhados só dentro de um espelho): fora das checagens de quadro e escala. */
  reflections?: string[];
  /** Animais (outra espécie, outra escala): fora só da checagem de escala única. */
  animals?: string[];
  /** Sem legendas (vídeo limpo): pula as checagens de legenda. */
  noSubtitles?: boolean;
}

export async function validateProduction(p: Production, timings: Timings, audioDuration: number, opts: ValidateOptions = {}): Promise<{ issues: Issue[]; stats: Record<string, unknown> }> {
  const issues: Issue[] = [];
  const refl = new Set(opts.reflections ?? []);
  const hOf = (id: string) => (p.heights[p.chars?.[id] ?? id] ?? p.heights[id] ?? 0) * ((p.scales?.[id] ?? 1.3) / 1.3);
  const add = (level: Issue["level"], check: string, msg: string, at?: number) => issues.push({ level, check, msg, ...(at !== undefined ? { at: +at.toFixed(2) } : {}) });

  const compiled: Record<string, CompiledScene> = {};
  for (const [id, s] of Object.entries(p.scenes)) compiled[id] = await prepareScene(s.doc, s.assets as never);
  const sceneStart: Record<string, number> = {};
  let acc = 0;
  for (const sh of p.sequence.shots) {
    sceneStart[sh.scene] = acc;
    acc += sh.duration ?? p.scenes[sh.scene].doc.duration;
  }
  if (Math.abs(acc - p.duration) > 1e-3) add("erro", "duração", `sequência soma ${acc.toFixed(2)} s, esperado ${p.duration} s`);

  // --- escala única (coadjuvante nunca menor que o protagonista)
  const scales = new Set(Object.values(p.scenes).flatMap((s) => (s.doc.actors ?? []).filter((a) => !refl.has(a.id) && !(opts.animals ?? []).includes(a.character ?? a.id)).map((a) => a.scale ?? 1)));
  if (scales.size > 1) add("erro", "escala", `atores com escalas diferentes: ${[...scales].join(", ")}`);

  // --- tremedeira e enquadramento, quadro a quadro
  const fps = p.fps;
  let worstAccel = 0;
  let worstAccelAt = 0;
  let worstZoomDrift = 0;
  let worstFace = { a: 0, at: 0, who: "", label: "" };
  const fills: { label: string; kind: string; fill: number }[] = [];
  for (const shot of p.shots) {
    const sc = compiled[shot.scene];
    const t0 = shot.at - sceneStart[shot.scene];
    const t1 = shot.end - sceneStart[shot.scene];
    const n = Math.max(1, Math.round((t1 - t0) * fps));
    const cams = Array.from({ length: n }, (_, i) => cameraAt(sc, t0 + (i + 0.5) / fps));
    // aceleração da câmera em px de tela (ignorando o "punch" de reação, que é intencional)
    // tremedeira = mudança brusca da velocidade do quadro em px de TELA (movimento do centro × zoom)
    // e do ritmo do zoom; o "punch" de reação (pulso de zoom intencional) fica de fora.
    const punches = ((sc as unknown as { doc?: unknown }) && (p.scenes[shot.scene].doc.script as { at: number; action: string; punch?: number }[]).filter((a) => a.action === "camera" && a.punch).map((a) => a.at)) ?? [];
    // tremor intencional (ação "shake": o estouro dos espelhos) também fica de fora
    const shakes = (p.scenes[shot.scene].doc.script as { at: number; action: string; duration?: number }[]).filter((a) => a.action === "shake").map((a) => [a.at, a.duration ?? 0.5] as [number, number]);
    for (let i = 2; i < n; i++) {
      const tt = t0 + (i + 0.5) / fps;
      if (punches.some((pt) => tt >= pt - 0.05 && tt <= pt + 0.6)) continue;
      if (shakes.some(([a, d]) => tt >= a - 0.05 && tt <= a + d + 0.1)) continue;
      const v = (j: number) => [(cams[j].x - cams[j - 1].x) * cams[j].zoom, (cams[j].y - cams[j - 1].y) * cams[j].zoom];
      const [v1x, v1y] = v(i), [v0x, v0y] = v(i - 1);
      const zAcc = Math.abs(Math.log(cams[i].zoom / cams[i - 1].zoom) - Math.log(cams[i - 1].zoom / cams[i - 2].zoom)) * p.height;
      const a = Math.max(Math.hypot(v1x - v0x, v1y - v0y), zAcc);
      if (a > worstAccel) {
        worstAccel = a;
        worstAccelAt = shot.at + i / fps;
      }
    }
    // mudança de tamanho involuntária: o zoom só pode variar de leve dentro de um plano (push-in ≤ 5%)
    const zs = cams.map((c) => c.zoom);
    const zr = Math.max(...zs) / Math.min(...zs);
    if (zr > 1.05 && !shot.move) add("erro", "mudança de tamanho", `${shot.label}: zoom varia ${((zr - 1) * 100).toFixed(1)}% dentro do plano`, shot.at);
    worstZoomDrift = Math.max(worstZoomDrift, zr - 1);
    if (shot.kind === "inserto" || shot.kind === "detalhe") continue;
    // tremor do personagem na TELA: aceleração do rosto quadro a quadro (pega tremedeira de rig/câmera)
    for (const id of shot.on) {
      const pts = Array.from({ length: n }, (_, i) => {
        const tt = t0 + (i + 0.5) / fps;
        return apply(viewMatrix(sc, cams[i]), anchorPosition(sc, id, "face", tt));
      });
      for (let i = 2; i < n; i++) {
        const a = Math.hypot(pts[i][0] - 2 * pts[i - 1][0] + pts[i - 2][0], pts[i][1] - 2 * pts[i - 1][1] + pts[i - 2][1]);
        if (a > worstFace.a) worstFace = { a, at: shot.at + i / fps, who: id, label: shot.label };
      }
    }
    // preenchimento, cabeça cortada, rosto sobre a legenda — no começo, meio e fim do plano
    for (const f of [0.08, 0.5, 0.92]) {
      const t = t0 + (t1 - t0) * f;
      const cam = cameraAt(sc, t);
      const view = viewMatrix(sc, cam);
      for (const id of shot.on) {
        const top = apply(view, anchorPosition(sc, id, "top", t));
        const face = apply(view, anchorPosition(sc, id, "face", t));
        const feet = apply(view, apply(actorPlacement(sc.actors.find((a) => a.id === id)!, t), [0, 0]));
        const fill = (hOf(id) * cam.zoom) / p.height;
        const at = shot.at + (t1 - t0) * f;
        if (f === 0.5) fills.push({ label: shot.label, kind: shot.kind, fill: +fill.toFixed(2) });
        const spec = SHOT_SPEC[shot.kind];
        const main = id === shot.on[0];
        if (shot.kind === "olhos") continue;
        if (main && (fill < spec.minFill - 0.02 || fill > spec.maxFill + 0.02))
          add("erro", "tamanho", `${shot.label}: ${id} ocupa ${(fill * 100).toFixed(0)}% da altura (esperado ${spec.minFill * 100}–${spec.maxFill * 100}%)`, at);
        if (top[1] < 24) add("erro", "corte de cabeça", `${shot.label}: topo da cabeça de ${id} fora do quadro (y=${top[1].toFixed(0)})`, at);
        if (face[0] < 60 || face[0] > p.width - 60) add(main ? "erro" : "aviso", "fora do quadro", `${shot.label}: rosto de ${id} na borda (x=${face[0].toFixed(0)})`, at);
        if (main && (shot.kind === "close" || shot.kind === "medio") && face[1] > SUBTITLE_TOP - 80)
          add("erro", "rosto x legenda", `${shot.label}: rosto de ${id} em y=${face[1].toFixed(0)}, atrás da legenda`, at);
        if (shot.kind === "dois" && fill < 0.45) add("erro", "coadjuvante pequeno", `${shot.label}: ${id} com ${(fill * 100).toFixed(0)}%`, at);
        if ((shot.kind === "geral" || shot.kind === "inteiro") && main && feet[1] > p.height - 20) add("aviso", "pés cortados", `${shot.label}: pés de ${id} fora do quadro`, at);
        // V1.2: nos planos abertos o corpo todo cabe — mãos, cabeça e pés dentro do quadro
        if (shot.kind === "geral" || shot.kind === "inteiro" || shot.kind === "dois") {
          const parts: [string, number[]][] = [["cabeça", top], ["pés", feet], ...(["hand", "handB"] as const).map((k) => [k === "hand" ? "mão" : "outra mão", apply(view, anchorPosition(sc, id, k, t))] as [string, number[]])];
          for (const [name, pt] of parts) {
            const cutY = shot.kind === "dois" ? name === "pés" : false; // a dois: do joelho para cima, os pés podem sair
            if (cutY) continue;
            if (pt[0] < 8 || pt[0] > p.width - 8 || pt[1] < 8 || pt[1] > p.height - 8) add("erro", "membro cortado", `${shot.label}: ${name} de ${id} fora do quadro (${pt[0].toFixed(0)}, ${pt[1].toFixed(0)})`, at);
          }
        }
      }
      // V1.2: ninguém "meio dentro" do quadro — quem não é do plano fica fora; quem é, fica inteiro na largura
      for (const a of sc.actors) {
        if (refl.has(a.id) || shot.kind === "olhos") continue;
        const xs = (["face", "hand", "handB", "top"] as const).map((k) => apply(view, anchorPosition(sc, a.id, k, t))[0]);
        const ft = apply(view, apply(actorPlacement(a, t), [0, 0]))[0];
        const pad = 0.1 * hOf(a.id) * cam.zoom;
        const x0 = Math.min(...xs, ft) - pad, x1 = Math.max(...xs, ft) + pad;
        const inside = x0 >= 0 && x1 <= p.width, outside = x1 <= 0 || x0 >= p.width;
        if (!inside && !outside && shot.kind !== "close" && shot.kind !== "medio")
          add(shot.on.includes(a.id) ? "erro" : "aviso", "personagem cortado na borda", `${shot.label}: ${a.id} cortado pela borda (x ${x0.toFixed(0)}–${x1.toFixed(0)})`, shot.at + (t1 - t0) * f);
      }
    }
  }
  if (worstFace.a > 14) add("aviso", "tremor do personagem", `${worstFace.label}: rosto de ${worstFace.who} acelera ${worstFace.a.toFixed(1)} px/quadro² na tela`, worstFace.at);
  if (worstAccel > 4) add("erro", "tremedeira", `câmera acelera ${worstAccel.toFixed(1)} px/quadro² dentro de um plano`, worstAccelAt);

  // --- cenário repetido e ritmo
  for (let i = 1; i < p.shots.length; i++) {
    const a = p.shots[i - 1], b = p.shots[i];
    if (a.scene === b.scene && a.kind === b.kind && a.on.join() === b.on.join() && Math.abs(a.zoom - b.zoom) < 0.15 && Math.abs(a.x - b.x) < 80)
      add("erro", "plano repetido", `"${a.label}" e "${b.label}" mostram o mesmo quadro`, b.at);
  }
  const perSet: Record<string, number> = {};
  for (const s of p.shots) perSet[s.scene] = (perSet[s.scene] ?? 0) + (s.end - s.at);
  if (Object.keys(perSet).length < 3) add("erro", "cenários", `só ${Object.keys(perSet).length} cenários`);
  for (const [k, v] of Object.entries(perSet)) if (v / p.duration > 0.6) add("aviso", "cenário dominante", `${k} ocupa ${((v / p.duration) * 100).toFixed(0)}% do vídeo`);
  const lens = p.shots.map((s) => s.end - s.at);
  const mean = lens.reduce((a, b) => a + b, 0) / lens.length;
  if (p.shots.length < 8) add("erro", "planos", `${p.shots.length} planos (mínimo 8)`);
  if (mean > 3.5 || mean < 0.9) add("aviso", "ritmo", `plano médio de ${mean.toFixed(2)} s (referências: 2,1–3,3 s)`);
  const tooShort = p.shots.filter((s) => s.end - s.at < 0.45);
  for (const s of tooShort) add("aviso", "ritmo", `plano curto demais (${(s.end - s.at).toFixed(2)} s): ${s.label}`, s.at);

  // --- legendas x narração
  if (!opts.noSubtitles) {
  const words = timings.lines.flatMap((l) => l.words);
  const starts = new Set(words.map((w) => w.start));
  const subWords = p.subtitles.reduce((n, s) => n + s.text.split(" ").length, 0);
  if (subWords !== words.length) add("erro", "legenda", `${subWords} palavras na legenda, ${words.length} na narração`);
  p.subtitles.forEach((s, i) => {
    if (!starts.has(s.start)) add("erro", "sincronia", `legenda "${s.text}" não começa numa palavra narrada`, s.start);
    if (s.text.split(" ").length > 2) add("erro", "legenda", `"${s.text}" tem mais de 2 palavras`, s.start);
    if (s.end - s.start < 0.12) add("aviso", "legenda", `"${s.text}" fica só ${((s.end - s.start) * 1000).toFixed(0)} ms`, s.start);
    if (i && s.start < p.subtitles[i - 1].end - 1e-6) add("erro", "sincronia", `"${s.text}" sobrepõe "${p.subtitles[i - 1].text}"`, s.start);
    if (s.end > audioDuration + 0.05) add("erro", "sincronia", `"${s.text}" termina depois do áudio`, s.start);
  });
  }
  if (audioDuration > p.duration + 0.05) add("erro", "áudio", `narração (${audioDuration.toFixed(2)} s) maior que o vídeo (${p.duration} s)`);
  void frameCount;

  return {
    issues,
    stats: {
      duration: p.duration,
      shots: p.shots.length,
      meanShot: +mean.toFixed(2),
      sets: perSet,
      worstCameraAccel: +worstAccel.toFixed(2),
      worstZoomDriftPct: +(worstZoomDrift * 100).toFixed(1),
      worstFaceAccel: { px: +worstFace.a.toFixed(1), at: +worstFace.at.toFixed(2), who: worstFace.who, shot: worstFace.label },
      fills,
      subtitles: p.subtitles.length,
    },
  };
}
