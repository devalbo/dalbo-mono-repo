import { basename } from "node:path";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/** The kinds of test a daily runs, in one list, and which kind a package's config is (slice-031e's contract). */

/** A kind of test a package has, by its config's name: `vitest.config.ts` is `unit`, `vitest.<kind>.config.ts` the rest. */
export const kindNameSchema = defaultBranded("KindName", z.string().regex(/^[a-z-]+$/u)).schema();
export type KindName = Inferred<typeof kindNameSchema>;
export const configFileSchema = defaultBranded("ConfigFile", z.string().min(1)).schema();
export type KindOfConfig = (file: Inferred<typeof configFileSchema>) => KindName;

/** The daily's one list; a config whose kind isn't in it fails a test. */
export const DAILY_KINDS = [
  "unit",
  "seams",
  "integration",
  "property",
  "scenarios",
  "stress",
] as const satisfies readonly string[];

const CONFIG = /^vitest(?:\.(?<kind>[a-z-]+))?\.config\.ts$/u;

/** Said, not made up, where the file is no config of Vitest's. */
export const kindOfConfig: KindOfConfig = (file) => {
  const found = CONFIG.exec(basename(file));
  if (found === null) throw new Error(`${file} isn't a package's config for Vitest`);
  return kindNameSchema.parse(found.groups?.["kind"] ?? "unit");
};
