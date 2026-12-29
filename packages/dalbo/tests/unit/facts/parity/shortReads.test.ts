import { type DalboFacts, FACTS, type FactId, type Written } from "dalbo-facts";
import { memoryStore, type Row, sliceAddedFact } from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import { devParityStore } from "#src/facts/devParityStore.ts";
import { COMBINING, saidAs, sqliteInMemory } from "#shared-test/saidAs.ts";
import { StoreParityError } from "dalbo-store-interface";
import { shortReadsOver } from "#src/facts/parity/shortReads.ts";
import type { ParityParts } from "#src/facts/parity/writes.ts";
import { AUTHOR, partsInMemory } from "#tests/helpers/across/partsInMemory.ts";

/** How the combined store reads for a command's two calls (slice-033c, Design 11; combinedStore.contract.ts). */

const [ONE, TWO] = [sliceAddedFact(), sliceAddedFact({ sliceId: "slice-002" })];
const NONE = new Set<FactId>();

/** SQLite and Evolu in memory; `during` done once, as Evolu's rows are listed: after SQLite's have been read. */
const pair = (during: (stores: ReturnType<typeof stored>) => Promise<Written | null>) => {
  const inside = stored();
  const { sqlite, evolu } = inside;
  const waiting = [during];
  const once: typeof evolu.list = async (kind) => {
    await waiting.pop()?.(inside);
    return evolu.list(kind);
  };
  const parts: ParityParts<DalboFacts> = { sqlite, evolu: { ...evolu, list: once }, json: null };
  return { ...inside, parity: devParityStore(parts, COMBINING) };
};
const stored = () => {
  const [inSqlite, inEvolu] = [
    new Map<FactId, Row<DalboFacts>>(),
    new Map<FactId, Row<DalboFacts>>(),
  ];
  const locks = vi.fn<() => null>(() => null);
  const held = sqliteInMemory(inSqlite, AUTHOR);
  const sqlite: typeof held = {
    ...held,
    exclusive: (body) => {
      locks();
      return held.exclusive(body);
    },
  };
  return {
    sqlite,
    evolu: saidAs("evolu", memoryStore(FACTS, inEvolu, AUTHOR)),
    inSqlite,
    inEvolu,
    locks,
  };
};

describe("the combined store, its kinds read together", () => {
  it("are its first store's, with no lock, where the others agree", async () => {
    // Arrange
    const { parity, locks } = pair(() => Promise.resolve(null));
    await parity.write([ONE]);

    // Act
    const read = await parity.readTogether(["sliceAdded", "sliceStateSet"]);
    const listed = await parity.list("sliceAdded");

    // Assert
    expect(read.list("sliceAdded")).toStrictEqual(listed);
    expect(read.list("sliceStateSet")).toStrictEqual([]);
    expect(locks).not.toHaveBeenCalled();
  });

  it("leave out a write that landed after the first was read, with no gap and no lock", async () => {
    // Arrange
    const { parity, locks } = pair(async ({ sqlite, evolu }) => {
      await sqlite.write([ONE]);
      return evolu.write([ONE]);
    });

    // Act
    const read = await parity.readTogether(["sliceAdded"]);

    // Assert
    expect(read.list("sliceAdded")).toStrictEqual([]);
    expect(locks).not.toHaveBeenCalled();
  });
});

describe("the combined store's kinds, a write undone as they're read", () => {
  it("haven't a row the first gave and no store has any more", async () => {
    // Arrange
    const { parity, inSqlite, sqlite, evolu } = pair(({ inSqlite: rows }) => {
      const undone = [...rows].filter(([, { fact }]) => fact === TWO);
      for (const [id] of undone) rows.delete(id);
      return Promise.resolve(null);
    });
    await sqlite.write([ONE, TWO]);
    await evolu.write([ONE]);

    // Act
    const read = await parity.readTogether(["sliceAdded"]);

    // Assert
    expect(inSqlite.size).toBe(1);
    expect(read.list("sliceAdded").map(({ sliceId }) => sliceId)).toStrictEqual(["slice-001"]);
  });
});

