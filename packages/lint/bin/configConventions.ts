/** From bfg-mono-repo's tooling/scripts/bin/configConventions.ts at 7ce6e0de0. */
import { printReport, toolIn } from "dalbo-brands/print-report";
import { configConventionsRun } from "#src/convention/conventionCommand.ts";
import { conventionPortsAt } from "./moonPorts.ts";
import { readAt } from "./versions.ts";

/** config-by-convention, `node packages/lint/bin/configConventions.ts [--json]` (src/convention/conventionCommand.ts). */

await printReport(
  {
    checker: "config-by-convention",
    measuredBy: [toolIn(new URL("../../../", import.meta.url), "@moonrepo/cli")],
    readAt,
  },
  (argv) => configConventionsRun(argv, conventionPortsAt),
);
