/**
 * slice-012f's contract as code (its contract.md on `records`, answers 1 to 43): the shapes the migration takes and
 * gives, compiled and nothing more (answer 43). The bodies are the builder's; the names and shapes are the contract's.
 */
import { z } from "zod";
import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import {
  agentNameSchema,
  blobSchema,
  commitSchema,
  slikFreeTextSchema,
  slikNumberSchema,
  timestampSchema,
} from "../../src/facts/kinds/brands.ts";
import { SLIK_RELATIONS } from "../../src/facts/kinds/sliks.ts";
import {
  type FilePath,
  filePathSchema,
  fileTextSchema,
  type Context,
} from "../../src/adapters/ports.ts";
import type { RelayAddress } from "../../src/facts/relayAddress.ts";
import type { AgentName } from "../../src/facts/kinds/brands.ts";
import type { CommandResult } from "../../src/commands/result.ts";

/** A clanker's full name as `agents.json` gives it (`clanker-d-albo1`); answer 11. */
export const agentFullNameSchema = defaultBranded("AgentFullName", z.string().min(1)).schema();
export type AgentFullName = Inferred<typeof agentFullNameSchema>;

/** The words a time was placed from, as written in the box. */
export const writtenWordsSchema = defaultBranded("WrittenWords", z.string().min(1)).schema();
export type WrittenWords = Inferred<typeof writtenWordsSchema>;

/** A box's line, whole, as the report quotes it. */
export const reportedLineSchema = defaultBranded("ReportedLine", z.string()).schema();
export type ReportedLine = Inferred<typeof reportedLineSchema>;

/** One agent of `scripts/migrate-boxes/agents.json`, until item 148 (round 5, 18). */
export const migrationAgentSchema = z
  .object({ short: agentNameSchema, full: agentFullNameSchema })
  .strict();
export type MigrationAgent = Inferred<typeof migrationAgentSchema>;

/** Why a rendered message file may differ from the box's, a closed list (answer 18); any other fails. */
export const MIGRATION_DIFFERENCE_WHY = [
  "header-rewrapped",
  "relation-word-stored",
  // a list or range, or a target with no writer, written a target a tag (answer 41)
  "targets-spelled-out",
  // a `;` note or `from`, kept in the `header` line, not the message
  "header-note-in-report",
  "superseded-by-added",
  "whitespace",
  // whom it's to written in another order than the page's byte order, or `→ nobody` rendered `no one`: compared as a
  // set, so only its order on the page differs (answer 60, Q4)
  "to-in-byte-order",
  // the same relations, words and targets, rendered in the order their rows were made, one having waited a round
  // (answer 61, Q12)
  "relations-in-row-order",
] as const;

/** What a run is given: the boxes at a named commit, read through `Code`, never the live folder. */
export const migrationRunInputSchema = z.object({
  // DALBO_CLANKER's: a clanker runs it as itself, its own box and inbox
  author: agentNameSchema,
  commit: commitSchema,
  // until item 148
  agents: z.array(migrationAgentSchema).min(1),
});
export type MigrationRunInput = Inferred<typeof migrationRunInputSchema>;

export const slikKeySchema = z.object({ writer: agentNameSchema, number: slikNumberSchema });

/**
 * A staged row, one a line of `<folder>/<author>.rows.jsonl`, by key's order, no fact id (answers 68, 70): a message
 * (`slikWritten`, its `slikAddressedTo` folded into `to`, sorted, `nobody` as none), a relation, a seen (the inbox line
 * that first read it; devalbo's with no path, line 0). Read back as the folder's store, each is the rows it stands for.
 */
export const stagedRowSchema = z.discriminatedUnion("kind", [
  z
    .object({
      kind: z.literal("message"),
      key: slikKeySchema.strict(),
      path: filePathSchema,
      line: z.literal(0),
      atTime: timestampSchema,
      text: slikFreeTextSchema,
      to: z.array(agentNameSchema),
    })
    .strict(),
  z
    .object({
      kind: z.literal("relation"),
      key: z
        .object({
          message: slikKeySchema.strict(),
          relation: z.enum(SLIK_RELATIONS),
          target: slikKeySchema.strict(),
        })
        .strict(),
      path: filePathSchema,
      line: z.literal(0),
      atTime: timestampSchema,
    })
    .strict(),
  z
    .object({
      kind: z.literal("seen"),
      key: z.object({ message: slikKeySchema.strict(), reader: agentNameSchema }).strict(),
      path: filePathSchema.nullable(),
      line: z.int().min(0),
      atTime: timestampSchema,
    })
    .strict(),
]);
export type StagedRow = Inferred<typeof stagedRowSchema>;

/** The rules a time not read whole is placed by (Design 1): data in the report, the rules themselves the builder's. */
export const timePlacingRuleSchema = z.enum([
  "window",
  "window-after-line-before",
  "day",
  "day-after-line-before",
  "about",
]);

export const MIGRATION_LISTED_WHY = [
  "header-unread",
  "target-not-found",
  "no-box-here",
  "not-to-me",
  "not-a-message",
  "no-answer",
  "reads-nothing",
] as const;

/** The refusals an `unmapped` line stands in for (answer 67): what the grammar, the rules or the reasons can't map. */
export const MIGRATION_UNMAPPED_INSTEAD = [
  "FORM_UNKNOWN",
  "TIME_UNPLACED",
  "DIFFERENCE_UNLISTED",
] as const;

