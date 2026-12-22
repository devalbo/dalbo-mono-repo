import { readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { factsOver } from "../../../src/adapters/facts.ts";
import { judgedAt, factsGiven } from "../../helpers/storeFiles.ts";
import { parityOver } from "../../../src/adapters/parity.ts";
import { everyEvoluStore } from "../../../src/facts/evoluReader.ts";
import { devParityStore } from "../../../src/facts/devParityStore.ts";
import { StoreParityError } from "../../../src/facts/parity/gaps.ts";
import { copiedOver, freshStores, type FreshStores } from "../../helpers/parityStores.ts";
import { StoreWriteError, whyOf } from "../../../src/facts/storeWriteError.ts";
import { evoluAuthorsIn, evoluFileOf, openEvoluReader } from "../../../src/facts/evoluReader.ts";
import { DALBO_EVOLU, type EvoluFolder, openEvoluStore } from "../../../src/facts/evoluStore.ts";
import { FACTS, type DalboFacts, type FactId } from "../../../src/facts/schema.ts";
import { type Agent, agentSchema } from "../../../src/facts/sliceSchema.ts";
import { DALBO_SQLITE, openSqliteStore } from "../../../src/facts/sqliteStore.ts";
import { type FactStore } from "../../../src/facts/store.ts";
import { idOf } from "../../helpers/idOf.ts";
import { factStoreContract } from "../../helpers/factStoreContract.ts";
import { heldOver, memoryStore, othersOf, type Row } from "../../helpers/memoryStore.ts";
import { sliceAddedFact } from "../../helpers/sliceFacts.ts";
import { failingCommitsIn, readOnly, refusingIn } from "../../helpers/storeFaults.ts";
import { NO_RELAY } from "../../helpers/parts.ts";
import { TEN_SECONDS } from "../../../src/facts/lockWait.ts";
import { nodeProcesses } from "../../../src/adapters/node.ts";

/** Nothing listens on port 9 (discard): each author's database keeps its own writes. */
const AGENT_A = agentSchema.parse("agent-a");
const AGENT_B = agentSchema.parse("agent-b");

const openAs =
  (stores: FreshStores) =>
  async (author: Agent): Promise<FactStore<DalboFacts>> =>
    parityOver(factsOver(factsGiven())).open(await judgedAt(stores.folder), {
      kind: "parity",
      author,
      relay: NO_RELAY,
      held: null,
    });

factStoreContract("DevParityStore", async () => {
  const stores = await freshStores();
  return {
    open: openAs(stores),
    // SQLite's trigger; Evolu refusing under the hold is slice-003a1's step 4.
    refusing: async (type) => {
      await (await openAs(stores)(AGENT_A))[Symbol.asyncDispose]();
      const lift = refusingIn(stores.sqliteFile, type);
      return () => {
        lift();
        return Promise.resolve();
      };
    },
  };
});

/** Gaps in the order of their ids, to compare whatever order they came in. */
const byGapId = <G extends { readonly id: FactId }>(gaps: readonly G[]): readonly G[] =>
  gaps.toSorted((a, b) => a.id.localeCompare(b.id));

/** The gaps a list throws, as type, slice, id and where each is missing. */
const gapsOf = async (store: FactStore<DalboFacts>) => {
  try {
    await store.list("sliceAdded");
  } catch (error) {
    if (error instanceof StoreParityError) {
      return error.gaps.map(({ type, id, missingFrom }) => ({ type, id, missingFrom }));
    }
    throw error;
  }
  return [];
};

const emptyRows = () => new Map<FactId, Row<DalboFacts>>();
const inMemory = (rows: Map<FactId, Row<DalboFacts>>) => memoryStore(FACTS, rows, AGENT_A);

/** DevParityStore over three stores in memory, and each of them to write alone. */
const over = () => {
  const [sqlite, own, other] = [emptyRows(), emptyRows(), emptyRows()];
  const store = inMemory;
  return {
    parity: devParityStore({
      sqlite: heldOver(store(sqlite), sqlite),
      // Evolu as its open gives it: the author's own database, and every other's read with it.
      evolu: everyEvoluStore(store(own), othersOf([store(other)])),
      json: null,
    }),
    sqlite: store(sqlite),
    own: store(own),
    other: store(other),
  };
};

describe("DevParityStore over stores in memory", () => {
  it("writes to SQLite and the author's own Evolu, and lists when they agree", async () => {
    const { parity, own, other } = over();
    expect(await parity.write([sliceAddedFact()])).toMatchObject({ written: 1, skipped: 0 });
    expect(await own.list("sliceAdded")).toHaveLength(1);
    expect(await other.list("sliceAdded")).toHaveLength(0);
    expect((await parity.list("sliceAdded")).map((row) => row.id)).toEqual([
      idOf(sliceAddedFact(), AGENT_A),
    ]);
  });

  it("compares SQLite with every author's Evolu together, naming each gap each way", async () => {
    const { parity, sqlite, other } = over();
    await other.write([sliceAddedFact()]);
    await sqlite.write([sliceAddedFact()]);
    expect(await gapsOf(parity)).toEqual([]);
    const onlyOther = sliceAddedFact({ sliceId: "slice-003" });
    await other.write([onlyOther]);
    const onlySqlite = sliceAddedFact({ sliceId: "slice-002" });
    await sqlite.write([onlySqlite]);
    expect(await gapsOf(parity)).toEqual([
      { type: "sliceAdded", id: idOf(onlySqlite, AGENT_A), missingFrom: "evolu" },
      { type: "sliceAdded", id: idOf(onlyOther, AGENT_A), missingFrom: "sqlite" },
    ]);
  });

  it("says which store refused a write, in the refusal's own words", async () => {
    const rows = emptyRows();
    const { own } = over();
    const refusing = { ...own, write: () => Promise.reject(new Error("disk full")) };
    const sqlite = heldOver(inMemory(rows), rows);
    await expect(
      devParityStore({ sqlite, evolu: refusing, json: null }).write([sliceAddedFact()]),
    ).rejects.toThrow("evolu didn't take them (disk full)");
    // Under the hold, Evolu's refusal undoes SQLite's write: nothing is written (V10).
    expect(rows.size).toBe(0);
    expect(whyOf("gone")).toBe("gone");
  });

  it("runs an exclusive body under SQLite's lock, and closes every store", async () => {
    const { parity } = over();
    expect(await parity.exclusive(() => Promise.resolve(7))).toBe(7);
    await parity[Symbol.asyncDispose]();
  });
});

/** An Evolu store of `author`'s own, written alone, on `folder`. */
const evoluAlone = (folder: EvoluFolder, author: Agent) =>
  openEvoluStore(DALBO_EVOLU, { folder, author, relay: NO_RELAY, running: nodeProcesses.running });

describe("DevParityStore on the real stores", () => {
  it("throws for a fact in SQLite alone, one in an Evolu database alone, and one under another author", async () => {
    const stores = await freshStores();
    const sqlite = openSqliteStore(DALBO_SQLITE, stores.sqliteFile, AGENT_A, TEN_SECONDS);
    await sqlite.write([sliceAddedFact()]);
    await sqlite[Symbol.asyncDispose]();
    const parity = await openAs(stores)(AGENT_A);
    expect(await gapsOf(parity)).toEqual([
      { type: "sliceAdded", id: idOf(sliceAddedFact(), AGENT_A), missingFrom: "evolu" },
    ]);
    await parity[Symbol.asyncDispose]();
    const onlyEvolu = sliceAddedFact({ sliceId: "slice-002" });
    const other = await evoluAlone(stores.evoluFolder, AGENT_B);
    await other.write([sliceAddedFact(), onlyEvolu]);
    await other[Symbol.asyncDispose]();
    const again = await openAs(stores)(AGENT_A);
    // The same words by agent-a and agent-b are two rows, each its author's (slice-003a2a, Design 3):
    // agent-a's isn't in Evolu, agent-b's isn't in SQLite.
    expect(byGapId(await gapsOf(again))).toEqual(
      byGapId([
        { type: "sliceAdded", id: idOf(onlyEvolu, AGENT_B), missingFrom: "sqlite" },
        { type: "sliceAdded", id: idOf(sliceAddedFact(), AGENT_B), missingFrom: "sqlite" },
        { type: "sliceAdded", id: idOf(sliceAddedFact(), AGENT_A), missingFrom: "evolu" },
      ]),
    );
    await again[Symbol.asyncDispose]();
    // One id held under two authors, as rows kept with their ids can be: its authors differ
    // (cl-rp1's finding 8 on slice-002a).
    const kept = openSqliteStore(DALBO_SQLITE, stores.sqliteFile, AGENT_A, TEN_SECONDS);
    const theirs = { id: idOf(onlyEvolu, AGENT_B), author: AGENT_A, fact: onlyEvolu };
    await kept.keep([theirs]);
    await kept[Symbol.asyncDispose]();
    const third = await openAs(stores)(AGENT_A);
    expect(await gapsOf(third)).toContainEqual({
      type: "sliceAdded",
      id: idOf(onlyEvolu, AGENT_B),
      missingFrom: "neither",
    });
    await third[Symbol.asyncDispose]();
  });
});

describe("DevParityStore on the real stores: another author's database", () => {
  it("reads another author's database without writing it, and leaves the working folder", async () => {
    const stores = await freshStores();
    const here = process.cwd();
    await (await evoluAlone(stores.evoluFolder, AGENT_B))[Symbol.asyncDispose]();
    const reader = await openEvoluReader(DALBO_EVOLU, {
      folder: stores.evoluFolder,
      author: AGENT_B,
    });
    await expect(reader.write([sliceAddedFact()])).rejects.toThrow(
      "agent-b's Evolu database is open to read: it's never written",
    );
    const row = { id: idOf(sliceAddedFact(), AGENT_A), author: AGENT_B, fact: sliceAddedFact() };
    await expect(reader.keep([row])).rejects.toThrow(
      "agent-b's Evolu database is open to read: it's never written",
    );
    expect(await reader.exclusive(() => Promise.resolve("ran"))).toBe("ran");
    await reader[Symbol.asyncDispose]();
    const parity = await openAs(stores)(AGENT_A);
    await parity[Symbol.asyncDispose]();
    expect(process.cwd()).toBe(here);
  });

  it("leaves out an author with a secret and no database, making no file for them", async () => {
    const stores = await freshStores();
    await (await evoluAlone(stores.evoluFolder, AGENT_A))[Symbol.asyncDispose]();
    const ghost = agentSchema.parse("agent-ghost");
    await writeFile(join(stores.evoluFolder, "authors", "agent-ghost.secret"), "x".repeat(43));
    await writeFile(join(stores.evoluFolder, "authors", "notes.txt"), "not a secret");
    const parity = await openAs(stores)(AGENT_A);
    expect(await parity.list("sliceAdded")).toEqual([]);
    await parity[Symbol.asyncDispose]();
    expect(await evoluFileOf(stores.evoluFolder, ghost)).toBeNull();
    expect((await readdir(stores.evoluFolder)).filter((name) => name.includes("ghost"))).toEqual(
      [],
    );
  });
});

describe("an author's Evolu database, found by its name", () => {
  it("is none, for any author, in a folder no author has opened", async () => {
    expect(await evoluAuthorsIn((await freshStores()).evoluFolder)).toEqual([]);
  });

  it("is the author's own, not one whose name only begins with theirs", async () => {
    const stores = await freshStores();
    const longer = await evoluAlone(stores.evoluFolder, agentSchema.parse("cl-vk7"));
    await longer[Symbol.asyncDispose]();
    expect(await evoluFileOf(stores.evoluFolder, agentSchema.parse("cl"))).toBeNull();
    expect(await evoluFileOf(stores.evoluFolder, agentSchema.parse("cl-vk7"))).toMatch(
      /\/dalbo-db-cl-vk7-[\w-]{22}\.db$/u,
    );
  });
});

/** Facts copied as `dalbo facts copy` copies them, over the real stores in `stores.folder`. */
const copiedIn = (stores: FreshStores) =>
  copiedOver(stores.folder, parityOver(factsOver(factsGiven())));

/** A write refused, as what it threw. */
const refusalOf = (writing: Promise<unknown>): Promise<unknown> =>
  writing.then(
    () => null,
    (error: unknown) => error,
  );

describe("DevParityStore on the real stores: the write held open (slice-003a1, V10)", () => {
  it("keeps none in SQLite when Evolu refuses under the hold", async () => {
    const stores = await freshStores();
    await (await openAs(stores)(AGENT_A))[Symbol.asyncDispose]();
    const writable = await readOnly(stores.evoluFolder);
    const parity = await openAs(stores)(AGENT_A);
    const refused = await refusalOf(parity.write([sliceAddedFact()]));
    expect(refused).toMatchObject({ store: "evolu", heldBy: [] });
    await parity[Symbol.asyncDispose]();
    await writable();
    const sqlite = openSqliteStore(DALBO_SQLITE, stores.sqliteFile, AGENT_A, TEN_SECONDS);
    expect(await sqlite.list("sliceAdded")).toEqual([]);
    await sqlite[Symbol.asyncDispose]();
  });

  it.each([
    [
      "outside exclusive, its own COMMIT",
      (store: FactStore<DalboFacts>) => store.write([sliceAddedFact()]),
    ],
    [
      "through exclusive, as every command writes",
      (store: FactStore<DalboFacts>) =>
        store.exclusive(() => refusalOf(store.write([sliceAddedFact()]))),
    ],
  ] as const)(
    "says Evolu holds what SQLite's failed COMMIT didn't keep, %s, and facts copy completes it",
    async (_how, writing) => {
      const stores = await freshStores();
      await (await openAs(stores)(AGENT_A))[Symbol.asyncDispose]();
      const lift = failingCommitsIn(stores.sqliteFile, "sliceAdded");
      const parity = await openAs(stores)(AGENT_A);
      const refused = await refusalOf(writing(parity));
      expect(refused).toBeInstanceOf(StoreWriteError);
      expect(refused).toMatchObject({ store: "sqlite", heldBy: ["evolu"] });
      expect(await gapsOf(parity)).toEqual([
        { type: "sliceAdded", id: idOf(sliceAddedFact(), AGENT_A), missingFrom: "sqlite" },
      ]);
      await parity[Symbol.asyncDispose]();
      lift();
      expect((await copiedIn(stores)).success).toBe(true);
      const whole = await openAs(stores)(AGENT_A);
      expect((await whole.list("sliceAdded")).map((row) => row.id)).toEqual([
        idOf(sliceAddedFact(), AGENT_A),
      ]);
      await whole[Symbol.asyncDispose]();
    },
  );
});
