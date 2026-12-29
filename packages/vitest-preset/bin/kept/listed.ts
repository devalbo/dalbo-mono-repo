import { recordOf } from "#src/daily/testsKept/record.ts";
import type { RepoRoot, TestsRecord } from "#src/daily/testsKept/testsKept.contract.ts";
import { listingFaults } from "#src/daily/testsListed.ts";
import { commitNow } from "./commits.ts";
import { listTests } from "./listTests.ts";

/** Every test there is, at the commit it's run at. */
export const listedNow = async (root: RepoRoot): Promise<TestsRecord> => {
  const commit = await commitNow(root);
  const listed = await listTests(root, null);
  if (listed.length === 0) throw new Error(`no package in ${root} has a Vitest config`);
  const faults = listingFaults(listed);
  if (faults.length > 0) throw new Error(faults.join("\n"));
  const files = listed.map(({ kind, report }) => ({
    kind,
    files: report.testResults.map(({ name, assertionResults }) => ({
      name,
      tests: assertionResults,
    })),
  }));
  return recordOf(commit, files, root);
};
