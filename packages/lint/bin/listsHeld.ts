import { printReport } from "dalbo-brands/print-report";
import { nodePortsAt } from "dalbo-limits/node-ports";
import { listsHeldRun } from "#src/counts/held/command.ts";
import { depths, readAt, versions } from "./versions.ts";

/** lists-held, `node packages/lint/bin/listsHeld.ts [<root>] [--json]` (src/counts/held/command.ts). */

await printReport({ checker: "lists-held", measuredBy: [], readAt }, (argv) =>
  listsHeldRun(argv, {
    portsAt: nodePortsAt,
    asks: { ...versions.history, ...versions.folder, ...depths },
  }),
);
