import { describe, expect, it } from "vitest";
import { readNote } from "#src/facts/migrating/notes.ts";

/** An old update's note, read as the label it says (slice-003a2a, implementation 6). */

describe("an old update's note, read as a label", () => {
  it.each([
    ["picked up by cl-vk7", "picked-up"],
    ["landed at 944bb20", "landed"],
    ["landed on slice-003a2", "landed"],
    ["folded into slice-003a2a", "folded-into-another-slice"],
    ["parked: until the release", "parked"],
    ["held: a dependency not yet on main", "waiting-on-a-dependency"],
    ["devalbo's own", null],
    ["Picked up, but capitalized", null],
  ])("reads %j as %s", (note, label) => {
    // Act, Assert
    expect(readNote(note)).toBe(label);
  });
});
