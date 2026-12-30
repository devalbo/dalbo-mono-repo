import { agentSchema, fileTextSchema } from "dalbo-facts";
import { factOf, idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import { JSON_ROOT, jsonStorageOf } from "#shared-test/index.ts";
import { replayOf } from "#src/journal.ts";
import { type LogTexts, sameTexts } from "#src/jsonRead.ts";
import { logPathSchema } from "#src/logs.ts";
import { jsonStorage, madeUp } from "#tests/helpers/madeUp.ts";

/** What planted faults found nothing tried (slice-057f): the logs told apart, and what a write notes, asks and keeps. */

const AUTHOR = agentSchema.parse("cl-rp1");
const SLICE = sliceAddedFact({});
/** On no made-up page. */
const PAGELESS = factOf("repoNamed", {});
/** On a page the flags can turn off. */
const FLAGGED = factOf("slikWritten", {});

/** A config that can't be read. */
const noFlags = () => () => Promise.reject(new Error("not a config"));

const textsOf = (...said: readonly ("one" | "two")[]): LogTexts =>
  new Map(
    said.map((text, at) => [
      logPathSchema.parse(`days/2026-12-0${String(at + 1)}.log.jsonl`),
      fileTextSchema.parse(text),
    ]),
  );

describe("two reads of the logs", () => {
  it("are the same where each log's text is, and not where one says something else or there's one more", () => {
    // Act, Assert
    expect(sameTexts(textsOf("one", "two"), textsOf("one", "two"))).toBe(true);
    expect(sameTexts(textsOf("one", "two"), textsOf("one", "one"))).toBe(false);
    expect(sameTexts(textsOf("one"), textsOf("one", "two"))).toBe(false);
  });
});

describe("a journal with a row that has no id", () => {
  it("is torn, and nothing of it is kept", () => {
    // Arrange
    const row = JSON.stringify({ ...SLICE, author: AUTHOR });

    // Act
    const replay = replayOf(fileTextSchema.parse(`${row}\n{"rows":1}\n`), new Map());

    // Assert
    expect(replay).toStrictEqual({ whole: false, cuts: [], appends: [], wholes: [] });
  });
});

describe("a write of some rows that are on a page, and some that aren't", () => {
  it("notes those that are, and no more", async () => {
    // Arrange
    const storage = jsonStorage();
    const store = await storage.open(AUTHOR);
    const wrote = vi.spyOn(storage.last().ops, "writeWhole");

    // Act
    await store.write([SLICE, PAGELESS]);

    // Assert
    const [note] = wrote.mock.calls.map((given) => given.join(" "));
    expect(note).toContain("/pages-to-write/");
    expect(note).toContain(idOf(SLICE, AUTHOR));
    expect(note).not.toContain(idOf(PAGELESS, AUTHOR));
  });

  it("asks the flags where any is on a page they can turn off, and keeps none where they can't be read", async () => {
    // Arrange
    const store = await jsonStorageOf({ ...madeUp(), flags: noFlags }).open(AUTHOR);

    // Act
    const written = store.write([SLICE, FLAGGED]);

    // Assert
    await expect(written).rejects.toThrow("not a config");
    await expect(store.list("sliceAdded")).resolves.toStrictEqual([]);
  });
});

describe("a row given twice in one write", () => {
  it("is in its log once", async () => {
    // Arrange
    const storage = jsonStorage();
    const store = await storage.open(AUTHOR);
    const row = { id: idOf(SLICE, AUTHOR), author: AUTHOR, fact: SLICE };

    // Act
    await store.keep([row, row]);

    // Assert
    const logs = [...storage.files].filter(([path]) => path.endsWith(".log.jsonl"));
    expect(logs.map(([, text]) => text.split(row.id))).toStrictEqual([
      [expect.any(String), expect.any(String)],
    ]);
  });
});

describe("a line that can't be read", () => {
  it("is refused by the JSON store's name, and where that store is", async () => {
    // Arrange
    const storage = jsonStorage();
    const store = await storage.open(AUTHOR);
    await store.write([SLICE]);
    for (const [path] of [...storage.files].filter(([each]) => each.endsWith(".log.jsonl")))
      await storage.last().ops.append(path, fileTextSchema.parse("not a row\n"));

    // Act
    const later = await storage.open(AUTHOR);

    // Assert
    await expect(later.list("sliceAdded")).rejects.toMatchObject({
      name: "LineUnreadableError",
      store: "jsonl-fs",
      root: JSON_ROOT,
    });
  });
});
