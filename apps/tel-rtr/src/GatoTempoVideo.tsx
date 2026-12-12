/**
 * "O Gato Que Conseguia Voltar o Tempo" (Mundo do Teo): vídeo vertical 1080×1920, versão limpa (sem som
 * e sem legenda: o mixer põe vozes, trilha, efeitos e legendas depois).
 */
import { AbsoluteFill } from "remotion";
import { buildMixedCast } from "../engine/cast";
import { postFrame } from "../engine/post";
import { type Production, buildProduction } from "../engine/production";
import { shotKindAt } from "../engine/look";
import { GATOTEMPO_CAST, type Episode, gatotempoEpisode } from "../story/gatotempo";
import { TelSequence } from "./TelSequence";

let cache: { ep: Episode; prod: Production } | null = null;
export function gatotempo() {
  if (!cache) {
    const ep = gatotempoEpisode();
    cache = { ep, prod: buildProduction(ep.stories, buildMixedCast(GATOTEMPO_CAST), ep.timings, { duration: ep.duration }) };
  }
  return cache;
}

export const GatoTempoVideo = () => {
  const { ep, prod } = gatotempo();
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
