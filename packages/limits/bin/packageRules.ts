import { packageRulesRun } from "#src/packageRules/command.ts";
import { PACKAGE_RULES } from "#src/packageRules/rules.ts";
import { nodePortsAt } from "./nodePorts.ts";
import { printReport } from "dalbo-brands/print-report";
import { readAt } from "./versions.ts";

/** package-rules, `node packages/limits/bin/packageRules.ts [<root>] [--json]` (src/packageRules/). */

await printReport({ checker: "package-rules", measuredBy: [], readAt }, (argv) =>
  packageRulesRun(argv, nodePortsAt, PACKAGE_RULES),
);
