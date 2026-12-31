import { shownWords, type ShownWords } from "dalbo-brands";
import {
  KEEPALIVE_SECONDS,
  LOOKS_TILL_ABANDONED,
  type LookedAt,
  type RecordChanges,
  type SharedFolderNeeds,
  type SuiteProgress,
} from "#src/sharedDalboFolder.contract.ts";
import type { TakenWorker } from "#src/sharedRecord.contract.ts";
import { type OnceASecond, onceASecond } from "./onceASecond.ts";
import type { Started } from "./suiteStarting.ts";

/** How far a suite has got, which is what keeps it alive, and what it fails for the want of (slice-031h2, Design 12). */

export interface Progress {
  readonly progressed: (now: SuiteProgress) => void;
  readonly waitsForPerson: () => void;
  readonly second: () => void;
  /** What was said last and not told yet, told: a suite may end within the second. */
  readonly atLast: () => void;
}
/** Before the first part's done. */
const NOTHING_YET: SuiteProgress = { done: 0, of: 0, files: [] };
type Doing = NonNullable<RecordChanges["doing"]>[number];

/** Each worker with the file it's on: one that's on a file still keeps it, and a new one goes to a worker with none. */
const doingNow = (
  before: readonly Doing[],
  files: SuiteProgress["files"],
  since: TakenWorker["doingSince"],
): readonly Doing[] => {
  const kept = new Set(before.flatMap(({ doing }) => (doing === null ? [] : [doing])));
  const fresh = files.filter((file) => !kept.has(file));
  const free = before.filter(({ doing }) => doing === null || !files.includes(doing));
  const given = new Map(free.map(({ worker }, at) => [worker, fresh[at] ?? null]));
  return before.map((each) => {
    const doing = given.get(each.worker);
    if (doing === undefined) return each;
    return { worker: each.worker, doing, doingSince: doing === null ? null : since };
  });
};

const stuckLine = ({ done, of, files }: SuiteProgress): ShownWords =>
  shownWords(
    `no progress in 2 minutes: ${files.length === 0 ? "between files" : files.join(", ")}, ${done} of ${of}; break it into smaller parts`,
  );

/** Told to the record once a second at the most. Where it's busy it's dropped: what's next to be told says as much. */
const telling = (
  needs: SharedFolderNeeds,
  { suite, workers }: Started,
  said: () => SuiteProgress,
): OnceASecond => {
  const doing = new Map<"now", readonly Doing[]>();
  const none = workers.map((worker) => ({ worker, doing: null, doingSince: null }));
  return onceASecond(
    () => {
      const { done, of, files } = said();
      const progressAt = needs.now();
      const now = doingNow(doing.get("now") ?? none, files, progressAt);
      const changes: RecordChanges = {
        ended: [],
        progress: { id: suite.id, done, of, progressAt },
        doing: now,
      };
      if (needs.record.atOnce(() => ({ changes, answer: null })).is === "busy") return;
      doing.set("now", now);
    },
    () => false,
  );
};

interface Quietness extends Pick<Progress, "waitsForPerson" | "second"> {
  /** It has said something. */
  readonly heard: () => void;
}

/**
 * How long a suite has said nothing, in ticks a second apart: kept alive while it waits for a person, and otherwise failed after
 * enough of them, naming what it was on.
 */
const quietness = (
  needs: SharedFolderNeeds,
  { suite }: Started,
  said: () => SuiteProgress,
): Quietness => {
  const ticks = new Map<"since", LookedAt["looks"]>();
  const waiting = new Set<"person">();
  return {
    heard: () => {
      waiting.clear();
      ticks.clear();
    },
    waitsForPerson: () => {
      waiting.add("person");
      ticks.clear();
    },
    second: () => {
      const since = (ticks.get("since") ?? 0) + 1;
      ticks.set("since", since);
      const forPerson = waiting.has("person");
      if (forPerson && since % KEEPALIVE_SECONDS === 0) needs.life.keep(suite.id);
      if (!forPerson && since >= LOOKS_TILL_ABANDONED) throw new Error(stuckLine(said()));
    },
  };
};

export const progressOf = (needs: SharedFolderNeeds, started: Started): Progress => {
  const { suite } = started;
  const last = new Map<"said", SuiteProgress>();
  const said = () => last.get("said") ?? NOTHING_YET;
  const told = telling(needs, started, said);
  const quiet = quietness(needs, started, said);
  return {
    atLast: told.atLast,
    progressed: (now) => {
      needs.life.keep(suite.id);
      quiet.heard();
      last.set("said", now);
      told.wanted();
    },
    waitsForPerson: () => {
      if (suite.watching === 0) {
        throw new Error(`${suite.package}:${suite.tests} isn't open for anybody to come back to`);
      }
      quiet.waitsForPerson();
    },
    second: () => {
      told.second();
      quiet.second();
    },
  };
};
