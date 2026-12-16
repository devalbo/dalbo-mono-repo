import { describe, expect, it } from "vitest";
import type { Facts } from "../../../../src/adapters/ports.ts";
import {
  everyEvoluOver,
  everyEvoluStore,
  together,
} from "../../../../src/commands/store/everyEvolu.ts";
import { FACTS, type DalboFacts, type FactId } from "../../../../src/facts/schema.ts";
import { madeStoreOf } from "../../../../src/facts/layout/version.ts";
import { relayAddressSchema } from "../../../../src/facts/relayAddress.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import type { FactStore } from "../../../../src/facts/store.ts";
import { storeFolderSchema } from "../../../../src/facts/storeWhere.ts";
import { fakeContext } from "../../../helpers/fakeContext.ts";
import { memoryStore, type Row } from "../../../helpers/memoryStore.ts";
import { idOf } from "../../../helpers/idOf.ts";
import { sliceAddedFact } from "../../../helpers/sliceFacts.ts";
import { wsAt } from "../../../helpers/parts.ts";

const agent = (raw: string) => agentSchema.parse(raw);

/** An author's own database, in memory: what only they have written, before any sync. */
const databaseOf = (author: string | null): FactStore<DalboFacts> =>
  memoryStore(FACTS, new Map<FactId, Row<DalboFacts>>(), author === null ? null : agent(author));

describe("an Evolu store read with every author's database (cl-rv1's finding 1)", () => {
  it("lists every author's rows, each once, though none has synced", async () => {
    const [own, other] = [databaseOf("devalbo"), databaseOf("cl-x")];
    await own.write([sliceAddedFact({ sliceName: "one" })]);
    await other.write([sliceAddedFact({ sliceId: "slice-002", sliceName: "two" })]);
    const store = everyEvoluStore(own, [other]);
    const rows = await store.list("sliceAdded");
    expect(new Set(rows.map(({ author, sliceName }) => `${String(author)} ${sliceName}`))).toEqual(
      new Set(["cl-x two", "devalbo one"]),
    );
  });

  it("keeps the same words by two authors as two rows, each its author's, whoever reads (Design 3)", async () => {
    const [a, b] = [databaseOf("devalbo"), databaseOf("cl-x")];
    await a.write([sliceAddedFact()]);
    await b.write([sliceAddedFact()]);
    const asA = await everyEvoluStore(a, [b]).list("sliceAdded");
    const asB = await everyEvoluStore(b, [a]).list("sliceAdded");
    expect(asA).toHaveLength(2);
    expect(new Set(asA.map(({ author }) => author))).toEqual(new Set(["cl-x", "devalbo"]));
    expect(new Set(asB)).toEqual(new Set(asA));
  });

  it("keeps an author's row over one with no author under the same id, either way round", async () => {
    const fact = sliceAddedFact();
    // A row with no author under an author's id, as an older store's kept row can be.
    const unsignedRows = new Map<FactId, Row<DalboFacts>>([
      [idOf(fact, "cl-x"), { fact, author: null }],
    ]);
    const none = memoryStore(FACTS, unsignedRows, null);
    const theirs = databaseOf("cl-x");
    await theirs.write([fact]);
    const [unsigned, signed] = [await none.list("sliceAdded"), await theirs.list("sliceAdded")];
    expect(together([unsigned, signed])).toEqual(signed);
    expect(together([signed, unsigned])).toEqual(signed);
    expect(together([unsigned, unsigned])).toEqual(unsigned);
  });
});

describe("an Evolu store read with every author's database, as the runner's own", () => {
  it("writes, holds and declares its batches as the runner's own store, and closes the others first", async () => {
    const closed: string[] = [];
    const closing = (name: string, store: FactStore<DalboFacts>): FactStore<DalboFacts> => ({
      ...store,
      close: () => {
        closed.push(name);
        return store.close();
      },
    });
    const own = databaseOf("devalbo");
    const other = databaseOf("cl-x");
    const store = everyEvoluStore(closing("own", own), [
      closing("first", other),
      closing("second", databaseOf("cl-y")),
    ]);
    expect(store.batches).toBe(own.batches);
    expect(await store.exclusive(() => store.write([sliceAddedFact()]))).toMatchObject({
      written: 1,
    });
    expect(await own.list("sliceAdded")).toHaveLength(1);
    expect(await other.list("sliceAdded")).toHaveLength(0);
    const kept = sliceAddedFact({ sliceId: "slice-002" });
    const row = { id: idOf(kept, "devalbo"), author: agentSchema.parse("devalbo"), fact: kept };
    expect(await store.keep([row])).toMatchObject({ written: 1 });
    expect(await own.list("sliceAdded")).toHaveLength(2);
    await store.close();
    expect(closed).toEqual(["second", "first", "own"]);
  });
});

const judged = madeStoreOf(storeFolderSchema.parse("/store"), null);
const opening = () => {
  const opened: string[] = [];
  const { facts } = fakeContext().ctx;
  const over: Facts = {
    ...facts,
    open: (_judged, { kind, author }) => {
      opened.push(`${kind} ${author}`);
      return Promise.resolve(databaseOf(author));
    },
    authorsIn: () => Promise.resolve([agent("cl-x"), agent("devalbo"), agent("cl-y")]),
  };
  return { opened, facts: everyEvoluOver(over) };
};
const choice = (kind: "evolu" | "sqlite") => ({
  kind,
  author: agent("devalbo"),
  relay: relayAddressSchema.parse(wsAt("localhost:9/")),
  held: null,
});

describe("everyEvoluOver", () => {
  it("opens Evolu alone as the runner's database, then every other author's to read", async () => {
    const { opened, facts } = opening();
    await facts.open(judged, choice("evolu"));
    expect(opened).toEqual(["evolu devalbo", "reader cl-x", "reader cl-y"]);
  });

  it("opens any other store as it is", async () => {
    const { opened, facts } = opening();
    await facts.open(judged, choice("sqlite"));
    expect(opened).toEqual(["sqlite devalbo"]);
  });
});
