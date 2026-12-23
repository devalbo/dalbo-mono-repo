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
type DailyKind = (typeof DAILY_KINDS)[number];

/** The moon task that runs each kind in a daily, where it isn't the kind's own name: a kind left out doesn't compile. */
export const DAILY_TASKS = {
  unit: "coverage",
  seams: "seams",
  integration: "integration",
  property: "property",
  // Each on every store it could differ on (slice-031d).
  scenarios: "scenarios-whole",
  stress: "stress",
} as const satisfies Readonly<Record<DailyKind, string>>;

const CONFIG = /^vitest(?:\.(?<kind>[a-z-]+))?\.config\.ts$/u;

/** Said, not made up, where the file is no config of Vitest's. */
export const kindOfConfig: KindOfConfig = (file) => {
  const found = CONFIG.exec(basename(file));
  if (found === null) throw new Error(`${file} isn't a package's config for Vitest`);
  return kindNameSchema.parse(found.groups?.["kind"] ?? "unit");
};
