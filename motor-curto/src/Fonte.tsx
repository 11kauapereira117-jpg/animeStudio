import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import { FONT } from "./engine/ui";
/** Segura o render até a fonte do título carregar. */
export function Fonte() {
  const [h] = useState(() => delayRender("fonte"));
  useEffect(() => { new FontFace(FONT, `url(${staticFile("fonts/luckiest-guy-latin-400-normal.woff2")})`).load().then((x) => { document.fonts.add(x); continueRender(h); }).catch(cancelRender); }, [h]);
  return null;
}
