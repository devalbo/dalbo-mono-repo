import { basename } from "node:path";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/** Which kind of test a package's config for Vitest is of (slice-031e's contract). The daily's own kinds are `DAILY_RUNS`, by the list. */

/** A kind of test a package has, by its config's name: `vitest.config.ts` is `unit`, `vitest.<kind>.config.ts` the rest. */
export const kindNameSchema = defaultBranded(
  "KindName",
  z.string().regex(/^[a-z][a-z0-9-]*$/u),
).schema();
export type KindName = Inferred<typeof kindNameSchema>;
export const configFileSchema = defaultBranded("ConfigFile", z.string().min(1)).schema();
export type KindOfConfig = (file: Inferred<typeof configFileSchema>) => KindName;

const CONFIG = /^vitest(?:\.(?<kind>[a-z][a-z0-9-]*))?\.config\.ts$/u;

/** Said, not made up, where the file is no config of Vitest's. */
export const kindOfConfig: KindOfConfig = (file) => {
  const found = CONFIG.exec(basename(file));
  if (found === null) throw new Error(`${file} isn't a package's config for Vitest`);
  return kindNameSchema.parse(found.groups?.kind ?? "unit");
};
