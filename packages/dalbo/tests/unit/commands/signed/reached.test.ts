import { message } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import { factTypeNameSchema } from "dalbo-facts";
import { storeNamed } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { faulted } from "#src/commands/result.ts";
import { reachedFrom, sayingWhatWasWritten } from "#src/commands/signed/reached.ts";
import { withWriting, writingOf } from "#src/commands/signed/writingOf.ts";

/** A store that couldn't be read once its command's rows were decided (slice-033d2, Design 2). */

const UNREADABLE = faulted("STORE_UNREADABLE", message`not a database`, {
  stores: ["evolu"],
  problem: { is: "other", name: shownWords("Error") },
  where: { is: "evolu-folder" },
  writing: null,
});
const TYPES = [factTypeNameSchema.parse("sliceAdded")];

describe("a store refused as it closed, what was written there already", () => {
  it("says it was kept", () => {
    // Arrange
    const reached = reachedFrom<null>();
    reached.add({ is: "given", types: TYPES, into: [storeNamed("evolu")] });
    reached.add({ is: "wrote" });

    // Act
    const said = sayingWhatWasWritten(UNREADABLE, reached);

    // Assert
    expect(said).toMatchObject({
      error: {
        fault: {
          writing: {
            rows: [{ type: "sliceAdded", many: 1 }],
            stores: [{ store: "evolu", lacked: 1, has: "kept" }],
          },
        },
      },
    });
  });

  it("is as the write itself said it, where it did", () => {
    // Arrange
    const kept = writingOf(TYPES, ["evolu"], () => "kept");
    const refused = withWriting(UNREADABLE.error, kept);
    const reached = reachedFrom<null>();
    reached.add({ is: "given", types: TYPES, into: [storeNamed("evolu")] });

    // Act, Assert
    expect(sayingWhatWasWritten(refused, reached)).toBe(refused);
  });

  it("is as it was, where no row had been decided", () => {
    // Act, Assert
    expect(sayingWhatWasWritten(UNREADABLE, reachedFrom<null>())).toBe(UNREADABLE);
  });
});
