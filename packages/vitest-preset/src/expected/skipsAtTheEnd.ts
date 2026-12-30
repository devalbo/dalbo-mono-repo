import { type DeepReadonly, shownWords } from "dalbo-brands";
import type { TestCase, TestModule, TestSuite } from "vitest/node";
import { type TestTag, testTagSchema } from "#src/tags/tags.contract.ts";
import type { SaysRun } from "./atTheRunsEnd.ts";
import type { RefuseRun } from "./expectedFailures.ts";
import { type HearsWhatsAsked, whatsAsked } from "./runAsked.ts";
import {
  type Ended,
  endedSchema,
  type NotForThisRun,
  type TestInRun,
  testInRunSchema,
} from "./skipsItself.contract.ts";
import { isDeliberate, skipsJudged, skipsSaid } from "./skipsItself.ts";
import type { RunAsked } from "./writtenOff.contract.ts";
import { type Collected, type FileCollected, skippedByIn } from "./writtenOff.ts";

/** What a run's tests came to, as Vitest has it at the end, for what's judged of its skips (slice-040b, Design 1). */

/** A `describe`, or a file, which has none over it. */
interface Over {
  readonly errors: () => DeepReadonly<ReturnType<TestSuite["errors"]>>;
  readonly parent?: Over;
}
type Finished = Collected & {
  readonly result: () => DeepReadonly<Pick<ReturnType<TestCase["result"]>, "state">>;
  readonly parent: Over;
};
export interface FileFinished {
  readonly relativeModuleId: FileCollected["relativeModuleId"];
  readonly children: { readonly allTests: () => Iterable<Finished> };
  readonly project: FileCollected["project"] & {
    readonly name: TestModule["project"]["name"];
  };
}

/** Whether a hook over a test failed: Vitest leaves such a test as one that skipped itself, and it never came to be run. Its run fails by the hook's own error. */
const neverCameTo = (over: Over): boolean =>
  over.errors().length > 0 || (over.parent !== undefined && neverCameTo(over.parent));

/** One that ran, or skipped itself; none for one that a stopped run never came to. */
const ranAs = (test: TestInRun, one: Finished): readonly Ended[] => {
  const { state } = one.result();
  if (state === "pending" || (state === "skipped" && neverCameTo(one.parent))) return [];
  return [endedSchema.parse({ is: state === "skipped" ? "skipped-itself" : state, test })];
};

/** By which of the tags that the run skips: the deliberate one, where another run's is there too. */
const skippedBy = (tags: readonly TestTag[], told: ReadonlySet<TestTag>): TestTag | undefined => {
  const by = tags.filter((tag) => told.has(tag));
  return by.find((tag) => isDeliberate(tag)) ?? by[0];
};

const endedIn = (file: FileFinished, asked: RunAsked): readonly Ended[] => {
  const told = skippedByIn(file);
  return [...file.children.allTests()].flatMap((one) => {
    const { mode } = one.options;
    // One that's no tag of ours is `test-tags`' to refuse.
    const tags = one.tags.flatMap((tag) => testTagSchema.safeParse(tag).data ?? []);
    if (tags.some((tag) => tag.startsWith("not-built:"))) return [];
    const test = testInRunSchema.parse({
      // Vitest's name for a run that its config gives none is an empty one.
      project: file.project.name === "" ? "unnamed" : file.project.name,
      file: file.relativeModuleId,
      test: one.fullName,
      tags,
    });
    if (mode !== "skip" && mode !== "todo") return ranAs(test, one);
    const tag = skippedBy(tags, told);
    // A filter leaves a test out by the same mode as a tag does, so there which it was can't be told.
    return tag === undefined || asked === "some-by-a-filter"
      ? []
      : [endedSchema.parse({ is: "skipped-by-tag", test, tag })];
  });
};

const HEADING =
  "A test is expected to pass, and a skip is written beside it, where its setup is (slice-040b):";

/** What Vitest calls of a reporter, as far as this one hears it. */
interface OfRun extends HearsWhatsAsked {
  readonly onTestRunEnd: (files: Iterable<FileFinished>) => void;
}

/** Says what a run didn't do, nothing where it did it all; and has it fail for each test whose skip isn't as it's written. */
export const judgingSkips = (notFor: NotForThisRun, say: SaysRun, refuse: RefuseRun): OfRun => {
  const { hears, asked } = whatsAsked();
  return {
    ...hears,
    onTestRunEnd: (files) => {
      const { refused, ...rest } = skipsJudged(
        notFor,
        [...files].flatMap((file) => endedIn(file, asked())),
      );
      for (const words of skipsSaid(rest)) say(words);
      if (refused.length > 0) refuse(shownWords([HEADING, ...refused, ""].join("\n")));
    },
  };
};
