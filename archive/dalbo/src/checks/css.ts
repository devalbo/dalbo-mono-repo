import { join } from "node:path";
import { stylelintReportSchema } from "../schemas/toolReports.ts";
import { parseReport } from "../utils/parseReport.ts";
import { runToolSilently } from "./tools.ts";
import type { Check } from "./types.ts";

const REPORT = ".check/stylelint.json";

/**
 * stylelint over the package's CSS and `.astro` <style> blocks (decision 0004). Its
 * `--output-file` won't create the folder, so the check writes an empty report first; that report
 * also stands when stylelint dies before writing one, and then its own output is shown instead.
 * The root config is passed explicitly, as lint does: under `NODE_ENV=test` stylelint stops looking
 * for config at the working folder, so a package would otherwise run with none.
 */
export const css: Check = {
  name: "css",
  takesFileExceptions: false,
  run: async (ctx, pkg) => {
    const reportPath = join(pkg.dir, REPORT);
    await ctx.files.writeText(reportPath, "[]");
    const output = await runToolSilently(ctx, pkg, "stylelint", [
      "src/**/*.{css,astro}",
      "--config",
      join(pkg.root, ".stylelintrc.json"),
      "--allow-empty-input",
      "--formatter",
      "json",
      "--output-file",
      REPORT,
    ]);
    const files = parseReport(
      stylelintReportSchema,
      await ctx.files.readText(reportPath),
      "stylelint's report",
    );
    const warnings = files.flatMap((file) =>
      file.warnings.map((warning) => ({ ...warning, source: file.source ?? "?" })),
    );
    for (const w of warnings) {
      ctx.print(`${w.source}:${w.line ?? "?"}:${w.column ?? "?"} ${w.text ?? w.severity}`);
    }
    if (output.code !== 0 && warnings.length === 0) {
      ctx.print(`${output.stdout}${output.stderr}`.trim());
    }
    const errors = warnings.filter((w) => w.severity === "error").length;
    return {
      status: output.code === 0 ? "pass" : "fail",
      counts: { errors, warnings: warnings.length - errors },
      reports: [REPORT],
    };
  },
};
