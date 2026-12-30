import { type HeldStore, JSONL_FS } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { OTHER } from "#tests/helpers/notes.ts";
import { ALL, goingBy, NEXT, stoppedBy } from "#tests/helpers/stopped.ts";
import { ME } from "#tests/helpers/together.ts";

/** What the log of killed commands is told of a stopped write, once it's dealt with (slice-062g, Design 10). */

const { process, at } = goingBy(ME);

describe("a stopped write that's dealt with", () => {
  it.each<readonly [readonly HeldStore[]]>([
    [[JSONL_FS]],
    [[JSONL_FS, "evolu"]],
    [["sqlite"]],
    [[]],
  ])("is told of with the stores that had it as it was found, %j", async (had) => {
    // Arrange
    const { parity, notes } = await stoppedBy(ME, had, ALL);

    // Act
    await parity.write([NEXT]);

    // Assert
    expect(notes.settled).toStrictEqual([{ process, at, had }]);
  });

  it("is told of once, though it waits for its author after", async () => {
    // Arrange
    const { parity, notes } = await stoppedBy(OTHER, [JSONL_FS], ALL);

    // Act
    await parity.write([NEXT]);
    await parity.exclusive(() => Promise.resolve());

    // Assert
    expect(notes.settled).toStrictEqual([{ process, at, had: [JSONL_FS] }]);
    expect(notes.found()).toMatchObject([{ note: { is: "ended" } }]);
  });

  it("isn't told of by a read, which deals with nothing", async () => {
    // Arrange
    const { parity, notes } = await stoppedBy(ME, [JSONL_FS], ALL);

    // Act
    await parity.list("sliceAdded");

    // Assert
    expect(notes.settled).toStrictEqual([]);
  });
});
