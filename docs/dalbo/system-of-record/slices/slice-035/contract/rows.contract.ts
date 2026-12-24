import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  agentNameSchema,
  becauseFreeTextSchema,
  blobSchema,
  branchNameSchema,
  cacheIgnoredSchema,
  commandFreeTextSchema,
  commitSchema,
  durationMsSchema,
  runIdSchema,
  sliceIdSchema,
  slikIdSchema,
  stillOpenFreeTextSchema,
} from "../kinds/brands.ts";
import {
  answerFreeTextSchema,
  askAnswerIsSchema,
  unwarrantedIsSchema,
  answerStateSchema,
  backlogItemSchema,
  cameAsSchema,
  cameBackSchema,
  checkIsSchema,
  findingFreeTextSchema,
  findingIdSchema,
  findingNumberSchema,
  handOffIdSchema,
  holdsSchema,
  loadTenthsSchema,
  reasonSchema,
  signOffActSchema,
  signOffIdSchema,
  triedFreeTextSchema,
  whyRanSchema,
} from "./actWords.contract.ts";
import { handOffRecipientWordSchema } from "./recipient.contract.ts";
import { mergeRiskSchema } from "../kinds/lists.ts";
import { exactlyOne, setWhen } from "../kinds/rules.ts";
import {
  holdsNoEnd,
  OF_AN_ENTRY,
  ON_ONE_THING,
  onAWholePart,
  ONE_LINE,
  onNoThing,
  onOneLine,
  onOneThing,
  SUBJECT,
} from "./subject.contract.ts";

/**
 * Goes in `packages/facts/src/acts/`.
 *
 * The rows of slices 035, 002c and 003b as code: what was handed off, checked, found, answered and signed off. One
 * record, whether a message's entry or a command wrote it. What each means, and the cases, are in `contract.md`.
 */

// ---- The rows

