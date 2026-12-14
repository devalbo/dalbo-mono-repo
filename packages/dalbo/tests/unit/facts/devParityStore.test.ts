import { mkdtemp, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { factsOver } from "../../../src/adapters/facts.ts";
import { judgedAt } from "../../helpers/storeFiles.ts";
import { parityOver } from "../../../src/adapters/parity.ts";
import { devParityStore, StoreParityError } from "../../../src/facts/devParityStore.ts";
import { copiedOver, freshStores, type FreshStores } from "../../helpers/parityStores.ts";
import { StoreWriteError, whyOf } from "../../../src/facts/storeWriteError.ts";
import { evoluAuthorsIn, evoluFileOf, openEvoluReader } from "../../../src/facts/evoluReader.ts";
import {
  DALBO_EVOLU,
  type EvoluFolder,
  evoluFolderSchema,
  openEvoluStore,
} from "../../../src/facts/evoluStore.ts";
import { relayAddressSchema } from "../../../src/facts/relayAddress.ts";
import { FACTS, type DalboFacts, type FactId } from "../../../src/facts/schema.ts";
import { type Agent, agentSchema } from "../../../src/facts/sliceSchema.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
  sqliteFileSchema,
} from "../../../src/facts/sqliteStore.ts";
import { type FactStore } from "../../../src/facts/store.ts";
import { idOf } from "../../helpers/idOf.ts";
import { factStoreContract } from "../../helpers/factStoreContract.ts";
import { kindsContract } from "../../helpers/kindsContract.ts";
import { KIND_EVOLU, KIND_SQLITE } from "../../helpers/kindTables.ts";
import { heldOver, memoryStore, type Row } from "../../helpers/memoryStore.ts";
import { sliceFact } from "../../helpers/sliceFacts.ts";
import { failingCommitsIn, readOnly, refusingIn } from "../../helpers/storeFaults.ts";

/** Nothing listens on port 9 (discard): each author's database keeps its own writes. */
const NO_RELAY = relayAddressSchema.parse("ws://localhost:9/");
const AGENT_A = agentSchema.parse("agent-a");
const AGENT_B = agentSchema.parse("agent-b");

/** Nothing stops the tests' stores: no relay is served. */
const NEVER = { once: () => null };

const openAs =
  (stores: FreshStores) =>
  async (author: Agent): Promise<FactStore<DalboFacts>> =>
    parityOver(factsOver(NEVER)).open(await judgedAt(stores.folder), {
      kind: "parity",
      author,
      relay: NO_RELAY,
    });

factStoreContract("DevParityStore", async () => {
  const stores = await freshStores();
  return {
    open: openAs(stores),
    // SQLite's trigger; Evolu refusing under the hold is slice-003a1's step 4.
    refusing: async (type) => {
      await (await openAs(stores)(AGENT_A)).close();
      const lift = refusingIn(stores.sqliteFile, type);
      return () => {
        lift();
        return Promise.resolve();
      };
    },
  };
});

kindsContract("DevParityStore", async () => {
  const folder = await mkdtemp(join(tmpdir(), "dalbo-pair-"));
  const file = sqliteFileSchema.parse(join(folder, "dalbo-db.sqlite"));
  makeSqliteStore(KIND_SQLITE, file);
  const evolu = evoluFolderSchema.parse(join(folder, "dalbo-db-evolu"));
  return async (author) =>
    devParityStore({
      sqlite: openSqliteStore(KIND_SQLITE, file, author),
      own: await openEvoluStore(KIND_EVOLU, { folder: evolu, author, relay: NO_RELAY }),
      others: [],
    });
});

/** The gaps a list throws, as type, slice, id and where each is missing. */
const gapsOf = async (store: FactStore<DalboFacts>) => {
  try {
    await store.list("slice");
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
      own: store(own),
      others: [store(other)],
    }),
    sqlite: store(sqlite),
    own: store(own),
    other: store(other),
  };
};

