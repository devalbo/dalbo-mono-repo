import { parseSync } from "@optique/core";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { COMMANDS } from "../../src/cli/commands.ts";
import { type CliWord, cliWordSchema } from "../../src/cli/words.ts";
import { leavesOf, termWordSchema, type UsageLeaf } from "../../src/recording/marks.ts";
import { type Part, readWords, takesValueIn } from "../../src/recording/reader.ts";
import type { Declared } from "../../src/recording/recorded.ts";
import { resolvedOf, splitWords, typedOf } from "../../src/recording/typed.ts";
import { generated, type Random } from "dalbo-vitest-preset";
import { type TraceEntry, tracedParse } from "./optiqueTrace.ts";
import { wsAt } from "dalbo-facts/shared-test";

/**
 * slice-012b, Design 1: what's kept of a command is what Optique read, word for word by its trace,
 * and reads back to the same values, for every command in `COMMANDS`; `--`, and values that begin
 * with `--`, among what's generated; withheld values aside. Over words generated from each
 * command's own usage, by a seeded generator, so a failure names its seed and runs again the same.
 */

/** A word as it's typed, before it's read as one. */
type Typed = z.input<typeof cliWordSchema>;

/** Values each metavar may take: some its schema refuses, and some that begin with a dash. */
const VALUES: Readonly<Record<Typed, readonly Typed[]>> = {
  NAME: ["the json store", "slices", "short-x", "--owner"],
  SLICE: ["slice-001", "slice-003a3"],
  PURPOSE: ["implementation", "verification"],
  PATH: ["docs/dalbo/plans/x.md"],
  AGENT: ["devalbo", "cl-vk7"],
  URL: [wsAt("localhost:4398/")],
  TEXT: ["on it", "--owner", "-", 'say "hi"', "--relay"],
  SLIK: ["0123456789abcdefghijkl"],
  STATE: ["building", "planned"],
  BRANCH: ["main"],
  FILE: ["plans/new.md"],
  TITLE: ["the store", "--title"],
  HASH: ["0123456789ab"],
  ZIP: ["facts.zip", "-facts.zip"],
  STORE: ["jsonl-fs", "trio"],
  FOLDER: ["/tmp/records"],
  PORT: ["4398"],
  WHEN: ["2026-12-14"],
  BLOCK: ["checkpoint-1"],
  LINE: ["dalbo slices", "--relay x"],
};

const pick = <T>(random: Random, items: readonly T[]): T | undefined =>
  items[random.below(items.length)];

const words = (given: readonly Typed[]): readonly CliWord[] =>
  given.map((word) => cliWordSchema.parse(word));

type OptionLeaf = UsageLeaf & Readonly<Record<"type", "option">>;

/** An option given or not: a flag alone, a value after it, or after `=`. */
const anOption = (random: Random, leaf: OptionLeaf): readonly Typed[] => {
  const [name = ""] = leaf.names;
  if (random.below(2) === 0) return [];
  if (leaf.metavar === undefined) return [name];
  const value = pick(random, VALUES[leaf.metavar] ?? ["x"]) ?? "x";
  return random.below(3) === 0 ? [`${name}=${value}`] : [name, value];
};

/** Words for `command`, from its usage: options in any order, its arguments among them or after `--`. */
const wordsFor = (random: Random, command: Declared): readonly CliWord[] => {
  const leaves = leavesOf(command.options.usage);
  const options = leaves.flatMap((leaf) =>
    leaf.type === "option" ? [anOption(random, leaf)] : [],
  );
  const positionals = leaves.flatMap((leaf) =>
    leaf.type === "argument" && random.below(4) !== 0
      ? [pick(random, VALUES[leaf.metavar] ?? ["x"]) ?? "x"]
      : [],
  );
  const shuffled = options.toSorted(() => random.below(3) - 1);
  if (random.below(3) === 0) return words([...shuffled.flat(), "--", ...positionals]);
  const at = random.below(shuffled.length + 1);
  return words([...shuffled.slice(0, at).flat(), ...positionals, ...shuffled.slice(at).flat()]);
};

