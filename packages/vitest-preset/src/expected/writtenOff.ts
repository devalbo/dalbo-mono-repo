import { type DeepReadonly, shownWords } from "dalbo-brands";
import type { TestCase, TestModule, TestSpecification, Vitest } from "vitest/node";
import { reportLineSchema, type TestTag, testTagSchema } from "../tags/tags.contract.ts";
import type { RefuseRun } from "./expectedFailures.ts";
import {
  type RunAsked,
  type WrittenOff,
  type WrittenOffRefused,
  writtenOffSchema,
} from "./writtenOff.contract.ts";

/**
 * A test skipped where it's written says why by a tag, or fails its run (slice-040). Vitest is asked, not the source read,
 * as for one expected to fail: however it was skipped, by `it.skip`, an option, its `describe`'s. One that skips itself as
 * it runs isn't one: its mode is still `run`.
 */

export const writtenOffRefused: WrittenOffRefused = (asked, tests, skippedBy) =>
  asked === "some-by-a-filter"
    ? []
    : tests
        .filter(({ tags }) => !tags.some((tag) => skippedBy.has(tag)))
        .map(({ file, test }) =>
          reportLineSchema.parse(
            `  ${file} > ${test}: skipped with no tag that says why. Give it one (blocked-by:<slice>, …), or take the skip off`,
          ),
        );

/** A run's own filters, by a name or a tag, as far as this looks. */
type Filters = Pick<Vitest["config"], "testNamePattern"> &
  DeepReadonly<Pick<Vitest["config"], "tagsFilter">>;
/** A test file of the run, with the lines asked for in it, where some were. */
type FileAsked = DeepReadonly<Pick<TestSpecification, "testLines">>;

/** A filter by file leaves no test of a file out, so it isn't one. */
export const askedOf = (
  { testNamePattern, tagsFilter }: Filters,
  files: readonly FileAsked[],
): RunAsked =>
  testNamePattern !== undefined ||
  (tagsFilter ?? []).length > 0 ||
  files.some(({ testLines }) => (testLines ?? []).length > 0)
    ? "some-by-a-filter"
    : "every-test";

/** A collected test, and its file, as far as this looks. */
type Collected = DeepReadonly<
  Pick<TestCase, "fullName" | "tags"> & { readonly options: Pick<TestCase["options"], "mode"> }
>;
export interface FileCollected {
  readonly relativeModuleId: TestModule["relativeModuleId"];
  readonly children: { readonly allTests: () => Iterable<Collected> };
  /** Its project's tags, each with whether the run was told to skip it. */
  readonly project: {
    readonly config: DeepReadonly<Pick<TestModule["project"]["config"], "tags">>;
  };
}

/** The tests of a file that Vitest was told to skip, or to do later, as they're written. */
const writtenOffIn = ({ relativeModuleId, children }: FileCollected): readonly WrittenOff[] =>
  [...children.allTests()].flatMap(({ fullName, tags, options: { mode } }) =>
    mode === "skip" || mode === "todo"
      ? [writtenOffSchema.parse({ file: relativeModuleId, test: fullName, mode, tags })]
      : [],
  );
const skippedByIn = ({ project }: FileCollected): ReadonlySet<TestTag> =>
  new Set(
    project.config.tags
      .filter(({ skip }) => skip === true)
      .map(({ name }) => testTagSchema.parse(name)),
  );

interface WithFilters {
  readonly config: Filters;
}
/** What Vitest calls of a reporter, as far as this one hears it. */
interface OfRun {
  readonly onInit: (vitest: WithFilters) => void;
  readonly onTestRunStart: (files: readonly FileAsked[]) => void;
  readonly onTestRunEnd: (files: Iterable<FileCollected>) => void;
}

/** An `only` gives the rest of its file the mode `skip` too, and nothing tells them apart; it fails by its own name. */
const HEADING =
  "A test skipped where it's written says why (slice-040). Where one here isn't, its file has an `only`: take that off:";

/** Says each such test at a run's end, and has the run fail: `refuse` is told the lines. */
export const refusingWrittenOff = (refuse: RefuseRun): OfRun => {
  // As Vitest told them, the last of each what holds: what this run was, and a watched one's next.
  const filters: Filters[] = [{}];
  const asked: RunAsked[] = ["every-test"];
  return {
    onInit: ({ config }) => {
      filters.push(config);
    },
    onTestRunStart: (files) => {
      asked.push(...filters.slice(-1).map((last) => askedOf(last, files)));
    },
    onTestRunEnd: (files) => {
      const all = [...files];
      const lines = asked
        .slice(-1)
        .flatMap((last) =>
          all.flatMap((file) => writtenOffRefused(last, writtenOffIn(file), skippedByIn(file))),
        );
      if (lines.length > 0) refuse(shownWords([HEADING, ...lines, ""].join("\n")));
    },
  };
};
