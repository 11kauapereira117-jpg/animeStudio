/**
 * Episódio "A cidade que dorme à meia-noite" — versão limpa (sem narração, música ou legendas), nas
 * duas línguas oficiais: cada uma segue a sua narração (story/meianoite.ts).
 */
import { AbsoluteFill } from "remotion";
import { buildMixedCast } from "../engine/cast";
import { postFrame } from "../engine/post";
import { type Production, buildProduction } from "../engine/production";
import { shotKindAt } from "../engine/look";
import { type Episode, MEIANOITE_CAST, type Lang, meianoiteEpisode } from "../story/meianoite";
import { TelSequence } from "./TelSequence";

const cache: Partial<Record<Lang, { ep: Episode; prod: Production }>> = {};
export function meianoite(lang: Lang) {
  if (!cache[lang]) {
    const ep = meianoiteEpisode(lang);
    cache[lang] = { ep, prod: buildProduction(ep.stories, buildMixedCast(MEIANOITE_CAST), ep.timings, { duration: ep.duration }) };
  }
  return cache[lang]!;
}

function MeiaNoite({ lang }: { lang: Lang }) {
  const { ep, prod } = meianoite(lang);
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
}
export const MeiaNoiteVideo = () => <MeiaNoite lang="pt" />;
export const MeiaNoiteVideoDE = () => <MeiaNoite lang="de" />;
