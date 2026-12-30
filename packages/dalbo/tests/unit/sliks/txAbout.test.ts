import { describe, expect, it } from "vitest";
import type { Kinds } from "dalbo-facts";
import type { Words } from "./words.ts";
import { cli } from "#tests/helpers/cli.ts";
import { countOf, rowsOf, tx, txWorld } from "#tests/helpers/across/txWorld.ts";

/**
 * `sliks tx --about` (slice-012d, the contract's answer 19; TX-11 as a unit): a slice or a message,
 * a `slikHighlighted` of the whole message about it with the message's rows; anything else refused
 * at the order's step 4.
 */

/** A world with slice-001 added, and cl-rv1's msg 1 to cl-vk7. */
const withBoth = async () => {
  const fake = await txWorld("sqlite");
  await cli(fake, "slice", "add", "--name", "one");
  await tx(fake, "theirs", "--to", "cl-vk7", "--author", "cl-rv1");
  return fake;
};

const idsOfKind = (fake: Awaited<ReturnType<typeof txWorld>>, kind: keyof Kinds) =>
  [...fake.rows.sqlite.entries()].filter(([, row]) => row.fact.type === kind).map(([id]) => id);

describe("--about a slice or a message (TX-11)", () => {
  it("about a slice: a highlight of the whole message, about the slice's added row", async () => {
    // Arrange
    const fake = await withBoth();

    // Act
    const ran = await tx(fake, "a nit", "--to", "nobody", "--about", "slice-001", "--label", "nit");

    // Assert
    expect(ran.code).toBe(0);
    expect(rowsOf(fake, "slikHighlighted")).toStrictEqual([
      expect.objectContaining({
        highlightedText: null,
        aboutKind: "sliceAdded",
        aboutId: idsOfKind(fake, "sliceAdded").at(0),
        slikId: idsOfKind(fake, "slikWritten").at(1),
      }),
    ]);
  });

  it("about a message by its writer and number, a highlight for each message --asks sends", async () => {
    // Arrange
    const fake = await withBoth();

    // Act
    await tx(fake, "on yours", "--to", "cl-rv1,cl-albo1", "--asks", "--about", "cl-rv1/1");

    // Assert
    const about = rowsOf(fake, "slikHighlighted").map((row) => [row["aboutKind"], row["aboutId"]]);
    const theirs = idsOfKind(fake, "slikWritten").at(0);
    expect(about).toStrictEqual([
      ["slikWritten", theirs],
      ["slikWritten", theirs],
    ]);
  });
});

describe("--about refused at the order's step 4 (TX-11, TX-10)", () => {
  it.each([
    [
      "a slice the store hasn't",
      "slice-009",
      "dalbo: SLICE_NOT_FOUND: no slice slice-009 in the store",
    ],
    [
      "a message the store hasn't",
      "cl-rv1/9",
      "dalbo: SLIK_NOT_FOUND: no message cl-rv1/9 in the store",
    ],
    [
      "anything else",
      "packages/dalbo/README.md",
      "dalbo: REFERENCE_NOT_YET: packages/dalbo/README.md isn't a slice or a message's writer and number, as cl-vk7/181\n  other references wait on item 27",
    ],
  ])("refuses %s, nothing written", async (_name, reference, said) => {
    // Arrange
    const fake = await withBoth();
    const before = countOf(fake);

    // Act, Assert
    await expect(tx(fake, "hi", "--to", "cl-rv1", "--about", reference)).resolves.toStrictEqual({
      code: 2,
      printed: [said],
    });
    expect(countOf(fake)).toBe(before);
  });

  it("is checked after --re and before the label", async () => {
    // Arrange
    const fake = await withBoth();

    // Act
    const first = async (...words: Words) => {
      const told = await tx(fake, "hi", "--to", "cl-rv1", ...words);
      return told.printed[0]?.split(":")[1]?.trim();
    };

    // Assert
    await expect(first("--re", "x/1", "--about", "slice-009")).resolves.toBe("SLIK_NOT_FOUND");
    await expect(first("--about", "slice-009", "--label", "nope")).resolves.toBe("SLICE_NOT_FOUND");
  });
});
