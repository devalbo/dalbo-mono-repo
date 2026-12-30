import { sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { formatMessage } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { journalOf, jsonPathSchema, lineOf, saidOnce } from "dalbo-store-json";
import { shownWords } from "dalbo-brands";
import { LineUnreadableError } from "dalbo-store-interface";
import { tornWords } from "#src/jsonRead.ts";
import { agentSchema } from "dalbo-facts";
import { jsonStorage } from "#tests/helpers/madeUp.ts";
import { JSON_ROOT, type JsonStorage } from "#shared-test/index.ts";

/** Design 3: a torn last line dropped and said; a bad line before it refusing every read and write. */

const AUTHOR = agentSchema.parse("cl-vk7");
const LOG = jsonPathSchema.parse(`${JSON_ROOT}/store/slices/slice-001/slice.log.jsonl`);
const ROW = { ...sliceAddedFact({}), id: "AAAAAAAAAAAAAAAAAAAAAA", author: "cl-vk7" };

/** Storage whose slice log holds a good line, then `rest`. */
const logged = (rest: Parameters<JsonStorage["files"]["set"]>[1]) => {
  const storage = jsonStorage();
  storage.files.set(LOG, `${lineOf(ROW)}${rest}`);
  return storage;
};

/** The slice log's lines, its last empty where it ends whole. */
const linesOf = ({ files }: JsonStorage) => files.get(LOG)?.split("\n") ?? [];

describe("a log's torn last line (Design 3)", () => {
  it("is dropped and said once a read, in the design's words", async () => {
    // Arrange
    const storage = logged('{"type":"sliceSt');
    const store = await storage.open(AUTHOR);

    // Act, Assert
    await expect(store.list("sliceAdded")).resolves.toHaveLength(1);
    expect(storage.said.map((words) => formatMessage(words, { quotes: false }))).toStrictEqual([
      "dalbo: store/slices/slice-001/slice.log.jsonl: its last line was torn, a write stopped partway; dropped (16 bytes)",
    ]);
  });

  it("is cut before the next write's line, which goes on a line of its own", async () => {
    // Arrange
    const storage = logged('{"type":"sliceSt');

    // Act
    const opened = await storage.open(AUTHOR);
    await opened.write([stateSetFact({})]);
    const lines = linesOf(storage);

    // Assert
    expect(lines).toHaveLength(3);
    expect(lines[1]).toMatch(/^\{"atCommit":null,/u);
  });
});

describe("a command's words (Design 3, amended 2026-12-15)", () => {
  it("are said once each, however many times its reads say them", () => {
    // Arrange
    const heard: ReturnType<typeof formatMessage>[] = [];
    const said = saidOnce((words) => {
      heard.push(formatMessage(words, { quotes: false }));
    });

    // Act
    for (const log of ["a.log.jsonl", "b.log.jsonl", "a.log.jsonl"])
      said(tornWords(shownWords(log), 3));

    // Assert
    expect(heard.map((words) => words.split(":")[1])).toStrictEqual([
      " a.log.jsonl",
      " b.log.jsonl",
    ]);
  });
});

describe("a journal left beside a torn log (Design 3)", () => {
  it("is replayed as the store opens: the torn line cut, the journal's rows appended once", async () => {
    // Arrange
    const second = { ...stateSetFact({}), id: "BBBBBBBBBBBBBBBBBBBBBB", author: "cl-vk7" };
    const storage = logged('{"type":"sliceSt');
    storage.files.set(
      jsonPathSchema.parse(`${JSON_ROOT}/store/journal.jsonl`),
      journalOf([ROW, second]),
    );

    // Act
    const store = await storage.open(AUTHOR);

    // Assert
    expect(storage.files.get(LOG)).toBe(`${lineOf(ROW)}${lineOf(second)}`);
    await expect(store.list("sliceStateSet")).resolves.toHaveLength(1);
    expect(storage.said).toStrictEqual([]);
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
      // Arrange
      const storage = logged(`${bad}${lineOf({ ...ROW, id: "BBBBBBBBBBBBBBBBBBBBBB" })}`);
      const before = storage.files.get(LOG);
      const store = await storage.open(AUTHOR);

      // Act, Assert
      await expect(store.list("sliceAdded")).rejects.toThrow(LineUnreadableError);
      await expect(store.list("sliceAdded")).rejects.toThrow(
        "store/slices/slice-001/slice.log.jsonl, line 2: ",
      );
      await expect(store.list("sliceAdded")).rejects.toThrow(why);
      await expect(store.write([stateSetFact({})])).rejects.toThrow(LineUnreadableError);
      expect(storage.files.get(LOG)).toBe(before);
    },
  );
});
