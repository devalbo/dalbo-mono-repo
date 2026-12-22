import { describe, expect, it } from "vitest";
import { StoreUnreadable } from "../../../../src/facts/json/jsonRead.ts";
import { jsonPathSchema } from "../../../../src/facts/json/fileOps.ts";
import { ValueUnknown } from "../../../../src/facts/kinds/lists.ts";
import { StoreLocked } from "../../../../src/facts/json/storeLocked.ts";
import { StoreParityError } from "../../../../src/facts/parity/gaps.ts";
import type { DalboFacts } from "../../../../src/facts/schema.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import type { FactStore } from "../../../../src/facts/store.ts";
import { StoreWriteError } from "../../../../src/facts/storeWriteError.ts";
import { factStoreContract } from "../../../helpers/factStoreContract.ts";
import { idOf } from "../../../helpers/idOf.ts";
import { JSON_ROOT, LOCK_FOLDER } from "../../../helpers/jsonStores.ts";
import { sliceAddedFact, stateSetFact } from "../../../helpers/sliceFacts.ts";
import { type Trio, trioOf } from "../../../helpers/trio.ts";
import type { HeldStore } from "../../../../src/facts/storeWhere.ts";
import { JSONL_FS } from "../../../../src/facts/storeWhere.ts";

/** A write through the trio, in chosen 1's order: what each refusal undoes, and what's still held. */

const FACT = sliceAddedFact();
const AUTHOR = agentSchema.parse("agent-a");
const ROW = { id: idOf(FACT, AUTHOR), author: AUTHOR, fact: FACT };
const JOURNAL = jsonPathSchema.parse(`${JSON_ROOT}/store/journal.jsonl`);

/** What a write refused threw; a write taken is a failure here. */
const thrownBy = (writing: Promise<unknown>): Promise<unknown> =>
  writing.then(
    () => "nothing thrown",
    (error: unknown) => error,
  );

/** The stores holding the fact, by each store asked alone. */
const holding = async ({ sqlite, evolu, json }: Trio): Promise<readonly HeldStore[]> => {
  const held: HeldStore[] = [];
  if ((await sqlite.list("sliceAdded")).length > 0) held.push("sqlite");
  if ((await evolu.list("sliceAdded")).length > 0) held.push("evolu");
  if ((await json.list("sliceAdded")).length > 0) held.push(JSONL_FS);
  return held;
};

const full = (): void => {
  throw new Error("disk full");
};

/** The three ways a command's facts go in. */
const WAYS = [
  ["a write", (store: FactStore<DalboFacts>) => store.write([FACT])],
  ["a keep", (store: FactStore<DalboFacts>) => store.keep([ROW])],
  [
    "a write in exclusive",
    (store: FactStore<DalboFacts>) => store.exclusive(() => store.write([FACT])),
  ],
] as const;

describe.each(WAYS)("%s through the trio (slice-003a3, chosen 1)", (_way, write) => {
  it("goes into all three, and is listed once", async () => {
    const trio = await trioOf();
    expect(await write(trio.parity)).toMatchObject({ written: 1, skipped: 0 });
    expect(await holding(trio)).toEqual(["sqlite", "evolu", JSONL_FS]);
    expect(await trio.parity.list("sliceAdded")).toHaveLength(1);
    expect(trio.storage.lock.held.size).toBe(0);
    await trio.parity[Symbol.asyncDispose]();
  });

  it("takes the JSON store's lock before SQLite's write opens, holding it as Evolu writes", async () => {
    const locked: number[] = [];
    let seen: Trio | null = null;
    const look = () => {
      locked.push(seen?.storage.lock.held.size ?? -1);
    };
    const trio = await trioOf({ atSqlite: look, atEvolu: look });
    seen = trio;
    await write(trio.parity);
    expect(new Set(locked)).toEqual(new Set([1]));
    expect(locked.length).toBeGreaterThan(1);
    expect(trio.storage.lock.tries()).toBe(1);
  });

  it("refused by the JSON store, is in none", async () => {
    const trio = await trioOf();
    trio.storage.refusing.add("sliceAdded");
    expect(await thrownBy(write(trio.parity))).toMatchObject({ store: JSONL_FS, heldBy: [] });
    expect(await holding(trio)).toEqual([]);
    expect(trio.storage.files.has(JOURNAL)).toBe(false);
  });

  it("refused by Evolu, is in none, the JSON store's undone under the lock", async () => {
    const trio = await trioOf({ atEvolu: full });
    expect(await thrownBy(write(trio.parity))).toMatchObject({ store: "evolu", heldBy: [] });
    expect(await holding(trio)).toEqual([]);
    expect(trio.storage.files.has(JOURNAL)).toBe(false);
  });

  it("not kept by SQLite's COMMIT, is held by the JSON store and Evolu, said", async () => {
    const trio = await trioOf({ failingCommit: () => true });
    expect(await thrownBy(write(trio.parity))).toMatchObject({
      store: "sqlite",
      heldBy: [JSONL_FS, "evolu"],
    });
    expect(await holding(trio)).toEqual(["evolu", JSONL_FS]);
  });
});

