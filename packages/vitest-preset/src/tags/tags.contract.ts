import { defaultBranded, type Inferred, shownWords } from "dalbo-brands";
import type { InlineConfig } from "vitest/node";
import { z } from "zod";
import {
  joinsFaultSchema,
  joinsValueSchema,
  type TestTypeWord,
  testTypeSchema,
} from "./kinds.contract.ts";

/**
 * slice-031f's contract, as code: every tag a test may carry, what's wrong with one, and what Vitest is told of them.
 * Its meanings are in 031f-tags.contract.md. On the branch: `packages/vitest-preset/src/tags/tags.contract.ts`.
 */

// ---- One tag

const SLICE = String.raw`\d{3}[a-z0-9]*`;
/** A test's ID, a form each for its type (Design 3a). A feature file's scenarios have one of their own. */
export const TEST_ID_FORMS: Readonly<Record<TestTypeWord | "feature" | "shared", RegExp>> = {
  feature: /^(?![UPIETC]-)[A-Z][A-Z0-9]*(?:-[A-Z][A-Z0-9]*)*-[A-Z]?\d+[a-z]?\d*$/u,
  unit: /^U(?:-[A-Z0-9]+)+$/u,
  property: /^P(?:-[A-Z0-9]+)+$/u,
  integration: /^I(?:-[A-Z0-9]+)+$/u,
  e2e: /^E(?:-[A-Z0-9]+)+$/u,
  stress: /^T(?:-[A-Z0-9]+)+$/u,
  /** In a `shared-test/`: a case several packages run, as a unit test in one and an integration test in another. */
  shared: /^C(?:-[A-Z0-9]+)+$/u,
};
const ANY_TEST_ID = Object.values(TEST_ID_FORMS)
  .map(({ source }) => `(?:${source})`)
  .join("|");
export const testPhaseSchema = z.enum(["quick+", "check+", "daily+", "by-hand"]);
export type TestPhase = Inferred<typeof testPhaseSchema>;
export const storeSetupSchema = z.enum([
  "any",
  "each",
  "all-together",
  "sqlite-and-evolu",
  "with-sqlite",
  "with-evolu",
  "with-json",
  "without-json",
  "folder-lock",
  "single",
  "sqlite-only",
  "evolu-only",
  "json-only",
  "none",
]);

/** What a test waits for: a slice or a backlog item. */
const waitedForSchema = z
  .string()
  .regex(
    new RegExp(`^(?:slice-${SLICE}|item-[1-9]\\d*)$`, "u"),
    shownWords("slice-002e, or item-12"),
  );

/** Every group, and its values: the one table. A script in the dailies holds the guide's to it. */
export const TAG_GROUPS = {
  slice: defaultBranded(
    "SliceTagValue",
    z.string().regex(new RegExp(`^${SLICE}$`, "u"), shownWords("a slice, as 012d")),
  ).schema(),
  "test-id": defaultBranded(
    "TestId",
    z
      .string()
      .regex(
        new RegExp(ANY_TEST_ID, "u"),
        shownWords("capitals and a number, as TX-02, or U-, P-, I-, E-, T- or C- and words"),
      ),
  ).schema(),
  command: defaultBranded(
    "CommandTagValue",
    z.string().regex(/^[a-z]+(?:-[a-z]+)*$/u, shownWords("a command, as sliks-tx")),
  ).schema(),
  "test-type": testTypeSchema,
  "test-phase": testPhaseSchema,
  /** Never run: it can't be yet. */
  "blocked-by": defaultBranded("BlockedByValue", waitedForSchema).schema(),
  /** Run, and let by only while it fails because what this names isn't built (slice-041): `src/expected/letBy.contract.ts`. */
  "not-built": defaultBranded("NotBuiltValue", waitedForSchema).schema(),
  flaky: z.enum(["unknown", "load", "timing", "order", "relay"]),
  "store-setup": storeSetupSchema,
  joins: joinsValueSchema,
};
export const tagGroupSchema = z.enum([
  "slice",
  "test-id",
  "command",
  "test-type",
  "test-phase",
  "blocked-by",
  "not-built",
  "flaky",
  "store-setup",
  "joins",
]);
export type TagGroup = Inferred<typeof tagGroupSchema>;
/** Those a test may have several of; of every other, one, counting its describe's, its Rule's and its Feature's. */
export const SEVERAL: readonly TagGroup[] = ["slice", "command", "blocked-by", "flaky"];
/** Tags that have ended, by what's written before the value, and what took the place of each. None yet. */
export const retiredTagSchema = z.strictObject({
  was: defaultBranded("RetiredTag", z.string().min(1)).schema(),
  endedBy: defaultBranded("TagEndedBy", z.string().min(1)).schema(),
  instead: defaultBranded("TagInstead", z.string().min(1)).schema(),
});
export type RetiredTag = Inferred<typeof retiredTagSchema>;
export const RETIRED: readonly RetiredTag[] = [];

