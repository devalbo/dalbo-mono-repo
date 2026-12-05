import { sql } from "drizzle-orm";
import { check, index, integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { RUN_SOURCES } from "../schemas/history.ts";
import { allText, isCount, isText, oneOf, orNull } from "./columns.ts";
import { COORD_TABLES } from "./coordTables.ts";
import { MERGE_TABLES } from "./mergeTables.ts";
import { SLOT_TABLES } from "./slotTables.ts";
import { FACT_CHECK_STATUSES, RUN_OUTCOMES } from "./schema.ts";

/**
 * The SQLite store's tables, one per fact type (schema.ts), with the same fields plus `id` and
 * `author`. Drizzle has no STRICT tables, so each column's type is a CHECK as well: SQLite itself
 * refuses a row the fact's schema would.
 */
export const runStarted = sqliteTable(
  "run_started",
  {
    id: text().primaryKey(),
    author: text(),
    repo: text().notNull(),
    at: text().notNull(),
    source: text({ enum: RUN_SOURCES }).notNull(),
    machine: text().notNull(),
    worktree: text().notNull(),
    commit: text().notNull(),
    pid: integer().notNull(),
    owner: text().notNull(),
    targets: text().notNull(),
    force: integer({ mode: "boolean" }).notNull(),
  },
  (t) => [
    check(
      "run_started_texts",
      allText([t.id, t.repo, t.at, t.machine, t.worktree, t.commit, t.owner, t.targets]),
    ),
    check("run_started_author", orNull(t.author, isText(t.author))),
    check("run_started_source", oneOf(t.source, RUN_SOURCES)),
    check("run_started_pid", isCount(t.pid)),
    check("run_started_force", sql`${t.force} IN (0, 1)`),
    index("run_started_by_repo").on(t.repo),
  ],
);

export const runEnded = sqliteTable(
  "run_ended",
  {
    id: text().primaryKey(),
    author: text(),
    run: text().notNull(),
    at: text().notNull(),
    outcome: text({ enum: RUN_OUTCOMES }).notNull(),
    error: text(),
    tasks: integer().notNull(),
    cached: integer().notNull(),
    savedMs: integer(),
  },
  (t) => [
    check("run_ended_texts", allText([t.id, t.run, t.at])),
    index("run_ended_by_run").on(t.run),
    check("run_ended_author", orNull(t.author, isText(t.author))),
    check("run_ended_outcome", oneOf(t.outcome, RUN_OUTCOMES)),
    check("run_ended_error", orNull(t.error, isText(t.error))),
    check("run_ended_tasks", isCount(t.tasks)),
    check("run_ended_cached", isCount(t.cached)),
    check("run_ended_saved_ms", orNull(t.savedMs, isCount(t.savedMs))),
  ],
);

export const taskRun = sqliteTable(
  "task_run",
  {
    id: text().primaryKey(),
    author: text(),
    repo: text().notNull(),
    run: text(),
    at: text().notNull(),
    startedAt: text(),
    project: text().notNull(),
    task: text().notNull(),
    ms: integer().notNull(),
    cached: integer({ mode: "boolean" }).notNull(),
    status: text().notNull(),
    source: text({ enum: RUN_SOURCES }).notNull(),
    machine: text().notNull(),
    worktree: text().notNull(),
    commit: text().notNull(),
    checkStatus: text({ enum: FACT_CHECK_STATUSES }),
    exceptions: integer(),
    realMs: integer(),
  },
  (t) => [
    check("task_run_texts", allText([t.id, t.repo, t.at, t.project, t.task, t.status])),
    index("task_run_by_repo").on(t.repo),
    check("task_run_where", allText([t.machine, t.worktree, t.commit])),
    check("task_run_author", orNull(t.author, isText(t.author))),
    check("task_run_run", orNull(t.run, isText(t.run))),
    index("task_run_by_run").on(t.run),
    check("task_run_ms", isCount(t.ms)),
    check("task_run_cached", sql`${t.cached} IN (0, 1)`),
    check("task_run_source", oneOf(t.source, RUN_SOURCES)),
    check(
      "task_run_check_status",
      orNull(t.checkStatus, oneOf(t.checkStatus, FACT_CHECK_STATUSES)),
    ),
    check("task_run_exceptions", orNull(t.exceptions, isCount(t.exceptions))),
    check("task_run_real_ms", orNull(t.realMs, isCount(t.realMs))),
    check("task_run_started_at", orNull(t.startedAt, isText(t.startedAt))),
  ],
);

export const taskCount = sqliteTable(
  "task_count",
  {
    id: text().primaryKey(),
    author: text(),
    taskRun: text().notNull(),
    counter: text().notNull(),
    value: real().notNull(),
  },
  (t) => [
    check("task_count_texts", allText([t.id, t.taskRun, t.counter])),
    index("task_count_by_task_run").on(t.taskRun),
    check("task_count_author", orNull(t.author, isText(t.author))),
    check("task_count_value", sql`typeof(${t.value}) IN ('integer', 'real')`),
  ],
);

export const smell = sqliteTable(
  "smell",
  {
    id: text().primaryKey(),
    author: text(),
    taskRun: text().notNull(),
    file: text().notNull(),
    rule: text().notNull(),
    line: integer(),
    column: integer(),
    value: integer(),
    message: text().notNull(),
  },
  (t) => [
    check("smell_texts", allText([t.id, t.taskRun, t.file, t.rule, t.message])),
    check("smell_author", orNull(t.author, isText(t.author))),
    check("smell_line", orNull(t.line, isCount(t.line))),
    check("smell_column", orNull(t.column, isCount(t.column))),
    check("smell_value", orNull(t.value, isCount(t.value))),
    index("smell_by_task_run").on(t.taskRun),
  ],
);

/** Each fact type's table. */
export const TABLES = {
  runStarted,
  runEnded,
  taskRun,
  taskCount,
  smell,
  ...COORD_TABLES,
  ...SLOT_TABLES,
  ...MERGE_TABLES,
} as const;
