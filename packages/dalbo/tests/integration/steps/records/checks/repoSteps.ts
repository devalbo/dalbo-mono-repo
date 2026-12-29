import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { Given } from "quickpickle";
import { z } from "zod";
import { reading, wordsOf } from "#tests/integration/steps/reading.ts";
import { otherWorktree } from "#tests/integration/steps/records/checks/made/checksRun.ts";
import {
  CHECKS_BY,
  checksOf,
  madeWith,
  programPut,
  repoOf,
} from "#tests/integration/steps/records/checks/made/checksWorld.ts";
import { committed } from "#tests/integration/steps/records/checks/made/committed.ts";
import { storyNamedSchema } from "#tests/integration/steps/records/checks/made/stories.ts";

/** The repo a scenario of `dalbo check` begins with (slice-003a4). */

Given(/^a repo whose checks program (?<does>.+)$/u, reading(wordsOf([storyNamedSchema]), madeWith));
Given(
  /^another worktree, whose checks program (?<does>.+)$/u,
  reading(wordsOf([storyNamedSchema]), otherWorktree),
);

Given(
  /^its checks program now (?<does>.+)$/u,
  reading(wordsOf([storyNamedSchema]), (world, acts) => {
    const made = checksOf(world);
    programPut(made, acts, { at: made.repo.main, by: "heard" });
    committed(made.repo);
  }),
);

/** The root's `package.json`, each way it can fail to name a program: what's in it beside its name. */
const rootSchema = z.enum([
  "names no checks program",
  "names its checks program with no words",
  "names a checks program that isn't there",
  "has a word of its own there",
]);
const ROOTS = {
  "names no checks program": {},
  "names its checks program with no words": { dalbo: { checksBy: [] } },
  "names a checks program that isn't there": { dalbo: { checksBy: ["dalbo-no-such-program"] } },
  "has a word of its own there": { dalbo: { checksBy: CHECKS_BY, tea: "green" } },
};
Given(
  /^its package\.json (?<how>(?:names|has) .+)$/u,
  reading(wordsOf([rootSchema]), (world, how) => {
    const repo = repoOf(world);
    const root = { name: "dalbo-mono-repo", ...ROOTS[how] };
    writeFileSync(join(repo.main, "package.json"), JSON.stringify(root));
    committed(repo);
  }),
);

const written = (main: FilePath, name: FilePath, words: "one" | "another"): void => {
  writeFileSync(join(main, name), `${words}\n`);
};
Given(
  /^(?<file>\S+) has been changed there, and not committed$/u,
  reading(wordsOf([filePathSchema]), (world, name) => {
    const repo = repoOf(world);
    written(repo.main, name, "one");
    committed(repo);
    written(repo.main, name, "another");
  }),
);
Given(
  /^(?<file>\S+) has been committed there since$/u,
  reading(wordsOf([filePathSchema]), (world, name) => {
    const repo = repoOf(world);
    written(repo.main, name, "one");
    committed(repo);
  }),
);
Given(
  /^(?<file>\S+) is there, and git doesn't know it$/u,
  reading(wordsOf([filePathSchema]), (world, name) => {
    written(repoOf(world).main, name, "one");
  }),
);