/** A tag, as Vitest has it: `group:value`, with no `@`. Read from a file, and made nowhere else. */
export const testTagSchema = defaultBranded(
  "TestTag",
  z.string().refine((tag) => {
    const [group = "", ...value] = tag.split(":");
    const known = tagGroupSchema.safeParse(group);
    return known.success && TAG_GROUPS[known.data].safeParse(value.join(":")).success;
  }, "a tag is group:value, both from the list"),
).schema();
export type TestTag = Inferred<typeof testTagSchema>;

// ---- Tags as they're written

export const testFileSchema = defaultBranded("TestFile", z.string().min(1)).schema();
export type TestFile = Inferred<typeof testFileSchema>;
export const testFileTextSchema = defaultBranded("TestFileText", z.string()).schema();
export type TestFileText = Inferred<typeof testFileTextSchema>;
export const writtenTagSchema = defaultBranded("WrittenTag", z.string().min(1)).schema();
export const lineNumberSchema = defaultBranded("LineNumber", z.int().positive()).schema();
/** What carries tags, and what it's under, outermost first. */
export const taggedSchema = z.strictObject({
  file: testFileSchema,
  line: lineNumberSchema,
  on: z.enum(["feature", "rule", "scenario", "examples", "describe", "test"]),
  /** As written, right or wrong, the `@` off. */
  tags: z.array(z.strictObject({ tag: writtenTagSchema, line: lineNumberSchema })),
  /** The lines of what it's under, in its file. */
  under: z.array(lineNumberSchema),
});
export type Tagged = Inferred<typeof taggedSchema>;
/**
 * Every one in a file, those with no tag too. `notRead`: the lines of a TypeScript test's `tags` that isn't a list of
 * plain strings, the rest of the file read all the same. `does-not-parse`: a feature or TypeScript, nothing thrown, so
 * one broken file fails alone and stops no other's run (cl-rp1/301#5).
 */
export const taggedInSchema = z.discriminatedUnion("is", [
  z.strictObject({
    is: z.literal("read"),
    tagged: z.array(taggedSchema),
    notRead: z.array(lineNumberSchema),
  }),
  z.strictObject({ is: z.literal("does-not-parse"), line: lineNumberSchema.nullable() }),
]);
export type TaggedInFile = Inferred<typeof taggedInSchema>;
interface GherkinLocation {
  readonly line: z.input<typeof lineNumberSchema>;
}
/** A node of a feature, as far as this looks: what quickpickle's `parseGherkin` gives fits it. Each name and line is read by its schema. */
export interface GherkinNode {
  readonly location: GherkinLocation;
  readonly tags: readonly {
    readonly name: z.input<typeof writtenTagSchema>;
    readonly location: GherkinLocation;
  }[];
}
export interface GherkinScenario extends GherkinNode {
  readonly examples: readonly GherkinNode[];
}
export interface GherkinRule extends GherkinNode {
  readonly children: readonly { readonly scenario?: GherkinScenario }[];
}
export interface GherkinFeature extends GherkinNode {
  readonly children: readonly {
    readonly scenario?: GherkinScenario;
    readonly rule?: GherkinRule;
  }[];
}
/** quickpickle's, handed in by `dalbo`, since the preset hasn't it; it throws where a feature doesn't parse. */
export type ParseGherkin = (text: TestFileText) => { readonly feature?: GherkinFeature };
export type TaggedInFeature = (
  file: TestFile,
  text: TestFileText,
  parse: ParseGherkin,
) => TaggedInFile;
/** By Vite's `parseSync`, given `{ lang: "ts" }`. */
export type TaggedInTypeScript = (file: TestFile, text: TestFileText) => TaggedInFile;

