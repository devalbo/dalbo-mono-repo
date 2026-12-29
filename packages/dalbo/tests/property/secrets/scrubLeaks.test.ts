import { parseSync } from "@optique/core";
import { describe, expect, it } from "vitest";
import { COMMANDS } from "#src/cli/commands.ts";
import { type CliWord, cliWordSchema } from "#src/cli/words.ts";
import { leavesOf, type UsageLeaf } from "#src/recording/marks.ts";
import { type Reading, type ReadWords, readWords, UNREAD } from "#src/recording/reader.ts";
import type { Declared } from "#src/recording/recorded.ts";
import { scrubText, scrubWords } from "#src/recording/scrub.ts";
import { generated, type Random } from "dalbo-vitest-preset";
import { leaked, RELAY_BY_PLACE, type Secret, SECRETS } from "#tests/helpers/across/secrets.ts";

/**
 * slice-012a, V2, the leak property (Done when 1, "cl-rv1's property test"): a secret of each kind,
 * from cl-rv1's own list, put at any word of a line, inside a word, as an option's value, as
 * `--relay`'s, mistyped, and in a block's line, through `scrubWords` with slice-012b's reading of the
 * same words; and anywhere in free text, through `scrubText`. What comes out never holds any part of
 * it, says it was taken, and is the same scrubbed again. Seeded: a failure names its seed.
 */

/** The reader's list of each word and its part: what `scrubWords` takes (cl-rv1 msg 137, 2). */
const partsOf = (words: readonly CliWord[], reading: Reading): ReadWords =>
  readWords(words, reading);

const CASES = 400;

const pick = <T>(random: Random, items: readonly T[]): T => {
  const item = items[random.below(items.length)];
  if (item === undefined) throw new Error("nothing to pick from");
  return item;
};

const words = (given: readonly Typed[]): readonly CliWord[] =>
  given.map((word) => cliWordSchema.parse(word));

/** Ordinary words, none a secret's shape, to put a secret among. */
const ORDINARY = [
  "slices",
  "--owner",
  "devalbo",
  "on",
  "it",
  "main",
  "slice-012a",
  "-",
  "the",
  "store",
];

/** Text as somebody typed it: what the scrubber takes. */
type Typed = Parameters<typeof scrubText>[0];

/** A value for each argument a command takes, so that some lines are read. */
const ARGUMENTS = new Map<UsageLeaf["metavar"], Typed>([
  ["SLICE", "slice-012a"],
  ["AGENT", "cl-rv1"],
  ["ZIP", "facts.zip"],
  ["BLOCK", "checkpoint-1"],
  ["LINE", "dalbo slices"],
]);

/** The options a command isn't read without, each with a value. */
const NEEDED = new Map<Declared["name"], readonly Typed[]>(
  COMMANDS.filter(({ name }) => name === "records checkpoint").map(({ name }) => [
    name,
    ["--subject", "hi"],
  ]),
);

/** The words a command needs to be read: its name, an option it can't do without, and a value for each argument. */
const baseOf = (command: Declared): readonly CliWord[] =>
  words([
    ...command.name.split(" "),
    ...(NEEDED.get(command.name) ?? []),
    ...leavesOf(command.options.usage).flatMap((leaf) =>
      leaf.type === "argument" ? [ARGUMENTS.get(leaf.metavar) ?? "x"] : [],
    ),
  ]);

/** Where a secret goes in a line, and what must not be kept of it: the secret's own, or a value by place. */
interface Placed {
  readonly words: Secret["words"];
  readonly secrets: readonly Secret[];
}

const byPlace: Secret = {
  kind: "a relay address",
  words: [RELAY_BY_PLACE],
  cores: [RELAY_BY_PLACE],
};

const spoken = (secret: Secret): CliWord => cliWordSchema.parse(secret.words.join(" "));

/** The places a person could type a secret into a dalbo command. */
const PLACES: readonly ((secret: Secret) => Placed)[] = [
  (secret) => ({ words: ["--because", spoken(secret)], secrets: [secret] }),
  (secret) => ({ words: [`--because=${spoken(secret)}`], secrets: [secret] }),
  (secret) => ({ words: ["--because", `deploy with ${spoken(secret)} now`], secrets: [secret] }),
  (secret) => ({ words: secret.words, secrets: [secret] }),
  (secret) => ({ words: ["--relay", spoken(secret)], secrets: [secret] }),
  () => ({ words: ["--relay", RELAY_BY_PLACE], secrets: [byPlace] }),
  () => ({ words: [`--relay=${RELAY_BY_PLACE}`], secrets: [byPlace] }),
  () => ({ words: ["--rely", RELAY_BY_PLACE], secrets: [byPlace] }),
  () => ({ words: ["—relay", RELAY_BY_PLACE], secrets: [byPlace] }),
  () => ({ words: [`—relay=${RELAY_BY_PLACE}`], secrets: [byPlace] }),
  () => ({ words: [`—relay:${RELAY_BY_PLACE}`], secrets: [byPlace] }),
  () => ({ words: ["—relay=", RELAY_BY_PLACE], secrets: [byPlace] }),
  () => ({ words: ["—relay", "=", RELAY_BY_PLACE], secrets: [byPlace] }),
  () => ({ words: [`-relay:${RELAY_BY_PLACE}`], secrets: [byPlace] }),
  () => ({ words: ["--onwer", "--rely", RELAY_BY_PLACE], secrets: [byPlace] }),
  (secret) => ({ words: ["--rely", spoken(secret)], secrets: [secret] }),
  (secret) => ({ words: ["--", "--relay", spoken(secret)], secrets: [secret] }),
];

