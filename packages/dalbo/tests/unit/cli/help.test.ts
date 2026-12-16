import { describe, expect, it } from "vitest";
import { type DalboFacts, FACTS, type FactType } from "../../../src/facts/schema.ts";
import { cli } from "../../helpers/cli.ts";
import type { Fake } from "../../helpers/fakeContext.ts";
import { memoryStore } from "../../helpers/memoryStore.ts";
import { workspace } from "../../helpers/sliceCommands.ts";
import { wsAt } from "../../helpers/parts.ts";

/**
 * slice-016a, Design 7: `--help` is Optique's help option, in the catalog; it prints the command's
 * page, the catalog's lines in it, exits 0, needs no store and no author, and is kept as a run of
 * `help`, its words read as the command's, a withheld value withheld.
 */

const rowsOf = <K extends FactType<DalboFacts>>(fake: Fake, type: K) =>
  memoryStore(FACTS, fake.rows.sqlite, null).list(type);

/** The `commandRan` rows of `help`, once a write has drained the pending file. */
const helpRuns = async (fake: Fake) => {
  await cli(fake, "slice", "add", "--name", "drain", "--author", "devalbo");
  return (await rowsOf(fake, "commandRan")).filter(({ commandName }) => commandName === "help");
};

describe("--help (slice-016a, Design 7)", () => {
  it("prints a command's page from the catalog, exits 0, needing no author", async () => {
    const fake = workspace();
    const { code, printed } = await cli(fake, "slices", "--help");
    expect(code).toBe(0);
    expect(printed.join("\n")).toMatch(/^Usage: dalbo slices /u);
    expect(printed.join("\n")).toContain("every slice, a line each");
    expect(printed.join("\n")).toContain("--state STATE");
  });

  it("prints a group's page, and every command's, first", async () => {
    const fake = workspace();
    const group = await cli(fake, "slice", "--help");
    expect(group.printed.join("\n")).toContain("a slice's state, owner or note");
    const all = await cli(fake, "--help");
    expect(all.code).toBe(0);
    expect(all.printed.join("\n")).toContain("the facts themselves");
  });

  it("is kept as a run of help, a withheld value withheld", async () => {
    const fake = workspace();
    const relay = wsAt("relay.example:4398");
    await cli(fake, "slices", "--relay", relay, "--author", "devalbo", "--help");
    const [row] = await helpRuns(fake);
    expect(row).toMatchObject({ commandName: "help", commandOutcome: "done", refusalCode: null });
    expect(JSON.stringify(row)).not.toContain(relay);
  });

  it("is a value where an option takes one: a note of --help, not the page", async () => {
    const fake = workspace();
    const { code, printed } = await cli(fake, "slice", "set", "--note", "--help");
    expect(code).toBe(2);
    expect(printed.join("\n")).not.toMatch(/^Usage:/u);
  });
});
