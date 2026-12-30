import { printReport, toolIn } from "dalbo-brands/print-report";
import { subjectUsesRun } from "#src/partRules/subjects/command.ts";
import { HOLDS } from "#src/partRules/subjects/holds.ts";
import { nodePortsAt } from "./nodePorts.ts";
import { lintBy } from "./oxlintBy.ts";
import { readAt } from "./versions.ts";

/** subject-uses, `pnpm subject-uses [<root>] [--json]`, or `--of <part>` (src/partRules/subjects/). */

await printReport(
  {
    checker: "subject-uses",
    measuredBy: [toolIn(new URL("../../../", import.meta.url), "oxlint")],
    readAt,
  },
  (argv) =>
    subjectUsesRun(argv, { portsAt: nodePortsAt, lintAt: lintBy("partRules"), holds: HOLDS }),
);
