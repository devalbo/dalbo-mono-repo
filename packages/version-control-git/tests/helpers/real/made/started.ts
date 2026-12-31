import { shownWords } from "dalbo-brands";
import { fileTextSchema, planPathSchema, sliceIdSchema } from "dalbo-facts";
import type { AddedFile, StepsDone } from "dalbo-version-control";
import { asItIs, type Was } from "#tests/helpers/real/made/was.ts";
import { folderCalled, headOf, type Repo, repoIn } from "#tests/helpers/real/repo.ts";
import { runsSteps } from "#tests/helpers/real/runsSteps.ts";
import { asksOf, repoCalled, type Told } from "#tests/helpers/real/scene.ts";
import { branchOf, type StepWord } from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";

/** A slice started from "main" in a repo of the scenario's, in a new folder beside it (slice-066). */

export const PLAN_TEXT = fileTextSchema.parse("# slice-001: a plan\n\nWhat it's for.\n");
export const SLICE = branchOf("slice-001");
/** How the repo was, what was said of the start, the folder it made, and the plan it was given. */
export interface Started {
  readonly was: Was;
  readonly done: StepsDone;
  readonly made: Repo;
  readonly plan: AddedFile;
}
export const starts = async (told: Told, name: StepWord, path: StepWord): Promise<Started> => {
  const [{ branches, depths }, repo] = [asksOf(told), repoCalled(told, name)];
  const onto = await headOf(repo);
  const blob = await valueOf(depths.hashOf(repo.folder, PLAN_TEXT));
  const was = await asItIs(repo);
  const folder = folderCalled(told.scene.place, `${name}-slice-001`);
  const plan = { path: planPathSchema.parse(path), blob };
  const done = await branches.startSlice(
    repo.folder,
    {
      slice: sliceIdSchema.parse("slice-001"),
      branch: SLICE,
      onto,
      plan,
      made: false,
      into: { folder, install: null, mark: shownWords("being made") },
    },
    runsSteps(repo.place, PLAN_TEXT, onto),
  );
  return { was, done, made: repoIn(repo.place, folder), plan };
};
