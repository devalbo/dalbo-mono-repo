import { writeFile } from "node:fs/promises";
import { type BranchName, type FilePath, fileTextSchema, type SliceId } from "dalbo-facts";
import { MAIN } from "#src/commands/sliceStart.ts";
import { MAINTAINER, type Scenario } from "#tests/helpers/featureWorld.ts";
import type { FeatureCommand } from "#tests/helpers/featureWords.ts";
import { withCommit } from "#tests/helpers/git/starts/repoState.ts";
import { linesOf } from "#tests/helpers/git/starts/starting.ts";
import { type InGit, inGit } from "#tests/helpers/git/starts/startRepo.ts";
import type { Said } from "#tests/integration/steps/reading.ts";
import { wordsOf } from "./startWorld.ts";

/** A scenario's own folder in git, the stand-in, and the branches made there (slice-040c). */

const repos = new WeakMap<Scenario, InGit>();

/** On `main`, with what the folder holds committed, and the stand-in first on the `PATH` of each command after. */
export const putInGit = async (world: Scenario): Promise<void> => {
  const repo = await inGit(world.folder);
  repos.set(world, repo);
  world.setForCommands("PATH", repo.path);
};
export const gitOf = (world: Scenario): InGit => {
  const repo = repos.get(world);
  if (repo === undefined)
    throw new Error("the scenario's repo isn't in git: it has no step for it");
  return repo;
};

/** A line of git's, as a person types it in the main checkout. */
export const typed = (world: Scenario, line: FeatureCommand): Promise<void> => {
  const repo = gitOf(world);
  return repo.typed(repo.main, line);
};

/** Git's lines, as each slice's start printed them for the maintainer. */
const printed = new WeakMap<Scenario, ReadonlyMap<SliceId, readonly FeatureCommand[]>>();
export const startedAs = async (world: Scenario, slice: SliceId, title: Said): Promise<void> => {
  const run = await world.setUp(
    `pnpm dalbo slice start ${slice} --title "${title}" --author ${MAINTAINER}`,
  );
  printed.set(world, new Map([...(printed.get(world) ?? []), [slice, linesOf(run)]]));
};
export const linesFor = (world: Scenario, slice: SliceId): readonly FeatureCommand[] => {
  const lines = printed.get(world)?.get(slice) ?? [];
  if (lines.length === 0) throw new Error(`${slice}'s start printed no line of git's`);
  return lines;
};

/** The first of them alone: its branch, made and switched to. */
export const branchMade = async (world: Scenario, slice: SliceId): Promise<void> => {
  for (const line of linesFor(world, slice).slice(0, 1)) await typed(world, line);
};

const SUBJECT = fileTextSchema.parse("merge: its work");
/** The same, and `file` its first commit, not its plan. */
export const branchMadeWith = async (
  world: Scenario,
  slice: SliceId,
  file: FilePath,
): Promise<void> => {
  await branchMade(world, slice);
  await writeFile(world.path(file), "another file\n");
  await typed(world, wordsOf(`git add ${file}`));
  await typed(world, wordsOf(`git commit -m 'add ${file}'`));
};

/** `branch` merged into `into`, as a landing is: a commit with two parents, which has what both have. The main checkout isn't on `into`. */
export const mergedInto = (world: Scenario, branch: BranchName, into: BranchName): void => {
  gitOf(world).change((state) => {
    const [ours, theirs] = [state.branches[into], state.branches[branch]];
    if (ours === undefined || theirs === undefined) throw new Error(`no ${branch}, or no ${into}`);
    if (state.folders.some((folder) => folder.branch === into))
      throw new Error(`a folder is on ${into}: its files would have to follow`);
    const files = { ...state.commits[ours]?.files, ...state.commits[theirs]?.files };
    const made = withCommit(state, { parent: ours, merged: theirs, subject: SUBJECT, files });
    return { ...made.state, branches: { ...state.branches, [into]: made.id } };
  });
};

export const deleted = (world: Scenario, branch: BranchName): void => {
  gitOf(world).change((state) => {
    const { [branch]: at, ...branches } = state.branches;
    if (at === undefined) throw new Error(`no ${branch}`);
    return { ...state, branches };
  });
};

export const switchedToMain = (world: Scenario): Promise<void> =>
  typed(world, wordsOf(`git switch ${MAIN}`));
