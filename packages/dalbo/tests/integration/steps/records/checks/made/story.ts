import { defaultBranded, type Inferred, shownWordsSchema } from "dalbo-brands";
import { exitCodeSchema, filePathSchema } from "dalbo-facts";
import { z } from "zod";
import {
  type CheckResult,
  checkResultSchema,
  checksOfferedSchema,
  type CheckTold,
  checkToldSchema,
} from "#src/commands/check/dalboCheck.contract.ts";

/** What a scenario's made-up checks program does, step by step (slice-003a4): written to its repo as `checks.json`, and read there. */

const wordSchema = defaultBranded("WordHeard", z.string()).schema();
export type WordHeard = Inferred<typeof wordSchema>;
export const wordHeard = wordSchema.parse.bind(wordSchema);
/** Each start's words, as the program was given them. */
export const wordsHeardSchema = z.array(wordSchema);
export type WordsHeard = Inferred<typeof wordsHeardSchema>;

/** A line that's no line of the contract's: one a newer program might tell, or one that breaks it. */
const oddLineSchema = z.strictObject({
  is: z.enum(["begins", "tea-was-made"]),
  runs: z.array(wordSchema).max(0).optional(),
  leavesOut: z.array(wordSchema).optional(),
  cache: z.literal("none").optional(),
});

const doesSchema = z.discriminatedUnion("does", [
  z.strictObject({ does: z.literal("tells"), line: z.union([checkToldSchema, oddLineSchema]) }),
  z.strictObject({ does: z.literal("says"), words: shownWordsSchema }),
  z.strictObject({
    does: z.literal("writes"),
    path: filePathSchema,
    words: shownWordsSchema,
  }),
  /** It has begun, and goes on once the scenario lets it: by files beside where its words are kept. */
  z.strictObject({ does: z.literal("waits-to-go-on") }),
  /** Goes on once its run's beginning is in the log of runs. */
  z.strictObject({ does: z.literal("waits-to-be-kept") }),
  /** Nothing more can be added to that log. */
  z.strictObject({ does: z.literal("closes-the-log") }),
  z.strictObject({ does: z.literal("kills"), whom: z.enum(["dalbo", "itself"]) }),
]);
export type Does = Inferred<typeof doesSchema>;

export const storySchema = z.strictObject({
  offers: checksOfferedSchema,
  /** Outside the repo: where each start's words are kept. */
  heard: filePathSchema,
  /** The log of runs dalbo keeps. */
  log: filePathSchema,
  steps: z.array(doesSchema),
  exits: exitCodeSchema,
});
/** What it does, and how it exits. */
export type Acts = Pick<Inferred<typeof storySchema>, "steps" | "exits">;

export const OFFERED = checksOfferedSchema.parse({
  before: ["next-edit", "review", "main", "next-day"],
  unlessTyped: "next-edit",
  reviewing: ["source-code", "docs"],
  checks: ["sizes", "naked-types", "scenarios"],
  places: [],
});

/** A check's result, as it is where nothing's said of it. */
export const resultOf = (
  given: Readonly<Partial<z.input<typeof checkResultSchema>>>,
): CheckResult =>
  checkResultSchema.parse({
    check: "sizes",
    place: "root",
    how: "passed",
    fromCache: false,
    tookMs: 1200,
    waitedMs: null,
    filesRead: null,
    ...given,
  });

const TOLD = z.array(checkToldSchema);
/** All that a whole run tells, every check passed: two stages, the second's one check having waited for workers. */
export const ALL_PASSED: readonly CheckTold[] = TOLD.parse([
  { is: "begins", runs: ["sizes", "naked-types", "scenarios"], leavesOut: [], cache: "none" },
  { is: "stage-began", stage: "static", runs: ["sizes", "naked-types"] },
  { is: "check-ended", result: resultOf({ filesRead: "a1".repeat(32) }) },
  { is: "check-ended", result: resultOf({ check: "naked-types", filesRead: "b2".repeat(32) }) },
  { is: "stage-ended", stage: "static", passed: true, failed: [] },
  { is: "stage-began", stage: "tests", runs: ["scenarios"] },
  {
    is: "check-ended",
    result: resultOf({ check: "scenarios", place: "dalbo", tookMs: 9000, waitedMs: 7000 }),
  },
  { is: "stage-ended", stage: "tests", passed: true, failed: [] },
  { is: "ended", passed: true },
]);

export const tells = (line: CheckTold): Does => ({ does: "tells", line });
