import type { Context } from "../../adapters/ports.ts";
import { type CacheFigures, lastCache } from "../history.ts";
import { type CommandResult, failed, succeeded } from "../result.ts";
import { withSlot } from "../runSlot.ts";
import { handedOff } from "./handedOff.ts";
import { checkIn, install, mergeWorktree, worktreeOf } from "./worktree.ts";
import {
  beginAttempt,
  endAttempt,
  type MergeLog,
  mergeLogIn,
  runIn,
  stageStep,
} from "./progress.ts";
import { type BranchTip, CANDIDATE_REF, MAIN, short, writeRecord } from "./record.ts";

export interface CandidateRequest {
  /** The merge commit's one line. */
  readonly message: string;
  /** Merged onto main in this order, as one merge commit. */
  readonly branches: readonly string[];
  /** The merge worktree, in place of the one beside main's folder. */
  readonly worktree: string | undefined;
  /** Who runs it, for its facts; the folder's name when not given. */
  readonly author?: string | undefined;
}

export interface Candidate {
  readonly merge: string;
  readonly record: string;
  readonly tips: readonly BranchTip[];
  readonly worktree: string;
  readonly checkMs: number;
  /** The check's cache share, from moon's report in the merge worktree; none if it can't be read. */
  readonly cache: CacheFigures | undefined;
}

interface Tips {
  readonly main: string;
  readonly tips: readonly BranchTip[];
}

const isOneLine = (message: string): boolean => message !== "" && !message.includes("\n");

/** Step 1: main and every branch exist, and every message going in is one line. */
const readTips = async (
  ctx: Context,
  cwd: string,
  request: CandidateRequest,
): Promise<CommandResult<Tips>> => {
  if (!isOneLine(request.message.trim())) {
    return failed("MESSAGE_NOT_ONE_LINE", "the merge's --message must be one line");
  }
  const main = await ctx.git.resolve(cwd, MAIN);
  if (main === undefined) {
    return failed("BRANCH_NOT_FOUND", `no ${MAIN} branch`);
  }
  const tips: BranchTip[] = [];
  for (const branch of request.branches) {
    const tip = await ctx.git.resolve(cwd, branch);
    if (tip === undefined) {
      return failed("BRANCH_NOT_FOUND", `no branch ${branch}`);
    }
    const long = (await ctx.git.messages(cwd, main, tip)).find((m) => !isOneLine(m));
    if (long !== undefined) {
      const subject = long.replace(/\n[\s\S]*/u, "");
      return failed(
        "MESSAGE_NOT_ONE_LINE",
        `${branch} has a commit message with a body: ${subject}`,
      );
    }
    tips.push({ branch, tip });
  }
  return succeeded({ main, tips });
};

/** Step 2: the merge as git objects, branch by branch, then one commit with every tip a parent. */
const buildMerge = async (
  ctx: Context,
  cwd: string,
  { main, tips }: Tips,
  message: string,
): Promise<CommandResult<string>> => {
  let ours = main;
  let tree = "";
  for (const [index, { branch, tip }] of tips.entries()) {
    const merged = await ctx.git.mergeTree(cwd, ours, tip);
    if (!merged.clean) {
      return failed("MERGE_CONFLICT", `${branch} conflicts: ${merged.conflicts.join(", ")}`);
    }
    tree = merged.tree;
    if (index < tips.length - 1) {
      ours = await ctx.git.commitTree(cwd, tree, [ours, tip], message);
    }
  }
  const parents = [main, ...tips.map((t) => t.tip)];
  return succeeded(await ctx.git.commitTree(cwd, tree, parents, message));
};

type Progress = { readonly log: MergeLog; readonly attempt: string };

/** One stage, on record: started, then passed (with a detail and its run) or failed (with why). */
const staged = async <T>(
  { log, attempt }: Progress,
  stage: Parameters<typeof stageStep>[2],
  body: () => Promise<CommandResult<T>>,
  more: {
    readonly detail?: (data: T) => string | null;
    readonly runOf?: () => Promise<string | null>;
  } = {},
): Promise<CommandResult<T>> => {
  await stageStep(log, attempt, stage, "started");
  const result = await body();
  const run = (await more.runOf?.()) ?? null;
  await (result.success
    ? stageStep(log, attempt, stage, "passed", { run, detail: more.detail?.(result.data) ?? null })
    : stageStep(log, attempt, stage, "failed", { run, detail: result.error.message }));
  return result;
};

const itself = (text: string): string => text;

/** The slot that keeps a merge worktree to one job at a time: the `worktree` category's, by folder. */
export const mergeSlotOf = (folder: string): string => `worktree:${folder}`;

