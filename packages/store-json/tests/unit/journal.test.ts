import { describe, expect, it } from "vitest";
import { fileTextSchema } from "dalbo-facts";
import { journalOf, replayOf, rewriteJournalOf } from "#src/journal.ts";
import { type LogPath, type LogRead, lineOf, logPathSchema, readLog } from "#src/logs.ts";
import { rowOf } from "dalbo-facts/shared-test";
import type { z } from "zod";

type Words = z.input<typeof fileTextSchema>;

const text = (words: Words) => fileTextSchema.parse(words);
const log = (path: z.input<typeof logPathSchema>): LogPath => logPathSchema.parse(path);
const SLICE_LOG = log("slices/slice-003a2a/slice.log.jsonl");
const DAY_LOG = log("days/2026-12-14.log.jsonl");

const added = {
  type: "sliceAdded",
  id: "AAAAAAAAAAAAAAAAAAAAAA",
  author: "cl-vk7",
  ...rowOf("sliceAdded", {}),
};
const owner = {
  type: "sliceOwnerSet",
  id: "BBBBBBBBBBBBBBBBBBBBBB",
  author: "cl-vk7",
  ...rowOf("sliceOwnerSet", {}),
};
const named = {
  type: "repoNamed",
  id: "CCCCCCCCCCCCCCCCCCCCCC",
  author: "cl-vk7",
  ...rowOf("repoNamed", {}),
};

const logs = (entries: readonly (readonly [LogPath, Words])[]): ReadonlyMap<LogPath, LogRead> =>
  new Map(entries.map(([path, words]) => [path, readLog(text(words))]));

/** `journal` stopped at each of its bytes but its last. */
const stopsOf = (journal: Words) =>
  Array.from({ length: journal.length }, (_, bytes) => text(journal.slice(0, bytes)));

/** Lines, then the count said of them: rows, or logs. */
const counted = (lines: Words, of: "rows" | "logs", count: 1 | 2) =>
  text(`${lines}{"${of}":${String(count)}}\n`);

describe("journalOf, a write's journal (Design 3)", () => {
  it("is each row's line, then their count", () => {
    // Act, Assert
    expect(journalOf([added, named])).toBe(`${lineOf(added)}${lineOf(named)}{"rows":2}\n`);
    expect(journalOf([])).toBe('{"rows":0}\n');
  });
});

describe("replayOf, a whole journal (Design 3)", () => {
  it("appends each row to its log, grouped, where it's missing", () => {
    // Act
    const replay = replayOf(journalOf([added, owner, named]), logs([]));

    // Assert
    expect(replay).toStrictEqual({
      whole: true,
      cuts: [],
      appends: [
        { log: SLICE_LOG, lines: `${lineOf(added)}${lineOf(owner)}` },
        { log: DAY_LOG, lines: lineOf(named) },
      ],
      wholes: [],
    });
  });

  it("leaves a row its log holds by id, and holds nothing to do when all are there", () => {
    // Arrange
    const held = logs([[SLICE_LOG, `${lineOf(added)}${lineOf(owner)}`]]);

    // Act, Assert
    expect(replayOf(journalOf([added, owner, named]), held).appends).toStrictEqual([
      { log: DAY_LOG, lines: lineOf(named) },
    ]);
    expect(replayOf(journalOf([added, owner]), held)).toStrictEqual({
      whole: true,
      cuts: [],
      appends: [],
      wholes: [],
    });
  });
});

describe("replayOf, a whole journal over a log that isn't as it left it (Design 3)", () => {
  it("cuts a log's torn last line before appending, its row appended whole", () => {
    // Arrange
    const torn = logs([[SLICE_LOG, `${lineOf(added)}${lineOf(owner).slice(0, 30)}`]]);

    // Act
    const replay = replayOf(journalOf([added, owner]), torn);

    // Assert
    expect(replay.cuts).toStrictEqual([{ log: SLICE_LOG, to: lineOf(added).length }]);
    expect(replay.appends).toStrictEqual([{ log: SLICE_LOG, lines: lineOf(owner) }]);
  });

  it("reads a log's other lines' ids whatever they hold, a line with none skipped", () => {
    // Arrange
    const odd = logs([[SLICE_LOG, `{"note":"no id"}\n${lineOf(added)}`]]);

    // Act, Assert
    expect(replayOf(journalOf([added]), odd).appends).toStrictEqual([]);
  });
});

describe("replayOf, a journal torn (Design 3)", () => {
  const whole = journalOf([added, owner, named]);

  it("keeps nothing of a journal stopped at any byte, even at a line's end", () => {
    // Act, Assert
    for (const torn of stopsOf(whole)) {
      expect(replayOf(torn, logs([]))).toStrictEqual({
        whole: false,
        cuts: [],
        appends: [],
        wholes: [],
      });
    }
  });

  it("keeps nothing of a journal whose count isn't its rows', or whose row isn't one", () => {
    // Act, Assert
    expect(replayOf(counted(lineOf(added), "rows", 2), logs([])).whole).toBe(false);
    expect(replayOf(counted('{"type":"sliceAdded"}\n', "rows", 1), logs([])).whole).toBe(false);
    expect(replayOf(counted('{"no":"place"}\n', "rows", 1), logs([])).whole).toBe(false);
    expect(replayOf(text(`not json\n{"rows":0}\n`), logs([])).whole).toBe(false);
  });
});

describe("a rewrite's journal: each log's whole text (slice-012c, R8; round 7, 23)", () => {
  const texts = new Map([
    [SLICE_LOG, text(`${lineOf(added)}${lineOf(owner)}`)],
    [DAY_LOG, text("")],
  ]);
  const journal = rewriteJournalOf(texts);

  it("is each log and its text, a line each, then their count; replayed by writing each whole", () => {
    // Assert
    expect(journal).toBe(
      `${lineOf({ log: SLICE_LOG, text: texts.get(SLICE_LOG) })}${lineOf({ log: DAY_LOG, text: "" })}{"logs":2}\n`,
    );

    // Arrange
    const held = logs([[SLICE_LOG, `${lineOf(named)}{"torn`]]);

    // Act, Assert
    expect(replayOf(journal, held)).toStrictEqual({
      whole: true,
      cuts: [],
      appends: [],
      wholes: [...texts].map(([path, words]) => ({ log: path, text: words })),
    });
  });

  it("keeps nothing of one stopped at any byte, whose count isn't its logs', or whose line isn't one", () => {
    // Act, Assert
    for (const torn of stopsOf(journal)) {
      expect(replayOf(torn, logs([])).whole).toBe(false);
    }

    // Arrange
    const one = lineOf({ log: DAY_LOG, text: "" });

    // Act, Assert
    expect(replayOf(counted(one, "logs", 2), logs([])).whole).toBe(false);
    expect(replayOf(counted('{"log":"days/x.log.jsonl"}\n', "logs", 1), logs([])).whole).toBe(
      false,
    );
    expect(replayOf(text(`not json\n{"logs":0}\n`), logs([])).whole).toBe(false);
  });
});
