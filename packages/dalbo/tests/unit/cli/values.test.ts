import { describe, expect, it } from "vitest";
import { USAGE } from "../../../src/cli/sliceCli.ts";
import { cli } from "../../helpers/cli.ts";
import { workspace } from "../../helpers/sliceCommands.ts";

/** A value dalbo can't read, refused in its own words, without the usage (Design 22). */

describe("a value over its maximum (slice-003a2a, Design 3)", () => {
  it("is refused, never cut, by its length and the most, the value not repeated", async () => {
    const fake = workspace();
    const name = "n".repeat(100_000);
    const done = await cli(fake, "slice", "add", "--name", name, "--author", "devalbo");
    expect(done).toEqual({
      code: 2,
      printed: [
        "dalbo: VALUE_INVALID: --name is 100,000 characters, and the most is 500\n  nothing was written: give a shorter one, or put the whole of it in a file, and say where",
      ],
    });
    expect([fake.rows.sqlite.size, fake.rows.evolu.size]).toEqual([0, 0]);
  });
});

describe("a value dalbo can't read", () => {
  it("names the values it takes, for an option that takes a list of them", async () => {
    expect(await cli(workspace(), "slices", "--state", "nonsense")).toEqual({
      code: 2,
      printed: [
        "dalbo: VALUE_INVALID: --state: nonsense can't be read as STATE\n  give planned, backlog, building, landed-on-parent, landed-on-main, or dropped",
      ],
    });
  });

  it("says what a value is, for an option or an argument that isn't a list", async () => {
    expect(
      (await cli(workspace(), "slice", "add", "--name", "x", "--author", "Not An Agent")).printed,
    ).toEqual([
      "dalbo: VALUE_INVALID: --author: Not An Agent can't be read as AGENT\n  an agent is lowercase letters, digits and dashes",
    ]);
    expect((await cli(workspace(), "relay", "--port", "0")).printed).toEqual([
      "dalbo: VALUE_INVALID: --port: 0 can't be read as PORT\n  a port is a whole number from 1 to 65535",
    ]);
    expect(
      (
        await cli(
          workspace(),
          "slice",
          "set",
          "slice-1",
          "--state",
          "building",
          "--author",
          "devalbo",
        )
      ).printed[0],
    ).toMatch(/^dalbo: VALUE_INVALID: SLICE: slice-1 can't be read as SLICE\n {2}\S/u);
  });

  it("leaves Optique's own refusals as they were: its words, then the usage", async () => {
    const unknown = await cli(workspace(), "slices", "--frob");
    expect(unknown.code).toBe(2);
    expect(unknown.printed).toEqual([expect.stringMatching(/^dalbo: Unexpected option/u), USAGE]);
  });
});
