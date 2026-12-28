import { filePathSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { reportLine } from "#src/recording/trouble/reportLine.ts";
import type { Report } from "#src/recording/trouble/trouble.contract.ts";
import { reportWith } from "./reports.ts";

/** The one line a command in trouble says (slice-033d, Design 6). */

const FILE = filePathSchema.parse("/stores/trouble/a.json");
const SINCE = "2026-12-27T21:00:00.000Z";
const EACH: readonly Report["troubles"][number]["is"][] = [
  "lock-refused",
  "waited-long",
  "held-too-long",
  "too-slow",
  "store-fault",
  "unknown-error",
  "ended-early",
];

/** A report with every trouble there is. */
const ALL = reportWith({
  troubles: [
    { is: "lock-refused", lock: "folder" },
    { is: "waited-long", lock: "pages", ms: 6000 },
    { is: "held-too-long", lock: "sqlite", ms: 2100, since: SINCE },
    { is: "too-slow", ownMs: 15_000 },
    { is: "store-fault", code: "STORE_PARITY", row: null },
    { is: "unknown-error", name: "SyntaxError", code: null, where: ["src/sliks/tx.ts:40"] },
    { is: "ended-early" },
  ],
});

describe("a report's line (slice-033d)", () => {
  it.each(EACH)("is one, begun as it always is, and names the file, for %s", (is) => {
    // Act
    const line = reportLine(
      { ...ALL, troubles: ALL.troubles.filter((one) => one.is === is) },
      FILE,
    );

    // Assert
    expect(line).toMatch(/^dalbo: trouble: \S.*\/stores\/trouble\/a\.json/u);
    expect(line.trimEnd()).not.toContain("\n");
  });

  it("is one all the same, whatever the troubles", () => {
    // Act
    const line = reportLine(ALL, FILE);

    // Assert
    expect(line).toMatch(/^dalbo: trouble: \S/u);
    expect(line.trimEnd()).not.toContain("\n");
  });
});
