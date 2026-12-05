import { join } from "node:path";
import { coverageSummarySchema } from "../schemas/toolReports.ts";
import { parseReport } from "../utils/parseReport.ts";
import { runTool } from "./tools.ts";
import type { Check, CheckOutcome } from "./types.ts";

const REPORTS_DIR = ".check/coverage";
const SUMMARY = `${REPORTS_DIR}/coverage-summary.json`;

/**
 * The package's unit tests, once, with coverage of `src/` held to its minimum (100 unless its
 * policy says otherwise). A file-scoped exception leaves that file out of the measurement.
 */
export const coverage: Check = {
  name: "coverage",
  takesFileExceptions: true,
  run: async (ctx, pkg): Promise<CheckOutcome> => {
    const excluded = pkg.fileExceptions.flatMap((exception) =>
      exception.files.map((file) => `--coverage.exclude=${file}`),
    );
    const output = await runTool(ctx, pkg, "vitest", [
      "run",
      "--coverage.enabled",
      "--coverage.provider=v8",
      "--coverage.include=src/**/*.{ts,tsx}",
      "--coverage.reporter=json-summary",
      "--coverage.reporter=text",
      `--coverage.reportsDirectory=${REPORTS_DIR}`,
      ...excluded,
    ]);
    const summaryPath = join(pkg.dir, SUMMARY);
    if (!(await ctx.files.exists(summaryPath))) {
      return { status: "fail", counts: { testsPassed: 0 }, reports: [] };
    }
    const { total } = parseReport(
      coverageSummarySchema,
      await ctx.files.readText(summaryPath),
      "Vitest's coverage summary",
    );
    const counts = {
      lines: total.lines.pct,
      branches: total.branches.pct,
      functions: total.functions.pct,
      statements: total.statements.pct,
    };
    const minimum = pkg.manifest.check.coverageMinimum;
    const belowMinimum = Object.values(counts).some((pct) => pct < minimum);
    return {
      status: output.code === 0 && !belowMinimum ? "pass" : "fail",
      counts: { ...counts, minimum },
      reports: [SUMMARY],
    };
  },
};
