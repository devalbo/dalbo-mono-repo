import { commandSchema, type FeatureCommand } from "#tests/helpers/featureWords.ts";
import type { StartRepo } from "./startRepo.ts";

/** A folder made from `main` by somebody, before a start asks for it: with git's lock on it for `why`, or none (slice-044). */
export const withFolderMade = async (
  repo: StartRepo,
  why: FeatureCommand | null,
): Promise<StartRepo["folder"]> => {
  const lock = why === null ? "" : ` --lock --reason '${why}'`;
  await repo.typed(
    repo.main,
    commandSchema.parse(`git worktree add --detach${lock} '${repo.folder}' main`),
  );
  return repo.folder;
};
