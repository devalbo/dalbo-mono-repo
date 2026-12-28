import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { Workers } from "#src/machine.contract.ts";
import type { BeforeIt, WorkerLimits, WorkersFor } from "#src/sharedDalboFolder.contract.ts";
import type { RunAndSuites, TakenWorker } from "#src/sharedRecord.contract.ts";

/** Who starts, and with how many (slice-031h2, Design 6): format 1's rule for good, so an older dalbo and a newer one never decide apart. */

type Workspace = RunAndSuites["run"]["workspace"];
type Asking = Parameters<WorkersFor>[0];
const manySchema = counted("workers, none or more", z.number().int().nonnegative());
type Many = Inferred<typeof manySchema>;

/** What's taken now: all there is, a workspace's own part, and in each what a run left open has till a person closes it. */
interface Taken {
  readonly numbers: ReadonlySet<TakenWorker["worker"]>;
  readonly byWorkspace: ReadonlyMap<Workspace, Part>;
  readonly open: Many;
}
interface Part {
  readonly taken: Many;
  readonly open: Many;
}

const NONE: Part = { taken: 0, open: 0 };

const partOf = ({ suites }: RunAndSuites): Part => {
  const had = suites.map(({ suite, workers }) => ({ many: workers.length, open: suite.watching }));
  return {
    taken: had.reduce((sum, { many }) => sum + many, 0),
    open: had.reduce((sum, { many, open }) => sum + many * open, 0),
  };
};

const takenIn = (running: readonly RunAndSuites[]): Taken => {
  const byWorkspace = new Map<Workspace, Part>();
  for (const each of running) {
    const { workspace } = each.run;
    const [before, more] = [byWorkspace.get(workspace) ?? NONE, partOf(each)];
    byWorkspace.set(workspace, { taken: before.taken + more.taken, open: before.open + more.open });
  }
  const workers = running.flatMap(({ suites }) => suites.flatMap((suite) => suite.workers));
  return {
    numbers: new Set(workers.map(({ worker }) => worker)),
    byWorkspace,
    open: [...byWorkspace.values()].reduce((sum, { open }) => sum + open, 0),
  };
};

const partIn = ({ byWorkspace }: Taken, workspace: Workspace): Part =>
  byWorkspace.get(workspace) ?? NONE;

/** The most it could ever have: what's left by the computer's limit and by its workspace's own, with each run left open taken out. */
const roomOf = ({ workspaceMost }: Asking, { open }: Part, roomInAll: Many) =>
  Math.max(0, Math.min(roomInAll, (workspaceMost ?? Infinity) - open));

/** The fewest a suite can start with, and what its workspace's own limit leaves it; null for one that could never start. */
const needOf = (suite: Asking, part: Part, roomInAll: Many) => {
  const { most, least, typed, workspaceMost } = suite;
  const room = roomOf(suite, part, roomInAll);
  if (room < (typed === 1 ? least : 1)) return null;
  return {
    need: Math.min(least, most, room),
    freeOfItsOwn: (workspaceMost ?? Infinity) - part.taken,
  };
};

/** The most `suite` could ever have while these run: what a refusal says beside what it needs. */
export const mostItCouldHave = (
  suite: Asking,
  running: readonly RunAndSuites[],
  { inAll, workspace }: WorkerLimits,
): Many => {
  const taken = takenIn(running);
  return roomOf(suite, partIn(taken, workspace), inAll - taken.open);
};

/** What each of those ahead needs, first to last. One whose run can't be found is abandoned, and the next change ends it. */
const needsAhead = ({ running, queue }: BeforeIt, taken: Taken, inAll: Workers) => {
  const workspaces = new Map(running.map(({ run }) => [run.id, run.workspace]));
  return queue.flatMap((ahead) => {
    const workspace = workspaces.get(ahead.run);
    if (workspace === undefined) return [];
    const its = needOf(ahead, partIn(taken, workspace), inAll - taken.open);
    return its === null ? [] : [{ workspace, ...its }];
  });
};

/** What those ahead are to have, by workspace: another's that its own limit holds back holds nobody else back. */
const keptAhead = (
  before: BeforeIt,
  taken: Taken,
  { inAll, workspace: own }: WorkerLimits,
): ReadonlyMap<Workspace, Many> => {
  const kept = new Map<Workspace, Many>();
  for (const { workspace, need, freeOfItsOwn } of needsAhead(before, taken, inAll)) {
    const withIts = (kept.get(workspace) ?? 0) + need;
    if (workspace === own || withIts <= freeOfItsOwn) kept.set(workspace, withIts);
  }
  return kept;
};

export const workersFor: WorkersFor = (suite, before, limits) => {
  const taken = takenIn(before.running);
  const own = needOf(suite, partIn(taken, limits.workspace), limits.inAll - taken.open);
  if (own === null) return "never";
  const kept = keptAhead(before, taken, limits);
  const keptInAll = [...kept.values()].reduce((sum, many) => sum + many, 0);
  const free = Math.min(
    limits.inAll - taken.numbers.size - keptInAll,
    own.freeOfItsOwn - (kept.get(limits.workspace) ?? 0),
  );
  if (free < own.need) return "wait";
  const many: Workers = Math.min(suite.most, free);
  return Array.from({ length: limits.inAll }, (_, at) => at + 1)
    .filter((worker) => !taken.numbers.has(worker))
    .slice(0, many);
};
