import { type DeepReadonly, type ShownWords, shownWords } from "dalbo-brands";
import type { Reporter, TestCase, TestModule, TestSuite } from "vitest/node";
import { type TestTag, testTagSchema } from "#src/tags/tags.contract.ts";
import type { SaysRun } from "./atTheRunsEnd.ts";
import type { RefuseRun } from "./expectedFailures.ts";
import { type HearsWhatsAsked, whatsAsked } from "./runAsked.ts";
import {
  type Ended,
  endedSchema,
  type NotForThisRun,
  projectNameSchema,
  type TestInRun,
  testInRunSchema,
} from "./skipsItself.contract.ts";
import { isDeliberate, skipsJudged, skipsSaid } from "./skipsItself.ts";
import type { RunAsked } from "./writtenOff.contract.ts";
import { type Collected, type FileCollected, skippedByIn } from "./writtenOff.ts";

/** What a run's tests came to, as Vitest has it at the end, for what's judged of its skips (slice-040b, Design 1). */

/** How a run ended, as Vitest says it: `interrupted` where it was stopped, as by `--bail`. */
type HowEnded = Parameters<NonNullable<Reporter["onTestRunEnd"]>>[2];
type IsStopped = ReturnType<typeof Boolean>;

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

/** One that ran, or skipped itself; none for one that was never come to, which in a stopped run may be any that's skipped. */
const ranAs = (test: TestInRun, one: Finished, isStopped: IsStopped): readonly Ended[] => {
  const { state } = one.result();
  if (state === "pending") return [];
  if (state === "skipped" && (isStopped || neverCameTo(one.parent))) return [];
  return [endedSchema.parse({ is: state === "skipped" ? "skipped-itself" : state, test })];
};

/** By which of the tags that the run skips: the deliberate one, where another run's is there too. */
const skippedBy = (tags: readonly TestTag[], told: ReadonlySet<TestTag>): TestTag | undefined => {
  const by = tags.filter((tag) => told.has(tag));
  return by.find((tag) => isDeliberate(tag)) ?? by[0];
};

interface RunSoFar {
  readonly asked: RunAsked;
  readonly isStopped: IsStopped;
}
const endedIn = (file: FileFinished, { asked, isStopped }: RunSoFar): readonly Ended[] => {
  const told = skippedByIn(file);
  return [...file.children.allTests()].flatMap((one) => {
    const { mode } = one.options;
    // One that's no tag of ours is `test-tags`' to refuse.
    const tags = one.tags.flatMap((tag) => testTagSchema.safeParse(tag).data ?? []);
    if (tags.some((tag) => tag.startsWith("not-built:"))) return [];
    const test = testInRunSchema.parse({
      project: file.project.name,
      file: file.relativeModuleId,
      test: one.fullName,
      tags,
    });
    if (mode !== "skip" && mode !== "todo") return ranAs(test, one, isStopped);
    const tag = skippedBy(tags, told);
    // A filter leaves a test out by the same mode as a tag does, so there which it was can't be told; and a stopped run came to only some.
    return tag === undefined || asked === "some-by-a-filter" || isStopped
      ? []
      : [endedSchema.parse({ is: "skipped-by-tag", test, tag })];
  });
};

/** Whether its config names it: Vitest calls one that has no name "", or its place among the run's projects, as "0". */
const isNamed = ({ project }: FileFinished) => projectNameSchema.safeParse(project.name).success;
/** Each file of one: a run of several has an outer project with no name either, and no file. */
const unnamedIn = (files: readonly FileFinished[]): readonly ShownWords[] =>
  files
    .filter((file) => !isNamed(file))
    .map(({ relativeModuleId }) =>
      shownWords(`  ${relativeModuleId}: its project has no name: give its config one`),
    );

const HEADING =
  "A test is expected to pass, and a skip is written beside it, where its setup is (slice-040b):";
const UNNAMED = "A test project has a name, so a run can say whose each test is (slice-040b):";

/** What Vitest calls of a reporter, as far as this one hears it. */
interface OfRun extends HearsWhatsAsked {
  readonly onTestRunEnd: (
    files: Iterable<FileFinished>,
    unhandled: DeepReadonly<Parameters<NonNullable<Reporter["onTestRunEnd"]>>[1]>,
    how: HowEnded,
  ) => void;
}

/** Says what a run didn't do, nothing where it did it all; and has it fail for each test whose skip isn't as it's written. */
export const judgingSkips = (notFor: NotForThisRun, say: SaysRun, refuse: RefuseRun): OfRun => {
  const { hears, asked } = whatsAsked();
  return {
    ...hears,
    onTestRunEnd: (files, _unhandled, how) => {
      const each = [...files];
      const unnamed = unnamedIn(each);
      const run = { asked: asked(), isStopped: how === "interrupted" };
      const named = each.filter((file) => isNamed(file));
      const { refused, ...rest } = skipsJudged(
        notFor,
        named.flatMap((file) => endedIn(file, run)),
      );
      for (const words of skipsSaid(rest)) say(words);
      if (unnamed.length > 0) refuse(shownWords([UNNAMED, ...unnamed, ""].join("\n")));
      if (refused.length > 0) refuse(shownWords([HEADING, ...refused, ""].join("\n")));
    },
  };
};
