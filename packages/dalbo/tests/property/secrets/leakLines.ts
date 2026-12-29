import { parseSync } from "@optique/core";
import type { Random } from "dalbo-vitest-preset";
import { COMMANDS } from "#src/cli/commands.ts";
import { type CliWord, cliWordSchema } from "#src/cli/words.ts";
import { leavesOf, type UsageLeaf } from "#src/recording/marks.ts";
import { type Reading, UNREAD } from "#src/recording/reader.ts";
import type { Declared } from "#src/recording/recorded.ts";
import type { scrubText } from "#src/recording/scrub.ts";
import { RELAY_BY_PLACE, type Secret } from "#tests/helpers/across/secrets.ts";

/** The leak test's lines (slice-012a, V2): a command's words, a secret among them. */

export const pick = <T>(random: Random, items: readonly T[]): T => {
  const item = items[random.below(items.length)];
  if (item === undefined) throw new Error("nothing to pick from");
  return item;
};

export const wordsOf = (given: readonly Typed[]): readonly CliWord[] =>
  given.map((word) => cliWordSchema.parse(word));

/** Ordinary words, none a secret's shape, to put a secret among. */
export const ORDINARY = [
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

/** The words a command needs to be read: its name, an option it can't do without, and a value for each argument that `gives` says is given. */
const baseOf = (command: Declared, gives: () => boolean): readonly CliWord[] =>
  wordsOf([
    ...command.name.split(" "),
    ...(NEEDED.get(command.name) ?? []),
    ...leavesOf(command.options.usage).flatMap((leaf) =>
      leaf.type === "argument" && gives() ? [ARGUMENTS.get(leaf.metavar) ?? "x"] : [],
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

export const spoken = (secret: Secret): CliWord => cliWordSchema.parse(secret.words.join(" "));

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
export const aLine = (random: Random, secret: Secret, gives: () => boolean): Line => {
  const placed = pick(random, PLACES)(secret);
  if (random.below(8) === 0) {
    const given = wordsOf(["dablo", ...placed.words, pick(random, ORDINARY)]);
    return { given, reading: UNREAD, placed };
  }
  const command = pick(random, COMMANDS);
  const base = baseOf(command, gives);
  const named = command.name.split(" ").length;
  const first = named + (NEEDED.get(command.name) ?? []).length;
  const at = first + random.below(base.length - first + 1);
  const given = wordsOf([...base.slice(0, at), ...placed.words, ...base.slice(at)]);
  const read = parseSync(command.options, given.slice(named)).success;
  return { given, reading: { named, options: command.options.usage, read }, placed };
};
