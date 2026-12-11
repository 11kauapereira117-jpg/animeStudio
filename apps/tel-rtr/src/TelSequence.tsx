/**
 * Motor Tel RTR V1.1 — a sequência de cenas do motor, rasterizada quadro a quadro com a correção de
 * desenho de `engine/svgfix.ts`. Mesmo método do `raster` do @anime-studio/remotion (o quadro só é
 * capturado depois que a imagem inteira foi decodificada e desenhada), com o SVG corrigido antes.
 */
import { compileSequence, evaluateSequence, frameToSVG } from "@anime-studio/core";
import { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import type { Production } from "../engine/production";
import { gradeFrameSvg, shotKindAt } from "../engine/look";
import { fixFrameSvg } from "../engine/svgfix";

/** `post`: acabamento próprio do quadro (o episódio dos espelhos usa engine/post.ts); sem ele, o padrão. */
export function TelSequence({ production, post }: { production: Production; post?: (raw: string, t: number) => string }) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const seq = useMemo(() => compileSequence(production.sequence, { scenes: production.scenes as never }), [production]);
  const svg = useMemo(() => {
    const raw = frameToSVG(evaluateSequence(seq, frame / fps));
    return post ? post(raw, frame / fps) : gradeFrameSvg(fixFrameSvg(raw), shotKindAt(production.shots, frame / fps));
  }, [seq, frame, fps, production, post]);
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const handle = delayRender(`Tel RTR: quadro ${frame}`);
    let done = false;
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    const finish = () => {
      if (done) return;
      done = true;
      URL.revokeObjectURL(url);
      continueRender(handle);
    };
    const img = new Image();
    img.src = url;
    img
      .decode()
      .then(() => {
        const c = ref.current;
        if (done || !c) return;
        const k = window.devicePixelRatio || 1;
        const w = Math.round(width * k), h = Math.round(height * k);
        if (c.width !== w) c.width = w;
        if (c.height !== h) c.height = h;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        if (!ctx) throw new Error("sem contexto 2D");
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        ctx.getImageData(0, 0, 1, 1);
        requestAnimationFrame(() => requestAnimationFrame(finish));
      })
      .catch((e: unknown) => {
        if (!done) cancelRender(new Error(`quadro ${frame}: ${e instanceof Error ? e.message : String(e)}`));
      });
    return finish;
  }, [svg, width, height, frame]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
}
