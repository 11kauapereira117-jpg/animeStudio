import { Composition, Still } from "remotion";
import { DUR, E1, Folha, FPS } from "./E1";
export const Root = () => (<>
  <Composition id="E1" component={E1} width={1920} height={1080} fps={FPS} durationInFrames={DUR} defaultProps={{ dof: true }} />
  <Still id="Folha" component={Folha} width={1920} height={1080} />
</>);
