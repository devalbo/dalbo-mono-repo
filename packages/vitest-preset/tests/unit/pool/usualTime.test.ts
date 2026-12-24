import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { tempFolder } from "../../../src/inTests/tempFolders.ts";
import { askedBy, filesOf, type Usual, usualIn } from "../../../src/pool/usualTime.ts";

/** A suite's usual time, and what it asks for by it (bfg-mono-repo's cases, and slice-031h's). */

const RULES = { longFromSeconds: 120, leastForLong: 4 };
const usualOf = (ms: Usual["ms"], files: Usual["files"]): Usual => ({ ms, files });

const ASKED = [
  {
    what: "all of them, one with no report, and its least at once",
    usual: undefined,
    files: 34,
    asks: { want: 13, least: 4, patience: 0 },
  },
  {
    what: "no more than its files, nor waits for more, one of two with no report",
    usual: undefined,
    files: 2,
    asks: { want: 2, least: 2, patience: 0 },
  },
  {
    what: "one, a suite with no report and no files",
    usual: undefined,
    files: 0,
    asks: { want: 1, least: 1, patience: 0 },
  },
  {
    what: "as with no report, one whose report is of one file of its 34, however short",
    usual: usualOf(10, 1),
    files: 34,
    asks: { want: 13, least: 4, patience: 0 },
  },
  {
    what: "all of them, a long one, for a tenth of its time",
    usual: usualOf(7_800_000, 140),
    files: 140,
    asks: { want: 13, least: 4, patience: 780_000 },
  },
  {
    what: "no more than its files, nor waits for more, a long one of two",
    usual: usualOf(300_000, 2),
    files: 2,
    asks: { want: 2, least: 2, patience: 30_000 },
  },
  {
    what: "long from 120 seconds exactly",
    usual: usualOf(120_000, 34),
    files: 34,
    asks: { want: 13, least: 4, patience: 12_000 },
  },
  {
    what: "a share by its time, a short one, and never waits",
    usual: usualOf(60_000, 34),
    files: 34,
    asks: { want: 7, least: undefined, patience: 0 },
  },
  {
    what: "one, a suite of no time at all",
    usual: usualOf(0, 12),
    files: 12,
    asks: { want: 1, least: undefined, patience: 0 },
  },
];

describe("what a suite asks of a pool that lets it have 13", () => {
  it.each(ASKED)("is $what", ({ usual, files, asks }) => {
    expect(askedBy(usual, files, 13, RULES)).toEqual(asks);
  });

  it("is never more than it's let have, its least neither", () => {
    expect(askedBy(usualOf(7_800_000, 140), 140, 3, RULES)).toMatchObject({ want: 3, least: 3 });
    expect(askedBy(undefined, 34, 1, RULES)).toMatchObject({ want: 1, least: 1 });
  });
});

const reportOf = (text: Parameters<typeof writeFileSync>[1]) => {
  const path = join(tempFolder("usual-"), "tests.json");
  writeFileSync(path, text);
  return path;
};

describe("how many files a config runs", () => {
  const root = tempFolder("files-");
  mkdirSync(join(root, "tests"));
  for (const name of ["a.test.ts", "b.test.ts", "one.feature"])
    writeFileSync(join(root, "tests", name), "");
  const features = { test: { include: ["tests/*.feature"] } };

  it.each([
    {
      what: "those it names, but for those it leaves out",
      files: 1,
      test: { include: ["tests/*.test.ts"], exclude: ["tests/b.*"] },
    },
    { what: "Vitest's own, where it names none", files: 2, test: {} },
    {
      what: "each project's, one in two of them twice",
      files: 2,
      test: { projects: [features, features, "elsewhere"] },
    },
  ])("is $what", ({ files, test }) => {
    expect(filesOf(root, { test })).toBe(files);
  });
});

describe("a suite's usual time, from its last report", () => {
  it("is its files' times summed", () => {
    const testResults = [
      { name: "a.test.ts", startTime: 1000, endTime: 2000 },
      { name: "b.test.ts", startTime: 1000, endTime: 4000 },
    ];
    const path = reportOf(JSON.stringify({ startTime: 0, testResults }));
    expect(usualIn(path)).toEqual({ ms: 4000, files: 2 });
  });

  it("is none with no report, one of no files, or one that can't be read", () => {
    expect(usualIn(join(tempFolder("usual-"), "none.json"))).toBeUndefined();
    expect(usualIn(reportOf('{"testResults": []}'))).toBeUndefined();
    expect(usualIn(reportOf('{"testResults": "?"}'))).toBeUndefined();
    expect(usualIn(reportOf("{"))).toBeUndefined();
  });
});
