/** Capa do vídeo (thumbnail 1920x1080, exportada em 1280x720). */
import { DefsFogo } from "../../library/characters/curupira"; import { curupira, EXPR_CURUPIRA } from "../../library/characters/curupira";
import { Actor } from "../rig/Actor"; import { Titulo } from "../engine/ui"; import { Fonte } from "./Video"; import { Brasas, Defs, Mata, PAL } from "./cenarios";
export const Capa = () => <Fonte><svg viewBox="0 0 1920 1080" width={1920} height={1080}><DefsFogo /><Defs />
  <Mata cam={{ x: 960, y: 540, z: 1.2 }} f={40} pal={PAL.breu} k={13} vela={0.35} semFrente /><circle cx={1360} cy={470} r={860} fill="url(#fogoGlow)" />
  <Brasas f={70} n={46} l={1900} y={1080} h={1080} s={1.6} />
  <Actor def={curupira} keys={[{ f: 0, pose: "olhando pra câmera" }]} f={9} x={1370} y={1545} s={2.9} face={{ ...Object.fromEntries(EXPR_CURUPIRA)["olhar fixo"]!, t: 9 } as never} shadow={0} blink={false} />
  <rect width={1920} height={1080} fill="url(#vin)" opacity={0.45} />
  <Titulo x={480} y={380} size={330} fill="#ffd93a" n={99} rot={-4}>PÉS</Titulo><Titulo x={480} y={660} size={270} fill="#ffd93a" n={99} rot={-4}>PRA</Titulo><Titulo x={480} y={950} size={290} fill="#ffd93a" n={99} rot={-4}>TRÁS</Titulo></svg></Fonte>;
