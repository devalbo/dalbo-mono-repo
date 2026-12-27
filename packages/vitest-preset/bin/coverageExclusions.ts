import { printReport } from "dalbo-brands/print-report";
import { exclusionsRun } from "#src/exclusions.ts";

/** coverage-exclusions-approved, `node packages/vitest-preset/bin/coverageExclusions.ts [<root>] [--json]` (src/exclusions.ts). */

await printReport({ checker: "coverage-exclusions-approved", measuredBy: [] }, exclusionsRun);
