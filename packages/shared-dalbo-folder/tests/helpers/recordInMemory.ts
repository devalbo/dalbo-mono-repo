import type {
  RecordChangesWithUsualTimes,
  UsualTime,
  UsualTimesNeeded,
} from "#src/heaviest.contract.ts";
import type { RecordChanges } from "#src/sharedDalboFolder.contract.ts";
import type {
  CheckRun,
  LivingId,
  Moment,
  RecordChange,
  RunAndSuites,
  Suite,
  TakenWorker,
} from "#src/sharedRecord.contract.ts";

/** The record's tables, in memory (slice-031h2): what a change does to them, and a worker given twice refused, as SQLite does. */
export interface RecordInMemory {
  readonly running: () => readonly RunAndSuites[];
  readonly suites: ReadonlyMap<LivingId, Suite>;
  readonly runs: ReadonlyMap<LivingId, CheckRun>;
  readonly change: () => RecordChange["number"];
  /** When the last of them was; null where there's been none but its making. */
  readonly changedAt: () => Moment | null;
  readonly usualTime: UsualTimesNeeded["usualTime"];
  readonly apply: (changes: RecordChangesWithUsualTimes, now: Moment) => void;
}

/** The changes' numbers: one for each thing that happened, and none for progress. */
const happenedIn = ({ run, suite, ended }: RecordChanges): readonly LivingId[] => [
  ...(run === undefined ? [] : [run.id]),
  ...(suite === undefined ? [] : [suite.id]),
  ...ended.map(({ id }) => id),
];

/** The rows of workers after a change: those taken now, and what each is on. */
const workersAfter = (
  before: ReadonlyMap<TakenWorker["worker"], TakenWorker>,
  { workers: taken = [], doing = [] }: RecordChanges,
): readonly TakenWorker[] => {
  const twice = taken.find(({ worker }) => before.has(worker));
  if (twice !== undefined) throw new Error(`worker ${twice.worker} is taken`);
  const on = new Map(doing.map((each) => [each.worker, each]));
  return [...before.values(), ...taken].map((row) => ({ ...row, ...on.get(row.worker) }));
};

const keyOf = ({ workspace, package: its, tests }: Parameters<UsualTimesNeeded["usualTime"]>[0]) =>
  JSON.stringify([workspace, its, tests]);

export const recordInMemory = (): RecordInMemory => {
  const runs = new Map<LivingId, CheckRun>();
  const suites = new Map<LivingId, Suite>();
  const workers = new Map<TakenWorker["worker"], TakenWorker>();
  const happened: Moment[] = [];
  const usualTimes = new Map<ReturnType<typeof keyOf>, UsualTime>();

  const ending = ({ id, how, exitCode }: RecordChanges["ended"][number], now: Moment) => {
    const [run, suite] = [runs.get(id), suites.get(id)];
    if (run !== undefined)
      runs.set(id, { ...run, endedAt: now, exitCode: exitCode ?? run.exitCode });
    if (suite === undefined) return;
    suites.set(id, { ...suite, endedAt: now, ended: how });
    for (const { worker } of [...workers.values()].filter((each) => each.suite === id)) {
      workers.delete(worker);
    }
  };
  return {
    runs,
    suites,
    change: () => happened.length + 1,
    changedAt: () => happened.at(-1) ?? null,
    usualTime: (of) => usualTimes.get(keyOf(of)) ?? null,
    running: () =>
      [...runs.values()]
        .filter(({ endedAt }) => endedAt === null)
        .map((run) => ({
          run,
          suites: [...suites.values()]
            .filter((suite) => suite.run === run.id && suite.endedAt === null)
            .map((suite) => ({
              suite,
              workers: [...workers.values()].filter((each) => each.suite === suite.id),
            })),
        })),
    apply: (changes, now) => {
      const { run, suite, progress, ended, usualTime } = changes;
      if (usualTime !== undefined) usualTimes.set(keyOf(usualTime), usualTime);
      if (run !== undefined) runs.set(run.id, run);
      if (suite !== undefined) suites.set(suite.id, suite);
      const its = progress === undefined ? undefined : suites.get(progress.id);
      if (its !== undefined) suites.set(its.id, { ...its, ...progress });
      for (const each of ended) ending(each, now);
      for (const row of workersAfter(workers, changes)) workers.set(row.worker, row);
      happened.push(...happenedIn(changes).map(() => now));
    },
  };
};