/** A word and its part, as one line: so two readings compare as sorted lists. */
const said = (word: Typed, part: Part) => `${word} ${JSON.stringify(part)}`;

/** What Optique's trace says of each word it took: an option, its value, an argument. */
const tracedParts = (entries: readonly TraceEntry[]) =>
  entries.flatMap(({ kind, consumed }) => {
    const [first = "", value] = consumed;
    // an argument's word is the last it consumed: under an `or()`, Optique counts the `--` before it too
    if (kind === "argument-value") return [said(consumed.at(-1) ?? "", { is: "positional" })];
    const [option = ""] = first.split("=");
    const named = said(first, { is: "option", known: true });
    return value === undefined
      ? [named]
      : [named, said(value, { is: "value", of: termWordSchema.parse(option) })];
  });

/** What the reader says of the same words: flags and `--` aside, as the trace has no entry for them. */
const readParts = (command: Declared, given: readonly CliWord[]) => {
  const takes = takesValueIn(command.options.usage);
  return readWords(given, { named: 0, options: command.options.usage, read: true }).flatMap(
    ({ word, part }) => {
      const flag = part.is === "option" && takes.get(termWordSchema.parse(word)) === false;
      return flag || part.is === "end-of-options" ? [] : [said(word, part)];
    },
  );
};

/** What the scrubber puts in a secret's place, of any kind. */
const SCRUBBED = "<withheld";

/** Whether `--relay` is given as an option, not as another's value, as the reader reads it. */
const relayIn = (command: Declared, given: readonly CliWord[]): boolean =>
  readWords(given, { named: 0, options: command.options.usage, read: true }).some(
    ({ word, part }) => part.is === "option" && (word === "--relay" || word.startsWith("--relay=")),
  );

/** One case: skipped where Optique refuses the words, as the reader is held only to what it read. */
const holds = (command: Declared, given: readonly CliWord[]): boolean => {
  const traced = tracedParse(command, given);
  const asked = parseSync(command.options, given);
  expect(traced.is === "traced" && asked.success, given.join(" ")).toBe(asked.success);
  if (traced.is === "refused" || !asked.success) return false;
  expect(readParts(command, given).toSorted(), given.join(" ")).toEqual(
    tracedParts(traced.entries).toSorted(),
  );
  const named = command.name.split(" ");
  const resolved = resolvedOf(command.name, given, command.options);
  const typed = typedOf(words([...named, ...given]), "dalbo", {
    named: named.length,
    options: command.options.usage,
    read: true,
  });
  if (relayIn(command, given) || typed.includes(SCRUBBED)) {
    // scrubbed values aside (slice-012a): `--relay`'s, a secret's shape the words happen to make,
    // and one inside a `cmd` line
    expect(resolved, given.join(" ")).toContain(SCRUBBED);
    expect(resolved).not.toContain(wsAt(""));
    expect(typed).not.toContain(wsAt(""));
    return true;
  }
  expect(splitWords(typed)?.slice(1 + named.length), given.join(" ")).toEqual(given);
  const back = splitWords(resolved)?.slice(1 + named.length) ?? [];
  expect(parseSync(command.options, back), `${given.join(" ")} => ${resolved}`).toEqual(asked);
  return true;
};

describe("the reader follows Optique (slice-012b, Design 1)", () => {
  it.each(COMMANDS.map((command): [Declared["name"], Declared] => [command.name, command]))(
    "%s: each word's part is the trace's, and both readings read back",
    (_, command) => {
      // Arrange
      const held: boolean[] = [];

      // Act
      generated(300, (random) => {
        held.push(holds(command, wordsFor(random, command)));
      });

      // Assert
      expect(held.filter(Boolean).length, `cases Optique read of ${command.name}`).toBeGreaterThan(
        20,
      );
    },
  );
});
