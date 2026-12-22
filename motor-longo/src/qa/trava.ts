/** Trava da biblioteca. `tsx src/qa/trava.ts` confere; com `aprovar <arquivo>` registra um item APROVADO PELO DIRETOR. */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
const F = "library/LOCK.json", lock: Record<string, string> = existsSync(F) ? JSON.parse(readFileSync(F, "utf8")) : {};
const sha = (p: string) => createHash("sha256").update(readFileSync(p)).digest("hex");
const [cmd, ...files] = process.argv.slice(2);
if (cmd === "aprovar") { for (const f of files) { if (lock[f]) throw new Error(`${f} já está travado`); lock[f] = sha(f); } writeFileSync(F, JSON.stringify(lock, null, 2) + "\n"); }
const bad = Object.entries(lock).filter(([f, h]) => !existsSync(f) || sha(f) !== h).map(([f]) => f);
console.log(bad.length ? "ALTERADO DEPOIS DE APROVADO: " + bad.join(", ") : `trava: ${Object.keys(lock).length} aprovados intactos`); process.exit(bad.length ? 1 : 0);