export const ACT_KINDS = {
  /** Ready for the next step. A part of several files is a row each, in one message. */
  workHandedOff: z
    .strictObject({
      ...OF_AN_ENTRY,
      ...SUBJECT,
      branchName: branchNameSchema.nullable(),
      targetCommit: commitSchema.nullable(),
      carriesSignOffId: signOffIdSchema.nullable(),
      behindBecause: becauseFreeTextSchema.nullable(),
      uncheckedBecause: becauseFreeTextSchema.nullable(),
      mergeRisk: mergeRiskSchema.nullable(),
      stillOpen: stillOpenFreeTextSchema.nullable(),
    })
    .refine(onOneThing, ON_ONE_THING)
    .refine(onOneLine, ONE_LINE),
  /**
   * Whom a hand-off is `for`, and who's `then` to take it on once they've all signed: a row each. `for everybody` is a row for each it was sent
   * to. None at all is one read in from before, and it's everybody's its message went to. Anybody else only hears of it.
   */
  handOffFor: z.strictObject({
    ...OF_AN_ENTRY,
    handOffId: handOffIdSchema,
    recipient: handOffRecipientWordSchema,
    comes: z.enum(["for", "then"]),
  }),
  /** No longer to be read: its head is moving. A part of several files is a row a file, as its hand-off is. */
  handOffTakenBack: z
    .strictObject({
      ...OF_AN_ENTRY,
      handOffId: handOffIdSchema,
      takenBackBecause: becauseFreeTextSchema.nullable(),
    })
    .refine(onOneLine, ONE_LINE),
  /** A command's run. `checked` counts; `tried`, work under way, counts for nothing. */
  checkMade: z
    .strictObject({
      ...OF_AN_ENTRY,
      sliceId: sliceIdSchema.nullable(),
      checkIs: checkIsSchema,
      commandLine: commandFreeTextSchema,
      cameBack: cameBackSchema.nullable(),
      triedSaid: triedFreeTextSchema.nullable(),
      atCommit: commitSchema,
      targetCommit: commitSchema.nullable(),
      loadTenths: loadTenthsSchema.nullable(),
      whyRan: whyRanSchema.nullable(),
      whyRanSaid: becauseFreeTextSchema.nullable(),
      cacheIgnored: cacheIgnoredSchema.nullable(),
      savedByCacheMs: durationMsSchema.nullable(),
      runId: runIdSchema.nullable(),
    })
    .refine(
      (row) =>
        setWhen(row.cameBack, row.checkIs === "checked") &&
        setWhen(row.triedSaid, row.checkIs === "tried"),
      { error: "one checked passed or failed; one tried says what came of it" },
    )
    .refine(
      (row) => row.entryFrom === "read-in" || row.checkIs === "tried" || row.whyRan !== null,
      { error: "one checked says why it ran" },
    )
    .refine((row) => setWhen(row.whyRanSaid, row.whyRan === "other"), {
      error: "a run for another reason says it, and no other does",
    })
    .refine((row) => onOneLine(row) && holdsNoEnd(row.commandLine), ONE_LINE),
  /** A fault, or a question. Its name is its message's and its number: `cl-rp1/289#1`. */
  findingRaised: z
    .strictObject({
      ...OF_AN_ENTRY,
      ...SUBJECT,
      findingNumber: findingNumberSchema,
      cameAs: cameAsSchema,
      /** The message it was handed off in: with its slice, part and file, the hand-off, or a whole part's several. */
      handedOffInSlikId: slikIdSchema.nullable(),
      madeByAgent: agentNameSchema.nullable(),
      forAgent: agentNameSchema.nullable(),
      reason: reasonSchema.nullable(),
      holds: holdsSchema,
      findingWords: findingFreeTextSchema,
    })
    .refine(
      (row) =>
        row.reason === null
          ? row.cameAs === "noticed" && onNoThing(row)
          : onOneThing(row) ||
            (row.entryFrom !== "read-in" && row.cameAs === "sent-back" && onAWholePart(row)),
      { error: "a finding is on one thing, or is noticed and not placed yet" },
    )
    .refine(
      (row) =>
        row.entryFrom === "read-in" || setWhen(row.handedOffInSlikId, row.cameAs === "sent-back"),
      { error: "one sent back names the message that handed it off, and no other does" },
    )
    .refine(
      (row) => row.entryFrom === "read-in" || row.reason === null || row.madeByAgent !== null,
      { error: "a finding says whose work it's on" },
    ),
  findingAnswered: z
    .strictObject({
      ...OF_AN_ENTRY,
      findingId: findingIdSchema,
      answerState: answerStateSchema,
      fixedInCommit: commitSchema.nullable(),
      /** A text's, committed or not (cl-rv1/378#1). */
      fixedInBlob: blobSchema.nullable(),
      placedOnSliceId: sliceIdSchema.nullable(),
      placedOnItem: backlogItemSchema.nullable(),
      reason: reasonSchema.nullable(),
      answeredBecause: becauseFreeTextSchema.nullable(),
    })
    .refine(
      (row) =>
        row.answerState === "fixed"
          ? exactlyOne(row.fixedInCommit, row.fixedInBlob)
          : row.fixedInCommit === null && row.fixedInBlob === null,
      { error: "one fixed names its commit or its blob, and no other does" },
    )
    .refine((row) => row.answerState !== "said" || row.entryFrom === "read-in", {
      error: "an answer in words alone is one read in",
    })
    .refine(
      (row) =>
        row.answerState === "placed"
          ? exactlyOne(row.placedOnSliceId, row.placedOnItem)
          : row.placedOnSliceId === null && row.placedOnItem === null,
      { error: "one placed names a slice or a backlog item, and no other does" },
    )
    .refine(
      (row) =>
        (row.answerState === "placed" && row.entryFrom === "read-in") ||
        setWhen(row.reason, ["placed", "is-another-reason"].includes(row.answerState)),
      { error: "one placed has its reason, one disputed another, and no other answer has any" },
    )
    .refine(
      (row) =>
        !["not-done", "is-another-reason", "withdrawn", "said"].includes(row.answerState) ||
        row.answeredBecause !== null,
      { error: "one not done, disputed, withdrawn or answered in words has the words" },
    )
    .refine(onOneLine, ONE_LINE),
  /** An answer to a message that asked. Its words stay as sent; a kind found for an `other` later is a row of its own. */
  askAnswered: z
    .strictObject({
      ...OF_AN_ENTRY,
      askedInSlikId: slikIdSchema,
      askAnswerIs: askAnswerIsSchema,
      unwarrantedIs: unwarrantedIsSchema.nullable(),
      answerSaid: answerFreeTextSchema.nullable(),
      noneFitsBecause: becauseFreeTextSchema.nullable(),
    })
    .refine((row) => setWhen(row.unwarrantedIs, row.askAnswerIs === "unwarranted"), {
      error: "one unwarranted says which reason, and no other does",
    })
    .refine(
      (row) =>
        setWhen(
          row.answerSaid,
          row.askAnswerIs === "unwarranted"
            ? row.unwarrantedIs === "other"
            : row.askAnswerIs !== "done",
        ),
      {
        error:
          "one done, or unwarranted for a reason of the list, has no words, and every other says what",
      },
    )
    .refine((row) => setWhen(row.noneFitsBecause, row.askAnswerIs === "other"), {
      error: "one that's other says why none fits, and no other does",
    })
    .refine(onOneLine, ONE_LINE),
  /** Two findings that are one fault. The earlier keeps its name. */
  findingSame: z
    .strictObject({
      ...OF_AN_ENTRY,
      laterFindingId: findingIdSchema,
      earlierFindingId: findingIdSchema,
    })
    .refine((row) => String(row.laterFindingId) !== String(row.earlierFindingId), {
      error: "a finding isn't the same as itself",
    }),
  workSignedOff: z
    .strictObject({
      ...OF_AN_ENTRY,
      ...SUBJECT,
      signOffAct: signOffActSchema,
      onHandOffId: handOffIdSchema.nullable(),
      note: becauseFreeTextSchema.nullable(),
    })
    .refine(onOneThing, ON_ONE_THING)
    .refine(onOneLine, ONE_LINE),
  /** A finding a sign-off waits on: a row each. */
  signOffWaitsOn: z.strictObject({
    ...OF_AN_ENTRY,
    signOffId: signOffIdSchema,
    findingId: findingIdSchema,
  }),
} as const;

export type ActRow = {
  readonly [K in keyof typeof ACT_KINDS]: { readonly type: K } & Inferred<(typeof ACT_KINDS)[K]>;
}[keyof typeof ACT_KINDS];

/** Gone with these: made in slice-003a2a, and none ever written. `sliceWorkflowSet` stays (cl-rp1/302#6). The migration stops at one that isn't empty. */
export const KINDS_GONE = [
  "planPartWritten",
  "planApproved",
  "workDone",
  "workAccepted",
  "mergeRequested",
  "mergeReviewAsked",
  "mergeReviewed",
  "rowSettled",
  "branchMergedIntoSlice",
] as const;

/** `slikRelatesTo`'s new relation: a copy of a message sent to several, to the first, which holds the entries. Its list is closed, so its table is made again too. */
export const COPIES = "copies";
/** `candidateIncluded` names a hand-off, in place of `mergeRequestId`, whose kind goes. Never written either. */
export const candidateIncludedField = { handOffId: handOffIdSchema } as const;