describe("the combined store's gap", () => {
  it("is looked at under the lock, and once it's gone there it's none", async () => {
    // Arrange
    const { sqlite, evolu, inEvolu } = stored();
    await sqlite.write([ONE]);
    const late: typeof sqlite.exclusive = async (body) => {
      await evolu.write([ONE]);
      return body();
    };
    const parity = devParityStore(
      { sqlite: { ...sqlite, exclusive: late }, evolu, json: null },
      COMBINING,
    );

    // Act
    const read = await parity.readTogether(["sliceAdded"]);

    // Assert
    expect(read.list("sliceAdded")).toHaveLength(1);
    expect(inEvolu.size).toBe(1);
  });

  it("still there under the lock is refused, each named, the lock taken once", async () => {
    // Arrange
    const { sqlite, evolu, locks } = stored();
    await sqlite.write([ONE]);
    const parity = devParityStore({ sqlite, evolu, json: null }, COMBINING);

    // Act
    const read = parity.readTogether(["sliceAdded"]);

    // Assert
    await expect(read).rejects.toThrow(StoreParityError);
    expect(locks).toHaveBeenCalledTimes(1);
  });
});

describe("a write under way, in the combined store", () => {
  type Waited = "folder" | "sqlite";
  const waitedAt = async ({ sqlite, evolu, json }: ParityParts<DalboFacts>) => {
    const at = vi.fn<(lock: Waited) => Promise<void>>(() => Promise.resolve());
    const waits = (lock: Waited) => ({ writeUnderWayEnds: () => at(lock) });
    const parity = devParityStore(
      {
        sqlite: sqlite === null ? null : { ...sqlite, ...waits("sqlite") },
        evolu,
        json: json === null ? null : { ...json, ...waits("folder") },
      },
      COMBINING,
    );
    await parity.writeUnderWayEnds();
    return at.mock.calls.flat();
  };

  it("is waited for at the first lock its writes take, and at no other", async () => {
    // Arrange
    const [trio, pairOf] = [partsInMemory("trio").parts, partsInMemory("pair").parts];

    // Act
    const inTrio = await waitedAt(trio);
    const inPair = await waitedAt(pairOf);

    // Assert
    expect(inTrio).toStrictEqual(["folder"]);
    expect(inPair).toStrictEqual(["sqlite"]);
  });
});

describe("what's been added, in the combined store", () => {
  it("is SQLite's and the JSON store's, Evolu not asked where both are there", async () => {
    // Arrange
    const { parts, parity } = partsInMemory("trio");
    await parts.sqlite?.write([ONE]);
    await parts.json?.write([ONE]);

    // Act
    const added = await parity.addedSince("sliceAdded", NONE);

    // Assert
    expect(added).toMatchObject({ is: "added", rows: [{ sliceId: "slice-001" }] });
  });

  it.each<"sqlite" | "json">(["sqlite", "json"])(
    "is refused where %s alone has a row",
    async (name) => {
      // Arrange
      const { parts, parity } = partsInMemory("trio");
      await parts[name]?.write([ONE]);

      // Act
      const added = parity.addedSince("sliceAdded", NONE);

      // Assert
      await expect(added).rejects.toThrow(StoreParityError);
    },
  );

  it("asks Evolu where it's one of two", async () => {
    // Arrange
    const { sqlite, evolu } = stored();
    await sqlite.write([ONE]);
    const parity = devParityStore({ sqlite, evolu, json: null }, COMBINING);

    // Act
    const added = parity.addedSince("sliceAdded", NONE);

    // Assert
    await expect(added).rejects.toThrow(StoreParityError);
  });
});

/** Both of what's asked under the lock hold a slice, and the ids of a row that isn't there. */
const gone = async () => {
  const { parts, parity, land } = partsInMemory("trio");
  await land(ONE);
  const rows = await parity.list("sliceAdded");
  const other = memoryStore(FACTS, new Map<FactId, Row<DalboFacts>>(), AUTHOR);
  await other.write([TWO]);
  const missing = await other.list("sliceAdded");
  return { parts, parity, known: new Set([...rows, ...missing].map(({ id }) => id)) };
};

describe("a row that was read and is gone, in the combined store", () => {
  it("from every store gives the kind whole", async () => {
    // Arrange
    const { parity, known } = await gone();

    // Act
    const since = await parity.addedSince("sliceAdded", known);

    // Assert
    expect(since).toMatchObject({ is: "whole", rows: [{ sliceId: "slice-001" }] });
  });

  it("from one alone is a gap, the kind read whole from each", async () => {
    // Arrange
    const { parts, parity, known } = await gone();
    await parts.sqlite?.write([TWO]);

    // Act
    const since = parity.addedSince("sliceAdded", known);

    // Assert
    await expect(since).rejects.toThrow("1 facts held by one and not another");
  });
});

describe("the combined store's readings with Evolu alone", () => {
  it("can't be made: neither of the stores it's read by is there", () => {
    // Arrange
    const { evolu, sqlite } = stored();

    // Act
    const made = () => shortReadsOver({ sqlite: null, evolu, json: null }, sqlite.exclusive, []);

    // Assert
    expect(made).toThrow("can't happen: the combined store with Evolu alone");
  });
});
