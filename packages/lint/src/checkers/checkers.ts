import { checkerNameSchema, defaultBranded, type Inferred } from "dalbo-brands";
import { repoPathSchema } from "dalbo-limits";
import { z } from "zod";

/**
 * Every checker of ours, by its command (slice-023h, Designs 6 and 14): each takes `--json`, and prints what it found in the one shape. A
 * check that runs a program of ours and isn't here fails `checkers.test.ts`, which names those that count nothing, each with why. So a
 * checker can't come in with a shape of its own unseen.
 */

/** A check's name, as moon has it. */
const checkTaskSchema = defaultBranded("CheckTask", z.string().min(1)).schema();

const checkerSchema = z.strictObject({
  checker: checkerNameSchema,
  program: repoPathSchema,
  /** What it's given each time, before `--json`. */
  args: z.array(defaultBranded("CheckerWord", z.string().min(1)).schema()).default([]),
  /**
   * How it's told where to look: by its last word; by the folder it's run in; or by its last word, after a folder of its own that it keeps
   * its records in.
   */
  root: z.enum(["word", "cwd", "word-after-its-folder"]).default("word"),
  /** The check that runs it; null for the dailies' and the landing's. */
  task: checkTaskSchema.nullable(),
});
export type Checker = Inferred<typeof checkerSchema>;

export const CHECKERS: readonly Checker[] = z.array(checkerSchema).parse([
  { checker: "folder-sizes", program: "packages/limits/bin/folderSizes.ts", task: "sizes" },
  { checker: "limits-approved", program: "packages/limits/bin/limitsApproved.ts", task: "limits" },
  {
    checker: "package-rules",
    program: "packages/limits/bin/packageRules.ts",
    task: "package-rules",
  },
  { checker: "part-rules", program: "packages/limits/bin/partRules.ts", task: "part-rules" },
  { checker: "subject-uses", program: "packages/limits/bin/subjectUses.ts", task: "subject-uses" },
  { checker: "naked-types", program: "packages/limits/bin/nakedTypes.ts", task: "naked-types" },
  { checker: "starts-git", program: "packages/limits/bin/startsGit.ts", task: "starts-git" },
  {
    checker: "switched-off-checks",
    program: "packages/limits/bin/switchedOff.ts",
    task: "switched-off-checks",
  },
  {
    checker: "commit-messages",
    program: "packages/limits/bin/commitMessages.ts",
    task: "commit-messages",
  },
  {
    checker: "coverage-exclusions-approved",
    program: "packages/vitest-preset/bin/coverageExclusions.ts",
    task: "exclusions",
  },
  { checker: "code-smells", program: "packages/lint/bin/codeSmells.ts", task: "code-smells" },
  { checker: "lint-counts", program: "packages/lint/bin/lintRatchet.ts", task: "lint-counts" },
  { checker: "lists-held", program: "packages/lint/bin/listsHeld.ts", task: "lists-held" },
  {
    checker: "closed-sets-spelled-once",
    program: "packages/lint/bin/closedSetsOnce.ts",
    task: "closed-sets-spelled-once",
  },
  { checker: "doc-links", program: "packages/lint/bin/docLinks.ts", task: "doc-links" },
  {
    checker: "one-way-to-home",
    program: "packages/lint/bin/homeFolder.ts",
    task: "one-way-to-home",
  },
  {
    checker: "vitest-configs-by-preset",
    program: "packages/lint/bin/vitestConfigs.ts",
    task: "vitest-configs-by-preset",
  },
  {
    checker: "config-by-convention",
    program: "packages/lint/bin/configConventions.ts",
    task: "config-by-convention",
  },
  { checker: "brand-names", program: "packages/lint/bin/brandNames.ts", task: "brand-names" },
  { checker: "test-tags", program: "packages/dalbo/tests/tags/testTags.ts", task: "test-tags" },
  {
    checker: "secrets-scan",
    program: "packages/dalbo/bin/scrubCheck.ts",
    args: ["--repo", "--allowed", "secrets-scan-allowed.approved.json"],
    root: "cwd",
    task: "secrets-scan",
  },
  { checker: "lint-dailies", program: "packages/lint/bin/lintDailies.ts", task: null },
  { checker: "dead-code", program: "packages/vitest-preset/bin/deadCode.ts", task: null },
  {
    checker: "tests-kept",
    program: "packages/vitest-preset/bin/testsKept.ts",
    root: "word-after-its-folder",
    task: null,
  },
]);
