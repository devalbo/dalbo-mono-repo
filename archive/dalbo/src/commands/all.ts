import { basename, join } from "node:path";
import type { Context, StoreChoice } from "../adapters/ports.ts";
import { type StoreArgs, storeChoice } from "./facts.ts";
import { type CacheFigures, record } from "./history.ts";
import { runReportPath } from "./lastRun.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { endRun, type RunEnd, startRun } from "./runs.ts";
import { agentNameOf, withRunSlot } from "./runSlot.ts";
import { type Verdict, verdict, verdictPassed } from "./verdict.ts";
import { findRoot } from "./workspace.ts";

/** Every check task, by name; moon runs each in the projects that inherit it. */
export const ALL_TASKS: readonly string[] = [
  ":typecheck",
  ":lint",
  ":coverage",
  ":css",
  ":e2e",
  ":format",
];

/** A run `dalbo all` made and judged. */
export interface Checked {
  readonly run: string;
  readonly verdict: Verdict;
  readonly cache: CacheFigures;
}

/** How a run ended, for its `runEnded` fact: the verdict, or why there was none. */
const endOf = (
  recorded: Awaited<ReturnType<typeof record>>,
  judged: CommandResult<Verdict>,
): RunEnd => {
  const cache = recorded.success ? recorded.data.cache : undefined;
  if (!judged.success) {
    return { outcome: "unable", error: judged.error.code, cache };
  }
  return { outcome: verdictPassed(judged.data) ? "passed" : "failed", error: null, cache };
};

/**
 * `dalbo all`: one run of every check through moon, recorded and judged, as facts in the store:
 * `runStarted` before moon starts and `runEnded` after the verdict, so a run that was killed part
 * way shows as unfinished rather than not at all. moon's last report is removed first: a moon run
 * that dies before writing its own must not be recorded as the one before it. When the machine's
 * store defines a `run` resource, the run first waits for one of its slots (slots.ts).
 */
export const checkAll = async (
  ctx: Context,
  from: string,
  options: { readonly force: boolean; readonly store: StoreArgs },
): Promise<CommandResult<Checked>> => {
  const root = await findRoot(ctx, from);
  if (root === undefined) {
    return failed("ROOT_NOT_FOUND", `no pnpm-workspace.yaml at or above ${from}`);
  }
  const choice = storeChoice(options.store);
  if (!choice.success) {
    return choice;
  }
  const holder = choice.data.author ?? agentNameOf(basename(await ctx.git.topLevel(root)));
  return withRunSlot(ctx, root, holder, () => runChecked(ctx, root, choice.data, options));
};

/** The run itself, once it may go: moon, then the record, the verdict, and the run's end. */
const runChecked = async (
  ctx: Context,
  root: string,
  choice: StoreChoice,
  options: { readonly force: boolean; readonly store: StoreArgs },
): Promise<CommandResult<Checked>> => {
  await ctx.files.remove(runReportPath(root));
  const run = await startRun(ctx, root, choice, {
    targets: ALL_TASKS,
    force: options.force,
  });
  const moon = join(root, "node_modules", ".bin", "moon");
  await ctx.processes.stream(
    moon,
    ["run", ...ALL_TASKS, ...(options.force ? ["--force"] : [])],
    root,
  );
  const recorded = await record(ctx, root, options.store, run);
  const judged = recorded.success ? await verdict(ctx, root) : recorded;
  await endRun(ctx, root, choice, run, endOf(recorded, judged));
  if (!recorded.success) {
    return recorded;
  }
  return judged.success
    ? succeeded({ run, verdict: judged.data, cache: recorded.data.cache })
    : judged;
};
