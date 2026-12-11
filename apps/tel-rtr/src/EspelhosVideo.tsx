/**
 * Episódio "Os espelhos mostram o amanhã" — versão limpa (sem narração, música ou legendas).
 * A produção é montada aqui a partir do roteiro (story/espelhos.ts), igual ao build que o validador
 * conferiu; cada quadro recebe o acabamento dos espelhos (engine/post.ts).
 */
import { AbsoluteFill } from "remotion";
import { buildCast } from "../engine/cast";
import { postFrame } from "../engine/post";
import { buildProduction } from "../engine/production";
import { shotKindAt } from "../engine/look";
import { DURATION, ESPELHOS, ESPELHOS_CAST, TIMINGS } from "../story/espelhos";
import { TelSequence } from "./TelSequence";

export { ESPELHOS_CAST };
export const espelhosProduction = buildProduction(ESPELHOS.stories, buildCast({}, ESPELHOS_CAST), TIMINGS, { duration: DURATION });

const scenes = Object.entries(espelhosProduction.sceneTimes);
function post(raw: string, t: number): string {
  const sc = scenes.find(([, v]) => t >= v.start && t < v.end) ?? scenes[scenes.length - 1];
  return postFrame(raw, { fx: ESPELHOS.fx[sc[0]], t: t - sc[1].start, kind: shotKindAt(espelhosProduction.shots, t), chars: espelhosProduction.chars });
}

export function EspelhosVideo() {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <TelSequence production={espelhosProduction} post={post} />
    </AbsoluteFill>
  );
}
