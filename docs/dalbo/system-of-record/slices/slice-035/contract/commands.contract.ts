import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type Agent,
  type AgentName,
  type BacklogItem,
  type becauseFreeTextSchema,
  type FilePath,
  type FileText,
  type FindingFreeText,
  type HandOffRecipient,
  measureValueSchema,
  type mergeRiskSchema,
  type Part,
  type SliceId,
  type SlikFreeText,
  type stillOpenFreeTextSchema,
  type WorkflowName,
} from "dalbo-facts";
import type { EntryGiven, EntryLine } from "../../sliks/entries/entries.contract.ts";
import type { FindingRef, MessageRef } from "../../sliks/entries/entryNames.contract.ts";
import type { CommandResult } from "../result.ts";
import {
  type Heading,
  headingSchema,
  type PartOfWorkflow,
} from "../../workspace/workflows.contract.ts";

/**
 * Goes in `packages/dalbo/src/commands/acts/`.
 *
 * What each command of slices 035, 002c and 003b is asked, its options parsed. Their words are in `commands.md`.
 */

type Because = Inferred<typeof becauseFreeTextSchema>;

// ---- slice-035: entries

/** A message's text, its `## Entries` taken out, and the entries: or `ENTRY_WRONG`, naming the line. */
export type EntriesRead = (text: SlikFreeText) => CommandResult<{
  readonly text: SlikFreeText;
  readonly entries: readonly EntryGiven[];
}>;
/** `sliks tx --entry`, once a line: a head, or a line under the one before when it begins `- `. */
export type EntriesGiven = (lines: readonly EntryLine[]) => CommandResult<readonly EntryGiven[]>;

/** What `slice plan`, `slice handoff` and `slice review` may say besides, so one act is one message (cl-ops1/287#2). */
export interface SaidWith {
  readonly text: SlikFreeText | null;
  readonly entries: readonly EntryLine[];
  /** The hand-off a review reads is answered without being named here. */
  readonly re: readonly MessageRef[];
}

// ---- slice-002c: a slice's workflow

/**
 * What `slice start` is asked besides, one of `main`'s file, wherever it's run: written as a `sliceWorkflowSet`, with that
 * file's blob. Null for a purpose subslice alone, which goes by its parent's; for any other it's required.
 */
export interface StartedOn {
  readonly workflow: WorkflowName | null;
}
/** `slice set --workflow`: another, or the first an older slice has. `note` is required where it changes one. */
export interface WorkflowSetAsked {
  readonly slice: SliceId;
  readonly workflow: WorkflowName;
  readonly note: Because | null;
}

// ---- slice-002c: a text, and its approval

/**
 * A plan's sections that are a record of the work, so a change to one puts no approval out of date. Every other counts,
 * one nobody has thought of too (cl-rp1/289#1).
 */
export const RECORD_SECTIONS = [
  "Interview",
  "Timings",
  "Verification record",
  "What went differently from the plan, and why",
  "Closeout",
  "Retro",
  "Review",
  "The story so far",
] as const;
/** Whether a text's record of the work is left out: a `.md` of a part that `hasARecord`. A contract, a document and code count whole (cl-rp1/294#5). */
export type HasARecord = (part: PartOfWorkflow | null, file: FilePath) => boolean;
/** The text that was agreed, where it has a record: from its first `## ` on, without those sections, each tick emptied. A `## ` in a fence is no heading. */
export type AgreedText = (text: FileText) => FileText;
/** The agreed sections that differ, by heading, in the new text's order, then those gone. */
export type SectionsChanged = (before: FileText, after: FileText) => readonly Heading[];

/** How an approval stands to the file as it is now. */
export const approvalStandsSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("stands") }),
  /** `sections` is null when git hasn't the older text, or it's one that counts whole. */
  z.strictObject({
    is: z.literal("of-an-older-text"),
    sections: z.array(headingSchema).nullable(),
    /** For one that counts whole, so a typo costs a glance (cl-rp1/299); null when git hasn't the older text. */
    linesDiffer: measureValueSchema.nullable(),
  }),
  z.strictObject({ is: z.literal("file-gone") }),
]);
export type ApprovalStands = Inferred<typeof approvalStandsSchema>;

