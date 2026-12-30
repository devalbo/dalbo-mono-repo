import { describe, expect, it } from "vitest";
import { isBusy } from "#src/reason.ts";

/** Whether SQLite was busy, told of what was caught. */

/** SQLite's error, as Node throws it. */
const sqliteError = (errcode: 5 | 6 | 14 | 261 | 517): Error =>
  Object.assign(new Error("from SQLite"), { errcode });

describe("SQLite's busy", () => {
  it("is told by its code's low byte, on the error or on what caused it", () => {
    // Act, Assert
    for (const busy of [sqliteError(5), sqliteError(261), sqliteError(517)]) {
      expect(isBusy(busy)).toBe(true);
      expect(isBusy(new Error("Drizzle's", { cause: busy }))).toBe(true);
    }
  });

  it("isn't any other code, an error with none, or what isn't an error", () => {
    // Act, Assert
    for (const thrown of [
      sqliteError(6),
      sqliteError(14),
      new Error("database is locked"),
      "busy",
    ]) {
      expect(isBusy(thrown)).toBe(false);
    }
    expect(isBusy(Object.assign(new Error("a code in words"), { errcode: "5" }))).toBe(false);
  });
});
