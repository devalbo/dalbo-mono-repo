import { type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { scrubText } from "../../../src/recording/scrub.ts";
import { type PlainText, SECRET_KINDS, type SecretKind } from "#src/secrets/shapes.ts";
import { generated, type Random } from "dalbo-vitest-preset";
import { KINDS, type Made, NEAR_MISSES, pick, WORDS } from "./generators.ts";

/**
 * slice-022c, Design 1 (item 121): each kind of slice-012a's table made from its shape's grammar,
 * at, below and above its thresholds, among ordinary words, through `scrubText`. A secret never
 * kept, its neighbours kept; a near-miss kept whole; several at once, one against a closing quote
 * or backtick. Seeded: a failure names its seed (`DALBO_SEED`).
 */

const CASES = 300;

/** A few ordinary words, the same each time for a seed. */
const words = (random: Random): ShownWords =>
  shownWords(Array.from({ length: 1 + random.below(3) }, () => pick(random, WORDS)).join(" "));

type MadeSecret = Made & Readonly<Record<"secret", PlainText>>;

/** A secret of `kind`, made again until it's one and not a near-miss. */
const secretOf = (random: Random, kind: SecretKind): MadeSecret => {
  const make = KINDS[kind];
  for (;;) {
    const made = make(random);
    if (made.secret !== null) return { ...made, secret: made.secret };
  }
};

/** Whole where it's no secret, and otherwise the secret gone and its neighbours kept. */
const expectOnlyItGone = (made: Made, [before, after]: readonly [ShownWords, ShownWords]) => {
  const line = `${before} ${made.text} ${after}`;
  const scrubbed = scrubText(line);
  if (made.secret === null) {
    expect(scrubbed, made.made).toBe(line);
    return;
  }
  expect(scrubbed, `${made.made}: ${line}`).not.toContain(made.secret);
  expect(scrubbed.startsWith(`${before} `), made.made).toBe(true);
  expect(scrubbed.endsWith(` ${after}`), made.made).toBe(true);
};

describe.each(SECRET_KINDS)("slice-022c, Design 1: %s, made from its shape", (kind) => {
  it("is never kept at or past its threshold, and kept whole below it, its neighbours kept", () => {
    expect.hasAssertions();
    generated(CASES, (random) => {
      // Arrange
      const made = KINDS[kind](random);

      // Act, Assert
      expectOnlyItGone(made, [words(random), words(random)]);
    });
  });
});

describe("slice-022c, Design 1: near-misses and several at once", () => {
  it("keeps a near-miss among ordinary words whole", () => {
    generated(CASES, (random) => {
      // Arrange
      const line = `${words(random)} ${pick(random, NEAR_MISSES)(random)} ${words(random)}`;

      // Act, Assert
      expect(scrubText(line)).toBe(line);
    });
  });

  it("keeps none of two or three secrets in a line", () => {
    generated(CASES, (random) => {
      // Arrange
      const secrets = Array.from({ length: 2 + random.below(2) }, () =>
        secretOf(random, pick(random, SECRET_KINDS)),
      );
      const line = secrets.map((one) => `${words(random)} ${one.text}`).join(" ");

      // Act
      const scrubbed = scrubText(line);

      // Assert
      for (const one of secrets) expect(scrubbed, `${one.made}: ${line}`).not.toContain(one.secret);
    });
  });

  it("keeps none of a token or relay against a closing quote or backtick", () => {
    generated(CASES, (random) => {
      // Arrange
      const one = secretOf(random, pick<SecretKind>(random, ["a token", "a relay address"]));
      const quote = pick(random, ['"', "'", "`"]);
      const line = `${words(random)} ${quote}${one.text}${quote} ${words(random)}`;

      // Act, Assert
      expect(scrubText(line), `${one.made}: ${line}`).not.toContain(one.secret);
    });
  });
});