export interface PlanAsked {
  /** Its message's own words, entries beside the act's own, and what it answers. */
  readonly said: SaidWith;
  readonly slice: SliceId;
  /** A part that `is` a text. */
  readonly part: Part;
  /** Every file of the part, one that hasn't changed too: what isn't named isn't in it any more (cl-rp1/294#4). */
  readonly files: readonly FilePath[];
  /** Null: the slice's owner. */
  readonly to: readonly Agent[] | null;
  /** Null only where it goes to one: to several with none is `FOR_WHOM_REQUIRED`. */
  readonly forWhom: readonly HandOffRecipient[] | "everybody" | null;
  /** Who takes it on once all have signed; null for its sender. */
  readonly thenWhom: readonly HandOffRecipient[] | null;
  readonly stillOpen: Inferred<typeof stillOpenFreeTextSchema> | null;
}
/** Always `approved`: `signed-off` is `slice review`'s. */
export interface ApproveAsked {
  readonly re: readonly MessageRef[];
  readonly slice: SliceId;
  /** `design contract` approves both. */
  readonly parts: readonly Part[];
  readonly to: readonly Agent[] | null;
  readonly note: Because | null;
}

// ---- slice-003b: hand-offs, reviews and findings

export interface HandOffAsked {
  /** Its message's own words, entries beside the act's own, and what it answers. */
  readonly said: SaidWith;
  readonly slice: SliceId;
  /** A part that `is` work, and has `handed-off`. */
  readonly part: Part;
  readonly to: readonly Agent[] | null;
  /** Null only where it goes to one: to several with none is `FOR_WHOM_REQUIRED`. */
  readonly forWhom: readonly HandOffRecipient[] | "everybody" | null;
  /** Who takes it on once all have signed; null for its sender. */
  readonly thenWhom: readonly HandOffRecipient[] | null;
  readonly risk: Inferred<typeof mergeRiskSchema> | null;
  readonly stillOpen: Inferred<typeof stillOpenFreeTextSchema> | null;
  readonly behindBecause: Because | null;
  readonly uncheckedBecause: Because | null;
}
export interface TakeBackAsked {
  readonly slice: SliceId;
  /** Any part that's handed off, a text's too: every file of it. */
  readonly part: Part;
  readonly because: Because | null;
  readonly to: readonly Agent[] | null;
}
export interface ReviewAsked {
  /** Its message's own words, entries beside the act's own, and what it answers. */
  readonly said: SaidWith;
  readonly slice: SliceId;
  /** Any part: with nothing that blocks, the ones with a `signed-off` get it. */
  readonly part: Part;
  /** The findings, each a line as under `sent back`. */
  readonly findings: readonly EntryLine[];
  /** The hand-off reviewed, by its message; null, the one that stands. */
  readonly of: MessageRef | null;
  /** Signed off once these are fixed: `#1`, or another message's. */
  readonly once: readonly FindingRef[];
  readonly to: readonly Agent[] | null;
}
export interface FindingAsked {
  readonly words: FindingFreeText;
  /** Null: the slice of the branch checked out, or none. */
  readonly about: SliceId | null;
  readonly blocks: boolean;
  /** Null: nobody; it's listed. */
  readonly to: readonly Agent[] | null;
}
export interface FindingsAsked {
  readonly about: SliceId | null;
  readonly onItem: BacklogItem | null;
  /** `nobody`: those that are for nobody yet. */
  readonly forAgent: AgentName | "nobody" | null;
  readonly by: AgentName | null;
  /** Those settled too. */
  readonly all: boolean;
  /** Counted, a line a reason, settled ones in it: needs `about`. */
  readonly byReason: boolean;
}
