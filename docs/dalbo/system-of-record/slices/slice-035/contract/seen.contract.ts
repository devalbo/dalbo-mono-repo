import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type ActRow,
  type Agent,
  agentNameSchema,
  answerStateSchema,
  backlogItemSchema,
  blobSchema,
  cameAsSchema,
  type Commit,
  commitSchema,
  type FactId,
  findingFreeTextSchema,
  holdsSchema,
  measureValueSchema,
  partSchema,
  readInSubjectFreeTextSchema,
  reasonSchema,
  signOffActSchema,
  sliceIdSchema,
} from "dalbo-facts";
import type { EntryLine } from "../../sliks/entries/entries.contract.ts";
import {
  findingRefSchema,
  type MessageRef,
  messageRefSchema,
} from "../../sliks/entries/entryNames.contract.ts";

/**
 * Goes in `packages/dalbo/src/commands/acts/`.
 *
 * What the acts' rows say, read together. All pure: rows in, what's so out.
 */

/**
 * A row as a store lists it, with its message's name. The id joins an answer to its finding, the author is who found or
 * answered, and the name is the first copy's, where a message was sent to several (cl-rv1/374#2).
 */
export interface ActSeen {
  readonly id: FactId;
  readonly by: Agent;
  readonly message: MessageRef;
  readonly row: ActRow;
}
export type Acts = readonly ActSeen[];
/**
 * Which of two rows is newer, for every "newest" here: the later `atTime`; at one time, the one whose message's agent
 * is later in byte order; then the higher message number; then the higher entry number (cl-rv1/376#11). Never equal for
 * two entries, so it's the one or the other.
 */
export type IsNewer = (one: ActSeen, than: ActSeen) => boolean;

/** The entries of a message from its rows, every name whole: what its page shows. */
export type EntriesSaid = (acts: Acts) => readonly EntryLine[];

// ---- Findings

/** A finding, with all that's been said of it. Two that are the `same` are one of these. */
export const findingSeenSchema = z.strictObject({
  /** The earlier's name, where two are the same; and its way of coming, reason and words (cl-rv1/374#9). */
  finding: findingRefSchema,
  alsoNamed: z.array(findingRefSchema),
  foundBy: z.array(agentNameSchema).min(1),
  cameAs: cameAsSchema,
  /** Where it was raised on, or where it's been placed since. */
  slice: sliceIdSchema.nullable(),
  /** The part it was raised on; null for a document, one not placed, or one read in. */
  part: partSchema.nullable(),
  onItem: backlogItemSchema.nullable(),
  madeBy: agentNameSchema.nullable(),
  /** Who's to mend it: `for`, or whoever made what it's on; for one that had nobody, whoever placed it. */
  forAgent: agentNameSchema.nullable(),
  /** The finder's, its newest; or the one it was placed with. Null, not placed yet, or read in with none. */
  reason: reasonSchema.nullable(),
  /** One given in its place by somebody but a finder: listed, and not counted by. */
  disputedReason: reasonSchema.nullable(),
  /** `blocks` if either of two that are the same does. */
  holds: holdsSchema,
  words: findingFreeTextSchema,
  /** The newest answer that counts. Null: none, or it was raised again since (cl-rp1/294#2). */
  state: answerStateSchema.nullable(),
  /** Raised, by a finding said to be the `same`, after an answer that settled it. */
  raisedAgain: z.boolean(),
  fixedAt: z.union([commitSchema, blobSchema]).nullable(),
  settled: z.boolean(),
  /** Whose move it is; null when it's settled, or nobody's. `poll` shows it to them. */
  turnOf: agentNameSchema.nullable(),
});
export type FindingSeen = Inferred<typeof findingSeenSchema>;
/** Every finding once, in the order it was raised, then by number. */
export type FindingsSeen = (acts: Acts, isPerson: IsPerson) => readonly FindingSeen[];

