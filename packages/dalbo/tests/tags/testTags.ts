#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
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
import { shownWords, withoutJson } from "dalbo-brands";
import { toolIn, writeReport } from "dalbo-brands/print-report";
import { filePathSchema } from "dalbo-facts";
import { parseGherkin } from "quickpickle";
import { gitAsked } from "#src/adapters/git/git.ts";
import { nodeProcesses } from "#src/adapters/node/processes.ts";
import { CATALOG } from "#src/catalog/catalog.ts";

/**
 * test-tags, `node packages/dalbo/tests/tags/testTags.ts` (slice-031f): every tag on a test here, in a feature or in
 * TypeScript, held to the one list. It's dalbo's, having the catalog and quickpickle, and not in `bin/`, which is shipped
 * and never has the preset. What it judges by is the preset's, `src/tags/`; this asks which files there are, reads, and prints; with `--json`,
 * the same as every checker's result (slice-023h).
 */

const { json, rest } = withoutJson(process.argv.slice(2));
/** This repo, or the one given: its own test reads a small one. */
const ROOT = resolve(rest[0] ?? join(import.meta.dirname, "..", "..", "..", ".."));
/** Where tests are, by a path from the top. A feature's `texts/` are no feature. */
const WHERE =
  /^(?:packages\/[^/]+\/(?:tests|shared-test)\/.*\.ts|(?:docs\/dalbo|packages\/[^/]+\/tests)\/features\/.*\.feature)$/su;

/** The files the repo has or would add, but those gone from the disk. */
const listed = async (): Promise<readonly TestFile[]> => {
  const files = await gitAsked(nodeProcesses).workingFolder.files(filePathSchema.parse(ROOT));
  return files
    .filter((path) => WHERE.test(path) && existsSync(join(ROOT, path)))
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

const testFiles = await listed();
const files = new Map(testFiles.map((file) => [file, read(file)]));
const faults = tagFaults(files, COMMANDS, RETIRED);
const { lines, exit, read: given } = tagsReport(files, faults);
// Each command has one scenario `pnpm quick` runs (slice-031g): said here, as one with none has no file or line for a fault.
const notOnce = notOnceQuick(files, new Set(CATALOGUED));
const notOnceLines = notOnce.map(({ command, at }) => {
  const where = at.map(({ file, line }) => `${file}:${line}`).join(", ");
  const found = at.length === 0 ? "none that runs" : `${at.length}: ${where}`;
  return `  command:${command} has to have one scenario tagged test-phase:quick+, and has ${found}`;
});
const PACKAGE = new URL("../../", import.meta.url);
writeReport(
  json,
  {
    exit: notOnce.length === 0 ? exit : 1,
    lines: [...lines, ...notOnceLines].map((line) => shownWords(line)),
    counts: testTagsCounts(faults, given, notOnce),
  },
  {
    checker: "test-tags",
    measuredBy: [toolIn(PACKAGE, "quickpickle"), toolIn(PACKAGE, "vite")],
    root: ROOT,
  },
);
