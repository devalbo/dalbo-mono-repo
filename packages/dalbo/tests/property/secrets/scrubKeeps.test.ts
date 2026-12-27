import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { COMMANDS } from "../../../src/cli/commands.ts";
import { type CliWord, cliWordSchema } from "../../../src/cli/words.ts";
import { type Reading, type ReadWords, readWords } from "../../../src/recording/reader.ts";
import { scrubText, scrubWords } from "../../../src/recording/scrub.ts";
import { generated, type Random } from "dalbo-vitest-preset";

/**
 * slice-012a, V4, nothing else taken (Done when 2): what dalbo's lines and messages are made of,
 * its ids, run and block ids, hashes, branch names, slice ids, paths and `git@github.com:o/r`,
 * mixed with ordinary words and with words a secret's name is but no secret follows, comes through
 * `scrubWords` and `scrubText` unchanged: through `scrubWords` as `--because`'s value in a command
 * dalbo reads, since in one it doesn't read every word but its names and safe values is withheld
 * (Design 1, amended at `6969362`, A2). Seeded: a failure names its seed.
 */

/** The reader's list of each word and its part: what `scrubWords` takes (cl-rv1 msg 137, 2). */
const partsOf = (words: readonly CliWord[], reading: Reading): ReadWords =>
  readWords(words, reading);

const CASES = 400;

/** What isn't a secret, each as dalbo or a person writes it. */
const KEPT = [
  "E_H59FI5",
  "ZuYt38VY",
  "0123456789abcdefghijkl",
  "run-2026-12-15T17:56:04Z",
  "checkpoint-1",
  "review-ops1-8",
  "d1a1c763fb0a7a44dd9c839678bca0302433c291",
  "d1a1c76",
  "slice-012a.verification",
  "slice-017-size-limits",
  "main",
  "slice-003a2b",
  "docs/dalbo/plans/slice-012a-secret-scrubber.md",
  "/Users/someone/Projects/dalbo-mono-repo-rv1-012a",
  "../dalbo-mono-repo-records/docs/guide/commands.md",
  "git@github.com:o/r",
  "git@github.com:brute-force-games/bfg-mono-repo.git",
  "https://github.com/o/r",
  "http://localhost:4398/",
  "cl-rv1",
  "devalbo",
  "the",
  "password",
  "token",
  "secret",
  "passwords",
  "secrets.ts",
  "token-count",
  "4,000",
  "a8d926a..d1a1c76",
  "2026-12-15",
  "17:56:04",
].map((word) => cliWordSchema.parse(word));

/** `slices --because <text>`, a command dalbo reads: its value judged by shape alone (Design 1). */
const SLICES = COMMANDS.find(({ name }) => name === "slices");
const READ: Reading = { named: 1, options: SLICES?.options.usage ?? null, read: true };
const asRead = (text: z.input<typeof cliWordSchema>): readonly CliWord[] =>
  ["slices", "--because", text].map((word) => cliWordSchema.parse(word));

const pick = (random: Random): CliWord =>
  KEPT[random.below(KEPT.length)] ?? cliWordSchema.parse("the");

const aLine = (random: Random): readonly CliWord[] =>
  Array.from({ length: 1 + random.below(12) }, () => pick(random));

describe("slice-012a, V4: nothing that isn't a secret is taken", () => {
  it("a line of dalbo's ids, hashes, branches and paths, as a command's value it read, by scrubWords", () => {
    generated(CASES, (random) => {
      // Arrange
      const given = asRead(aLine(random).join(" "));

      // Act, Assert
      expect(scrubWords(given, partsOf(given, READ)), given.join(" ")).toEqual(given);
    });
  });

  it("the same, as free text, by scrubText", () => {
    generated(CASES, (random) => {
      // Arrange
      const text = aLine(random).join(" ");

      // Act, Assert
      expect(scrubText(text), text).toBe(text);
    });
  });

  it("each of them alone, both ways", () => {
    // Act, Assert
    for (const word of KEPT) {
      const given = asRead(word);
      expect(scrubWords(given, partsOf(given, READ)), word).toEqual(given);
      expect(scrubText(word), word).toBe(word);
    }
  });
});
