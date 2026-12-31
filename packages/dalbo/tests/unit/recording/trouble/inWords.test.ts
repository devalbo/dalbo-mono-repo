import { type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { inWords } from "#src/recording/trouble/inWords.ts";
import { faultSaid } from "#src/recording/trouble/faultWords.ts";
import type { Report, Trouble } from "#src/recording/trouble/trouble.contract.ts";
import { reportWith, type TroubleWritten, waitOn, WORKED } from "./reports.ts";

/** A report in a sentence or two, and a store's fault in a few words (slice-033d2, Design 3). */

type FaultWritten = Extract<TroubleWritten, { readonly is: "store-fault" }>;
type Written = NonNullable<FaultWritten["writing"]>;
type Fault = Extract<Trouble, { readonly is: "store-fault" }>;

const FAULT: FaultWritten = {
  is: "store-fault",
  code: "STORE_WRITE_FAILED",
  stores: ["evolu"],
  problem: { is: "file", code: "ENOSPC" },
  message: "ENOSPC",
  row: null,
};
const isFault = (trouble: Trouble): trouble is Fault => trouble.is === "store-fault";
const saidOf = (over: Partial<FaultWritten>): ShownWords | undefined =>
  reportWith({ troubles: [{ ...FAULT, ...over }] })
    .troubles.filter((trouble) => isFault(trouble))
    .map((fault) => faultSaid(fault))
    .at(0);
const SINCE = "2026-12-27T21:00:00.000Z";
type Held = NonNullable<Parameters<typeof reportWith>[0]["holds"]>;
const held = (lock: Held[number]["lock"], ms: Held[number]["ms"]): Held[number] => ({
  lock,
  since: SINCE,
  ended: true,
  ms,
  waitedInsideMs: 0,
  steps: [],
  inNoStepMs: 0,
});
/** The folder's lock had twice, and the pages' once. */
const HOLDS: Held = [held("folder", 1000), held("folder", 2000), held("pages", 100)];
const writing = (...stores: Written["stores"]): Written => ({
  rows: [{ type: "sliceAdded", many: 1 }],
  stores,
});

describe("where a store's fault was, in words", () => {
  it.each<readonly [FaultWritten["where"], ShownWords]>([
    [
      { is: "database", of: "cl-a", making: false },
      shownWords("evolu: ENOSPC, in cl-a's database"),
    ],
    [
      { is: "database", of: "cl-a", making: true },
      shownWords("evolu: ENOSPC, making cl-a's database"),
    ],
    [{ is: "database", of: null, making: false }, shownWords("evolu: ENOSPC")],
    [{ is: "secret", of: "cl-a" }, shownWords("evolu: ENOSPC, in cl-a's secret")],
    [{ is: "secret", of: null }, shownWords("evolu: ENOSPC, in the group's secret")],
    [{ is: "evolu-folder" }, shownWords("evolu: ENOSPC, in Evolu's folder")],
    [{ is: "file", file: "store/a.jsonl" }, shownWords("evolu: ENOSPC, in store/a.jsonl")],
    [null, shownWords("evolu: ENOSPC")],
  ])("for %j", (where, said) => {
    // Act, Assert
    expect(saidOf({ where })).toBe(said);
  });

  it("isn't said again of a log's line, whose words have it", () => {
    // Act
    const said = saidOf({
      problem: { is: "log-line", log: "store/a.jsonl", line: 3 },
      message: "store/a.jsonl, line 3",
      where: { is: "file", file: "store/a.jsonl" },
    });

    // Assert
    expect(said).toBe("evolu: store/a.jsonl, line 3");
  });
});

describe("what came of the write, in words", () => {
  it.each<readonly [ShownWords, Written | null]>([
    [shownWords("nothing was written"), null],
    [shownWords("nothing was kept"), writing({ store: "sqlite", lacked: 1, has: "not-kept" })],
    [
      shownWords("kept in sqlite and evolu, and not in jsonl-fs"),
      writing(
        { store: "sqlite", lacked: 1, has: "kept" },
        { store: "evolu", lacked: 1, has: "kept" },
        { store: "jsonl-fs", lacked: 1, has: "not-kept" },
      ),
    ],
    [
      shownWords("jsonl-fs may have it"),
      writing(
        { store: "sqlite", lacked: 1, has: "not-kept" },
        { store: "jsonl-fs", lacked: 1, has: "perhaps" },
      ),
    ],
    [
      shownWords("kept in sqlite, and jsonl-fs may have it"),
      writing(
        { store: "sqlite", lacked: 1, has: "kept" },
        { store: "jsonl-fs", lacked: 1, has: "perhaps" },
      ),
    ],
    [shownWords("kept in sqlite"), writing({ store: "sqlite", lacked: 1, has: "kept" })],
  ])("%s", (said, wrote) => {
    // Act, Assert
    expect(saidOf({ writing: wrote })).toBe(`evolu: ENOSPC; ${said}`);
  });
});

describe("what came of a copy, in words", () => {
  const eight: Written["rows"] = [
    { type: "sliceAdded", many: 5 },
    { type: "commandRan", many: 3 },
  ];
  it.each<readonly [ShownWords, Written["stores"]]>([
    [
      shownWords("kept in sqlite, and not in jsonl-fs, which lacked 1 of them"),
      [
        { store: "sqlite", lacked: 8, has: "kept" },
        { store: "jsonl-fs", lacked: 1, has: "not-kept" },
      ],
    ],
    [
      shownWords("kept in sqlite and evolu, and not in jsonl-fs"),
      [
        { store: "sqlite", lacked: 8, has: "kept" },
        { store: "evolu", lacked: 2, has: "kept" },
        { store: "jsonl-fs", lacked: 8, has: "not-kept" },
      ],
    ],
    [
      shownWords("kept in evolu, and not in sqlite, and jsonl-fs, which lacked 1 of them"),
      [
        { store: "sqlite", lacked: 8, has: "not-kept" },
        { store: "evolu", lacked: 2, has: "kept" },
        { store: "jsonl-fs", lacked: 1, has: "not-kept" },
      ],
    ],
  ])("%s", (said, stores) => {
    // Act, Assert
    expect(saidOf({ writing: { rows: eight, stores } })).toBe(`evolu: ENOSPC; ${said}`);
  });
});

describe("a report in a sentence or two", () => {
  it.each<readonly [ShownWords, Report]>([
    [
      shownWords(
        "refused the folder lock. label took 10.1 s, 10.0 s of it waiting for locks, and is allowed 5.0 s of its own",
      ),
      reportWith({ allowed: { is: "ms", ownMs: 5000, holdMs: 2000, why: "usual" } }),
    ],
    [
      shownWords("refused the folder lock. label took 10.1 s, 3.5 s of it waiting for locks"),
      reportWith({ waits: [waitOn("folder", 1500, []), waitOn("sqlite", 2000, [])] }),
    ],
    [
      shownWords("label took 10.1 s"),
      reportWith({ troubles: [{ is: "too-slow", ownMs: 10_120 }], waits: [] }),
    ],
    [
      shownWords(
        "label took 10.1 s. it held the folder lock for 2.0 s, the pages lock for 0.1 s. it hadn't ended when this was written",
      ),
      reportWith({
        troubles: [{ is: "held-too-long", lock: "folder", ms: 2000, since: SINCE }],
        waits: [],
        ended: false,
        holds: HOLDS,
      }),
    ],
  ])("%s", (said, report) => {
    // Act, Assert
    expect(inWords(report)).toBe(said);
  });
});

describe("what a command had of the computer, in words (slice-033d3)", () => {
  it.each([
    [3, "3 times"],
    [1, "once"],
  ])("is said last, its memory too, one that waited for it %s", (waitsForMemory, often) => {
    // Act
    const said = inWords(reportWith({ worked: { ...WORKED, waitsForMemory } }));

    // Assert
    expect(said).toContain(
      `. it was mostly kept waiting by the computer or the network, at work for 1.2 s of 10.1 s; dalbo had held 412 MB at the most since it started, and waited ${often} for memory to be read from disk`,
    );
  });

  it("isn't, of a report an older dalbo wrote", () => {
    // Act, Assert
    expect(inWords(reportWith({}))).not.toContain("it was mostly");
  });
});
