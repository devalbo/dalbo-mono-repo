import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { branchNameSchema, filePathSchema } from "dalbo-facts";
import {
  type ChangedTests,
  changedTestsKept,
  testFileSchema,
  testFileTextSchema,
} from "dalbo-vitest-preset";
import { parseGherkin } from "quickpickle";
import { gitAsked } from "#src/adapters/git/git.ts";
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

const { history, changedSince } = gitAsked(nodeProcesses);
const from = await history.partedFrom(ROOT, branchNameSchema.parse(process.argv[2] ?? "main"));
const everyChange = await changedSince(ROOT, from);
const changed = everyChange.map(({ path }) => path).filter((path) => WHERE.test(path));
/** Every file's text where the branch left, all by one question: null for one that wasn't there. */
const before = await history.textsAt(ROOT, from, changed);

const textNow = (file: ChangedTests["file"]) => {
  const at = join(ROOT, file);
  return existsSync(at) ? testFileTextSchema.parse(readFileSync(at, "utf8")) : null;
};

const { lines, exit } = changedTestsKept(
  changed.map((path, at) => {
    const [file, was = null] = [testFileSchema.parse(path), before[at]];
    return { file, was: was === null ? null : testFileTextSchema.parse(was), now: textNow(file) };
  }),
  (text) => parseGherkin(text, false),
);
for (const line of lines) process.stdout.write(`${line}\n`);
process.exitCode = exit;
