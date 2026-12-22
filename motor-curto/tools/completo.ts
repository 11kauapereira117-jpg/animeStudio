import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
const walk = (d: string): string[] => readdirSync(d).sort().flatMap((n) => { const p = `${d}/${n}`; return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = ["CLAUDE.md", "MANUAL.md", "package.json", "tsconfig.json", ...walk("src"), ...walk("library"), ...walk("tools")].filter((f) => /\.(md|json|tsx?|py)$/.test(f));
writeFileSync("motor_curto_completo.txt", files.map((f) => `===== ${f} =====\n${readFileSync(f, "utf8")}`).join("\n"));
console.log(files.length, "arquivos");
