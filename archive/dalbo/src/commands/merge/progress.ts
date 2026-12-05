import { basename } from "node:path";
import type { Context } from "../../adapters/ports.ts";
import type { MERGE_STAGES, STAGE_STATES } from "../../facts/mergeSchema.ts";
import type { Fact, Stored } from "../../facts/schema.ts";
import { factId, type FactStore } from "../../facts/store.ts";
import { inStore } from "../facts.ts";
import { findRoot, repoOf } from "../workspace.ts";
import type { BranchTip } from "./record.ts";

type Stage = (typeof MERGE_STAGES)[number];
type StageState = (typeof STAGE_STATES)[number];

/** Where a merge's facts go: the repo's store, as whoever runs the merge, in which repo. */
export interface MergeLog {
  readonly repo: string;
  /** Who's merging: `--author`, or the folder's name. */
  readonly author: string;
  /** The repo's root, where its store is. */
  readonly root: string;
  /** Writes facts, each stamped with the clock's time now. */
  readonly write: (make: (at: string) => Fact | readonly Fact[]) => Promise<void>;
  readonly read: <T>(body: (store: FactStore) => Promise<T>) => Promise<T>;
}

/** The merge's log in `cwd`'s repo, written as `author`, or else as the folder's name. */
export const mergeLogIn = async (
  ctx: Context,
  cwd: string,
  author: string | undefined,
): Promise<MergeLog> => {
  const root = (await findRoot(ctx, cwd)) ?? cwd;
  const me = author ?? basename(root);
  const choice = { kind: "sqlite", author: me } as const;
  const repo = await repoOf(ctx, root);
  const read = <T>(body: (store: FactStore) => Promise<T>) => inStore(ctx, root, choice, body);
  return {
    repo,
    author: me,
    root,
    read,
    write: async (make) => {
      const made = make(new Date(ctx.now()).toISOString());
      await read((store) => store.write([made].flat()));
    },
  };
};

/** `branch@sha` for each tip, space-separated, as an attempt keeps them. */
export const tipsText = (tips: readonly BranchTip[]): string =>
  tips.map((tip) => `${tip.branch}@${tip.tip}`).join(" ");

/** The attempt's number: one more than the attempts before it on the same main with the same tips. */
const numberOf = (
  attempts: readonly Stored<"mergeAttempt">[],
  onto: string,
  tips: string,
): number => attempts.filter((each) => each.onto === onto && each.tips === tips).length + 1;

/** What an attempt is, once its tips are read; nothing when it was refused before. */
export interface Read {
  readonly onto: string;
  readonly tips: readonly BranchTip[];
}

/** Writes the attempt, numbered, and hands back its id and number. */
export const beginAttempt = async (
  log: MergeLog,
  ask: { readonly branches: readonly string[]; readonly message: string },
  read: Read | undefined,
): Promise<{ readonly id: string; readonly attempt: number | null }> => {
  const tips = read === undefined ? null : tipsText(read.tips);
  const attempt =
    read === undefined
      ? null
      : numberOf(
          await log.read((store) => store.list("mergeAttempt")),
          read.onto,
          tipsText(read.tips),
        );
  let id = "";
  await log.write((at) => {
    const fact: Fact = {
      type: "mergeAttempt",
      repo: log.repo,
      branches: ask.branches.join(" "),
      message: ask.message,
      onto: read?.onto ?? null,
      tips,
      attempt,
      at,
    };
    id = factId(fact);
    return fact;
  });
  return { id, attempt };
};

/** A stage's step: started, passed or failed, with the run it made or a detail. */
export const stageStep = (
  log: MergeLog,
  attempt: string,
  stage: Stage,
  state: StageState,
  more: { readonly run?: string | null; readonly detail?: string | null } = {},
): Promise<void> =>
  log.write((at) => ({
    type: "mergeStage",
    attempt,
    stage,
    state,
    run: more.run ?? null,
    detail: more.detail ?? null,
    at,
  }));

/** How the attempt ended. */
export const endAttempt = (
  log: MergeLog,
  attempt: string,
  end: {
    readonly error: string | null;
    readonly merge: string | null;
    readonly record: string | null;
  },
): Promise<void> =>
  log.write((at) => ({
    type: "mergeEnded",
    attempt,
    outcome: end.error === null ? "passed" : "failed",
    ...end,
    at,
  }));

/** The `dalbo all` run a check made in `worktree` since `since` (ISO): the newest, if any. */
export const runIn = async (
  log: MergeLog,
  worktree: string,
  since: string,
): Promise<string | null> => {
  const runs = await log.read((store) => store.list("runStarted"));
  const made = runs
    .filter((run) => run.worktree === worktree && run.at >= since)
    .toSorted((a, b) => b.at.localeCompare(a.at));
  return made[0]?.id ?? null;
};
