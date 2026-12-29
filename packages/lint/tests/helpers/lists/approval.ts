import { approvalSchema, type Approval } from "#src/counts/held/listsHeld.contract.ts";

/** Approvals, as the lists' `approvedBy` has them (slice-047d), told apart by when. */

const approvalAt = (hour: 9 | 12): Approval =>
  approvalSchema.parse({
    approver: "devalbo",
    at: `2026-12-24T${String(hour).padStart(2, "0")}:00:00.000Z`,
    asked: "whether a test may",
    words: "yes",
  });
export const APPROVAL = approvalAt(12);
export const BEFORE = approvalAt(9);
