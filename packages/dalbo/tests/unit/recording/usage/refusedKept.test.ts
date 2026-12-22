import { describe, expect, it } from "vitest";
import { cli } from "../../../helpers/cli.ts";
import { workspace } from "../../../helpers/sliceCommands.ts";

/**
 * The runs a write takes with it are put back when it's refused (slice-013a, chosen 10; slice-033a, case 14): its
 * author's next write has them, and none is lost.
 */

describe("a run waiting, taken by a write that's refused", () => {
  it("goes in with its author's next write", async () => {
    const fake = workspace({ store: "sqlite", failing: "sqlite", failTimes: 1 });
    await cli(fake, "slices", "--because", "the read");
    expect((await cli(fake, "slice", "add", "--name", "one")).code).not.toBe(0);
    expect(fake.rows.sqlite.size).toBe(0);
    expect((await cli(fake, "slice", "add", "--name", "two")).code).toBe(0);
    const ran = [...fake.rows.sqlite.values()].flatMap(({ fact }) =>
      fact.type === "commandRan"
        ? [[fact.commandName, fact.invokedBecause, fact.commandOutcome]]
        : [],
    );
    expect(ran).toHaveLength(3);
    expect(ran).toEqual(
      expect.arrayContaining([
        ["slice add", null, "done"],
        ["slice add", null, "refused"],
        ["slices", "the read", "done"],
      ]),
    );
  });
});
