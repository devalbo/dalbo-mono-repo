import { basename } from "node:path";
import type { Context, StoreChoice } from "../adapters/ports.ts";
import { type Fact, RUN_OUTCOMES, type Stored } from "../facts/schema.ts";
import { factId } from "../facts/store.ts";
import { sourceOf } from "./history.ts";
import { inStore, type StoreArgs, withStore } from "./facts.ts";
import type { CacheFigures } from "./history.ts";
import type { CommandResult } from "./result.ts";
import { repoOf } from "./workspace.ts";
import { ofRepo } from "./coord.ts";

type Outcome = (typeof RUN_OUTCOMES)[number];

/**
 * What a run that `dalbo all` began is: how it ended, or, with no end:
 * - `running`: its process is still going on this machine;
 * - `aborted`: its process on this machine is gone;
 * - `unfinished`: it ran on another machine, so dalbo can't tell from here.
 */
export type RunState = Outcome | "running" | "aborted" | "unfinished";

/** Where `dalbo runs` is asked from: the machine, and which of its processes are running. */
export interface Here {
  readonly machine: string;
  readonly isAlive: (pid: number) => boolean;
}

/** The state of a run with no end, as seen from here. */
const stateWithoutEnd = (start: Stored<"runStarted">, here: Here): RunState => {
  if (start.machine !== here.machine) {
    return "unfinished";
  }
  return here.isAlive(start.pid) ? "running" : "aborted";
};

/**
 * Writes that a run has begun, before moon starts, and hands back the run's id. If the run is
 * killed, or its machine stops, this fact is all that's left of it, so the run still shows: as
 * unfinished.
 */
export const startRun = async (
  ctx: Context,
  root: string,
  choice: StoreChoice,
  ask: { readonly targets: readonly string[]; readonly force: boolean },
): Promise<string> => {
  const worktree = await ctx.git.topLevel(root);
  const started: Fact = {
    type: "runStarted",
    repo: await repoOf(ctx, root),
    at: new Date(ctx.now()).toISOString(),
    source: await sourceOf(ctx, root),
    worktree,
    commit: await ctx.git.head(root),
    machine: ctx.env.machine,
    pid: ctx.env.pid,
    owner: choice.author ?? basename(worktree),
    targets: ask.targets.join(" "),
    force: ask.force,
  };
  await inStore(ctx, root, choice, (store) => store.write([started]));
  return factId(started);
};

/** How a run ended, as `endRun` writes it. */
export interface RunEnd {
  readonly outcome: Outcome;
  /** The error code when the outcome is `unable`. */
  readonly error: string | null;
  /** Task runs recorded, and the cache's share; none when nothing was recorded. */
  readonly cache: CacheFigures | undefined;
}

/** Writes how the run ended: the last fact a run writes. */
export const endRun = async (
  ctx: Context,
  root: string,
  choice: StoreChoice,
  run: string,
  end: RunEnd,
): Promise<void> => {
  const ended: Fact = {
    type: "runEnded",
    run,
    at: new Date(ctx.now()).toISOString(),
    outcome: end.outcome,
    error: end.error,
    tasks: end.cache?.tasks ?? 0,
    cached: end.cache?.cached ?? 0,
    savedMs: end.cache?.savedMs ?? null,
  };
  await inStore(ctx, root, choice, (store) => store.write([ended]));
};

/** One run, from its facts: how it ended, and how much of it was recorded. */
export interface RunSummary {
  readonly id: string;
  readonly at: string;
  readonly author: string | null;
  readonly machine: string;
  readonly pid: number;
  /** Who runs it: the `--author`, or the worktree's folder name. */
  readonly owner: string;
  readonly worktree: string;
  readonly commit: string;
  readonly targets: string;
  readonly state: RunState;
  readonly error: string | null;
  /** Task runs in the store that name this run. */
  readonly recorded: number;
  /** Task runs the run said it recorded; null while it's unfinished. */
  readonly expected: number | null;
  /** Its checks that left no result file. */
  readonly missingResults: number;
  /** Task runs moon's cache answered, by the task facts. */
  readonly cached: number;
  /** The time moon's cache saved the run's checks; null when unfinished or not counted. */
  readonly savedMs: number | null;
  /** True when the run ended and every task run it recorded is in the store. */
  readonly complete: boolean;
}

/** Facts of the three types a run's summary is made from. */
export interface RunFacts {
  readonly started: readonly Stored<"runStarted">[];
  readonly ended: readonly Stored<"runEnded">[];
  readonly tasks: readonly Stored<"taskRun">[];
}

/**
 * Every run that `dalbo all` began, newest first. A run with no `runEnded` is running, aborted, or,
 * on another machine, unfinished (see RunState). A run that ended but whose task facts haven't all arrived (an author yet to sync, a write
 * lost) is incomplete.
 */
export const summarizeRuns = (facts: RunFacts, here: Here): readonly RunSummary[] => {
  const ends = new Map(facts.ended.map((end) => [end.run, end]));
  return facts.started
    .map((start): RunSummary => {
      const end = ends.get(start.id);
      const tasks = facts.tasks.filter((task) => task.run === start.id);
      const expected = end?.tasks ?? null;
      return {
        id: start.id,
        at: start.at,
        author: start.author,
        machine: start.machine,
        pid: start.pid,
        owner: start.owner,
        worktree: start.worktree,
        commit: start.commit,
        targets: start.targets,
        state: end?.outcome ?? stateWithoutEnd(start, here),
        error: end?.error ?? null,
        recorded: tasks.length,
        expected,
        missingResults: tasks.filter((task) => task.checkStatus === "missing").length,
        cached: tasks.filter((task) => task.cached).length,
        savedMs: end?.savedMs ?? null,
        complete: expected !== null && tasks.length >= expected,
      };
    })
    .toSorted((a, b) => b.at.localeCompare(a.at));
};

/**
 * `dalbo runs [--running]`: every run `dalbo all` began, from the store, newest first; or only the
 * ones running now, and who runs them.
 */
export const listRuns = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  running = false,
): Promise<CommandResult<readonly RunSummary[]>> =>
  withStore(ctx, from, args, async (store, repo) =>
    summarizeRuns(
      {
        started: ofRepo(await store.list("runStarted"), repo),
        ended: await store.list("runEnded"),
        tasks: ofRepo(await store.list("taskRun"), repo),
      },
      { machine: ctx.env.machine, isAlive: ctx.processes.isAlive },
    ).filter((run) => !running || run.state === "running"),
  );
