import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { CHECK_LIST, type DevCheckType, type devCheckTypeSchema } from "./checkList.contract.ts";
import { vitestRunSchema } from "#src/tags/kinds.contract.ts";
import { checkCommandSchema, checkRowSchema } from "./checkWords.contract.ts";

/**
 * slice-038a: how the checks, the root's scripts and moon's files are held to each other. By cl-albo1, 2026-12-23. Since
 * slice-047a the checks are `checkList.contract.ts`'s, and the commands start what it says.
 */

/** One named in our own code: a word that isn't in the list doesn't compile, and no cast is needed. */
export type DevCheck = (word: z.input<typeof devCheckTypeSchema>) => DevCheckType;

/** A name as it was found, before it's known to be a check's. */
export const checkNameFoundSchema = defaultBranded("CheckNameFound", z.string().min(1)).schema();

/** A script of the root's `package.json`, as found. */
export const scriptNameFoundSchema = defaultBranded("ScriptNameFound", z.string().min(1)).schema();

export const scriptTextSchema = defaultBranded("ScriptText", z.string().min(1)).schema();

/** The commands that name their own task in package.json, so what's typed after one goes to its program. */
export const ownTaskCommandSchema = checkCommandSchema.extract(["e2e", "stress"]);
/** Those that have moon run what the list says. */
export const listedCommandSchema = checkCommandSchema.exclude(["e2e", "stress"]);
/** The two of them that run every check. */
const fullCommandSchema = checkCommandSchema.extract(["check", "check:all"]);
/** A check's name as a row has it. */
const rowNameSchema = checkRowSchema.shape.name;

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
  z.enum(CHECK_LIST.map(({ name }) => name)),
  z.array(checkedPackageSchema).min(1),
);
export type DevCheckPlaces = Inferred<typeof devCheckPlacesSchema>;

/** A way the list, the scripts and moon's files disagree, or a row of the list is wrong beside another. */
export const devCheckProblemSchema = z.discriminatedUnion("is", [
  /** Two rows of one name. */
  z.strictObject({ is: z.literal("named-twice"), check: rowNameSchema }),
  /** A kind of test the daily has by no row, or by more than one. */
  z.strictObject({
    is: z.literal("kind-not-in-one"),
    kind: vitestRunSchema,
    checks: z.array(rowNameSchema).readonly(),
  }),
  /** `check`, `check:all`, `quick` or `daily` in package.json isn't the command that reads the list. */
  z.strictObject({ is: z.literal("not-its-command"), command: listedCommandSchema }),
  /** The script of one that names its own task names what no row says it runs: moon would skip a name that's no task with no word. */
  z.strictObject({
    is: z.literal("names-another"),
    command: ownTaskCommandSchema,
    found: checkNameFoundSchema,
  }),
  /** A row says one of those runs it, and that script doesn't name it, or isn't in the one form it's read in. */
  z.strictObject({
    is: z.literal("never-run"),
    command: ownTaskCommandSchema,
    check: rowNameSchema,
  }),
  /** A task in moon's files that isn't in the list. */
  z.strictObject({ is: z.literal("task-not-listed"), found: checkNameFoundSchema }),
  /** In the list, and it runs in no package, whether or not a moon file still has its name. */
  z.strictObject({ is: z.literal("no-task"), check: rowNameSchema }),
  /** `check` has `scenarios` alone of the scenarios' two, and `check:all` has `scenarios-whole` alone: the wrong one found, or null for none at all. */
  z.strictObject({
    is: z.literal("wrong-scenarios"),
    command: fullCommandSchema,
    found: z.enum(["scenarios", "scenarios-whole"]).nullable(),
  }),
  /** Where a check runs isn't what `dev-checks.json` says: gone from a package, or new in one. */
  z.strictObject({
    is: z.literal("runs-elsewhere"),
    check: rowNameSchema,
    in: checkedPackageSchema,
    now: z.enum(["gone", "new"]),
  }),
  /** Another of the root's scripts runs moon, by any of its words, so nothing would look at what it names. */
  z.strictObject({ is: z.literal("script-not-looked-at"), script: scriptNameFoundSchema }),
  /** In one of `check` and `check:all` and not the other, but for the scenarios' two, which are the problem above. */
  z.strictObject({
    is: z.literal("in-one-alone"),
    command: fullCommandSchema,
    check: rowNameSchema,
  }),
]);
export type DevCheckProblem = Inferred<typeof devCheckProblemSchema>;

/** Every name of a check there is, by where it's written. */
export interface DevCheckNames {
  readonly rows: readonly Inferred<typeof checkRowSchema>[];
  /** Each command's script, as it's written. */
  readonly scripts: Readonly<
    Record<z.input<typeof listedCommandSchema>, Inferred<typeof scriptTextSchema>>
  >;
  /** What each script that names its own task has moon run: none, where it isn't in the one form it's read in. */
  readonly ownTasks: Readonly<
    Record<z.input<typeof ownTaskCommandSchema>, readonly Inferred<typeof checkNameFoundSchema>[]>
  >;
  readonly tasks: readonly Inferred<typeof checkNameFoundSchema>[];
  /** Where each runs by moon's files, and by `dev-checks.json`. */
  readonly placesNow: DevCheckPlaces;
  readonly placesKept: DevCheckPlaces;
  /** Every other script that runs moon. */
  readonly otherMoonScripts: readonly Inferred<typeof scriptNameFoundSchema>[];
}
/** Every disagreement, none left out after the first; none is all well. What reads the files gives it the names. */
export type DevCheckProblems = (names: DevCheckNames) => readonly DevCheckProblem[];
