import { join } from "node:path";
import { playwrightReportSchema } from "../schemas/toolReports.ts";
import { parseReport } from "../utils/parseReport.ts";
import { runTool } from "./tools.ts";
import type { Check } from "./types.ts";

/** Where a package's Playwright config has its `json` reporter write (`outputFile`). */
export const E2E_REPORT = ".check/playwright.json";

/** What stands until Playwright writes its own report: nothing ran. */
const NOTHING_RAN = JSON.stringify({ stats: { expected: 0, unexpected: 0, flaky: 0, skipped: 0 } });

/**
 * Playwright, with the package's own config: it starts the server it tests (`webServer`) and
 * reports in a line per test to the terminal and as JSON to `.check/playwright.json`. The check
 * writes an empty report first, so one Playwright never got to write reads as nothing run.
 */
export const e2e: Check = {
  name: "e2e",
  takesFileExceptions: false,
  run: async (ctx, pkg) => {
    const reportPath = join(pkg.dir, E2E_REPORT);
    await ctx.files.writeText(reportPath, NOTHING_RAN);
    const output = await runTool(ctx, pkg, "playwright", ["test"]);
    const { stats } = parseReport(
      playwrightReportSchema,
      await ctx.files.readText(reportPath),
      "Playwright's report",
    );
    return {
      status: output.code === 0 ? "pass" : "fail",
      counts: {
        passed: stats.expected,
        failed: stats.unexpected,
        flaky: stats.flaky,
        skipped: stats.skipped,
      },
      reports: [E2E_REPORT],
    };
  },
};
