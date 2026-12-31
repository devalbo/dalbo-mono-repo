#!/usr/bin/env node
import { readFileSync } from "node:fs";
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
  testFileTextSchema,
  testTagsCounts,
} from "dalbo-vitest-preset";
import { type JudgedReport, shownWords, withoutJson } from "dalbo-brands";
import { toolIn, writeReport } from "dalbo-brands/print-report";
import { parseGherkin } from "quickpickle";
import { CATALOG } from "#src/catalog/catalog.ts";
import { GUARANTEES } from "./guarantees.ts";
import { listed, readAt } from "./listed.ts";

/**
 * test-tags, `node packages/dalbo/tests/tags/testTags.ts` (slice-031f): every tag on a test here, in a feature or in
 * TypeScript, held to the one list. It's dalbo's, having the catalog and quickpickle, and not in `bin/`, which is shipped
 * and never has the preset. What it judges by is the preset's, `src/tags/`; `listed.ts` asks which files there are, and this reads and prints; with `--json`,
 * the same as every checker's result (slice-023h).
 */

const { json, rest } = withoutJson(process.argv.slice(2));
/** This repo, or the one given: its own test reads a small one. */
const ROOT = resolve(rest[0] ?? join(import.meta.dirname, "..", "..", "..", ".."));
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

/** Every tag of these files, judged. */
const judged = (testFiles: readonly TestFile[]): JudgedReport => {
  const files = new Map(testFiles.map((file) => [file, read(file)]));
  const faults = [...tagFaults(files, COMMANDS, RETIRED), ...guaranteeFaults(files, GUARANTEES)];
  const { lines, exit, read: given } = tagsReport(files, faults, RETIRED);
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
  return {
    exit: notOnce.length + notTried.length === 0 ? exit : 1,
    lines: [...lines, ...notOnceLines, ...notTriedLines].map((line) => shownWords(line)),
    counts: testTagsCounts(faults, given, { notOnce, notTried }),
  };
};

const found = await listed(ROOT);
const PACKAGE = new URL("../../", import.meta.url);
await writeReport(
  json,
  found.files === null ? { exit: 2, lines: [found.why], counts: [] } : judged(found.files),
  {
    checker: "test-tags",
    measuredBy: [toolIn(PACKAGE, "quickpickle"), toolIn(PACKAGE, "vite")],
    readAt,
    root: ROOT,
  },
);
