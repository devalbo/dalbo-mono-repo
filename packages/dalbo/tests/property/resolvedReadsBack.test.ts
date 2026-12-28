import { parseSync } from "@optique/core";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { SLICE_ADD, SLICE_SET } from "../../src/cli/sliceCli.ts";
import { type CliWord, cliWordSchema } from "../../src/cli/words.ts";
import type { Declared } from "../../src/recording/recorded.ts";
import { resolvedOf, splitWords } from "../../src/recording/typed.ts";
import { generated, type Random } from "dalbo-vitest-preset";

/**
 * slice-013a, chosen 4: `resolvedToCommand` read back by the command's own parser gives the options
 * it was resolved from. Over generated command lines, by a seeded generator, so a failure names its
 * seed and runs again the same. `--relay` isn't generated: its value is withheld, never kept.
 */

const TEXT = `ab c"'=$*~-`;

type Typed = z.input<typeof cliWordSchema>;

/** A value that's text, not an option: it never starts with `-`. */
const aText = (random: Random): CliWord =>
  cliWordSchema.parse(
    `x${Array.from({ length: random.below(12) }, () => TEXT[random.below(TEXT.length)]).join("")}`,
  );

/** An option given as two words, or as one with `=`. */
const given = (random: Random, option: Typed, value: Typed): readonly CliWord[] =>
  (random.below(2) === 0 ? [option, value] : [`${option}=${value}`]).map((word) =>
    cliWordSchema.parse(word),
  );

/** Every command's four (`WHY`), each given or not. */
const aWhy = (random: Random): readonly CliWord[] => [
  ...(random.below(2) === 0 ? given(random, "--because", aText(random)) : []),
  ...(random.below(2) === 0 ? given(random, "--prompted-by", "0123456789abcdefghijkl") : []),
  ...(random.below(2) === 0 ? given(random, "--asked-by", "devalbo") : []),
  ...(random.below(2) === 0 ? [cliWordSchema.parse("--keep-output")] : []),
];

const aSet = (random: Random): readonly CliWord[] => {
  const options = [
    aWhy(random),
    random.below(2) === 0 ? given(random, "--state", "building") : [],
    random.below(2) === 0 ? given(random, "--owner", "cl-vk7") : [],
    random.below(2) === 0 ? given(random, "--note", aText(random)) : [],
    random.below(2) === 0 ? given(random, "--author", "devalbo") : [],
  ];
  const at = random.below(options.length + 1);
  return [
    ...options.slice(0, at).flat(),
    cliWordSchema.parse(`slice-00${String(1 + random.below(9))}`),
    ...options.slice(at).flat(),
  ];
};

const anAdd = (random: Random): readonly CliWord[] => [
  ...aWhy(random),
  ...given(random, "--name", aText(random)),
  ...(random.below(2) === 0 ? given(random, "--parent", "slice-003") : []),
  ...(random.below(2) === 0 ? given(random, "--author", "cl-rv1") : []),
];

const readsBack = (command: Declared, words: readonly CliWord[]): void => {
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
    // Act, Assert
    expect.hasAssertions();
    generated(200, (random) => {
      readsBack(SLICE_SET, aSet(random));
    });
  });

  it("gives slice add's options again, from its resolved form", () => {
    // Act, Assert
    expect.hasAssertions();
    generated(200, (random) => {
      readsBack(SLICE_ADD, anAdd(random));
    });
  });
});
