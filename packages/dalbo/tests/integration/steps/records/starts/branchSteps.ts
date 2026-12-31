import { Given } from "quickpickle";
import { expect } from "vitest";
import { branchNameSchema, filePathSchema, sliceIdSchema } from "dalbo-facts";
import { MAINTAINER, PLANS, type Scenario } from "#tests/helpers/featureWorld.ts";
import { branched } from "#tests/helpers/git/starts/situations.ts";
import { rootOf, saidBy } from "#tests/helpers/jsonStoreHeld.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";
import { oneOf, reading, saidSchema, wordsOf } from "#tests/integration/steps/reading.ts";
import {
  branchMade,
  branchMadeWith,
  deleted,
  gitOf,
  linesFor,
  mergedInto,
  putInGit,
  startedAs,
  switchedToMain,
  typed,
} from "./branchWorld.ts";

/** The scenario's repo in git, and its slices' starts and branches there (slice-040c; slice-start.feature, slices.feature). */

Given("the repo is in git, on main, with a commit", putInGit);
Given("I am on main", switchedToMain);

Given(
  /^(?<slice>slice-\w+) has been started with the title "(?<title>.+)"$/u,
  reading(wordsOf([sliceIdSchema, saidSchema]), startedAs),
);

const ofSlice = wordsOf([sliceIdSchema]);
Given(
  /^(?<slice>slice-\w+)'s branch has been made with its plan committed$/u,
  reading(ofSlice, async (world, slice) => {
    for (const line of linesFor(world, slice)) await typed(world, line);
  }),
);
Given(
  /^(?<slice>slice-\w+)'s branch has been made with no commit of its own$/u,
  reading(ofSlice, branchMade),
);
Given(
  /^(?<slice>slice-\w+)'s branch has been made with a first commit adding (?<file>\S+)$/u,
  reading(wordsOf([sliceIdSchema, filePathSchema]), branchMadeWith),
);

const twoBranches = wordsOf([branchNameSchema, branchNameSchema]);
Given(
  /^branch (?<branch>\S+) has been made from (?<from>\S+)$/u,
  reading(twoBranches, async (world, branch, from) => {
    await branched(branch, from)(gitOf(world));
  }),
);
Given(
  /^branch (?<branch>\S+) has been merged into (?<into>\S+)$/u,
  reading(twoBranches, mergedInto),
);
Given(/^branch (?<branch>\S+) has been deleted$/u, reading(wordsOf([branchNameSchema]), deleted));

const whatSchema = oneOf(["the store", "the plans folder"]);
/** What a start refused for each has made read-only: the store's folder, and the JSON store's root where the set has one. */
const lockedAs = (world: Scenario, what: ReturnType<typeof whatSchema.parse>) =>
  what === "the plans folder"
    ? [world.path(PLANS)]
    : [storeOf(world.folder), rootOf(world.folder)].slice(0, world.holds("jsonl-fs") ? 2 : 1);
Given(
  /^a slice start of (?<slice>slice-\w+) titled "(?<title>.+)" has been refused, (?<what>the store|the plans folder) read-only, then made writable again$/u,
  reading(wordsOf([sliceIdSchema, saidSchema, whatSchema]), async (world, slice, title, what) => {
    for (const folder of lockedAs(world, what)) await world.lock(folder);
    const refused = await world.run(
      `pnpm dalbo slice start ${slice} --title "${title}" --author ${MAINTAINER}`,
    );
    expect(refused.code, saidBy(refused)).toBe(2);
    await world.unlock();
  }),
);
