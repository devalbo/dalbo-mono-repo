import { agentSchema, fileTextSchema, jsonLogsAt, StoreLocked } from "dalbo-facts";
import { idOf, memoryLock, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { goneRowSchema, pathFromRootSchema } from "dalbo-store-interface";
import { journalOf, jsonFilesAt, lineOf, logOf, placedSchema } from "dalbo-store-json";
import { describe, expect, it } from "vitest";
import {
  JSON_ROOT,
  type KeepingOptions,
  keepingOver,
  LOCK_FOLDER,
  logged,
  memoryFileOps,
} from "#shared-test/index.ts";
import { madeUp } from "#tests/helpers/madeUp.ts";

/** What `StoreKeeping` asks for every store, of the JSON store's (slice-062c, Design 2). */

const FILES = jsonFilesAt(JSON_ROOT);
const ME = agentSchema.parse("cl-vk7");
const ANOTHER = agentSchema.parse("cl-rv1");
const ADDED = sliceAddedFact({});
const SET = stateSetFact({});
const MINE = { ...ADDED, id: idOf(ADDED, ME), author: ME };
const THEIRS = { ...SET, id: idOf(SET, ANOTHER), author: ANOTHER };
const LOG = FILES.at(logOf(placedSchema.parse(ADDED)));

/** The store's no longer this dalbo's. */
const movedOn = () => Promise.reject(new Error("moved on"));

/** A store holding `rows`, and its files. */
const holding = (rows: Parameters<typeof logged>[1], options: KeepingOptions) => {
  const memory = memoryFileOps(new Map(), new Set());
  logged(memory.files, rows);
  return { memory, store: keepingOver(memory, madeUp(), options) };
};

describe("the JSON store, where there's none", () => {
  it(
    "isn't there till it's made, and is once it is, holding nothing, whoever it's made for",
    { tags: ["test-id:U-JSON-KEEPING-01", "guarantee:store/looking-makes-nothing"] },
    async () => {
      // Arrange
      const { memory, store } = holding([], {});
      const before = store.isThere();

      // Act
      await store.madeFor(ME);

      // Assert
      expect([before, store.isThere()]).toStrictEqual([false, true]);
      expect([...memory.files.keys()][0]).toContain(jsonLogsAt(JSON_ROOT));
      await expect(store.rowsAsWritten(new Map())).resolves.toStrictEqual([]);
    },
  );

  it(
    "is brought up with nothing done: it makes nothing, and opens nobody's",
    { tags: ["test-id:U-JSON-KEEPING-02", "guarantee:store/brought-up-keeps-all"] },
    async () => {
      // Arrange
      const { memory, store } = holding([], {});

      // Act
      const opened = await store.broughtUp();

      // Assert
      expect(opened).toStrictEqual([]);
      expect(memory.done).toStrictEqual([]);
      expect(store.isThere()).toBe(false);
    },
  );
});

describe("the JSON store's rows as they were written", () => {
  it(
    "say where each is, its kind asked for or not",
    { tags: ["test-id:U-JSON-KEEPING-03", "guarantee:store/old-rows-as-they-were"] },
    async () => {
      // Arrange
      const odd = { type: "slikAsked", id: MINE.id, author: ME, atTime: ADDED.atTime };
      const { memory, store } = holding([], {});
      memory.files.set(LOG, `${lineOf(MINE)}${lineOf(odd)}`);

      // Act
      const rows = await store.rowsAsWritten(new Map());

      // Assert
      const log = FILES.fromRoot(logOf(placedSchema.parse(ADDED)));
      const { type: added, ...fields } = ADDED;
      expect(rows.map(({ type, at }) => ({ type, at }))).toStrictEqual([
        { type: added, at: { log, line: 1 } },
        { type: "slikAsked", at: { log, line: 2 } },
      ]);
      expect(rows[0]?.fields).toStrictEqual(fields);
    },
  );

  it(
    "have those of a write that was stopped partway, which is finished first",
    {
      tags: [
        "test-id:U-JSON-KEEPING-04",
        "guarantee:store/kept-whole",
        "guarantee:store/old-rows-as-they-were",
      ],
    },
    async () => {
      // Arrange
      const { memory, store } = holding([MINE], {});
      memory.files.set(FILES.journal, journalOf([THEIRS]));

      // Act
      const rows = await store.rowsAsWritten(new Map());

      // Assert
      expect(new Set(rows.map(({ id }) => id))).toStrictEqual(new Set([MINE.id, THEIRS.id]));
      expect(memory.files.has(FILES.journal)).toBe(false);
    },
  );
});

describe("the JSON store's rows, while another dalbo has its lock", () => {
  it(
    "are neither read nor rewritten, and nothing of its is touched",
    { tags: ["test-id:U-JSON-KEEPING-05"] },
    async () => {
      // Arrange
      const { port: lock } = memoryLock();
      await lock.tryTake(LOCK_FOLDER);
      const { memory, store } = holding([MINE], { lock });
      const gone = [goneRowSchema.parse({ type: "sliceAdded", id: MINE.id })];

      // Act, Assert
      await expect(store.rowsAsWritten(new Map())).rejects.toBeInstanceOf(StoreLocked);
      await expect(store.rewritten({ runner: ME, gone, rows: [] })).rejects.toBeInstanceOf(
        StoreLocked,
      );
      expect(memory.done).toStrictEqual([]);
    },
  );

  it(
    "are not read as every row is, and the other's half-done write is left to it",
    { tags: ["test-id:U-JSON-KEEPING-06"] },
    async () => {
      // Arrange
      const { port: lock } = memoryLock();
      await lock.tryTake(LOCK_FOLDER);
      const { memory, store } = holding([MINE], { lock });
      memory.files.set(FILES.journal, journalOf([THEIRS]));
      await using every = await store.everyRow();

      // Act, Assert
      await expect(every.list("sliceAdded")).rejects.toBeInstanceOf(StoreLocked);
      expect(memory.files.get(FILES.journal)).toBe(journalOf([THEIRS]));
    },
  );
});

describe("the JSON store, looked after under a hold of its lock", () => {
  it(
    "is read, rewritten and written by who has it, the lock not asked for again",
    { tags: ["test-id:U-JSON-KEEPING-07"] },
    async () => {
      // Arrange
      const { port: lock } = memoryLock();
      const { memory, store } = holding([MINE], { lock });
      const gone = [goneRowSchema.parse({ type: "sliceAdded", id: MINE.id })];
      await using outer = await store.opened(ME);

      // Act
      const read = await outer.locking(async (held) => {
        const under = keepingOver(memory, madeUp(), { lock, held });
        const rows = await under.rowsAsWritten(new Map());
        await under.rewritten({ runner: ME, gone, rows: [] });
        await using mine = await under.opened(ME);
        await mine.write([ADDED]);
        return rows;
      });

      // Assert
      expect(read.map(({ id }) => id)).toStrictEqual([MINE.id]);
      expect(memory.files.get(LOG)).toBe(fileTextSchema.parse(lineOf(MINE)));
    },
  );
});

describe("the JSON store's every row", () => {
  it(
    "is whoever wrote it, a stopped write finished first",
    {
      tags: [
        "test-id:U-JSON-KEEPING-08",
        "guarantee:store/every-fact-once",
        "guarantee:store/kept-whole",
      ],
    },
    async () => {
      // Arrange
      const { memory, store } = holding([MINE], {});
      memory.files.set(FILES.journal, journalOf([THEIRS]));

      // Act
      await using every = await store.everyRow();
      const added = await every.list("sliceAdded");
      const set = await every.list("sliceStateSet");

      // Assert
      expect([added, set].map(([row]) => row?.author)).toStrictEqual([ME, ANOTHER]);
    },
  );

  it(
    "finishes no write where the store has moved on since",
    { tags: ["test-id:U-JSON-KEEPING-09"] },
    async () => {
      // Arrange
      const { memory, store } = holding([MINE], { stillCurrent: movedOn });
      memory.files.set(FILES.journal, journalOf([THEIRS]));
      await using every = await store.everyRow();

      // Act, Assert
      await expect(every.list("sliceAdded")).rejects.toThrow("moved on");
      expect(memory.files.has(FILES.journal)).toBe(true);
    },
  );
});

describe("the JSON store's rewrite, asked for again, as after a stop", () => {
  it(
    "ends as it did the first time, and nobody's was made",
    { tags: ["test-id:U-JSON-KEEPING-10", "guarantee:store/rewritten-whole"] },
    async () => {
      // Arrange
      const { memory, store } = holding([MINE], {});
      const gone = [goneRowSchema.parse({ type: "sliceAdded", id: MINE.id })];
      const rewriting = { runner: ME, gone, rows: [{ fact: SET, id: THEIRS.id, author: ANOTHER }] };
      const first = await store.rewritten(rewriting);
      const [files, writes] = [new Map(memory.files), memory.done.length];

      // Act
      const second = await store.rewritten(rewriting);

      // Assert
      expect([first, second]).toStrictEqual([[], []]);
      expect(memory.files).toStrictEqual(files);
      expect(memory.done.slice(writes).filter((op) => !/^(?:read|list) /u.test(op))).toStrictEqual(
        [],
      );
    },
  );
});

describe("the JSON store, opened", () => {
  it(
    "keeps what it's given as its author, where every row is read",
    { tags: ["test-id:U-JSON-KEEPING-11", "guarantee:store/kept-as-given"] },
    async () => {
      // Arrange
      const { memory, store } = holding([], {});
      await using mine = await store.opened(ME);

      // Act
      await mine.write([ADDED]);

      // Assert
      expect(memory.files.get(LOG)).toBe(fileTextSchema.parse(lineOf(MINE)));
    },
  );

  it.each([
    ["store/days/2026-12-28.log.jsonl", "a-log"],
    ["store/journal.jsonl", "its-working-file"],
    ["store/pages-stale.jsonl", "its-working-file"],
    ["store/pages-to-write/one.json", "its-working-file"],
    ["store/days/2026-12-28.log.jsonl.writing", "its-working-file"],
    ["slices/slice-001/slice.md.writing", "its-working-file"],
    ["slices/slice-001/slice.md", "neither"],
    ["stored/days/2026-12-28.log.jsonl", "neither"],
  ])("says of %s that it's %s", { tags: ["test-id:U-JSON-KEEPING-12"] }, async (path, is) => {
    // Arrange
    await using mine = await holding([], {}).store.opened(ME);

    // Act, Assert
    expect(mine.fileIs(pathFromRootSchema.parse(path))).toBe(is);
  });
});
