import { flag, object } from "@optique/core";
import { shownWords, type ShownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { CATALOG } from "../../../src/catalog/catalog.ts";
import { USAGE } from "#src/cli/commands.ts";
import { optionsOf } from "#src/catalog/usagePage.ts";
import { type DalboFacts, FACTS, type FactType } from "dalbo-facts";
import { cli } from "../../helpers/cli.ts";
import type { Fake } from "../../helpers/fakeContext.ts";
import { memoryStore, wsAt } from "dalbo-facts/shared-test";
import { workspace } from "../../helpers/sliceCommands.ts";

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

type OptionUse = (typeof CATALOG)["commands"][number]["options"][number];

/**
 * An option's row, its word and line, when a page shows it: not `--plan` (hidden) nor `--help` or `--version` (the runner's); the
 * line the command's use gives, where it gives one (`sliks`' `--to`).
 */
const shownRow = ({ option: id, line: used }: Pick<OptionUse, "option" | "line">) => {
  const option = CATALOG.options.find((each) => each.id === id);
  return option === undefined || option.hidden || option.runner
    ? []
    : [{ word: shownWords(option.word), line: shownWords(used ?? option.line) }];
};

/**
 * Each page and what it should say, as the catalog writes it (cl-rv1's findings 2 and 3): whole
 * lines, a command's line and longer words, or a group's line; and rows, each option's and
 * argument's line under its own word, matched whole, not as a part of a longer one.
 */
const PAGES = [
  ...CATALOG.commands.map((command) => ({
    words: command.id.split(" "),
    lines: [command.line, ...command.more],
    rows: [
      ...command.options.flatMap((use) => shownRow(use)),
      ...CATALOG.everyCommand.flatMap((option) => shownRow({ option })),
      ...command.arguments.map(({ word, line }) => ({
        word: shownWords(word),
        line: shownWords(line),
      })),
    ],
  })),
  ...CATALOG.groups.map(({ word, line }) => ({ words: [word], lines: [line], rows: [] })),
];

/** A page's rows, each term's first word to its help, the values one of a few takes left off. */
const rowsIn = (page: ShownWords) =>
  new Map(
    page.split("\n").flatMap((line) => {
      const row = /^ {2}(\S+)(?: [A-Z_]+)?\s{2,}(.+?)(?: \(choices: [^)]*\))?$/u.exec(line);
      return row?.[1] === undefined || row[2] === undefined
        ? []
        : [[shownWords(row[1]), shownWords(row[2])] as const];
    }),
  );

describe("--help (slice-016a, Design 7)", () => {
  it("prints a command's page from the catalog, exits 0, needing no author", async () => {
    const fake = workspace();
    const { code, printed } = await cli(fake, "slices", "--help");
    expect(code).toBe(0);
    expect(printed.join("\n")).toMatch(/^Usage: dalbo slices /u);
    expect(printed.join("\n")).toContain("every slice, a line each");
    expect(printed.join("\n")).toContain("--state STATE");
  });

  it("prints every string of each command's and group's entry, each whole, exiting 0 (Done when 5)", async () => {
    for (const { words, lines, rows } of PAGES) {
      const { code, printed } = await cli(workspace(), ...words, "--help");
      const whole = new Set(printed.join("\n").split("\n"));
      const shown = rowsIn(shownWords(printed.join("\n")));
      const missing = [
        ...lines.filter((line) => !whole.has(line)),
        ...rows
          .filter(({ word, line }) => shown.get(word) !== line)
          .map(({ word, line }) => `${word}: ${line}`),
      ];
      expect({ words, code, missing }).toEqual({ words, code: 0, missing: [] });
    }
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

/** slice-016a, Design 6: `dalbo help` is each command's usage line as Optique writes it. */
describe("dalbo help's page", () => {
  it("heads each group with the catalog's line, once, its commands under it", () => {
    const lines = USAGE.split("\n");
    expect(lines.filter((line) => line === "  dalbo slice: a piece of work")).toHaveLength(1);
    expect(lines).toContain("    dalbo facts copy [--author AGENT] [--relay URL]");
    expect(lines).toContain("  dalbo help");
  });

  it("names the options every command takes once, not in each line, and --plan nowhere", () => {
    expect(USAGE).toContain(
      "  every command: [--because TEXT] [--prompted-by SLIK] [--asked-by AGENT] [--keep-output]",
    );
    expect(USAGE.split("--because")).toHaveLength(2);
    expect(USAGE).not.toContain("--plan ");
  });

  it("names an option given alone, as well as in an object", () => {
    expect(optionsOf(flag("--alone-x"))).toBe("[--alone-x]");
    expect(optionsOf(object({}))).toBe("");
  });
});
