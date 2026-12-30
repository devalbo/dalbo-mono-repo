import { withoutJson } from "dalbo-brands";
import { printReport } from "dalbo-brands/print-report";
import { commitMessagesRun } from "#src/commitMessages/command.ts";
import { readAt, versions } from "./versions.ts";

/** commit-messages, `node packages/limits/bin/commitMessages.ts [<root>] [--json]` (src/commitMessages/). */

const run = await commitMessagesRun(withoutJson(process.argv.slice(2)).rest, {
  ...versions.history,
  ...versions.folder,
});
if (run.kind === "unable") {
  process.stderr.write(`${run.why}\n`);
  process.exitCode = 2;
} else {
  await printReport({ checker: "commit-messages", measuredBy: [], readAt }, () => run.report);
}
