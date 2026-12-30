import { printReport, toolIn } from "dalbo-brands/print-report";
import { type PartPorts, partRulesRun } from "#src/partRules/command.ts";
import { PART_TABLE } from "#src/partRules/parts.contract.ts";
import { STORE_NAMED_TABLE } from "#src/partRules/storeNamed.contract.ts";
import { nodePortsAt } from "./nodePorts.ts";
import { lintBy } from "./oxlintBy.ts";
import { readAt } from "./versions.ts";

/** part-rules, `node packages/limits/bin/partRules.ts [<root>] [--json]` (src/partRules/). */

const ports: PartPorts = {
  portsAt: nodePortsAt,
  lintAt: lintBy("partRules"),
};

await printReport(
  {
    checker: "part-rules",
    measuredBy: [toolIn(new URL("../../../", import.meta.url), "oxlint")],
    readAt,
  },
  (argv) => partRulesRun(argv, ports, { parts: PART_TABLE, stores: STORE_NAMED_TABLE }),
);
