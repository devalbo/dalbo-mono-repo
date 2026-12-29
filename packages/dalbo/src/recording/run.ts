import { shownWords, type ShownWords } from "dalbo-brands";
import { z } from "zod";
import type { Usage } from "#src/cli/words.ts";
import type { Context } from "#src/adapters/ports.ts";
import type { CommandContext } from "#src/workspace/configPorts.ts";
import {
  type FilePath,
  StoreLocked,
  type FactOf,
  type DalboFacts,
  type Agent,
  agentSchema,
  type HeldStore,
  type RepoId,
  repoIdSchema,
} from "dalbo-facts";
import type { Joined, Placed, Recording } from "#src/adapters/recordingPorts.ts";
import { findRoot } from "#src/commands/repoRoot.ts";
import type { CommandError, ErrorCode } from "#src/commands/result.ts";
import { lockedError, unwritableError } from "#src/commands/signed/lockedWords.ts";
import { bodyError, closeErrorOf } from "#src/facts/parity/bodyError.ts";
import { StoreUnwritableError } from "dalbo-store-interface";
import { authorOf } from "#src/commands/storeChoice.ts";
import { workspaceConfigFrom } from "#src/workspace/configPlace.ts";
import type { refuse } from "#src/cli/args.ts";
import { ConfigInvalid } from "#src/workspace/workspaceConfig.ts";
import { conditionsOf, keepOutput } from "./conditions.ts";
import { factsOf, keepPending, pendingFileOf, takePending } from "./pending.ts";
import type { LockMeasure, MeasuresWaiting } from "#src/recording/usage/lockTimings.contract.ts";
import { faultTold, unreadableTold } from "#src/recording/trouble/watch/faults.ts";
import { watching } from "#src/recording/trouble/watch/watching.ts";
import { commandRow, timeOf, type Ending, type Ran } from "./row.ts";

/**
 * A command's run, recorded (slice-013a, Designs 2, 7, 9, 18 and 24, amended): its `commandRan`
 * goes in the first write the command makes, with its author's pending rows; a run that makes none,
 * a read, or one whose write was refused, keeps its row in the pending file, for its author's next
 * write. A run with no author keeps nothing (18). A run whose output is kept (`--keep-output`) keeps
 * its row pending too, since its output isn't all printed when its write is made. What its locks
 * came to always waits in the pending file, since its last is let go after its write (slice-033a).
 */

/** The repo's id a run's row names when its store was never judged; null outside a repo. */
const repoIdAt = async (ctx: Context, cwd: FilePath): Promise<RepoId | null> => {
  if (ctx.env.testStoreDir !== null) return repoIdSchema.parse("000000000000");
  const root = await findRoot(ctx, cwd);
  return root === null
    ? null
    : repoIdSchema.parse((await ctx.code.repoIdentity(root)).slice(0, 12));
};

/** The author `--author` gave, when the command takes it. */
const givenAuthor = (asked: unknown): Agent | null => {
  const given = z.looseObject({ author: agentSchema.nullable() }).safeParse(asked);
  return given.success ? given.data.author : null;
};

/** How a run ended, by its exit code, or a throw (null). */
const endingOf = (
  code: ReturnType<Refuse> | null,
  refusal: ErrorCode | null,
  found: boolean,
): Ending => {
  if (code === null) return { outcome: "failed", refusalCode: null };
  return code === 0 || (found && refusal === null)
    ? { outcome: "done", refusalCode: null }
    : { outcome: "refused", refusalCode: refusal };
};

/** dalbo's print, each line also kept in `printed` when the run's output is (`--keep-output`). */
const printedBy =
  (ctx: Context, printed: ShownWords[] | null): Context["print"] =>
  (words) => {
    printed?.push(words);
    ctx.print(words);
  };

/** The run's own row, once a write took it, and the stores it's still to reach. */
interface Taken {
  readonly fact: FactOf<DalboFacts, "commandRan">;
  readonly missing: readonly HeldStore[];
}

/** A run being recorded: what the command is told, and what's done when it ends. */
interface Run {
  readonly recording: Recording;
  /** How the command prints on stdout: as dalbo does, and kept line by line when its output is. */
  readonly print: Context["print"];
  readonly ended: (
    code: ReturnType<Refuse> | null,
    measures: readonly LockMeasure[],
  ) => Promise<void>;
}

/** What a run is told of how it ends: the refusal first given, and whether its exit is a finding. */
const toldOf = (ctx: Context) => {
  const told: { refusal: ErrorCode | null; found: boolean } = { refusal: null, found: false };
  const refused: Recording["refused"] = (error) => {
    told.refusal ??= error.code;
    unreadableTold(ctx, error);
  };
  const found: Recording["found"] = () => {
    told.found = true;
  };
  return { told, refused, found };
};

/** A run's measures, every store still to be reached; null for a run that took no lock. */
const waitingFrom = (measures: readonly LockMeasure[]): MeasuresWaiting | null =>
  measures.length === 0 ? null : { measures: [...measures], missing: null };

