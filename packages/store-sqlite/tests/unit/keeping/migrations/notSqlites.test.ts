import { DatabaseSync } from "node:sqlite";
import { describe, expect, it, vi } from "vitest";
import { listOn } from "#src/keeping/listOn.ts";
import { madeFile } from "#tests/helpers/madeFile.ts";

/** What's thrown as the list is read, and isn't SQLite's own (slice-062, Design 2). */

/** Thrown where something not an Error is, which some libraries throw. */
class NotAnError {
  toString() {
    return "not an error";
  }
}

describe("a file whose list can't be read", () => {
  it.each<{ readonly thrown: Error | NotAnError; readonly why: Error["message"] }>([
    { thrown: new Error("no code"), why: "no code" },
    { thrown: Object.assign(new Error("none"), { message: "" }), why: "no words given" },
    { thrown: new NotAnError(), why: "not an error" },
  ])("is said so where what's thrown isn't SQLite's: $why", ({ thrown, why }) => {
    // Arrange
    using db = new DatabaseSync(madeFile());
    vi.spyOn(db, "prepare").mockImplementation(() => {
      AbortSignal.abort(thrown).throwIfAborted();
      return new DatabaseSync(":memory:").prepare("SELECT 1");
    });

    // Act, Assert
    expect(listOn(db)).toStrictEqual({
      is: "unreadable",
      why,
      problem: { is: "other", name: "Error" },
    });
  });
});
