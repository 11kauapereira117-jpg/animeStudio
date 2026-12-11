/**
 * Episódio "O gato com manteiga" — versão limpa (sem narração, música ou legendas). A produção é
 * montada a partir do roteiro (story/gato.ts), igual ao build que o validador conferiu; cada quadro
 * recebe o acabamento do episódio (engine/post.ts: pão nas costas, giro, cópias dos gatos, luzes).
 */
import { AbsoluteFill } from "remotion";
import { buildMixedCast } from "../engine/cast";
import { postFrame } from "../engine/post";
import { buildProduction } from "../engine/production";
import { shotKindAt } from "../engine/look";
import { DURATION, GATO, GATO_CAST, TIMINGS } from "../story/gato";
import { TelSequence } from "./TelSequence";

export const gatoProduction = buildProduction(GATO.stories, buildMixedCast(GATO_CAST), TIMINGS, { duration: DURATION });

const scenes = Object.entries(gatoProduction.sceneTimes);
function post(raw: string, t: number): string {
  const sc = scenes.find(([, v]) => t >= v.start && t < v.end) ?? scenes[scenes.length - 1];
  return postFrame(raw, { fx: GATO.fx[sc[0]], t: t - sc[1].start, kind: shotKindAt(gatoProduction.shots, t), chars: gatoProduction.chars });
}

export function GatoVideo() {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <TelSequence production={gatoProduction} post={post} />
    </AbsoluteFill>
  );
}
