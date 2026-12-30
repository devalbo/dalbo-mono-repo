import { type ApprovedAtIn, approvedAtSchema } from "./listsHeld.contract.ts";

/** How the secrets scan's approvals begin: who, and when, with whatever's after. */
const BEGINS = /^(?<approver>[^\s,]+), (?<at>\S+Z)(?=[\s:,]|$)/u;
/** Who and when, from how a sentence begins; null where the time isn't given, as with a day alone. */
export const approvedAtIn: ApprovedAtIn = (words) =>
  approvedAtSchema.safeParse({ ...BEGINS.exec(words)?.groups }).data ?? null;
