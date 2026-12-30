import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { agentSchema, FACTS, TEN_SECONDS } from "dalbo-facts";
import { factOf, NODE_TIMING, READING_CASES } from "dalbo-facts/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
  type SqliteFile,
  sqliteFileSchema,
} from "dalbo-store-sqlite";

/** SQLite's kinds read in one transaction, and its rows by id (slice-033c, Designs 3 and 4). */

const ME = agentSchema.parse("agent-a");
const opened = (file: SqliteFile) =>
  openSqliteStore(DALBO_SQLITE, file, ME, TEN_SECONDS, NODE_TIMING);

const freshlyOpened = () => Promise.resolve(opened(sqliteFileSchema.parse(":memory:")));
describe("SQLite", () => {
  it.each(READING_CASES)("$says", async ({ tried }) => {
    // Arrange, Act
    const { found, wanted } = await tried(freshlyOpened);

    // Assert
    expect(found).toStrictEqual(wanted);
  });
});

describe("SQLite, another connection changing it between two kinds", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("reads both as they stood when the first was", async () => {
    // Arrange
    const file = sqliteFileSchema.parse(join(tempFolder("dalbo-sqlite-"), "dalbo-db.sqlite"));
    makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
    await using store = opened(file);
    await store.write([factOf("repoNamed", {}), factOf("agentAdded", {})]);
    using other = new DatabaseSync(file);
    const parse = FACTS.repoNamed.parse.bind(FACTS.repoNamed);
    vi.spyOn(FACTS.repoNamed, "parse").mockImplementation((row) => {
      other.exec("DELETE FROM agent_added");
      return parse(row);
    });

    // Act
    const read = await store.readTogether(["repoNamed", "agentAdded"]);
    const left = await store.list("agentAdded");

    // Assert
    expect(read.list("agentAdded")).toHaveLength(1);
    expect(left).toHaveLength(0);
  });
});

describe("SQLite's rows looked at again by id", () => {
  it("are those it has of the ids asked, and no other", async () => {
    // Arrange
    await using store = await freshlyOpened();
    await store.write([factOf("repoNamed", {}), factOf("agentAdded", {})]);
    const names = await store.list("repoNamed");
    const ids = new Set(names.map(({ id }) => id));

    // Act
    const found = await store.everyRowOf("repoNamed", ids);
    const none = await store.everyRowOf("agentAdded", ids);

    // Assert
    expect(names).toHaveLength(1);
    expect(found).toStrictEqual(names);
    expect(none).toStrictEqual([]);
  });
});
