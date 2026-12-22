import { shownWords, type ShownWords } from "dalbo-brands";
import { z } from "zod";
import type { Context, FilePath } from "../../adapters/ports.ts";
import { ofRepo } from "../../commands/factRows.ts";
import { type CommandResult, succeeded } from "../../commands/result.ts";
import { type ReadArgs, withStore } from "../../commands/storeAccess.ts";
import { factId } from "../../facts/factId.ts";
import {
  type CommandName,
  type DurationMs,
  type Timestamp,
  timestampSchema,
} from "../../facts/kinds/brands.ts";
import type { DalboFacts, StoredOf } from "../../facts/schema.ts";
import type { Agent } from "../../facts/sliceSchema.ts";
import { pendingFileOf, rowsWaiting } from "../pending.ts";
import type { PendingRow } from "./pendingLines.ts";

/**
 * `dalbo usage` (slice-013a, Design 5): what's been run with dalbo, from the `commandRan` rows, a
 * line a command, its runs, how each ended, its median and longest time. A view: it keeps nothing
 * but its own run. The pending file is read with the store, so a read counts as soon as it's run
 * (Design 24, amended), a row in both counted once, by its id.
 */

/** A `commandRan` as a store lists it. */
export type RanStored = StoredOf<DalboFacts, "commandRan">;

/** `--since` (Design 21): an ISO date, from its start, or an ISO time, UTC, as a row's time. */
export const sinceSchema = z
  .union([z.iso.date(), z.iso.datetime()])
  .transform((given) =>
    timestampSchema.parse(
      new Date(given.includes("T") ? given : `${given}T00:00:00.000Z`).toISOString(),
    ),
  );

/** What's asked of the table: one command, one agent's runs, those started since a time. */
export interface UsageAsked {
  readonly command: CommandName | null;
  readonly agent: Agent | null;
  readonly since: Timestamp | null;
}

/** A command's line: its runs, how many ended each way, its median and longest time. */
/** What a block's git lines are counted as: a line of their own (slice-012b, item 94). */
const GIT = "git";

/** What a line counts: a dalbo command, a block's git lines, or (none) words dalbo couldn't read. */
export type Counted = CommandName | typeof GIT | null;

export interface UsageLine {
  /** None for words dalbo couldn't read as a command (chosen 5 and 6). */
  readonly command: Counted;
  readonly runs: number;
  readonly done: number;
  readonly refused: number;
  readonly failed: number;
  readonly median: DurationMs;
  readonly longest: DurationMs;
}

/** A pending row as the store would list it: its id worked out as a write gives it. */
const storedOf = async ({
  fact,
  author,
}: Pick<PendingRow, "fact" | "author">): Promise<RanStored> => {
  const { type, ...fields } = fact;
  return { ...fields, id: await factId({ type, ...fields }, author), author };
};

/**
 * The store's rows and the pending file's, each id once, the store's first: a row is in the file
 * twice when a drain left behind is taken in after its rows were put back (slice-012b, cl-rp1's 4).
 */
export const withPending = async (
  stored: readonly RanStored[],
  pending: readonly Pick<PendingRow, "fact" | "author">[],
): Promise<readonly RanStored[]> => {
  const waiting = await Promise.all(pending.map((row) => storedOf(row)));
  const byId = new Map<RanStored["id"], RanStored>();
  for (const row of [...stored, ...waiting]) if (!byId.has(row.id)) byId.set(row.id, row);
  return [...byId.values()];
};

/** A command's runs: one at least, since a group is made by its first. */
type Runs = readonly [RanStored, ...RanStored[]];

/** Whether a run is one of those asked for. */
const isAsked = (row: RanStored, { command, agent, since }: UsageAsked): boolean =>
  (command === null || row.commandName === command) &&
  (agent === null || row.author === agent) &&
  (since === null || row.startedAt >= since);

/** The longest of a command's runs. */
const longestOf = (runs: Runs): DurationMs =>
  runs.reduce(
    (most, { durationMs }) => (durationMs > most ? durationMs : most),
    runs[0].durationMs,
  );

/**
 * The median of a command's runs: the shortest time that half of them, rounded up, took at most,
 * so the lower of the middle two for an even count, and always a time a run took.
 */