describe("an undo that fails too (slice-003a3, chosen 1)", () => {
  it("leaves the JSON store holding all of them or none after its next open, wherever the undo stops", async () => {
    const facts = [FACT, stateSetFact({ sliceId: "slice-002" })];
    const held: number[] = [];
    let failed = true;
    for (let at = 0; failed; at += 1) {
      let stop = full;
      const trio = await trioOf({
        atEvolu: () => {
          stop();
        },
      });
      // the trio's JSON store stops after `at` more file operations, those its undo makes
      stop = () => {
        trio.ops.stopAfter(at);
        full();
      };
      const refused = await thrownBy(trio.parity.write(facts));
      failed = refused instanceof StoreWriteError && refused.heldBy.length > 0;
      expect(refused).toMatchObject({ store: "evolu", heldBy: failed ? [JSONL_FS] : [] });
      const again = await trio.storage.open(AUTHOR);
      held.push(
        (await again.list("sliceAdded")).length + (await again.list("sliceStateSet")).length,
      );
    }
    // stopped before its journal is gone, all of them; after, none; never one of the two
    expect(held).toEqual([2, 2, 2, 2, 2, 2, 2, 0, 0]);
  });

  it("says so when it's the JSON store's own write, its disk gone", async () => {
    const trio = await trioOf();
    // the journal written, then nothing more: neither the write nor its undo goes on
    const whole = await trioOf();
    const from = whole.ops.done.length;
    await whole.parity.write([FACT]);
    const journal = whole.ops.done.slice(from).findIndex((done) => done.startsWith("append"));
    trio.ops.stopAfter(journal + 1);
    expect(await thrownBy(trio.parity.write([FACT]))).toMatchObject({
      store: JSONL_FS,
      heldBy: [JSONL_FS],
    });
    expect(await holding(trio)).toEqual([JSONL_FS]);
  });
});

describe("what the trio passes on as it is", () => {
  it("a lock held past the wait, nothing written", async () => {
    const trio = await trioOf();
    await trio.storage.lock.port.tryTake(LOCK_FOLDER);
    expect(await thrownBy(trio.parity.write([FACT]))).toBeInstanceOf(StoreLocked);
    expect(await holding(trio)).toEqual([]);
  });

  it("a log's line gone bad, and a word off the repo's list", async () => {
    const trio = await trioOf({ over: ["evolu", JSONL_FS] });
    const unknown = stateSetFact({ sliceState: "nowhere" });
    expect(await thrownBy(trio.parity.write([unknown]))).toBeInstanceOf(ValueUnknown);
    const log = jsonPathSchema.parse(`${JSON_ROOT}/store/agents/agents.log.jsonl`);
    trio.storage.files.set(log, "<<<<<<< HEAD\n{}\n");
    expect(await thrownBy(trio.parity.write([FACT]))).toBeInstanceOf(StoreUnreadable);
    expect(await trio.evolu.list("sliceAdded")).toEqual([]);
  });

  it("anything else a body throws", async () => {
    const trio = await trioOf();
    await expect(trio.parity.exclusive(() => Promise.reject(new Error("broken")))).rejects.toThrow(
      "broken",
    );
  });
});

describe("parity over two, the JSON store one of them (Design 5)", () => {
  it.each([[["sqlite", JSONL_FS]], [["evolu", JSONL_FS]]] as const)(
    "over %j writes to both and no other, the same again skipped",
    async (over) => {
      const trio = await trioOf({ over });
      expect(await trio.parity.write([FACT])).toMatchObject({ written: 1, skipped: 0 });
      expect(await trio.parity.exclusive(() => trio.parity.write([FACT]))).toMatchObject({
        written: 0,
        skipped: 1,
      });
      expect(await holding(trio)).toEqual(over);
      expect(await trio.parity.list("sliceAdded")).toHaveLength(1);
      await trio.parity[Symbol.asyncDispose]();
    },
  );

  it("over SQLite and the JSON store, a COMMIT that fails is held by the JSON store alone", async () => {
    const trio = await trioOf({ over: ["sqlite", JSONL_FS], failingCommit: () => true });
    expect(await thrownBy(trio.parity.write([FACT]))).toMatchObject({ heldBy: [JSONL_FS] });
  });
});

describe("a list of the trio", () => {
  it.each(["sqlite", "evolu", JSONL_FS] as const)(
    "says a fact missing from %s alone",
    async (out) => {
      const trio = await trioOf();
      for (const store of ["sqlite", "evolu", JSONL_FS] as const) {
        if (store !== out) await trio[store === JSONL_FS ? "json" : store].write([FACT]);
      }
      const thrown = await thrownBy(trio.parity.list("sliceAdded"));
      expect(thrown).toBeInstanceOf(StoreParityError);
      expect(thrown).toMatchObject({ gaps: [{ id: ROW.id, author: AUTHOR, missingFrom: out }] });
    },
  );
});

factStoreContract("DevParityStore", async () => {
  const trio = await trioOf();
  return {
    open: trio.openAs,
    refusing: (type) => {
      trio.storage.refusing.add(type);
      return Promise.resolve(() => {
        trio.storage.refusing.delete(type);
        return Promise.resolve();
      });
    },
  };
});
