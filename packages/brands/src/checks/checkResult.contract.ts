import { z } from "zod";
import { defaultBranded } from "#src/brand.ts";
import { counted, type ShownWords } from "#src/declaredLeaves.ts";
import type { Inferred } from "#src/inferred.ts";

/**
 * slice-023h: what each checker of ours found, in one shape, whichever checker it is (devalbo, 2026-12-24: "each smell checker
 * should be able to output a structured/typed result"). By cl-albo1, 2026-12-24. In `packages/brands/src/`, beside slice-023e1's
 * `CheckExit`, since `limits`, `lint` and `vitest-preset` each have checkers and all three use nothing else of ours in common.
 */

/** A checker, by its command's name: `naked-types`, `lint-dailies`. */
export const checkerNameSchema = defaultBranded(
  "CheckerName",
  z.string().regex(/^[a-z]+(?:-[a-z]+)*$/u),
).schema();
/** What was counted, as the checker names it: a lint rule, a smell, a kind of type: `eslint/max-params`, `string`. */
export const countedOfSchema = defaultBranded("CountedOf", z.string().min(1)).schema();
/** Where, from the repo's root: a file or a folder. `.` is the root. */
export const countedInSchema = defaultBranded(
  "CountedIn",
  z.string().regex(/^(?!\/)(?!.*\/$).+$/u),
).schema();

/** A commit, whole. */
export const countedCommitSchema = defaultBranded(
  "CountedCommit",
  z.string().regex(/^[0-9a-f]{40}$/u),
).schema();

/**
 * One line of a result. What there's none of has no line. `needsApproval` is whether what's counted is an exception to a rule, so that the
 * checker's approved list must have a row for it (named by devalbo's question, 2026-12-26). The checker says it, which knows: false for
 * each count of a checker with no list, and for one its list leaves out, as `switched-off-checks` does `@ts-expect-error` in tests. It
 * isn't whether the row is there, nor right: that's the verdict, and what `counts:keep` compares (cl-rv1/703#1).
 */
export const checkCountSchema = z.strictObject({
  of: countedOfSchema,
  in: countedInSchema,
  many: counted("how many, one or more", z.number().int().positive()),
  needsApproval: z.boolean(),
});
export type CheckCount = Inferred<typeof checkCountSchema>;

/**
 * What a checker found. `counts` is everything it looked for and found, let by on an approved list or not, by `of` and then `in`, each
 * pair once; `passed` is its verdict. `many` adds up to places: a set written out in two files counts twice, and how many sets is how many
 * different `of` there are (cl-vk7/480#2). `measuredBy` is what a count can move with though no code changed: a tool and its version, and
 * how many rules it ran; empty where it's our own code alone.
 *
 * `format` goes up when this shape changes; a result that was kept is read by the format it says, and never rewritten.
 */
export const checkResultSchema = z.strictObject({
  format: z.literal(1),
  checker: checkerNameSchema,
  countedAt: defaultBranded("CountedAt", z.iso.datetime({ precision: 0 })).schema(),
  commit: countedCommitSchema,
  /**
   * What was read: that commit's files; files not committed; or, as the daily reads doc links, that commit's with `records`' docs
   * laid over them, at the commit of `records` it names (cl-ops1/486#2). Only the first says something of the commit alone.
   */
  readFrom: z.discriminatedUnion("kind", [
    z.strictObject({ kind: z.literal("commit") }),
    z.strictObject({ kind: z.literal("uncommitted") }),
    z.strictObject({ kind: z.literal("with-records"), records: countedCommitSchema }),
  ]),
  measuredBy: z.array(defaultBranded("MeasuredBy", z.string().min(1)).schema()),
  passed: z.boolean(),
  counts: z.array(checkCountSchema),
});
export type CheckResult = Inferred<typeof checkResultSchema>;

/**
 * Each checker's command takes `--json`: this one object on stdout and nothing else, its words on stderr, and the exit it has without:
 * 0 passed, 1 not, 2 when it couldn't look, and then nothing on stdout, so a checker that couldn't look is never kept as one that found
 * nothing. `CheckReport` holds slice-023e1's `CheckExit` in place of `passed`, to say so (cl-vk7/480#1). Without it, the command prints what it does today.
 */
export type CheckerWithJson = (result: CheckResult) => ShownWords;

const many = counted("how many, none among them", z.number().int().nonnegative());
/** One thing counted by one checker, over the commits it was counted at, oldest first. One not counted isn't there, and is never taken as none. */
export const countTrendSchema = z.strictObject({
  checker: checkerNameSchema,
  of: countedOfSchema,
  at: z.array(checkResultSchema.pick({ commit: true, countedAt: true }).extend({ many })).min(1),
});
export type CountTrend = Inferred<typeof countTrendSchema>;

/** What moved between two results of one checker, a line each place: fallen and risen both, never netted. */
export const countMovedSchema = z.strictObject({
  of: countedOfSchema,
  in: countedInSchema,
  was: many,
  now: many,
});
export type CountMoved = Inferred<typeof countMovedSchema>;

/**
 * `pnpm counts:keep <folder>`: every checker run with `--json`, each result read by the shape above and kept as
 * `<folder>/<commit>/<checker>.json`: for each commit that lands, a passed one only where its counts that need approval
 * add up to that commit's approved list, for a checker that has one (devalbo, 2026-12-24: "and it should make reviewing history more
 * effective"). One counted already at that commit is left. Only a `readFrom` of `commit` is kept there: the others are refused, and
 * where any is, or a list disagrees, or a checker couldn't look, it says which, keeps the rest, and exits 1.
 *
 * `pnpm counts:trend <folder>`: each count over the commits, what rose since the one before first; `--between <commit> <commit>`: what
 * moved, and where. Where the two results' `measuredBy` differ, it says so, since a count may have moved with no code changed.
 *
 * A commit with nothing kept is refused by name, exit 2: it may be mistyped, and it isn't none of anything.
 *
 * Both exit 2, naming the file and what's wrong in it, where a kept one isn't of its shape: none is left out unsaid.
 */
export type CountsTrend = (kept: readonly CheckResult[]) => readonly CountTrend[];
export type CountsBetween = (was: CheckResult, now: CheckResult) => readonly CountMoved[];