const runOf = (ctx: Context, cwd: FilePath, ran: Ran, me: Agent): Run => {
  const startedAt = ctx.now();
  const conditions = conditionsOf(ctx, ran.usage);
  const { told, refused, found } = toldOf(ctx);
  let placed: Placed | null = null;
  let taken: Taken | null = null;
  const printed: ShownWords[] | null = ran.why?.keepOutput === true ? [] : null;
  const rowNow = async (ending: Ending, repoId: RepoId) => {
    const output = printed === null ? null : await keepOutput(ctx, repoId, printed);
    return commandRow(ran, ending, { startedAt, at: ctx.now() }, repoId, await conditions, output);
  };
  const joining: Recording["joining"] = async ({ repoId, into, holds }) => {
    placed = { repoId, holds };
    const file = pendingFileOf(ctx.env, repoId);
    const pending = await takePending(ctx, file, me);
    const own =
      taken === null && printed === null
        ? await rowNow({ outcome: "done", refusalCode: null }, repoId)
        : null;
    const waited = await Promise.all(pending.mine.map((row) => factsOf(row)));
    const joined: Joined = {
      facts: [...(own === null ? [] : [own]), ...waited.flat()],
      settle: async (written) => {
        await pending.settle(written, into, holds);
        if (written && own !== null) {
          taken = { fact: own, missing: holds.filter((store) => !into.includes(store)) };
        }
      },
    };
    return joined;
  };
  const ended: Run["ended"] = async (code, measures) => {
    if (taken?.missing.length === 0 && measures.length === 0) return;
    const repoId = placed?.repoId ?? (await repoIdAt(ctx, cwd));
    if (repoId === null) return;
    const fact = taken?.fact ?? (await rowNow(endingOf(code, told.refusal, told.found), repoId));
    await keepPending(ctx, pendingFileOf(ctx.env, repoId), [
      { fact, author: me, missing: taken?.missing ?? null, locks: waitingFrom(measures) },
    ]);
  };
  const at: Recording["placed"] = (where) => {
    placed = where;
  };
  const recording = { startedAt: timeOf(startedAt), refused, found, placed: at, joining };
  return { recording, print: printedBy(ctx, printed), ended };
};

/** How a refusal is said, and the exit it gives: the CLI's `refuse`, given by who runs a command. */
export type Refuse = typeof refuse;

/** What's refused for every command, in its words; null for what isn't. */
const saidOf = (error: unknown): CommandError | null => {
  if (error instanceof ConfigInvalid) return error.refusal;
  if (error instanceof StoreLocked) return lockedError(error);
  return error instanceof StoreUnwritableError ? unwritableError(error) : null;
};

/**
 * `run`, a lock held past its wait said as the command's refusal, `STORE_LOCKED` (slice-033), and a
 * SQLite file that can't be written, `STORE_WRITE_FAILED` (slice-031a), or no config to read a setting from, `CONFIG_INVALID` (slice-043): once, here, for every command,
 * wherever it met it: the look, the open, a list, a write, or the folder.
 */
const saidWhenHeldOff = async (
  ctx: Context,
  refuse: Refuse,
  run: () => Promise<ReturnType<Refuse>>,
): Promise<ReturnType<Refuse>> => {
  try {
    return await run();
  } catch (thrown) {
    const error = bodyError(thrown);
    const said = saidOf(error);
    if (said === null) throw thrown;
    faultTold(ctx, said, null);
    const closeError = closeErrorOf(thrown);
    return refuse(ctx, { ...said, ...(closeError === null ? {} : { closeError }) });
  }
};

/**
 * Runs a declared command's body, recorded: one row, whatever it does, a throw included, passed on
 * unchanged but a lock held past its wait or a file not writable, refused by `refuse`. When the row can't be kept anywhere,
 * that's said once, and the exit is the body's.
 */
const recordedRun = async <T>(
  ctx: Context,
  cwd: FilePath,
  ran: Ran,
  asked: T,
  body: (ctx: CommandContext, asked: T, cwd: FilePath, usage: Usage) => Promise<ReturnType<Refuse>>,
  refuse: Refuse,
): Promise<ReturnType<Refuse>> => {
  const workspaceConfig = workspaceConfigFrom(ctx, cwd);
  const author = authorOf(ctx, givenAuthor(asked));
  if (!author.success) {
    try {
      return await saidWhenHeldOff(ctx, refuse, () =>
        body({ ...ctx, workspaceConfig }, asked, cwd, ran.usage),
      );
    } finally {
      // asked and dropped, so the next command of a `dalbo cmd` has its own numbers alone
      ctx.lockTimes.take();
    }
  }
  const run = runOf(ctx, cwd, ran, author.data);
  let code: ReturnType<Refuse> | null = null;
  try {
    const inner = { ...ctx, print: run.print, recording: run.recording, workspaceConfig };
    code = await saidWhenHeldOff(inner, refuse, () => body(inner, asked, cwd, ran.usage));
    return code;
  } finally {
    try {
      await run.ended(code, ctx.lockTimes.take());
    } catch (error) {
      ctx.printError(shownWords(`dalbo: this command wasn't recorded: ${String(error)}`));
    }
  }
};

/** `recordedRun`, each lock it takes had by the command of this name (slice-033d1), and watched for trouble (slice-033d). */
export const runRecorded: typeof recordedRun = (ctx, ...rest) => {
  const [cwd, { name }] = rest;
  return ctx.asCommand(name, () =>
    watching(ctx, { cwd, name }, (inner) => recordedRun(inner, ...rest)),
  );
};
