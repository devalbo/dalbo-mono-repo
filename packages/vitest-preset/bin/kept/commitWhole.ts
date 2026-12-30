import { atCommitSchema } from "#src/scenarioTimes/scenarioTimes.contract.ts";
import type { TimesRun } from "#src/scenarioTimes/reporter.ts";
import { repoRootSchema } from "#src/daily/testsKept/testsKept.contract.ts";
import { commitWhole } from "./commits.ts";

/** The commit a repo's files are, asked of version control, for the scenarios' times (slice-031i, Design 6): `dalbo-vitest-preset/commit-whole`. */
export const commitWholeAt =
  (root: TimesRun["root"]): TimesRun["commitNow"] =>
  async () => {
    const commit = await commitWhole(repoRootSchema.parse(root));
    return atCommitSchema.nullable().parse(commit);
  };
