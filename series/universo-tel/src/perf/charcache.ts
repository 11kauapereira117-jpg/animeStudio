/**
 * Disk cache of built characters (Performance Engine V4). Building the cast (volume casting, head
 * and face views, expressions) took ~44 s on every command although the characters never change
 * between runs. A built character is stored as JSON under out/cache/characters/, keyed by its id,
 * its look and a hash of every source file that can change how characters are built (the series'
 * src/ outside episode/perf/cine, build.ts, and the engine packages' src/). Any code change rebuilds.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SERIES = `${import.meta.dirname}/../..`, ROOT = `${SERIES}/../..`, DIR = `${SERIES}/out/cache/characters`;
let codeHash: string | undefined;
function files(dir: string, skip: (p: string) => boolean): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (skip(p)) return [];
    return statSync(p).isDirectory() ? files(p, skip) : /\.(ts|json)$/.test(f) ? [p] : [];
  });
}
function code(): string {
  if (codeHash) return codeHash;
  const h = createHash("sha1");
  const list = [
    ...files(`${SERIES}/src`, (p) => /\/src\/(episode|perf|cine)$/.test(p)),
    `${SERIES}/src/episode/build.ts`,
    ...readdirSync(`${ROOT}/packages`).flatMap((pk) => files(`${ROOT}/packages/${pk}/src`, (p) => /(\.test\.ts|\/test)$/.test(p))),
  ].sort();
  for (const f of list) h.update(f).update(readFileSync(f));
  return (codeHash = h.digest("hex").slice(0, 16));
}

/** The cached value for (id, look), or build it once and store it. */
export function cachedBuild<T>(id: string, look: unknown, build: () => T): T {
  if (process.env.NO_CHAR_CACHE) return build();
  const key = createHash("sha1").update(`${id}|${JSON.stringify(look ?? null)}|${code()}`).digest("hex").slice(0, 20);
  const file = `${DIR}/${id}-${key}.json`;
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8")) as T;
  const v = build();
  mkdirSync(DIR, { recursive: true });
  writeFileSync(`${file}.part`, JSON.stringify(v));
  renameSync(`${file}.part`, file);
  return v;
}
