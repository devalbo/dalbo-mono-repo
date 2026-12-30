import { existsSync } from "node:fs";
import { join, type resolve } from "node:path";
import { filePathSchema } from "dalbo-facts";
import { readAtOf, VersionControlFailedError } from "dalbo-version-control";
import { type ShownWords, shownWords } from "dalbo-brands";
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

/** The files, or why they can't be listed, which isn't there being none. */
type Listed =
  | { readonly files: readonly TestFile[] }
  | { readonly files: null; readonly why: ShownWords };

const filesOf = async (root: ReturnType<typeof resolve>): Promise<readonly TestFile[]> => {
  const files = await workingFolder.files(filePathSchema.parse(root));
  return files
    .filter((path) => WHERE.test(path) && existsSync(join(root, path)))
    .map((path) => testFileSchema.parse(path));
};

/** The files the repo at `root` has or would add, but those gone from the disk. */
export const listed = async (root: ReturnType<typeof resolve>): Promise<Listed> => {
  try {
    const files = await filesOf(root);
    return { files };
  } catch (error) {
    if (error instanceof VersionControlFailedError)
      return { files: null, why: shownWords(`✗ test-tags couldn't look: ${error.message}`) };
    throw error;
  }
};
