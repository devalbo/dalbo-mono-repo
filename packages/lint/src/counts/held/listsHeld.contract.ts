import {
  counted,
  defaultBranded,
  type Inferred,
  nonEmptyFreeText,
  type ShownWords,
} from "dalbo-brands";
import { agentSchema, timestampSchema } from "dalbo-facts";
import { z } from "zod";

/**
 * slice-047d: no row of an approved list goes up without the words that approve it. By cl-albo1, 2026-12-28, the third version: an approval has parts, and who may give one is in the workspace's config. In
 * `packages/lint/src/counts/held/`; run by `packages/lint/bin/listsHeld.ts`.
 *
 * **Note: an approval at noon exactly, `T12:00:00.000Z`, from before this slice, is one whose time wasn't kept.** Its day is right and its hour is a stand-in (devalbo,
 * 2026-12-28: "make times mandatory, and use noon for old dates without times"). This note is built with the code, beside `approvalSchema`.
 */

/** One approval, in parts that can be asked for. **Its `at` is what tells it from every other,** so a plain "yes" is enough for `words`. */
export const approvalSchema = z.strictObject({
  /** Who said it: a name as dalbo has it, and never the clanker who wrote it down. */
  approver: agentSchema,
  /** When they said it, in UTC. One from before this, whose time wasn't kept, has noon of its day, `T12:00:00.000Z`. */
  at: timestampSchema,
  /** What they were asked, or were shown. */
  asked: nonEmptyFreeText("what they were asked, or were shown"),
  words: nonEmptyFreeText("what they said, as they said it"),
});
export type Approval = Inferred<typeof approvalSchema>;

/** The secrets scan's rows, whose form other repos have too: who and when in one text. */
export const approvedInWordsSchema = nonEmptyFreeText("who approved it, when, in their words");

/** How that text begins in a row that's new: `devalbo, 2026-12-29T04:36:55.685Z: "yes"`. The two are read from it, and asked as any approval's. */
export const approvedAtSchema = approvalSchema.pick({ approver: true, at: true });
export type ApprovedAt = Inferred<typeof approvedAtSchema>;
/** Null for one that doesn't begin so, as with a day alone: `no-time`. */
export type ApprovedAtIn = (words: Inferred<typeof approvedInWordsSchema>) => ApprovedAt | null;

const mostSchema = counted("how many a row lets by", z.number().int().positive());

/** What every row has, whatever it's for: `most` is left out where it lets by a thing, and no count. */
export const listRowSchema = z.looseObject({
  most: mostSchema.optional(),
  /** On the row itself, and never the list's. */
  approvedBy: approvalSchema.optional(),
});

/** The one form. A list may have more beside its rows, as `forLater` and `measured`; whoever approved the last change to that is beside it. */
export const approvedListSchema = z.looseObject({
  /** For whoever reads the file: in a list with approvals at a stand-in noon, why they are, and the day the times begin. */
  note: nonEmptyFreeText("what a reader of the list should know").optional(),
  /** Each approval of the list as a whole, oldest first; none for one that has only its rows', or no rows. A record: it gives nobody a right to approve. */
  approvedBy: z.array(approvalSchema),
  measuredApprovedBy: approvalSchema.optional(),
  rows: z.array(listRowSchema),
});
export type ApprovedList = Inferred<typeof approvedListSchema>;

/** The commit the lists are compared with. */
export const comparedWithSchema = defaultBranded(
  "ComparedWith",
  z.string().regex(/^[0-9a-f]{40}$/u),
).schema();

/** A list's file, at the root. */
export const listFileSchema = defaultBranded(
  "ListFile",
  z.string().regex(/^[a-z-]+\.approved\.json$/u),
).schema();
export type ListFile = Inferred<typeof listFileSchema>;

/**
 * A row as the reader of all the lists gives it. `name` is what it's for: two of one name are refused, `TWO_OF_A_NAME`. What's beside the rows is
 * given as rows too, each entry of `forLater` and `forGood` by its name, and `measured` as one, its text the name.
 */
export interface RowRead {
  readonly name: ShownWords;
  readonly says: Inferred<typeof mostSchema> | null;
  readonly approvedBy: Approval | Inferred<typeof approvedInWordsSchema> | null;
}

