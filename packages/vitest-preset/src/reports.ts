import type { Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * The kinds of test a package has, each from a folder of its own and each with its own report, so
 * the dailies count them by kind from the reports (bfg-mono-repo's reports.ts, cut to dalbo's kinds).
 */
export const testKindSchema = z.enum([
  "unit",
  "integration",
  "property",
  "seams",
  "scenarios",
  // The scenarios on every store each could differ on, so an ordinary check never writes over it (slice-031d).
  "scenarios-whole",
  // `pnpm quick`'s, one a command (slice-031g).
  "scenarios-quick",
  "stress",
]);
export type TestKind = Inferred<typeof testKindSchema>;

/** A kind's JSON report, from the package's folder. */
export const testReportOf = (kind: TestKind) => `.check/numbers/${kind}-tests.json` as const;

/** The coverage of a package's unit run, from the package's folder. */
export const COVERAGE_FOLDER = ".check/coverage";
