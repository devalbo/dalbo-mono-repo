import { withoutJson } from "dalbo-brands";
import { printReport } from "dalbo-brands/print-report";
import { commitMessagesRun } from "#src/commitMessages/command.ts";
import { gitAt } from "./gitAt.ts";

/** commit-messages, `node packages/limits/bin/commitMessages.ts [<root>] [--json]` (src/commitMessages/). */

const run = commitMessagesRun(withoutJson(process.argv.slice(2)).rest, gitAt);
if (run.kind === "unable") {
  process.stderr.write(`${run.why}\n`);
  process.exitCode = 2;
} else {
  await printReport({ checker: "commit-messages", measuredBy: [] }, () => run.report);
}
