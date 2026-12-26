import { counted, defaultBranded, type Inferred, type ShownWords } from "dalbo-brands";
import { z } from "zod";
import { kindNameSchema } from "../../daily/kinds.ts";
import type { Listed } from "../../daily/testsListed.ts";
import type { TestKind } from "../../reports.ts";
import {
  storeSetupSchema,
  type TestFile,
  testFileSchema,
  type TestFileText,
  type TestPhase,
  testPhaseSchema,
  type TestType,
  testTypeSchema,
  writtenTagSchema,
} from "../../tags/tags.contract.ts";

/**
 * slice-047f: `tests-kept`, no test is lost without a word. By cl-albo1, 2026-12-24, after bfg-mono-repo's check of the same name. In
 * `packages/vitest-preset/src/daily/testsKept/`. One comparison, used twice: by `pnpm quick`, on the files a branch changed, and by the daily, on every
 * test there is.
 */

/** A test's name with those it's under, its trailing tags taken off, so a tag more isn't another test. As written, or as Vitest gives it. */
export const testNameSchema = defaultBranded("TestNameKept", z.string().min(1)).schema();
export type TestName = Inferred<typeof testNameSchema>;

/**
 * What a test is counted as: **one of the types there are, `testTypeSchema`'s, every one** (devalbo, 2026-12-24: "we should count all test
 * types"), as its tag says or else its folder. `shared`: in a `shared-test/`, whose tests are each run's own type, so by the text alone
 * they're counted by themselves.
 */
export const countedTypeSchema = z.enum([...testTypeSchema.options, "shared"]);
export type CountedType = Inferred<typeof countedTypeSchema>;
/**
 * The first run that has it: one of `testPhaseSchema`'s, or `blocked`, in none, waiting for what its `blocked-by:` names. As its tag says,
 * or its type's usual one.
 */
export const runsFromSchema = z.enum([...testPhaseSchema.options, "blocked"]);
export type RunsFrom = Inferred<typeof runsFromSchema>;
export type UsualRun = Readonly<Record<TestType, TestPhase>>;
export const USUAL_RUN: UsualRun = {
  unit: "check+",
  property: "check+",
  seams: "check+",
  integration: "check+",
  e2e: "check+",
  stress: "daily+",
};

/**
 * A test, with its level and when it runs (devalbo, 2026-12-24: "tests-kept should also record level, right?"). Both are from its tags, which
 * Vitest's report has for each test, and which `test-tags`' readers have for the text.
 */
export const keptTestSchema = z.strictObject({
  name: testNameSchema,
  type: countedTypeSchema,
  runs: runsFromSchema,
  /**
   * Which stores it runs on, as its `store-setup:` tag says, or what it's under; `any` where nothing does. **Not how many projects list it:** each
   * feature is listed in all four, and its steps settle as they run which of them it's for (cl-vk7/521#1).
   */
  setup: storeSetupSchema,
});
export type KeptTest = Inferred<typeof keptTestSchema>;

/** A file's tests, once each however many projects list it. The same name twice in it is there twice. */
export const testsOfFileSchema = z.strictObject({
  file: testFileSchema,
  tests: z.array(keptTestSchema),
});
export type TestsOfFile = Inferred<typeof testsOfFileSchema>;

/** The folder the listing was made in, whole. */
export const repoRootSchema = defaultBranded("RepoRootListed", z.string().startsWith("/")).schema();
export type RepoRoot = Inferred<typeof repoRootSchema>;

const manySchema = counted("tests, none among them", z.number().int().nonnegative());
export const listedCommitSchema = defaultBranded(
  "ListedCommit",
  z.string().regex(/^[0-9a-f]{40}$/u),
).schema();
export type ListedCommit = Inferred<typeof listedCommitSchema>;

/**
 * Every test there was at a commit: one file, written over at each landing and by the daily, its history git's. **None kept yet is no tests,**
 * so the first day finds nothing gone and records what there is (devalbo, 2026-12-24: "assume zero and start recording").
 */
export const testsRecordSchema = z.strictObject({
  format: z.literal(1),
  commit: listedCommitSchema,
  kinds: z.array(z.strictObject({ kind: kindNameSchema, files: z.array(testsOfFileSchema) })),
});
export type TestsRecord = Inferred<typeof testsRecordSchema>;

/** Where tests are counted together: a package's folder, or the features' folder. */
export const testsPlaceSchema = defaultBranded("TestsPlace", z.string().min(1)).schema();
export type TestsPlace = Inferred<typeof testsPlaceSchema>;

/** Each type counted, every one there, so one that's added and not counted doesn't compile. */
export type CountedByType = Readonly<Record<CountedType, Inferred<typeof manySchema>>>;
/**
 * The type each kind of run gives a test of no tag. Every kind has its line, so a kind that's added can't be left out either: the two lists,
 * `testKindSchema` of runs and `testTypeSchema` of tests, are tied here and nowhere else.
 */
export type TypeOfKind = Readonly<Record<TestKind, TestType>>;
export const TYPE_OF_KIND: TypeOfKind = {
  unit: "unit",
  integration: "integration",
  property: "property",
  seams: "seams",
  scenarios: "integration",
  "scenarios-whole": "integration",
  "scenarios-quick": "integration",
  stress: "stress",
};

