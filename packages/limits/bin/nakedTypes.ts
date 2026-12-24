import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { nakedTypesRun } from "../src/nakedTypes/command.ts";
import type { LintAt } from "../src/nakedTypes/command.ts";
import { lintOutputSchema } from "../src/nakedTypes/naked.contract.ts";
import { nodePortsAt } from "./nodePorts.ts";

/** naked-types, `node packages/limits/bin/nakedTypes.ts [<root>]` (src/nakedTypes/). */

const PACKAGE = join(import.meta.dirname, "..");
const OXLINT = join(PACKAGE, "..", "..", "node_modules", ".bin", "oxlint");
const CONFIG = join(PACKAGE, "src", "nakedTypes", "oxlint.json");

/** Whatever it ends with: what it printed is judged, and nothing printed is said as that. */
const lintAt: LintAt = (root, files) => {
  const { stdout, error } = spawnSync(OXLINT, ["-c", CONFIG, "--format", "json", ...files], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: Number.POSITIVE_INFINITY,
  });
  // Nothing printed where it couldn't be started.
  return lintOutputSchema.parse(error === undefined ? stdout : "");
};

const report = nakedTypesRun(process.argv.slice(2), nodePortsAt, lintAt);
for (const line of report.lines) process.stdout.write(`${line}\n`);
process.exitCode = report.passed ? 0 : 1;
