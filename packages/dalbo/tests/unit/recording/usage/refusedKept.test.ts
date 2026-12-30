import { describe, expect, it } from "vitest";
import { cli } from "#tests/helpers/cli.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";

/**
 * The runs a write takes with it are put back when it's refused (slice-013a, chosen 10; slice-033a, case 14): its
 * author's next write has them, and none is lost.
 */

/** Each run SQLite holds: its command, why, and how it ended. */
const ranIn = (fake: Pick<Fake, "rows">) =>
  [...fake.rows.sqlite.values()].flatMap(({ fact }) =>
    fact.type === "commandRan"
      ? [[fact.commandName, fact.invokedBecause, fact.commandOutcome]]
      : [],
  );

describe("a run waiting, taken by a write that's refused", () => {
  it("goes in with its author's next write", async () => {
    // Arrange
    const fake = workspace({ store: "sqlite", failing: "sqlite", failTimes: 1 });
    await cli(fake, "slices", "--because", "the read");

    // Act, Assert
    const told = await cli(fake, "slice", "add", "--name", "one");
    expect(told.code).not.toBe(0);
    expect(fake.rows.sqlite.size).toBe(0);
    const second = await cli(fake, "slice", "add", "--name", "two");
    expect(second.code).toBe(0);

    // Assert
    const ran = ranIn(fake);
    expect(ran).toHaveLength(3);
    expect(ran).toStrictEqual(
      expect.arrayContaining([
        ["slice add", null, "done"],
        ["slice add", null, "refused"],
        ["slices", "the read", "done"],
      ]),
    );
  });
});
