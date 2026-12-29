import type { Inferred } from "dalbo-brands";
import { branchNameSchema, filePathSchema } from "dalbo-facts";
import { changedFiles } from "#src/quick/changed.ts";
import type { branchSchema } from "#src/quick/quick.contract.ts";
import { sameAsSchema } from "#src/runs/told.ts";
import { versions } from "#bin/versions.ts";
import { ROOT } from "./given.ts";

/** What has changed on a branch (slice-031g), and since which commit (slice-003a4). */

interface Changed {
  /** Where the branch parted from its base. */
  readonly from: Inferred<typeof sameAsSchema>;
  readonly files: ReturnType<typeof changedFiles>;
}
/** What has changed since a branch parted from `base`, committed or not, new files too. */
export const changedSince = async (base: Inferred<typeof branchSchema>): Promise<Changed> => {
  const root = filePathSchema.parse(ROOT);
  const parted = await versions.history.partedFrom(root, branchNameSchema.parse(base));
  const files = await versions.changedSince(root, parted);
  return { from: sameAsSchema.parse(parted), files: changedFiles(files) };
};
