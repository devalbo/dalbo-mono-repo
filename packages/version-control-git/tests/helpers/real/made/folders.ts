import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { first } from "#tests/helpers/real/asked/keeps.ts";
import {
  commits,
  ignores,
  newRepoOn,
  plainFolder,
  type Repo,
  writes,
} from "#tests/helpers/real/repo.ts";
import { begins, type Told } from "#tests/helpers/real/scene.ts";
import type { StepWord } from "#tests/helpers/real/words.ts";

/** Folders to ask about, as more than one file of steps makes them (slice-066). */

/** Makes a folder of a table's, by its name. */
export type Makes = (told: Told, name: StepWord) => Promise<Repo> | Repo;

/** A repo with one commit of its own, on a branch that a person may give any name. */
export const onBranch =
  (branch: StepWord): Makes =>
  async ({ scene }, name) => {
    const repo = await newRepoOn(scene.place, name, branch);
    writes(repo, "a.txt", `${name}'s\n`);
    await commits(repo, `the beginning of ${name}`);
    return repo;
  };
export const IN_NO_REPO = "a folder that's in no repo";
export const inNoRepo: Makes = ({ scene }, name) => plainFolder(scene.place, name);

/** A folder of its own in one, to ask from. */
export const INSIDE = "inside";
export const makesInside = ({ folder }: Repo): void => {
  mkdirSync(join(folder, INSIDE));
};

/** The scenario's repo with something committed, and its first commit remembered. "as-was.txt" stays as it is there: git writes its own list for a look only where such a file has a new time. */
export const begun = async (told: Told, system: StepWord): Promise<Repo> => {
  const repo = await begins(told, system);
  for (const file of ["as-was.txt", "changed.txt", "forward.txt"])
    writes(repo, file, `${file} as it was\n`);
  await first.from(told, commits(repo, "the beginning"));
  return repo;
};
/** Its own settings ignore a file that's there. */
export const ignoresOne = async (repo: Repo): Promise<void> => {
  await ignores(repo, "*.log");
  writes(repo, "noise.log", "noise\n");
};
