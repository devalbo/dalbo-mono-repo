import { countsInOrder, shownWords } from "dalbo-brands";
import type { CheckReport } from "dalbo-limits";
import { describe, expect, it, vi } from "vitest";
import { bothLowered } from "#src/codeSmells/bothLowered.ts";
import { count } from "#tests/helpers/results.ts";

/** code-smells' `--today`, which lowers lint-counts' list too (src/codeSmells/bothLowered.ts). */

const COUNTS = countsInOrder([count("let", "a.ts", 1)]);
const reports = (smells: CheckReport["exit"], lint: CheckReport["exit"]) => ({
  smells: vi.fn<() => CheckReport>(() => ({
    exit: smells,
    lines: [shownWords("smells")],
    counts: COUNTS,
  })),
  lint: vi.fn<() => CheckReport>(() => ({ exit: lint, lines: [shownWords("lint")], counts: [] })),
});

describe("bothLowered", () => {
  it.each<readonly [CheckReport["exit"], CheckReport["exit"], CheckReport["exit"]]>([
    [0, 0, 0],
    [0, 1, 1],
    [1, 0, 1],
    [1, 2, 2],
  ])("asks both with --today, and ends as the worse: %i and %i, %i", (smells, lint, exit) => {
    // Act
    const answer = bothLowered(["--today", "/repo"], reports(smells, lint));

    // Assert
    expect(answer).toStrictEqual({ exit, lines: ["smells", "lint"], counts: COUNTS });
  });

  it.each([[[]], [["--today", "--raise", "--approved-by", "devalbo: yes"]], [["--what"]]])(
    "asks code-smells alone, given %j: words for one list let nothing by in the other",
    (argv) => {
      // Arrange
      const run = reports(0, 1);

      // Act
      const answer = bothLowered(argv, run);

      // Assert
      expect(answer.lines).toStrictEqual(["smells"]);
      expect(run.lint).not.toHaveBeenCalled();
    },
  );
});
