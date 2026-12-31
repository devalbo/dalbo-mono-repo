import { shownWords } from "dalbo-brands";
import { filePathSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { reportLine } from "#src/recording/trouble/reportLine.ts";
import type { Kept, Mostly, Report } from "#src/recording/trouble/trouble.contract.ts";
import { reportWith, WORKED } from "./reports.ts";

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

const slow = (over: Parameters<typeof reportWith>[0]): Report =>
  reportWith({
    command: "poll",
    tookMs: 78_000,
    troubles: [{ is: "too-slow", ownMs: 78_000 }],
    ...over,
  });

describe("whether it was at work or waiting (slice-033d3)", () => {
  it.each<readonly [Mostly, ReturnType<typeof String.raw>]>([
    ["at-work", "mostly at work, 1.2 s of processor time in 78.0 s"],
    ["lock", "mostly waiting for a lock"],
    ["program", "mostly waiting for git or another program it ran, 60.0 s of 78.0 s"],
    [
      "kept-waiting",
      "mostly kept waiting by the computer or the network, at work for 1.2 s of 78.0 s",
    ],
  ])("ends what's wrong with one over its time, for %s", (mostly, said) => {
    // Act
    const line = reportLine(slow({ worked: { ...WORKED, mostly, inProgramsMs: 60_000 } }), KEPT);

    // Assert
    expect(line).toBe(
      `dalbo: trouble: poll: 78.0 s of its own time; ${said}: /stores/trouble/a.json`,
    );
  });

  it("is said of one that held a lock too long, and was in its time otherwise", () => {
    // Arrange
    const since = "2026-12-31T03:00:00.000Z";
    const report = slow({
      worked: WORKED,
      troubles: [{ is: "held-too-long", lock: "pages", ms: 3000, since }],
    });

    // Act
    const line = reportLine(report, KEPT);

    // Assert
    expect(line).toContain("held the pages lock for 3.0 s; mostly kept waiting by the computer");
  });

  it("isn't said of a lock refused, nor by a report an older dalbo wrote", () => {
    // Act
    const refused = reportLine(reportWith({ worked: WORKED }), KEPT);
    const older = reportLine(slow({}), KEPT);

    // Assert
    expect(refused).toBe("dalbo: trouble: label: refused the folder lock: /stores/trouble/a.json");
    expect(older).toBe("dalbo: trouble: poll: 78.0 s of its own time: /stores/trouble/a.json");
  });
});
