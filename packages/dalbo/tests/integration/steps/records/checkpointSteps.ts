import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { Before, Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { fileTextSchema } from "../../../../src/adapters/ports.ts";
import { changedFileSchema } from "../../../../src/commits/checkpoint.contract.ts";
import { CHECKPOINT_SENTENCES } from "../../../../src/commits/checkpointWords.contract.ts";
import { branchNameSchema } from "../../../../src/facts/kinds/brands.ts";
import { beforeEachCommand, MAINTAINER, type Scenario } from "../../../helpers/featureWorld.ts";
import { saidBy } from "../../../helpers/jsonStoreHeld.ts";
import {
  countCommits,
  inBoth,
  logsAndPages,
  madeARepo,
  madeByLast,
  naming,
  repoOf,
  runWhileHeld,
} from "./checkpointWorld.ts";

/**
 * slice-033b's step sentences (its contract's "The step sentences"): each reads its words by the contract's own
 * sentence. git is a stand-in, put on the `PATH` of every scenario that runs a checkpoint, so none can run real git.
 */

const said = CHECKPOINT_SENTENCES;

Before(async (world: Scenario) => {
  if (world.info.steps.some((step) => step.includes("records checkpoint"))) await madeARepo(world);
});
beforeEachCommand(countCommits);

// How the repo is.

Given(said.branch.pattern, (world: Scenario, ...words: string[]) =>
  repoOf(world).git.branch(branchNameSchema.nullable().parse(said.branch.captured(words).branch)),
);
Given(said.merging.pattern, (world: Scenario) => repoOf(world).git.merging(true));
Given(said.busy.pattern, (world: Scenario) => repoOf(world).git.busy(true));
Given(said.hook.pattern, (world: Scenario, ...words: string[]) =>
  repoOf(world).git.refusing(said.hook.captured(words).words),
);

/** A text no file has had. */
let changes = 0;
const changed = () => {
  changes += 1;
  return fileTextSchema.parse(`changed by hand, ${String(changes)}\n`);
};

Given(said.file.pattern, async (world: Scenario, ...words: string[]) => {
  const { path, how } = said.file.captured(words);
  const { git, top } = repoOf(world);
  const name = changedFileSchema.parse(path);
  if (how === "removed") await git.file(name, null);
  else if (how === "changed" || !existsSync(join(top, path))) await git.file(name, changed());
  if (how === "staged by hand") await git.stage(name);
});

// Between the staging and the commit, each time one's made.
Given(said.between.pattern, (world: Scenario, ...words: string[]) => {
  const { path } = said.between.captured(words);
  const { git } = repoOf(world);
  const name = changedFileSchema.parse(path);
  return git.beforeCommit(async () => {
    await git.file(name, changed());
    await git.stage(name);
  });
});

Given(said.added.pattern, (world: Scenario, ...words: string[]) => {
  const { slice } = said.added.captured(words);
  return repoOf(world).git.beforeCommit(async () => {
    const add = await world.run(`pnpm dalbo slice add --name between --author ${MAINTAINER}`);
    expect(add.code, saidBy(add)).toBe(0);
    expect(add.stdout).toContain(slice);
  });
});

// A page's folder closed to every write, and opened again.
Given(
  /^the page (\S+) (can't be written|can be written again)$/u,
  async (world: Scenario, page: string, can: string) => {
    if (can === "can't be written") await world.lock(world.path(dirname(join("records", page))));
    else await world.remove();
  },
);

Then(/^it says once that (\S+) wasn't written$/u, (world: Scenario, page: string) => {
  const { stderr } = world.ran;
  expect(stderr.split(`dalbo: ${page} wasn't written`).length - 1, stderr).toBe(1);
});

When(said.heldPartway.pattern, (world: Scenario, ...words: string[]) =>
  runWhileHeld(world, said.heldPartway.captured(words).command),
);

// What was committed, and what's staged.

Then(said.made.pattern, async (world: Scenario, ...words: string[]) => {
  const made = await madeByLast(world);
  expect(
    made.map(({ subject }) => subject),
    saidBy(world.ran),
  ).toEqual([said.made.captured(words).subject]);
});

Then(said.notMade.pattern, async (world: Scenario) => {
  expect(await madeByLast(world), saidBy(world.ran)).toEqual([]);
});

Then(said.inCommit.pattern, async (world: Scenario, ...words: string[]) => {
  const { has, path } = said.inCommit.captured(words);
  const { committed, now } = await inBoth(world, path);
  if (has === "hasn't") {
    expect(committed, path).toBeNull();
    return;
  }
  expect(now, `${path}, in the folder`).not.toBeNull();
  expect(committed, path).toBe(now);
});

Then(said.whole.pattern, async (world: Scenario) => {
  const all = await logsAndPages(world);
  const paths = Object.keys(all);
  expect(paths.some((path) => path.startsWith("records/store/"))).toBe(true);
  expect(paths).toContain("records/slices.md");
  for (const [path, text] of Object.entries(all)) {
    expect((await inBoth(world, path)).committed, path).toBe(text);
  }
  await world.setUp(`pnpm dalbo pages render --check --author ${MAINTAINER}`);
});

Then(said.holds.pattern, async (world: Scenario, ...words: string[]) => {
  const { slice } = said.holds.captured(words);
  const { logs, pages } = await naming(world, slice);
  expect(logs, saidBy(world.ran)).toContain(`records/store/slices/${slice}/slice.log.jsonl`);
  expect(pages).toEqual(
    expect.arrayContaining(["records/slices.md", `records/slices/${slice}/slice.md`]),
  );
});

Then(said.holdsNothing.pattern, async (world: Scenario, ...words: string[]) => {
  const { slice } = said.holdsNothing.captured(words);
  expect(await naming(world, slice), saidBy(world.ran)).toEqual({ logs: [], pages: [] });
});

Then(said.unstaged.pattern, async (world: Scenario) => {
  expect(await repoOf(world).git.staged(), saidBy(world.ran)).toEqual([]);
});

Then(said.stillStaged.pattern, async (world: Scenario, ...words: string[]) => {
  expect(await repoOf(world).git.staged()).toContain(said.stillStaged.captured(words).path);
});
