import type { CheckResult } from "../../src/schemas/result.ts";
import { checkResultSchema } from "../../src/schemas/result.ts";

/** A result file's text, as runCheck writes it. */
export const resultFile = (fields: Partial<Record<keyof CheckResult, unknown>> = {}): string =>
  JSON.stringify(
    checkResultSchema.parse({
      check: "lint",
      package: "@x/p",
      status: "pass",
      durationMs: 120,
      counts: { errors: 0 },
      exceptionsApplied: [],
      reports: [],
      ...fields,
    }),
  );
