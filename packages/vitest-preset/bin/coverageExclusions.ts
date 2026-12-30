import { printReport } from "dalbo-brands/print-report";
import { exclusionsRun } from "#src/checks/exclusions.ts";
import { readAt } from "./versions.ts";

/** coverage-exclusions-approved, `node packages/vitest-preset/bin/coverageExclusions.ts [<root>] [--json]` (src/checks/exclusions.ts). */

await printReport(
  { checker: "coverage-exclusions-approved", measuredBy: [], readAt },
  exclusionsRun,
);
