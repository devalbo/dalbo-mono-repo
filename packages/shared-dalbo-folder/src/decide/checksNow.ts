import type { ChecksNow } from "#src/checksNow.contract.ts";
import type { LivingId, RunAndSuites } from "#src/sharedRecord.contract.ts";

/** Which of the checks the record has open are there, and which have gone (slice-046f1, Design 2). */

/** The record's open runs, read before the locks were looked at and after, and whose locks were held between the two. */
export interface LookedTwice {
  readonly before: readonly RunAndSuites[];
  readonly held: ReadonlySet<LivingId>;
  readonly after: readonly RunAndSuites[];
}

const idsIn = (running: readonly RunAndSuites[]): ReadonlySet<LivingId> =>
  new Set(running.flatMap(({ run, suites }) => [run.id, ...suites.map(({ suite }) => suite.id)]));

/**
 * A run is there while its command is, or any suite of it: one started by itself holds one lock for both, by the suite's name. What isn't
 * held has gone only where it's open after too: one that ended well in between is in neither.
 */
export const partedNow = ({
  before,
  held,
  after,
}: LookedTwice): Pick<ChecksNow, "there" | "gone"> => {
  const open = idsIn(after);
  const parted = before.map(({ run, suites }) => {
    const here = suites.filter(({ suite }) => held.has(suite.id));
    return {
      run,
      here,
      lost: suites.filter(({ suite }) => !held.has(suite.id) && open.has(suite.id)),
      isThere: held.has(run.id) || here.length > 0,
    };
  });
  return {
    there: parted.filter(({ isThere }) => isThere).map(({ run, here }) => ({ run, suites: here })),
    gone: parted
      .filter(({ run, lost, isThere }) => open.has(run.id) && (lost.length > 0 || !isThere))
      .map(({ run, lost }) => ({ run, suites: lost })),
  };
};
