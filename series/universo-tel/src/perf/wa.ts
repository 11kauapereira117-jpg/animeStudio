import { readFileSync, writeFileSync } from "node:fs";
import { Rasterizer } from "@anime-studio/cli";
writeFileSync(process.argv[3]!, new Rasterizer({ width: 720, height: 1280 }).png(readFileSync(process.argv[2]!, "utf8")));