interface Line {
  readonly given: readonly CliWord[];
  readonly reading: Reading;
  readonly placed: Placed;
}
/** A command's words with a secret placed among them, and the reading slice-012b gives them. */
const aLine = (random: Random, secret: Secret): Line => {
  const placed = pick(random, PLACES)(secret);
  if (random.below(8) === 0) {
    const given = words(["dablo", ...placed.words, pick(random, ORDINARY)]);
    return { given, reading: UNREAD, placed };
  }
  const command = pick(random, COMMANDS);
  const base = baseOf(command);
  const named = command.name.split(" ").length;
  const first = named + (NEEDED.get(command.name) ?? []).length;
  const at = first + random.below(base.length - first + 1);
  const given = words([...base.slice(0, at), ...placed.words, ...base.slice(at)]);
  const read = parseSync(command.options, given.slice(named)).success;
  return { given, reading: { named, options: command.options.usage, read }, placed };
};

/** A `cmd` whose line holds a secret, as a git line or a dalbo one. */
const aBlock = (random: Random, secret: Secret): readonly CliWord[] => {
  const line = pick(random, [
    `git commit -m "add ${spoken(secret)}"`,
    `dalbo slices --because "${spoken(secret)}"`,
    `pnpm dalbo slice set slice-012a --relay ${spoken(secret)}`,
    `dablo slices --rely ${spoken(secret)}`,
  ]);
  return words(["cmd", "checkpoint-1", line]);
};

const cmdDeclared = () => {
  const cmd = COMMANDS.find(({ name }) => name === "cmd");
  if (cmd === undefined) throw new Error("dalbo has no cmd");
  return cmd;
};

const kept = (scrubbed: readonly CliWord[]): CliWord => cliWordSchema.parse(scrubbed.join(" "));

describe("slice-012a, V2: no secret is kept (cl-rv1's property test)", () => {
  it("in a command's words, read or not, at any place, by scrubWords", () => {
    generated(CASES, (random) => {
      // Arrange
      const secret = pick(random, SECRETS);
      const { given, reading, placed } = aLine(random, secret);

      // Act
      const once = scrubWords(given, partsOf(given, reading));

      // Assert
      expect(leaked(kept(once), placed.secrets), `${given.join(" ")} => ${kept(once)}`).toBeNull();
      expect(kept(once), given.join(" ")).toContain("<withheld");
      expect(scrubWords(once, partsOf(once, reading)), kept(once)).toEqual(once);
    });
  });

  it("in a block's line, by scrubWords", () => {
    const { options } = cmdDeclared();
    generated(CASES, (random) => {
      // Arrange
      const secret = pick(random, SECRETS);
      const given = aBlock(random, secret);
      const read = parseSync(options, given.slice(1)).success;
      const reading: Reading = { named: 1, options: options.usage, read };

      // Act
      const once = scrubWords(given, partsOf(given, reading));

      // Assert
      expect(leaked(kept(once), [secret]), `${given.join(" ")} => ${kept(once)}`).toBeNull();
      expect(scrubWords(once, partsOf(once, reading)), kept(once)).toEqual(once);
    });
  });
});

describe("slice-012a, V2: no secret is kept in free text (cl-rv1's property test)", () => {
  it("anywhere in free text, by scrubText", () => {
    generated(CASES, (random) => {
      // Arrange
      const secret = pick(random, SECRETS);
      const before = ORDINARY.slice(0, random.below(ORDINARY.length + 1));
      const after = ORDINARY.slice(random.below(ORDINARY.length + 1));
      const text = [...before, ...secret.words, ...after].join(" ");

      // Act
      const once = scrubText(text);

      // Assert
      expect(leaked(once, [secret]), `${text} => ${once}`).toBeNull();
      expect(once, text).toContain("<withheld");
      expect(scrubText(once), once).toBe(once);
    });
  });
});
