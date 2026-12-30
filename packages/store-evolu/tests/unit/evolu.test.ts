import { describe, expect, it } from "vitest";
import { keepDatabaseFiles, noPageToReload, nodeEvoluDeps } from "#src/node/evoluNode.ts";
import { everyEvoluStore, together } from "#src/evoluReader.ts";
import type { EvoluDatabase } from "#src/evoluLook.ts";
import { FACTS, type DalboFacts, type FactId, agentSchema } from "dalbo-facts";
import { memoryStore, type Row, idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { othersOf } from "#tests/helpers/othersOf.ts";
import { EVOLU_SAYS } from "#src/faults/says.ts";
import { databaseInMemory } from "#tests/helpers/inMemory.ts";
import { AGENT_A, AGENT_B, freshFolder } from "#tests/helpers/evoluFolder.ts";

describe("the Node platform for Evolu", () => {
  it("never deletes a database's files", async () => {
    // Act, Assert
    await expect(keepDatabaseFiles()()).resolves.toStrictEqual({ ok: true, value: undefined });
  });

  it("has no page to reload", () => {
    // Act, Assert
    expect(noPageToReload).not.toThrow();
  });

  it("is one platform for all the stores of an author's database, and another for any other's", () => {
    // Arrange
    const folder = freshFolder();
    const its = nodeEvoluDeps(folder, AGENT_A);

    // Act
    const [again, another, elsewhere] = [
      nodeEvoluDeps(folder, AGENT_A),
      nodeEvoluDeps(folder, AGENT_B),
      nodeEvoluDeps(freshFolder(), AGENT_A),
    ];

    // Assert
    expect(again).toBe(its);
    expect(another).not.toBe(its);
    expect(elsewhere).not.toBe(its);
  });
});

/** An author's own database, in memory: what only they have written, before any sync. */
const databaseOf = (author: "devalbo" | "cl-x" | "cl-y"): EvoluDatabase<DalboFacts> =>
  databaseInMemory(agentSchema.parse(author));

describe("an Evolu store read with every author's database (cl-rv1's finding 1)", () => {
  it("lists every author's rows, each once, though none has synced", async () => {
    // Arrange
    const [own, other] = [databaseOf("devalbo"), databaseOf("cl-x")];
    await own.write([sliceAddedFact({ sliceName: "one" })]);
    await other.write([sliceAddedFact({ sliceId: "slice-002", sliceName: "two" })]);
    const store = everyEvoluStore(own, othersOf([other]));

    // Act
    const rows = await store.list("sliceAdded");
    const read = rows.map(({ author, sliceName }) => `${String(author)} ${sliceName}`);

    // Assert
    expect(read.toSorted()).toStrictEqual(["cl-x two", "devalbo one"]);
  });

  it("keeps the same words by two authors as two rows, each its author's, whoever reads (Design 3)", async () => {
    // Arrange
    const [a, b] = [databaseOf("devalbo"), databaseOf("cl-x")];
    await a.write([sliceAddedFact({})]);
    await b.write([sliceAddedFact({})]);

    // Act
    const asA = await everyEvoluStore(a, othersOf([b])).list("sliceAdded");
    const asB = await everyEvoluStore(b, othersOf([a])).list("sliceAdded");

    // Assert
    expect(asA).toHaveLength(2);
    expect(asA.map(({ author }) => String(author)).toSorted()).toStrictEqual(["cl-x", "devalbo"]);
    expect(new Set(asB)).toStrictEqual(new Set(asA));
  });
});

describe("a row with no author beside an author's own (cl-rv1's finding 1)", () => {
  it("keeps an author's row over one with no author under the same id, either way round", async () => {
    // Arrange
    const fact = sliceAddedFact({});
    // A row with no author under an author's id, as an older store's kept row can be.
    const unsignedRows = new Map<FactId, Row<DalboFacts>>([
      [idOf(fact, "cl-x"), { fact, author: null }],
    ]);
    const none = { ...memoryStore({ facts: FACTS, rows: unsignedRows }, null, {}), ...EVOLU_SAYS };
    const theirs = databaseOf("cl-x");
    await theirs.write([fact]);
    const unsigned = await none.list("sliceAdded");
    const signed = await theirs.list("sliceAdded");

    // Act, Assert
    expect(together([unsigned, signed])).toStrictEqual(signed);
    expect(together([signed, unsigned])).toStrictEqual(signed);
    expect(together([unsigned, unsigned])).toStrictEqual(unsigned);
  });
});

type Named = "own" | "first" | "second";

/** Stores given a name each, and the names in the order they're closed. */
const closedInOrder = () => {
  const closed: Named[] = [];
  const closing = (name: Named, store: EvoluDatabase<DalboFacts>): EvoluDatabase<DalboFacts> => ({
    ...store,
    [Symbol.asyncDispose]: () => {
      closed.push(name);
      return store[Symbol.asyncDispose]();
    },
  });
  return { closed, closing };
};

describe("an Evolu store read with every author's database, as the runner's own", () => {
  it("writes, holds and declares its batches as the runner's own store, and closes the others first", async () => {
    // Arrange
    const { closed, closing } = closedInOrder();
    const own = databaseOf("devalbo");
    const other = databaseOf("cl-x");
    const store = everyEvoluStore(
      closing("own", own),
      othersOf([closing("first", other), closing("second", databaseOf("cl-y"))]),
    );

    // Act
    await store.list("sliceAdded");

    // Assert
    expect(store.batches).toBe(own.batches);

    // Act
    const wrote = await store.exclusive(() => store.write([sliceAddedFact({})]));
    const ownRows = await own.list("sliceAdded");
    const otherRows = await other.list("sliceAdded");

    // Assert
    expect([ownRows.length, otherRows.length]).toStrictEqual([1, 0]);

    // Arrange
    const kept = sliceAddedFact({ sliceId: "slice-002" });
    const row = { id: idOf(kept, "devalbo"), author: agentSchema.parse("devalbo"), fact: kept };

    // Act
    const keptOne = await store.keep([row]);

    // Assert
    expect([wrote, keptOne]).toMatchObject([{ written: 1 }, { written: 1 }]);
    await expect(own.list("sliceAdded")).resolves.toHaveLength(2);

    // Act
    await store[Symbol.asyncDispose]();

    // Assert
    expect(closed).toStrictEqual(["second", "first", "own"]);
  });
});

describe("what an Evolu store read with every author's database would never take", () => {
  it("is what the runner's own wouldn't", () => {
    // Arrange
    const never = new Error("too big");
    const own = { ...databaseOf("devalbo"), neverTakes: () => never };

    // Act
    const said = everyEvoluStore(own, othersOf([databaseOf("cl-x")])).neverTakes([]);

    // Assert
    expect(said).toBe(never);
  });
});