describe("DevParityStore over stores in memory", () => {
  it("writes to SQLite and the author's own Evolu, and lists when they agree", async () => {
    const { parity, own, other } = over();
    expect(await parity.write([sliceFact()])).toMatchObject({ written: 1, skipped: 0 });
    expect(await own.list("slice")).toHaveLength(1);
    expect(await other.list("slice")).toHaveLength(0);
    expect((await parity.list("slice")).map((row) => row.id)).toEqual([idOf(sliceFact())]);
  });

  it("compares SQLite with every author's Evolu together, naming each gap each way", async () => {
    const { parity, sqlite, other } = over();
    await other.write([sliceFact()]);
    await sqlite.write([sliceFact()]);
    expect(await gapsOf(parity)).toEqual([]);
    const onlyOther = sliceFact({ slice: "slice-003" });
    await other.write([onlyOther]);
    const onlySqlite = sliceFact({ slice: "slice-002" });
    await sqlite.write([onlySqlite]);
    expect(await gapsOf(parity)).toEqual([
      { type: "slice", id: idOf(onlySqlite), missingFrom: "evolu" },
      { type: "slice", id: idOf(onlyOther), missingFrom: "sqlite" },
    ]);
  });

  it("says which store refused a write, in the refusal's own words", async () => {
    const rows = emptyRows();
    const { own } = over();
    const refusing = { ...own, write: () => Promise.reject(new Error("disk full")) };
    const sqlite = heldOver(inMemory(rows), rows);
    await expect(
      devParityStore({ sqlite, own: refusing, others: [] }).write([sliceFact()]),
    ).rejects.toThrow("evolu didn't take them (disk full)");
    // Under the hold, Evolu's refusal undoes SQLite's write: nothing is written (V10).
    expect(rows.size).toBe(0);
    expect(whyOf("gone")).toBe("gone");
  });

  it("runs an exclusive body under SQLite's lock, and closes every store", async () => {
    const { parity } = over();
    expect(await parity.exclusive(() => Promise.resolve(7))).toBe(7);
    await parity.close();
  });
});

/** An Evolu store of `author`'s own, written alone, on `folder`. */
const evoluAlone = (folder: EvoluFolder, author: Agent) =>
  openEvoluStore(DALBO_EVOLU, { folder, author, relay: NO_RELAY });

describe("DevParityStore on the real stores", () => {
  it("throws for a fact in SQLite alone, one in an Evolu database alone, and one under another author", async () => {
    const stores = await freshStores();
    const sqlite = openSqliteStore(DALBO_SQLITE, stores.sqliteFile, AGENT_A);
    await sqlite.write([sliceFact()]);
    await sqlite.close();
    const parity = await openAs(stores)(AGENT_A);
    expect(await gapsOf(parity)).toEqual([
      { type: "slice", id: idOf(sliceFact()), missingFrom: "evolu" },
    ]);
    await parity.close();
    const onlyEvolu = sliceFact({ slice: "slice-002" });
    const other = await evoluAlone(stores.evoluFolder, AGENT_B);
    await other.write([sliceFact(), onlyEvolu]);
    await other.close();
    const again = await openAs(stores)(AGENT_A);
    // sliceFact() is agent-a's in SQLite and only agent-b's in Evolu: the authors differ (cl-rp1's
    // finding 8 on slice-002a), where a fact both wrote, held under each, doesn't.
    expect(await gapsOf(again)).toEqual([
      { type: "slice", id: idOf(onlyEvolu), missingFrom: "sqlite" },
      { type: "slice", id: idOf(sliceFact()), missingFrom: "neither" },
    ]);
    await again.close();
  });
});

