import { z } from "zod";
import { checkNameSchema, packageNameSchema } from "./names.ts";
import { checkExceptionSchema } from "./policy.ts";

/** `skipped`: a whole-check exception kept the check from running. It is never a pass. */
export const CHECK_STATUSES = ["pass", "fail", "skipped"] as const;
export const checkStatusSchema = z.enum(CHECK_STATUSES);
export type CheckStatus = z.infer<typeof checkStatusSchema>;

/**
 * What one check found in one package: `.check/<check>.json`. The runner caches it as the task's
 * output, so a cache hit replays the finding, not just the fact that the task was skipped.
 */
export const checkResultSchema = z.strictObject({
  check: checkNameSchema,
  package: packageNameSchema,
  status: checkStatusSchema,
  durationMs: z.number().int().nonnegative(),
  counts: z.record(z.string(), z.number()),
  exceptionsApplied: z.array(checkExceptionSchema),
  reports: z.array(z.string()),
});
export type CheckResult = z.infer<typeof checkResultSchema>;
