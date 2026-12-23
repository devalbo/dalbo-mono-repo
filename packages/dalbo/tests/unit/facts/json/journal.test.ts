import { describe, expect, it } from "vitest";
import { fileTextSchema } from "../../../../src/facts/basics/paths.ts";
import { journalOf, replayOf, rewriteJournalOf } from "../../../../src/facts/json/journal.ts";
import {
  type LogPath,
  type LogRead,
  lineOf,
  logPathSchema,
  readLog,
} from "../../../../src/facts/json/logs.ts";
import { rowOf } from "../../../helpers/kindRows.ts";

const text = (words: string) => fileTextSchema.parse(words);
const log = (path: string): LogPath => logPathSchema.parse(path);
const SLICE_LOG = log("slices/slice-003a2a/slice.log.jsonl");
const DAY_LOG = log("days/2026-12-14.log.jsonl");

const added = {
  type: "sliceAdded",
  id: "AAAAAAAAAAAAAAAAAAAAAA",
  author: "cl-vk7",
  ...rowOf("sliceAdded"),
};
const owner = {
  type: "sliceOwnerSet",
  id: "BBBBBBBBBBBBBBBBBBBBBB",
  author: "cl-vk7",
  ...rowOf("sliceOwnerSet"),
};
const named = {
  type: "repoNamed",
  id: "CCCCCCCCCCCCCCCCCCCCCC",
  author: "cl-vk7",
  ...rowOf("repoNamed"),
};

const logs = (entries: readonly (readonly [LogPath, string])[]): ReadonlyMap<LogPath, LogRead> =>
  new Map(entries.map(([path, words]) => [path, readLog(text(words))]));

describe("journalOf, a write's journal (Design 3)", () => {
  it("is each row's line, then their count", () => {
    expect(journalOf([added, named])).toBe(`${lineOf(added)}${lineOf(named)}{"rows":2}\n`);
    expect(journalOf([])).toBe('{"rows":0}\n');
  });
});

describe("replayOf, a whole journal (Design 3)", () => {
  it("appends each row to its log, grouped, where it's missing", () => {
    const replay = replayOf(journalOf([added, owner, named]), logs([]));
    expect(replay).toEqual({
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
    const held = logs([[SLICE_LOG, `${lineOf(added)}${lineOf(owner)}`]]);
    expect(replayOf(journalOf([added, owner, named]), held).appends).toEqual([
      { log: DAY_LOG, lines: lineOf(named) },
    ]);
    expect(replayOf(journalOf([added, owner]), held)).toEqual({
      whole: true,
      cuts: [],
      appends: [],
      wholes: [],
    });
  });

  it("cuts a log's torn last line before appending, its row appended whole", () => {
    const torn = logs([[SLICE_LOG, `${lineOf(added)}${lineOf(owner).slice(0, 30)}`]]);
    const replay = replayOf(journalOf([added, owner]), torn);
    expect(replay.cuts).toEqual([{ log: SLICE_LOG, to: lineOf(added).length }]);
    expect(replay.appends).toEqual([{ log: SLICE_LOG, lines: lineOf(owner) }]);
  });

  it("reads a log's other lines' ids whatever they hold, a line with none skipped", () => {
    const odd = logs([[SLICE_LOG, `{"note":"no id"}\n${lineOf(added)}`]]);
    expect(replayOf(journalOf([added]), odd).appends).toEqual([]);
  });
});

describe("replayOf, a journal torn (Design 3)", () => {
  const whole = journalOf([added, owner, named]);
  const tornAt = (bytes: number) => replayOf(text(whole.slice(0, bytes)), logs([]));

  it("keeps nothing of a journal stopped at any byte, even at a line's end", () => {
    for (let bytes = 0; bytes < whole.length; bytes += 1) {
      expect(tornAt(bytes)).toEqual({ whole: false, cuts: [], appends: [], wholes: [] });
    }
  });

  it("keeps nothing of a journal whose count isn't its rows', or whose row isn't one", () => {
    const counted = (rows: string, count: number) => text(`${rows}{"rows":${String(count)}}\n`);
    expect(replayOf(counted(lineOf(added), 2), logs([])).whole).toBe(false);
    expect(replayOf(counted('{"type":"sliceAdded"}\n', 1), logs([])).whole).toBe(false);
    expect(replayOf(counted('{"no":"place"}\n', 1), logs([])).whole).toBe(false);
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
    expect(journal).toBe(
      `${lineOf({ log: SLICE_LOG, text: texts.get(SLICE_LOG) })}${lineOf({ log: DAY_LOG, text: "" })}{"logs":2}\n`,
    );
    const held = logs([[SLICE_LOG, `${lineOf(named)}{"torn`]]);
    expect(replayOf(journal, held)).toEqual({
      whole: true,
      cuts: [],
      appends: [],
      wholes: [...texts].map(([path, words]) => ({ log: path, text: words })),
    });
  });

  it("keeps nothing of one stopped at any byte, whose count isn't its logs', or whose line isn't one", () => {
    for (let bytes = 0; bytes < journal.length; bytes += 1) {
      expect(replayOf(text(journal.slice(0, bytes)), logs([])).whole).toBe(false);
    }
    const counted = (lines: string, count: number) => text(`${lines}{"logs":${String(count)}}\n`);
    const one = lineOf({ log: DAY_LOG, text: "" });
    expect(replayOf(counted(one, 2), logs([])).whole).toBe(false);
    expect(replayOf(counted('{"log":"days/x.log.jsonl"}\n', 1), logs([])).whole).toBe(false);
    expect(replayOf(text(`not json\n{"logs":0}\n`), logs([])).whole).toBe(false);
  });
});
