import { resolve } from "node:path";
import type { Context } from "../../adapters/ports.ts";
import { type CommandResult, failed, succeeded } from "../result.ts";
import { type MergeLog, mergeLogIn } from "./progress.ts";
import { CANDIDATE_REF, MAIN, RECORD_SUBJECT } from "./record.ts";

export interface Landed {
  /** main's new commit: the candidate's record commit. */
  readonly main: string;
  /** The merge's one line. */
  readonly line: string;
}

/** The attempt that made this commit: the one it's the record of, or else the merge it built. */
const attemptOf = async (log: MergeLog, commit: string | undefined): Promise<string | null> => {
  if (commit === undefined) {
    return null;
  }
  const ended = await log.read((store) => store.list("mergeEnded"));
  const recorded = ended.find((end) => end.record === commit);
  if (recorded !== undefined) {
    return recorded.attempt;
  }
  const stages = await log.read((store) => store.list("mergeStage"));
  const built = stages.find(
    (step) => step.stage === "build" && step.state === "passed" && step.detail === commit,
  );
  return built?.attempt ?? null;
};

/**
 * Fast-forwards main to the checked candidate, index, tree and branch in one step. Refuses unless
 * the folder is on main and clean, the candidate passed its check, and main hasn't moved since.
 * Landing, or refusing to, is on record in the store, with the attempt it was for.
 */
export const land = async (
  ctx: Context,
  cwd: string,
  worktree?: string,
  author?: string,
): Promise<CommandResult<Landed>> => {
  const folder = worktree === undefined ? cwd : resolve(cwd, worktree);
  const log = await mergeLogIn(ctx, folder, author);
  const attempt = await attemptOf(log, await ctx.git.resolve(folder, CANDIDATE_REF));
  const result = await landIn(ctx, folder);
  await log.write((at) => ({
    type: "mergeLanded",
    repo: log.repo,
    attempt,
    outcome: result.success ? "landed" : "refused",
    error: result.success ? null : result.error.code,
    main: result.success ? result.data.main : null,
    at,
  }));
  return result;
};

const landIn = async (ctx: Context, folder: string): Promise<CommandResult<Landed>> => {
  const branch = await ctx.git.currentBranch(folder);
  if (branch !== MAIN) {
    return failed("NOT_ON_MAIN", `${folder} has ${branch ?? "a detached HEAD"} out, not ${MAIN}`);
  }
  if (!(await ctx.git.isClean(folder))) {
    return failed("TREE_DIRTY", `${folder} has changes; land into a clean ${MAIN}`);
  }
  const candidate = await ctx.git.resolve(folder, CANDIDATE_REF);
  if (candidate === undefined) {
    return failed("NO_CANDIDATE", "no candidate to land; run dalbo candidate first");
  }
  if (!(await ctx.git.subject(folder, candidate)).startsWith(RECORD_SUBJECT)) {
    return failed(
      "CANDIDATE_UNCHECKED",
      "the candidate hasn't passed its check; run dalbo candidate",
    );
  }
  const merge = (await ctx.git.parents(folder, candidate))[0];
  if (merge === undefined) {
    throw new Error(`dalbo land: the record commit ${candidate} has no parent`);
  }
  const onto = (await ctx.git.parents(folder, merge))[0];
  if (onto !== (await ctx.git.resolve(folder, MAIN))) {
    return failed(
      "MAIN_MOVED",
      `${MAIN} has moved since the candidate was built; run dalbo candidate`,
    );
  }
  await ctx.git.fastForward(folder, candidate);
  await ctx.git.deleteRef(folder, CANDIDATE_REF);
  return succeeded({ main: candidate, line: await ctx.git.subject(folder, merge) });
};
