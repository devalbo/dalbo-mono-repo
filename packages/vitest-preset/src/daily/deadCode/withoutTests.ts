import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * The settings of knip's second run, made from `knip.jsonc` as it runs, so the two can't come apart (slice-023c1). It finds what only a test uses, so
 * no test is in it; and every tool's config is, which `--production` leaves out: what the lint's own plugins import is in use (cl-ops1/868).
 */

/** A glob, or a package's name, either with a `!` where it's for the program's run alone. */
const patternSchema = defaultBranded("KnipPattern", z.string()).schema();
/** What's said of each workspace, as far as this run changes it. */
const workspaceSchema = z.looseObject({
  vitest: z.looseObject({ config: z.array(patternSchema) }),
  entry: z.array(patternSchema),
  project: z.array(patternSchema),
  ignoreDependencies: z.array(patternSchema).default([]),
});

const isKept = (pattern: Inferred<typeof patternSchema>): boolean => !pattern.startsWith("tests/");

const withoutTestsSchema = workspaceSchema.transform(
  ({ vitest, entry, project, ignoreDependencies, ...rest }) => ({
    ...rest,
    // Each Vitest config is an entry here: with knip's own reader of them on, the tests they name would be read.
    vitest: false,
    entry: [...entry.filter((each) => isKept(each)), ...vitest.config],
    // `shared-test/` stays. A package's `exports` name it, so knip reads it all the same, and left out it hides what it imports (cl-rp1/734#1).
    project: project.filter((each) => isKept(each)),
    // A name ending in `!` is ignored by `--production` alone, which this run stands in for.
    ignoreDependencies: ignoreDependencies.map((each) => each.replace(/!$/u, "")),
  }),
);
const settingsSchema = z.looseObject({ workspaces: z.record(patternSchema, withoutTestsSchema) });

/** `knip.jsonc`'s text, or what's made of it. */
const settingsTextSchema = defaultBranded("KnipSettingsText", z.string()).schema();
type SettingsText = Inferred<typeof settingsTextSchema>;

/**
 * The settings `text` has, `knip.jsonc`'s, with no test in them. What a package has for its tests is the first run's to find.
 *
 * Its comments are on lines of their own, and a comma may end a last item. A comment written any other way isn't read: `JSON.parse` refuses it, so
 * it's said and never misread.
 */
export const withoutTests = (given: z.input<typeof settingsTextSchema>): SettingsText => {
  const text = settingsTextSchema.parse(given);
  const json = text.replaceAll(/^\s*\/\/.*$/gmu, "").replaceAll(/,(?=\s*\n\s*[\]}])/gu, "");
  const settings = settingsSchema.parse(JSON.parse(json));
  return settingsTextSchema.parse(JSON.stringify({ ...settings, exclude: ["devDependencies"] }));
};
