import { parseSync } from "@optique/core";
import { describe, expect, it } from "vitest";
import { COMMANDS } from "#src/cli/commands.ts";
import { type CliWord, cliWordSchema } from "#src/cli/words.ts";
import { type Reading, type ReadWords, readWords } from "#src/recording/reader.ts";
import { scrubText, scrubWords } from "#src/recording/scrub.ts";
import { generated, type Random } from "dalbo-vitest-preset";
import { leaked, type Secret, SECRETS } from "#tests/helpers/across/secrets.ts";
import { aLine, ORDINARY, pick, spoken, wordsOf } from "./leakLines.ts";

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
/** Every argument a line's command takes is given. */
const allGiven = (): boolean => true;

/** A `cmd` whose line holds a secret, as a git line or a dalbo one. */
const aBlock = (random: Random, secret: Secret): readonly CliWord[] => {
  const line = pick(random, [
    `git commit -m "add ${spoken(secret)}"`,
    `dalbo slices --because "${spoken(secret)}"`,
    `pnpm dalbo slice set slice-012a --relay ${spoken(secret)}`,
    `dablo slices --rely ${spoken(secret)}`,
  ]);
  return wordsOf(["cmd", "checkpoint-1", line]);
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
      const { given, reading, placed } = aLine(random, secret, allGiven);

      // Act
      const once = scrubWords(given, partsOf(given, reading));

      // Assert
      expect(leaked(kept(once), placed.secrets), `${given.join(" ")} => ${kept(once)}`).toBeNull();
      expect(kept(once), given.join(" ")).toContain("<withheld");
      expect(scrubWords(once, partsOf(once, reading)), kept(once)).toStrictEqual(once);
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
      expect(scrubWords(once, partsOf(once, reading)), kept(once)).toStrictEqual(once);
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