/**
 * Whose answer counts, and what it does, by who gives it. `finder` any of its finders; `for` who's to mend it; `anyone`
 * only while it's for nobody (cl-rp1/294#3). Any other answer is kept and shown, and does nothing.
 *
 * - `settles`: done with. `settles-a-rider`, `sets-aside-a-rider`: so where it rides; where it blocks, it's the finder's turn.
 * - `finders-turn`, `makers-turn`: open, and whose move it is. `set-aside`: open, listed, and nobody's move.
 *
 * So a finding that blocks is never closed, nor put out of sight, by whoever it blocks (cl-rv1/374#4, cl-rp1/295#2).
 * **A person answers as its finder,** any agent whose newest `agentAdded` says it's a person, whoever found it: it's theirs to settle where two
 * disagree, or a finder's session is gone (cl-rp1/299#4). None is said to be one till `agent add` (slice-002d).
 * **Who's both,** as with `found myself`, is the finder: that column comes first, then `for`, then `anyone`.
 */
export const ANSWER_DOES = {
  agreed: { finder: "makers-turn", for: "makers-turn", anyone: null },
  fixed: { finder: "settles", for: "settles", anyone: null },
  "fixed-not-committed": {
    finder: "makers-turn",
    for: "makers-turn",
    anyone: null,
  },
  "not-done": { finder: "settles", for: "settles-a-rider", anyone: null },
  "is-another-reason": {
    finder: "makers-turn",
    for: "finders-turn",
    anyone: null,
  },
  placed: {
    finder: "set-aside",
    for: "sets-aside-a-rider",
    anyone: "set-aside",
  },
  withdrawn: { finder: "settles", for: null, anyone: null },
  said: { finder: "settles", for: "settles", anyone: "settles" },
} as const satisfies Readonly<
  Record<
    Inferred<typeof answerStateSchema>,
    Readonly<
      Record<
        "finder" | "for" | "anyone",
        | "settles"
        | "settles-a-rider"
        | "sets-aside-a-rider"
        | "finders-turn"
        | "makers-turn"
        | "set-aside"
        | null
      >
    >
  >
>;

export type IsPerson = (agent: Agent) => boolean;

/** An answer read in settles its finding, whatever the table says, but for these, which do as it says (cl-rv1/376#3). */
export const OPEN_THOUGH_READ_IN = ["placed", "agreed", "fixed-not-committed"] as const;

/** A slice's findings counted: a line a reason, in the list's order, then `not said`. Withdrawn ones aren't in it. */
export const cameBackLineSchema = z.strictObject({
  reason: reasonSchema.nullable(),
  sentBack: measureValueSchema,
  foundMyself: measureValueSchema,
  noticed: measureValueSchema,
  blocked: measureValueSchema,
});
export type CameBack = (
  findings: readonly FindingSeen[],
) => readonly Inferred<typeof cameBackLineSchema>[];

// ---- Sign-offs

export const signOffSeenSchema = z.strictObject({
  message: messageRefSchema,
  by: agentNameSchema,
  act: signOffActSchema,
  part: partSchema.nullable(),
  /** `waits`: a finding it waits on isn't fixed after it. `back-to-signer`: one was answered another way. */
  counts: z.enum(["counts", "waits", "back-to-signer"]),
  /** Null where one read in gave no hash. */
  signedAt: z.union([commitSchema, blobSchema]).nullable(),
  /** One read in, as its writer had it. */
  signedSaid: readInSubjectFreeTextSchema.nullable(),
  onceFixedAt: z.array(z.union([commitSchema, blobSchema])),
});
/**
 * `follows`: whether a commit has another in its history. A text has no history to ask, so one signed `once` a finding
 * counts when that's fixed at a blob, and a newer hand-off of the same part or document has that blob in it.
 */
export type SignOffsSeen = (
  acts: Acts,
  follows: (later: Commit, earlier: Commit) => boolean,
) => readonly Inferred<typeof signOffSeenSchema>[];
