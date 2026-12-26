import { formatMessage, parseSync } from "@optique/core";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { isRefusal } from "../../../src/cli/args.ts";
import { COMMANDS, USAGE } from "../../../src/cli/commands.ts";
import { cliWordSchema } from "../../../src/cli/words.ts";
import { leavesOf } from "../../../src/recording/marks.ts";
import type { Declared } from "../../../src/recording/recorded.ts";
import { portSchema } from "../../../src/cli/relayCli.ts";
import { NEITHER_WORDS, PLAN_WORDS } from "#src/commands/starting/startCli.ts";
import { cli } from "../../helpers/cli.ts";
import { workspace } from "../../helpers/sliceCommands.ts";
import { joined, wsAt } from "dalbo-facts/shared-test";

/** A value dalbo can't read, refused in its own words, without the usage (Design 22). */

describe("a value over its maximum (slice-003a2a, Design 3)", () => {
  it("is refused, never cut, by its length and the most, the value not repeated", async () => {
    const fake = workspace();
    const name = "n".repeat(1000);
    const done = await cli(fake, "slice", "add", "--name", name, "--author", "devalbo");
    expect(done).toEqual({
      code: 2,
      printed: [
        "dalbo: VALUE_INVALID: --name is 1,000 characters, and the most is 500\n  nothing was written: give a shorter one, or put the whole of it in a file, and say where",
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

/** A word of the command line as a test types it. */
type Word = z.input<typeof cliWordSchema>;

/** Values some schema refuses: empty, a space, a control character, a word no id takes, over every maximum. */
const REFUSED = ["", " ", "\u0000x", "Not An Agent!", "n".repeat(100_001)];

/** Words each command takes whole, its arguments by their metavar: what a value is refused among. */
const BASE: Readonly<Record<Word, readonly Word[]>> = {
  "slice add": ["--name", "x"],
  "slice assign": ["slice-001", "devalbo"],
  "slice set": ["slice-001"],
  "slice start": ["slice-001", "--title", "the store"],
  "facts export": ["facts.zip"],
  "facts import": ["facts.zip"],
  cmd: ["checkpoint-1", "dalbo slices"],
  label: ["0123456789abcdefghijkl", "accepted"],
  inbox: ["--unread"],
};

/** A value each metavar takes. */
const GOOD: Readonly<Record<Word, Word>> = {
  AGENT: "devalbo",
  BLOCK: "checkpoint-1",
  BRANCH: "main",
  FILE: "plans/new.md",
  FOLDER: "/tmp/records",
  HASH: "0123456789ab",
  LABEL: "accepted",
  LINE: "dalbo slices",
  NAME: "short-x",
  PATH: "docs/dalbo/plans/x.md",
  PORT: "4398",
  PURPOSE: "implementation",
  SLICE: "slice-001",
  SLIK: "0123456789abcdefghijkl",
  STATE: "building",
  STORE: "jsonl-fs",
  TEXT: "on it",
  TITLE: "the store",
  URL: wsAt("localhost:4398/"),
  WHEN: "2026-12-14",
  ZIP: "facts.zip",
};

const parsedBy = (command: Declared, given: readonly Word[]) =>
  parseSync(
    command.options,
    given.map((word) => cliWordSchema.parse(word)),
  );

describe("every value refused is refused as VALUE_INVALID, dalbo's own (slice-012b, Design 3)", () => {
  it.each(COMMANDS.map((command) => [command.name, command] as const))(
    "%s: each option and argument that refuses a value says it in dalbo's words",
    (_, command) => {
      const base = BASE[command.name] ?? [];
      let refused = 0;
      for (const leaf of leavesOf(command.options.usage)) {
        const metavar = leaf.metavar;
        if (metavar === undefined) continue;
        const at = base.indexOf(GOOD[metavar] ?? "");
        const withValue = (word: Word) =>
          leaf.type === "option"
            ? [...base.filter((each) => each !== leaf.names[0]), leaf.names[0] ?? "", word]
            : base.map((each, index) => (index === at ? word : each));
        if (!parsedBy(command, withValue(GOOD[metavar] ?? "x")).success) continue;
        for (const bad of REFUSED) {
          const parsed = parsedBy(command, withValue(bad));
          if (!parsed.success) {
            expect(isRefusal(parsed.error), `${command.name} ${withValue(bad).join(" ")}`).toBe(
              true,
            );
            refused += 1;
          }
        }
      }
      expect(refused, command.name).toBeGreaterThan(0);
    },
  );
});

describe("START-25's words are the parser's own (slice-012b, Design 4)", () => {
  it("prints, for a plan given neither, what Optique says of slice start's two alternatives", () => {
    const parsed = parseSync(PLAN_WORDS, []);
    expect(parsed.success).toBe(false);
    if (!parsed.success) expect(`dalbo: ${formatMessage(parsed.error)}`).toBe(NEITHER_WORDS);
  });
});

describe("relay's port read as digits, with no leading zero (slice-012b, Design 5)", () => {
  it.each(["0x50", "1e3", " 80 ", "080", "80.0", "+80", "0", "65536"])(
    "refuses %j in dalbo's words",
    async (port) => {
      expect((await cli(workspace(), "relay", "--port", port)).printed).toEqual([
        `dalbo: VALUE_INVALID: --port: ${port} can't be read as PORT\n  a port is a whole number from 1 to 65535`,
      ]);
    },
  );

  it("takes 1 to 65535, as a number", () => {
    expect(["1", "80", "65535"].map((port) => portSchema.parse(port))).toEqual([1, 80, 65_535]);
  });
});

/** What `slices` says of a relay's address it refuses. */
const refused = async (address: Word) =>
  (await cli(workspace(), "slices", "--author", "devalbo", "--relay", address)).printed;

/** A refusal of a relay's address, and why. */
const said = (address: Word, why: Word) =>
  `dalbo: VALUE_INVALID: --relay: ${address} can't be read as URL\n  ${why}`;

describe("a relay's address as Evolu takes it (slice-012b, Design 10)", () => {
  it("refuses one the URL standard writes otherwise, naming how it's written", async () => {
    expect(await refused(wsAt("localhost:4499"))).toEqual([
      joined(
        "dalbo: VALUE_INVALID: --relay: w",
        "s://localhost:4499 can't be read as URL\n  give it as the URL standard writes it: w",
        "s://localhost:4499/",
      ),
    ]);
    expect(await refused(joined("W", "S://LOCALHOST:4499/"))).toEqual([
      joined(
        "dalbo: VALUE_INVALID: --relay: W",
        "S://LOCALHOST:4499/ can't be read as URL\n  give it as the URL standard writes it: w",
        "s://localhost:4499/",
      ),
    ]);
  });

  it("refuses a user, a password, a fragment or port 0, and what isn't a ws:// URL", async () => {
    const parts = "a relay's address has no user, password or fragment, nor port 0";
    for (const address of [
      wsAt(joined("me", ":pw@localhost:4499/")),
      wsAt(joined("me", ":pw@localhost:4499")),
      wsAt("localhost:4499/#x"),
      wsAt("localhost:0/"),
    ]) {
      expect(await refused(address)).toEqual([said(address, parts)]);
    }
    expect(await refused("http://localhost:4499/")).toEqual([
      said("http://localhost:4499/", "a relay's address is a ws:// or wss:// URL"),
    ]);
    expect(await refused("nowhere")).toEqual([
      said("nowhere", "a relay's address is a ws:// or wss:// URL"),
    ]);
  });
});
