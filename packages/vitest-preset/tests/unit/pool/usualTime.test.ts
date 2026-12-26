import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { tempFolder } from "#src/inTests/tempFolders.ts";
import { askedBy, filesOf, partAsks, wholeRunIn } from "#src/pool/usualTime.ts";

/** A suite's usual time, and what it asks for by it (bfg-mono-repo's cases, and slice-031h's). */

const RULES = { longFromSeconds: 120, leastForLong: 4 };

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
    what: "all of them, a long one, for a tenth of its time",
    usual: 7_800_000,
    files: 140,
    asks: { want: 13, least: 4, patience: 780_000 },
  },
  {
    what: "no more than its files, nor waits for more, a long one of two",
    usual: 300_000,
    files: 2,
    asks: { want: 2, least: 2, patience: 30_000 },
  },
  {
    what: "long from 120 seconds exactly",
    usual: 120_000,
    files: 34,
    asks: { want: 13, least: 4, patience: 12_000 },
  },
  {
    what: "a share by its time, a short one, and starts with one",
    usual: 60_000,
    files: 34,
    asks: { want: 7, least: 1, patience: 0 },
  },
  {
    what: "one, a suite of no time at all",
    usual: 0,
    files: 12,
    asks: { want: 1, least: 1, patience: 0 },
  },
];

describe("what a suite asks of a pool that lets it have 13", () => {
  it.each(ASKED)("is $what", ({ usual, files, asks }) => {
    expect(askedBy(usual, files, 13, RULES)).toEqual(asks);
  });

  it("is never more than it's let have, its least neither", () => {
    expect(askedBy(7_800_000, 140, 3, RULES)).toMatchObject({ want: 3, least: 3 });
    expect(askedBy(undefined, 34, 1, RULES)).toMatchObject({ want: 1, least: 1 });
  });
});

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

describe("what a run of part of a suite asks", () => {
  it("is a long suite's least, starting with one, and no more than the files or the pool", () => {
    expect(partAsks(34, 13, 4)).toEqual({ want: 4, least: 1, patience: 0 });
    expect(partAsks(2, 13, 4).want).toBe(2);
    expect(partAsks(34, 3, 4).want).toBe(3);
    expect(partAsks(0, 13, 4).want).toBe(1);
  });
});

/** A package whose last run left `report`. */
const packageWith = (report: Parameters<typeof writeFileSync>[1]) => {
  const root = tempFolder("usual-");
  mkdirSync(join(root, ".check", "numbers"), { recursive: true });
  writeFileSync(join(root, ".check", "numbers", "unit-tests.json"), report);
  return root;
};
const LEFT = JSON.stringify({
  startTime: 1000,
  success: true,
  testResults: [
    { name: "a.test.ts", startTime: 1000, endTime: 2000 },
    { name: "b.test.ts", startTime: 1000, endTime: 4000 },
  ],
});

describe("what a suite's whole run took", () => {
  it("is its files' times summed, in seconds", () => {
    // Arrange
    const root = packageWith(LEFT);

    // Act
    const took = wholeRunIn(root, "unit", 1000);

    // Assert
    expect(took).toBe(4);
  });

  it.each([
    ["the report is of a run before", LEFT, 1001],
    ["it ran no files", '{"startTime": 1000, "success": true, "testResults": []}', 1000],
    ["it failed", LEFT.replace("true", "false"), 1000],
  ])("is none where %s", (_where, report, since) => {
    // Arrange
    const root = packageWith(report);

    // Act
    const took = wholeRunIn(root, "unit", since);

    // Assert
    expect(took).toBeNull();
  });
});
