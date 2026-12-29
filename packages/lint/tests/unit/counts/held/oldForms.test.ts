import { describe, expect, it } from "vitest";
import { inTheOneForm } from "#src/counts/held/oldForms.ts";

/** A list as `main` had it before slice-047d, in the one form (src/counts/held/oldForms.ts). Gone with what it tests, item 384. */

describe("a list in an old form", () => {
  it.each([
    {
      what: "folder-sizes'",
      was: { approval: "yes", oversized: [{ folder: "src", entries: 14 }] },
      is: { rows: [{ folder: "src", most: 14 }] },
    },
    {
      what: "switched-off-checks'",
      was: { approved: [{ file: "a.ts", kind: "format-hidden", count: 2, approvedBy: "yes" }] },
      is: { rows: [{ file: "a.ts", kind: "format-hidden", approvedBy: "yes", most: 2 }] },
    },
    {
      what: "coverage-exclusions', whose rows have no count",
      was: { approved: [{ package: "one", file: "a.ts" }] },
      is: { rows: [{ package: "one", file: "a.ts" }] },
    },
    {
      what: "naked-types'",
      was: { approval: "yes", files: { "a.ts": 2 }, forGood: { "b.ts": "why" } },
      is: { rows: [{ file: "a.ts", most: 2 }], forGood: [{ file: "b.ts" }] },
    },
    {
      what: "naked-types', none for good",
      was: { files: { "a.ts": 2 } },
      is: { rows: [{ file: "a.ts", most: 2 }], forGood: [] },
    },
  ])("is read in the one there is now: $what", ({ was, is }) => {
    // Act
    const read = inTheOneForm(was);

    // Assert
    expect(read).toStrictEqual(is);
  });

  it("is left as it is where it's in that already, or in the secrets scan's own", () => {
    // Arrange
    const now = { approvedBy: [], rows: [{ file: "a.ts", most: 2 }], forGood: [] };
    const secrets = [{ file: "a.md", sha256: "a", approved: "yes" }];

    // Act
    const read = [inTheOneForm(now), inTheOneForm(secrets)];

    // Assert
    expect(read).toStrictEqual([now, secrets]);
  });
});
