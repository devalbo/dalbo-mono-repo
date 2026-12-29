import type { Inferred } from "dalbo-brands";
import { changedIn } from "#src/quick/changed.ts";
import type { branchSchema } from "#src/quick/quick.contract.ts";
import { sameAsSchema } from "#src/runs/told.ts";
import { right } from "./given.ts";

/** What git says has changed on a branch (slice-031g), and since which commit (slice-003a4). */

type Branch = Inferred<typeof branchSchema>;
const DIFF = ["diff", "--no-renames", "--no-color", "--no-ext-diff"];
interface Changed {
  /** Where the branch parted from its base. */
  readonly from: Inferred<typeof sameAsSchema>;
  readonly files: ReturnType<typeof changedIn>;
}
/** What has changed since a branch parted from `base`, committed or not, new files too. git is only read. */
export const changedSince = async (base: Branch): Promise<Changed> => {
  const parted = await right("git", "merge-base", base, "HEAD");
  const from = sameAsSchema.parse(parted.trim());
  const [status, untracked, diff] = await Promise.all([
    right("git", ...DIFF, "--name-status", "-z", from),
    right("git", "ls-files", "--others", "--exclude-standard", "-z"),
    right("git", "-c", "core.quotepath=off", ...DIFF, "--unified=0", from),
  ]);
  return { from, files: changedIn(status, untracked, diff) };
};
