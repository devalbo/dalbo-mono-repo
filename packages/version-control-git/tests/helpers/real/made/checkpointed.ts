import type { FilePath } from "dalbo-facts";
import {
  type CheckpointPath,
  checkpointPathSchema,
  type Checkpoints,
  checkpointSubjectSchema,
  type Committing,
} from "dalbo-version-control";
import type { StepWord } from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";

/** A checkpoint made: some files put forward, and committed (slice-066). */

export const pathsOf = (...paths: readonly StepWord[]): readonly CheckpointPath[] =>
  paths.map((path) => checkpointPathSchema.parse(path));

interface Asked {
  readonly paths: readonly CheckpointPath[];
  /** A name that ends so isn't put forward; none is left out where it's null. */
  readonly leavesOut: StepWord | null;
  /** What somebody does before it's committed; null where nobody does. */
  readonly between: (() => Promise<void>) | null;
}
export const checkpointed = async (
  { stage, commit }: Checkpoints,
  folder: FilePath,
  { paths, leavesOut, between }: Asked,
): Promise<Committing> => {
  const staged = await valueOf(
    stage(folder, paths, (file) => leavesOut === null || !file.endsWith(leavesOut)),
  );
  if (staged.is !== "staged") throw new Error(`nothing was put forward: ${staged.is}`);
  await between?.();
  const made = commit(folder, checkpointSubjectSchema.parse("records: some"), staged.tree);
  return valueOf(made);
};
