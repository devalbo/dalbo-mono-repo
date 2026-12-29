import { agentSchema, fileTextSchema, jsonLogsAt } from "dalbo-facts";
import { idOf, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { goneRowSchema, pathFromRootSchema } from "dalbo-store-interface";
import { journalOf, jsonFilesAt, lineOf, logOf, placedSchema } from "dalbo-store-json";
import { describe, expect, it } from "vitest";
import {
  JSON_ROOT,
  type KeepingOptions,
  keepingOver,
  logged,
  memoryFileOps,
} from "#shared-test/index.ts";
import { madeUp } from "#tests/helpers/madeUp.ts";

/** What `StoreKeeping` asks for every store, of the JSON store's (slice-062c, Design 2). */

const FILES = jsonFilesAt(JSON_ROOT);
const ME = agentSchema.parse("cl-vk7");
const ANOTHER = agentSchema.parse("cl-rv1");
const ADDED = sliceAddedFact();
const SET = stateSetFact();
const MINE = { ...ADDED, id: idOf(ADDED, ME), author: ME };
const THEIRS = { ...SET, id: idOf(SET, ANOTHER), author: ANOTHER };
const LOG = FILES.at(logOf(placedSchema.parse(ADDED)));

/** The store's no longer this dalbo's. */
const movedOn = () => Promise.reject(new Error("moved on"));

/** A store holding `rows`, and its files. */
const holding = (rows: Parameters<typeof logged>[1], options: KeepingOptions) => {
  const memory = memoryFileOps();
  logged(memory.files, rows);
  return { memory, store: keepingOver(memory, madeUp(), options) };
};

describe("the JSON store, where there's none", () => {
  it("isn't there till it's made, and is once it is, holding nothing, whoever it's made for", async () => {
    // Arrange
    const { memory, store } = holding([], {});
    const before = store.isThere();

    // Act
    await store.madeFor(ME);

    // Assert
    expect([before, store.isThere()]).toStrictEqual([false, true]);
    expect([...memory.files.keys()][0]).toContain(jsonLogsAt(JSON_ROOT));
    await expect(store.rowsAsWritten(new Map())).resolves.toStrictEqual([]);
  });

  it("is brought up with nothing done: it makes nothing, and opens nobody's", async () => {
    // Arrange
    const { memory, store } = holding([], {});

    // Act
    const opened = await store.broughtUp();

    // Assert
    expect(opened).toStrictEqual([]);
    expect(memory.done).toStrictEqual([]);
    expect(store.isThere()).toBe(false);
  });
});

describe("the JSON store's rows as they were written", () => {
  it("say where each is, its kind asked for or not", async () => {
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
  });

  it("have those of a write that was stopped partway, which is finished first", async () => {
    // Arrange
    const { memory, store } = holding([MINE], {});
    memory.files.set(FILES.journal, journalOf([THEIRS]));

    // Act
    const rows = await store.rowsAsWritten(new Map());

    // Assert
    expect(new Set(rows.map(({ id }) => id))).toStrictEqual(new Set([MINE.id, THEIRS.id]));
    expect(memory.files.has(FILES.journal)).toBe(false);
  });
});

describe("the JSON store's every row", () => {
  it("is whoever wrote it, a stopped write finished first", async () => {
    // Arrange
    const { memory, store } = holding([MINE], {});
    memory.files.set(FILES.journal, journalOf([THEIRS]));

    // Act
    await using every = await store.everyRow();
    const added = await every.list("sliceAdded");
    const set = await every.list("sliceStateSet");

    // Assert
    expect([added, set].map(([row]) => row?.author)).toStrictEqual([ME, ANOTHER]);
  });

  it("finishes no write where the store has moved on since", async () => {
    // Arrange
    const { memory, store } = holding([MINE], { stillCurrent: movedOn });
    memory.files.set(FILES.journal, journalOf([THEIRS]));
    await using every = await store.everyRow();

    // Act, Assert
    await expect(every.list("sliceAdded")).rejects.toThrow("moved on");
    expect(memory.files.has(FILES.journal)).toBe(true);
  });
});

describe("the JSON store's rewrite, asked for again, as after a stop", () => {
  it("ends as it did the first time, and nobody's was made", async () => {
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
  });
});

describe("the JSON store, opened", () => {
  it("keeps what it's given as its author, where every row is read", async () => {
    // Arrange
    const { memory, store } = holding([], {});
    await using mine = await store.opened(ME);

    // Act
    await mine.write([ADDED]);

    // Assert
    expect(memory.files.get(LOG)).toBe(fileTextSchema.parse(lineOf(MINE)));
  });

  it.each([
    ["store/days/2026-12-28.log.jsonl", "a-log"],
    ["store/journal.jsonl", "its-working-file"],
    ["store/pages-stale.jsonl", "its-working-file"],
    ["store/pages-to-write/one.json", "its-working-file"],
    ["store/days/2026-12-28.log.jsonl.writing", "its-working-file"],
    ["slices/slice-001/slice.md.writing", "its-working-file"],
    ["slices/slice-001/slice.md", "neither"],
    ["stored/days/2026-12-28.log.jsonl", "neither"],
  ])("says of %s that it's %s", async (path, is) => {
    // Arrange
    await using mine = await holding([], {}).store.opened(ME);

    // Act, Assert
    expect(mine.fileIs(pathFromRootSchema.parse(path))).toBe(is);
  });
});