const medianOf = (runs: Runs): DurationMs => {
  const half = Math.ceil(runs.length / 2);
  const isMiddle = (ms: DurationMs) =>
    runs.filter(({ durationMs }) => durationMs <= ms).length >= half;
  return runs.reduce(
    (best, { durationMs }) => (durationMs < best && isMiddle(durationMs) ? durationMs : best),
    longestOf(runs),
  );
};

/** What a row counts toward: its command, `git` for a block's git line, or none. */
const countedOf = (row: RanStored): Counted =>
  row.commandName ?? (row.commandTyped.startsWith(`${GIT} `) ? GIT : null);

/** A line, from its runs. */
const lineOf = (command: Counted, runs: Runs): UsageLine => {
  const count = (outcome: RanStored["commandOutcome"]) =>
    runs.filter((run) => run.commandOutcome === outcome).length;
  return {
    command,
    runs: runs.length,
    done: count("done"),
    refused: count("refused"),
    failed: count("failed"),
    median: medianOf(runs),
    longest: longestOf(runs),
  };
};

/** Commands by name, git's among them, words dalbo couldn't read as one after them all. */
const byCommand = (a: Counted, b: Counted): number => {
  if (a === null || b === null) return Number(a === null) - Number(b === null);
  return a.localeCompare(b);
};

/** The table: a line a command, by its name, a block's git lines one, words dalbo couldn't read last. */
export const usageOf = (rows: readonly RanStored[], asked: UsageAsked): readonly UsageLine[] => {
  const groups = new Map<Counted, Runs>();
  for (const row of rows.filter((each) => isAsked(each, asked))) {
    const had = groups.get(countedOf(row));
    groups.set(countedOf(row), had === undefined ? [row] : [...had, row]);
  }
  return [...groups.entries()]
    .map(([command, runs]) => lineOf(command, runs))
    .toSorted((a, b) => byCommand(a.command, b.command));
};

/** What a line with no command is called in the table. */
const UNREAD = "(not a command)";

/** A column of the table: its heading, its cell for a line, and which side it's flush to. */
interface Column {
  readonly head: string;
  readonly cell: (line: UsageLine) => string;
  readonly flush: "left" | "right";
}

const counted = (head: string, cell: (line: UsageLine) => number): Column => ({
  head,
  cell: (line) => cell(line).toString(),
  flush: "right",
});

const timed = (head: string, cell: (line: UsageLine) => DurationMs): Column => ({
  head,
  cell: (line) => `${cell(line).toString()} ms`,
  flush: "right",
});

const COLUMNS: readonly Column[] = [
  { head: "command", cell: (line) => line.command ?? UNREAD, flush: "left" },
  counted("runs", (line) => line.runs),
  counted("done", (line) => line.done),
  counted("refused", (line) => line.refused),
  counted("failed", (line) => line.failed),
  timed("median", (line) => line.median),
  timed("longest", (line) => line.longest),
];

/** `dalbo usage`'s table: a line a command, names to the left and numbers to the right. */
export const renderUsage = (lines: readonly UsageLine[]): ShownWords => {
  if (lines.length === 0) return shownWords("dalbo: no commands run");
  const sized = COLUMNS.map((column) => ({
    ...column,
    width: Math.max(column.head.length, ...lines.map((line) => column.cell(line).length)),
  }));
  const row = (cells: (column: Column) => string) =>
    sized
      .map((column) =>
        column.flush === "left"
          ? cells(column).padEnd(column.width)
          : cells(column).padStart(column.width),
      )
      .join("  ")
      .trimEnd();
  return shownWords(
    [row(({ head }) => head), ...lines.map((line) => row(({ cell }) => cell(line)))].join("\n"),
  );
};

/** The table, from the repo's store and the pending file beside it. */
export const readUsage = (
  ctx: Context,
  from: FilePath,
  args: ReadArgs,
  asked: UsageAsked,
): Promise<CommandResult<readonly UsageLine[]>> =>
  withStore(ctx, from, args, async (store, { repoId }) => {
    const pending = (await rowsWaiting(ctx, pendingFileOf(ctx.env, repoId))).filter(
      ({ fact }) => fact.repoId === repoId,
    );
    const stored = ofRepo(await store.list("commandRan"), repoId);
    return succeeded(usageOf(await withPending(stored, pending), asked));
  });
