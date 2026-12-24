import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * Goes in `packages/facts/src/acts/`.
 *
 * The ids, words and closed lists the acts' rows are made of (`acts.contract.ts`). What each means is in `contract.md`.
 */

// ---- Ids and numbers

const ROW_ID = /^[\w-]{22}$/u;
export const handOffIdSchema = defaultBranded("HandOffId", z.string().regex(ROW_ID)).schema();
export type HandOffId = Inferred<typeof handOffIdSchema>;
export const findingIdSchema = defaultBranded("FindingId", z.string().regex(ROW_ID)).schema();
export type FindingId = Inferred<typeof findingIdSchema>;
export const signOffIdSchema = defaultBranded("SignOffId", z.string().regex(ROW_ID)).schema();
export type SignOffId = Inferred<typeof signOffIdSchema>;

/** An entry's place in its message, from 1. Rows with one number are one entry: a finding a row, a command a row. */
export const entryNumberSchema = defaultBranded("EntryNumber", z.int().min(1)).schema();
export type EntryNumber = Inferred<typeof entryNumberSchema>;
/** A finding's number in its message, for good: `cl-rp1/289#1`'s 1. */
export const findingNumberSchema = defaultBranded("FindingNumber", z.int().min(1)).schema();
export type FindingNumber = Inferred<typeof findingNumberSchema>;
/** A backlog item's number. */
export const backlogItemSchema = defaultBranded("BacklogItem", z.int().min(1)).schema();
export type BacklogItem = Inferred<typeof backlogItemSchema>;
/** The machine's load in tenths, since a row holds whole numbers: 5.1 is 51. */
export const loadTenthsSchema = defaultBranded("LoadTenths", z.int().min(0)).schema();
export type LoadTenths = Inferred<typeof loadTenthsSchema>;

// ---- Words

/** Words an entry's line can show: one line, since an entry is one (cl-rv1/374#5). */
export const ON_ONE_LINE = /^[^\n\r]+$/u;
/** What ends a command in an entry's line, so no command kept as a row holds it. */
export const ENDS_A_COMMAND = "`: ";

export const findingFreeTextSchema = defaultBranded(
  "FindingFreeText",
  z.string().min(1).max(4000).regex(ON_ONE_LINE, "a finding is one line"),
).schema();
export type FindingFreeText = Inferred<typeof findingFreeTextSchema>;
export const triedFreeTextSchema = defaultBranded(
  "TriedFreeText",
  z.string().min(1).max(4000).regex(ON_ONE_LINE, "what came of it is one line"),
).schema();
export type TriedFreeText = Inferred<typeof triedFreeTextSchema>;
/** What an answer to a message says: what it waits for, what it needs to know, why not. */
export const answerFreeTextSchema = defaultBranded(
  "AnswerFreeText",
  z.string().min(1).max(4000).regex(ON_ONE_LINE, "what an answer says is one line"),
).schema();
export type AnswerFreeText = Inferred<typeof answerFreeTextSchema>;
/** An entry read in from an old message, whole, in its writer's words. */
export const readInSubjectFreeTextSchema = defaultBranded(
  "ReadInSubjectFreeText",
  z.string().min(1).max(4000),
).schema();
export type ReadInSubjectFreeText = Inferred<typeof readInSubjectFreeTextSchema>;

// ---- The closed lists

/**
 * Why an ask was unwarranted, a closed list (devalbo, 2026-12-23: "we should standardize the reason"), each one its sender can act on:
 * it was news; it asked somebody else; it was done or answered already; none of those, in words.
 */
export const unwarrantedIsSchema = z.enum([
  "asks-nothing",
  "asks-another",
  "asked-before",
  "other",
]);
export type UnwarrantedIs = Inferred<typeof unwarrantedIsSchema>;

/** The kinds of answer to a message that asked. `other` is none of those before it, and says why. `unwarranted`: it needn't have asked me. */
export const askAnswerIsSchema = z.enum([
  "done",
  "later",
  "question",
  "declined",
  "unwarranted",
  "other",
]);
export type AskAnswerIs = Inferred<typeof askAnswerIsSchema>;

/**
 * A part of a slice: `design`, `build`. **A word, and no closed list:** its workflow has the parts there are, and an act
 * is held to it as it's written, never as it's read (devalbo, 2026-12-23: "accommodate custom workflows via config").
 */
export const partSchema = defaultBranded(
  "Part",
  z
    .string()
    .regex(
      /^(?!slice-\d)[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u,
      "a part is a lowercase word, and not a slice",
    )
    .max(40),
).schema();
export type Part = Inferred<typeof partSchema>;

/** `signed-off`: I read it, and it's right. `approved`: the next step may start. */
export const signOffActSchema = z.enum(["signed-off", "approved"]);
export type SignOffAct = Inferred<typeof signOffActSchema>;
export const actSchema = z.enum(["handed-off", ...signOffActSchema.options]);
export type Act = Inferred<typeof actSchema>;

/** How a row came to be written. `read-in`: from a message's text, written by hand before slice-035. */
export const entryFromSchema = z.enum(["message", "command", "read-in"]);
export const cameAsSchema = z.enum(["sent-back", "found-myself", "noticed"]);
export type CameAs = Inferred<typeof cameAsSchema>;
/** What has to change first. */
export const reasonSchema = z.enum([
  "design",
  "contract",
  "plan",
  "code",
  "check",
  "docs",
  "wording",
  "flake",
]);
export type Reason = Inferred<typeof reasonSchema>;
export const holdsSchema = z.enum(["blocks", "rides"]);
export type Holds = Inferred<typeof holdsSchema>;
export const checkIsSchema = z.enum(["checked", "tried"]);
export const cameBackSchema = z.enum(["passed", "failed"]);
export const whyRanSchema = z.enum([
  "step",
  "hand-off",
  "joined",
  "candidate",
  "fix",
  "target-moved",
  "daily",
  "other",
]);
export type WhyRan = Inferred<typeof whyRanSchema>;
export const answerStateSchema = z.enum([
  "agreed",
  "fixed",
  "fixed-not-committed",
  "not-done",
  "is-another-reason",
  "placed",
  "withdrawn",
  /** Read in alone: answered in words no form here takes. It settles its finding, and isn't said to be fixed. */
  "said",
]);
export type AnswerState = Inferred<typeof answerStateSchema>;
