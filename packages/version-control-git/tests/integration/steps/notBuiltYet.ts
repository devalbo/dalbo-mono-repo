import { After, type QuickPickleWorld } from "quickpickle";
import { broughtBySchema, endOf, letBy } from "dalbo-vitest-preset";

/** A row of a system that nobody has written for: let by while it fails for that alone, and failing the check the day it passes (slice-041). */

const TAG = "@not-built:";
/** After every other hook, whose own faults it has to see. */
const LAST = 1_000;

const judges = ({ info, context }: QuickPickleWorld): void => {
  const tagged = info.tags.find((each) => each.startsWith(TAG));
  if (tagged === undefined) return;
  const tag = broughtBySchema.parse(tagged.slice(TAG.length));
  const answer = letBy(tag, endOf(info.errors));
  if (answer.is === "passes-now") throw new Error(answer.note);
  if (answer.is === "as-it-ended") return;
  Object.assign(context.task.meta, { letBy: tag });
  context.skip(answer.note);
};
After({
  weight: LAST,
  f: (world: QuickPickleWorld) => {
    judges(world);
    return Promise.resolve();
  },
});
