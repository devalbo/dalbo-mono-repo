import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { allText, oneOf, orNull, textOrNull } from "./columns.ts";
import { LAND_OUTCOMES, MERGE_OUTCOMES, MERGE_STAGES, STAGE_STATES } from "./mergeSchema.ts";

/** The SQLite tables for a merge check's progress (mergeSchema.ts). */
export const mergeAttempt = sqliteTable(
  "merge_attempt",
  {
    id: text().primaryKey(),
    author: text(),
    repo: text().notNull(),
    branches: text().notNull(),
    message: text().notNull(),
    onto: text(),
    tips: text(),
    attempt: integer(),
    at: text().notNull(),
  },
  (t) => [
    check("merge_attempt_texts", allText([t.id, t.repo, t.branches, t.message, t.at])),
    check("merge_attempt_author", textOrNull(t.author)),
    check("merge_attempt_onto", textOrNull(t.onto)),
    check("merge_attempt_tips", textOrNull(t.tips)),
    check(
      "merge_attempt_attempt",
      orNull(t.attempt, sql`typeof(${t.attempt}) = 'integer' AND ${t.attempt} >= 1`),
    ),
    index("merge_attempt_by_repo").on(t.repo),
  ],
);

export const mergeStage = sqliteTable(
  "merge_stage",
  {
    id: text().primaryKey(),
    author: text(),
    attempt: text().notNull(),
    stage: text({ enum: MERGE_STAGES }).notNull(),
    state: text({ enum: STAGE_STATES }).notNull(),
    run: text(),
    detail: text(),
    at: text().notNull(),
  },
  (t) => [
    check("merge_stage_texts", allText([t.id, t.attempt, t.at])),
    check("merge_stage_author", textOrNull(t.author)),
    check("merge_stage_stage", oneOf(t.stage, MERGE_STAGES)),
    check("merge_stage_state", oneOf(t.state, STAGE_STATES)),
    check("merge_stage_run", textOrNull(t.run)),
    check("merge_stage_detail", textOrNull(t.detail)),
    index("merge_stage_by_attempt").on(t.attempt),
  ],
);

export const mergeEnded = sqliteTable(
  "merge_ended",
  {
    id: text().primaryKey(),
    author: text(),
    attempt: text().notNull(),
    outcome: text({ enum: MERGE_OUTCOMES }).notNull(),
    error: text(),
    merge: text(),
    record: text(),
    at: text().notNull(),
  },
  (t) => [
    check("merge_ended_texts", allText([t.id, t.attempt, t.at])),
    check("merge_ended_author", textOrNull(t.author)),
    check("merge_ended_outcome", oneOf(t.outcome, MERGE_OUTCOMES)),
    check("merge_ended_error", textOrNull(t.error)),
    check("merge_ended_merge", textOrNull(t.merge)),
    check("merge_ended_record", textOrNull(t.record)),
    index("merge_ended_by_attempt").on(t.attempt),
  ],
);

export const mergeLanded = sqliteTable(
  "merge_landed",
  {
    id: text().primaryKey(),
    author: text(),
    repo: text().notNull(),
    attempt: text(),
    outcome: text({ enum: LAND_OUTCOMES }).notNull(),
    error: text(),
    main: text(),
    at: text().notNull(),
  },
  (t) => [
    check("merge_landed_texts", allText([t.id, t.repo, t.at])),
    check("merge_landed_author", textOrNull(t.author)),
    check("merge_landed_attempt", textOrNull(t.attempt)),
    check("merge_landed_outcome", oneOf(t.outcome, LAND_OUTCOMES)),
    check("merge_landed_error", textOrNull(t.error)),
    check("merge_landed_main", textOrNull(t.main)),
  ],
);

/** Each merge fact type's table. */
export const MERGE_TABLES = { mergeAttempt, mergeStage, mergeEnded, mergeLanded } as const;
