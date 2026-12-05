import { z } from "zod";

/**
 * The fields dalbo reads from other tools' own reports. Each schema names only what's used, so a
 * tool adding fields changes nothing, and a tool dropping one fails loudly here.
 */

const coverageMetricSchema = z.object({ pct: z.number() });

/** Vitest's `coverage-summary.json` (the json-summary reporter). */
export const coverageSummarySchema = z.object({
  total: z.object({
    lines: coverageMetricSchema,
    statements: coverageMetricSchema,
    functions: coverageMetricSchema,
    branches: coverageMetricSchema,
  }),
});
export type CoverageSummary = z.infer<typeof coverageSummarySchema>;

/** oxlint's `--format json` output. */
export const oxlintReportSchema = z.object({
  diagnostics: z.array(
    z.object({
      severity: z.string(),
      filename: z.string().optional(),
      code: z.string().optional(),
      message: z.string().optional(),
      /** Where it is: the first label's span. */
      labels: z
        .array(
          z.object({
            span: z.object({ line: z.number(), column: z.number() }).optional(),
          }),
        )
        .optional(),
    }),
  ),
});
export type OxlintReport = z.infer<typeof oxlintReportSchema>;

/** stylelint's `--formatter json` output: one entry per file. */
export const stylelintReportSchema = z.array(
  z.object({
    source: z.string().optional(),
    warnings: z.array(
      z.object({
        severity: z.string(),
        line: z.number().optional(),
        column: z.number().optional(),
        text: z.string().optional(),
      }),
    ),
  }),
);
export type StylelintReport = z.infer<typeof stylelintReportSchema>;

/** The totals of Playwright's JSON report (its `json` reporter). */
export const playwrightReportSchema = z.object({
  stats: z.object({
    expected: z.number(),
    unexpected: z.number(),
    flaky: z.number(),
    skipped: z.number(),
  }),
});

const moonDurationSchema = z.object({ secs: z.number(), nanos: z.number() });

/** One action in moon's `.moon/cache/runReport.json`; only task runs carry a target. */
export const moonActionSchema = z.object({
  node: z.object({
    action: z.string(),
    params: z.object({ target: z.string().optional() }).optional(),
  }),
  status: z.string(),
  duration: moonDurationSchema.nullable().optional(),
  startedAt: z.string().nullable().optional(),
  finishedAt: z.string().nullable().optional(),
});
export type MoonAction = z.infer<typeof moonActionSchema>;

export const moonRunReportSchema = z.object({ actions: z.array(moonActionSchema) });
export type MoonRunReport = z.infer<typeof moonRunReportSchema>;

/** `moon query projects`: where each project lives. */
export const moonProjectsSchema = z.object({
  projects: z.array(z.object({ id: z.string().min(1), root: z.string().min(1) })),
});
export type MoonProjects = z.infer<typeof moonProjectsSchema>;
