import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { FACTS_EXPORT } from "../../../src/cli/factsCli.ts";
import { COMMANDS } from "../../../src/cli/commands.ts";
import { SLICE_SET, SLICES } from "../../../src/cli/sliceCli.ts";
import { type CliWord, cliWordSchema } from "../../../src/cli/words.ts";
import { termWordSchema } from "../../../src/recording/marks.ts";
import { type Part, type Reading, readWords, UNREAD } from "../../../src/recording/reader.ts";
import { resolvedOf, typedOf } from "../../../src/recording/typed.ts";
import { joined, wsAt } from "dalbo-facts/shared-test";

/** Words as the shell gives them. */
const words = (...given: readonly z.input<typeof cliWordSchema>[]): readonly CliWord[] =>
  given.map((word) => cliWordSchema.parse(word));

/** Fails the file when dalbo declares no `cmd`. */
const missing = (): never => {
  throw new Error("no cmd among the commands");
};

/** `dalbo cmd`, as dalbo declares it: its lines, after `--`, are arguments. */
const CMD = COMMANDS.find(({ name }) => name === "cmd") ?? missing();

const COMMAND: Part = { is: "command" };
const POSITIONAL: Part = { is: "positional" };
const ENDED: Part = { is: "end-of-options" };
const option = (known: boolean): Part => ({ is: "option", known });
const valueOf = (name: z.input<typeof termWordSchema>): Part => ({
  is: "value",
  of: termWordSchema.parse(name),
});

const SET_READ: Reading = { named: 2, options: SLICE_SET.options.usage, read: true };
const SET_UNREAD: Reading = { ...SET_READ, read: false };

/** Each word's part, as the reader gives them. */
const partsOf = (given: readonly CliWord[], reading: Reading) =>
  readWords(given, reading).map(({ part }) => part);

describe("the reader: each word's part (slice-012b, Design 1)", () => {
  it("reads a command Optique read: the word after an option that takes a value is its value, whatever it is", () => {
    // Arrange
    const given = words("slice", "set", "slice-001", "--note", "--relay", "--owner", "devalbo");

    // Act, Assert
    expect(partsOf(given, SET_READ)).toEqual([
      COMMAND,
      COMMAND,
      POSITIONAL,
      option(true),
      valueOf("--note"),
      option(true),
      valueOf("--owner"),
    ]);
  });

  it("reads one Optique refused: a word with a dash is an option of its own, never another's value", () => {
    // Arrange
    const given = words("slice", "set", "--note", "--relay", "hunter2", "--frob", "x");

    // Act, Assert
    expect(partsOf(given, SET_UNREAD)).toEqual([
      COMMAND,
      COMMAND,
      option(true),
      option(true),
      valueOf("--relay"),
      option(false),
      POSITIONAL,
    ]);
  });

  it("takes the word after --relay as its value always, in words that name no command", () => {
    // Act, Assert
    expect(partsOf(words("frob", "--relay", "--secret"), UNREAD)).toEqual([
      POSITIONAL,
      option(false),
      valueOf("--relay"),
    ]);
  });
});

describe("the reader: --, and a dash that's no option (slice-012b, Design 1)", () => {
  it("reads --, and every word after it as a positional; a value given inline is the option's word", () => {
    // Arrange
    const given = words("slice", "set", "--state=building", "--", "--note", "--");

    // Act, Assert
    expect(partsOf(given, SET_READ)).toEqual([
      COMMAND,
      COMMAND,
      option(true),
      ENDED,
      POSITIONAL,
      POSITIONAL,
    ]);
  });

  it("takes a dash word a read command has no option for as the argument Optique took it as", () => {
    // Arrange
    const reading = { named: 2, options: FACTS_EXPORT.options.usage, read: true };

    // Act, Assert
    expect(partsOf(words("facts", "export", "-facts.zip"), reading)).toEqual([
      COMMAND,
      COMMAND,
      POSITIONAL,
    ]);
  });
});

describe("what's kept, from the one reading (slice-012b, Design 1)", () => {
  it("keeps --owner devalbo after --note --relay in a command read, and withholds nothing there", () => {
    // Arrange
    const given = words("slice-001", "--note", "--relay", "--owner", "devalbo");

    // Act, Assert
    expect(typedOf(words("slice", "set", ...given), "dalbo", SET_READ)).toBe(
      "dalbo slice set slice-001 --note --relay --owner devalbo",
    );
    expect(resolvedOf(SLICE_SET.name, given, SLICE_SET.options)).toBe(
      "dalbo slice set slice-001 --owner devalbo --note --relay",
    );
  });

  it("keeps no hunter2 from slices --note --relay hunter2, refused", () => {
    // Arrange
    const reading = { named: 1, options: SLICES.options.usage, read: false };

    // Act, Assert
    expect(typedOf(words("slices", "--note", "--relay", "hunter2"), "dalbo", reading)).toBe(
      `dalbo slices --note --relay "<withheld: a relay address>"`,
    );
  });

  it("puts the options first, then --, when a positional begins with a dash", () => {
    // Arrange
    const given = words("--owner", "devalbo", "--", "-slice");

    // Act, Assert
    expect(resolvedOf(SLICE_SET.name, given, SLICE_SET.options)).toBe(
      "dalbo slice set --owner devalbo -- -slice",
    );
  });
});

describe("a relay's value after --, withheld (cl-rv1's review of slice-012b, 1)", () => {
  it("withholds it in words not read, as main did", () => {
    // Arrange
    const reading = { named: 1, options: SLICES.options.usage, read: false };
    const login = joined("--relay=ws", "://someone:a-secret@localhost:9/");

    // Act, Assert
    expect(typedOf(words("slices", "--", login), "dalbo", reading)).toBe(
      `dalbo slices -- "--relay=<withheld: a relay address>"`,
    );
    expect(typedOf(words("slices", "--", "--relay", "hunter2"), "dalbo", reading)).toBe(
      `dalbo slices -- --relay "<withheld: a relay address>"`,
    );
    expect(partsOf(words("slices", "--", "--frob", "x"), reading)).toEqual([
      COMMAND,
      ENDED,
      POSITIONAL,
      POSITIONAL,
    ]);
  });

  it("withholds a lone --relay=… after -- in a command read, an argument there", () => {
    // Arrange
    const login = joined("--relay=ws", "://someone:a-secret@localhost:9/");
    const reading = { named: 2, options: FACTS_EXPORT.options.usage, read: true };

    // Act, Assert
    expect(typedOf(words("facts", "export", "--", login), "dalbo", reading)).toBe(
      `dalbo facts export -- "--relay=<withheld: a relay address>"`,
    );
    expect(resolvedOf(FACTS_EXPORT.name, words("--", login), FACTS_EXPORT.options)).toBe(
      `dalbo facts export -- "--relay=<withheld: a relay address>"`,
    );
  });
});

describe("a relay's value after a lone --relay, withheld (cl-rv1's review of slice-012b, 1)", () => {
  it("withholds the word after a lone --relay after -- in a command read (cl-albo1 msg 344)", () => {
    // Arrange
    const reading = { named: 1, options: CMD.options.usage, read: true };
    const given = words(
      "blk-1",
      "--",
      "--relay",
      wsAt(joined("someone", ":a-secret@localhost:9/")),
    );

    // Act, Assert
    expect(typedOf(words("cmd", ...given), "dalbo", reading)).toBe(
      `dalbo cmd blk-1 -- --relay "<withheld: a relay address>"`,
    );
    expect(resolvedOf(CMD.name, given, CMD.options)).not.toContain("a-secret");
  });
});
