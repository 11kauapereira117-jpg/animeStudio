/**
 * Motor Tel RTR V1 — raiz Remotion. As cenas são geradas aqui mesmo, a partir do elenco, da história
 * e dos tempos da narração (os mesmos que o validador conferiu no build).
 */
import { Composition } from "remotion";
import { buildCast } from "../engine/cast";
import { buildProduction, type Timings } from "../engine/production";
import { bilheteStory, DURATION } from "../story/bilhete";
import timingsJson from "../public/timings.json";
import { TelVideo } from "./TelVideo";

const timings = timingsJson as unknown as Timings;
const production = buildProduction(bilheteStory(timings), buildCast(), timings, { duration: DURATION });

export const RemotionRoot = () => (
  <Composition
    id="TelBilhete"
    component={TelVideo}
    durationInFrames={Math.round(production.duration * production.fps)}
    fps={production.fps}
    width={production.width}
    height={production.height}
    defaultProps={{ production, narration: "narration.wav" }}
  />
);
