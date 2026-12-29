import { broughtBySchema, endOf, letBy, type LetByMark } from "dalbo-vitest-preset";
import { After } from "quickpickle";
import type { TaskMeta } from "vitest";
import type { StepWord } from "#tests/helpers/real/words.ts";

/** A row of a system that nobody has written for: let by while it fails for that alone, and failing the check the day it passes (slice-041). */

const TAG = "@not-built:";
/** After every other hook, whose own faults it has to see. */
const LAST = 1000;

/** As much of a row's world as is judged. */
interface Judged {
  readonly info: {
    readonly tags: readonly StepWord[];
    readonly errors: Parameters<typeof endOf>[0];
  };
  readonly context: {
    readonly skip: (note: StepWord) => void;
    readonly task: { readonly meta: Readonly<TaskMeta> };
  };
}
const judges = ({ info, context }: Judged): void => {
  const tagged = info.tags.find((each) => each.startsWith(TAG));
  if (tagged === undefined) return;
  const mark: LetByMark = { letBy: broughtBySchema.parse(tagged.slice(TAG.length)) };
  const answer = letBy(mark.letBy, endOf(info.errors));
  if (answer.is === "passes-now") throw new Error(answer.note);
  if (answer.is === "as-it-ended") return;
  // Vitest gives a test's mark to its reporters from here alone.
  Reflect.set(context.task.meta, "letBy", mark.letBy);
  context.skip(answer.note);
};
After({
  weight: LAST,
  f: (world: Judged) => {
    judges(world);
    return Promise.resolve();
  },
});
