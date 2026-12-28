import { describe, expect, it } from "vitest";
import { repoPathSchema } from "dalbo-limits";
import { movedFrom, placesOf, renamesPrintedSchema } from "#src/imports/versions.ts";

const NONE = movedFrom(renamesPrintedSchema.parse(""));
const MOVED = movedFrom(
  renamesPrintedSchema.parse("R100\0src/a.ts\0src/b/a.ts\0R072\0src/c é.ts\0src/d.ts\0"),
);
const at = repoPathSchema.parse("src/b/a.ts");

describe("where a file in conflict was in each version", () => {
  it("is where it is, moved by neither", () => {
    // Act
    const places = placesOf(at, NONE, NONE);

    // Assert
    expect(places).toStrictEqual({ base: at, ours: at, theirs: at });
  });

  it("is where it was, but for the side that moved it", () => {
    // Act
    const byOurs = placesOf(at, MOVED, NONE);
    const byTheirs = placesOf(at, NONE, MOVED);

    // Assert
    expect(byOurs).toStrictEqual({ base: "src/a.ts", ours: at, theirs: "src/a.ts" });
    expect(byTheirs).toStrictEqual({ base: "src/a.ts", ours: "src/a.ts", theirs: at });
  });

  it("is each file's own, of several that moved", () => {
    // Act
    const places = placesOf(repoPathSchema.parse("src/d.ts"), MOVED, NONE);

    // Assert
    expect(places.base).toBe("src/c é.ts");
  });
});
