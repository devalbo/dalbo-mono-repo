import { packageRulesRun } from "../src/packageRules/command.ts";
import { PACKAGE_RULES } from "../src/packageRules/rules.ts";
import { nodePortsAt } from "./nodePorts.ts";

/** package-rules, `node packages/limits/bin/packageRules.ts [<root>]` (src/packageRules/). */

const report = packageRulesRun(process.argv.slice(2), nodePortsAt, PACKAGE_RULES);
for (const line of report.lines) process.stdout.write(`${line}\n`);
process.exitCode = report.passed ? 0 : 1;
