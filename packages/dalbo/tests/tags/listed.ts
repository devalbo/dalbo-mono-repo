import { existsSync } from "node:fs";
import { join, type resolve } from "node:path";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { type ShownWords, shownWords } from "dalbo-brands";
import { type TestFile, testFileSchema } from "dalbo-vitest-preset";
import { gitAnswers } from "#src/adapters/git/git.ts";
import { nodeProcesses } from "#src/adapters/node/processes.ts";

/** The files that test-tags reads, asked of version control (slice-066). */

/** Where tests are, by a path from the top. A feature's `texts/` are no feature. */
const WHERE =
  /^(?:packages\/[^/]+\/(?:tests|shared-test)\/.*\.ts|(?:docs\/dalbo|packages\/[^/]+\/tests)\/features\/.*\.feature)$/su;

/** `readAt` is what test-tags' `--json` says it read. */
const { workingFolder, readAt } = gitAnswers(nodeProcesses);
export { readAt };

/** The files, or why they can't be listed, which isn't there being none. */
type Listed =
  | { readonly files: readonly TestFile[] }
  | { readonly files: null; readonly why: ShownWords };

const filesIn = (
  root: ReturnType<typeof resolve>,
  files: readonly FilePath[],
): readonly TestFile[] =>
  files
    .filter((path) => WHERE.test(path) && existsSync(join(root, path)))
    .map((path) => testFileSchema.parse(path));

/** The files the repo at `root` has or would add, but those gone from the disk. */
export const listed = async (root: ReturnType<typeof resolve>): Promise<Listed> => {
  const files = await workingFolder.files(filePathSchema.parse(root));
  return files.is === "failed"
    ? { files: null, why: shownWords(`✗ test-tags couldn't look: ${files.said}`) }
    : { files: filesIn(root, files.answer) };
};
