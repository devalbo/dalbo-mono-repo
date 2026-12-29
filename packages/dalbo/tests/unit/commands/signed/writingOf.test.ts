import { factTypeNameSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { writingOf } from "#src/commands/signed/writingOf.ts";

/** What came of a write that failed (slice-033d2, Design 2). */

describe("what was being written", () => {
  const ADDED = factTypeNameSchema.parse("sliceAdded");
  const RAN = factTypeNameSchema.parse("commandRan");
  it("is the rows by kind, and each store once, with how many it was to be given", () => {
    // Act
    const writing = writingOf([ADDED, RAN, ADDED], ["sqlite", "sqlite"], () => "kept");

    // Assert
    expect(writing).toStrictEqual({
      rows: [
        { type: "sliceAdded", many: 2 },
        { type: "commandRan", many: 1 },
      ],
      stores: [{ store: "sqlite", lacked: 2, has: "kept" }],
    });
  });

  it("is none where there's no row", () => {
    // Act, Assert
    expect(writingOf([], ["sqlite"], () => "kept")).toBeNull();
  });
});
