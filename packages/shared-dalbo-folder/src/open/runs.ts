import { RECORD_FORMAT_WITH_USUAL_TIMES } from "#src/heaviest.contract.ts";
import {
  type CheckRunStarting,
  KEEPALIVE_SECONDS,
  type LookedAt,
  type SharedDalboFolder,
  type SharedFolderNeeds,
} from "#src/sharedDalboFolder.contract.ts";
import { type CheckRun, suiteSchema } from "#src/sharedRecord.contract.ts";
import { changed } from "./changed.ts";
import type { OnceASecond } from "./onceASecond.ts";
import { watching } from "./watching.ts";

/** The command that starts a run's suites (slice-031h2, Design 1): its row, its keepalive, and what it's told as it ends. */

const FINISHED = suiteSchema.shape.ended.unwrap().parse("finished");
const ABANDONED = suiteSchema.shape.ended.unwrap().parse("abandoned");

const rowOf = (needs: SharedFolderNeeds, starting: CheckRunStarting): CheckRun => ({
  ...starting,
  ...needs.from(),
  id: needs.newId.run(),
  format: RECORD_FORMAT_WITH_USUAL_TIMES,
  pid: needs.pid(),
  since: needs.now(),
  endedAt: null,
  exitCode: null,
});

export const runStarted = (
  needs: SharedFolderNeeds,
  starting: CheckRunStarting,
  shown: Pick<OnceASecond, "wanted">,
): CheckRun => {
  const run = rowOf(needs, starting);
  needs.life.hold(run.id);
  changed(needs, watching(needs, run.id), () => ({ changes: { run }, answer: null }));
  shown.wanted();
  const seconds = new Map<"since", LookedAt["looks"]>();
  needs.eachSecond(() => {
    const since = (seconds.get("since") ?? 0) + 1;
    seconds.set("since", since);
    if (since % KEEPALIVE_SECONDS === 0) needs.life.keep(run.id);
  });
  return run;
};

/** Where a suite of it is still there the run isn't ended, or that one's workers would be nobody's: the last to go ends it. */
export const runEnded = (
  needs: SharedFolderNeeds,
  run: CheckRun,
  exitCode: NonNullable<CheckRun["exitCode"]>,
): ReturnType<SharedDalboFolder["checkRunEnding"]> => {
  changed(needs, watching(needs, run.id), ({ running }) => {
    const still = running.some((each) => each.run.id === run.id && each.suites.length > 0);
    return {
      changes: still
        ? { run: { ...run, exitCode } }
        : { ended: [{ id: run.id, how: FINISHED, exitCode }] },
      answer: null,
    };
  });
  const { who, command, purpose } = run;
  return needs.record
    .endedOf(run.id)
    .filter(({ ended }) => ended === ABANDONED)
    .map((suite) => ({ run: { who, command, purpose }, suite, freed: [] }));
};
