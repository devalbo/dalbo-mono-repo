import { parseSync } from "@optique/core";
import { describe, expect, it } from "vitest";
import { SLICE_ADD, SLICE_SET } from "../../src/cli/sliceCli.ts";
import type { Declared } from "../../src/recording/recorded.ts";
import { resolvedOf, splitWords } from "../../src/recording/typed.ts";
import { generated, type Random } from "../helpers/seeded.ts";

/**
 * slice-013a, chosen 4: `resolvedToCommand` read back by the command's own parser gives the options
 * it was resolved from. Over generated command lines, by a seeded generator, so a failure names its
 * seed and runs again the same. `--relay` isn't generated: its value is withheld, never kept.
 */

const TEXT = `ab c"'=$*~-`;

const of = (random: Random, alphabet: string, length: number): string =>
  Array.from({ length }, () => alphabet[random.below(alphabet.length)]).join("");

/** A value that's text, not an option: it never starts with `-`. */
const aText = (random: Random): string => `x${of(random, TEXT, random.below(12))}`;

/** An option given as two words, or as one with `=`. */
const given = (random: Random, option: string, value: string): readonly string[] =>
  random.below(2) === 0 ? [option, value] : [`${option}=${value}`];

const aSet = (random: Random): readonly string[] => {
  const options = [
    random.below(2) === 0 ? given(random, "--state", "building") : [],
    random.below(2) === 0 ? given(random, "--owner", "cl-vk7") : [],
    random.below(2) === 0 ? given(random, "--note", aText(random)) : [],
    random.below(2) === 0 ? given(random, "--author", "devalbo") : [],
  ];
  const at = random.below(options.length + 1);
  return [
    ...options.slice(0, at).flat(),
    `slice-00${String(1 + random.below(9))}`,
    ...options.slice(at).flat(),
  ];
};

const anAdd = (random: Random): readonly string[] => [
  ...given(random, "--name", aText(random)),
  ...(random.below(2) === 0 ? given(random, "--parent", "slice-003") : []),
  ...(random.below(2) === 0 ? given(random, "--author", "cl-rv1") : []),
];

const readsBack = (command: Declared, words: readonly string[]): void => {
  const asked = parseSync(command.options, words);
  expect(asked.success, words.join(" ")).toBe(true);
  const back = splitWords(resolvedOf(command.name, words, command.options));
  const named = ["dalbo", ...command.name.split(" ")];
  expect(back?.slice(0, named.length)).toEqual(named);
  const again = parseSync(command.options, back?.slice(named.length) ?? []);
  expect(again).toEqual(asked);
};

describe("resolvedToCommand reads back (slice-013a, chosen 4)", () => {
  it("gives slice set's options again, from its resolved form", () => {
    generated(200, (random) => {
      readsBack(SLICE_SET, aSet(random));
    });
  });

  it("gives slice add's options again, from its resolved form", () => {
    generated(200, (random) => {
      readsBack(SLICE_ADD, anAdd(random));
    });
  });
});
