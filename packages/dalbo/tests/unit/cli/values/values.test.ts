import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { USAGE } from "#src/cli/commands.ts";
import type { cliWordSchema } from "#src/cli/words.ts";
import { portSchema } from "#src/cli/relayCli.ts";
import { cli } from "#tests/helpers/cli.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";
import { joined, wsAt } from "dalbo-facts/shared-test";

/** A value dalbo can't read, refused in its own words, without the usage (Design 22). */

describe("a value over its maximum (slice-003a2a, Design 3)", () => {
  it("is refused, never cut, by its length and the most, the value not repeated", async () => {
    // Arrange
    const fake = workspace({});
    const name = "n".repeat(1000);

    // Act
    const done = await cli(fake, "slice", "add", "--name", name, "--author", "devalbo");

    // Assert
    expect(done).toStrictEqual({
      code: 2,
      printed: [
        "dalbo: VALUE_INVALID: --name is 1,000 characters, and the most is 500\n  nothing was written: give a shorter one, or put the whole of it in a file, and say where",
      ],
    });
    expect([fake.rows.sqlite.size, fake.rows.evolu.size]).toStrictEqual([0, 0]);
  });
});

describe("a value dalbo can't read", () => {
  it("names the values it takes, for an option that takes a list of them", async () => {
    // Act, Assert
    await expect(cli(workspace({}), "slices", "--state", "nonsense")).resolves.toStrictEqual({
      code: 2,
      printed: [
        "dalbo: VALUE_INVALID: --state: nonsense can't be read as STATE\n  give planned, backlog, building, landed-on-parent, landed-on-main, or dropped",
      ],
    });
  });

  it("says what a value is, for an option or an argument that isn't a list", async () => {
    // Act, Assert
    const told = await cli(
      workspace({}),
      "slice",
      "add",
      "--name",
      "x",
      "--author",
      "Not An Agent",
    );
    expect(told.printed).toStrictEqual([
      "dalbo: VALUE_INVALID: --author: Not An Agent can't be read as AGENT\n  an agent is lowercase letters, digits and dashes",
    ]);
    const port = await cli(workspace({}), "relay", "--port", "0");
    expect(port.printed).toStrictEqual([
      "dalbo: VALUE_INVALID: --port: 0 can't be read as PORT\n  a port is a whole number from 1 to 65535",
    ]);
    const slice = await cli(
      workspace({}),
      "slice",
      "set",
      "slice-1",
      "--state",
      "building",
      "--author",
      "devalbo",
    );
    expect(slice.printed[0]).toMatch(
      /^dalbo: VALUE_INVALID: SLICE: slice-1 can't be read as SLICE\n {2}\S/u,
    );
  });
});

describe("what Optique refuses by itself", () => {
  it("leaves Optique's own refusals as they were: its words, then the usage", async () => {
    // Act
    const unknown = await cli(workspace({}), "slices", "--frob");

    // Assert
    expect(unknown.code).toBe(2);
    expect(unknown.printed).toStrictEqual([
      expect.stringMatching(/^dalbo: Unexpected option/u),
      USAGE,
    ]);
  });
});

/** A word of the command line as a test types it. */
type Word = z.input<typeof cliWordSchema>;

describe("relay's port read as digits, with no leading zero (slice-012b, Design 5)", () => {
  it.each(["0x50", "1e3", " 80 ", "080", "80.0", "+80", "0", "65536"])(
    "refuses %j in dalbo's words",
    async (port) => {
      // Act, Assert
      const told = await cli(workspace({}), "relay", "--port", port);
      expect(told.printed).toStrictEqual([
        `dalbo: VALUE_INVALID: --port: ${port} can't be read as PORT\n  a port is a whole number from 1 to 65535`,
      ]);
    },
  );

  it("takes 1 to 65535, as a number", () => {
    // Act, Assert
    expect(["1", "80", "65535"].map((port) => portSchema.parse(port))).toStrictEqual([
      1, 80, 65_535,
    ]);
  });
});

/** What `slices` says of a relay's address it refuses. */
const refused = async (address: Word) => {
  const told = await cli(workspace({}), "slices", "--author", "devalbo", "--relay", address);
  return told.printed;
};

/** A refusal of a relay's address, and why. */
const said = (address: Word, why: Word) =>
  `dalbo: VALUE_INVALID: --relay: ${address} can't be read as URL\n  ${why}`;

describe("a relay's address as Evolu takes it (slice-012b, Design 10)", () => {
  it("refuses one the URL standard writes otherwise, naming how it's written", async () => {
    // Act, Assert
    const refusal = await refused(wsAt("localhost:4499"));
    expect(refusal).toStrictEqual([
      joined(
        "dalbo: VALUE_INVALID: --relay: w",
        "s://localhost:4499 can't be read as URL\n  give it as the URL standard writes it: w",
        "s://localhost:4499/",
      ),
    ]);
    const upper = await refused(joined("W", "S://LOCALHOST:4499/"));
    expect(upper).toStrictEqual([
      joined(
        "dalbo: VALUE_INVALID: --relay: W",
        "S://LOCALHOST:4499/ can't be read as URL\n  give it as the URL standard writes it: w",
        "s://localhost:4499/",
      ),
    ]);
  });

  it("refuses a user, a password, a fragment or port 0, and what isn't a ws:// URL", async () => {
    // Arrange
    const parts = "a relay's address has no user, password or fragment, nor port 0";

    // Act, Assert
    for (const address of [
      wsAt(joined("me", ":pw@localhost:4499/")),
      wsAt(joined("me", ":pw@localhost:4499")),
      wsAt("localhost:4499/#x"),
      wsAt("localhost:0/"),
    ]) {
      const refusal = await refused(address);
      expect(refusal).toStrictEqual([said(address, parts)]);
    }
    const http = await refused("http://localhost:4499/");
    expect(http).toStrictEqual([
      said("http://localhost:4499/", "a relay's address is a ws:// or wss:// URL"),
    ]);
    const nowhere = await refused("nowhere");
    expect(nowhere).toStrictEqual([said("nowhere", "a relay's address is a ws:// or wss:// URL")]);
  });
});
