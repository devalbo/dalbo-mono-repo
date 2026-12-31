import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  type BranchName,
  branchNameSchema,
  type Commit,
  type FilePath,
  filePathSchema,
  type FileText,
} from "dalbo-facts";
import { type AnswerAt, whyNot } from "dalbo-version-control";
import {
  type ChangedTests,
  changedTestsKept,
  testFileSchema,
  testFileTextSchema,
} from "dalbo-vitest-preset";
import { parseGherkin } from "quickpickle";
import { gitAnswers } from "#src/adapters/git/git.ts";
import { nodeProcesses } from "#src/adapters/node/processes.ts";

/**
 * tests-kept for `pnpm quick`, `node packages/dalbo/tests/tags/testsKept.ts [<base>]` (slice-047f): the tests in the files
 * changed since the branch left `<base>`, or `main`, as they were and as they are. It's dalbo's, having quickpickle, as
 * `testTags.ts` is; what it judges by is the preset's. Version control is only read.
 */

const ROOT = filePathSchema.parse(join(import.meta.dirname, "..", "..", "..", ".."));
/** Where a test is, by a path from the top: a feature's `texts/` are no feature. */
const WHERE =
  /^(?:packages\/[^/]+\/(?:tests|shared-test)\/.*\.ts|(?:docs\/dalbo|packages\/[^/]+\/tests)\/features\/.*\.feature)$/su;

const { history, changedSince } = gitAnswers(nodeProcesses);

const textNow = (file: ChangedTests["file"]) => {
  const at = join(ROOT, file);
  return existsSync(at) ? testFileTextSchema.parse(readFileSync(at, "utf8")) : null;
};

/** A test's file as it was where the branch left, null for one that wasn't there. */
interface Was {
  readonly path: FilePath;
  readonly was: FileText | null;
}
const wasAt = async (
  from: Commit,
  paths: readonly FilePath[],
): Promise<AnswerAt<readonly Was[]>> => {
  // Every file's text, all by one question.
  const texts = await history.textsAt(ROOT, from, paths);
  if (texts.is !== "answered") return texts;
  return {
    is: "answered",
    answer: paths.map((path, at) => ({ path, was: texts.answer[at] ?? null })),
  };
};
/** The tests' files changed since the branch left `base`. */
const changedFrom = async (base: BranchName): Promise<AnswerAt<readonly Was[]>> => {
  const from = await history.partedFrom(ROOT, base);
  if (from.is === "failed") return from;
  const changed = await changedSince(ROOT, from.answer);
  if (changed.is === "failed") return changed;
  const paths = changed.answer.map(({ path }) => path).filter((path) => WHERE.test(path));
  const answer = await wasAt(from.answer, paths);
  return answer;
};

const judged = (changed: readonly Was[]): ReturnType<typeof changedTestsKept> =>
  changedTestsKept(
    changed.map(({ path, was }) => {
      const file = testFileSchema.parse(path);
      return { file, was: was === null ? null : testFileTextSchema.parse(was), now: textNow(file) };
    }),
    (text) => parseGherkin(text, false),
  );

const changed = await changedFrom(branchNameSchema.parse(process.argv[2] ?? "main"));
if (changed.is === "answered") {
  const { lines, exit } = judged(changed.answer);
  for (const line of lines) process.stdout.write(`${line}\n`);
  process.exitCode = exit;
} else {
  process.stderr.write(`tests-kept: ${whyNot(changed)}\n`);
  process.exitCode = 2;
}
