// @vitest-environment node
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FULL_SHARE_MS, reportOf, usualIn, wantOf } from "../src/usualTime.ts";
import type { Usual } from "../src/usualTime.ts";

/**
 * A suite's usual time, and the claim on free workers in proportion to it (src/usualTime.ts;
 * roadmap slice-256d).
 */

/** A suite's usual time: `ms` of tests over `files` files. */
const usualOf = (ms: Usual["ms"], files: Usual["files"]): Usual => ({ ms, files });

describe("a run's claim, by its usual time", () => {
  it.each([
    { what: "half, rounded up, with no usual time yet", usual: undefined, want: 4 },
    {
      what: "every one, two minutes of tests or more",
      usual: usualOf(FULL_SHARE_MS * 4, 34),
      want: 8,
    },
    { what: "half, for one minute of tests", usual: usualOf(FULL_SHARE_MS / 2, 34), want: 4 },
    { what: "one, for a few seconds of tests", usual: usualOf(3000, 12), want: 1 },
    { what: "no more than its files", usual: usualOf(FULL_SHARE_MS * 4, 2), want: 2 },
  ])("of 8 free, wants $what", ({ usual, want }) => {
    // Act, Assert
    expect(wantOf(8, usual)).toBe(want);
  });
});

/** A fresh package folder holding `files` (path → text). */
const packageWith = (
  files: Readonly<Record<ReturnType<typeof join>, ReturnType<typeof JSON.stringify>>>,
): ReturnType<typeof join> => {
  const root = mkdtempSync(join(tmpdir(), "bfg-usual-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
};

/** Vitest's JSON report of two files, a second and three seconds long. */
const REPORT = JSON.stringify({
  startTime: 0,
  testResults: [
    { name: "a.test.ts", startTime: 1000, endTime: 2000 },
    { name: "b.test.ts", startTime: 1000, endTime: 4000 },
  ],
});

describe("a suite's usual time, from its last report", () => {
  it("sums its files' times from the report its config names", () => {
    // Arrange
    const root = packageWith({ ".check/numbers/tests.json": REPORT });
    const config = { root, test: { outputFile: { json: ".check/numbers/tests.json" } } };

    // Act, Assert
    expect(usualIn(reportOf(config))).toStrictEqual({ ms: 4000, files: 2 });
  });

  it.each([
    { what: "a config naming no report", files: {}, test: {} },
    {
      what: "a report not written yet",
      files: {},
      test: { outputFile: { json: ".check/numbers/tests.json" } },
    },
    {
      what: "a report it can't read",
      files: { "r.json": '{"testResults": "?"}' },
      test: { outputFile: { json: "r.json" } },
    },
  ])("is none for $what", ({ files, test }) => {
    // Arrange
    const config = { root: packageWith(files), test };

    // Act, Assert
    expect(usualIn(reportOf(config))).toBeUndefined();
  });
});
