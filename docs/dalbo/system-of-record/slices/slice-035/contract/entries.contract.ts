import { defaultBranded, type Inferred, orNone, sentence, type Word, wordOf } from "dalbo-brands";
import { z } from "zod";
import {
  agentNameSchema,
  backlogItemSchema,
  becauseFreeTextSchema,
  blobSchema,
  branchNameSchema,
  cameBackSchema,
  commandFreeTextSchema,
  commitSchema,
  type EntryNumber,
  findingFreeTextSchema,
  findingNumberSchema,
  handOffRecipientSchema,
  holdsSchema,
  loadTenthsSchema,
  mergeRiskSchema,
  partSchema,
  reasonSchema,
  sliceIdSchema,
  stillOpenFreeTextSchema,
  triedFreeTextSchema,
  whyRanSchema,
} from "dalbo-facts";
import { file, findingRefSchema, messageRefSchema } from "./entryNames.contract.ts";

/**
 * Goes in `packages/dalbo/src/sliks/entries/`.
 *
 * An entry's lines, each one definition that reads it and writes it: what `## Entries` and `--entry` take, and what a
 * message's page shows. An entry is a head, and its lines under it.
 */

/** Several of one word in a line, a comma and a space between, none twice. Each goes through the word's own schema. */
const listOf = <Value>(word: Word<Value>) =>
  z
    .codec(
      z.string(),
      z
        .array(z.string())
        .refine((words) => new Set(words).size === words.length, "each is named once"),
      { decode: (said) => said.split(", "), encode: (words) => words.join(", ") },
    )
    .pipe(z.array(word).min(1));

export const findingRefsSchema = listOf(findingRefSchema);
/** Whom a hand-off is for, agents and roles together: every one of them has to. `--for` takes a comma alone, as `--to`. */
export const handOffRecipientsSchema = listOf(handOffRecipientSchema);

/** The load as it's said, `5.1`; `not kept` where it wasn't, never made up. */
const load = orNone(
  z
    .codec(
      z.string().regex(/^(?:0|[1-9]\d*)(?:\.\d)?$/u, "a load is a number, one decimal at most"),
      z.number(),
      {
        decode: (said) => Math.round(Number(said) * 10),
        encode: (tenths) => String(tenths / 10),
      },
    )
    .pipe(loadTenthsSchema),
  "not kept",
);
const slice = sliceIdSchema;
const because = becauseFreeTextSchema;
const finding = findingRefSchema;
const n = wordOf(findingNumberSchema);

/** What an entry is on. */
const TEXT = { slice, part: partSchema, file, blob: blobSchema };
const WORK = { slice, part: partSchema, commit: commitSchema };
const DOCUMENT = { file, blob: blobSchema };
const DOCUMENT_AT = { file, commit: commitSchema };

/** The four subjects under one head. */
type OnAny = "handed off" | "found myself" | "signed off" | "approved";
const onAny = (head: OnAny) => ({
  text: sentence(`${head}: {slice} {part}, {file} at blob {blob}`, TEXT),
  work: sentence(`${head}: {slice} {part} at {commit}`, WORK),
  document: sentence(`${head}: {file} at blob {blob}`, DOCUMENT),
  documentAt: sentence(`${head}: {file} at {commit}`, DOCUMENT_AT),
});

