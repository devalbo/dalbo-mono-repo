import { defaultBranded, type Inferred, nonEmptyFreeText, type ShownWords } from "dalbo-brands";
import {
  agentSchema,
  commitSchema,
  runIdSchema,
  sliceIdSchema,
  timestampSchema,
} from "dalbo-facts";
import { z } from "zod";
import {
  beforeSchema,
  checkNamedSchema,
  placeNamedSchema,
} from "#src/commands/check/dalboCheck.contract.ts";

/**
 * slice-003e: everything left till a slice is landed on `main`, worked back from landed. By cl-albo1, 2026-12-29, the first
 * version. In `packages/dalbo/src/landing/`. Nothing here is kept: each line is looked up as it's asked.
 */

/** What has to be so, the last first. A word of the code's, each with one row in `NEEDS`. */
export const stepSchema = defaultBranded(
  "LandingStep",
  z.enum([
    "pushed",
    "state-set",
    "on-main",
    "go-given",
    "page-read",
    "checks-passed",
    "main-not-moved",
    "in-candidate",
    "parts-landed",
    "signed-off",
    "handed-off",
    "started",
  ]),
).schema();
export type Step = z.input<typeof stepSchema>;

/**
 * What each step needs before it can be done: written once, and here alone. `landed` is `pushed`, with all it needs. A test holds it to have no
 * step that needs itself, however far round, and none that `pushed` doesn't come to.
 */
export const NEEDS: Readonly<Record<Step, readonly Step[]>> = {
  pushed: ["on-main", "state-set"],
  "state-set": ["on-main"],
  "on-main": ["go-given"],
  "go-given": ["page-read", "checks-passed", "main-not-moved"],
  "page-read": ["in-candidate"],
  "checks-passed": ["in-candidate"],
  "main-not-moved": ["in-candidate"],
  "in-candidate": ["signed-off", "parts-landed"],
  "parts-landed": ["handed-off"],
  "signed-off": ["handed-off"],
  "handed-off": ["started"],
  started: [],
};

/** Who takes a step, by role: a plan and this code name no clanker. The one who has the role is found from the slice's own messages. */
export const moveOfSchema = defaultBranded(
  "MoveOf",
  z.enum(["builder", "reviewer", "build-coordinator", "maintainer"]),
).schema();

const messageSchema = z.strictObject({
  by: agentSchema,
  number: z.int().positive(),
  at: timestampSchema,
});
const wordsSchema = nonEmptyFreeText("why, in somebody's own words");

/**
 * A line under a message's `## Entries` that this reads, till slice-003b keeps a row for each (devalbo, 2026-12-29: "yes"). **Each is read
 * whole or not at all:** one that begins as one of these and isn't as its form says is `unread`, and proves nothing. The forms:
 *
 * - `handed off: <slice> at <full hash>`
 * - `signed off: <slice> at <full hash>`
 * - `sent back: <slice> at <full hash>`
 * - `candidate: <full hash> has <slice> at <full hash>[, <slice> at <full hash>]…`
 * - `landing page read: <the candidate's full hash>`
 * - `go: <the candidate's full hash>, devalbo: "<their words>"`
 * - `failed before: <check> in <place> at <full hash>: <why>`
 *
 * Words may follow a hash after a comma or a semicolon in the first three, and aren't read.
 */
const holdsSchema = z.strictObject({ slice: sliceIdSchema, at: commitSchema });
export const entrySchema = z.discriminatedUnion("is", [
  holdsSchema.extend({ is: z.literal("handed-off") }),
  holdsSchema.extend({ is: z.literal("signed-off") }),
  holdsSchema.extend({ is: z.literal("sent-back") }),
  z.strictObject({
    is: z.literal("candidate"),
    at: commitSchema,
    has: z.array(holdsSchema).min(1),
  }),
  z.strictObject({ is: z.literal("page-read"), at: commitSchema }),
  z.strictObject({ is: z.literal("go"), at: commitSchema, words: wordsSchema }),
  z.strictObject({
    is: z.literal("failed-before"),
    check: checkNamedSchema,
    place: placeNamedSchema,
    at: commitSchema,
    why: wordsSchema,
  }),
  /** It begins as one of the seven, and no more of it can be read. */
  z.strictObject({ is: z.literal("unread"), line: nonEmptyFreeText("a line of a message") }),
]);
export type Entry = Inferred<typeof entrySchema>;
export const saidSchema = z.strictObject({ entry: entrySchema, message: messageSchema });
export type Said = Inferred<typeof saidSchema>;

