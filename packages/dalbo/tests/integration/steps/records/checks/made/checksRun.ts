import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import type { FilePath } from "dalbo-facts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { commandSchema, type FeatureCommand } from "#tests/helpers/featureWords.ts";
import type { RealRun } from "#tests/helpers/realDalbo.ts";
import { lastIn, runBeforeLast } from "./checksKept.ts";
import {
  besideAt,
  checksOf,
  type ChecksRepo,
  programPut,
  repoOf,
  type Worktree,
} from "./checksWorld.ts";
import type { Acts } from "./story.ts";

/** A scenario's commands in its repo of made-up checks (slice-003a4), as whoever's in it types them. */

/** What a scenario can't write out: the main checkout's commit, the last run kept, the one before it, and the commit the last began on. */
const filled = (repo: ChecksRepo["repo"], command: FeatureCommand): FeatureCommand => {
  const last = command.includes("{{the ") ? lastIn(repo) : null;
  return commandSchema.parse(
    command
      .replaceAll("{{main}}", String(repo.state().folders[0]?.head))
      .replaceAll("{{the run}}", String(last?.run))
      .replaceAll("{{the run before it}}", () => runBeforeLast(repo))
      .replaceAll("{{the commit it began on}}", String(last?.commit)),
  );
};

/** Where a command is typed: in a worktree, by its root, and in which folder of it. */
interface Typed {
  readonly root: FilePath;
  readonly folder: FilePath | ".";
}
/** As pnpm runs a script: from the worktree's root, saying where it was typed. */
const ranAt = (
  repo: ChecksRepo["repo"],
  { root, folder }: Typed,
  command: FeatureCommand,
): Promise<RealRun> => {
  const from = `INIT_CWD=${join(root, folder)}`;
  return repo.dalbo(root, commandSchema.parse(`${from} ${filled(repo, command)}`));
};

export const runIn = async (
  world: Scenario,
  command: FeatureCommand,
  folder: Typed["folder"],
): Promise<void> => {
  const repo = repoOf(world);
  const run = await ranAt(repo, { root: repo.main, folder }, command);
  world.ranAlready(run);
};

const LONGEST = { seconds: 30 };
const waiting = async (made: ChecksRepo, by: Worktree["by"]): Promise<void> => {
  const end = Date.now() + LONGEST.seconds * 1000;
  while (!existsSync(`${besideAt(made, by)}.waiting`)) {
    if (Date.now() > end) throw new Error("the checks program never came to where it waits");
    await sleep(10);
  }
};
const letGoOn = (made: ChecksRepo, by: Worktree["by"]): void => {
  writeFileSync(`${besideAt(made, by)}.go-on`, "");
};

/** The checks begun, and something done while they wait. */
const whileItWaits = async (
  world: Scenario,
  checks: FeatureCommand,
  done: () => Promise<void>,
): Promise<void> => {
  const made = checksOf(world);
  const going = ranAt(made.repo, { root: made.repo.main, folder: "." }, checks);
  try {
    await waiting(made, "heard");
    await done();
  } finally {
    letGoOn(made, "heard");
    await going;
  }
};
/** Another command, which is what the scenario reads. */
export const runWhileItWaits = (
  world: Scenario,
  checks: FeatureCommand,
  command: FeatureCommand,
): Promise<void> => whileItWaits(world, checks, () => runIn(world, command, "."));
/** Somebody's file, committed. */
export const commitWhileItWaits = (
  world: Scenario,
  file: FilePath,
  checks: FeatureCommand,
): Promise<void> =>
  whileItWaits(world, checks, async () => {
    const { main, typed } = repoOf(world);
    writeFileSync(join(main, file), "one\n");
    await typed(main, commandSchema.parse("git add ."));
    await typed(main, commandSchema.parse("git commit -m 'moved on'"));
  });

/** A second folder of the repo's, at the same commit; what its program does is its own, and committed there. */
export const otherWorktree = async (world: Scenario, acts: Acts): Promise<void> => {
  const made = checksOf(world);
  const { main, folder, typed } = made.repo;
  await typed(main, commandSchema.parse(`git worktree add --detach ${folder} main`));
  programPut(made, acts, { at: folder, by: "heard-in-other" });
  await typed(folder, commandSchema.parse("git add ."));
  await typed(folder, commandSchema.parse("git commit -m 'another program'"));
};
export const runInOther = async (world: Scenario, command: FeatureCommand): Promise<void> => {
  const repo = repoOf(world);
  const run = await ranAt(repo, { root: repo.folder, folder: "." }, command);
  world.ranAlready(run);
};

/** The checks run in both worktrees, neither going on till both have begun; the second's is what `it exits` reads. */
export const runInBoth = async (world: Scenario, command: FeatureCommand): Promise<void> => {
  const made = checksOf(world);
  const roots = [made.repo.main, made.repo.folder];
  const going = roots.map((root) => ranAt(made.repo, { root, folder: "." }, command));
  try {
    await Promise.all([waiting(made, "heard"), waiting(made, "heard-in-other")]);
  } finally {
    letGoOn(made, "heard");
    letGoOn(made, "heard-in-other");
    const runs = await Promise.all(going);
    for (const run of runs) world.ranAlready(run);
  }
};
