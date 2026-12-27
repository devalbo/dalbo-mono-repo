import { type CheckResult, checkResultSchema, countsInOrder } from "dalbo-brands";
import type { z } from "zod";

/** Results as a test has them: what it says, over one of lint-dailies' that found nothing (slice-023h). */

export const FIRST = "1".repeat(40);
export const SECOND = "2".repeat(40);

type Said = Readonly<z.input<typeof checkResultSchema>>;
export interface Over extends Partial<
  Pick<Said, "checker" | "commit" | "countedAt" | "passed" | "readFrom">
> {
  readonly counts?: readonly Readonly<Said["counts"][number]>[];
  readonly measuredBy?: readonly Said["measuredBy"][number][];
}
export const resultWith = (over: Over = {}): CheckResult =>
  checkResultSchema.parse({
    format: 1,
    checker: "lint-dailies",
    countedAt: "2026-12-24T00:00:00Z",
    commit: FIRST,
    readFrom: { kind: "commit" },
    measuredBy: [],
    passed: true,
    ...over,
    counts: countsInOrder(over.counts ?? []),
  });

export type CountSaid = Readonly<Said["counts"][number]>;
export const count = (
  of: CountSaid["of"],
  where: CountSaid["in"],
  many: CountSaid["many"],
  needsApproval: CountSaid["needsApproval"] = true,
): CountSaid => ({ of, in: where, many, needsApproval });
