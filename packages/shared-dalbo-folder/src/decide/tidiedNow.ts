import { suiteSchema, type LivingId, type RunAndSuites } from "#src/sharedRecord.contract.ts";
import type { RecordChanges, TidiedSuite } from "#src/sharedDalboFolder.contract.ts";

/**
 * What the next change by anyone puts right first (slice-031h2, Design 3): a suite whose file nobody holds has gone, and its
 * workers are free; so has a run whose command and last suite have.
 */
export interface TidiedNow {
  readonly ended: RecordChanges["ended"];
  readonly left: readonly RunAndSuites[];
  readonly tidied: readonly TidiedSuite[];
}

/** Whose it was, and what's free again. */
export const tidiedOf = ({ run, suites }: RunAndSuites): readonly TidiedSuite[] =>
  suites.map(({ suite, workers }) => ({
    run: { who: run.who, command: run.command, purpose: run.purpose },
    suite,
    freed: workers.map(({ worker }) => worker),
  }));

const howSchema = suiteSchema.shape.ended.unwrap();
const GONE = howSchema.parse("gone");
const ABANDONED = howSchema.parse("abandoned");

const ends = (ids: readonly LivingId[], how: typeof GONE): RecordChanges["ended"] =>
  ids.map((id) => ({ id, how, exitCode: null }));

/** `byWatch` are those this process ended itself: they're said as abandoned, though somebody else's change got there first. */
export const tidiedNow = (
  running: readonly RunAndSuites[],
  there: ReadonlySet<LivingId>,
  byWatch: ReadonlyMap<LivingId, TidiedSuite | null>,
): TidiedNow => {
  const parted = running.map(({ run, suites }) => ({
    here: { run, suites: suites.filter(({ suite }) => there.has(suite.id)) },
    gone: { run, suites: suites.filter(({ suite }) => !there.has(suite.id)) },
  }));
  const stays = ({ run, suites }: RunAndSuites) => suites.length > 0 || there.has(run.id);
  const here = parted.map((each) => each.here);
  const left = here.filter((each) => !stays(each));
  const gone = parted.flatMap((each) => tidiedOf(each.gone));
  const abandoned = [...byWatch.values()].filter((each) => each !== null);
  const others = gone.filter(({ suite }) => !byWatch.has(suite.id));
  const ended = [...others.map(({ suite }) => suite.id), ...left.map(({ run }) => run.id)];
  return {
    left: here.filter((each) => stays(each)),
    tidied: [...abandoned, ...others],
    ended: [
      ...ends(
        abandoned.map(({ suite }) => suite.id),
        ABANDONED,
      ),
      ...ends(ended, GONE),
    ],
  };
};
