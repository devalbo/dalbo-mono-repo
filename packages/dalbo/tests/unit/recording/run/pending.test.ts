import { describe, expect, it } from "vitest";
import { cli } from "#tests/helpers/cli.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";
import { PENDING, pendingIn, ranIn } from "#tests/unit/recording/pendingRows.ts";

/**
 * A command's run, recorded (slice-013a, Designs 2, 7, 9, 18 and 24 as amended): a write's row in
 * its own write, a read's to the pending file, written in at its author's next write.
 */

/** The row of the `slice set` SQLite holds. */
const setIn = (fake: Fake) =>
  [...fake.rows.sqlite.values()]
    .map(({ fact }) => fact)
    .find((fact) => fact.type === "commandRan" && fact.commandName === "slice set");

describe("a read's row, pending until its author's next write", () => {
  it("keeps a read's row in the pending file, then writes it in with the next write, its own beside it", async () => {
    // Arrange
    const fake = workspace({});

    // Act
    const { code } = await cli(fake, "slices");

    // Assert
    expect([code, ranIn(fake, "sqlite")]).toStrictEqual([0, []]);
    expect(pendingIn(fake)).toMatchObject([
      {
        fact: { commandName: "slices", commandOutcome: "done", commandTyped: "dalbo slices" },
        missing: null,
      },
    ]);

    // Act, Assert
    const told = await cli(fake, "slice", "add", "--name", "one");
    expect(told.code).toBe(0);

    // Assert
    const both = ["slice add done", "slices done"];
    expect([ranIn(fake, "sqlite").toSorted(), ranIn(fake, "evolu").toSorted()]).toStrictEqual([
      both,
      both,
    ]);
    expect(pendingIn(fake)).toStrictEqual([]);
  });

  it("leaves another author's rows for theirs, and keeps a refused write's row with its code", async () => {
    // Arrange
    const fake = workspace({});
    await cli(fake, "slices", "--author", "cl-rv1");

    // Act, Assert
    const told = await cli(fake, "slice", "set", "slice-404", "--state", "building");
    expect(told.code).toBe(2);

    // Act
    await cli(fake, "slice", "add", "--name", "one");

    // Assert
    expect(ranIn(fake, "sqlite").toSorted()).toStrictEqual(["slice add done", "slice set refused"]);
    expect(pendingIn(fake)).toMatchObject([{ fact: { commandName: "slices" } }]);
    expect(setIn(fake)).toMatchObject({ refusalCode: "SLICE_NOT_FOUND" });
  });
});

describe("rows a store is still missing, and what's carried", () => {
  it("on one store of the pair, keeps what the other is missing pending, till a write reaches it", async () => {
    // Arrange
    const fake = workspace({ store: "sqlite" });

    // Act
    await cli(fake, "slice", "add", "--name", "one");
    await cli(fake, "slice", "add", "--name", "two");

    // Assert
    expect(ranIn(fake, "sqlite")).toStrictEqual(["slice add done", "slice add done"]);
    expect(pendingIn(fake)).toMatchObject([
      { fact: { commandName: "slice add" }, missing: [{ shown: "evolu" }] },
      { fact: { commandName: "slice add" }, missing: [{ shown: "evolu" }] },
    ]);
  });

  it("drops a torn line, and keeps a write that wrote nothing as a read", async () => {
    // Arrange
    const fake = workspace({});
    fake.files.set(PENDING, '{"fact": {"type": "commandRan"');

    // Act
    await cli(fake, "slice", "add", "--name", "one");
    await cli(fake, "slice", "set", "slice-001", "--state", "building");
    await cli(fake, "slice", "set", "slice-001", "--state", "building");

    // Assert
    expect(ranIn(fake, "sqlite").toSorted()).toStrictEqual(["slice add done", "slice set done"]);
    expect(pendingIn(fake)).toMatchObject([{ fact: { commandName: "slice set" } }]);
  });
});
