import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { judgeHolds, judgePages, storesLocks, untimed } from "#tests/stress/judging/holds.ts";
import { ranSchema, type TryFault } from "#tests/stress/judging/judged.contract.ts";
import { locksRead } from "#tests/stress/judging/rowsKept.ts";

/** What STRESS-06 counts of a try besides what it kept (slice-033c, Designs 13 and 15). */

type Printed = Pick<z.input<typeof ranSchema>, "stdout" | "stderr" | "exit">;
const ran = (printed: Partial<Readonly<Printed>>) =>
  ranSchema.parse({ typed: "a", exit: 0, pastItsBound: false, stdout: "", stderr: "", ...printed });
const timed = (...lines: readonly Printed["stderr"][]) =>
  untimed(ran({ stderr: ["dalbo: timings, in ms, 90.1 in all:", ...lines, ""].join("\n") }));

describe("a command that was timed", () => {
  it("gives the folder's holds, SQLite's within them not counted twice, nor the pages'", () => {
    // Arrange, Act
    const one = timed(
      "  folder lock held ×2  40.5",
      "  sqlite lock held  12.0",
      "  pages lock held  900.0",
    );

    // Assert
    expect(one).toStrictEqual({ ran: ran({}), heldMs: 40.5 });
  });

  it("gives SQLite's where it's by itself, and none where it had no lock", () => {
    // Arrange, Act
    const held = [timed("  sqlite lock held  12.0"), timed("  slices  3.0")];

    // Assert
    expect(held.map(({ heldMs }) => heldMs)).toStrictEqual([12, 0]);
  });

  it("still has on stderr whatever else it said there", () => {
    // Arrange
    const said = "dalbo: kept; its pages weren't written\n";

    // Act
    const one = untimed(
      ran({ stderr: `${said}dalbo: timings, in ms, 1.0 in all:\n  slices  1.0\n` }),
    );

    // Assert
    expect(one.ran.stderr).toBe(said);
  });
});

type Faults = readonly TryFault["is"][];
const HOLDS: readonly [each: readonly ("7999.0" | "4000.0")[], faults: Faults][] = [
  [["7999.0"], []],
  [["4000.0", "4000.0"], ["held-too-long"]],
];

describe("a try's holds in all", () => {
  it.each(HOLDS)("%j ms: %j", (each, faults) => {
    // Arrange
    const runs = each.map((ms) => timed(`  folder lock held  ${ms}`));

    // Act
    const found = judgeHolds(runs);

    // Assert
    expect(found.map(({ is }) => is)).toStrictEqual(faults);
  });

  it("aren't said to be few where one of them wasn't counted", () => {
    // Arrange
    const counted = timed("  folder lock held  12.0");
    const uncounted = untimed(ran({ stderr: "" }));

    // Act
    const found = judgeHolds([counted, uncounted]);

    // Assert
    expect(found.map(({ is }) => is)).toStrictEqual(["nothing-looked-at"]);
  });
});

describe("the longest hold of the store", () => {
  it("isn't the pages'", () => {
    // Arrange
    const usage = ran({
      stdout: [
        "sliks tx  folder  5  0  1 ms  20 ms  30 ms  40 ms",
        "sliks tx  pages   5  0  1 ms  900 ms  30 ms  700 ms",
      ].join("\n"),
    });

    // Act
    const { longest } = locksRead(storesLocks(usage), {
      longestWaitMs: null,
      longestHoldMs: null,
    });

    // Assert
    expect(longest).toStrictEqual({ longestWaitMs: 20, longestHoldMs: 40 });
  });
});

const CHECKED: readonly [checked: Parameters<typeof ran>[0], faults: Faults][] = [
  [{ exit: 0 }, []],
  [{ exit: 1, stdout: "stale: slices.md" }, ["pages-differ"]],
];

describe("the pages after a try", () => {
  it.each(CHECKED)("%j: %j", (checked, faults) => {
    // Arrange, Act
    const found = judgePages(ran(checked));

    // Assert
    expect(found.map(({ is }) => is)).toStrictEqual(faults);
  });
});
