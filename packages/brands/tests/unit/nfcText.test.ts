import { freeTextSchema, isNfcText, typedText } from "dalbo-brands";
import { expect, describe, it } from "vitest";

/**
 * Text in Normalization Form C, the only text the canonical profile signs
 * (tooling/spec/CANONICAL-CBOR.md §1.1): a schema refuses text in another form where it's parsed,
 * and what people type is normalised (and trimmed) before it is.
 */

/** "caf\u00E9" with its \u00E9 composed (U+00E9), and decomposed (e, then U+0301). */
const COMPOSED = "caf\u00E9";
const DECOMPOSED = "cafe\u0301";
/** A lone high surrogate, then a whole pair (U+1F600). */
const LONE = "hi\uD800";
const PAIR = "hi\uD83D\uDE00";

describe("text in Normalization Form C", () => {
  it.each([
    { what: "composed", text: COMPOSED, nfc: true },
    { what: "decomposed", text: DECOMPOSED, nfc: false },
    { what: "plain ASCII", text: "hello", nfc: true },
    { what: "a whole surrogate pair", text: PAIR, nfc: true },
    { what: "a lone surrogate", text: LONE, nfc: false },
    { what: "a lone low surrogate", text: "\uDE00hi", nfc: false },
  ])("is NFC when $what: $nfc", ({ text, nfc }) => {
    // Act, Assert
    expect([isNfcText(text), freeTextSchema.safeParse(text).success]).toStrictEqual([nfc, nfc]);
  });

  it("is what someone typed, trimmed and composed", () => {
    // Act, Assert
    expect(typedText(`  ${DECOMPOSED}\n`)).toBe(COMPOSED);
  });

  it("is what someone typed, a lone surrogate made U+FFFD, a whole pair kept", () => {
    // Act, Assert
    expect(typedText(`${LONE}${PAIR}`)).toBe(`hi\uFFFD${PAIR}`);
  });
});
