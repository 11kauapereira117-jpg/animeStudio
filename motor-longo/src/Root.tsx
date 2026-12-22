import { Composition, Still } from "remotion";
import { Rua, Casario, Ceu, Vulcao, Frente, BrilhoForja } from "../library/backgrounds/aldeia";
import { Layer } from "./engine/camera";
import { FolhaAren, FolhaIdades } from "./FolhaAren";
import { DetalheShort, FichaShort } from "./FolhaCurupira";
import { FichaCurta } from "./FolhaCurtas";
import { FolhaCen, FolhaFig } from "./curupira/Folhas";
import { Capa } from "./curupira/Capa";
import { Curupira, FIM } from "./curupira/Video";
import { DUR, E1, Folha, FPS } from "./E1";
const CAM = { x: 960, y: 540, z: 1 };
const FolhaAldeia = () => <svg viewBox="0 0 1920 1080" width={1920} height={1080}><Layer cam={CAM} depth={0.1}><Ceu /></Layer><Layer cam={CAM} depth={0.26}><Vulcao f={60} /></Layer><Layer cam={CAM} depth={0.55}><Casario /></Layer><Layer cam={CAM} depth={0.92}><Rua /><BrilhoForja f={60} /></Layer><Layer cam={CAM} depth={1.4}><Frente /></Layer></svg>;
export const Root = () => (<>
  <Composition id="E1" component={E1} width={1920} height={1080} fps={FPS} durationInFrames={DUR} defaultProps={{ dof: true }} />
  <Still id="Folha" component={Folha} width={1920} height={1080} />
  <Still id="FolhaAldeia" component={FolhaAldeia} width={1920} height={1080} />
  {([0, 7, 12, 17, 25] as const).map((idade) => <Still key={idade} id={`Aren${idade}`} component={FolhaAren} width={2400} height={1350} defaultProps={{ idade }} />)}
  <Still id="ArenIdades" component={FolhaIdades} width={2400} height={1350} />
  <Still id="FichaCurupira" component={FichaShort} width={2400} height={1350} defaultProps={{ quem: "curupira" as const }} />
  <Still id="FichaCacador" component={FichaShort} width={2400} height={1350} defaultProps={{ quem: "cacador" as const }} />
  <Still id="DetalheShort" component={DetalheShort} width={2400} height={1350} />
  <Still id="FichaCrianca" component={FichaCurta} width={2400} height={1350} defaultProps={{ quem: "crianca" as const }} />
  <Still id="FichaAnchieta" component={FichaCurta} width={2400} height={1350} defaultProps={{ quem: "anchieta" as const }} />
  <Still id="CurCenarios" component={FolhaCen} width={2400} height={1350} />
  <Still id="CurFigurantes" component={FolhaFig} width={2400} height={1350} />
  <Still id="CurCapa" component={Capa} width={1920} height={1080} />
  <Composition id="Curupira" component={Curupira} width={1920} height={1080} fps={FPS} durationInFrames={FIM} defaultProps={{ som: true }} />
</>);
