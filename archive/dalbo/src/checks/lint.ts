import { join } from "node:path";
import { oxlintReportSchema } from "../schemas/toolReports.ts";
import { parseReport } from "../utils/parseReport.ts";
import { runToolSilently } from "./tools.ts";
import type { Context } from "../adapters/ports.ts";
import type { Check, PackageUnderCheck } from "./types.ts";

const REPORT = ".check/oxlint.json";
/** The smell pass's report: oxlint's own output, kept for `dalbo record` to make facts of. */
export const SMELL_REPORT = ".check/smells.json";
/** The repo's smell thresholds: stricter than lint's, and warnings, so a smell never fails. */
export const SMELL_CONFIG = ".oxlintrc.smells.json";
const NO_SMELLS = JSON.stringify({ diagnostics: [] });

/**
 * The smell pass: oxlint again, with the repo's smell config (complexity, function length, depth,
 * parameters and the like, each as a warning past its threshold). It's not type-aware, so it's
 * quick. Without a smell config there are no smells, and the report says so.
 */
const smellsIn = async (
  ctx: Context,
  pkg: PackageUnderCheck,
  ignores: readonly string[],
): Promise<number> => {
  const config = join(pkg.root, SMELL_CONFIG);
  const args = ["-c", config, "--format", "json", ...ignores, "."];
  const output = (await ctx.files.exists(config))
    ? await runToolSilently(ctx, pkg, "oxlint", args)
    : undefined;
  // With every file ignored, oxlint says "No files found to lint" in place of a report.
  const text =
    output === undefined || output.stdout.trim().startsWith("No files found")
      ? NO_SMELLS
      : output.stdout;
  await ctx.files.writeText(join(pkg.dir, SMELL_REPORT), text);
  return parseReport(oxlintReportSchema, text, "oxlint's smell report").diagnostics.length;
};

/**
 * oxlint, type-aware, with the root config. A file-scoped exception becomes an ignore pattern.
 * Then the smell pass, which counts smells but never fails the check.
 */
export const lint: Check = {
  name: "lint",
  takesFileExceptions: true,
  run: async (ctx, pkg) => {
    const ignores = pkg.fileExceptions.flatMap((exception) =>
      exception.files.flatMap((file) => ["--ignore-pattern", file]),
    );
    const output = await runToolSilently(ctx, pkg, "oxlint", [
      "--type-aware",
      "-c",
      join(pkg.root, ".oxlintrc.json"),
      "--format",
      "json",
      ...ignores,
      ".",
    ]);
    await ctx.files.writeText(join(pkg.dir, REPORT), output.stdout);
    const report = parseReport(oxlintReportSchema, output.stdout, "oxlint's report");
    for (const diagnostic of report.diagnostics) {
      ctx.print(
        `${diagnostic.filename ?? "?"}: ${diagnostic.code ?? "?"} ${diagnostic.message ?? ""}`.trim(),
      );
    }
    const errors = report.diagnostics.filter((d) => d.severity === "error").length;
    const warnings = report.diagnostics.length - errors;
    const smells = await smellsIn(ctx, pkg, ignores);
    return {
      status: output.code === 0 ? "pass" : "fail",
      counts: { errors, warnings, smells },
      reports: [REPORT, SMELL_REPORT],
    };
  },
};