/** Steps 2 to 6 of an attempt whose tips were read, each stage on record. */
const attemptOn = async (
  ctx: Context,
  cwd: string,
  request: CandidateRequest,
  tips: Tips,
  progress: Progress,
): Promise<CommandResult<Candidate>> => {
  const message = request.message.trim();
  const merge = await staged(progress, "build", () => buildMerge(ctx, cwd, tips, message), {
    detail: itself,
  });
  if (!merge.success) {
    return merge;
  }
  ctx.print(
    `dalbo candidate: built ${short(merge.data)}: ${MAIN} + ${request.branches.join(" + ")}`,
  );
  // Building needs only git's objects; from here on the worktree and the candidate ref are
  // shared, so they're held by one candidate at a time.
  const where = await worktreeOf(ctx, cwd, request.worktree);
  const hold = {
    resource: mergeSlotOf(where.folder),
    holder: progress.log.author,
    note: `dalbo candidate ${progress.attempt}`,
    onlyIfDefined: false,
  };
  return withSlot(ctx, progress.log.root, hold, () =>
    inWorktree(ctx, cwd, { tips, merge: merge.data, where }, progress),
  );
};

/** Steps 3 to 6, holding the worktree's slot: prepare, install, check, record. */
const inWorktree = async (
  ctx: Context,
  cwd: string,
  built: {
    readonly tips: Tips;
    readonly merge: string;
    readonly where: { readonly folder: string; readonly common: string };
  },
  progress: Progress,
): Promise<CommandResult<Candidate>> => {
  await ctx.git.updateRef(cwd, CANDIDATE_REF, built.merge);
  const prepare = () => mergeWorktree(ctx, cwd, built.where, built.merge);
  const worktree = await staged(progress, "prepare", prepare, { detail: itself });
  if (!worktree.success) {
    return worktree;
  }
  const installed = await staged(progress, "install", () => install(ctx, worktree.data));
  if (!installed.success) {
    return installed;
  }
  const since = new Date(ctx.now()).toISOString();
  const checked = await staged(progress, "check", () => checkIn(ctx, worktree.data), {
    detail: (ms) => `${String(ms)} ms`,
    runOf: () => runIn(progress.log, worktree.data, since),
  });
  if (!checked.success) {
    return checked;
  }
  const done = { ...built, folder: worktree.data, checkMs: checked.data };
  return recordIt(ctx, cwd, done, progress);
};

/** Step 6: the record commit, on top of the merge, and the candidate ref moved to it. */
const recordIt = async (
  ctx: Context,
  cwd: string,
  built: {
    readonly tips: Tips;
    readonly merge: string;
    readonly folder: string;
    readonly checkMs: number;
  },
  { log, attempt }: Progress,
): Promise<CommandResult<Candidate>> => {
  const cache = await lastCache(ctx, built.folder);
  const row = {
    onto: built.tips.main,
    tips: built.tips.tips,
    checkMs: built.checkMs,
    cache,
    at: ctx.now(),
  };
  // Writing the record can't refuse: it starts and passes (a throw leaves it started).
  await stageStep(log, attempt, "record", "started");
  const record = await writeRecord(ctx, built.folder, row);
  await stageStep(log, attempt, "record", "passed", { detail: record });
  await ctx.git.updateRef(cwd, CANDIDATE_REF, record);
  return succeeded({
    merge: built.merge,
    record,
    tips: built.tips.tips,
    worktree: built.folder,
    checkMs: built.checkMs,
    cache,
  });
};

/**
 * Builds a merge of `branches` onto main as git objects, checks it in a worktree of its own, and
 * records it on top. Nothing is staged in main's folder at any point, so there's no half-done merge
 * to undo; `dalbo land` then fast-forwards main to it. Each branch must have been handed off at
 * its tip first.
 *
 * Every attempt is on record in the store, with a time on each step: the attempt (numbered, as
 * bfg numbers them), each stage's start and end, and how it ended.
 */
export const candidate = async (
  ctx: Context,
  cwd: string,
  request: CandidateRequest,
): Promise<CommandResult<Candidate>> => {
  const log = await mergeLogIn(ctx, cwd, request.author);
  const tips = await readTips(ctx, cwd, request);
  const read = tips.success ? { onto: tips.data.main, tips: tips.data.tips } : undefined;
  const message = request.message.trim() === "" ? "(none)" : request.message.trim();
  const begun = await beginAttempt(log, { branches: request.branches, message }, read);
  const ready = tips.success ? await handedOff(log, tips.data) : tips;
  const result = ready.success
    ? await attemptOn(ctx, cwd, request, ready.data, { log, attempt: begun.id })
    : ready;
  await endAttempt(
    log,
    begun.id,
    result.success
      ? { error: null, merge: result.data.merge, record: result.data.record }
      : { error: result.error.code, merge: null, record: null },
  );
  return result;
};
