import { LineUnreadableError } from "dalbo-store-interface";
import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { describe, expect, it } from "vitest";
import { jsonPathSchema } from "dalbo-store-json";
import {
  ValueUnknown,
  StoreLocked,
  type DalboFacts,
  agentSchema,
  type FactStore,
  StoreWriteError,
  type HeldStore,
  JSONL_FS,
} from "dalbo-facts";
import { StoreParityError } from "#src/facts/parity/gaps.ts";
import { idOf, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { JSON_ROOT, LOCK_FOLDER } from "dalbo-store-json/shared-test";
import { type Trio, trioOf } from "#tests/helpers/sets/trio.ts";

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
  const rows = await sqlite.list("sliceAdded");
  if (rows.length > 0) held.push("sqlite");
  const list = await evolu.list("sliceAdded");
  if (list.length > 0) held.push("evolu");
  const lines = await json.list("sliceAdded");
  if (lines.length > 0) held.push(JSONL_FS);
  return held;
};

const rowsHeld = counted("rows a store holds", z.int().nonnegative());
type RowsHeld = Inferred<typeof rowsHeld>;

/** The JSON store's lock as it is: who has it, and how often it's been asked for. */
const lockOf = (trio: Trio | null) => ({
  held: trio?.storage.lock.held.size,
  tries: trio?.storage.lock.tries(),
});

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
    await expect(write(trio.parity)).resolves.toMatchObject({ written: 1, skipped: 0 });
    await expect(holding(trio)).resolves.toStrictEqual(["sqlite", "evolu", JSONL_FS]);
    await expect(trio.parity.list("sliceAdded")).resolves.toHaveLength(1);
    expect(trio.storage.lock.held.size).toBe(0);
    await trio.parity[Symbol.asyncDispose]();
  });

  it("takes the JSON store's lock before SQLite's write opens, holding it as Evolu writes", async () => {
    let seen: Trio | null = null;
    const looks: ReturnType<typeof lockOf>[] = [];
    const look = () => {
      looks.push(lockOf(seen));
    };
    const trio = await trioOf({ atSqlite: look, atEvolu: look });
    seen = trio;
    await write(trio.parity);
    expect(looks.length).toBeGreaterThan(1);
    expect(looks).toStrictEqual(looks.map(() => ({ held: 1, tries: 1 })));
    // Once more when it's let go, to read what its pages are made from.
    expect(trio.storage.lock.tries()).toBe(2);
  });
});

describe.each(WAYS)("%s refused by one of the trio (slice-003a3, chosen 1)", (_way, write) => {
  it("refused by the JSON store, is in none", async () => {
    const trio = await trioOf();
    trio.storage.refusing.add("sliceAdded");
    await expect(thrownBy(write(trio.parity))).resolves.toMatchObject({
      store: JSONL_FS,
      heldBy: [],
    });
    await expect(holding(trio)).resolves.toStrictEqual([]);
    expect(trio.storage.files.has(JOURNAL)).toBe(false);
  });

  it("refused by Evolu, is in none, the JSON store's undone under the lock", async () => {
    const trio = await trioOf({ atEvolu: full });
    await expect(thrownBy(write(trio.parity))).resolves.toMatchObject({
      store: "evolu",
      heldBy: [],
    });
    await expect(holding(trio)).resolves.toStrictEqual([]);
    expect(trio.storage.files.has(JOURNAL)).toBe(false);
  });

  it("not kept by SQLite's COMMIT, is held by the JSON store and Evolu, said", async () => {
    const trio = await trioOf({ failingCommit: () => true });
    await expect(thrownBy(write(trio.parity))).resolves.toMatchObject({
      store: "sqlite",
      heldBy: [JSONL_FS, "evolu"],
    });
    await expect(holding(trio)).resolves.toStrictEqual(["evolu", JSONL_FS]);
  });
});

describe("an undo that fails too (slice-003a3, chosen 1)", () => {
  it("leaves the JSON store holding all of them or none after its next open, wherever the undo stops", async () => {
    const facts = [FACT, stateSetFact({ sliceId: "slice-002" })];
    const held: RowsHeld[] = [];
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
      const rows = await again.list("sliceAdded");
      const states = await again.list("sliceStateSet");
      held.push(rowsHeld.parse(rows.length + states.length));
    }
    // stopped before its journal is gone, all of them; after, none; never one of the two
    expect(held).toStrictEqual([2, 2, 2, 2, 2, 2, 2, 0, 0]);
  });

  it("says so when it's the JSON store's own write, its disk gone", async () => {
    const trio = await trioOf();
    // the journal written, then nothing more: neither the write nor its undo goes on
    const whole = await trioOf();
    const from = whole.ops.done.length;
    await whole.parity.write([FACT]);
    const journal = whole.ops.done.slice(from).findIndex((done) => done.startsWith("append"));
    trio.ops.stopAfter(journal + 1);
    await expect(thrownBy(trio.parity.write([FACT]))).resolves.toMatchObject({
      store: JSONL_FS,
      heldBy: [JSONL_FS],
    });
    await expect(holding(trio)).resolves.toStrictEqual([JSONL_FS]);
  });
});

describe("what the trio passes on as it is", () => {
  it("a lock held past the wait, nothing written", async () => {
    const trio = await trioOf();
    await trio.storage.lock.port.tryTake(LOCK_FOLDER);
    await expect(thrownBy(trio.parity.write([FACT]))).resolves.toBeInstanceOf(StoreLocked);
    await expect(holding(trio)).resolves.toStrictEqual([]);
  });

  it("a log's line gone bad, and a word off the repo's list", async () => {
    const trio = await trioOf({ over: ["evolu", JSONL_FS] });
    const unknown = stateSetFact({ sliceState: "nowhere" });
    await expect(thrownBy(trio.parity.write([unknown]))).resolves.toBeInstanceOf(ValueUnknown);
    const log = jsonPathSchema.parse(`${JSON_ROOT}/store/agents/agents.log.jsonl`);
    trio.storage.files.set(log, "<<<<<<< HEAD\n{}\n");
    await expect(thrownBy(trio.parity.write([FACT]))).resolves.toBeInstanceOf(LineUnreadableError);
    await expect(trio.evolu.list("sliceAdded")).resolves.toStrictEqual([]);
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
      await expect(trio.parity.write([FACT])).resolves.toMatchObject({ written: 1, skipped: 0 });
      await expect(trio.parity.exclusive(() => trio.parity.write([FACT]))).resolves.toMatchObject({
        written: 0,
        skipped: 1,
      });
      await expect(holding(trio)).resolves.toStrictEqual(over);
      await expect(trio.parity.list("sliceAdded")).resolves.toHaveLength(1);
      await trio.parity[Symbol.asyncDispose]();
    },
  );

  it("over SQLite and the JSON store, a COMMIT that fails is held by the JSON store alone", async () => {
    const trio = await trioOf({ over: ["sqlite", JSONL_FS], failingCommit: () => true });
    await expect(thrownBy(trio.parity.write([FACT]))).resolves.toMatchObject({
      heldBy: [JSONL_FS],
    });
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
