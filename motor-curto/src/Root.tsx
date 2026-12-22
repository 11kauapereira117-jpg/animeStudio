import { Composition, Still } from "remotion";
import { CENAS } from "./cenas";
import { CenaView } from "./CenaView";
import { FolhaCasal } from "./FolhaCasal";
import { FPS, H, W } from "./formato";
export const Root = () => (<>
  {CENAS.map((c) => <Composition key={c.id} id={c.id} component={CenaView} width={W} height={H} fps={FPS} durationInFrames={c.dur} defaultProps={{ id: c.id, guia: c.id === "formato" }} />)}
  <Still id="Nilo" component={FolhaCasal} width={2400} height={1350} defaultProps={{ quem: "nilo" as const }} />
  <Still id="Dalia" component={FolhaCasal} width={2400} height={1350} defaultProps={{ quem: "dalia" as const }} />
</>);
