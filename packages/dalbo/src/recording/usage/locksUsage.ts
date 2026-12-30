import { type ShownWords, shownWords } from "dalbo-brands";
import { ofRepo } from "#src/commands/factRows.ts";
import { succeeded } from "#src/commands/result.ts";
import { withStore } from "#src/commands/storeAccess.ts";
import {
  factId,
  commandNameSchema,
  type DurationMs,
  durationMsSchema,
  type MeasureValue,
  measureValueSchema,
  type RowId,
  rowIdSchema,
  type HeldLock,
  heldLockSchema,
} from "dalbo-facts";
import { pendingFileOf, runsWaiting } from "#src/recording/pending.ts";
import { measuredRows } from "./lockTimes.ts";
import {
  LOCK_MEASURES,
  type LocksLine,
  type LocksUsageOf,
  type MeasuredStored,
  type ReadLocksUsage,
} from "./lockTimings.contract.ts";
import { LOCKS_ROW } from "./lockWords.contract.ts";
import type { PendingRow } from "./pendingLines.ts";
import { type Column, tableOf } from "./table.ts";
import {
  byCommand,
  type Counted,
  isAsked,
  longestOf,
  medianOf,
  type RanStored,
  type Times,
  type UsageAsked,
  withPending,
} from "./usage.ts";

/**
 * `dalbo usage --locks` (slice-033a): what each command waited for a lock, and how long it held one,
 * from the `measured` rows its runs keep. A view, read as `usage` is: what's waiting, then the store.
 */

/** What one run came to on one lock: its hold null where it had none. */
interface Took {
  readonly waited: DurationMs;
  readonly held: DurationMs | null;
  readonly refused: boolean;
}

/** One command's runs on one lock: one at least. */
interface Group {
  readonly command: Counted;
  readonly lock: HeldLock;
  readonly took: readonly [Took, ...Took[]];
}

/** What a run's measures say of a lock: null where it never waited for it, since each taking tells a wait. */
const tookOf = (measures: readonly MeasuredStored[], lock: HeldLock): Took | null => {
  const names = LOCK_MEASURES[lock];
  const valueOf = (name: (typeof names)[keyof typeof names]): DurationMs | null => {
    const found = measures.find(({ measureName }) => measureName === name);
    return found === undefined ? null : durationMsSchema.parse(found.measuredValue);
  };
  const waited = valueOf(names.waited);
  if (waited === null) return null;
  return { waited, held: valueOf(names.longestHold), refused: valueOf(names.refused) !== null };
};

/** Times as one at least, or null for none. */
const someOf = ([first, ...rest]: readonly DurationMs[]): Times | null =>
  first === undefined ? null : [first, ...rest];

const countOf = (things: readonly unknown[]): MeasureValue =>
  measureValueSchema.parse(things.length);

const lineOf = ({ command, lock, took }: Group): LocksLine => {
  const [first, ...rest] = took;
  const waits: Times = [first.waited, ...rest.map(({ waited }) => waited)];
  const holds = someOf(took.flatMap(({ held }) => (held === null ? [] : [held])));
  return {
    command,
    lock,
    runs: countOf(took),
    refused: countOf(took.filter(({ refused }) => refused)),
    medianWait: medianOf(waits),
    longestWait: longestOf(waits),
    medianHold: holds === null ? null : medianOf(holds),
    longestHold: holds === null ? null : longestOf(holds),
  };
};

/** Dalbo's own measures of runs, by the run each is about. */
const byRun = (
  measures: readonly MeasuredStored[],
): ReadonlyMap<RowId | null, readonly MeasuredStored[]> => {
  const found = new Map<RowId | null, MeasuredStored[]>();
  for (const measure of measures) {
    if (measure.aboutKind !== "commandRan" || measure.measuredBy !== "dalbo") continue;
    found.set(measure.aboutId, [...(found.get(measure.aboutId) ?? []), measure]);
  }
  return found;
};

/** The runs, each once, that `asked` chooses; one of no command (a git line, words not read) took no lock. */
const runsAsked = (runs: readonly RanStored[], asked: UsageAsked): readonly RanStored[] =>
  [...new Map(runs.map((run) => [run.id, run])).values()].filter(
    (run) => run.commandName !== null && isAsked(run, asked),
  );

export const locksUsageOf: LocksUsageOf = (runs, measures, asked) => {
  const about = byRun(measures);
  const groups = new Map<`${HeldLock} ${RanStored["commandName"]}`, Group>();
  for (const run of runsAsked(runs, asked)) {
    const its = about.get(rowIdSchema.parse(run.id)) ?? [];
    for (const lock of heldLockSchema.options) {
      const took = tookOf(its, lock);
      if (took === null) continue;
      const key = `${lock} ${run.commandName}` as const;
      const had = groups.get(key)?.took;
      const all: Group["took"] = had === undefined ? [took] : [...had, took];
      groups.set(key, { command: run.commandName, lock, took: all });
    }
  }
  return [...groups.values()]
    .map((group) => lineOf(group))
    .toSorted((a, b) => byCommand(a.command, b.command) || a.lock.localeCompare(b.lock));
};

/** A waiting run's measures as the store would list them, about the id it has as it waits. */
const measuresWaiting = async ({
  fact,
  author,
  locks,
}: PendingRow): Promise<readonly MeasuredStored[]> => {
  const rows = await (locks === null ? [] : measuredRows(fact, author, locks.measures));
  return Promise.all(
    rows.map(async (row) => {
      const { type: _type, ...fields } = row;
      const id = await factId(row, author);
      return { ...fields, id, author };
    }),
  );
};

/** The lines, from what's waiting and then the repo's store, so a run on its way between is seen. */
export const readLocksUsage: ReadLocksUsage = (ctx, from, args, asked) =>
  withStore(ctx, from, args, async (store, { repoId }) => {
    const everyRun = await runsWaiting(ctx, pendingFileOf(ctx.env, repoId));
    const pending = everyRun.filter(({ fact }) => fact.repoId === repoId);
    const waiting = await Promise.all(pending.map((row) => measuresWaiting(row)));
    const rows = await store.list("commandRan");
    const runs = await withPending(ofRepo(rows, repoId), pending);
    const list = await store.list("measured");
    const measures = [...ofRepo(list, repoId), ...waiting.flat()];
    return succeeded(locksUsageOf(runs, measures, asked));
  });

const HEADS = [
  "command",
  "lock",
  "runs",
  "refused",
  "median wait",
  "longest wait",
  "median hold",
  "longest hold",
] as const;

/** Each line's cells as `LOCKS_ROW` says them, so what's printed is what it reads back. */
const cellsOf = (line: LocksLine): readonly ShownWords[] =>
  LOCKS_ROW.say({ ...line, command: commandNameSchema.parse(line.command) })
    .split(/ {2,}/u)
    .map((cell) => shownWords(cell));

const COLUMNS: readonly Column<readonly ShownWords[]>[] = HEADS.map((head, at) => ({
  head,
  cell: (cells) => String(cells[at]),
  flush: at < 2 ? "left" : "right",
}));

/** `dalbo usage --locks`' table, a line a command and lock. */
export const renderLocks = (lines: readonly LocksLine[]): ShownWords =>
  lines.length === 0
    ? shownWords("dalbo: no command has taken a lock")
    : tableOf(
        COLUMNS,
        lines.map((line) => cellsOf(line)),
      );
