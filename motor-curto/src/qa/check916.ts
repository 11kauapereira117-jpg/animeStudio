/** Roda o verificador 9:16 em toda cena registrada. Tem que passar antes de qualquer render. */
import { CENAS } from "../cenas";
import { relatorio, verificar } from "./verificador916";
let n = 0;
for (const c of CENAS) { const ps = verificar(c); n += ps.length; console.log(ps.length ? `${c.id}: ${ps.length} problema(s)\n${relatorio(ps)}` : `QA 9:16 ${c.id}: nada a acusar`); }
process.exit(n ? 1 : 0);
