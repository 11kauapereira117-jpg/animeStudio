/** Exporta os tempos dos planos para o som e a descrição. */
import { writeFileSync } from "node:fs"; import { CAPS, FIM, FPS, LISTA, NUM } from "../src/curupira/Video";
writeFileSync("public/curupira/planos.json", JSON.stringify({ fim: FIM / FPS, caps: CAPS.map((t, i) => ({ t, n: NUM[i], s: LISTA.find((p) => p.cap === i)!.f0 / FPS })), planos: LISTA.map((p) => ({ id: p.id, a: p.f0 / FPS, b: p.f1 / FPS, cap: p.cap })) }));
