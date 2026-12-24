import { defaultBranded, type Inferred, nonEmptyFreeText } from "dalbo-brands";
import { z } from "zod";

/**
 * slice-023c: knip, for the dailies. By cl-albo1, 2026-12-24, from the plan devalbo approved 2026-12-22 (Design 6). In
 * `packages/vitest-preset/src/daily/deadCode/`, beside what else runs daily, so it waits for no package slice-023a makes.
 */

/** `file`, one nothing imports; `export` and `type`, a name nobody uses; `dependency`, one no file imports; `unlisted`, one imported and not listed. knip's
 * `devDependencies` are `dependency` here. Its other kinds, `unresolved`, `binaries`, `duplicates` and the rest, are turned off in `knip.jsonc`. */
export const deadCodeKindSchema = z.enum(["file", "export", "type", "dependency", "unlisted"]);
/** `everything`: tests count as a use. `production`: they don't, so what only a test uses is found. */
export const deadCodeRunSchema = z.enum(["everything", "production"]);
export const deadCodeFileSchema = defaultBranded("DeadCodeFile", z.string().min(1)).schema();

export const deadCodeFoundSchema = z
  .strictObject({
    kind: deadCodeKindSchema,
    /** For a dependency, its package.json. */
    file: deadCodeFileSchema,
    /** The export's or the package's. Null for a file. */
    name: nonEmptyFreeText("the name nothing uses").nullable(),
    /** `everything` alone where both runs find it. */
    foundBy: deadCodeRunSchema,
  })
  .refine(
    ({ kind, name }) => (kind === "file") === (name === null),
    "a file has no name, all else has",
  );
/** What it prints, one JSON object, kept in the day's file: by file, then kind, then name, in byte order. */
export const deadCodeDailySchema = z.strictObject({
  knipVersion: defaultBranded("KnipVersion", z.string().regex(/^\d+\.\d+\.\d+$/u)).schema(),

  found: z.array(deadCodeFoundSchema),
});
export type DeadCodeDaily = Inferred<typeof deadCodeDailySchema>;
/** Exits 0 with the object, whatever it found; 2, nothing printed, when knip couldn't run or its output didn't parse. */