// ---- What's wrong

export const tagFaultCodeSchema = z.enum([
  "TAG_NOT_KNOWN",
  "TAG_RETIRED",
  "TAG_SAID_TWICE",
  "TAG_NOT_READ",
  "FILE_NOT_PARSED",
  "ID_TWICE",
  "ID_OF_ANOTHER_TYPE",
  "TYPE_IN_UNIT_FOLDER",
  "TYPE_IN_SHARED_TEST",
  "COMMAND_NOT_KNOWN",
  "NOT_BUILT_OUT_OF_PLACE",
  "NOT_BUILT_AND_BLOCKED",
  ...joinsFaultSchema.options,
]);
export const tagFaultSchema = z.strictObject({
  code: tagFaultCodeSchema,
  file: testFileSchema,
  line: lineNumberSchema,
  tag: writtenTagSchema.nullable(),
  /** The other place, for the two that are of two. */
  also: z.strictObject({ file: testFileSchema, line: lineNumberSchema }).nullable(),
});
export type TagFault = Inferred<typeof tagFaultSchema>;
/** By file, then line. `commands`: the catalog's, their spaces as `-`, with `commit-msg` and `secrets-scan`. */
export type TagFaults = (
  files: ReadonlyMap<TestFile, TaggedInFile>,
  commands: ReadonlySet<Inferred<(typeof TAG_GROUPS)["command"]>>,
  retired: readonly RetiredTag[],
) => readonly TagFault[];
/** Where tests are kept: each has to have given the check something. */
export const testPlaceSchema = z.enum(["features", "tests", "shared-test"]);
export type TestPlace = Inferred<typeof testPlaceSchema>;
export const countSchema = defaultBranded("TestCount", z.int().nonnegative()).schema();
export const reportLineSchema = defaultBranded("ReportLine", z.string()).schema();
/**
 * What the check says, and its exit: 0 only with no fault and no place empty. Pure: the bin reads git and the files,
 * and prints this.
 */
export type TagsReport = (
  files: ReadonlyMap<TestFile, TaggedInFile>,
  faults: readonly TagFault[],
  retired: readonly RetiredTag[],
) => {
  readonly lines: readonly Inferred<typeof reportLineSchema>[];
  readonly exit: 0 | 1;
  readonly read: Readonly<Record<TestPlace, Inferred<typeof countSchema>>>;
};
/**
 * The type its folder gives; a feature file's is `integration`, and `e2e/`'s and `stress/`'s their own. `shared` in a
 * `shared-test/`, whose tests are each run's own type.
 */
export type TypeByFolder = (file: TestFile) => TestTypeWord | "shared";

// ---- What Vitest is told

/** `DALBO_TEST_RUN`; `check` where it isn't set. `whole` is a check with each scenario on every store it could differ on (slice-031d); `quick` is `pnpm quick`'s (slice-031g). */
export const testRunSchema = z.enum(["quick", "check", "whole", "daily"]);
export type TestRun = Inferred<typeof testRunSchema>;
/**
 * A run's `tags`: every one written in its own files **and in every package's `shared-test/`**, once, right or wrong,
 * since Vitest stops a file with a tag that isn't in the list; and every value of the four closed groups, written or not,
 * since it stops a filter that names one too. `skip` on `blocked-by:…` and `test-phase:by-hand`
 * always, and on `test-phase:daily+` and `test-type:stress` but in `daily`.
 */
export type TagsForVitest = (
  files: Iterable<TaggedInFile>,
  run: TestRun,
) => NonNullable<InlineConfig["tags"]>;
