import { readdir, writeFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import {
  everyEvoluStore,
  evoluAuthorsIn,
  evoluFileOf,
  openEvoluReader,
  DALBO_EVOLU,
} from "dalbo-store-evolu";
import { devParityStore } from "#src/facts/devParityStore.ts";
import { saidAs, sqliteInMemory } from "#shared-test/saidAs.ts";
import { evoluAlone, freshStores, sqliteAs } from "#tests/helpers/sets/parityStores.ts";
import { whyOf, FACTS, type DalboFacts, type FactId, agentSchema } from "dalbo-facts";
import { idOf, memoryStore, type Row, sliceAddedFact } from "dalbo-facts/shared-test";
import { othersOf } from "dalbo-store-evolu/shared-test";
import { AGENT_A, gapsOf, openAs } from "./opened.ts";

const AGENT_B = agentSchema.parse("agent-b");

/** Gaps in the order of their ids, to compare whatever order they came in. */
const byGapId = <G extends { readonly id: FactId }>(gaps: readonly G[]): readonly G[] =>
  gaps.toSorted((a, b) => a.id.localeCompare(b.id));

const emptyRows = () => new Map<FactId, Row<DalboFacts>>();
const inMemory = (rows: Map<FactId, Row<DalboFacts>>) =>
  saidAs("evolu", memoryStore(FACTS, rows, AGENT_A));

/** DevParityStore over three stores in memory, and each of them to write alone. */
const over = () => {
  const [sqlite, own, other] = [emptyRows(), emptyRows(), emptyRows()];
  const store = inMemory;
  const others = othersOf([store(other)]);
  return {
    parity: devParityStore({
      sqlite: sqliteInMemory(sqlite, AGENT_A),
      // Evolu as its open gives it: the author's own database, and every other's read with it.
      evolu: everyEvoluStore(store(own), others),
      json: null,
    }),
    sqlite: store(sqlite),
    own: store(own),
    other: store(other),
  };
};

describe("DevParityStore over stores in memory", () => {
  it("writes to SQLite and the author's own Evolu, and lists when they agree", async () => {
    // Arrange
    const { parity, own, other } = over();

    // Act, Assert
    await expect(parity.write([sliceAddedFact()])).resolves.toMatchObject({
      written: 1,
      skipped: 0,
    });
    await expect(own.list("sliceAdded")).resolves.toHaveLength(1);
    await expect(other.list("sliceAdded")).resolves.toHaveLength(0);
    const rows = await parity.list("sliceAdded");
    expect(rows.map((row) => row.id)).toStrictEqual([idOf(sliceAddedFact(), AGENT_A)]);
  });

  it("compares SQLite with every author's Evolu together, naming each gap each way", async () => {
    // Arrange
    const { parity, sqlite, other } = over();
    await other.write([sliceAddedFact()]);
    await sqlite.write([sliceAddedFact()]);

    // Act, Assert
    await expect(gapsOf(parity)).resolves.toStrictEqual([]);

    // Arrange
    const onlyOther = sliceAddedFact({ sliceId: "slice-003" });
    await other.write([onlyOther]);
    const onlySqlite = sliceAddedFact({ sliceId: "slice-002" });
    await sqlite.write([onlySqlite]);

    // Act, Assert
    const gaps = await gapsOf(parity);
    expect(gaps).toStrictEqual([
      { type: "sliceAdded", id: idOf(onlySqlite, AGENT_A), missingFrom: "evolu" },
      { type: "sliceAdded", id: idOf(onlyOther, AGENT_A), missingFrom: "sqlite" },
    ]);
  });
});

describe("DevParityStore over stores in memory: a write refused, and one exclusive", () => {
  it("says which store refused a write, in the refusal's own words", async () => {
    // Arrange
    const rows = emptyRows();
    const { own } = over();
    const refusing = { ...own, write: () => Promise.reject(new Error("disk full")) };
    const sqlite = sqliteInMemory(rows, AGENT_A);

    // Act, Assert
    await expect(
      devParityStore({ sqlite, evolu: refusing, json: null }).write([sliceAddedFact()]),
    ).rejects.toThrow("evolu didn't take them (disk full)");
    // Under the hold, Evolu's refusal undoes SQLite's write: nothing is written (V10).
    expect(rows.size).toBe(0);
    expect(whyOf("gone")).toBe("gone");
  });

  it("runs an exclusive body under SQLite's lock, and closes every store", async () => {
    // Arrange
    const { parity } = over();

    // Act, Assert
    await expect(parity.exclusive(() => Promise.resolve(7))).resolves.toBe(7);
    await parity[Symbol.asyncDispose]();
  });
});

/** The gaps found by a store opened on `stores`, and closed. */
const gapsSeen = async (stores: Awaited<ReturnType<typeof freshStores>>) => {
  const parity = await openAs(stores)(AGENT_A);
  const gaps = await gapsOf(parity);
  await parity[Symbol.asyncDispose]();
  return gaps;
};

describe("DevParityStore on the real stores", () => {
  it("throws for a fact in SQLite alone, one in an Evolu database alone, and one under another author", async () => {
    // Arrange
    const stores = await freshStores();
    const sqlite = sqliteAs(stores.sqliteFile, AGENT_A);
    await sqlite.write([sliceAddedFact()]);
    await sqlite[Symbol.asyncDispose]();

    // Act, Assert
    const gaps = await gapsSeen(stores);
    expect(gaps).toStrictEqual([
      { type: "sliceAdded", id: idOf(sliceAddedFact(), AGENT_A), missingFrom: "evolu" },
    ]);

    // Arrange
    const onlyEvolu = sliceAddedFact({ sliceId: "slice-002" });
    const other = await evoluAlone(stores.evoluFolder, AGENT_B);
    await other.write([sliceAddedFact(), onlyEvolu]);
    await other[Symbol.asyncDispose]();

    // Act, Assert
    // The same words by agent-a and agent-b are two rows, each its author's (slice-003a2a, Design 3):
    // agent-a's isn't in Evolu, agent-b's isn't in SQLite.
    const both = await gapsSeen(stores);
    expect(byGapId(both)).toStrictEqual(
      byGapId([
        { type: "sliceAdded", id: idOf(onlyEvolu, AGENT_B), missingFrom: "sqlite" },
        { type: "sliceAdded", id: idOf(sliceAddedFact(), AGENT_B), missingFrom: "sqlite" },
        { type: "sliceAdded", id: idOf(sliceAddedFact(), AGENT_A), missingFrom: "evolu" },
      ]),
    );

    // Arrange
    // One id held under two authors, as rows kept with their ids can be: its authors differ
    // (cl-rp1's finding 8 on slice-002a).
    const kept = sqliteAs(stores.sqliteFile, AGENT_A);
    const theirs = { id: idOf(onlyEvolu, AGENT_B), author: AGENT_A, fact: onlyEvolu };
    await kept.keep([theirs]);
    await kept[Symbol.asyncDispose]();

    // Act, Assert
    const after = await gapsSeen(stores);
    expect(after).toContainEqual({
      type: "sliceAdded",
      id: idOf(onlyEvolu, AGENT_B),
      missingFrom: "neither",
    });
  });
});

describe("DevParityStore on the real stores: another author's database", () => {
  it("reads another author's database without writing it, and leaves the working folder", async () => {
    // Arrange
    const stores = await freshStores();
    const here = process.cwd();
    const theirs = await evoluAlone(stores.evoluFolder, AGENT_B);
    await theirs[Symbol.asyncDispose]();
    const reader = await openEvoluReader(DALBO_EVOLU, {
      folder: stores.evoluFolder,
      author: AGENT_B,
    });

    // Act, Assert
    await expect(reader.write([sliceAddedFact()])).rejects.toThrow(
      "agent-b's Evolu database is open to read: it's never written",
    );

    // Arrange
    const row = { id: idOf(sliceAddedFact(), AGENT_A), author: AGENT_B, fact: sliceAddedFact() };

    // Act, Assert
    await expect(reader.keep([row])).rejects.toThrow(
      "agent-b's Evolu database is open to read: it's never written",
    );
    await expect(reader.exclusive(() => Promise.resolve("ran"))).resolves.toBe("ran");
    await reader[Symbol.asyncDispose]();

    // Act
    const parity = await openAs(stores)(AGENT_A);
    await parity[Symbol.asyncDispose]();

    // Assert
    expect(process.cwd()).toBe(here);
  });
});

describe("DevParityStore on the real stores: an author with no database", () => {
  it("leaves out an author with a secret and no database, making no file for them", async () => {
    // Arrange
    const stores = await freshStores();
    const own = await evoluAlone(stores.evoluFolder, AGENT_A);
    await own[Symbol.asyncDispose]();
    const ghost = agentSchema.parse("agent-ghost");
    await writeFile(`${stores.evoluFolder}/authors/agent-ghost.secret`, "x".repeat(43));
    await writeFile(`${stores.evoluFolder}/authors/notes.txt`, "not a secret");

    // Act
    const parity = await openAs(stores)(AGENT_A);

    // Assert
    await expect(parity.list("sliceAdded")).resolves.toStrictEqual([]);
    await parity[Symbol.asyncDispose]();
    await expect(evoluFileOf(stores.evoluFolder, ghost)).resolves.toBeNull();
    const names = await readdir(stores.evoluFolder);
    expect(names.filter((name) => name.includes("ghost"))).toStrictEqual([]);
  });
});

describe("an author's Evolu database, found by its name", () => {
  it("is none, for any author, in a folder no author has opened", async () => {
    // Arrange
    const stores = await freshStores();

    // Act, Assert
    await expect(evoluAuthorsIn(stores.evoluFolder)).resolves.toStrictEqual([]);
  });

  it("is the author's own, not one whose name only begins with theirs", async () => {
    // Arrange
    const stores = await freshStores();
    const longer = await evoluAlone(stores.evoluFolder, agentSchema.parse("cl-vk7"));
    await longer[Symbol.asyncDispose]();

    // Act, Assert
    await expect(evoluFileOf(stores.evoluFolder, agentSchema.parse("cl"))).resolves.toBeNull();
    await expect(evoluFileOf(stores.evoluFolder, agentSchema.parse("cl-vk7"))).resolves.toMatch(
      /\/dalbo-db-cl-vk7-[\w-]{22}\.db$/u,
    );
  });
});
