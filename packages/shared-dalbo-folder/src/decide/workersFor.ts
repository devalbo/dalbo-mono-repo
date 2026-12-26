import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { Workers } from "#src/machine.contract.ts";
import type {
  AskingWithHeaviest,
  LimitsWithHeaviest,
  WorkersForWithHeaviest,
} from "#src/heaviest.contract.ts";
import type { RunAndSuites, Suite, TakenWorker } from "#src/sharedRecord.contract.ts";
import { heaviestHold, isHeaviest, leastNowWhere, reallyKept } from "./heaviest.ts";

/**
 * Who starts, and with how many (slice-031h2, Design 6), and what the heaviest leave the rest (slice-031h1). From here it's the rule for
 * good, so an older dalbo and a newer one never decide apart.
 */

type Workspace = RunAndSuites["run"]["workspace"];
type Asking = Omit<AskingWithHeaviest, "patient">;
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

/** The limits, and what those running leave of them. */
interface Now {
  readonly limits: LimitsWithHeaviest;
  readonly taken: Taken;
  /** What could ever be had, while the runs left open stay open. */
  readonly roomInAll: Many;
  /** The most the heaviest have between them, and what they may still take: none where they have more already, as beside an older dalbo. */
  readonly hold: Many;
  readonly heaviestMayTake: Many;
}
const nowIn = (running: readonly RunAndSuites[], limits: LimitsWithHeaviest): Now => {
  const taken = takenIn(running);
  const hold = heaviestHold(limits.inAll, limits.keptFromHeaviest);
  const theirs = running
    .flatMap(({ suites }) => suites)
    .filter(({ suite }) => isHeaviest(suite, limits.heaviestFromSeconds))
    .reduce((sum, { workers }) => sum + workers.length, 0);
  return {
    limits,
    taken,
    roomInAll: limits.inAll - taken.open,
    hold,
    heaviestMayTake: Math.max(0, hold - theirs),
  };
};
const partIn = ({ taken }: Now, workspace: Workspace) => taken.byWorkspace.get(workspace) ?? NONE;

/** The most it could ever have: what's left by the computer's limit, by its workspace's own and by the heaviest's, with each run left open taken out. */
const roomOf = (suite: Asking, { open }: Part, { limits, roomInAll, hold }: Now) =>
  Math.max(
    0,
    Math.min(
      roomInAll,
      (suite.workspaceMost ?? Infinity) - open,
      isHeaviest(suite, limits.heaviestFromSeconds) ? hold : Infinity,
    ),
  );

/** The fewest a suite can start with, and what its workspace's own limit leaves it; null for one that could never start. */
const needOf = (suite: Asking, patient: boolean, part: Part, now: Now) => {
  const { least, typed, workspaceMost } = suite;
  const { limits, taken, hold } = now;
  const room = roomOf(suite, part, now);
  if (room < (typed === 1 ? least : 1)) return null;
  const from = { room, kept: reallyKept(limits.inAll, hold), leftOpen: taken.open };
  return {
    need: leastNowWhere(limits.heaviestFromSeconds)(suite, patient, from),
    freeOfItsOwn: (workspaceMost ?? Infinity) - part.taken,
  };
};

/** The most `suite` could ever have while these run: what a refusal says beside what it needs. */
export const mostItCouldHave = (
  suite: Asking,
  running: readonly RunAndSuites[],
  limits: LimitsWithHeaviest,
): Many => {
  const now = nowIn(running, limits);
  return roomOf(suite, partIn(now, limits.workspace), now);
};

/** What those ahead are to have, by workspace, and how much of it is for the heaviest. */
interface Kept {
  readonly byWorkspace: ReadonlyMap<Workspace, Many>;
  readonly heaviest: Many;
}
/**
 * One ahead more. Another project's that its own limit holds back holds nobody else back, and neither does one of the heaviest from
 * what the heaviest can't take: all of them that wait count for no more than they may still have.
 */
const keptWith =
  (now: Now, workspaces: ReadonlyMap<Suite["run"], Workspace>) =>
  (kept: Kept, ahead: Suite): Kept => {
    const { limits, heaviestMayTake } = now;
    // One whose run can't be found is abandoned, and the next change ends it.
    const workspace = workspaces.get(ahead.run);
    if (workspace === undefined) return kept;
    const its = needOf(ahead, false, partIn(now, workspace), now);
    const before = kept.byWorkspace.get(workspace) ?? 0;
    if (its === null) return kept;
    if (workspace !== limits.workspace && before + its.need > its.freeOfItsOwn) return kept;
    const heavy = isHeaviest(ahead, limits.heaviestFromSeconds);
    const need = heavy ? Math.min(its.need, heaviestMayTake - kept.heaviest) : its.need;
    return {
      byWorkspace: new Map([...kept.byWorkspace, [workspace, before + need]]),
      heaviest: kept.heaviest + (heavy ? need : 0),
    };
  };

export const workersFor: WorkersForWithHeaviest = (suite, running, queue, limits) => {
  const now = nowIn(running, limits);
  const own = needOf(suite, suite.patient, partIn(now, limits.workspace), now);
  if (own === null) return "never";

  const workspaces = new Map(running.map(({ run }) => [run.id, run.workspace]));
  const kept = queue.reduce(keptWith(now, workspaces), { byWorkspace: new Map(), heaviest: 0 });
  const keptInAll = [...kept.byWorkspace.values()].reduce((sum, many) => sum + many, 0);
  const { numbers } = now.taken;
  const free = Math.min(
    limits.inAll - numbers.size - keptInAll,
    own.freeOfItsOwn - (kept.byWorkspace.get(limits.workspace) ?? 0),
    isHeaviest(suite, limits.heaviestFromSeconds) ? now.heaviestMayTake - kept.heaviest : Infinity,
  );
  if (free < own.need) return "wait";
  const many: Workers = Math.min(suite.most, free);
  return Array.from({ length: limits.inAll }, (_, at) => at + 1)
    .filter((worker) => !numbers.has(worker))
    .slice(0, many);
};
