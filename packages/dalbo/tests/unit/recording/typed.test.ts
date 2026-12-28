import { object, option, string } from "@optique/core";
import { COMMANDS } from "../../../src/cli/commands.ts";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { safe } from "../../../src/recording/marks.ts";
import { FACTS_MIGRATE } from "../../../src/cli/factsCli.ts";
import { SLICE_ADD, SLICE_SET, SLICE_START, SLICES } from "../../../src/cli/sliceCli.ts";
import { cliWordSchema, type CliWord } from "../../../src/cli/words.ts";
import {
  commandLineSchema,
  quoted,
  resolvedOf,
  splitWords,
  typedOf,
} from "../../../src/recording/typed.ts";
import { joined, wsAt } from "dalbo-facts/shared-test";

/** Words as the shell gives them. */
const words = (...given: readonly z.input<typeof cliWordSchema>[]): readonly CliWord[] =>
  given.map((word) => cliWordSchema.parse(word));

/** What `dalbo cmd` takes, as dalbo declares it. */
const CMD_USAGE = COMMANDS.find(({ name }) => name === "cmd")?.options.usage ?? null;

describe("what's kept of what was typed (slice-013a, Design 2, chosen 4 and 7)", () => {
  it("keeps the words as typed, after dalbo, quoting what needs it", () => {
    // Arrange
    const read = { named: 2, options: SLICE_ADD.options.usage, read: true };

    // Act, Assert
    expect(
      typedOf(
        words("slice", "add", "--name", "the JSON store", "--author", "cl-vk7"),
        "dalbo",
        read,
      ),
    ).toBe('dalbo slice add --name "the JSON store" --author cl-vk7');
    expect(quoted(cliWordSchema.parse('say "hi"'))).toBe(String.raw`"say \"hi\""`);
    expect(quoted(cliWordSchema.parse(""))).toBe('""');
  });
});

describe("a relay's address in what was typed (slice-013a, Design 2)", () => {
  it("scrubs --relay's value, after it or in --relay= (slice-012a)", () => {
    // Arrange
    const slices = { named: 1, options: SLICES.options.usage, read: true };

    // Act, Assert
    expect(
      typedOf(words("slices", "--relay", wsAt(joined("s", "ecret:4398"))), "dalbo", slices),
    ).toBe(`dalbo slices --relay "<withheld: a relay address>"`);
    expect(
      typedOf(words("slices", joined("--relay=w", "s://s", "ecret:4398")), "dalbo", slices),
    ).toBe(`dalbo slices "--relay=<withheld: a relay address>"`);
    expect(typedOf(words("slices", "--author=cl-vk7"), "dalbo", slices)).toBe(
      "dalbo slices --author=cl-vk7",
    );
    expect(
      typedOf(
        words(
          "cmd",
          "blk-1",
          joined("dalbo slices --relay w", "s://s", "ecret:4398"),
          "dalbo slices",
        ),
        "dalbo",
        {
          named: 1,
          options: CMD_USAGE,
          read: true,
        },
      ),
    ).toBe(
      String.raw`dalbo cmd blk-1 "dalbo slices --relay \"<withheld: a relay address>\"" "dalbo slices"`,
    );
    expect(typedOf(words("status"), "git")).toBe("git status");
  });
});

describe("what a command resolved to (slice-013a, chosen 4)", () => {
  it("resolves to the name, its positionals, then each option given in declared order", () => {
    // Arrange
    const set = words("--note", "on it", "--author", "cl-vk7", "slice-001", "--state=building");

    // Act, Assert
    expect(resolvedOf(SLICE_SET.name, set, SLICE_SET.options)).toBe(
      'dalbo slice set slice-001 --state building --note "on it" --author cl-vk7',
    );

    // Arrange
    const relayed = words("--relay", wsAt(joined("s", "ecret:4398")), "--name", "x");

    // Act, Assert
    expect(resolvedOf(SLICE_ADD.name, relayed, SLICE_ADD.options)).toBe(
      `dalbo slice add --name x --relay "<withheld: a relay address>"`,
    );

    // Arrange
    const start = words("--title", "the store", "slice-004", "--onto", "main");

    // Act, Assert
    expect(resolvedOf(SLICE_START.name, start, SLICE_START.options)).toBe(
      'dalbo slice start slice-004 --onto main --title "the store"',
    );

    // Arrange
    const at = option("--at-x", string());
    const flagged = object({ dry: safe(option("--dry-x")), at: safe(at) });

    // Act, Assert
    expect(resolvedOf(FACTS_MIGRATE.name, words("--at-x=a=b", "--dry-x"), flagged)).toBe(
      "dalbo facts migrate --dry-x --at-x a=b",
    );
    expect(resolvedOf(FACTS_MIGRATE.name, words("--at-x"), flagged)).toBe(
      'dalbo facts migrate --at-x ""',
    );
  });
});

describe("every command's four, resolved after its own options (slice-013a, Design 4)", () => {
  it("puts --because, --asked-by and --keep-output where the command's usage has them", () => {
    // Arrange
    const why = words(
      "--keep-output",
      "--name",
      "x",
      "--because",
      "to try it",
      "--asked-by",
      "devalbo",
    );

    // Act, Assert
    expect(resolvedOf(SLICE_ADD.name, why, SLICE_ADD.options)).toBe(
      'dalbo slice add --name x --because "to try it" --asked-by devalbo --keep-output',
    );
  });
});

describe("a command line's words (slice-013a, chosen 7)", () => {
  it("splits a line into words, and refuses a quote left open", () => {
    // Act, Assert
    expect(splitWords(commandLineSchema.parse(`a "b c" 'd e' "say \\"hi\\"" $x *  ~`))).toEqual([
      "a",
      "b c",
      "d e",
      'say "hi"',
      "$x",
      "*",
      "~",
    ]);
    expect(splitWords(commandLineSchema.parse('""'))).toEqual([""]);
    expect(splitWords(commandLineSchema.parse(" a  b "))).toEqual(["a", "b"]);
    expect(splitWords(commandLineSchema.parse('a "open'))).toBeNull();
  });
});
