import { z } from "zod";
import {
  type Context,
  type FilePath,
  type FileText,
  filePathSchema,
  fileTextSchema,
} from "../adapters/ports.ts";
import { type HeldStore, heldStoreSchema } from "../adapters/recordingPorts.ts";

import { COMMANDS_RUN_KINDS } from "../facts/kinds/commandsRun.ts";
import type { FactOf, DalboFacts } from "../facts/schema.ts";
import { type Agent, agentSchema } from "../facts/sliceSchema.ts";
import { type RepoId, sharedBaseOf } from "../facts/storeWhere.ts";

/**
 * The pending file (slice-013a, Designs 7, 9, 22 and 24): a command's `commandRan` not in every
 * store yet, one JSON row a line. A read's row always comes here, and a row a store refused; each is
 * written in by its author's next write, into the stores it's still missing.
 */

/** A row waiting: the fact, whose it is, and the stores it's still to reach (null: every one). */
export interface PendingRow {
  readonly fact: FactOf<DalboFacts, "commandRan">;
  readonly author: Agent;
  readonly missing: readonly HeldStore[] | null;
}

const pendingRowSchema = z.strictObject({
  fact: z.looseObject({ type: z.literal("commandRan") }),
  author: agentSchema,
  missing: z.array(heldStoreSchema).nullable(),
});

/** A line read back as a row; null for one torn or not dalbo's, which is dropped. */
const rowOf = (line: FileText): PendingRow | null => {
  try {
    const row = pendingRowSchema.parse(JSON.parse(line));
    const { type: _type, ...fields } = row.fact;
    const fact = COMMANDS_RUN_KINDS.commandRan.parse(fields);
    return { fact: { ...fact, type: "commandRan" }, author: row.author, missing: row.missing };
  } catch {
    return null;
  }
};

const linesOf = (rows: readonly PendingRow[]): FileText =>
  fileTextSchema.parse(rows.map((row) => `${JSON.stringify(row)}\n`).join(""));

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

/** Adds rows to the end of the pending file. */
export const keepPending = async (
  ctx: Context,
  file: FilePath,
  rows: readonly PendingRow[],
): Promise<void> => {
  if (rows.length > 0) await ctx.files.appendText(file, linesOf(rows));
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

const NOTHING_TAKEN: Taken = { mine: [], settle: () => Promise.resolve() };

/** What a row still has to reach once it's written into `into`: null when nothing. */
const stillMissing = (
  row: PendingRow,
  into: readonly HeldStore[],
  holds: readonly HeldStore[],
): PendingRow | null => {
  const missing = (row.missing ?? holds).filter((store) => !into.includes(store));
  return missing.length === 0 ? null : { ...row, missing };
};

/** A pending file's rows, a torn or foreign line dropped. */
const rowsIn = (text: FileText): readonly PendingRow[] =>
  text
    .split("\n")
    .flatMap((line) => (line === "" ? [] : [rowOf(fileTextSchema.parse(line))]))
    .filter((row): row is PendingRow => row !== null);

/** Every row waiting in the pending file, every author's, the file left as it is: for a view. */
export const pendingRows = async (ctx: Context, file: FilePath): Promise<readonly PendingRow[]> =>
  (await ctx.files.exists(file)) ? rowsIn(await ctx.files.readText(file)) : [];

/**
 * `me`'s rows, taken for a write (chosen 10): the file renamed aside first, so two writers never
 * take the same rows; the others' rows, and `me`'s still missing a store, appended back once the
 * write is settled, and the aside removed.
 */
export const takePending = async (ctx: Context, file: FilePath, me: Agent): Promise<Taken> => {
  if (!(await ctx.files.exists(file))) return NOTHING_TAKEN;
  const aside = filePathSchema.parse(`${file}.draining-${crypto.randomUUID()}`);
  await ctx.files.rename(file, aside);
  const rows = rowsIn(await ctx.files.readText(aside));
  const mine = rows.filter((row) => row.author === me);
  const others = rows.filter((row) => row.author !== me);
  return {
    mine,
    settle: async (written, into, holds) => {
      const left = written ? mine.flatMap((row) => stillMissing(row, into, holds) ?? []) : mine;
      await keepPending(ctx, file, [...others, ...left]);
      await ctx.files.remove(aside);
    },
  };
};
