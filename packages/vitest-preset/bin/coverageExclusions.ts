import { join } from "node:path";
import { approvalsIn, checkExclusions } from "../src/exclusions.ts";

/** `coverage-exclusions-approved` for the package in the working folder: moon runs it in each. */
const repoRoot = join(process.cwd(), "..", "..");
const report = checkExclusions(process.cwd(), approvalsIn(repoRoot));
for (const line of report.lines) {
  process.stdout.write(`${line}\n`);
}
process.exitCode = report.passed ? 0 : 1;
