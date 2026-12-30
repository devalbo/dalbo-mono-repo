import { describe, expect, it } from "vitest";
import type { Word } from "#tests/unit/sliks/words.ts";
import { cli } from "#tests/helpers/cli.ts";
import { countOf, tx, txWorld } from "#tests/helpers/across/txWorld.ts";

/**
 * `nobody` as a name in the reads (slice-012e, answer 19): it isn't an agent (answer 13), so `sliks --to`, `--from`
 * and `status --agent` refuse it, `VALUE_INVALID`, exit 2, as `--to --self` is; never the notes, nor a zero line.
 */

const NAMED: readonly (readonly [Word, Word, Word])[] = [
  ["sliks", "--to", "nobody"],
  ["sliks", "--from", "nobody"],
  ["status", "--agent", "nobody"],
];

describe("nobody refused as a name in the reads (answer 19)", () => {
  it.each(NAMED)("%s %s %s: VALUE_INVALID, exit 2, nothing written", async (...words) => {
    // Arrange
    const fake = await txWorld("sqlite");
    await tx(fake, "a note", "--to", "nobody", "--author", "cl-albo1");
    const before = countOf(fake);

    // Act
    const { code, printed } = await cli(fake, ...words, "--author", "cl-vk7");

    // Assert
    expect({ code, first: printed[0] }).toStrictEqual({
      code: 2,
      first: `dalbo: VALUE_INVALID: ${words[1]}: nobody can't be read as AGENT\n  nobody isn't an agent: name one`,
    });
    expect(countOf(fake)).toBe(before);
  });
});

/**
 * `nobody` with another addressee in `sliks tx --to` (slice-012f, item 189): `nobody` stands alone, so a list naming it
 * is refused, `VALUE_INVALID`, exit 2, nothing written, with the words a read gives (answer 19).
 */

const LISTED = ["nobody,cl-rv1", "cl-rv1,nobody", "cl-rv1,nobody,devalbo"];

describe("nobody refused with another addressee in sliks tx (item 189)", () => {
  it.each(LISTED)("--to %s: VALUE_INVALID, exit 2, nothing written", async (to) => {
    // Arrange
    const fake = await txWorld("sqlite");
    const before = countOf(fake);

    // Act
    const { code, printed } = await cli(
      fake,
      "sliks",
      "tx",
      "hi",
      "--to",
      to,
      "--author",
      "cl-vk7",
    );

    // Assert
    expect({ code, first: printed[0] }).toStrictEqual({
      code: 2,
      first: `dalbo: VALUE_INVALID: --to: ${to} can't be read as AGENTS\n  nobody isn't an agent: name one`,
    });
    expect(countOf(fake)).toBe(before);
  });

  it("--to nobody alone is still taken", async () => {
    // Arrange
    const fake = await txWorld("sqlite");

    // Act
    const { code } = await cli(fake, "sliks", "tx", "hi", "--to", "nobody", "--author", "cl-vk7");

    // Assert
    expect(code).toBe(0);
  });
});
