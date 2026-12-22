import { z } from "zod";
import {
  type Context,
  type FilePath,
  type FileText,
  filePathSchema,
  fileTextSchema,
  type Pid,
  pidSchema,
} from "../adapters/ports.ts";

import { COMMANDS_RUN_KINDS } from "../facts/kinds/commandsRun.ts";
import type { FactOf, DalboFacts } from "../facts/schema.ts";
import { type Agent, agentSchema } from "../facts/sliceSchema.ts";
import { type HeldStore, type RepoId, heldStoreSchema, sharedBaseOf } from "../facts/storeWhere.ts";
import { scrubbedRow } from "./row.ts";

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
export const pendingRowOf = (line: FileText): PendingRow | null => {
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
    .flatMap((line) => (line === "" ? [] : [pendingRowOf(fileTextSchema.parse(line))]))
    .filter((row): row is PendingRow => row !== null);

/** Every row waiting in the pending file, every author's, the file left as it is: for a view. */
export const pendingRows = async (ctx: Context, file: FilePath): Promise<readonly PendingRow[]> =>
  (await ctx.files.exists(file)) ? rowsIn(await ctx.files.readText(file)) : [];

/** What a drain's file is named after the pending file's: `.draining-<pid>-<random>`. */
const DRAINING = ".draining-";

/** A drain of this run's: named for its process, so one left behind by a run that's gone is seen. */
const drainOf = (ctx: Context, file: FilePath): FilePath =>
  filePathSchema.parse(`${file}${DRAINING}${ctx.processes.pid}-${crypto.randomUUID()}`);

/** The process a drain's file is named for; null for a file that isn't a drain of `file`'s. */
const pidOfDrain = (drain: FilePath, file: FilePath): Pid | null => {
  const [, pid] = /^(\d+)-/u.exec(drain.slice(`${file}${DRAINING}`.length)) ?? [];
  const parsed = pidSchema.safeParse(Number(pid));
  return drain.startsWith(`${file}${DRAINING}`) && parsed.success ? parsed.data : null;
};

/**
 * Drains left behind by a run that's gone (slice-012b, Design 6: cl-rp1's 12), each moved to one of
 * this run's, so only one drain takes it in; a live run's is never touched.
 */
const leftBehind = async (ctx: Context, file: FilePath): Promise<readonly FilePath[]> => {
  const folder = filePathSchema.parse(file.slice(0, Math.max(file.lastIndexOf("/"), 1)));
  const moved = await Promise.all(
    (await ctx.files.list(folder)).map(async (drain) => {
      const pid = pidOfDrain(drain, file);
      if (pid === null || (await ctx.processes.running(pid))) return [];
      const mine = drainOf(ctx, file);
      return ctx.files.rename(drain, mine).then(
        () => [mine],
        () => [],
      );
    }),
  );
  return moved.flat();
};

/**
 * Every row waiting, the pending file's and its drains' both, nothing moved (slice-012d, Design 6):
 * a write's own reads see the rows it drained aside, as `poll`'s `since` must. A row may be read
 * twice, in the file and in a drain being settled, so it's for what a repeat doesn't change.
 */
export const rowsWaiting = async (ctx: Context, file: FilePath): Promise<readonly PendingRow[]> => {
  const folder = filePathSchema.parse(file.slice(0, Math.max(file.lastIndexOf("/"), 1)));
  const drains = (await ctx.files.list(folder)).filter((one) => pidOfDrain(one, file) !== null);
  const texts = await Promise.all(drains.map((drain) => ctx.files.readText(drain)));
  return [...(await pendingRows(ctx, file)), ...texts.flatMap((text) => rowsIn(text))];
};

/** `file` renamed aside; false when another command, run at once, took it since it was looked for (slice-033). */
const renamedAside = async (ctx: Context, file: FilePath, drain: FilePath): Promise<boolean> => {
  try {
    await ctx.files.rename(file, drain);
    return true;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return false;
    throw error;
  }
};

/**
 * `me`'s rows, taken for a write (chosen 10): the file renamed aside first, to a drain of this run's,
 * so two writers never take the same rows, with the drains of runs that are gone; the others' rows,
 * and `me`'s still missing a store, appended back once the write is settled, and the drains removed.
 */
export const takePending = async (ctx: Context, file: FilePath, me: Agent): Promise<Taken> => {
  const drains = [...(await leftBehind(ctx, file))];
  if (await ctx.files.exists(file)) {
    const drain = drainOf(ctx, file);
    if (await renamedAside(ctx, file, drain)) drains.push(drain);
  }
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
