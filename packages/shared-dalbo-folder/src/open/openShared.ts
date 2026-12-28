import { workersInAllOf } from "#src/decide/workersInAll.ts";
import type {
  OpenSharedDalboFolder,
  SharedDalboFolder,
  SharedFolderNeeds,
} from "#src/sharedDalboFolder.contract.ts";
import type { CheckRun } from "#src/sharedRecord.contract.ts";
import type { OnceASecond } from "./onceASecond.ts";
import { runEnded, runStarted } from "./runs.ts";
import { suiteHere } from "./suiteHere.ts";
import { viewKept } from "./viewKept.ts";
import { abandonedTidied } from "./tidying.ts";

/** The one interface to `~/.dalbo`, over whatever it's given (slice-031h2, Design 6). What it holds is this process's own. */

/** The view told of each second and of the end, from the first that starts here, and the once. */
const secondsShownOnce = (needs: SharedFolderNeeds, shown: OnceASecond) => {
  const set = new Set<"seconds">();
  return () => {
    if (set.has("seconds")) return;
    set.add("seconds");
    needs.eachSecond(shown.second);
    needs.asItEnds(shown.atLast);
  };
};

type RunHere = Pick<SharedDalboFolder, "checkRunStarting" | "checkRunEnding">;

/** This process's own run, where it's the command that starts the suites. */
const runHere = (
  needs: SharedFolderNeeds,
  shown: OnceASecond,
  secondsShown: () => void,
): RunHere => {
  const runs = new Map<"run", CheckRun>();
  return {
    checkRunStarting: (run) => {
      const row = runStarted(needs, run, shown);
      runs.set("run", row);
      secondsShown();
      return row.id;
    },
    checkRunEnding: (exitCode) => {
      const run = runs.get("run");
      if (run === undefined) throw new Error("no run has started in this process");
      const abandoned = runEnded(needs, run, exitCode);
      shown.wanted();
      return abandoned;
    },
  };
};

export const openSharedDalboFolder: OpenSharedDalboFolder = (needs) => {
  const shown = viewKept(needs);
  const suite = suiteHere(needs, shown);
  const secondsShown = secondsShownOnce(needs, shown);
  return {
    ...suite,
    ...runHere(needs, shown, secondsShown),
    suiteStarting: (asks) => {
      const many = suite.suiteStarting(asks);
      secondsShown();
      return many;
    },
    tidyAbandoned: () => {
      const tidied = abandonedTidied(needs);
      if (tidied.length > 0) shown.wanted();
      return tidied;
    },
    runningChecks: needs.record.running,
    suitesEndedOf: needs.record.endedOf,
    lastChange: needs.lastChange,
    viewBesideRecord: () => {
      const [record, view] = [needs.lastChange(), needs.viewShows()];
      return { record, view, inSync: view?.number === record.number };
    },
    workersInAll: () => workersInAllOf(needs.settings(), needs.cores()),
  };
};
