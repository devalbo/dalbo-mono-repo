import { shownWords } from "dalbo-brands";
import { workersInAllOf } from "#src/decide/workersInAll.ts";
import type { OpenSharedDalboFolder, SharedFolderNeeds } from "#src/sharedDalboFolder.contract.ts";
import type { CheckRun } from "#src/sharedRecord.contract.ts";
import { onceASecond } from "./onceASecond.ts";
import { runEnded, runStarted } from "./runs.ts";
import { suiteHere } from "./suiteHere.ts";
import { abandonedTidied } from "./tidying.ts";

/** The one interface to `~/.dalbo`, over whatever it's given (slice-031h2, Design 6). What it holds is this process's own. */

/** The view, written after a change; one that can't be is said, and stops nothing. */
const viewOf = (needs: SharedFolderNeeds) =>
  onceASecond(() => {
    try {
      needs.view(needs.record.running(), needs.lastChange());
    } catch (error) {
      needs.say.line(shownWords(`the view of ~/.dalbo can't be written: ${String(error)}`));
    }
  });

export const openSharedDalboFolder: OpenSharedDalboFolder = (needs) => {
  const runs = new Map<"run", CheckRun>();
  const shown = viewOf(needs);
  const suite = suiteHere(needs, shown);
  const set = new Set<"seconds">();
  const secondsShown = () => {
    if (set.has("seconds")) return;
    set.add("seconds");
    needs.eachSecond(shown.second);
    needs.asItEnds(shown.atLast);
  };
  return {
    ...suite,
    suiteStarting: (asks) => {
      const many = suite.suiteStarting(asks);
      secondsShown();
      return many;
    },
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
    tidyAbandoned: () => {
      const tidied = abandonedTidied(needs);
      if (tidied.length > 0) shown.wanted();
      return tidied;
    },
    runningChecks: needs.record.running,
    lastChange: needs.lastChange,
    viewBesideRecord: () => {
      const [record, view] = [needs.lastChange(), needs.viewShows()];
      return { record, view, inSync: view?.number === record.number };
    },
    workersInAll: () => workersInAllOf(needs.settings(), needs.cores()),
  };
};
