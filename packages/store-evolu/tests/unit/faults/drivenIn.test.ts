import { createRun, Name } from "@evolu/common";
import { describe, expect, it } from "vitest";
import { drivenIn } from "#src/node/drivenIn.ts";
import { tempFolder } from "dalbo-vitest-preset";
import { filePathSchema } from "dalbo-facts";

/** Evolu's driver, asked for a database in a folder (slice-033d2, Design 5). */

const NO_LIBRARY = new Error("SQLite's library won't load");

describe("a driver that throws as it's asked, before it waits for anything", () => {
  it("leaves the working folder as it was", async () => {
    // Arrange
    const folder = filePathSchema.parse(tempFolder("dalbo-driven-"));
    const before = process.cwd();
    const driver = drivenIn(folder, () => () => {
      // fails loudly: what Evolu's own does where SQLite's library is gone
      throw NO_LIBRARY;
    });
    await using run = createRun();

    // Act, Assert
    expect(() => driver(Name.orThrow("dalbo-db-cl-a"))(run)).toThrow(NO_LIBRARY);
    expect(process.cwd()).toBe(before);
  });
});
