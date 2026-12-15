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
import { EspelhosVideo, espelhosProduction } from "./EspelhosVideo";
import { GatoVideo, gatoProduction } from "./GatoVideo";
import { MeiaNoiteVideo, MeiaNoiteVideoDE, meianoite } from "./MeiaNoiteVideo";
import { Cidade7Video, cidade7 } from "./Cidade7Video";
import { GatoTempoVideo, gatotempo } from "./GatoTempoVideo";
import { MaquinaVideo, maquina } from "./MaquinaVideo";
import { DancaVideo, danca } from "./DancaVideo";
import { EmpurraVideo } from "./empurra/EmpurraVideo";
import { PetroleoVideo, PETROLEO_FRAMES } from "./petroleo/PetroleoVideo";

const timings = timingsJson as unknown as Timings;
const production = buildProduction(bilheteStory(timings), buildCast(), timings, { duration: DURATION });

const meta = { durationInFrames: Math.round(production.duration * production.fps), fps: production.fps, width: production.width, height: production.height };

export const RemotionRoot = () => (
  <>
    {/* Prévia de 5 s: personagem empurra o carro (kit + carro HD), câmera/legenda/áudio no Remotion. */}
    <Composition id="Petroleo" component={PetroleoVideo} durationInFrames={PETROLEO_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EmpurraPrevia" component={EmpurraVideo} durationInFrames={150} fps={30} width={1080} height={1920} />
    {/* Versão completa: animação + narração + legendas + cartelas. */}
    <Composition id="TelBilhete" component={TelVideo} {...meta} defaultProps={{ production, narration: "narration.wav" }} />
    {/* Versão limpa: só a animação (sem narração, sem música, sem legendas) para editar fora. */}
    <Composition id="TelBilheteLimpo" component={TelVideo} {...meta} defaultProps={{ production, narration: "narration.wav", clean: true }} />
    {/* Episódio "Os espelhos mostram o amanhã": versão limpa (a trilha e os efeitos entram na mixagem). */}
    <Composition
      id="TelEspelhos"
      component={EspelhosVideo}
      durationInFrames={Math.round(espelhosProduction.duration * espelhosProduction.fps)}
      fps={espelhosProduction.fps}
      width={espelhosProduction.width}
      height={espelhosProduction.height}
    />
    {/* Episódio "O gato com manteiga": versão limpa (narração, trilha e legendas entram na mixagem). */}
    <Composition
      id="TelGato"
      component={GatoVideo}
      durationInFrames={Math.round(gatoProduction.duration * gatoProduction.fps)}
      fps={gatoProduction.fps}
      width={gatoProduction.width}
      height={gatoProduction.height}
    />
    {/* Episódio "A cidade que dorme à meia-noite": versões limpas pt e de (narração, trilha e legendas na mixagem). */}
    <Composition
      id="TelMeiaNoite"
      component={MeiaNoiteVideo}
      durationInFrames={Math.round(meianoite("pt").prod.duration * meianoite("pt").prod.fps)}
      fps={meianoite("pt").prod.fps}
      width={meianoite("pt").prod.width}
      height={meianoite("pt").prod.height}
    />
    <Composition
      id="TelMeiaNoiteDE"
      component={MeiaNoiteVideoDE}
      durationInFrames={Math.round(meianoite("de").prod.duration * meianoite("de").prod.fps)}
      fps={meianoite("de").prod.fps}
      width={meianoite("de").prod.width}
      height={meianoite("de").prod.height}
    />
    <Composition
      id="TelCidade7"
      component={Cidade7Video}
      durationInFrames={Math.round(cidade7().prod.duration * cidade7().prod.fps)}
      fps={cidade7().prod.fps}
      width={cidade7().prod.width}
      height={cidade7().prod.height}
    />
    <Composition
      id="TelGatoTempo"
      component={GatoTempoVideo}
      durationInFrames={Math.round(gatotempo().prod.duration * gatotempo().prod.fps)}
      fps={gatotempo().prod.fps}
      width={gatotempo().prod.width}
      height={gatotempo().prod.height}
    />
    <Composition
      id="TelMaquina"
      component={MaquinaVideo}
      durationInFrames={Math.round(maquina().prod.duration * maquina().prod.fps)}
      fps={maquina().prod.fps}
      width={maquina().prod.width}
      height={maquina().prod.height}
    />
    <Composition
      id="TelDanca"
      component={DancaVideo}
      durationInFrames={Math.round(danca().prod.duration * danca().prod.fps)}
      fps={danca().prod.fps}
      width={danca().prod.width}
      height={danca().prod.height}
    />
  </>
);