/** The report: one JSON line each (cl-rv1's 5), its page rendered from them; the verifier asserts on these. */
export const migrationReportLineSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("run"),
    author: agentNameSchema,
    commit: commitSchema,
    at: timestampSchema,
  }),
  z.object({
    kind: z.literal("counts"),
    box: agentNameSchema,
    files: z.int().min(0),
    // held
    rows: z.int().min(0),
    // by this run
    written: z.int().min(0),
    listed: z.int().min(0),
    relationsNamed: z.int().min(0),
    relationRows: z.int().min(0),
    waiting: z.int().min(0),
    inboxLines: z.int().min(0),
    linesSeen: z.int().min(0),
    seens: z.int().min(0),
  }),
  z.object({ kind: z.literal("header"), message: slikKeySchema, whole: fileTextSchema }),
  z.object({
    kind: z.literal("placed"),
    message: slikKeySchema,
    reader: agentNameSchema,
    at: timestampSchema,
    rule: timePlacingRuleSchema,
    words: writtenWordsSchema,
  }),
  z.object({
    kind: z.literal("listed"),
    why: z.enum(MIGRATION_LISTED_WHY),
    path: filePathSchema,
    line: reportedLineSchema,
    // what's said of one message among several, counted in neither total; false for a line listed for its fate
    // (answers 57, 60 Q8)
    forTheRecord: z.boolean(),
  }),
  z.object({ kind: z.literal("waiting"), on: agentNameSchema, message: slikKeySchema }),
  z.object({
    kind: z.literal("difference"),
    why: z.enum(MIGRATION_DIFFERENCE_WHY),
    path: filePathSchema,
    was: blobSchema,
    rendered: blobSchema,
  }),
  // what can't be mapped, kept whole and never guessed into a row, accepted by name (answer 67): the file, its line
  // (0 for a whole header), the text as written, byte for byte, and the refusal it stands in for
  z.object({
    kind: z.literal("unmapped"),
    path: filePathSchema,
    line: z.int().min(0),
    text: fileTextSchema,
    instead: z.enum(MIGRATION_UNMAPPED_INSTEAD),
  }),
]);
export type MigrationReportLine = Inferred<typeof migrationReportLineSchema>;

/** What `migrateBoxes --gate` holds, each a condition of its own (answer 37). */
export const MIGRATION_GATE_CONDITIONS = [
  // the five boxes' authors and devalbo, each a report
  "every-author-reported",
  // every last run at one commit
  "one-commit",
  // answer 10's identities, each box
  "counts-hold",
  // each author's last run has waiting: 0
  "nothing-waiting",
  // every difference's why from MIGRATION_DIFFERENCE_WHY
  "differences-allowed",
  // no message listed header-unread
  "every-header-read",
  // no unmapped line that sliks/migration/accepted.json doesn't name (answer 67)
  "unmapped-accepted",
  // the rows the sitting wrote, by key and field, are the staged folder's, no more and no fewer; held, nothing written
  // yet, while the store holds no row of a staged author (answers 68, 69)
  "rows-as-staged",
] as const;

/** Why devalbo accepts an `unmapped` line, in their words (answer 67). */
export const acceptedBecauseSchema = defaultBranded("AcceptedBecause", z.string().min(1)).schema();
export type AcceptedBecause = Inferred<typeof acceptedBecauseSchema>;

/** `sliks/migration/accepted.json` in the JSON root, devalbo's: each `unmapped` line accepted, by path and line, with why. */
export const migrationAcceptedSchema = z.array(
  z.object({ path: filePathSchema, line: z.int().min(0), because: acceptedBecauseSchema }).strict(),
);
export type MigrationAccepted = Inferred<typeof migrationAcceptedSchema>;
export const migrationGateConditionSchema = z.enum(MIGRATION_GATE_CONDITIONS);
/** `rows-as-staged`'s note while the store holds no row of a staged author (answer 69). */
export const NOTHING_WRITTEN_YET = "nothing written yet";
/** One line of the gate's answer: a condition held, or failed naming whose and which line (round 7, 25). */
export const migrationGateLineSchema = z.discriminatedUnion("held", [
  // a note where it's held by nothing to compare: `nothing written yet` (answer 69)
  z.object({
    held: z.literal(true),
    condition: migrationGateConditionSchema,
    note: z.literal(NOTHING_WRITTEN_YET).optional(),
  }),
  z.object({
    held: z.literal(false),
    condition: migrationGateConditionSchema,
    author: agentNameSchema,
    line: reportedLineSchema,
  }),
]);
export type MigrationGateLine = Inferred<typeof migrationGateLineSchema>;
/** What a run is given: the contract's input, and the relay its guard probes (answer 58), `DALBO_RELAY` if null. */
export interface MigrationRun extends MigrationRunInput {
  readonly relay: RelayAddress | null;
  /** `--stage <folder>`: its rows staged there, no store opened, no relay probed (answer 68); a store's run without. */
  readonly stage?: FilePath | null;
}

/** What the gate is given: who runs it, the authors whose reports it reads, the relay its guard probes (answer 60). */
export interface MigrationGateRun {
  readonly author: AgentName;
  readonly agents: readonly MigrationAgent[];
  readonly relay: RelayAddress | null;
  /** `--gate --stage <folder>`: the folder's reports, and the store's rows against its staged ones (answers 68, 70). */
  readonly stage?: FilePath | null;
}

/** `migrateBoxes --gate`: reads every author's report under the JSON store's root, writes nothing but its run. */
export type MigrationGate = (
  ctx: Context,
  from: FilePath,
  run: MigrationGateRun,
) => Promise<CommandResult<readonly MigrationGateLine[]>>;

/** The one entry point, run in `from`; reads through `ctx.code`, writes through dalbo's store code (answer 60, Q1). */
export type MigrateBoxes = (
  ctx: Context,
  from: FilePath,
  run: MigrationRun,
) => Promise<CommandResult<readonly MigrationReportLine[]>>;