const inFileSchema = z.strictObject({ file: testFileSchema, test: keptTestSchema });
export const weakerSchema = z.strictObject({ was: inFileSchema, now: inFileSchema });
export type Weaker = Inferred<typeof weakerSchema>;

export const testsComparedSchema = z.strictObject({
  /** In no file any more. One reworded is here, and its new words among the added: which it was, a reader sees. */
  gone: z.array(testsOfFileSchema),
  /**
   * Gone from one file, and another has one more of its name than it had: paired one for one, those alike in level, first run and setup first,
   * then by file. Neither gone nor added. **A name another file had already is no pair,** so one taken out beside it is gone (cl-vk7/521#2).
   */
  moved: manySchema,
  added: manySchema,
  /**
   * There still, in this file or moved to another, and at another level, run by fewer runs, or of another `store-setup` than it was: from a
   * check to the daily, by hand, or blocked; from `integration/` to `stress/`; from `each` to `sqlite-only`. Any other setup is here, more
   * stores or fewer, since how many each means is dalbo's own table and not the preset's. **Tests of one name in one file are paired one for one as
   * `moved` pairs them,** those alike first, so one taken out isn't read as the other made weaker (cl-rp1/624#2). Said, never a failure. One run by more runs, and else
   * as it was, isn't here.
   */
  weaker: z.array(weakerSchema),
  /**
   * Each type in each place where more are gone than added, said first. It doesn't fail (devalbo, 2026-12-26). By type, or ten unit tests more would hide five
   * property tests fewer.
   */
  fewer: z.array(
    z.strictObject({
      place: testsPlaceSchema,
      type: countedTypeSchema,
      by: manySchema.refine((by) => by > 0),
    }),
  ),
});
export type TestsCompared = Inferred<typeof testsComparedSchema>;
export type CompareTests = (
  was: readonly TestsOfFile[],
  now: readonly TestsOfFile[],
  placeOf: (file: TestFile) => TestsPlace,
) => TestsCompared;

/**
 * The tests written in a file's text, by what it parses to, none of it run. **A table written there counts a test for each row,** an
 * Outline's Examples or an `each`'s array, all by the one name as written; a table that's a name or a call counts one, the landing having a
 * name for each. Names are `declaringCalls`', under `taggedInTypeScript`. One that doesn't parse isn't none: `quick` ends 2, naming it.
 */
export type TestsWritten = (
  file: TestFile,
  text: TestFileText,
) =>
  | { readonly is: "read"; readonly tests: TestsOfFile }
  | { readonly is: "does-not-parse"; readonly file: TestFile };

type OneOf<List> = List extends readonly (infer One)[] ? One : never;
type FileListed = OneOf<Listed["report"]["testResults"]>;
/** What `tests:list` reads, with each test's tags, which the report has and `listedReportSchema` drops today. */
export interface ListedWithTags {
  readonly kind: Listed["kind"];
  readonly files: readonly {
    readonly name: FileListed["name"];
    readonly tests: readonly (OneOf<FileListed["assertionResults"]> & {
      readonly tags: readonly Inferred<typeof writtenTagSchema>[];
    })[];
  }[];
}
/** `root` is taken off each file's path, or one folder's record compared with another's would call every test moved. */
export type RecordOf = (
  commit: ListedCommit,
  listed: readonly ListedWithTags[],
  root: RepoRoot,
) => TestsRecord;

/** What's kept of one landing, for good, by its commit: `<folder>/landings/<commit>.json`. The names of all are in `<folder>/tests.json`, written over. */
export const landingTestsSchema = z.strictObject({
  format: z.literal(1),
  commit: listedCommitSchema,
  /** The record it was compared with; null for the first there is. */
  before: listedCommitSchema.nullable(),
  counts: z.array(
    z.strictObject({
      place: testsPlaceSchema,
      type: countedTypeSchema,
      runs: runsFromSchema,
      many: manySchema.refine((many) => many > 0),
    }),
  ),
  compared: testsComparedSchema,
});
export type LandingTests = Inferred<typeof landingTestsSchema>;

/** A landing since the last record that changed a file with a test gone: the one being landed, or more where one went unrecorded. */
export interface LandingHere {
  readonly commit: ListedCommit;
  readonly subject: ShownWords;
}
/**
 * What's said. Nothing found fails, fewer or not: a person judges it (devalbo, 2026-12-26). The command alone exits 2 where it couldn't look, and
 * then nothing's written; else the record is, or the next landing would be asked about this one's (cl-vk7/521#5).
 * Where any test is gone, the last line in `pnpm quick` asks for the hand-off to say why each went.
 * `landings` is empty in `pnpm quick`. The gone are named whether or not there are fewer.
 */
export type TestsKeptSaid = (
  compared: TestsCompared,
  landings: ReadonlyMap<TestFile, readonly LandingHere[]>,
  /**
   * A landing's and the daily's: how many of each type in each package, then and now (devalbo: "count tests per package and per type"). A place that's
   * new was none of any, and one that's gone is none now. Null in `quick`, which reads the changed files alone.
   */
  counts: ReadonlyMap<
    TestsPlace,
    { readonly was: CountedByType; readonly now: CountedByType }
  > | null,
) => { readonly lines: readonly ShownWords[] };
