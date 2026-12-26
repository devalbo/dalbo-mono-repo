import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * slice-038a: which check it is, as a type. By cl-albo1, 2026-12-23. In `packages/vitest-preset/src/daily/`, beside
 * `DAILY_TASKS`, whose values become these.
 */

/** Every check there is of dalbo's own code, by its moon task's name: the one list. */
export const DEV_CHECK_TYPES = [
  "typecheck",
  "lint",
  "coverage",
  "integration",
  "property",
  "seams",
  "scenarios",
  "scenarios-whole",
  "exclusions",
  "format",
  "sizes",
  "limits",
  "package-rules",
  "test-tags",
  "naked-types",
  "code-smells",
  "doc-links",
  "closed-sets-spelled-once",
  "one-way-to-home",
  "vitest-configs-by-preset",
  "config-by-convention",
  "brand-names",
  "tests-load",
  "switched-off-checks",
  "commit-messages",
  "secrets-scan",
  "stress",
  "contract",
  "quick-unit",
  "scenarios-quick",
] as const;

/** One of them; a name from outside, `package.json`'s or moon's, is parsed by this. */
export const devCheckTypeSchema = defaultBranded("DevCheckType", z.enum(DEV_CHECK_TYPES)).schema();
export type DevCheckType = Inferred<typeof devCheckTypeSchema>;

/** One named in our own code: a word that isn't in the list doesn't compile, and no cast is needed. */
export type DevCheck = (word: z.input<typeof devCheckTypeSchema>) => DevCheckType;

/** A name as it was found, before it's known to be a check's. */
export const checkNameFoundSchema = defaultBranded("CheckNameFound", z.string().min(1)).schema();

/** A script of the root's `package.json`, as found. */
export const scriptNameFoundSchema = defaultBranded("ScriptNameFound", z.string().min(1)).schema();

export const scriptTextSchema = defaultBranded("ScriptText", z.string().min(1)).schema();

/** The root's scripts that run checks. */
export const checkScriptSchema = z.enum(["check", "check:all", "daily", "stress", "quick"]);

/** The two of them that name every check. */
const fullScriptSchema = checkScriptSchema.extract(["check", "check:all"]);
/** What makes `check:all` whole: every task run again, and each scenario on every store. */
export const makesWholeSchema = z.enum(["--force", "DALBO_TEST_RUN=whole"]);

/** A package's folder under `packages/`, or `root` for the repo's own tasks. */
export const checkedPackageSchema = defaultBranded(
  "CheckedPackage",
  z.string().regex(/^[a-z][a-z-]*$/u),
).schema();

/**
 * `dev-checks.json` at the root: where each check runs, by moon's files as they are, tags and all. Committed, so a package
 * that loses a check, by its tag or its task, is a line in the diff a reviewer reads, and in the history after.
 */
export const devCheckPlacesSchema = z.partialRecord(
  // The list's own words: a branded one is no key, and the whole type would come out as `{}`. Partial, so a check that runs
  // nowhere is left out and then named as a problem, where a whole record would only fail to parse (cl-rp1/423#1).
  z.enum(DEV_CHECK_TYPES),
  z.array(checkedPackageSchema).min(1),
);
export type DevCheckPlaces = Inferred<typeof devCheckPlacesSchema>;

/** A way the list, the scripts and moon's files disagree. Each is what a rename in one place alone looks like. */
export const devCheckProblemSchema = z.discriminatedUnion("is", [
  /** A script names something that's in no list: moon would skip it with no word. */
  z.strictObject({
    is: z.literal("script-names-no-check"),
    script: checkScriptSchema,
    found: checkNameFoundSchema,
  }),
  /** A task in moon's files that isn't in the list. */
  z.strictObject({ is: z.literal("task-not-listed"), found: checkNameFoundSchema }),
  /** In the list, and it runs in no package, whether or not a moon file still has its name. */
  z.strictObject({ is: z.literal("no-task"), check: devCheckTypeSchema }),
  /** In the list, and no script runs it. */
  z.strictObject({ is: z.literal("never-run"), check: devCheckTypeSchema }),
  /** `check` has `scenarios` alone of the scenarios' two, and `check:all` has `scenarios-whole` alone: the wrong one found, or null for none at all. */
  z.strictObject({
    is: z.literal("wrong-scenarios"),
    script: fullScriptSchema,
    found: z.enum(["scenarios", "scenarios-whole"]).nullable(),
  }),
  /** `check:all` without what makes it whole: every task run again, and each scenario on every store. */
  z.strictObject({
    is: z.literal("all-without"),
    without: makesWholeSchema,
  }),
  /** Where a check runs isn't what `dev-checks.json` says: gone from a package, or new in one. */
  z.strictObject({
    is: z.literal("runs-elsewhere"),
    check: devCheckTypeSchema,
    in: checkedPackageSchema,
    now: z.enum(["gone", "new"]),
  }),
  /** Another of the root's scripts has `moon run` or `moon exec` in it, so nothing would look at what it names. */
  z.strictObject({ is: z.literal("script-not-looked-at"), script: scriptNameFoundSchema }),
  /** In one of `check` and `check:all` and not the other, but for the scenarios' two, which are the problem above. */
  z.strictObject({
    is: z.literal("in-one-alone"),
    script: fullScriptSchema,
    check: devCheckTypeSchema,
  }),
]);
export type DevCheckProblem = Inferred<typeof devCheckProblemSchema>;

type Found = Inferred<typeof checkNameFoundSchema>;

/** Every disagreement, none left out after the first; none is all well. What reads the files gives it the names. */
export type DevCheckProblems = (names: {
  readonly scripts: Readonly<Record<Inferred<typeof checkScriptSchema>, readonly Found[]>>;
  readonly tasks: readonly Found[];
  /** Where each runs by moon's files, and by `dev-checks.json`. */
  readonly placesNow: DevCheckPlaces;
  readonly placesKept: DevCheckPlaces;
  /** `check:all` as it's written, for what isn't a check's name. */
  readonly allScript: Inferred<typeof scriptTextSchema>;
  /** Every other script with `moon run` or `moon exec` in it. */
  readonly otherMoonScripts: readonly Inferred<typeof scriptNameFoundSchema>[];
}) => readonly DevCheckProblem[];
