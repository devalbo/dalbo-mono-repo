import { packageRulesRun } from "../src/packageRules/command.ts";
import { PACKAGE_RULES } from "../src/packageRules/rules.ts";
import { nodePortsAt } from "./nodePorts.ts";
import { printReport } from "./printReport.ts";

/** package-rules, `node packages/limits/bin/packageRules.ts [<root>] [--json]` (src/packageRules/). */

await printReport({ checker: "package-rules", measuredBy: [] }, (argv) =>
  packageRulesRun(argv, nodePortsAt, PACKAGE_RULES),
);
