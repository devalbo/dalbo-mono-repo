import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { getTableColumns } from "drizzle-orm";
import { getTableConfig } from "drizzle-orm/sqlite-core";
import { describe, expect, it } from "vitest";
import { FACT_SCHEMAS, FACT_TYPES } from "../../../src/facts/schema.ts";
import { openSqliteStore } from "../../../src/facts/sqliteStore.ts";
import { TABLES } from "../../../src/facts/tables.ts";
import { taskRunFact } from "../../helpers/factStoreContract.ts";
import { factStoreContract } from "../../helpers/factStoreContract.ts";

const freshFile = async (): Promise<string> =>
  join(await mkdtemp(join(tmpdir(), "dalbo-sqlite-")), "facts.sqlite");

factStoreContract("sqlite", async () => {
  const file = await freshFile();
  return (author) => Promise.resolve(openSqliteStore(file, author));
});

describe("the sqlite store's tables", () => {
  it.each(FACT_TYPES)("%s has the fact's fields, an id and an author, and nothing else", (type) => {
    expect(Object.keys(getTableColumns(TABLES[type])).toSorted()).toEqual(
      ["id", "author", ...Object.keys(FACT_SCHEMAS[type].shape)].toSorted(),
    );
  });

  it("checks every column's type, as the migration does", () => {
    for (const type of FACT_TYPES) {
      expect(getTableConfig(TABLES[type]).checks.length).toBeGreaterThanOrEqual(2);
    }
    expect(getTableConfig(TABLES.taskRun).checks.map((rule) => rule.name)).toContain("task_run_ms");
    expect(getTableConfig(TABLES.taskCount).checks.map((rule) => rule.name)).toEqual([
      "task_count_texts",
      "task_count_author",
      "task_count_value",
    ]);
  });
});

describe("the sqlite store's checks", () => {
  it("refuses, in SQLite itself, a row the fact's schema would", async () => {
    const file = await freshFile();
    await openSqliteStore(file, null).close();
    const raw = new DatabaseSync(file);
    const insert = (ms: number | string, source: string) => () =>
      raw
        .prepare(
          `INSERT INTO task_run (id, repo, at, project, task, ms, cached, status, source, machine, worktree, "commit")
           VALUES ('x', 'r', 'a', 'p', 't', ?, 0, 's', ?, 'm', 'w', 'c')`,
        )
        .run(ms, source);
    expect(insert(-1, "local")).toThrow(/CHECK constraint failed: task_run_ms/u);
    expect(insert("twelve", "local")).toThrow(/CHECK constraint failed: task_run_ms/u);
    expect(insert(1, "somewhere")).toThrow(/CHECK constraint failed: task_run_source/u);
    const ended = (outcome: string, cached: number) => () =>
      raw
        .prepare(
          `INSERT INTO run_ended (id, run, at, outcome, tasks, cached) VALUES ('y', 'r', 'a', ?, 1, ?)`,
        )
        .run(outcome, cached);
    expect(ended("aborted", 0)).toThrow(/CHECK constraint failed: run_ended_outcome/u);
    expect(ended("passed", -1)).toThrow(/CHECK constraint failed: run_ended_cached/u);
    const belief = (statement: string | null, confidence: string | null) => () =>
      raw
        .prepare(
          `INSERT INTO belief (id, repo, key, statement, confidence, at) VALUES ('z', 'r', 'k', ?, ?, 'a')`,
        )
        .run(statement, confidence);
    expect(belief("up", null)).toThrow(/CHECK constraint failed: belief_dropped/u);
    expect(belief("up", "sure")).toThrow(/CHECK constraint failed: belief_confidence/u);
    raw.close();
  });

  it("writes as no one when it has no author", async () => {
    const store = openSqliteStore(":memory:", null);
    await store.write([
      {
        type: "taskCount",
        taskRun: "r",
        counter: "errors",
        value: 2,
      },
    ]);
    expect((await store.list("taskCount"))[0]?.author).toBeNull();
    await store.close();
  });
});

describe("the sqlite store's exclusive section", () => {
  it("holds every other writer off until it ends", async () => {
    const file = await freshFile();
    const holder = openSqliteStore(file, "agent-a");
    const other = openSqliteStore(file, "agent-b", 20);
    await holder.exclusive(async () => {
      await holder.write([taskRunFact()]);
      await expect(other.write([taskRunFact({ task: "format" })])).rejects.toThrow(
        /begin immediate/u,
      );
    });
    expect(await other.write([taskRunFact({ task: "format" })])).toEqual({
      written: 1,
      skipped: 0,
    });
    expect(await holder.list("taskRun")).toHaveLength(2);
    await holder.close();
    await other.close();
  });

  it("keeps nothing it wrote when its body throws", async () => {
    const store = openSqliteStore(":memory:", null);
    await expect(
      store.exclusive(async () => {
        await store.write([taskRunFact()]);
        throw new Error("changed its mind");
      }),
    ).rejects.toThrow("changed its mind");
    expect(await store.list("taskRun")).toEqual([]);
    await store.close();
  });
});
