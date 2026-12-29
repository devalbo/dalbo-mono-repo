import type { ApprovedAt, NotApproved, RowRead, UnapprovedIn } from "./listsHeld.contract.ts";
import { approvedAtIn } from "./approvedAtIn.ts";

/** The rows that nobody who may has approved, on the row or over the whole list, whether they went up or not (slice-066). */

type MayApprove = Parameters<UnapprovedIn>[0]["mayApprove"];
/** A row's own approval as it was given, with who and when; or why it isn't one. */
export type OwnApproval =
  | {
      readonly is: "by";
      readonly by: ApprovedAt;
      readonly given: NonNullable<RowRead["approvedBy"]>;
    }
  | { readonly is: "not"; readonly why: Exclude<NotApproved, "approved-before"> };

const mayGive = (by: Pick<ApprovedAt, "approver">, mayApprove: MayApprove): boolean =>
  mayApprove?.approvers.includes(by.approver) === true;

export const ownApproval = (
  approvedBy: RowRead["approvedBy"],
  mayApprove: MayApprove,
): OwnApproval => {
  if (approvedBy === null) return { is: "not", why: "no-approval" };
  const by = typeof approvedBy === "string" ? approvedAtIn(approvedBy) : approvedBy;
  if (by === null) return { is: "not", why: "no-time" };
  return mayGive(by, mayApprove)
    ? { is: "by", by, given: approvedBy }
    : { is: "not", why: "not-an-approver" };
};

export const unapprovedIn: UnapprovedIn = ({ list, mayApprove, now, overAll }) => {
  if (overAll.some((by) => mayGive(by, mayApprove))) return [];
  return now.flatMap((row) => {
    const own = ownApproval(row.approvedBy, mayApprove);
    return own.is === "by" ? [] : [{ list, row, why: own.why }];
  });
};
