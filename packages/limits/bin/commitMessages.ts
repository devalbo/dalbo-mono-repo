import { spawnSync } from "node:child_process";
import { shownWords, withoutJson } from "dalbo-brands";
import { commitMessagesRun } from "../src/commitMessages/command.ts";
import type { GitAt } from "../src/commitMessages/command.ts";
import { gitPrintedSchema } from "../src/commitMessages/onBranch.ts";
import { printReport } from "dalbo-brands/print-report";

/** commit-messages, `node packages/limits/bin/commitMessages.ts [<root>] [--json]` (src/commitMessages/). */

const gitAt: GitAt = (root) => (words) => {
  const { status, stdout, stderr, error } = spawnSync("git", words, {
    cwd: root,
    encoding: "utf8",
    maxBuffer: Number.POSITIVE_INFINITY,
  });
  if (error !== undefined) return { kind: "failed", why: shownWords(error.message) };
  if (status === 0) return { kind: "printed", text: gitPrintedSchema.parse(stdout) };
  return status === 1
    ? { kind: "none" }
    : { kind: "failed", why: shownWords(stderr.trim() || `git ${words.join(" ")} failed`) };
};

const run = commitMessagesRun(withoutJson(process.argv.slice(2)).rest, gitAt);
if (run.kind === "unable") {
  process.stderr.write(`${run.why}\n`);
  process.exitCode = 2;
} else {
  await printReport({ checker: "commit-messages", measuredBy: [] }, () => run.report);
}
