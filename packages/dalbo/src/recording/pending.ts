import { shownWords } from "dalbo-brands";
import { type Context } from "../adapters/ports.ts";
import { type FilePath, filePathSchema } from "../facts/basics/paths.ts";
import type { DalboFacts, FactOf } from "../facts/schema.ts";
import type { Agent } from "../facts/sliceSchema.ts";
import { type HeldStore, type RepoId, sharedBaseOf } from "../facts/storeWhere.ts";
import { scrubbedRow } from "./row.ts";
import { measuredRows } from "./usage/lockTimes.ts";
import { putBeside, takenAside, textsWaiting } from "./usage/pendingFiles.ts";
import { linesOf, type PendingRow, rowsIn } from "./usage/pendingLines.ts";

/**
 * The pending file (slice-013a, Designs 7, 9, 22 and 24): a command's `commandRan` not in every
 * store yet, one JSON row a line. A read's row always comes here, and a row a store refused; each is
 * written in by its author's next write, into the stores it's still missing. Since slice-033a each
 * is a file of its own beside it, named from it (`usage/pendingFiles.ts`).
 */

/**
 * Where the repo's pending file is (chosen 17): beside the store a test gives
 * (`<that folder>.pending.jsonl`), under `DALBO_STORE_DIR`'s `pending/`, or else
 * `~/.local/share/dalbo/pending/<repo id>.jsonl`; never in a store's folder.
 */
export const pendingFileOf = (env: Context["env"], repoId: RepoId): FilePath => {
  if (env.testStoreDir !== null) return filePathSchema.parse(`${env.testStoreDir}.pending.jsonl`);
  const base = env.storeDir ?? sharedBaseOf(env.home);
  return filePathSchema.parse(`${base}/pending/${repoId}.jsonl`);
};

/** Keeps rows for their authors' next writes, in a file of their own; nothing for none. */
export const keepPending = async (
  ctx: Context,
  file: FilePath,
  rows: readonly PendingRow[],
): Promise<void> => {
  if (rows.length > 0) await putBeside(ctx, file, linesOf(rows));
};

/** An author's rows taken from the pending file for a write, and what's done once it's settled. */
export interface Taken {
  readonly mine: readonly PendingRow[];
  /** Puts back what wasn't written: every row, when the write was refused. */
  readonly settle: (
    written: boolean,
    into: readonly HeldStore[],
    holds: readonly HeldStore[],
  ) => Promise<void>;
}

/**
 * A row's facts for a write: its run, then its measures, about it by its id. The run goes with them
 * though every store had it: one there already adds nothing, its id the same, and a store restarted
 * since is never given measures of a run it hasn't.
 */
export const factsOf = async ({
  fact,
  author,
  locks,
}: PendingRow): Promise<readonly FactOf<DalboFacts, "commandRan" | "measured">[]> => [
  fact,
  ...(locks === null ? [] : await measuredRows(fact, author, locks.measures)),
];

const NOTHING_TAKEN: Taken = { mine: [], settle: () => Promise.resolve() };

/** What a row and its measures still have to reach, each apart, once written into `into`: null when nothing. */
const stillMissing = (
  row: PendingRow,
  into: readonly HeldStore[],
  holds: readonly HeldStore[],
): PendingRow | null => {
  const left = (missing: PendingRow["missing"]) =>
    (missing ?? holds).filter((store) => !into.includes(store));
  const missing = left(row.missing);
  const unmeasured = row.locks === null ? [] : left(row.locks.missing);
  const locks =
    row.locks === null || unmeasured.length === 0 ? null : { ...row.locks, missing: unmeasured };
  return missing.length === 0 && locks === null ? null : { ...row, missing, locks };
};

/**
 * Every row waiting, every author's, a drain's too, nothing moved (slice-012d, Design 6): for a view,
 * which reads these before the store, so a run on its way from one to the other is seen in one at
 * least (slice-033a). A row may be here twice, or here and in the store: it's counted once, by its id.
 */
export const rowsWaiting = async (ctx: Context, file: FilePath): Promise<readonly PendingRow[]> =>
  (await textsWaiting(ctx, file)).texts.flatMap((text) => rowsIn(text));

/** `rowsWaiting`, for a view that counts runs: when files were still being taken at its last look, it says so. */
export const runsWaiting = async (ctx: Context, file: FilePath): Promise<readonly PendingRow[]> => {
  const { texts, moving } = await textsWaiting(ctx, file);
  if (moving) {
    ctx.printError(
      shownWords(
        "dalbo: some runs were being written as this was read, so they may not be counted",
      ),
    );
  }
  return texts.flatMap((text) => rowsIn(text));
};

/**
 * `me`'s rows, taken for a write (chosen 10): every file waiting renamed aside first, to drains of
 * this run's, so two writers never take the same rows; the others' rows, and `me`'s still missing a
 * store, put back in a file of their own once the write is settled, and then the drains removed. So
 * one stopped between the two leaves a row twice, never lost.
 */
export const takePending = async (ctx: Context, file: FilePath, me: Agent): Promise<Taken> => {
  const drains = await takenAside(ctx, file);
  if (drains.length === 0) return NOTHING_TAKEN;
  const texts = await Promise.all(drains.map((drain) => ctx.files.readText(drain)));
  const rows = texts.flatMap((text) => rowsIn(text));
  // A row in no store yet is scrubbed as it's taken: it has no id to change (slice-012a, Design 4).
  const mine = rows
    .filter((row) => row.author === me)
    .map((row) => (row.missing === null ? { ...row, fact: scrubbedRow(row.fact) } : row));
  const others = rows.filter((row) => row.author !== me);
  return {
    mine,
    settle: async (written, into, holds) => {
      const left = written ? mine.flatMap((row) => stillMissing(row, into, holds) ?? []) : mine;
      await keepPending(ctx, file, [...others, ...left]);
      await Promise.all(drains.map((drain) => ctx.files.remove(drain)));
    },
  };
};
