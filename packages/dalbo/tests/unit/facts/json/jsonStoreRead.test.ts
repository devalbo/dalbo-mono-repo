import { timedBy } from "../../../helpers/locks/timed.ts";
import { formatMessage } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { jsonPathSchema } from "../../../../src/facts/json/fileOps.ts";
import {
  StoreUnreadable,
  readingAll,
  saidOnce,
  tornWords,
} from "../../../../src/facts/json/jsonRead.ts";
import { holdLock, type LockHold } from "../../../../src/facts/json/lockHeld.ts";
import { journalOf } from "../../../../src/facts/json/journal.ts";
import { jsonFilesAt } from "../../../../src/facts/json/jsonFiles.ts";
import { lineOf } from "../../../../src/facts/json/logs.ts";
import { FACTS } from "../../../../src/facts/schema.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import { type StoreFolder, storeFolderSchema } from "../../../../src/facts/storeWhere.ts";
import { jsonStorage } from "../../../helpers/json/madeUp.ts";
import { JSON_ROOT, LOCK_FOLDER } from "../../../helpers/json/jsonStores.ts";
import { memoryFileOps } from "../../../helpers/json/memoryFileOps.ts";
import { steppedClock } from "../../../helpers/locks/memoryLock.ts";
import { sliceAddedFact, stateSetFact } from "../../../helpers/sliceFacts.ts";
import { TEN_SECONDS } from "../../../../src/facts/lockWait.ts";

/** Design 3: a torn last line dropped and said; a bad line before it refusing every read and write. */

const AUTHOR = agentSchema.parse("cl-vk7");
const LOG = jsonPathSchema.parse(`${JSON_ROOT}/store/slices/slice-001/slice.log.jsonl`);
const ROW = { ...sliceAddedFact(), id: "AAAAAAAAAAAAAAAAAAAAAA", author: "cl-vk7" };

/** Storage whose slice log holds a good line, then `rest`. */
const logged = (rest: string) => {
  const storage = jsonStorage();
  storage.files.set(LOG, `${lineOf(ROW)}${rest}`);
  return storage;
};

