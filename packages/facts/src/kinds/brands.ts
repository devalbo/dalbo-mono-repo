import { counted, defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";

/**
 * The brands of the 36 kinds of row (slice-003a2a; `docs/guide/data/` on `records`): every string and
 * number a row holds, each its own type, with its longest length (Design 7, the maximums) or its
 * pattern. Version 1's schemas take the ones they share from here, so each brand is defined once.
 * A value over a maximum is refused in zod's words, which name the maximum.
 */

const mostSchema = counted("the most characters a text may have", z.int().positive());

/** Text of at least one character and at most `max`, as JavaScript counts them. */
const textUpTo = (max: z.input<typeof mostSchema>) => z.string().min(1).max(mostSchema.parse(max));

// ---- Ids

/** A row's id: 22 base64url characters, Evolu's id format (factId.ts). */
const ROW_ID = /^[\w-]{22}$/u;
const rowId = (name: ShownWords) =>
  z.string().regex(ROW_ID, `${name} is 22 letters, digits, dashes or underscores`);

/** The id of a row of any kind, with its `RowKind` beside it. */
export const rowIdSchema = defaultBranded("RowId", rowId(shownWords("RowId"))).schema();
export type RowId = Inferred<typeof rowIdSchema>;
export const slikIdSchema = defaultBranded("SlikId", rowId(shownWords("SlikId"))).schema();
export type SlikId = Inferred<typeof slikIdSchema>;
export const runIdSchema = defaultBranded("RunId", rowId(shownWords("RunId"))).schema();
export type RunId = Inferred<typeof runIdSchema>;
export const candidateIdSchema = defaultBranded(
  "CandidateId",
  rowId(shownWords("CandidateId")),
).schema();
export type CandidateId = Inferred<typeof candidateIdSchema>;
export const mergeRequestIdSchema = defaultBranded(
  "MergeRequestId",
  rowId(shownWords("MergeRequestId")),
).schema();
export type MergeRequestId = Inferred<typeof mergeRequestIdSchema>;
export const blockIdSchema = defaultBranded("BlockId", rowId(shownWords("BlockId"))).schema();
export type BlockId = Inferred<typeof blockIdSchema>;

/** The purposes a subslice can have, each writing one part of its parent's plan (Design 6). */
export const PURPOSES = ["implementation", "verification", "reconciliation"] as const;
export const purposeSchema = z.enum(PURPOSES);
export type Purpose = Inferred<typeof purposeSchema>;

/** Levels below a slice: a letter, then a number and a letter by turns. */
const LEVELS = "[a-z](?:[1-9]\\d*[a-z])*(?:[1-9]\\d*)?";

/**
 * A slice's id, whole: `slice-` and three digits (or more), then a level for each step down,
 * alternating one letter and one number, a letter first (`slice-273c2a`; devalbo, 2026-12-05). A
 * number level never starts with 0. Then, for a purpose subslice, a dot and its purpose, one step
 * down, and after it, for its own children, a dot and levels as any slice's
 * (`slice-003a1.verification`, `slice-003a1.verification.a1`; slice-003a2a, Design 6 and its
 * amendment). One purpose in an id, never two. Groups: the top-level number, the levels below it,
 * the purpose, and the levels under the purpose. The rest of what an id means (its parent, its depth,
 * its next child) is in commands/sliceIds.ts.
 */
export const SLICE_ID = new RegExp(
  `^slice-(\\d{3,})((?:${LEVELS})?)(?:\\.(${PURPOSES.join("|")})(?:\\.(${LEVELS}))?)?$`,
  "u",
);

export const sliceIdSchema = defaultBranded(
  "SliceId",
  z
    .string()
    .max(100)
    .regex(
      SLICE_ID,
      "a slice id is slice- and three digits, then a level per step down, alternating a letter and a number (slice-273, slice-273c, slice-273c2), then may be a purpose and levels under it (slice-273c2.verification, slice-273c2.verification.a)",
    ),
).schema();
export type SliceId = Inferred<typeof sliceIdSchema>;

// ---- Git

/** Git's full hash: 40 hex digits (SHA-1), or 64 (SHA-256). */
const FULL_HASH = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/u;

/** A commit, as git names it in full. */
export const commitSchema = defaultBranded(
  "Commit",
  z.string().regex(FULL_HASH, "a commit is 40 or 64 hex digits"),
).schema();
export type Commit = Inferred<typeof commitSchema>;

/**
 * A text's exact words as git keeps them, named in full: what a plan hashes to, committed or not
 * (git can hash text without writing it, so it's known before the commit is made).
 */
export const blobSchema = defaultBranded(
  "Blob",
  z.string().regex(FULL_HASH, "a blob is 40 or 64 hex digits"),
).schema();
export type Blob = Inferred<typeof blobSchema>;

/** The commit dalbo ran from. */
export const dalboVersionSchema = defaultBranded(
  "DalboVersion",
  z.string().regex(FULL_HASH, "dalbo's version is the commit it ran from, 40 or 64 hex digits"),
).schema();
export type DalboVersion = Inferred<typeof dalboVersionSchema>;

/**
 * A branch's name: a label only (devalbo, 2026-12-06: "i'm wondering if commit hashes are more
 * important to record than branch names"), as `main` or `slice-003-some-short-name`. Held to what
 * git allows in one, cut to letters, digits and `._/-`: no `..` or `//`, no `-` or `/` at the
 * start, no `.` or `/` at the end, never `.lock` at the end.
 */
export const branchNameSchema = defaultBranded(
  "BranchName",
  z
    .string()
    .max(250)
    .regex(
      /^(?![-/])(?!.*(?:\.\.|\/\/|\.lock$|[./]$))[A-Za-z0-9._/-]+$/u,
      "a branch name is letters, digits and ._/-, as git allows it",
    ),
).schema();
export type BranchName = Inferred<typeof branchNameSchema>;

// ---- Names

/** An agent's name: a person (`devalbo`) or a clanker (`cl-albo1`). */
export const agentNameSchema = defaultBranded(
  "AgentName",
  z
    .string()
    .regex(/^[a-z0-9][a-z0-9-]{0,30}$/u, "an agent's name is lowercase letters, digits and dashes"),
).schema();
export type AgentName = Inferred<typeof agentNameSchema>;

/** A repo's name: its root package.json's `name`, or the start of its first commit. */
export const repoNameSchema = defaultBranded(
  "RepoName",
  z
    .string()
    .regex(
      /^[a-z0-9@][a-z0-9@._/~-]{0,99}$/u,
      "a repo's name is a package name or a commit's start",
    ),
).schema();
export type RepoName = Inferred<typeof repoNameSchema>;

/** A word of a list a repo keeps (a state, a stage, a label, a measure): lowercase, digits, dashes. */
const WORD = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;
const word = (name: ShownWords) =>
  z.string().max(250).regex(WORD, `${name} is lowercase letters, digits and single dashes`);

/** A slice's state as its row holds it: a word of the repo's own list. `sliceSchema.ts` has the closed set the moves are made of. */
export const sliceStateWordSchema = defaultBranded(
  "SliceState",
  word(shownWords("SliceState")),
).schema();
export type SliceStateWord = Inferred<typeof sliceStateWordSchema>;
export const stageNameSchema = defaultBranded("StageName", word(shownWords("StageName"))).schema();
export type StageName = Inferred<typeof stageNameSchema>;
/** A stage every run may reach, whatever the repo's list: `line-<n>`, a command block's nth line. */
export const LINE_STAGE = /^line-[1-9]\d*$/u;
export const labelSchema = defaultBranded("Label", word(shownWords("Label"))).schema();
export type Label = Inferred<typeof labelSchema>;
export const measureNameSchema = defaultBranded(
  "MeasureName",
  word(shownWords("MeasureName")),
).schema();
export type MeasureName = Inferred<typeof measureNameSchema>;
/**
 * A measure dalbo takes of its own runs, whatever the repo's list (slice-033a): one refused would
 * refuse its author's next write with it, and each one after.
 */
export const OWN_MEASURE = /^(?:folder|sqlite)-lock-(?:waited|longest-hold|refused)$/u;
export const workflowNameSchema = defaultBranded(
  "WorkflowName",
  word(shownWords("WorkflowName")),
).schema();
export type WorkflowName = Inferred<typeof workflowNameSchema>;

// Names with no rule but their length: a slice's, a model's, a machine's, a worktree's folder.

export const sliceNameSchema = defaultBranded("SliceName", textUpTo(500)).schema();
export type SliceName = Inferred<typeof sliceNameSchema>;
export const worktreeNameSchema = defaultBranded("WorktreeName", textUpTo(250)).schema();
export type WorktreeName = Inferred<typeof worktreeNameSchema>;
export const modelNameSchema = defaultBranded("ModelName", textUpTo(250)).schema();
export type ModelName = Inferred<typeof modelNameSchema>;
export const machineNameSchema = defaultBranded("MachineName", textUpTo(250)).schema();
export type MachineName = Inferred<typeof machineNameSchema>;
export const slikNameSchema = defaultBranded("SlikName", textUpTo(250)).schema();
export type SlikName = Inferred<typeof slikNameSchema>;

/** A command dalbo knows, as its catalog names it: words and spaces (`slice add`). */
export const commandNameSchema = defaultBranded(
  "CommandName",
  z
    .string()
    .max(250)
    .regex(/^[a-z][a-z0-9-]*(?: [a-z][a-z0-9-]*)*$/u, "a command's name is lowercase words"),
).schema();
export type CommandName = Inferred<typeof commandNameSchema>;

/** A refusal's code, as dalbo prints it (`STORE_REQUIRED`). */
export const refusalCodeSchema = defaultBranded(
  "RefusalCode",
  z
    .string()
    .max(250)
    .regex(
      /^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$/u,
      "a refusal's code is capitals, digits and underscores",
    ),
).schema();
export type RefusalCode = Inferred<typeof refusalCodeSchema>;

// ---- Places

/** A credential in a URI: `user@` or `user:secret@` before its host. */
const CREDENTIAL = /^[a-z][a-z0-9+.-]*:\/\/[^/?#]*@/iu;

/** Where a text is: a URI, relative to the repo or in full, never with a credential in it. */
export const docLocationSchema = defaultBranded(
  "DocLocation",
  textUpTo(2000).refine(
    (location) => !CREDENTIAL.test(location),
    "a location never holds a credential",
  ),
).schema();
export type DocLocation = Inferred<typeof docLocationSchema>;

/** The file a plan was given as (`--plan-from`), as given: its history before the branch. */
export const planSourceSchema = defaultBranded("PlanSource", textUpTo(2000)).schema();
export type PlanSource = Inferred<typeof planSourceSchema>;

// ---- Words: what a person reads and dalbo never decides by (`…FreeText`)

export const noteFreeTextSchema = defaultBranded("NoteFreeText", textUpTo(4000)).schema();
export type NoteFreeText = Inferred<typeof noteFreeTextSchema>;
export const becauseFreeTextSchema = defaultBranded("BecauseFreeText", textUpTo(4000)).schema();
export type BecauseFreeText = Inferred<typeof becauseFreeTextSchema>;
export const stillOpenFreeTextSchema = defaultBranded("StillOpenFreeText", textUpTo(4000)).schema();
export type StillOpenFreeText = Inferred<typeof stillOpenFreeTextSchema>;
export const referenceFreeTextSchema = defaultBranded("ReferenceFreeText", textUpTo(4000)).schema();
export type ReferenceFreeText = Inferred<typeof referenceFreeTextSchema>;
export const commandFreeTextSchema = defaultBranded("CommandFreeText", textUpTo(8000)).schema();

/**
 * The most a text brand holds, read from the brand itself, so the two never drift apart (slice-012a,
 * A4; devalbo: "the brand and the size should be coupled").
 */
export const mostOf = ({
  maxLength,
}: Pick<z.ZodString, "maxLength">): z.output<typeof mostSchema> => {
  if (maxLength === null) throw new Error("a brand with no most has none to read");
  return mostSchema.parse(maxLength);
};
export type CommandFreeText = Inferred<typeof commandFreeTextSchema>;
export const targetsFreeTextSchema = defaultBranded("TargetsFreeText", textUpTo(8000)).schema();
export type TargetsFreeText = Inferred<typeof targetsFreeTextSchema>;
export const errorFreeTextSchema = defaultBranded("ErrorFreeText", textUpTo(20_000)).schema();
export type ErrorFreeText = Inferred<typeof errorFreeTextSchema>;
export const mergeMessageFreeTextSchema = defaultBranded(
  "MergeMessageFreeText",
  textUpTo(20_000),
).schema();
export type MergeMessageFreeText = Inferred<typeof mergeMessageFreeTextSchema>;
export const slikFreeTextSchema = defaultBranded("SlikFreeText", textUpTo(64_000)).schema();
export type SlikFreeText = Inferred<typeof slikFreeTextSchema>;

// ---- Times and numbers

/** When: a UTC time with exactly three digits after the second, so two compare rightly as text (G2). */
export const timestampSchema = defaultBranded(
  "Timestamp",
  z.iso.datetime({ precision: 3 }),
).schema();
export type Timestamp = Inferred<typeof timestampSchema>;

/** How long, in whole milliseconds, from 0. */
export const durationMsSchema = defaultBranded("DurationMs", z.int().min(0)).schema();
export type DurationMs = Inferred<typeof durationMsSchema>;

/** How many tokens, whole, from 0. */
export const tokenCountSchema = defaultBranded("TokenCount", z.int().min(0)).schema();
export type TokenCount = Inferred<typeof tokenCountSchema>;

/** A slik's number, its writer's next: whole, from 1 (devalbo: "Keep numbers"). */
export const slikNumberSchema = defaultBranded("SlikNumber", z.int().min(1)).schema();
export type SlikNumber = Inferred<typeof slikNumberSchema>;

/** What was measured, in its unit: whole, from 0. */
export const measureValueSchema = defaultBranded("MeasureValue", z.int().min(0)).schema();
export type MeasureValue = Inferred<typeof measureValueSchema>;

// ---- Yes or no

/** Whether the writer called it that from the outset. */
export const labelledAtEntrySchema = defaultBranded("LabelledAtEntry", z.boolean()).schema();
export type LabelledAtEntry = Inferred<typeof labelledAtEntrySchema>;

/** Whether a run was told to ignore its cache. */
export const cacheIgnoredSchema = defaultBranded("CacheIgnored", z.boolean()).schema();
export type CacheIgnored = Inferred<typeof cacheIgnoredSchema>;
