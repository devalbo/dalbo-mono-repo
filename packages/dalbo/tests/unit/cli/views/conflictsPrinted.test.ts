import { describe, expect, it } from "vitest";
import { conflictsAnswerSchema } from "#src/commits/conflicts.contract.ts";
import { conflictsPrinted } from "#src/pages/views/conflictsPrinted.ts";

/** slice-048: `view conflicts` in words. */

const main = "ee0aea6f".padEnd(40, "0");
const clean = { is: "tried", head: "789b2853".padEnd(40, "0"), conflicts: [] };

describe("view conflicts, in words", () => {
  it("is a table, then each conflict's files, then what it can't find", () => {
    // Arrange
    const answer = conflictsAnswerSchema.parse({
      main,
      rows: [
        { ...clean, slice: "slice-023e", conflicts: ["a.json", "b c.ts"] },
        { ...clean, slice: "slice-044" },
        { ...clean, slice: "slice-045", conflicts: ["d.ts"] },
        { is: "no-branch-here", slice: "slice-046", branch: "slice-046-views" },
        { is: "no-start-kept", slice: "slice-003" },
      ],
    });

    // Act
    const said = conflictsPrinted(answer);

    // Assert
    expect(said).toBe(`On main at ee0aea6f.

SLICE       HEAD      CONFLICTS
slice-023e  789b2853  2 files
slice-044   789b2853  -
slice-045   789b2853  1 file
slice-046   -         not tried: no branch slice-046-views here
slice-003   -         not tried: dalbo has no start of it, so no branch

slice-023e:
  a.json
  b c.ts

slice-045:
  d.ts

Merging with no conflict isn't working together: the candidate's check shows that. Work not committed isn't seen.`);
  });

  it("says so where no slice is building", () => {
    // Arrange
    const answer = conflictsAnswerSchema.parse({ main, rows: [] });

    // Act
    const said = conflictsPrinted(answer);

    // Assert
    expect(said).toBe("On main at ee0aea6f.\n\nno slice is being built");
  });
});