describe("DevParityStore on the real stores: another author's database", () => {
  it("reads another author's database without writing it, and leaves the working folder", async () => {
    const stores = await freshStores();
    const here = process.cwd();
    await (await evoluAlone(stores.evoluFolder, AGENT_B)).close();
    const reader = await openEvoluReader(DALBO_EVOLU, {
      folder: stores.evoluFolder,
      author: AGENT_B,
    });
    await expect(reader.write([sliceFact()])).rejects.toThrow(
      "agent-b's Evolu database is open to read: it's never written",
    );
    const row = { id: idOf(sliceFact()), author: AGENT_B, fact: sliceFact() };
    await expect(reader.keep([row])).rejects.toThrow(
      "agent-b's Evolu database is open to read: it's never written",
    );
    expect(await reader.exclusive(() => Promise.resolve("ran"))).toBe("ran");
    await reader.close();
    const parity = await openAs(stores)(AGENT_A);
    await parity.close();
    expect(process.cwd()).toBe(here);
  });

  it("leaves out an author with a secret and no database, making no file for them", async () => {
    const stores = await freshStores();
    await (await evoluAlone(stores.evoluFolder, AGENT_A)).close();
    const ghost = agentSchema.parse("agent-ghost");
    await writeFile(join(stores.evoluFolder, "authors", "agent-ghost.secret"), "x".repeat(43));
    await writeFile(join(stores.evoluFolder, "authors", "notes.txt"), "not a secret");
    const parity = await openAs(stores)(AGENT_A);
    expect(await parity.list("slice")).toEqual([]);
    await parity.close();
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
    await (await evoluAlone(stores.evoluFolder, agentSchema.parse("cl-vk7"))).close();
    expect(await evoluFileOf(stores.evoluFolder, agentSchema.parse("cl"))).toBeNull();
    expect(await evoluFileOf(stores.evoluFolder, agentSchema.parse("cl-vk7"))).toMatch(
      /\/dalbo-db-cl-vk7-[\w-]{22}\.db$/u,
    );
  });
});

/** Facts copied as `dalbo facts copy` copies them, over the real stores in `stores.folder`. */
const copiedIn = (stores: FreshStores) => copiedOver(stores.folder, parityOver(factsOver(NEVER)));

/** A write refused, as what it threw. */
const refusalOf = (writing: Promise<unknown>): Promise<unknown> =>
  writing.then(
    () => null,
    (error: unknown) => error,
  );

describe("DevParityStore on the real stores: the write held open (slice-003a1, V10)", () => {
  it("keeps none in SQLite when Evolu refuses under the hold", async () => {
    const stores = await freshStores();
    await (await openAs(stores)(AGENT_A)).close();
    const writable = await readOnly(stores.evoluFolder);
    const parity = await openAs(stores)(AGENT_A);
    const refused = await refusalOf(parity.write([sliceFact()]));
    expect(refused).toMatchObject({ store: "evolu", heldBy: null });
    await parity.close();
    await writable();
    const sqlite = openSqliteStore(DALBO_SQLITE, stores.sqliteFile, AGENT_A);
    expect(await sqlite.list("slice")).toEqual([]);
    await sqlite.close();
  });

  it.each([
    [
      "outside exclusive, its own COMMIT",
      (store: FactStore<DalboFacts>) => store.write([sliceFact()]),
    ],
    [
      "through exclusive, as every command writes",
      (store: FactStore<DalboFacts>) =>
        store.exclusive(() => refusalOf(store.write([sliceFact()]))),
    ],
  ] as const)(
    "says Evolu holds what SQLite's failed COMMIT didn't keep, %s, and facts copy completes it",
    async (_how, writing) => {
      const stores = await freshStores();
      await (await openAs(stores)(AGENT_A)).close();
      const lift = failingCommitsIn(stores.sqliteFile, "slice");
      const parity = await openAs(stores)(AGENT_A);
      const refused = await refusalOf(writing(parity));
      expect(refused).toBeInstanceOf(StoreWriteError);
      expect(refused).toMatchObject({ store: "sqlite", heldBy: "evolu" });
      expect(await gapsOf(parity)).toEqual([
        { type: "slice", id: idOf(sliceFact()), missingFrom: "sqlite" },
      ]);
      await parity.close();
      lift();
      expect((await copiedIn(stores)).success).toBe(true);
      const whole = await openAs(stores)(AGENT_A);
      expect((await whole.list("slice")).map((row) => row.id)).toEqual([idOf(sliceFact())]);
      await whole.close();
    },
  );
});
