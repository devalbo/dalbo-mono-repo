#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  guaranteeFaults,
  guaranteesNotTried,
  guaranteesTried,
  type ParseGherkin,
  notOnceQuick,
  RETIRED,
  TAG_GROUPS,
  tagFaults,
  taggedInFeature,
  type TaggedInFile,
  taggedInTypeScript,
  tagsReport,
  type TestFile,
  testFileSchema,
  testFileTextSchema,
  testTagsCounts,
} from "dalbo-vitest-preset";
import { STORE_GUARANTEES } from "dalbo-store-interface/shared-test";
import { shownWords, withoutJson } from "dalbo-brands";
import { toolIn, writeReport } from "dalbo-brands/print-report";
import { parseGherkin } from "quickpickle";
import { CATALOG } from "#src/catalog/catalog.ts";

/**
 * test-tags, `node packages/dalbo/tests/tags/testTags.ts` (slice-031f): every tag on a test here, in a feature or in
 * TypeScript, held to the one list. It's dalbo's, having the catalog and quickpickle, and not in `bin/`, which is shipped
 * and never has the preset. What it judges by is the preset's, `src/tags/`; this asks git which files, reads, and prints; with `--json`,
 * the same as every checker's result (slice-023h).
 */

const { json, rest } = withoutJson(process.argv.slice(2));
/** This repo, or the one given: its own test reads a small one. */
const ROOT = resolve(rest[0] ?? join(import.meta.dirname, "..", "..", "..", ".."));
/** What git matches: `**` any folders, `*` within one. A feature's `texts/` are no feature. */
const WHERE = [
  ":(glob)packages/*/tests/**/*.ts",
  ":(glob)packages/*/shared-test/**/*.ts",
  ":(glob)docs/dalbo/features/**/*.feature",
  ":(glob)packages/*/tests/features/**/*.feature",
];

/** The files git has or would add, but those gone from the disk. */
const listed = (): readonly TestFile[] => {
  const args = ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", ...WHERE];
  const { status, stdout, stderr } = spawnSync("git", args, {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: Number.POSITIVE_INFINITY,
  });
  if (status !== 0) throw new Error(`git can't list the tests' files: ${stderr}`);
  return stdout
    .split("\0")
    .filter((path) => path !== "" && existsSync(join(ROOT, path)))
    .map((path) => testFileSchema.parse(path));
};

/** Its second word is whether the text is Markdown. */
const parse: ParseGherkin = (text) => parseGherkin(text, false);
const read = (file: TestFile): TaggedInFile => {
  const text = testFileTextSchema.parse(readFileSync(join(ROOT, file), "utf8"));
  return file.endsWith(".feature")
    ? taggedInFeature(file, text, parse)
    : taggedInTypeScript(file, text);
};

/** The catalog's, as they're tagged: `sliks tx` is `sliks-tx`. */
const CATALOGUED = CATALOG.commands.map(({ group, word }) =>
  TAG_GROUPS.command.parse(group === undefined ? word : `${group}-${word}`),
);
/** And the two that are run and aren't dalbo's. */
const COMMANDS = new Set([
  ...CATALOGUED,
  ...["commit-msg", "secrets-scan"].map((command) => TAG_GROUPS.command.parse(command)),
]);

const files = new Map(listed().map((file) => [file, read(file)]));
/** Each owner's guarantees: the stores' alone, so far (slice-062d). */
const GUARANTEES = [STORE_GUARANTEES];
const faults = [...tagFaults(files, COMMANDS, RETIRED), ...guaranteeFaults(files, GUARANTEES)];
const { lines, exit, read: given } = tagsReport(files, faults);
// Each command has one scenario `pnpm quick` runs (slice-031g): said here, as one with none has no file or line for a fault.
const notOnce = notOnceQuick(files, new Set(CATALOGUED));
const notOnceLines = notOnce.map(({ command, at }) => {
  const where = at.map(({ file, line }) => `${file}:${line}`).join(", ");
  const found = at.length === 0 ? "none that runs" : `${at.length}: ${where}`;
  return `  command:${command} has to have one scenario tagged test-phase:quick+, and has ${found}`;
});
// A guarantee is in a list, and a scenario tries it, or nobody can lean on it.
const notTried = guaranteesNotTried(GUARANTEES, guaranteesTried(files));
const notTriedLines = notTried.map(
  (name) => `  guarantee:${name} has to have a scenario that tries it, and has none that runs`,
);
const PACKAGE = new URL("../../", import.meta.url);
writeReport(
  json,
  {
    exit: notOnce.length + notTried.length === 0 ? exit : 1,
    lines: [...lines, ...notOnceLines, ...notTriedLines].map((line) => shownWords(line)),
    counts: testTagsCounts(faults, given, { notOnce, notTried }),
  },
  {
    checker: "test-tags",
    measuredBy: [toolIn(PACKAGE, "quickpickle"), toolIn(PACKAGE, "vite")],
    root: ROOT,
  },
);
