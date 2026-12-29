import { shownWords } from "dalbo-brands";
import type { ParseGherkin } from "#src/tags/read/gherkin.contract.ts";
import type { TestFile, TestFileText } from "#src/tags/tags.contract.ts";
import { compareTests } from "./compared.ts";
import { placeOf } from "./place.ts";
import { testsKeptSaid } from "./said.ts";
import type { TestsKeptSaid, TestsWritten } from "./testsKept.contract.ts";
import { writtenInTypeScript } from "./written.ts";
import { writtenInFeature } from "./writtenInFeature.ts";

/** The files a branch changed, for `pnpm quick`: each as it was where the branch left, and as it is (slice-047f, Design 3). */

export interface ChangedTests {
  readonly file: TestFile;
  /** Null where it wasn't there. */
  readonly was: TestFileText | null;
  /** Null where it's gone. */
  readonly now: TestFileText | null;
}
/** distinct set: how this command ends, and not how a lint rule is set. 2 where one couldn't be read, and so nothing was compared; nothing found fails. */
type Kept = ReturnType<TestsKeptSaid> & { readonly exit: 0 | 2 };
const SAY_WHY =
  "say in the hand-off why each went: what it tested went too, or what tests that now";

export const changedTestsKept = (changed: readonly ChangedTests[], parse: ParseGherkin): Kept => {
  const inFeature = writtenInFeature(parse);
  const readAs = (time: "was" | "now"): readonly ReturnType<TestsWritten>[] =>
    changed.flatMap(({ file, [time]: text }) => {
      if (text === null) return [];
      return [(file.endsWith(".feature") ? inFeature : writtenInTypeScript)(file, text)];
    });
  const [was, now] = [readAs("was"), readAs("now")];
  const tests = (all: typeof was) => all.flatMap((one) => (one.is === "read" ? [one.tests] : []));
  const kept = compareTests(tests(was), tests(now), placeOf);
  const unread = new Set([...was, ...now].flatMap((one) => (one.is === "read" ? [] : [one.file])));
  if (unread.size > 0) {
    const lines = [...unread].map((file) =>
      shownWords(`tests-kept: ${file} doesn't parse, now or where the branch left: not compared`),
    );
    return { lines, exit: 2 };
  }
  const { lines } = testsKeptSaid(kept, new Map(), null);
  return {
    lines: kept.gone.length === 0 ? lines : [...lines, shownWords(`  ${SAY_WHY}`)],
    exit: 0,
  };
};
