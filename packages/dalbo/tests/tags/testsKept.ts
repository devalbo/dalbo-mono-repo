import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { defaultBranded } from "dalbo-brands";
import {
  type ChangedTests,
  changedTestsKept,
  testFileSchema,
  testFileTextSchema,
} from "dalbo-vitest-preset";
import { parseGherkin } from "quickpickle";
import { z } from "zod";

/**
 * tests-kept for `pnpm quick`, `node packages/dalbo/tests/tags/testsKept.ts [<base>]` (slice-047f): the tests in the files
 * changed since the branch left `<base>`, or `main`, as they were and as they are. It's dalbo's, having quickpickle, as
 * `testTags.ts` is; what it judges by is the preset's. git is only read.
 */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..");
const WHERE = [
  ":(glob)packages/*/tests/**/*.ts",
  ":(glob)packages/*/shared-test/**/*.ts",
  ":(glob)docs/dalbo/features/**/*.feature",
  ":(glob)packages/*/tests/features/**/*.feature",
];

const gitWordsSchema = z.array(defaultBranded("GitWordForKept", z.string()).schema());
type Words = Readonly<z.input<typeof gitWordsSchema>>;
/** What git gives, asked to be told of `lines` where it reads some. */
const git = (words: Words, lines: Words = []) =>
  execFileSync("git", gitWordsSchema.parse(words), {
    cwd: ROOT,
    input: gitWordsSchema.parse(lines).join("\n"),
    maxBuffer: Number.POSITIVE_INFINITY,
  });
const filesFrom = (words: Words) =>
  git([...words, "-z", "--", ...WHERE])
    .toString()
    .split("\0")
    .flatMap((path) => (path === "" ? [] : [testFileSchema.parse(path)]));

const [from = ""] = git(["merge-base", process.argv[2] ?? "main", "HEAD"])
  .toString()
  .split("\n");
const changed = [
  ...filesFrom(["diff", "--name-only", "--no-renames", from]),
  ...filesFrom(["ls-files", "--others", "--exclude-standard"]),
];

/** Every file's text where the branch left, by one `git cat-file`: null for one that wasn't there. */
const textsBefore = () => {
  const all = git(
    ["cat-file", "--batch"],
    changed.map((file) => `${from}:${file}`),
  );
  const texts = new Map<ChangedTests["file"], ChangedTests["was"]>();
  changed.reduce((at, file) => {
    const end = all.indexOf("\n", at);
    const [, kind, size] = all.subarray(at, end).toString().split(" ");
    const after = kind === "blob" ? end + 1 + Number(size) : end;
    const text = all.subarray(end + 1, after).toString();
    texts.set(file, kind === "blob" ? testFileTextSchema.parse(text) : null);
    return after + 1;
  }, 0);
  return texts;
};
const textNow = (file: ChangedTests["file"]) => {
  const at = join(ROOT, file);
  return existsSync(at) ? testFileTextSchema.parse(readFileSync(at, "utf8")) : null;
};

const before = textsBefore();
const { lines, exit } = changedTestsKept(
  changed.map((file) => ({ file, was: before.get(file) ?? null, now: textNow(file) })),
  (text) => parseGherkin(text, false),
);
for (const line of lines) process.stdout.write(`${line}\n`);
process.exitCode = exit;
