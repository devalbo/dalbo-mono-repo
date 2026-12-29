import { type DeepReadonly, type ShownWords, shownWords } from "dalbo-brands";
import type { TestCase } from "vitest/node";
import { z } from "zod";
import type { RefuseRun } from "./expectedFailures.ts";
import {
  type AtTheRunsEnd,
  type BroughtBy,
  broughtBySchema,
  letByMarkSchema,
  type TaggedRan,
  taggedRanSchema,
  waitingForSchema,
} from "./letBy.contract.ts";

/**
 * What a run's end says of its tests of what isn't built yet (slice-041, Design 7). Each that ran failed, or was let by and has the
 * mark: one that did neither passed, or skipped itself, and fails the run, where its package's `After` is left out too.
 */

export const atTheRunsEnd: AtTheRunsEnd = (ran) => {
  const marks = ran.flatMap(({ mark }) => (mark === null ? [] : [mark.letBy]));
  return {
    waiting: [...Map.groupBy(marks, (mark) => mark)]
      .toSorted(([one], [other]) => (one < other ? -1 : 1))
      .map(([broughtBy, { length }]) => waitingForSchema.parse({ broughtBy, tests: length })),
    unjudged: ran.filter(({ state, mark }) => state !== "failed" && mark === null),
  };
};

/** A collected test, once the run has ended, as far as this looks. */
type Ended = DeepReadonly<
  Pick<TestCase, "fullName" | "tags"> & { readonly options: Pick<TestCase["options"], "mode"> }
> & {
  readonly result: () => DeepReadonly<Pick<ReturnType<TestCase["result"]>, "state">>;
  readonly meta: () => DeepReadonly<ReturnType<TestCase["meta"]>>;
};
export interface FileEnded {
  readonly children: { readonly allTests: () => Iterable<Ended> };
}

const GROUP = "not-built:";
/** What a test's tag says it waits for: null with none, and with one that's no slice or item, which `test-tags` refuses. */
const waitsFor = (tags: Ended["tags"]): BroughtBy | null => {
  const tag = tags.find((each) => each.startsWith(GROUP));
  return broughtBySchema.safeParse(tag?.slice(GROUP.length)).data ?? null;
};

/** The mark alone: a test's `meta` may have others' in it. */
const metaSchema = z.object(letByMarkSchema.shape);
/** The tagged tests that ran: neither one Vitest was told to leave out, nor one a stopped run never came to. */
const taggedRanIn = ({ children }: FileEnded): readonly TaggedRan[] =>
  [...children.allTests()].flatMap((test) => {
    const { mode } = test.options;
    const tag = waitsFor(test.tags);
    const { state } = test.result();
    if (tag === null || mode === "skip" || mode === "todo" || state === "pending") return [];
    const mark = metaSchema.safeParse(test.meta()).data ?? null;
    return [taggedRanSchema.parse({ test: test.fullName, tag, state, mark })];
  });

const WHY: Readonly<Record<Exclude<TaggedRan["state"], "failed">, ShownWords>> = {
  passed: shownWords("it passes now: take the tag off"),
  skipped: shownWords("it skipped itself, so nobody knows whether it's built"),
};
const lineOf = ({ test, tag, state }: TaggedRan): ShownWords =>
  shownWords(`  ${test}: not-built:${tag}: ${state === "failed" ? "" : WHY[state]}`);

const HEADING =
  "A test of what isn't built yet fails for that, and its package's After lets it by (slice-041):";

/** What Vitest calls of a reporter at a run's end, as far as this one hears it. */
interface EndOfRun {
  readonly onTestRunEnd: (files: Iterable<FileEnded>) => void;
}
/** Where a run's own words go. */
export type SaysRun = (words: ShownWords) => void;

/** Says how many wait for each thing, none where none do; and has the run fail for each that was never judged. */
export const sayingWhatWaits = (say: SaysRun, refuse: RefuseRun): EndOfRun => ({
  onTestRunEnd: (files) => {
    const { waiting, unjudged } = atTheRunsEnd([...files].flatMap((file) => taggedRanIn(file)));
    if (waiting.length > 0) {
      const each = waiting.map(({ broughtBy, tests }) => `${tests} for ${broughtBy}`).join(", ");
      say(shownWords(`not built yet, and failing for that: ${each}`));
    }
    if (unjudged.length > 0) {
      refuse(shownWords([HEADING, ...unjudged.map((one) => lineOf(one)), ""].join("\n")));
    }
  },
});

/** On the run's own stdout. */
export const saidOnStdout: SaysRun = (words) => {
  process.stdout.write(`${words}\n`);
};
