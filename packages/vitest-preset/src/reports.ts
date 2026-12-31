import type { Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * The kinds of test a package has, each from a folder of its own and each with its own report, so
 * the dailies count them by kind from the reports (bfg-mono-repo's reports.ts, cut to dalbo's kinds).
 */
export const testReportSchema = z.enum([
  "unit",
  "integration",
  "property",
  "scenarios",
  // The scenarios on every store each could differ on, so an ordinary check never writes over it (slice-031d).
  "scenarios-whole",
  // `pnpm quick`'s, one a command (slice-031g).
  "scenarios-quick",
  "stress",
  // Dalbo installed in another repo, and used (slice-078).
  "e2e",
]);
export type TestReport = Inferred<typeof testReportSchema>;

/** A kind's JSON report, from the package's folder. */
export const testReportOf = (report: TestReport): `.check/numbers/${TestReport}-tests.json` =>
  `.check/numbers/${report}-tests.json`;

/** The coverage of a package's unit run, from the package's folder. */
export const COVERAGE_FOLDER = ".check/coverage";
