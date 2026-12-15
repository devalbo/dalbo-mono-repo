import { describe, expect, it } from "vitest";
import { type CliWord, cliWordSchema } from "../../src/cli/words.ts";
import { type Part, type Reading, readWords, UNREAD } from "../../src/recording/reader.ts";
import { scrubText, scrubWords } from "../../src/recording/scrub.ts";
import { generated, type Random } from "../helpers/seeded.ts";

/**
 * slice-012a, V4, nothing else taken (Done when 2): what dalbo's lines and messages are made of,
 * its ids, run and block ids, hashes, branch names, slice ids, paths and `git@github.com:o/r`,
 * mixed with ordinary words and with words a secret's name is but no secret follows, comes through
 * `scrubWords` and `scrubText` unchanged. No word begins with a dash: in words not read, one is an
 * unknown option, and its value is taken by design. Seeded: a failure names its seed.
 */

/** Each word's part, as slice-012b's reader gives it: what `scrubWords` takes beside the words. */
const partsOf = (words: readonly CliWord[], reading: Reading): readonly Part[] =>
  readWords(words, reading).map(({ part }) => part);

const CASES = 400;

/** What isn't a secret, each as dalbo or a person writes it. */
const KEPT: readonly string[] = [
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
];

const pick = (random: Random): string => KEPT[random.below(KEPT.length)] ?? "the";

const aLine = (random: Random): readonly CliWord[] =>
  Array.from({ length: 1 + random.below(12) }, () => cliWordSchema.parse(pick(random)));

describe("slice-012a, V4: nothing that isn't a secret is taken", () => {
  it("a line of dalbo's ids, hashes, branches and paths, read as no command, by scrubWords", () => {
    generated(CASES, (random) => {
      const given = aLine(random);
      expect(scrubWords(given, partsOf(given, UNREAD)), given.join(" ")).toEqual(given);
    });
  });

  it("the same, as free text, by scrubText", () => {
    generated(CASES, (random) => {
      const text = aLine(random).join(" ");
      expect(scrubText(text), text).toBe(text);
    });
  });

  it("each of them alone, both ways", () => {
    for (const word of KEPT) {
      const given = [cliWordSchema.parse(word)];
      expect(scrubWords(given, partsOf(given, UNREAD)), word).toEqual(given);
      expect(scrubText(word), word).toBe(word);
    }
  });
});
