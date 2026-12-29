import { dirname } from "node:path";
import { describe, expect, it } from "vitest";
import { folderPathSchema } from "#src/node/places.ts";
import { resetUnderHome } from "#tests/helpers/anotherProcess.ts";
import { homeWithRecord } from "#tests/helpers/reset/broken.ts";
import { heldBy, leftIn } from "#tests/helpers/reset/resetting.ts";

/** The command's own wait, whole: a file of its own, since it's 30 seconds, and others can run beside it (slice-031h6). */

describe("a process in the middle of a change", () => {
  it("is given up on within 30 seconds or so: the command ends, and nothing was changed", async () => {
    // Arrange
    const places = homeWithRecord();
    heldBy(places);

    // Act
    const { exit, said } = await resetUnderHome(
      folderPathSchema.parse(dirname(dirname(places.folder))),
    );

    // Assert
    expect(exit).toBe(1);
    expect(said).toContain("Nothing was changed: run it again");
    expect(leftIn(places)).toStrictEqual([]);
  }, 60_000);
});
