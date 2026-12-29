import { existsSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { type FilePath, filePathSchema } from "dalbo-facts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { commandSchema } from "#tests/helpers/featureWords.ts";
import { startRepo, type StartRepo } from "#tests/helpers/git/starts/startRepo.ts";
import { logAt } from "./checksKept.ts";
import { committed } from "./committed.ts";
import { type Acts, OFFERED, storySchema, type WordsHeard, wordsHeardSchema } from "./story.ts";

/** A repo whose checks are a made-up program's (slice-003a4). */

export interface ChecksRepo {
  readonly repo: StartRepo;
  /** Where the program's words are kept, and how a scenario and its programs wait for each other: outside the repo. */
  readonly beside: FilePath;
}
const repos = new WeakMap<Scenario, ChecksRepo>();
export const checksOf = (world: Scenario): ChecksRepo => {
  const made = repos.get(world);
  if (made === undefined) throw new Error("the scenario has made no repo");
  return made;
};
export const repoOf = (world: Scenario): StartRepo => checksOf(world).repo;

/** The program, by a file of the repo's own, so its path is the worktree's. */
export const CHECKS_BY = ["node", "tools/checks.mjs"];
const PROGRAM = join(import.meta.dirname, "madeUpChecks.ts");

/** One of the repo's worktrees, and the file its program's words are kept in. */
export interface Worktree {
  readonly at: FilePath;
  readonly by: "heard" | "heard-in-other";
}
export const besideAt = ({ beside }: ChecksRepo, by: Worktree["by"]): FilePath =>
  filePathSchema.parse(join(beside, by));

/** The words a worktree's program was started with, a start each; none where it never was. */
export const heardIn = (made: ChecksRepo, by: Worktree["by"]): readonly WordsHeard[] => {
  const at = besideAt(made, by);
  if (!existsSync(at)) return [];
  const lines = readFileSync(at, "utf8").trim().split("\n");
  return lines.map((line) => wordsHeardSchema.parse(JSON.parse(line)));
};

/** What a worktree's program does, put in its file for it. */
export const programPut = (made: ChecksRepo, acts: Acts, { at, by }: Worktree): void => {
  const more = { heard: besideAt(made, by), log: logAt(made.repo, "check-runs") };
  const story = storySchema.parse({ offers: OFFERED, ...more, ...acts });
  writeFileSync(join(at, "checks.json"), JSON.stringify(story));
};

export const madeWith = async (world: Scenario, acts: Acts): Promise<void> => {
  const repo = await startRepo(world);
  const folder = realpathSync(tempFolder("dalbo-checks-"));
  const made = { repo, beside: filePathSchema.parse(folder) };
  repos.set(world, made);
  const root = { name: "dalbo-mono-repo", dalbo: { checksBy: CHECKS_BY } };
  await repo.typed(repo.main, commandSchema.parse("mkdir -p tools packages/dalbo"));
  writeFileSync(join(repo.main, "package.json"), JSON.stringify(root));
  writeFileSync(join(repo.main, "tools", "checks.mjs"), `import ${JSON.stringify(PROGRAM)};\n`);
  programPut(made, acts, { at: repo.main, by: "heard" });
  committed(repo);
};
