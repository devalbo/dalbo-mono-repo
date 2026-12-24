/** From bfg-mono-repo's tooling/scripts/bin/docLinks.ts at 7ce6e0de0. */
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { nodePortsAt } from "dalbo-limits/node-ports";
import { docLinksRun, linksPrintedSchema } from "../src/repo/docLinks.ts";
import type { LinksPorts } from "../src/repo/docLinks.ts";

/** doc-links, `node packages/lint/bin/docLinks.ts [<root>]` (src/repo/docLinks.ts). */

const LINKINATOR = join(import.meta.dirname, "..", "node_modules", ".bin", "linkinator");

/** Whatever it ends with: what it printed is judged, and nothing printed is said as that. */
const linksAt: LinksPorts["linksAt"] = (root, words) => {
  const { stdout, error } = spawnSync(LINKINATOR, words, {
    cwd: root,
    encoding: "utf8",
    maxBuffer: Number.POSITIVE_INFINITY,
  });
  return linksPrintedSchema.parse(error === undefined ? stdout : "");
};

const report = docLinksRun(process.argv.slice(2), { portsAt: nodePortsAt, linksAt });
for (const line of report.lines) process.stdout.write(`${line}\n`);
process.exitCode = report.passed ? 0 : 1;