export const ENTRY_HEADS = {
  handedOff: {
    ...onAny("handed off"),
    workOn: sentence("handed off: {slice} {part} at {commit}, on {branch}", {
      ...WORK,
      branch: branchNameSchema,
    }),
  },
  takenBack: {
    part: sentence("taken back: {slice} {part}, handed off in {message}", {
      slice,
      part: partSchema,
      message: messageRefSchema,
    }),
    document: sentence("taken back: {file}, handed off in {message}", {
      file,
      message: messageRefSchema,
    }),
  },
  checked: {
    listed: sentence(
      "checked: {on} at {commit}, with {target}, load {load…}, cache {cache…}, for {why}",
      {
        on: orNone(slice, "main"),
        commit: commitSchema,
        target: orNone(commitSchema, "nothing"),
        why: whyRanSchema.exclude(["other"]),
        load,
        cache: z.enum(["ignored", "used", "not kept"]),
      },
    ),
    other: sentence(
      "checked: {on} at {commit}, with {target}, load {load…}, cache {cache…}, for other: {why…}",
      {
        on: orNone(slice, "main"),
        commit: commitSchema,
        target: orNone(commitSchema, "nothing"),
        why: because,
        load,
        cache: z.enum(["ignored", "used", "not kept"]),
      },
    ),
  },
  tried: sentence("tried: {on} at {commit}, with {target}, load {load…}", {
    on: orNone(slice, "main"),
    commit: commitSchema,
    target: orNone(commitSchema, "nothing"),
    load,
  }),
  sentBack: {
    partFile: sentence("sent back: {slice} {part}, {file}, handed off in {message}", {
      slice,
      part: partSchema,
      file,
      message: messageRefSchema,
    }),
    part: sentence("sent back: {slice} {part}, handed off in {message}", {
      slice,
      part: partSchema,
      message: messageRefSchema,
    }),
    document: sentence("sent back: {file}, handed off in {message}", {
      file,
      message: messageRefSchema,
    }),
  },
  foundMyself: onAny("found myself"),
  noticed: {
    text: sentence("noticed: {slice} {part}, {file} at blob {blob}, by {maker}", {
      ...TEXT,
      maker: agentNameSchema,
    }),
    work: sentence("noticed: {slice} {part} at {commit}, by {maker}", {
      ...WORK,
      maker: agentNameSchema,
    }),
    document: sentence("noticed: {file} at blob {blob}, by {maker}", {
      ...DOCUMENT,
      maker: agentNameSchema,
    }),
    documentAt: sentence("noticed: {file} at {commit}, by {maker}", {
      ...DOCUMENT_AT,
      maker: agentNameSchema,
    }),
    onSlice: sentence("noticed: not placed, on {slice}", { slice }),
    onNothing: sentence("noticed: not placed", {}),
  },
  answered: {
    agreed: sentence("answered: {finding} agreed", { finding }),
    fixed: sentence("answered: {finding} fixed at {commit}", { finding, commit: commitSchema }),
    /** For a finding on a text or a document alone: work is fixed at a commit. */
    fixedText: sentence("answered: {finding} fixed at blob {blob}", { finding, blob: blobSchema }),
    fixedNotCommitted: sentence("answered: {finding} fixed, not committed", { finding }),
    notDone: sentence("answered: {finding} not done: {why…}", { finding, why: because }),
    isAnother: sentence("answered: {finding} is {reason}: {why…}", {
      finding,
      reason: reasonSchema,
      why: because,
    }),
    placedOnSlice: sentence("answered: {finding} placed on {slice}, {reason}", {
      finding,
      slice,
      reason: reasonSchema,
    }),
    placedOnItem: sentence("answered: {finding} placed on item {item}, {reason}", {
      finding,
      item: wordOf(backlogItemSchema),
      reason: reasonSchema,
    }),
    withdrawn: sentence("withdrawn: {finding}: {why…}", { finding, why: because }),
  },
  same: sentence("same: {later} is {earlier}", { later: finding, earlier: finding }),
  signedOff: onAny("signed off"),
  signedOffOnce: {
    text: sentence("signed off: {slice} {part}, {file} at blob {blob}, once {findings…}", {
      ...TEXT,
      findings: findingRefsSchema,
    }),
    document: sentence("signed off: {file} at blob {blob}, once {findings…}", {
      ...DOCUMENT,
      findings: findingRefsSchema,
    }),
    work: sentence("signed off: {slice} {part} at {commit}, once {findings…}", {
      ...WORK,
      findings: findingRefsSchema,
    }),
    documentAt: sentence("signed off: {file} at {commit}, once {findings…}", {
      ...DOCUMENT_AT,
      findings: findingRefsSchema,
    }),
  },
  approved: onAny("approved"),
} as const;

/** The lines under a head, each two spaces in. */
export const ENTRY_LINES = {
  /** Under `checked`. */
  ran: sentence("`{command…}`: {cameBack}", {
    command: commandFreeTextSchema,
    cameBack: cameBackSchema,
  }),
  /** Whom it's for. Sent to several, this or `for everybody` has to be there; sent to one, it's that one's. */
  forWhom: sentence("for {whom…}", { whom: handOffRecipientsSchema }),
  /** Each it's sent to, said and never assumed: to several, a hand-off says one of these two. Tried before `forWhom`. */
  forEverybody: "for everybody",
  /** Who takes it on once everybody it's for has signed. Left out, its sender. */
  thenWhom: sentence("then {whom…}", { whom: handOffRecipientsSchema }),
  /** Under `tried`. */
  triedIt: sentence("`{command…}`: {said…}", {
    command: commandFreeTextSchema,
    said: triedFreeTextSchema,
  }),
  /** Under the three a finding comes by; with no `for`, it's for whoever made what it's on. */
  finding: sentence("#{n} {reason}, {holds}: {words…}", {
    n,
    reason: reasonSchema,
    holds: holdsSchema,
    words: findingFreeTextSchema,
  }),
  findingFor: sentence("#{n} {reason}, {holds}, for {agent}: {words…}", {
    n,
    reason: reasonSchema,
    holds: holdsSchema,
    agent: agentNameSchema,
    words: findingFreeTextSchema,
  }),
  notPlaced: sentence("#{n} {holds}: {words…}", {
    n,
    holds: holdsSchema,
    words: findingFreeTextSchema,
  }),
  /** Under `handed off`. */
  target: sentence("with its target at {commit}", { commit: commitSchema }),
  carries: sentence("signed off at {commit} in {message}, nothing new since", {
    commit: commitSchema,
    message: messageRefSchema,
  }),
  behind: sentence("behind because: {why…}", { why: because }),
  unchecked: sentence("not checked because: {why…}", { why: because }),
  risk: sentence("risk {risk}", { risk: mergeRiskSchema }),
  stillOpen: sentence("still open: {what…}", { what: stillOpenFreeTextSchema }),
  /** Under `taken back`, `signed off` and `approved`. */
  note: sentence("because: {why…}", { why: because }),
} as const;

/** An entry's line as given: one line, with no place for a newline. */
export const entryLineSchema = defaultBranded(
  "EntryLine",
  z
    .string()
    .min(1)
    .regex(/^[^\n\r]+$/u, "an entry's line is one line"),
).schema();
export type EntryLine = Inferred<typeof entryLineSchema>;
/** An entry as given: its head, and the lines under it. */
export interface EntryGiven {
  readonly number: EntryNumber;
  readonly head: EntryLine;
  readonly under: readonly EntryLine[];
}
