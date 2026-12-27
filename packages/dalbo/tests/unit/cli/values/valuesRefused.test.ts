import { formatMessage, parseSync } from "@optique/core";
import { wsAt } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { isRefusal } from "#src/cli/args.ts";
import { COMMANDS } from "#src/cli/commands.ts";
import { cliWordSchema } from "#src/cli/words.ts";
import { NEITHER_WORDS, PLAN_WORDS } from "#src/commands/starting/startCli.ts";
import { leavesOf } from "#src/recording/marks.ts";
import type { Declared } from "#src/recording/recorded.ts";

/** Every value each command refuses, refused in dalbo's own words (slice-012b, Designs 3 and 4). */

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

/** An option or an argument, as a command's usage has it. */
type Leaf = ReturnType<typeof leavesOf>[number];

const parsedBy = (command: Declared, given: readonly Word[]) =>
  parseSync(
    command.options,
    given.map((word) => cliWordSchema.parse(word)),
  );

/** A value `leaf` takes. */
const goodOf = ({ metavar }: Leaf) => (metavar === undefined ? undefined : GOOD[metavar]);

/** `command`'s words with `word` as `leaf`'s value: after an option's own word, or in an argument's place. */
const withValue = (command: Declared, leaf: Leaf, word: Word) => {
  const base = BASE[command.name] ?? [];
  if (leaf.type === "option")
    return [...base.filter((each) => each !== leaf.names[0]), leaf.names[0] ?? "", word];
  const at = base.indexOf(goodOf(leaf) ?? "");
  return base.map((each, index) => (index === at ? word : each));
};

/** Each option and argument of `command` that takes a value, and is read with a good one. */
const takingValues = (command: Declared) =>
  leavesOf(command.options.usage)
    .filter(({ metavar }) => metavar !== undefined)
    .filter((leaf) => parsedBy(command, withValue(command, leaf, goodOf(leaf) ?? "x")).success);

/** Each line `command` refuses for a value in it, and whether the refusal is dalbo's own. */
const refusalsOf = (command: Declared) =>
  takingValues(command)
    .flatMap((leaf) => REFUSED.map((bad) => withValue(command, leaf, bad)))
    .flatMap((words) => {
      const parsed = parsedBy(command, words);
      return parsed.success ? [] : [{ words, isDalbos: isRefusal(parsed.error) }];
    });

/** What a parse that failed says, as dalbo prints it; null where it didn't fail. */
const failureOf = (parsed: ReturnType<typeof parsedBy>) =>
  parsed.success ? null : `dalbo: ${formatMessage(parsed.error)}`;

describe("every value refused is refused as VALUE_INVALID, dalbo's own (slice-012b, Design 3)", () => {
  it.each(COMMANDS.map((command): [Declared["name"], Declared] => [command.name, command]))(
    "%s: each option and argument that refuses a value says it in dalbo's words",
    (_, command) => {
      // Act
      const refusals = refusalsOf(command);

      // Assert
      expect(refusals.filter(({ isDalbos }) => !isDalbos)).toStrictEqual([]);
      expect(refusals.length).toBeGreaterThan(0);
    },
  );
});

describe("START-25's words are the parser's own (slice-012b, Design 4)", () => {
  it("prints, for a plan given neither, what Optique says of slice start's two alternatives", () => {
    // Act
    const parsed = parseSync(PLAN_WORDS, []);

    // Assert
    expect(parsed.success).toBe(false);
    expect(failureOf(parsed)).toBe(NEITHER_WORDS);
  });
});
