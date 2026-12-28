/** From bfg-mono-repo's tooling/scripts/bin/configConventions.ts at 7ce6e0de0. */
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { shownWords } from "dalbo-brands";
import { nodePortsAt } from "dalbo-limits/node-ports";
import { printReport, toolIn } from "dalbo-brands/print-report";
import { LIST_FILE } from "#src/convention/conventionCheck.ts";
import { configConventionsRun } from "#src/convention/conventionCommand.ts";
import { moonRunner } from "#src/convention/moonRunner.ts";
import { moonPorts } from "./moonPorts.ts";

/** config-by-convention, `node packages/lint/bin/configConventions.ts [--json]` (src/convention/conventionCommand.ts). */

await printReport(
  {
    checker: "config-by-convention",
    measuredBy: [toolIn(new URL("../../../", import.meta.url), "@moonrepo/cli")],
  },
  (argv) =>
    configConventionsRun(argv, {
      portsAt: nodePortsAt,
      runners: [{ name: shownWords("moon"), runner: moonRunner(moonPorts) }],
      writeList: (root, text) => {
        writeFileSync(join(resolve(root), LIST_FILE), text);
      },
    }),
);
