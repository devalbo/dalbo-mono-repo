import { type DeepReadonly, shownWords } from "dalbo-brands";
import type { TestCase, TestModule } from "vitest/node";
import { reportLineSchema, type TestTag, testTagSchema } from "#src/tags/tags.contract.ts";
import type { RefuseRun } from "./expectedFailures.ts";
import { type HearsWhatsAsked, whatsAsked } from "./runAsked.ts";
import {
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

/** A collected test, and its file, as far as this looks. */
export type Collected = DeepReadonly<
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
/** The tags a file's project was told to skip. */
export const skippedByIn = ({ project }: Pick<FileCollected, "project">): ReadonlySet<TestTag> =>
  new Set(
    project.config.tags
      .filter(({ skip }) => skip === true)
      .map(({ name }) => testTagSchema.parse(name)),
  );

/** What Vitest calls of a reporter, as far as this one hears it. */
interface OfRun extends HearsWhatsAsked {
  readonly onTestRunEnd: (files: Iterable<FileCollected>) => void;
}

/** An `only` gives the rest of its file the mode `skip` too, and nothing tells them apart; it fails by its own name. */
const HEADING =
  "A test skipped where it's written says why (slice-040). Where one here isn't, its file has an `only`: take that off:";

/** Says each such test at a run's end, and has the run fail: `refuse` is told the lines. */
export const refusingWrittenOff = (refuse: RefuseRun): OfRun => {
  const { hears, asked } = whatsAsked();
  return {
    ...hears,
    onTestRunEnd: (files) => {
      const all = [...files];
      const lines = all.flatMap((file) =>
        writtenOffRefused(asked(), writtenOffIn(file), skippedByIn(file)),
      );
      if (lines.length > 0) refuse(shownWords([HEADING, ...lines, ""].join("\n")));
    },
  };
};
