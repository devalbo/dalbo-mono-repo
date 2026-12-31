import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { commandSchema, type FeatureWord } from "#tests/helpers/featureWords.ts";
import { standing } from "#tests/helpers/git/starts/compared.ts";
import { SITUATIONS } from "#tests/helpers/git/starts/situations.ts";
import type { StoppedAt } from "#tests/helpers/git/starts/starting.ts";
import { startRepo, type StartRepo } from "#tests/helpers/git/starts/startRepo.ts";
import type { RealRun } from "#tests/helpers/realDalbo.ts";

/** What a scenario of a start has: its repo or two, how each stood before its command, and what that did (slice-044). */

export interface Tried {
  readonly repo: StartRepo;
  readonly before: Awaited<ReturnType<typeof standing>>;
  readonly run: RealRun;
}

const repos = new WeakMap<Scenario, readonly StartRepo[]>();
const tried = new WeakMap<Scenario, readonly Tried[]>();
/** The folder a scenario's start is asked for, where it isn't the repo's own. */
export const folders = new WeakMap<Scenario, StartRepo["folder"]>();

/** Words a step was given, as a command's. */
export const wordsOf = commandSchema.parse.bind(commandSchema);

/** Made as `there` says, by a situation's own words. */
export const madeAs = async (
  world: Scenario,
  there: FeatureWord,
  count: 1 | 2,
): Promise<readonly StartRepo[]> => {
  const make = SITUATIONS.get(there);
  if (make === undefined) throw new Error(`no situation "${there}"`);
  const made = await Promise.all(Array.from({ length: count }, () => startRepo(world)));
  for (const repo of made) await make(repo);
  repos.set(world, made);
  return made;
};

/** The scenario's one repo, or the first of its two: the one started by hand, where one is. */
export const firstOf = (world: Scenario): StartRepo => {
  const repo = repos.get(world)?.[0];
  if (repo === undefined) throw new Error("the scenario has made no repo");
  return repo;
};
export const allOf = (world: Scenario): readonly StartRepo[] => repos.get(world) ?? [];

/** The scenario's command in each repo, how each stood kept first; the last run is what `it exits` reads. */
export const tryEach = async (
  world: Scenario,
  start: (repo: StartRepo, first: boolean) => Promise<RealRun>,
): Promise<void> => {
  const done = await Promise.all(
    allOf(world).map(async (repo, at) => {
      const before = await standing(repo, folders.get(world));
      const run = await start(repo, at === 0);
      return {
        repo,
        before,
        run,
      };
    }),
  );
  tried.set(world, done);
  for (const { run } of done) world.ranAlready(run);
};
export const triedIn = (world: Scenario): readonly Tried[] => tried.get(world) ?? [];
export const lastTried = (world: Scenario): Tried => {
  const last = triedIn(world).at(-1);
  if (last === undefined) throw new Error("the scenario has started nothing");
  return last;
};

/** Each stop, by a scenario's words for it. */
const STOPS = new Map(
  Object.entries<StoppedAt>({
    "the folder": "folder",
    "the install": "install",
    "the plan's file": "plan",
    "the branch": "branch",
    "the plan's adding": "add",
    "the plan's commit": "commit",
    "the mark's removal": "unmark",
    "the start's row": "row",
  }),
);
export const stopNamed = (words: FeatureWord): StoppedAt => {
  const stop = STOPS.get(words);
  if (stop === undefined) throw new Error(`no stop "${words}"`);
  return stop;
};
