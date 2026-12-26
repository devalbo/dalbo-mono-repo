/** From bfg-mono-repo's tooling/scripts/bin/docLinks.ts at 7ce6e0de0. */
import { nodePortsAt } from "dalbo-limits/node-ports";
import { docLinksRun } from "../src/repo/docLinks.ts";
import { linksAt } from "./linkinatorAt.ts";

/** doc-links, `node packages/lint/bin/docLinks.ts [<root>]` (src/repo/docLinks.ts). */

const report = docLinksRun(process.argv.slice(2), { portsAt: nodePortsAt, linksAt });
for (const line of report.lines) process.stdout.write(`${line}\n`);
process.exitCode = report.passed ? 0 : 1;
