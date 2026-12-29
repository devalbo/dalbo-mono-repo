/** From bfg-mono-repo's tooling/scripts/bin/docLinks.ts at 7ce6e0de0. */
import { nodePortsAt } from "dalbo-limits/node-ports";
import { printReport, toolIn } from "dalbo-brands/print-report";
import { docLinksRun } from "#src/repo/docLinks.ts";
import { linksAt } from "./linkinatorAt.ts";
import { readAt } from "./versions.ts";

/** doc-links, `node packages/lint/bin/docLinks.ts [<root>] [--json]` (src/repo/docLinks.ts). */

await printReport(
  {
    checker: "doc-links",
    measuredBy: [toolIn(new URL("../", import.meta.url), "linkinator")],
    readAt,
  },
  (argv) => docLinksRun(argv, { portsAt: nodePortsAt, linksAt }),
);
