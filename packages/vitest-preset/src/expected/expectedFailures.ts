import { shownWords, type ShownWords } from "dalbo-brands";
import type { TestCase, TestModule } from "vitest/node";

/**
 * No test may be expected to fail (devalbo, 2026-12-22: "in general, i'm not a fan of expected test
 * failures"; slice-031a). One takes any failure for the one expected, so a new fault passes under it.
 * Vitest is asked, not the source read: each test it collected says whether it's marked, however it
 * was, by `it.fails`, an option, its `describe`'s, and one skipped too. A fault known and not mended is
 * a backlog item, its test written with its fix.
 */

/** A collected test, as far as this looks. */
type Collected = Pick<TestCase, "fullName"> & {
  readonly options: Pick<TestCase["options"], "fails">;
};

/** A test file's, and its path from the package. */
export interface CollectedFile {
  readonly relativeModuleId: TestModule["relativeModuleId"];
  readonly children: { readonly allTests: () => Iterable<Collected> };
}

/** The tests in `files` marked as expected to fail, a line each, naming the file. */
export const markedToFail = (files: Iterable<CollectedFile>): readonly ShownWords[] =>
  [...files].flatMap((file) =>
    [...file.children.allTests()]
      .filter(({ options }) => options.fails === true)
      .map(({ fullName }) => shownWords(`  ${file.relativeModuleId} > ${fullName}`)),
  );

/** What Vitest calls of a reporter at a run's end, as far as this one hears it. */
interface EndOfRun {
  readonly onTestRunEnd: (files: Iterable<CollectedFile>) => void;
}

/** Has a run fail, saying why. */
export type RefuseRun = (words: ShownWords) => void;

/** Says each marked test at a run's end, and has the run fail: `refuse` is told the lines. */
export const refusingExpectedFailures = (refuse: RefuseRun): EndOfRun => ({
  onTestRunEnd: (files) => {
    const marked = markedToFail(files);
    if (marked.length === 0) return;
    refuse(
      shownWords(
        [
          "No test may be expected to fail (slice-031a): put it right, or take it out and put the fault on the backlog.",
          ...marked,
          "",
        ].join("\n"),
      ),
    );
  },
});

/** On the run's own stderr, its exit 1 whatever its tests did. */
export const refusedByExit: RefuseRun = (words) => {
  process.stderr.write(`${words}\n`);
  process.exitCode = 1;
};
