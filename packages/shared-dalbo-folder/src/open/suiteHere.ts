import { shownWords } from "dalbo-brands";
import type { SharedDalboFolder, SharedFolderNeeds } from "#src/sharedDalboFolder.contract.ts";
import { type LivingId, suiteSchema } from "#src/sharedRecord.contract.ts";
import { tried } from "./changed.ts";
import type { OnceASecond } from "./onceASecond.ts";
import { type Progress, progressOf } from "./progress.ts";
import { type Started, suiteStarted } from "./suiteStarting.ts";

/** This process's own suite (slice-031h2): asked again it has the same answer, and it says so as it ends. */

const FINISHED = suiteSchema.shape.ended.unwrap().parse("finished");
const NOBODY = { ended: new Map<LivingId, null>(), said: () => {} };

/** As the process ends by itself, its suite has finished, and its run where it was one by itself. One try, and nobody's waited for. */
const finished = (needs: SharedFolderNeeds, { suite }: Started) => {
  tried(needs, NOBODY, ({ running }) => {
    const alone = running.some(({ run }) => run.id === suite.run && run.pid === suite.pid);
    const ids = [suite.id, ...(alone ? [suite.run] : [])];
    return {
      changes: { ended: ids.map((id) => ({ id, how: FINISHED, exitCode: null })) },
      answer: null,
    };
  });
};

type SuiteHere = Pick<SharedDalboFolder, "suiteStarting" | "progressed" | "waitsForPerson">;
interface Here extends Started {
  readonly progress: Progress;
}

/** Said as the process ends. Its tests have ended: a folder that's gone by now is said, and fails nothing. Its workers are free either way. */
const saidAsItEnds = (needs: SharedFolderNeeds, here: Here, shown: OnceASecond) => {
  needs.asItEnds(() => {
    try {
      here.progress.atLast();
      finished(needs, here);
      shown.wanted();
      shown.atLast();
    } catch (error) {
      needs.say.line(shownWords(`not said that it ended: ${String(error)}`));
    }
  });
};

export const suiteHere = (needs: SharedFolderNeeds, shown: OnceASecond): SuiteHere => {
  const its = new Map<"suite", Here>();
  const progress = () => {
    const has = its.get("suite");
    if (has === undefined) throw new Error("no suite has started in this process");
    return has.progress;
  };
  const starting = (started: Started) => {
    const here = { ...started, progress: progressOf(needs, started) };
    its.set("suite", here);
    shown.wanted();
    needs.eachSecond(here.progress.second);
    saidAsItEnds(needs, here, shown);
    return started.workers.length;
  };
  return {
    suiteStarting: (asks) =>
      its.get("suite")?.workers.length ?? starting(suiteStarted(needs, asks)),
    progressed: (now) => {
      progress().progressed(now);
    },
    waitsForPerson: () => {
      progress().waitsForPerson();
    },
  };
};
