import { shownWords } from "dalbo-brands";
import { timestampSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { ago } from "#src/pages/views/ago.ts";
import { cli } from "#tests/helpers/cli.ts";
import { at, checkOf, computerWith, seenWith, suiteWith, TEN, waitingSince } from "./checksMade.ts";

/** `view checks` in words (slice-046f1). */

describe("a line a check", () => {
  it("has its columns, the longest running first, and its first wait's length", async () => {
    // Arrange
    const later = checkOf({ command: shownWords("check:all"), since: at("09:56") });
    const first = checkOf({
      whose: shownWords("cl-vk7"),
      runFor: shownWords("its hand-off"),
      since: at("06:55"),
      suites: [suiteWith(9), waitingSince(at("09:58")), waitingSince(at("09:50"))],
    });
    const { fake } = computerWith(seenWith({ there: [later, first] }));

    // Act
    const { printed } = await cli(fake, "view", "checks");

    // Assert
    expect(printed.join("\n").split("\n")).toStrictEqual([
      "CHECK      WHOSE   SLICE      SINCE      WORKERS  WAITING           FOR",
      "check      cl-vk7  slice-001  3 h 5 min  9        2 suites, 10 min  its hand-off",
      "check:all  -       slice-001  4 min      0        -                 -",
      "9 of 13 workers in use",
    ]);
  });
});

describe("what has gone", () => {
  it.each([
    [[suiteWith(0)], 1, "1 check has gone without a word"],
    [
      [suiteWith(1)],
      1,
      "1 check has gone without a word, and 1 worker is still down as its: the next suite to ask frees them, or pnpm workers:tidy",
    ],
    [
      [suiteWith(2)],
      2,
      "2 checks have gone without a word, and 4 workers are still down as theirs: the next suite to ask frees them, or pnpm workers:tidy",
    ],
  ])("is counted, with its workers: %#", async (suites, many, said) => {
    // Arrange
    const gone = Array.from({ length: many }, () => checkOf({ suites }));
    const { fake } = computerWith(seenWith({ gone }));

    // Act
    const { printed } = await cli(fake, "view", "checks");

    // Assert
    expect(printed.join("\n")).toBe(`no check is running\n${said}`);
  });
});

describe("how long ago", () => {
  it.each([
    ["2026-12-24T10:00:59.000Z", "0 min"],
    ["2026-12-24T09:00:01.000Z", "59 min"],
    ["2026-12-24T09:00:00.000Z", "1 h 0 min"],
    ["2026-12-23T10:00:00.000Z", "1 day"],
    ["2026-12-21T10:00:00.000Z", "3 days"],
  ])("%s is %s", (when, said) => {
    // Act, Assert
    expect(ago(timestampSchema.parse(when), TEN)).toBe(said);
  });
});
