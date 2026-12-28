import { shownWords } from "dalbo-brands";
import { filePathSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { reportLine } from "#src/recording/trouble/reportLine.ts";
import type { Kept, Report } from "#src/recording/trouble/trouble.contract.ts";
import { reportWith } from "./reports.ts";

/** The one line a command in trouble says (slice-033d, Design 6). */

const KEPT: Kept = { is: "kept", file: filePathSchema.parse("/stores/trouble/a.json") };
const SINCE = "2026-12-27T21:00:00.000Z";
const EACH: readonly Report["troubles"][number]["is"][] = [
  "lock-refused",
  "waited-long",
  "held-too-long",
  "too-slow",
  "store-fault",
  "unknown-error",
  "nothing-left-to-wait-for",
];

/** A report with every trouble there is. */
const ALL = reportWith({
  troubles: [
    { is: "lock-refused", lock: "folder" },
    { is: "waited-long", lock: "pages", ms: 6000 },
    { is: "held-too-long", lock: "sqlite", ms: 2100, since: SINCE },
    { is: "too-slow", ownMs: 15_000 },
    {
      is: "store-fault",
      code: "STORE_PARITY",
      stores: ["jsonl-fs"],
      problem: { is: "differ", facts: 3 },
      message: "3 facts differ",
      row: null,
    },
    {
      is: "unknown-error",
      name: "SyntaxError",
      code: null,
      sqliteNumber: null,
      where: ["src/sliks/tx.ts:40"],
    },
    { is: "nothing-left-to-wait-for" },
  ],
});

describe("a report's line (slice-033d)", () => {
  it.each(EACH)("is one, begun as it always is, and names the file, for %s", (is) => {
    // Act
    const line = reportLine(
      { ...ALL, troubles: ALL.troubles.filter((one) => one.is === is) },
      KEPT,
    );

    // Assert
    expect(line).toMatch(/^dalbo: trouble: \S.*\/stores\/trouble\/a\.json/u);
    expect(line.trimEnd()).not.toContain("\n");
  });

  it("is one all the same, whatever the troubles", () => {
    // Act
    const line = reportLine(ALL, KEPT);

    // Assert
    expect(line).toMatch(/^dalbo: trouble: \S/u);
    expect(line.trimEnd()).not.toContain("\n");
  });
});

describe("a report that wasn't kept (slice-033d)", () => {
  it.each<readonly [Kept["is"], Kept, RegExp]>([
    ["day-full", { is: "day-full" }, /not kept, 200 today already$/u],
    [
      "not-written",
      { is: "not-written", why: shownWords("ENOSPC: no space left") },
      /not kept: ENOSPC: no space left$/u,
    ],
  ])("has its line all the same, and says which, for %s", (_is, kept, ends) => {
    // Act
    const line = reportLine(ALL, kept);

    // Assert
    expect(line).toMatch(/^dalbo: trouble: \S/u);
    expect(line.trimEnd()).toMatch(ends);
  });
});