describe("a log's torn last line (Design 3)", () => {
  it("is dropped and said once a read, in the design's words", async () => {
    const storage = logged('{"type":"sliceSt');
    const store = await storage.open(AUTHOR);
    expect(await store.list("sliceAdded")).toHaveLength(1);
    expect(storage.said.map((words) => formatMessage(words, { quotes: false }))).toEqual([
      "dalbo: store/slices/slice-001/slice.log.jsonl: its last line was torn, a write stopped partway; dropped (16 bytes)",
    ]);
  });

  it("is cut before the next write's line, which goes on a line of its own", async () => {
    const storage = logged('{"type":"sliceSt');
    await (await storage.open(AUTHOR)).write([stateSetFact()]);
    const lines = storage.files.get(LOG)?.split("\n") ?? [];
    expect(lines).toHaveLength(3);
    expect(lines[1]).toMatch(/^\{"atCommit":null,/u);
  });
});

describe("a command's words (Design 3, amended 2026-12-15)", () => {
  it("are said once each, however many times its reads say them", () => {
    const heard: string[] = [];
    const said = saidOnce((words) => {
      heard.push(formatMessage(words, { quotes: false }));
    });
    for (const log of ["a.log.jsonl", "b.log.jsonl", "a.log.jsonl"]) said(tornWords(log, 3));
    expect(heard.map((words) => words.split(":")[1])).toEqual([" a.log.jsonl", " b.log.jsonl"]);
  });
});

describe("a journal left beside a torn log (Design 3)", () => {
  it("is replayed as the store opens: the torn line cut, the journal's rows appended once", async () => {
    const second = { ...stateSetFact(), id: "BBBBBBBBBBBBBBBBBBBBBB", author: "cl-vk7" };
    const storage = logged('{"type":"sliceSt');
    storage.files.set(
      jsonPathSchema.parse(`${JSON_ROOT}/store/journal.jsonl`),
      journalOf([ROW, second]),
    );
    const store = await storage.open(AUTHOR);
    expect(storage.files.get(LOG)).toBe(`${lineOf(ROW)}${lineOf(second)}`);
    expect(await store.list("sliceStateSet")).toHaveLength(1);
    expect(storage.said).toEqual([]);
  });
});

describe("a log listed and gone by its read (Design 3)", () => {
  it("reads as empty, as an undo may remove a log it made while another reads", async () => {
    const memory = memoryFileOps();
    const files = jsonFilesAt(JSON_ROOT);
    const ops = { ...memory.ops, list: () => Promise.resolve([LOG]) };
    expect((await readingAll(ops, files, FACTS, null)()).rows).toEqual([]);
  });
});

describe("a bad line before the last (Design 3, amended)", () => {
  it.each([
    ["not JSON", "not json\n", /line 2: not JSON: SyntaxError/u],
    ["a merge's markers", "<<<<<<< HEAD\n", /line 2: not JSON/u],
    [
      "not valid for its kind",
      lineOf({ ...ROW, sliceName: 7 }),
      /line 2: not a valid sliceAdded: /u,
    ],
    [
      "of no kind this dalbo knows",
      lineOf({ ...ROW, type: "sliceGone" }),
      /line 2: sliceGone isn't a kind/u,
    ],
    ["no stored fact", '{"type":"sliceAdded"}\n', /line 2: not a stored fact/u],
  ])(
    "refuses every read and write, %s, naming the log and the line, changing nothing",
    async (_, bad, why) => {
      const storage = logged(`${bad}${lineOf({ ...ROW, id: "BBBBBBBBBBBBBBBBBBBBBB" })}`);
      const before = storage.files.get(LOG);
      const store = await storage.open(AUTHOR);
      await expect(store.list("sliceAdded")).rejects.toThrow(StoreUnreadable);
      await expect(store.list("sliceAdded")).rejects.toThrow(
        "store/slices/slice-001/slice.log.jsonl, line 2: ",
      );
      await expect(store.list("sliceAdded")).rejects.toThrow(why);
      await expect(store.write([stateSetFact()])).rejects.toThrow(StoreUnreadable);
      expect(storage.files.get(LOG)).toBe(before);
    },
  );
});

/** `body` holding `folder`'s lock, given the hold. */
const underLock = (
  storage: ReturnType<typeof jsonStorage>,
  folder: StoreFolder,
  body: (hold: LockHold) => Promise<void>,
): Promise<void> => holdLock(storage.lock.port, timedBy(steppedClock()), folder, body, TEN_SECONDS);

describe("the hold it's given (chosen 2)", () => {
  it("writes under a hold it was given, never taking the lock", async () => {
    const storage = jsonStorage();
    await underLock(storage, LOCK_FOLDER, async (hold) => {
      const store = await storage.open(AUTHOR, { held: hold });
      const tries = storage.lock.tries();
      await store.write([sliceAddedFact()]);
      await store.exclusive(() => store.write([stateSetFact()]));
      expect(storage.lock.tries()).toBe(tries);
      expect(await store.list("sliceStateSet")).toHaveLength(1);
    });
  });

  it("writes nothing for facts it holds, and has nothing to undo", async () => {
    const storage = jsonStorage();
    await underLock(storage, LOCK_FOLDER, async (hold) => {
      const store = await storage.open(AUTHOR, { held: hold });
      await store.writeHeld([sliceAddedFact()], hold);
      const files = new Map(storage.files);
      const again = await store.writeHeld([sliceAddedFact()], hold);
      expect(again.written).toBe(0);
      await again.undo();
      expect(storage.files).toEqual(files);
    });
  });

  it("refuses a hold of another folder's lock", async () => {
    const storage = jsonStorage();
    const store = await storage.open(AUTHOR);
    const other = storeFolderSchema.parse("/stores/other");
    await underLock(storage, other, async (hold) => {
      await expect(store.writeHeld([sliceAddedFact()], hold)).rejects.toThrow(
        "a hold of /stores/other's lock, not /stores/repo's",
      );
      await expect(store.keepHeld([], hold)).rejects.toThrow("not /stores/repo's");
    });
  });

  it("is refused STORE_LOCKED past the wait while another holds the lock", async () => {
    const storage = jsonStorage();
    const store = await storage.open(AUTHOR);
    await storage.lock.port.tryTake(LOCK_FOLDER);
    await expect(store.write([sliceAddedFact()])).rejects.toThrow("another dalbo holds");
  });
});