/** Every entry of a message's text, in its order. A line of no form here is passed over. */
export type EntriesIn = (text: ShownWords) => readonly Entry[];

/** What shows that a line is so. Never a claim alone where git or a log can be asked. */
export const proofSchema = z.discriminatedUnion("from", [
  z.strictObject({ from: z.literal("message"), message: messageSchema }),
  z.strictObject({ from: z.literal("git"), at: commitSchema }),
  z.strictObject({ from: z.literal("run"), run: runIdSchema, fromCache: z.boolean() }),
  z.strictObject({ from: z.literal("row"), at: timestampSchema }),
]);

/**
 * How a line stands. **`open` is what somebody can do now;** `waits` is one whose needs aren't all `done`. `not-known`: what would say can't be asked
 * yet, or from here, and why; it's never taken for `done`, nor for nothing to do.
 */
export const standsSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("done"), proof: z.array(proofSchema).min(1) }),
  z.strictObject({
    is: z.literal("open"),
    moveOf: moveOfSchema,
    /** Null where no message says who has the role. */
    who: agentSchema.nullable(),
    why: wordsSchema,
  }),
  z.strictObject({ is: z.literal("waits"), on: z.array(stepSchema).min(1) }),
  z.strictObject({ is: z.literal("not-known"), why: wordsSchema }),
]);
export type Stands = Inferred<typeof standsSchema>;

/**
 * One check in one place, at the candidate's commit, over every run at that commit as it was committed: a stopped run's results count as any
 * other's. `failed-then-passed` is open till an entry `failed before` says why, for that check, place and commit.
 */
export const checkStandsSchema = z.strictObject({
  check: checkNamedSchema,
  place: placeNamedSchema,
  how: z.enum([
    "passed",
    "failed",
    "failed-then-passed",
    "failed-then-passed-said-why",
    "running",
    "not-run",
  ]),
  /** The newest run that told of it; null where none did. */
  run: runIdSchema.nullable(),
  fromCache: z.boolean(),
});
export type CheckStands = Inferred<typeof checkStandsSchema>;

/**
 * What the repo's program adds to its answer to `--offers`: each check a step runs, and each place it runs in, by the files of the folder it's
 * asked in. A dalbo that doesn't know the key passes over it, and a program without it leaves the checks `not-known`.
 */
export const runsWhereSchema = z.array(
  z.strictObject({ before: beforeSchema, check: checkNamedSchema, place: placeNamedSchema }),
);

/** The answer for one slice: a line a step, in the order of `stepSchema`, with the checks one by one. */
export const leftToLandSchema = z.strictObject({
  slice: sliceIdSchema,
  /** The newest head handed off, and null before there's one. */
  head: commitSchema.nullable(),
  /** The newest candidate that has the slice at that head. One made of an older head is no candidate of it. */
  candidate: commitSchema.nullable(),
  /** Those in the candidate with it: one of them sent back holds this one up, and is said. */
  landsWith: z.array(sliceIdSchema),
  lines: z.array(z.strictObject({ step: stepSchema, stands: standsSchema })).min(1),
  checks: z.array(checkStandsSchema),
  /** Entries about this slice that begin as one of the forms and can't be read, so whoever sent one can send it again. */
  unread: z.array(saidSchema),
});
export type LeftToLand = Inferred<typeof leftToLandSchema>;

/** Landed: every line `done`. **Its exit code is 0 for that alone with `--exit-code`.** */
export type IsLanded = (left: LeftToLand) => boolean;
/** Nothing is open but what comes after the land: `on-main`'s own needs are all `done`. The first line of a land's block asks it, with `--ready`. */
export type IsReadyToLand = (left: LeftToLand) => boolean;

/** Refused, exit 2, and nothing looked for: a slice the store hasn't; one that lands on a parent and not on `main`; one dropped. */
export const leftRefusalSchema = z.enum(["SLICE_NOT_FOUND", "LANDS_ON_PARENT", "SLICE_DROPPED"]);
export type LeftRefusal = Inferred<typeof leftRefusalSchema>;