/** A row that's new, `was` null; higher than it was; or with a count then and none now. */
export interface Raised {
  readonly list: ListFile;
  readonly row: RowRead;
  readonly was: RowRead | null;
  /** A row of the same list that fell by as much, or went: where it may have moved from. It excuses nothing. */
  readonly perhapsFrom: ShownWords | null;
}

/** Why a raised row isn't let by. */
export const notApprovedSchema = z.enum([
  "no-approval",
  /** The secrets scan's: it doesn't begin with who and when, the time given. */
  "no-time",
  /** The list has had it already: another row's, or this one's from before. */
  "approved-before",
  /** Who's named isn't in `dalbo/approvers.json`, as it is on `main`. */
  "not-an-approver",
]);
export type NotApproved = Inferred<typeof notApprovedSchema>;

/**
 * Whether a list has ever had this approval, on any row or over the whole, up to `upTo`, the commit it's compared with, and never `main` as it is now: landed and not
 * pushed, `main` has it already. It's looked for by its `at`, in the secrets scan's too. Asked only of a raised row that has one.
 * **Merges are looked in too,** each beside each of its parents, and no side of the history is left out: `--diff-merges=separate --full-history`.
 */
export type EverApproved = (
  upTo: Inferred<typeof comparedWithSchema>,
  list: ListFile,
  by: ApprovedAt,
) => Promise<boolean>;

/** One that's let by, which has an approval always. */
export interface Approved extends Raised {
  readonly row: RowRead & { readonly approvedBy: NonNullable<RowRead["approvedBy"]> };
}

/** Every raised row is in one of the two. */
export interface Held {
  readonly approved: readonly Approved[];
  readonly not: readonly (Raised & { readonly why: NotApproved })[];
}
/**
 * `dalbo/approvers.json`: who may approve a raise, the workspace's to say. **Read as it is at the commit compared with, never as the branch has it.**
 * With no such file there, or nobody in it, every raise is `not-an-approver`. It's asked of the secrets scan's new rows too, by how each begins.
 */
export const approversSchema = z.strictObject({ approvers: z.array(agentSchema) });
export type Approvers = Inferred<typeof approversSchema>;

export interface ListCompared {
  readonly list: ListFile;
  readonly upTo: Inferred<typeof comparedWithSchema>;
  /** Null where that commit hasn't the list: nothing of it is raised then, and the run says so. Its rows are asked for an approval all the same, by `UnapprovedIn`. */
  readonly before: readonly RowRead[] | null;
  readonly now: readonly RowRead[];
  /** Null where that commit has no such file. */
  readonly mayApprove: Approvers | null;
}
export type HeldTo = (compared: ListCompared, everApproved: EverApproved) => Promise<Held>;

/** A row that lets something by, and that nobody who may has approved. */
export interface Unapproved {
  readonly list: ListFile;
  readonly row: RowRead;
  /** Its own approval's fault; `no-approval` where it has none. */
  readonly why: Exclude<NotApproved, "approved-before">;
}
/** A list as it is now, and each approval over the whole of it. */
export interface ListApproved extends Pick<ListCompared, "list" | "mayApprove" | "now"> {
  readonly overAll: readonly Approval[];
}
/**
 * slice-066, by devalbo's yes of 2026-12-29T20:24:32.585Z: **every row of every list is approved, the list new or not, and the row raised or not.** Either the list has an approval over the whole, or the row has
 * its own, by somebody `mayApprove` names. One of the two is enough. None where the list has no rows. Any that's given fails the run, by its list and its name. A raised row still needs one of its own.
 */
export type UnapprovedIn = (asked: ListApproved) => readonly Unapproved[];

/** Why it can't say: it fails then, and never passes. */
export const cantCompareSchema = z.enum([
  "NO_MAIN",
  "NO_COMMON_COMMIT",
  /** A shallow clone: an old approval would look new. */
  "HISTORY_CUT_SHORT",
  "LIST_UNREADABLE",
  /** One of the nine isn't there. */
  "LIST_GONE",
  /** An approved list at the root that isn't one of the nine: nobody would hold it. */
  "LIST_UNNAMED",
  "TWO_OF_A_NAME",
]);
export type CantCompare = Inferred<typeof cantCompareSchema>;
