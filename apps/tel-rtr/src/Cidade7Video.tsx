/**
 * "Sobrevivendo 7 dias numa cidade abandonada — ep. 1": vídeo deitado 1920×1080, versão limpa (sem
 * vozes, música ou efeitos: o mixer põe o som depois). A tela 16:9 vale só durante a montagem.
 */
import { AbsoluteFill } from "remotion";
import { buildMixedCast } from "../engine/cast";
import { postFrame } from "../engine/post";
import { type Production, buildProduction } from "../engine/production";
import { shotKindAt } from "../engine/look";
import { VIEW, setViewport } from "../engine/viewport";
import { CIDADE7_CAST, type Episode, VH, VW, cidade7Episode } from "../story/cidade7";
import { TelSequence } from "./TelSequence";

let cache: { ep: Episode; prod: Production } | null = null;
export function cidade7() {
  if (!cache) {
    const old = { ...VIEW };
    setViewport(VW, VH);
    const ep = cidade7Episode();
    cache = { ep, prod: buildProduction(ep.stories, buildMixedCast(CIDADE7_CAST), ep.timings, { duration: ep.duration }) };
    setViewport(old.w, old.h);
  }
  return cache;
}

export const Cidade7Video = () => {
  const { ep, prod } = cidade7();
  const scenes = Object.entries(prod.sceneTimes);
  const post = (raw: string, t: number) => {
    const sc = scenes.find(([, v]) => t >= v.start && t < v.end) ?? scenes[scenes.length - 1];
    return postFrame(raw, { fx: ep.fx[sc[0]], t: t - sc[1].start, kind: shotKindAt(prod.shots, t), chars: prod.chars });
  };
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <TelSequence production={prod} post={post} />
    </AbsoluteFill>
  );
};
