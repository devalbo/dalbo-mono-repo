import { existsSync } from "node:fs";
import { join, type resolve } from "node:path";
import { filePathSchema } from "dalbo-facts";
import { readAtOf } from "dalbo-version-control";
import { type TestFile, testFileSchema } from "dalbo-vitest-preset";
import { gitAsked } from "#src/adapters/git/git.ts";
import { nodeProcesses } from "#src/adapters/node/processes.ts";

/** The files that test-tags reads, asked of version control (slice-066). */

/** Where tests are, by a path from the top. A feature's `texts/` are no feature. */
const WHERE =
  /^(?:packages\/[^/]+\/(?:tests|shared-test)\/.*\.ts|(?:docs\/dalbo|packages\/[^/]+\/tests)\/features\/.*\.feature)$/su;

const { workingFolder } = gitAsked(nodeProcesses);
/** What test-tags' `--json` says it read. */
export const readAt = readAtOf(workingFolder);

/** The files the repo at `root` has or would add, but those gone from the disk. */
export const listed = async (root: ReturnType<typeof resolve>): Promise<readonly TestFile[]> => {
  const files = await workingFolder.files(filePathSchema.parse(root));
  return files
    .filter((path) => WHERE.test(path) && existsSync(join(root, path)))
    .map((path) => testFileSchema.parse(path));
};
