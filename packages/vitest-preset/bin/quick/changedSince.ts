import type { Inferred } from "dalbo-brands";
import { branchNameSchema, filePathSchema } from "dalbo-facts";
import type { Answer } from "dalbo-version-control";
import { changedFiles } from "#src/quick/changed.ts";
import type { branchSchema } from "#src/quick/quick.contract.ts";
import { sameAsSchema } from "#src/runs/told.ts";
import { versions } from "#bin/versions.ts";
import { ROOT } from "./given.ts";

/** What has changed on a branch (slice-031g), and since which commit (slice-003a4). */

export interface Changed {
  /** Where the branch parted from its base. */
  readonly from: Inferred<typeof sameAsSchema>;
  readonly files: ReturnType<typeof changedFiles>;
}
/** What has changed since a branch parted from `base`, committed or not, new files too; null where `base` is no branch here. What git couldn't say is given back, and never taken for nothing changed (slice-057o). */
export const changedSince = async (
  base: Inferred<typeof branchSchema>,
): Promise<Answer<Changed | null>> => {
  const root = filePathSchema.parse(ROOT);
  const branch = branchNameSchema.parse(base);
  const head = await versions.history.headOf(root, branch);
  if (head.is === "failed") return head;
  if (head.answer === null) return { is: "answered", answer: null };
  const parted = await versions.history.partedFrom(root, branch);
  if (parted.is === "failed") return parted;
  const files = await versions.changedSince(root, parted.answer);
  if (files.is === "failed") return files;
  return {
    is: "answered",
    answer: { from: sameAsSchema.parse(parted.answer), files: changedFiles(files.answer) },
  };
};
