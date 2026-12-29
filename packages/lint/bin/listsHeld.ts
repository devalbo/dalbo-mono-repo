import { printReport } from "dalbo-brands/print-report";
import { gitAt } from "dalbo-limits/git-at";
import { nodePortsAt } from "dalbo-limits/node-ports";
import { listsHeldRun } from "#src/counts/held/command.ts";

/** lists-held, `node packages/lint/bin/listsHeld.ts [<root>] [--json]` (src/counts/held/command.ts). */

await printReport({ checker: "lists-held", measuredBy: [] }, (argv) =>
  listsHeldRun(argv, { portsAt: nodePortsAt, gitAt }),
);
